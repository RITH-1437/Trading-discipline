import React from 'react';
import { TradingDay } from '../types';
import { formatCurrency } from '../utils';

interface TotalSummaryProps {
  days: TradingDay[];
}

/**
 * TotalSummary Component
 * Displays aggregate statistics. Shows zeros when there is no data.
 */
export const TotalSummary: React.FC<TotalSummaryProps> = ({ days }) => {
  const totalProfitLoss = days.reduce((sum, day) => sum + day.profitLoss, 0);
  const winDays = days.filter((day) => day.profitLoss > 0).length;
  const lossDays = days.filter((day) => day.profitLoss < 0).length;
  const breakEvenDays = days.filter((day) => day.profitLoss === 0).length;
  const winRate = days.length > 0 ? (winDays / days.length) * 100 : 0;

  // `days` is most-recent-first. Last known balance = most recent trade's ending balance.
  const lastTrade = days.length > 0 ? days[0] : null;
  const currentBalance = lastTrade
    ? lastTrade.startingBalance + lastTrade.profitLoss + (lastTrade.deposit || 0) - (lastTrade.withdrawal || 0)
    : 0;
  // ROI based on first known (oldest) starting balance when available.
  const oldestTrade = days.length > 0 ? days[days.length - 1] : null;
  const baseBalance = oldestTrade?.startingBalance ?? 0;
  const roi = baseBalance > 0 ? (totalProfitLoss / baseBalance) * 100 : 0;

  return (
    <div className="dash-card p-5 sm:p-6">
      <div className="mb-4">
        <h2 className="text-lg font-bold tracking-tight text-dark-text sm:text-xl">Performance Summary</h2>
        <p className="mt-1 text-sm text-gray-400">{days.length > 0 ? 'Based on synced trade history.' : 'No trades yet — showing zeros.'}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
        <div className="rounded-lg border border-dark-border bg-dark-bg p-4">
          <div className="mb-1 text-xs font-medium text-gray-400">Total P/L</div>
          <div className={`text-xl font-bold tabular-nums ${totalProfitLoss >= 0 ? 'text-profit' : 'text-loss'}`}>
            {formatCurrency(totalProfitLoss)}
          </div>
        </div>

        <div className="rounded-lg border border-dark-border bg-dark-bg p-4">
          <div className="mb-1 text-xs font-medium text-gray-400">Last Balance</div>
          <div className="text-xl font-bold text-dark-text tabular-nums">{currentBalance.toFixed(2)}$</div>
        </div>

        <div className="rounded-lg border border-dark-border bg-dark-bg p-4">
          <div className="mb-1 text-xs font-medium text-gray-400">ROI</div>
          <div className={`text-xl font-bold tabular-nums ${roi >= 0 ? 'text-profit' : 'text-loss'}`}>
            {roi >= 0 ? '+' : ''}{roi.toFixed(2)}%
          </div>
        </div>

        <div className="rounded-lg border border-dark-border bg-dark-bg p-4">
          <div className="mb-1 text-xs font-medium text-gray-400">Win Rate</div>
          <div className="text-xl font-bold text-dark-text tabular-nums">{winRate.toFixed(1)}%</div>
        </div>

        <div className="rounded-lg border border-dark-border bg-dark-bg p-4">
          <div className="mb-1 text-xs font-medium text-gray-400">Wins / Losses</div>
          <div className="text-lg font-bold tabular-nums">
            <span className="text-profit">{winDays}</span>
            <span className="mx-1 text-gray-500">/</span>
            <span className="text-loss">{lossDays}</span>
            <span className="ml-2 text-sm font-medium text-gray-400">({breakEvenDays} BE)</span>
          </div>
        </div>

        <div className="rounded-lg border border-dark-border bg-dark-bg p-4">
          <div className="mb-1 text-xs font-medium text-gray-400">Total Trades</div>
          <div className="text-xl font-bold text-dark-text tabular-nums">{days.length}</div>
        </div>
      </div>
    </div>
  );
};
