/**
 * Trading Trade Record
 * One closed MT5 position, as written by mt5_connector.py
 */
export interface TradingTrade {
  id: string;
  tradeNumber: number;
  startingBalance: number; // Balance immediately before this trade closed
  profitLoss: number; // Net of commission and swap
  deposit?: number; // Legacy manual entries only
  withdrawal?: number; // Legacy manual entries only
  note?: string; // e.g. "XAUUSDc | BUY | Vol: 0.01"
  symbol?: string;
  volume?: number;
  mt5Ticket?: number;
  timestamp: number; // Unix ms
  date: string; // YYYY-MM-DD in the connector's local time
}

/**
 * Discipline Rules
 * User-defined trading limits (percentages) - resets daily at midnight
 */
export interface DisciplineRules {
  maxDailyLossPercent: number; // e.g., 5-7%
  dailyProfitTargetPercent: number; // e.g., 15-18%
}

/**
 * Trading Status
 * Indicates current discipline state
 */
export type TradingStatus = 'CONTINUE' | 'TARGET_HIT' | 'MAX_LOSS';

/**
 * Live status the connector publishes every sync
 */
export interface MT5StatusData {
  connected: boolean;
  lastUpdate: number;
  account: number;
  server: string;
  balance: number;
  currency?: string; // e.g. "USD", "USC" (cent account)
}

/**
 * A trade with its running balance and drawdown, computed in time order
 */
export interface LedgerRow {
  trade: TradingTrade;
  balanceAfter: number;
  drawdownPercent: number; // From the running peak
}

/**
 * One calendar day of trading measured against the discipline rules
 */
export interface DayStats {
  date: string;
  trades: TradingTrade[]; // Oldest first
  startingBalance: number;
  profitLoss: number;
  profitLossPercent: number;
  wins: number;
  losses: number;
  status: TradingStatus;
  /** Trades closed after the day had already hit its target or max loss */
  tradesAfterStop: number;
  /** P/L of those trades */
  profitLossAfterStop: number;
}

// Legacy type alias for backward compatibility
export type TradingDay = TradingTrade;
