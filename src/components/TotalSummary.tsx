import React from 'react';
import { DayStats, LedgerRow } from '../types';
import { formatDayLabel, formatMoney, formatPercentage, formatSignedMoney, formatSignedPercentage } from '../utils';

interface TotalSummaryProps {
  ledger: LedgerRow[]; // Oldest first
  days: DayStats[];
  currency?: string;
}

/**
 * Performance over the history window. Zeros when there is no data.
 */
export const TotalSummary: React.FC<TotalSummaryProps> = ({ ledger, days, currency }) => {
  const trades = ledger.map((r) => r.trade);
  const wins = trades.filter((t) => t.profitLoss > 0);
  const losses = trades.filter((t) => t.profitLoss < 0);
  const grossProfit = wins.reduce((s, t) => s + t.profitLoss, 0);
  const grossLoss = -losses.reduce((s, t) => s + t.profitLoss, 0);
  const totalProfitLoss = grossProfit - grossLoss;

  const winRate = trades.length > 0 ? (wins.length / trades.length) * 100 : 0;
  const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : grossProfit > 0 ? Infinity : 0;
  const avgWin = wins.length > 0 ? grossProfit / wins.length : 0;
  const avgLoss = losses.length > 0 ? grossLoss / losses.length : 0;
  const maxDrawdown = ledger.reduce((m, r) => Math.max(m, r.drawdownPercent), 0);

  const baseBalance = ledger[0]?.trade.startingBalance ?? 0;
  const returnPct = baseBalance > 0 ? (totalProfitLoss / baseBalance) * 100 : 0;

  const best = days.reduce<DayStats | null>((b, d) => (!b || d.profitLoss > b.profitLoss ? d : b), null);
  const worst = days.reduce<DayStats | null>((w, d) => (!w || d.profitLoss < w.profitLoss ? d : w), null);

  return (
    <div className="dash-card p-5 sm:p-6">
      <div className="mb-4">
        <h2 className="text-lg font-bold tracking-tight text-dark-text sm:text-xl">Performance</h2>
        <p className="mt-1 text-sm text-gray-400">Last 30 days of closed trades</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Tile label="Net P/L" value={formatSignedMoney(totalProfitLoss, currency)} tone={totalProfitLoss >= 0 ? 'profit' : 'loss'} sub={formatSignedPercentage(returnPct)} />
        <Tile label="Win rate" value={formatPercentage(winRate)} sub={`${wins.length}W / ${losses.length}L`} />
        <Tile
          label="Profit factor"
          value={profitFactor === Infinity ? '∞' : profitFactor.toFixed(2)}
          tone={profitFactor >= 1 ? 'profit' : trades.length ? 'loss' : undefined}
          sub="Gross win ÷ gross loss"
        />
        <Tile label="Max drawdown" value={formatPercentage(maxDrawdown)} tone={maxDrawdown > 0 ? 'loss' : undefined} sub="From running peak" />
        <Tile label="Avg win" value={formatMoney(avgWin, currency)} tone="profit" />
        <Tile label="Avg loss" value={formatMoney(-avgLoss, currency)} tone={avgLoss > 0 ? 'loss' : undefined} sub={avgLoss > 0 ? `R:R ${(avgWin / avgLoss).toFixed(2)}` : undefined} />
        <Tile label="Best day" value={best ? formatSignedMoney(best.profitLoss, currency) : '—'} tone="profit" sub={best ? formatDayLabel(best.date) : undefined} />
        <Tile label="Worst day" value={worst ? formatSignedMoney(worst.profitLoss, currency) : '—'} tone={worst && worst.profitLoss < 0 ? 'loss' : undefined} sub={worst ? formatDayLabel(worst.date) : undefined} />
      </div>
    </div>
  );
};

const Tile: React.FC<{ label: string; value: string; sub?: string; tone?: 'profit' | 'loss' }> = ({ label, value, sub, tone }) => (
  <div className="rounded-lg border border-dark-border bg-dark-bg p-3.5">
    <div className="text-[11px] font-medium uppercase tracking-wider text-gray-400">{label}</div>
    <div className={`mt-1 text-lg font-bold tabular-nums ${tone === 'profit' ? 'text-profit' : tone === 'loss' ? 'text-loss' : 'text-dark-text'}`}>{value}</div>
    {sub && <div className="mt-0.5 text-xs text-gray-500">{sub}</div>}
  </div>
);
