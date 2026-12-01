import React from 'react';
import { TradingDay } from '../types';
import { FinancialDonutChart } from './FinancialDonutChart';

interface BalanceChartProps {
  latestDay: TradingDay | null;
  allTrades?: TradingDay[];
  totalDeposits?: number;
  totalWithdrawals?: number;
}

/**
 * BalanceChart Component
 * Displays balance and profit as a circular progress chart
 */
export const BalanceChart: React.FC<BalanceChartProps> = ({ 
  latestDay, 
  allTrades = [],
  totalDeposits = 0, 
  totalWithdrawals = 0 
}) => {
  console.log('BalanceChart props:', { totalDeposits, totalWithdrawals, tradesCount: allTrades.length });
  
  if (!latestDay) {
    return (
      <div className="dash-card p-5 sm:p-6">
        <div className="mb-3 flex items-start justify-between">
          <h2 className="text-lg font-bold tracking-tight text-dark-text sm:text-xl">Balance Chart</h2>
        </div>
        <p className="py-4 text-center text-sm text-gray-400">No data</p>
      </div>
    );
  }

  // Calculate total profit/loss from all trades
  const totalProfitLoss = allTrades.reduce((sum, trade) => sum + trade.profitLoss, 0);

  return (
    <div className="dash-card dash-card-hover p-5 sm:p-6">
      <div className="mb-4 flex items-start justify-between">
        <h2 className="text-lg font-bold tracking-tight text-dark-text sm:text-xl">Balance Chart</h2>
      </div>
      <div className="flex justify-center py-2">
        <FinancialDonutChart 
          deposits={totalDeposits}
          withdrawals={totalWithdrawals}
          loss={totalProfitLoss}
        />
      </div>
      
      {/* Deposit/Withdrawal Info - Always visible */}
      <div className="mt-5 space-y-2.5 border-t border-dark-border pt-4 text-sm sm:text-base">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2 text-green-400">
            <span aria-hidden="true">📥</span>
            <span>Total Deposits:</span>
          </span>
          <span className="font-bold text-green-400 tabular-nums">
            +{totalDeposits.toFixed(2)}¢
          </span>
        </div>
        
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2 text-yellow-400">
            <span aria-hidden="true">📤</span>
            <span>Total Withdrawals:</span>
          </span>
          <span className="font-bold text-yellow-400 tabular-nums">
            -{totalWithdrawals.toFixed(2)}¢
          </span>
        </div>
        
        <div className="flex items-center justify-between gap-2">
          <span className={`flex items-center gap-2 ${totalProfitLoss >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            <span aria-hidden="true">📊</span>
            <span>Total Profit/Loss:</span>
          </span>
          <span className={`font-bold tabular-nums ${totalProfitLoss >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {totalProfitLoss >= 0 ? '+' : ''}{totalProfitLoss.toFixed(2)}¢
          </span>
        </div>
        
        <div className="border-t border-dark-border/50 pt-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-blue-400">
              <span aria-hidden="true">💼</span>
              <span>Net Worth:</span>
            </span>
            <span className={`text-lg font-bold tabular-nums sm:text-xl ${
              (totalDeposits - totalWithdrawals + totalProfitLoss) >= 0 ? 'text-green-400' : 'text-red-400'
            }`}>
              {(totalDeposits - totalWithdrawals + totalProfitLoss) >= 0 ? '+' : ''}
              {(totalDeposits - totalWithdrawals + totalProfitLoss).toFixed(2)}¢
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
