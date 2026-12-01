import React from 'react';
import { TradingDay, DisciplineRules } from '../types';
import { calculateDayStats, formatCurrency, formatPercentage } from '../utils';

interface HistoryTableProps {
  days: TradingDay[];
  rules: DisciplineRules;
  onDeleteDay: (dayId: string) => void;
  onClearAll: () => void;
}

/**
 * HistoryTable Component
 * Displays complete trading history in table format
 */
export const HistoryTable: React.FC<HistoryTableProps> = ({ 
  days, 
  rules,
  onDeleteDay,
  onClearAll 
}) => {
  if (days.length === 0) {
    return (
      <div className="dash-card p-5 sm:p-6">
        <h2 className="mb-4 text-lg font-bold tracking-tight text-dark-text sm:text-xl">History</h2>
        <p className="py-8 text-center text-sm text-gray-400">No trading days recorded yet.</p>
      </div>
    );
  }

  return (
    <div className="dash-card w-full p-4 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold tracking-tight text-dark-text sm:text-xl">History</h2>
        <button
          type="button"
          onClick={() => {
            if (window.confirm('Clear all data? This cannot be undone.')) {
              onClearAll();
            }
          }}
          className="dash-focus inline-flex min-h-[44px] items-center rounded-md px-3 py-2 text-sm font-medium text-loss transition-colors hover:bg-red-500/10 hover:text-red-300 active:bg-red-500/20 sm:min-h-[36px] sm:py-1.5"
        >
          Clear All
        </button>
      </div>
      
      <div className="max-h-[600px] overflow-x-auto overflow-y-auto">
        <table className="w-full text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-dark-border">
              <th scope="col" className="px-2 py-2.5 text-left font-medium text-gray-400 whitespace-nowrap">Trade</th>
              <th scope="col" className="px-2 py-2.5 text-right font-medium text-gray-400 whitespace-nowrap">Start</th>
              <th scope="col" className="px-2 py-2.5 text-right font-medium text-gray-400 whitespace-nowrap">P/L</th>
              <th scope="col" className="px-2 py-2.5 text-right font-medium text-gray-400 whitespace-nowrap">Dep</th>
              <th scope="col" className="px-2 py-2.5 text-right font-medium text-gray-400 whitespace-nowrap">With</th>
              <th scope="col" className="px-2 py-2.5 text-right font-medium text-gray-400 whitespace-nowrap">Total</th>
              <th scope="col" className="px-2 py-2.5 text-right font-medium text-gray-400 whitespace-nowrap">DD</th>
              <th scope="col" className="px-2 py-2.5 text-center font-medium text-gray-400 whitespace-nowrap">Status</th>
              <th scope="col" className="px-2 py-2.5 text-center font-medium text-gray-400 whitespace-nowrap">Del</th>
            </tr>
          </thead>
          <tbody>
            {days.map((day, index) => {
              const stats = calculateDayStats(days, index, rules);
              const statusColor = 
                stats.status === 'TARGET_HIT' ? 'text-profit' :
                stats.status === 'MAX_LOSS' ? 'text-loss' : 'text-warning';
              
              return (
                <tr 
                  key={day.id} 
                  className="border-b border-dark-border/50 transition-colors hover:bg-dark-bg/50"
                >
                  <td className="px-2 py-2.5 font-medium text-dark-text whitespace-nowrap tabular-nums">
                    {day.tradeNumber}
                  </td>
                  <td className="px-2 py-2.5 text-right text-xs text-dark-text whitespace-nowrap tabular-nums sm:text-sm">
                    {day.startingBalance.toFixed(0)}¢
                  </td>
                  <td className={`px-2 py-2.5 text-right text-xs font-medium whitespace-nowrap tabular-nums sm:text-sm ${
                    day.profitLoss >= 0 ? 'text-profit' : 'text-loss'
                  }`}>
                    {formatCurrency(day.profitLoss)}
                  </td>
                  <td className="px-2 py-2.5 text-right text-xs text-green-400 whitespace-nowrap tabular-nums sm:text-sm">
                    {day.deposit ? `+${day.deposit.toFixed(0)}¢` : '-'}
                  </td>
                  <td className="px-2 py-2.5 text-right text-xs text-red-400 whitespace-nowrap tabular-nums sm:text-sm">
                    {day.withdrawal ? `-${day.withdrawal.toFixed(0)}¢` : '-'}
                  </td>
                  <td className="px-2 py-2.5 text-right text-xs font-bold text-dark-text whitespace-nowrap tabular-nums sm:text-sm">
                    {stats.totalBalance.toFixed(0)}¢
                  </td>
                  <td className="px-2 py-2.5 text-right text-xs text-gray-400 whitespace-nowrap tabular-nums sm:text-sm">
                    {formatPercentage(stats.drawdown)}
                  </td>
                  <td className={`px-2 py-2.5 text-center text-xs font-semibold ${statusColor}`}>
                    <span aria-hidden="true">
                      {stats.status === 'TARGET_HIT' ? '🟢' : stats.status === 'MAX_LOSS' ? '🔴' : '🟡'}
                    </span>
                    <span className="sr-only">{stats.status.replace('_', ' ')}</span>
                  </td>
                  <td className="px-2 py-1.5 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Delete Trade #${day.tradeNumber}?`)) {
                          onDeleteDay(day.id);
                        }
                      }}
                      aria-label={`Delete trade #${day.tradeNumber}`}
                      className="dash-focus inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md text-xs font-medium text-loss transition-colors hover:bg-red-500/10 hover:text-red-300 active:bg-red-500/20 sm:min-h-[32px] sm:min-w-[32px]"
                    >
                      <span aria-hidden="true">✕</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
