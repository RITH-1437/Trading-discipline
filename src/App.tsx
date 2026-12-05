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
import { getTodayTrades, determineTradingStatus } from './utils';
import { MT5Status } from './components/MT5Status';
import { DisciplineStatus } from './components/DisciplineStatus';
import { HistoryTable } from './components/HistoryTable';
import { TotalSummary } from './components/TotalSummary';
import { BalanceChart } from './components/BalanceChart';
import { FlowDiagram } from './components/FlowDiagram';

/**
 * Main App Component
 * Trading Discipline Dashboard - real-time MT5 sync with daily discipline rules.
 */
function App() {
  const [trades, setTrades] = useState<TradingTrade[]>([]);
  const [rules, setRules] = useState<DisciplineRules>({ maxDailyLossPercent: 6, dailyProfitTargetPercent: 16.5 });
  const [depositWithdrawalTotals, setDepositWithdrawalTotals] = useState({ totalDeposits: 0, totalWithdrawals: 0 });
  const [loading, setLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [showFlow, setShowFlow] = useState(false);

  // Subscribe to real-time Firebase updates
  useEffect(() => {
    setLoadingProgress(10);

    try {
      const unsubscribeTrades = subscribeTradingTrades(
        (newTrades) => {
          setLoadingProgress(100);
          setTrades(newTrades);
          setError(null);
          setLoading(false);
        },
        (err) => {
          console.error('Firebase error:', err);
          setError(err.message);
          setLoading(false);
        }
      );

      const unsubscribeRules = subscribeDisciplineRules((newRules) => {
        setRules(newRules);
      });

      const unsubscribeDepositWithdrawal = subscribeDepositWithdrawal((totals) => {
        setDepositWithdrawalTotals(totals);
      });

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

  const handleDeleteTrade = async (tradeId: string) => {
    try {
      const newTrades = trades.filter((t) => t.id !== tradeId);
      await saveTradingTrades(newTrades);
    } catch (err) {
      console.error('Error deleting trade:', err);
      alert('Failed to delete trade. Please try again.');
    }
  };

  const handleClearAll = async () => {
    try {
      await clearAllData();
    } catch (err) {
      console.error('Error clearing data:', err);
      alert('Failed to clear all data.');
    }
  };

  const handleUpdateRules = async (newRules: DisciplineRules) => {
    await saveDisciplineRules(newRules);
  };

  // Derived values (no static/fake data: empty = 0 / last known)
  const todayTrades = getTodayTrades(trades);
  const todayProfitLoss = todayTrades.reduce((sum, trade) => sum + trade.profitLoss, 0);
  const lastTrade = trades.length > 0 ? trades[0] : null;
  const todayStartBalance = todayTrades.length > 0 ? todayTrades[0].startingBalance : (lastTrade?.startingBalance ?? 0);
  const currentStatus =
    todayTrades.length > 0 ? determineTradingStatus(todayProfitLoss, todayStartBalance, rules) : 'CONTINUE';
  const profitTargetAmount = (todayStartBalance * rules.dailyProfitTargetPercent) / 100;
  const maxLossAmount = (todayStartBalance * rules.maxDailyLossPercent) / 100;
  const netWorth = depositWithdrawalTotals.totalDeposits - depositWithdrawalTotals.totalWithdrawals + trades.reduce((sum, t) => sum + t.profitLoss, 0);
  const totalProfitLoss = trades.reduce((sum, t) => sum + t.profitLoss, 0);

  if (loading || error) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4 py-10">
        <div className="w-full max-w-2xl text-center">
          {error ? (
            <div role="alert">
              <div className="mb-5 text-5xl sm:text-6xl" aria-hidden="true">!</div>
              <h1 className="mb-3 text-xl font-bold text-red-400 sm:text-2xl">Database Connection Error</h1>
              <div className="mb-6 text-base text-red-300/90 sm:text-lg">{error}</div>
              <div className="rounded-2xl border border-red-500/30 bg-dark-card p-5 text-left shadow-2xl sm:p-6">
                <div className="mb-3 text-lg font-semibold text-dark-text">How to Fix:</div>
                <ol className="list-decimal list-inside space-y-2 text-sm text-gray-300 sm:text-base">
                  <li>
                    Go to{' '}
                    <a
                      href="https://console.firebase.google.com/project/trading-discipline/database/trading-discipline-default-rtdb/rules"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="dash-focus rounded text-blue-400 underline decoration-blue-400/40 underline-offset-2 transition-colors hover:text-blue-300 hover:decoration-blue-300"
                    >
                      Firebase Console - Database Rules
                    </a>
                  </li>
                  <li>
                    Make sure the rules are set to:
                    <pre className="bg-dark-bg rounded p-3 mt-2 text-sm overflow-x-auto">{`{
  "rules": {
    ".read": true,
    ".write": true
  }
}`}</pre>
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
                Refresh Page
              </button>
            </div>
          ) : (
            <div role="status" aria-live="polite">
              <div className="mb-4 text-4xl" aria-hidden="true">...</div>
              <div className="mb-4 text-lg text-dark-text sm:text-xl">Loading your trading data...</div>
              <div
                className="mx-auto h-2 w-56 overflow-hidden rounded-full bg-dark-border sm:w-72"
                role="progressbar"
                aria-valuenow={loadingProgress}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div className="h-2 rounded-full bg-blue-500 transition-all duration-300" style={{ width: `${loadingProgress}%` }}></div>
              </div>
              <div className="mt-2 text-sm text-gray-400 tabular-nums">{loadingProgress}%</div>
              {trades.length > 0 && <div className="mt-2 text-sm text-blue-400">Loaded {trades.length} trades...</div>}
            </div>
          )}
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 sm:py-8">
      <a
        href="#main-content"
        className="dash-focus sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-blue-600 focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <header className="mb-6 sm:mb-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400/80">MT5 Auto-Sync • Firebase Live</p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-dark-text sm:text-3xl">Trading Discipline Dashboard</h1>
              <p className="mt-1 text-sm text-gray-400">Track trades, respect daily limits, protect consistency.</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${currentStatus === 'CONTINUE' ? 'border-amber-500/40 bg-amber-500/10 text-amber-300' : currentStatus === 'TARGET_HIT' ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300' : 'border-red-500/40 bg-red-500/10 text-red-300'}`}>
                <span className={`h-2 w-2 rounded-full ${currentStatus === 'CONTINUE' ? 'bg-amber-400' : currentStatus === 'TARGET_HIT' ? 'bg-emerald-400' : 'bg-red-400'}`} aria-hidden="true" />
                {currentStatus === 'CONTINUE' ? 'CONTINUE' : currentStatus === 'TARGET_HIT' ? 'TARGET HIT' : 'MAX LOSS'}
              </span>
            </div>
          </div>

          {/* Key metrics (real data only; 0 when empty) */}
          <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="dash-card p-4">
              <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400">Today's P/L</p>
              <p className={`mt-1 text-xl font-bold tabular-nums ${todayProfitLoss >= 0 ? 'text-profit' : 'text-loss'}`}>
                {todayProfitLoss >= 0 ? '+' : ''}{todayProfitLoss.toFixed(2)}$
              </p>
              <p className="mt-1 text-xs text-gray-500">{todayTrades.length} trade{todayTrades.length === 1 ? '' : 's'} today</p>
            </div>
            <div className="dash-card p-4">
              <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400">Net Worth</p>
              <p className={`mt-1 text-xl font-bold tabular-nums ${netWorth >= 0 ? 'text-profit' : 'text-loss'}`}>
                {netWorth >= 0 ? '+' : ''}{netWorth.toFixed(2)}$
              </p>
              <p className="mt-1 text-xs text-gray-500">Deposits - withdrawals + P/L</p>
            </div>
            <div className="dash-card p-4">
              <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400">Total P/L</p>
              <p className={`mt-1 text-xl font-bold tabular-nums ${totalProfitLoss >= 0 ? 'text-profit' : 'text-loss'}`}>
                {totalProfitLoss >= 0 ? '+' : ''}{totalProfitLoss.toFixed(2)}$
              </p>
              <p className="mt-1 text-xs text-gray-500">All synced trades</p>
            </div>
            <div className="dash-card p-4">
              <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400">Total Trades</p>
              <p className="mt-1 text-xl font-bold tabular-nums text-dark-text">{trades.length}</p>
              <p className="mt-1 text-xs text-gray-500">Last balance: {(lastTrade?.startingBalance ?? 0).toFixed(2)}$</p>
            </div>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="space-y-5 outline-none sm:space-y-6">
          {/* Flow & decision diagram (collapsible to keep UI clean) */}
          <div className="dash-card overflow-hidden">
            <button
              type="button"
              onClick={() => setShowFlow((v) => !v)}
              className="dash-focus flex w-full items-center justify-between gap-3 px-5 py-4 text-left sm:px-6"
              aria-expanded={showFlow}
              aria-controls="flow-diagram-panel"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-400/80">System overview</p>
                <h2 className="mt-1 text-base font-bold tracking-tight text-dark-text sm:text-lg">Flow &amp; Discipline Diagram</h2>
                <p className="mt-0.5 text-sm text-gray-400">See the MT5 sync flow and the daily stop/continue decision.</p>
              </div>
              <span className="inline-flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg border border-dark-border bg-dark-bg text-gray-300">
                <svg className={`h-4 w-4 transition-transform ${showFlow ? 'rotate-180' : ''}`} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.24a.75.75 0 01-1.06 0L5.21 8.29a.75.75 0 01.02-1.08z" clipRule="evenodd" />
                </svg>
              </span>
            </button>
            {showFlow && (
              <div id="flow-diagram-panel" className="border-t border-dark-border px-5 pb-5 pt-4 sm:px-6 sm:pb-6">
                <FlowDiagram
                  currentStatus={currentStatus}
                  todayPnL={todayProfitLoss}
                  profitTargetAmount={profitTargetAmount}
                  maxLossAmount={maxLossAmount}
                />
              </div>
            )}
          </div>

          {/* Main grid: discipline + status + balance + summary */}
          <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3">
            <div className="space-y-4 sm:space-y-6 lg:col-span-2">
              <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
                <DisciplineStatus
                  latestDay={lastTrade}
                  rules={rules}
                  onUpdateRules={handleUpdateRules}
                  todayTrades={todayTrades}
                />
                <MT5Status tradesCount={trades.length} />
              </div>

              <BalanceChart
                latestDay={lastTrade}
                allTrades={trades}
                totalDeposits={depositWithdrawalTotals.totalDeposits}
                totalWithdrawals={depositWithdrawalTotals.totalWithdrawals}
              />
            </div>

            <div className="space-y-4 sm:space-y-6">
              <TotalSummary days={trades} />
            </div>
          </div>

          {/* Trade history (single, clean table) */}
          <div className="w-full">
            <HistoryTable
              days={trades}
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
