import { useState, useEffect } from 'react';
import { TradingTrade, DisciplineRules } from './types';
import { 
  subscribeTradingTrades,
  saveTradingTrades, 
  subscribeDisciplineRules,
  saveDisciplineRules,
  clearAllData,
  subscribeDepositWithdrawal
} from './storage';
import { 
  getTodayTrades,
  determineTradingStatus
} from './utils';
import { MT5Status } from './components/MT5Status';
import { DailySummary } from './components/DailySummary';
import { DisciplineStatus } from './components/DisciplineStatus';
import { HistoryTable } from './components/HistoryTable';
import { TotalSummary } from './components/TotalSummary';
import { BalanceChart } from './components/BalanceChart';
import { FlowDiagram } from './components/FlowDiagram';

/**
 * Main App Component
 * Trading Discipline Dashboard - Multiple trades per day with Firebase sync
 */
function App() {
  const [trades, setTrades] = useState<TradingTrade[]>([]);
  const [displayedTrades, setDisplayedTrades] = useState<TradingTrade[]>([]);
  const [rules, setRules] = useState<DisciplineRules>({ maxDailyLossPercent: 6, dailyProfitTargetPercent: 16.5 });
  const [depositWithdrawalTotals, setDepositWithdrawalTotals] = useState({ totalDeposits: 0, totalWithdrawals: 0 });
  const [loading, setLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [showAllTrades, setShowAllTrades] = useState(false);

  // Show only last 6 trades
  const INITIAL_TRADE_LIMIT = 6;

  // Subscribe to real-time Firebase updates
  useEffect(() => {
    // Show initial progress
    setLoadingProgress(10);
    
    try {
      // Subscribe to trades with error handling
      const unsubscribeTrades = subscribeTradingTrades(
        (newTrades) => {
          setLoadingProgress(70);
          setTrades(newTrades);
          // Only show recent trades initially to prevent freeze
          setDisplayedTrades(newTrades.slice(0, INITIAL_TRADE_LIMIT));
          setLoadingProgress(100);
          setError(null);
          // Clear loading immediately when data is received
          setLoading(false);
        },
        (err) => {
          console.error('Firebase error:', err);
          setError(err.message);
          setLoading(false);
        }
      );

      // Subscribe to rules
      const unsubscribeRules = subscribeDisciplineRules((newRules) => {
        setRules(newRules);
      });

      // Subscribe to deposit/withdrawal data
      const unsubscribeDepositWithdrawal = subscribeDepositWithdrawal((totals) => {
        console.log('App received deposit/withdrawal totals:', totals);
        setDepositWithdrawalTotals(totals);
      });

      // Cleanup subscriptions on unmount
      return () => {
        unsubscribeTrades();
        unsubscribeRules();
        unsubscribeDepositWithdrawal();
      };
    } catch (err: any) {
      console.error('Unexpected error:', err);
      setError(err.message || 'An unexpected error occurred');
      setLoading(false);
    }
  }, []);

  /**
   * Delete a specific trade
   */
  const handleDeleteTrade = async (tradeId: string) => {
    try {
      const newTrades = trades.filter(t => t.id !== tradeId);
      await saveTradingTrades(newTrades);
    } catch (error) {
      console.error('Error deleting trade:', error);
      alert('Failed to delete trade. Please try again.');
    }
  };

  /**
   * Clear all data
   */
  const handleClearAll = async () => {
    try {
      await clearAllData();
    } catch (error) {
      console.error('Error clearing data:', error);
      alert('Failed to clear all data.');
    }
  };

  /**
   * Update discipline rules
   */
  const handleUpdateRules = async (newRules: DisciplineRules) => {
    await saveDisciplineRules(newRules);
  };

  // Calculate today's trades for discipline status
  const todayTrades = getTodayTrades(trades);
  const todayProfitLoss = todayTrades.reduce((sum, trade) => sum + trade.profitLoss, 0);
  const todayStartBalance =
    todayTrades.length > 0
      ? todayTrades[0].startingBalance
      : trades.length > 0
      ? trades[0].startingBalance
      : 1008.66;
  const currentStatus =
    todayTrades.length > 0
      ? determineTradingStatus(todayProfitLoss, todayStartBalance, rules)
      : 'CONTINUE';
  const profitTargetAmount = (todayStartBalance * rules.dailyProfitTargetPercent) / 100;
  const maxLossAmount = (todayStartBalance * rules.maxDailyLossPercent) / 100;
  const netWorth = depositWithdrawalTotals.totalDeposits - depositWithdrawalTotals.totalWithdrawals + trades.reduce((sum, t) => sum + t.profitLoss, 0);

  // Handle show all trades
  const handleShowAllTrades = () => {
    setShowAllTrades(true);
    setDisplayedTrades(trades);
  };

  if (loading || error) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4 py-10">
        <div className="w-full max-w-2xl text-center">
          {error ? (
            <div role="alert">
              <div className="mb-5 text-5xl sm:text-6xl" aria-hidden="true">⚠️</div>
              <h1 className="mb-3 text-xl font-bold text-red-400 sm:text-2xl">Database Connection Error</h1>
              <div className="mb-6 text-base text-red-300/90 sm:text-lg">{error}</div>
              
              <div className="rounded-2xl border border-red-500/30 bg-dark-card p-5 text-left shadow-2xl sm:p-6">
                <div className="mb-3 text-lg font-semibold text-dark-text">
                  <span aria-hidden="true">📋 </span>How to Fix:
                </div>
                <ol className="list-decimal list-inside space-y-2 text-sm text-gray-300 sm:text-base">
                  <li>Go to <a href="https://console.firebase.google.com/project/trading-discipline/database/trading-discipline-default-rtdb/rules" target="_blank" rel="noopener noreferrer" className="dash-focus rounded text-blue-400 underline decoration-blue-400/40 underline-offset-2 transition-colors hover:text-blue-300 hover:decoration-blue-300">Firebase Console - Database Rules</a></li>
                  <li>Make sure the rules are set to:
                    <pre className="bg-dark-bg rounded p-3 mt-2 text-sm overflow-x-auto">
{`{
  "rules": {
    ".read": true,
    ".write": true
  }
}`}
                    </pre>
                  </li>
                  <li>Click the <span className="font-bold text-blue-400">Publish</span> button (top right)</li>
                  <li>Refresh this page</li>
                </ol>
              </div>
              
              <button 
                type="button"
                onClick={() => window.location.reload()} 
                className="dash-focus mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition-colors hover:bg-blue-500 active:bg-blue-700"
              >
                <span aria-hidden="true">🔄</span> Refresh Page
              </button>
            </div>
          ) : (
            <div role="status" aria-live="polite">
              <div className="mb-4 text-4xl" aria-hidden="true">⏳</div>
              <div className="mb-4 text-lg text-dark-text sm:text-xl">Loading your trading data...</div>
              <div
                className="mx-auto h-2 w-56 overflow-hidden rounded-full bg-dark-border sm:w-72"
                role="progressbar"
                aria-valuenow={loadingProgress}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div 
                  className="h-2 rounded-full bg-blue-500 transition-all duration-300"
                  style={{ width: `${loadingProgress}%` }}
                ></div>
              </div>
              <div className="mt-2 text-sm text-gray-400 tabular-nums">{loadingProgress}%</div>
              {trades.length > 0 && (
                <div className="mt-2 text-sm text-blue-400">Loaded {trades.length} trades...</div>
              )}
            </div>
          )}
        </div>
      </main>
    );
  }

  // For compatibility, create days array (backward compatibility)
  const days = displayedTrades;

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 sm:py-10">
      <a
        href="#main-content"
        className="dash-focus sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-blue-600 focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <header className="relative mb-7 sm:mb-9">
          <div className="mx-auto max-w-3xl text-center">
            <span className="mx-auto mb-4 block h-1 w-16 rounded-full bg-gradient-to-r from-blue-500 via-sky-400 to-emerald-400" aria-hidden="true" />
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-blue-400/80">MT5 Auto-Sync • Firebase Live</p>
            <h1 className="mb-3 text-3xl font-bold tracking-tight text-dark-text sm:text-4xl">
              Trading Discipline Dashboard
            </h1>
            <p className="mx-auto max-w-2xl text-sm text-gray-400 sm:text-base">
              Track every trade, protect your daily limits, and stay consistent. Your plan decides when to stop — not your emotions.
            </p>
          </div>

          {/* Quick stats strip */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="dash-card p-4">
              <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400">Today's P/L</p>
              <p className={`mt-1 text-xl font-bold tabular-nums ${todayProfitLoss >= 0 ? 'text-profit' : 'text-loss'}`}>
                {todayProfitLoss >= 0 ? '+' : ''}{todayProfitLoss.toFixed(2)}$
              </p>
              <p className="mt-1 text-xs text-gray-500">{todayTrades.length} trade{todayTrades.length === 1 ? '' : 's'} today</p>
            </div>
            <div className="dash-card p-4">
              <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400">Discipline Status</p>
              <p className={`mt-1 text-lg font-bold ${currentStatus === 'CONTINUE' ? 'text-warning' : currentStatus === 'TARGET_HIT' ? 'text-profit' : 'text-loss'}`}>
                {currentStatus === 'CONTINUE' ? 'CONTINUE' : currentStatus === 'TARGET_HIT' ? 'TARGET HIT' : 'MAX LOSS'}
              </p>
              <p className="mt-1 text-xs text-gray-500">Daily rule check</p>
            </div>
            <div className="dash-card p-4">
              <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400">Net Worth</p>
              <p className={`mt-1 text-xl font-bold tabular-nums ${netWorth >= 0 ? 'text-profit' : 'text-loss'}`}>
                {netWorth >= 0 ? '+' : ''}{netWorth.toFixed(2)}$
              </p>
              <p className="mt-1 text-xs text-gray-500">Deposits - withdrawals + P/L</p>
            </div>
            <div className="dash-card p-4">
              <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400">Total Trades</p>
              <p className="mt-1 text-xl font-bold tabular-nums text-dark-text">{trades.length}</p>
              <p className="mt-1 text-xs text-gray-500">Synced from MT5</p>
            </div>
          </div>
        </header>

        {/* Main Grid Layout */}
        <main id="main-content" tabIndex={-1} className="space-y-5 outline-none sm:space-y-6">
          {/* Flow & decision diagram */}
          <FlowDiagram
            currentStatus={currentStatus}
            todayPnL={todayProfitLoss}
            profitTargetAmount={profitTargetAmount}
            maxLossAmount={maxLossAmount}
          />

          <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3">
            {/* Column 1: Input, Rules, Chart */}
            <div className="space-y-4 sm:space-y-6 lg:col-span-2">
              {/* MT5 Status and Rules Row */}
              <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
                <MT5Status 
                  tradesCount={trades.length}
                />
                <DisciplineStatus 
                  latestDay={trades.length > 0 ? trades[0] : null}
                  rules={rules}
                  onUpdateRules={handleUpdateRules}
                  todayTrades={todayTrades}
                />
              </div>

              {/* Balance Chart - Full Width */}
              <BalanceChart 
                latestDay={trades.length > 0 ? trades[0] : null}
                allTrades={trades}
                totalDeposits={depositWithdrawalTotals.totalDeposits}
                totalWithdrawals={depositWithdrawalTotals.totalWithdrawals}
              />
            </div>

            {/* Column 2: Total Summary */}
            <div className="space-y-4 sm:space-y-6">
              <TotalSummary days={days} />
            </div>
          </div>

          {/* Trade History - Full Width */}
          {displayedTrades.length > 0 && (
            <div className="w-full">
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-xl font-bold tracking-tight text-dark-text sm:text-2xl">
                  Trade History ({displayedTrades.length} of {trades.length})
                </h2>
                {!showAllTrades && trades.length > INITIAL_TRADE_LIMIT && (
                  <button
                    onClick={handleShowAllTrades}
                    className="dash-focus self-start rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 active:bg-blue-700 sm:self-auto"
                  >
                    Load All {trades.length} Trades
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {displayedTrades.slice(0, 6).map((trade, index) => {
                  return (
                    <DailySummary 
                      key={trade.id}
                      day={trade}
                      dayIndex={index}
                      allDays={displayedTrades}
                      rules={rules}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* History Table - Full Width */}
          <div className="w-full">
            <HistoryTable 
              days={displayedTrades.slice(0, 6)}
              rules={rules}
              onDeleteDay={handleDeleteTrade}
              onClearAll={handleClearAll}
            />
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
