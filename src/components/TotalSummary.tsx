import React from 'react';
import { TradingDay } from '../types';
import { formatCurrency } from '../utils';

interface TotalSummaryProps {
  days: TradingDay[];
}

/**
 * TotalSummary Component
 * Displays aggregate statistics across all trading days
 */
export const TotalSummary: React.FC<TotalSummaryProps> = ({ days }) => {
  if (days.length === 0) return null;

  // Calculate total profit/loss
  const totalProfitLoss = days.reduce((sum, day) => sum + day.profitLoss, 0);
  
  // Calculate win/loss days
  const winDays = days.filter(day => day.profitLoss > 0).length;
  const lossDays = days.filter(day => day.profitLoss < 0).length;
  const breakEvenDays = days.filter(day => day.profitLoss === 0).length;
  
  // Calculate win rate
  const winRate = days.length > 0 ? (winDays / days.length) * 100 : 0;
  
  // Get current balance
  const startingBalance = days[0]?.startingBalance || 0;
  const currentBalance = startingBalance + totalProfitLoss;
  
  // Calculate ROI (protect against division by zero)
  const roi = startingBalance > 0 ? ((totalProfitLoss / startingBalance) * 100) : 0;

  return (
    <div className="dash-card p-5 sm:p-6">
      <h2 className="mb-5 text-lg font-bold tracking-tight text-dark-text sm:text-xl">Total Summary</h2>
      
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
        <div className="rounded-lg border border-dark-border bg-dark-bg p-4">
          <div className="mb-1 text-xs font-medium text-gray-400 sm:text-sm">Total P/L</div>
          <div className={`text-xl font-bold tabular-nums sm:text-2xl ${totalProfitLoss >= 0 ? 'text-profit' : 'text-loss'}`}>
            {formatCurrency(totalProfitLoss)}
          </div>
        </div>
        
        <div className="rounded-lg border border-dark-border bg-dark-bg p-4">
          <div className="mb-1 text-xs font-medium text-gray-400 sm:text-sm">Current Balance</div>
          <div className="text-xl font-bold text-dark-text tabular-nums sm:text-2xl">
            {currentBalance.toFixed(2)}¢
          </div>
        </div>
        
        <div className="rounded-lg border border-dark-border bg-dark-bg p-4">
          <div className="mb-1 text-xs font-medium text-gray-400 sm:text-sm">ROI</div>
          <div className={`text-xl font-bold tabular-nums sm:text-2xl ${roi >= 0 ? 'text-profit' : 'text-loss'}`}>
            {roi >= 0 ? '+' : ''}{roi.toFixed(2)}%
          </div>
        </div>
        
        <div className="rounded-lg border border-dark-border bg-dark-bg p-4">
          <div className="mb-1 text-xs font-medium text-gray-400 sm:text-sm">Win Rate</div>
          <div className="text-xl font-bold text-dark-text tabular-nums sm:text-2xl">
            {winRate.toFixed(1)}%
          </div>
        </div>
        
        <div className="rounded-lg border border-dark-border bg-dark-bg p-4">
          <div className="mb-1 text-xs font-medium text-gray-400 sm:text-sm">Win Days</div>
          <div className="text-xl font-bold text-profit tabular-nums sm:text-2xl">
            {winDays}
          </div>
        </div>
        
        <div className="rounded-lg border border-dark-border bg-dark-bg p-4">
          <div className="mb-1 text-xs font-medium text-gray-400 sm:text-sm">Loss Days</div>
          <div className="text-xl font-bold text-loss tabular-nums sm:text-2xl">
            {lossDays}
          </div>
        </div>
        
        <div className="rounded-lg border border-dark-border bg-dark-bg p-4">
          <div className="mb-1 text-xs font-medium text-gray-400 sm:text-sm">Break Even</div>
          <div className="text-xl font-bold text-warning tabular-nums sm:text-2xl">
            {breakEvenDays}
          </div>
        </div>
        
        <div className="rounded-lg border border-dark-border bg-dark-bg p-4">
          <div className="mb-1 text-xs font-medium text-gray-400 sm:text-sm">Total Days</div>
          <div className="text-xl font-bold text-dark-text tabular-nums sm:text-2xl">
            {days.length}
          </div>
        </div>
      </div>
    </div>
  );
};
