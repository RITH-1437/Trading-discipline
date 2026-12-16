import { TradingTrade, DisciplineRules, TradingStatus, LedgerRow, DayStats } from './types';

/** Days of history the dashboard shows (matches HISTORY_DAYS in mt5_connector.py) */
export const HISTORY_DAYS = 30;

/**
 * Local YYYY-MM-DD. The connector stamps `date` in local time, so "today"
 * must be local too (toISOString() is UTC and rolls over at the wrong hour).
 */
export const toLocalDate = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const getTodayDate = (): string => toLocalDate(new Date());

/** Trades closed in the last `days` days (inclusive of today) */
export const filterRecentTrades = (trades: TradingTrade[], days = HISTORY_DAYS): TradingTrade[] => {
  const from = new Date();
  from.setHours(0, 0, 0, 0);
  from.setDate(from.getDate() - (days - 1));
  const fromDate = toLocalDate(from);
  return trades.filter((t) => t.date >= fromDate);
};

/** Trades sorted oldest first (input is not mutated) */
export const sortChronological = (trades: TradingTrade[]): TradingTrade[] =>
  [...trades].sort((a, b) => a.timestamp - b.timestamp || a.tradeNumber - b.tradeNumber);

export const getTodayTrades = (trades: TradingTrade[]): TradingTrade[] => {
  const today = getTodayDate();
  return trades.filter((trade) => trade.date === today);
};

const endingBalance = (t: TradingTrade): number =>
  t.startingBalance + t.profitLoss + (t.deposit || 0) - (t.withdrawal || 0);

/**
 * Running balance and drawdown for every trade, in one O(n) pass.
 * Each trade's own startingBalance is the anchor, so deposits between
 * trades don't count as profit and the curve stays exact.
 */
export const buildLedger = (trades: TradingTrade[]): LedgerRow[] => {
  const ordered = sortChronological(trades);
  let peak = 0;
  return ordered.map((trade) => {
    const balanceAfter = endingBalance(trade);
    peak = Math.max(peak, trade.startingBalance, balanceAfter);
    const drawdownPercent = peak > 0 ? ((peak - balanceAfter) / peak) * 100 : 0;
    return { trade, balanceAfter, drawdownPercent };
  });
};

export const determineTradingStatus = (
  dailyProfitLoss: number,
  startingBalance: number,
  rules: DisciplineRules
): TradingStatus => {
  if (startingBalance <= 0) return 'CONTINUE';
  const profitTarget = (startingBalance * rules.dailyProfitTargetPercent) / 100;
  const maxLoss = -((startingBalance * rules.maxDailyLossPercent) / 100);

  if (dailyProfitLoss >= profitTarget) return 'TARGET_HIT';
  if (dailyProfitLoss <= maxLoss) return 'MAX_LOSS';
  return 'CONTINUE';
};

/**
 * Per-day results against the rules, newest day first. Also counts trades
 * taken after the day already hit its target or max loss: the rule breaks.
 */
export const buildDayStats = (trades: TradingTrade[], rules: DisciplineRules): DayStats[] => {
  const byDate = new Map<string, TradingTrade[]>();
  for (const t of sortChronological(trades)) {
    const list = byDate.get(t.date);
    if (list) list.push(t);
    else byDate.set(t.date, [t]);
  }

  const days: DayStats[] = [];
  byDate.forEach((dayTrades, date) => {
    const startingBalance = dayTrades[0].startingBalance;
    let running = 0;
    let stopped = false;
    let tradesAfterStop = 0;
    let profitLossAfterStop = 0;

    for (const t of dayTrades) {
      if (stopped) {
        tradesAfterStop += 1;
        profitLossAfterStop += t.profitLoss;
      }
      running += t.profitLoss;
      if (!stopped && determineTradingStatus(running, startingBalance, rules) !== 'CONTINUE') {
        stopped = true;
      }
    }

    days.push({
      date,
      trades: dayTrades,
      startingBalance,
      profitLoss: running,
      profitLossPercent: startingBalance > 0 ? (running / startingBalance) * 100 : 0,
      wins: dayTrades.filter((t) => t.profitLoss > 0).length,
      losses: dayTrades.filter((t) => t.profitLoss < 0).length,
      status: determineTradingStatus(running, startingBalance, rules),
      tradesAfterStop,
      profitLossAfterStop,
    });
  });

  return days.sort((a, b) => b.date.localeCompare(a.date));
};

/**
 * Currency display. A "USC" account is a cent account, shown with ¢.
 */
export const currencySymbol = (currency?: string): string => {
  switch ((currency || '').toUpperCase()) {
    case 'USC':
      return '¢';
    case 'USD':
      return '$';
    case 'EUR':
      return '€';
    case 'GBP':
      return '£';
    case '':
      return '';
    default:
      return ` ${currency}`;
  }
};

const numberFormat = new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** 1,234.56¢ */
export const formatMoney = (amount: number, currency?: string): string =>
  `${numberFormat.format(amount)}${currencySymbol(currency)}`;

/** +1,234.56¢ / -12.00¢ */
export const formatSignedMoney = (amount: number, currency?: string): string =>
  `${amount > 0 ? '+' : ''}${formatMoney(amount, currency)}`;

export const formatPercentage = (value: number): string => `${value.toFixed(2)}%`;

export const formatSignedPercentage = (value: number): string => `${value > 0 ? '+' : ''}${value.toFixed(2)}%`;

/** "Mon, Dec 15" from YYYY-MM-DD, without timezone shifting */
export const formatDayLabel = (date: string): string => {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
};

export const formatTime = (timestamp: number): string =>
  new Date(timestamp).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });

/** "XAUUSDc | BUY | Vol: 0.01" -> "BUY" */
export const tradeSide = (trade: TradingTrade): string | null => {
  const match = trade.note?.match(/\b(BUY|SELL)\b/);
  return match ? match[1] : null;
};
