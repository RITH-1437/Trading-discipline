"""
MT5 Trading Connector
Automatically syncs closed trades from MT5 to Firebase Realtime Database
"""
import MetaTrader5 as mt5
import firebase_admin
from firebase_admin import credentials, db
from datetime import datetime, timedelta
import time
import os
import sys
from dotenv import load_dotenv

# Windows consoles default to cp1252, which can't encode the emoji in our log
# lines. Force UTF-8 (pythonw has no stdout, hence the guard).
for _stream in (sys.stdout, sys.stderr):
    if _stream is not None and hasattr(_stream, 'reconfigure'):
        _stream.reconfigure(encoding='utf-8', errors='replace')

# Load environment variables
load_dotenv()

class MT5Connector:
    def __init__(self):
        account_raw = os.getenv('MT5_ACCOUNT', '').strip()
        self.account = int(account_raw) if account_raw else 0
        self.password = os.getenv('MT5_PASSWORD', '').strip()
        self.server = os.getenv('MT5_SERVER', '').strip()
        self.firebase_credentials_path = os.getenv(
            'FIREBASE_CREDENTIALS_PATH',
            'firebase-credentials.json'
        ).strip()
        self.firebase_database_url = os.getenv(
            'FIREBASE_DATABASE_URL',
            'https://trading-discipline-default-rtdb.asia-southeast1.firebasedatabase.app'
        ).strip()
        self.last_processed_ticket = None
        self.db_ref = None
        
    def initialize_mt5(self):
        """Initialize MT5 connection with better error handling"""
        if not self.account or not self.password or not self.server:
            print("❌ Missing MT5_ACCOUNT, MT5_PASSWORD, or MT5_SERVER in environment (.env)")
            return False

        # First shutdown any existing connection
        mt5.shutdown()
        time.sleep(1)
        
        if not mt5.initialize():
            print(f"❌ MT5 initialization failed, error code: {mt5.last_error()}")
            print("Make sure the MT5 terminal is open and logged into your account (File → Login to Trade Account).")
            return False
        
        # If the terminal is already logged into this account, attach to that
        # session instead of calling login(). login() makes the terminal re-auth
        # with the .env credentials, and a stale password there would log the
        # terminal out ("Invalid account").
        current = mt5.account_info()
        if current is not None and current.login == self.account:
            print(f"ℹ️  Terminal already logged into #{self.account}, attaching to existing session")
            authorized = True
        else:
            authorized = mt5.login(self.account, password=self.password, server=self.server)

        if not authorized:
            error = mt5.last_error()
            print(f"❌ Failed to connect to account #{self.account}")
            print(f"Error code: {error}")
            print(f"Make sure MT5 terminal is running and logged in!")
            mt5.shutdown()
            return False
        
        account_info = mt5.account_info()
        if account_info is None:
            print(f"❌ Failed to get account info")
            mt5.shutdown()
            return False
            
        print(f"✅ Connected to MT5 account: {self.account}")
        print(f"Server: {self.server}")
        print(f"Balance: {account_info.balance:.2f}¢")
        print(f"Company: {account_info.company}")
        return True
    
    def check_connection(self):
        """Check if MT5 is still connected"""
        account_info = mt5.account_info()
        if account_info is None:
            return False
        return True
    
    def reconnect_mt5(self):
        """Attempt to reconnect to MT5"""
        print("🔄 Attempting to reconnect to MT5...")
        return self.initialize_mt5()
    
    def initialize_firebase(self):
        """Initialize Firebase connection"""
        try:
            # Check if already initialized
            firebase_admin.get_app()
            print("✅ Firebase already initialized")
        except ValueError:
            # Initialize Firebase with Realtime Database URL
            if not os.path.exists(self.firebase_credentials_path):
                print(f"❌ Firebase credentials file not found: {self.firebase_credentials_path}")
                return False
            cred = credentials.Certificate(self.firebase_credentials_path)
            firebase_admin.initialize_app(cred, {
                'databaseURL': self.firebase_database_url
            })
            print("✅ Firebase initialized")
        
        self.db_ref = db.reference()
        return True
    
    def get_closed_deals(self, days=7):
        """Get closed deals from the last N days"""
        # Get deals from the last N days
        from_date = datetime.now() - timedelta(days=days)
        to_date = datetime.now()
        
        deals = mt5.history_deals_get(from_date, to_date)
        
        if deals is None:
            print(f"No deals found, error code: {mt5.last_error()}")
            return []
        
        return deals
    
    def get_deposit_withdrawal_history(self, days=30):
        """Get deposit and withdrawal transactions from MT5 history"""
        from_date = datetime.now() - timedelta(days=days)
        to_date = datetime.now()
        
        deals = mt5.history_deals_get(from_date, to_date)
        
        if deals is None:
            return []
        
        # Filter for deposit/withdrawal transactions
        # Deal type 2 = DEAL_TYPE_BALANCE (deposits/withdrawals)
        balance_deals = [d for d in deals if d.type == 2]
        
        transactions = []
        for deal in balance_deals:
            deal_time = datetime.fromtimestamp(deal.time)
            transaction = {
                'ticket': deal.ticket,
                'amount': deal.profit,  # Positive for deposit, negative for withdrawal
                'type': 'deposit' if deal.profit > 0 else 'withdrawal',
                'timestamp': int(deal.time * 1000),
                'date': deal_time.strftime('%Y-%m-%d'),
                'comment': deal.comment if hasattr(deal, 'comment') else ''
            }
            transactions.append(transaction)
        
        return transactions
    
    def convert_deal_to_trade(self, deal, previous_balance):
        """Convert MT5 deal to your trade format"""
        profit_loss = deal.profit + deal.commission + deal.swap
        starting_balance = previous_balance
        
        # Get deal time
        deal_time = datetime.fromtimestamp(deal.time)
        
        # Get deal type string
        deal_type = "BUY" if deal.type == 0 else "SELL"
        
        trade_data = {
            'tradeNumber': deal.ticket,
            'startingBalance': round(starting_balance, 2),
            'profitLoss': round(profit_loss, 2),
            'note': f"{deal.symbol} | {deal_type} | Vol: {deal.volume}",
            'timestamp': int(deal.time * 1000),  # Convert to milliseconds
            'date': deal_time.strftime('%Y-%m-%d'),
            'id': str(deal.ticket),
            'mt5Ticket': deal.ticket,
            'symbol': deal.symbol,
            'volume': deal.volume,
        }
        
        return trade_data
    
    def update_connection_status(self, connected=True):
        """Update connection status in Firebase"""
        try:
            account_info = mt5.account_info()
            status_data = {
                'connected': connected,
                'lastUpdate': int(datetime.now().timestamp() * 1000),  # milliseconds
                'account': self.account,
                'server': self.server,
                'balance': account_info.balance if account_info else 0
            }
            self.db_ref.child('mt5Status').set(status_data)
        except Exception as e:
            print(f"Error updating status: {e}")
    
    def sync_trades_to_firebase(self):
        """Sync new trades to Firebase Realtime Database"""
        deals = self.get_closed_deals(days=30)
        
        if not deals:
            print("No deals to sync")
            # Update connection status even if no new trades
            self.update_connection_status(True)
            return
        
        # Filter only OUT deals (position closures)
        closed_positions = [d for d in deals if d.entry == 1]  # 1 = OUT
        
        if not closed_positions:
            print("No closed positions found")
        else:
            print(f"Found {len(closed_positions)} closed positions")
        
        # Get current trades from Firebase
        trades_ref = self.db_ref.child('trades')
        existing_trades = trades_ref.get() or {}
        existing_tickets = {data.get('mt5Ticket') for data in existing_trades.values() if isinstance(data, dict) and 'mt5Ticket' in data}
        
        # Get account balance (account_info() returns None if MT5 dropped mid-sync)
        account_info = mt5.account_info()
        if account_info is None:
            print(f"⚠️  Could not read account info, error code: {mt5.last_error()}. Skipping this sync.")
            return
        account_balance = account_info.balance
        
        new_trades_count = 0
        
        # Process deals in chronological order
        sorted_deals = sorted(closed_positions, key=lambda x: x.time)
        
        for deal in sorted_deals:
            # Skip if already synced
            if deal.ticket in existing_tickets:
                continue
            
            # Calculate starting balance (current balance - profit)
            starting_balance = account_balance - (deal.profit + deal.commission + deal.swap)
            
            trade_data = self.convert_deal_to_trade(deal, starting_balance)
            
            # Add to Firebase Realtime Database
            trades_ref.child(str(deal.ticket)).set(trade_data)
            print(f"✅ Synced trade #{deal.ticket}: {trade_data['symbol']} | P/L: {trade_data['profitLoss']}")
            
            new_trades_count += 1
        
        # Sync deposit/withdrawal transactions
        transactions = self.get_deposit_withdrawal_history(days=30)
        if transactions:
            print(f"\nFound {len(transactions)} deposit/withdrawal transactions")
            transactions_ref = self.db_ref.child('depositWithdrawal')
            existing_transactions = transactions_ref.get() or {}
            existing_transaction_tickets = {data.get('ticket') for data in existing_transactions.values() if isinstance(data, dict) and 'ticket' in data}
            
            new_transaction_count = 0
            for trans in transactions:
                if trans['ticket'] in existing_transaction_tickets:
                    continue
                
                transactions_ref.child(str(trans['ticket'])).set(trans)
                trans_type = "💰 Deposit" if trans['type'] == 'deposit' else "💸 Withdrawal"
                print(f"✅ Synced {trans_type}: {abs(trans['amount']):.2f}¢ on {trans['date']}")
                new_transaction_count += 1
            
            if new_transaction_count > 0:
                print(f"✅ Synced {new_transaction_count} new transactions")
        
        # Update connection status after syncing
        self.update_connection_status(True)
        print(f"\n✅ Synced {new_trades_count} new trades to Firebase")
    
    def monitor_continuous(self, interval=10):
        """Continuously monitor for new trades with auto-reconnection"""
        print("\n🔄 Monitoring MT5 for new trades...")
        print(f"Checking every {interval} seconds. Press Ctrl+C to stop.\n")
        
        retry_count = 0
        max_retries = 3
        
        try:
            while True:
                # Check connection health
                if not self.check_connection():
                    print(f"⚠️  Lost connection to MT5 (attempt {retry_count + 1}/{max_retries})")
                    self.update_connection_status(False)
                    
                    # Try to reconnect
                    if self.reconnect_mt5():
                        print("✅ Reconnected successfully!")
                        retry_count = 0
                    else:
                        retry_count += 1
                        if retry_count >= max_retries:
                            print("❌ Max reconnection attempts reached. Please check MT5 terminal.")
                            print("Make sure:")
                            print("1. MT5 terminal is running")
                            print("2. You are logged into your account")
                            print("3. Internet connection is stable")
                            print("\nWaiting 30 seconds before trying again...")
                            time.sleep(30)
                            retry_count = 0
                        else:
                            print(f"Waiting 5 seconds before retry...")
                            time.sleep(5)
                        continue
                
                # Connection is good, sync trades. Catch any error (network drop,
                # Firebase timeout, MT5 hiccup) so one failure doesn't kill the loop.
                try:
                    self.sync_trades_to_firebase()
                    retry_count = 0  # Reset retry counter on success
                except Exception as e:
                    print(f"⚠️  Sync failed: {type(e).__name__}: {e}")
                    print("Will retry on next cycle...")
                time.sleep(interval)
                
        except KeyboardInterrupt:
            print("\n⏹️  Monitoring stopped by user")
            self.shutdown()
    
    def shutdown(self):
        """Cleanup and shutdown"""
        mt5.shutdown()
        print("MT5 connection closed")

def main():
    connector = MT5Connector()
    
    # Initialize MT5
    if not connector.initialize_mt5():
        return
    
    # Initialize Firebase
    if not connector.initialize_firebase():
        connector.shutdown()
        return
    
    # Initial sync
    print("\n🔄 Performing initial sync...")
    try:
        connector.sync_trades_to_firebase()
    except Exception as e:
        print(f"⚠️  Initial sync failed: {type(e).__name__}: {e}")
        print("Continuing to monitoring loop, will retry...")
    
    # Start continuous monitoring
    connector.monitor_continuous(interval=10)

if __name__ == "__main__":
    main()
