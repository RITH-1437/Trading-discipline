import React from 'react';
import { TradingDay, DisciplineRules } from '../types';
import { calculateDayStats, formatCurrency, formatPercentage } from '../utils';

interface DailySummaryProps {
  day: TradingDay;
  dayIndex: number;
  allDays: TradingDay[];
  rules: DisciplineRules;
}

/**
 * DailySummary Component
 * Displays summary card for a single trading day
 */
export const DailySummary: React.FC<DailySummaryProps> = ({ 
  day, 
  dayIndex, 
  allDays,
  rules 
}) => {
  const stats = calculateDayStats(allDays, dayIndex, rules);
  
  const getStatusColor = () => {
    switch (stats.status) {
      case 'TARGET_HIT':
        return 'text-profit';
      case 'MAX_LOSS':
        return 'text-loss';
      default:
        return 'text-warning';
    }
  };
  
  const getPLColor = () => {
    return day.profitLoss >= 0 ? 'text-profit' : 'text-loss';
  };

  return (
    <div className="dash-card dash-card-hover p-5">
      <div className="mb-3 flex items-start justify-between gap-2">
        <h3 className="text-lg font-bold tracking-tight text-dark-text">Trade #{day.tradeNumber}</h3>
        <span className={`text-sm font-semibold ${stats.isWin ? 'text-profit' : 'text-loss'}`}>
          {stats.isWin ? 'WIN' : 'LOSS'}
        </span>
      </div>
      
      <div className="space-y-2 text-sm">
        <div className="flex justify-between gap-2">
          <span className="text-gray-400">Start:</span>
          <span className="font-medium text-dark-text tabular-nums">{day.startingBalance.toFixed(2)}¢</span>
        </div>
        
        <div className="flex justify-between gap-2">
          <span className="text-gray-400">P/L:</span>
          <span className={`font-medium tabular-nums ${getPLColor()}`}>
            {formatCurrency(day.profitLoss)}
          </span>
        </div>
        
        <div className="flex justify-between gap-2">
          <span className="text-gray-400">Total:</span>
          <span className="font-bold text-dark-text tabular-nums">{stats.totalBalance.toFixed(2)}¢</span>
        </div>
        
        <div className="flex justify-between gap-2">
          <span className="text-gray-400">Drawdown:</span>
          <span className="text-dark-text tabular-nums">{formatPercentage(stats.drawdown)}</span>
        </div>
        
        <div className="mt-2 border-t border-dark-border pt-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-gray-400">Status:</span>
            <span className={`font-bold ${getStatusColor()}`}>
              {stats.status.replace('_', ' ')}
            </span>
          </div>
        </div>
        
        {day.note && (
          <div className="mt-2 border-t border-dark-border pt-2">
            <p className="text-xs italic text-gray-400">"{day.note}"</p>
          </div>
        )}
      </div>
    </div>
  );
};
