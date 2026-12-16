import React from 'react';
import { TradingDay } from '../types';
import { FinancialDonutChart } from './FinancialDonutChart';
import { formatMoney, formatSignedMoney } from '../utils';

interface BalanceChartProps {
  latestDay: TradingDay | null;
  allTrades?: TradingDay[];
  totalDeposits?: number;
  totalWithdrawals?: number;
  currency?: string;
}

/**
 * BalanceChart Component
 * Displays balance/profit breakdown. Shows zeros when there is no data.
 */
export const BalanceChart: React.FC<BalanceChartProps> = ({
  allTrades = [],
  totalDeposits = 0,
  totalWithdrawals = 0,
  currency,
}) => {
  const totalProfitLoss = allTrades.reduce((sum, trade) => sum + trade.profitLoss, 0);
  const netWorth = totalDeposits - totalWithdrawals + totalProfitLoss;
  const hasData = allTrades.length > 0 || totalDeposits > 0 || totalWithdrawals > 0;

  return (
    <div className="dash-card dash-card-hover p-5 sm:p-6">
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-dark-text sm:text-xl">Balance Breakdown</h2>
          <p className="mt-1 text-sm text-gray-400">{hasData ? 'Based on synced account activity.' : 'No data yet — values will appear after sync.'}</p>
        </div>
      </div>

      <div className="flex justify-center py-2">
        <FinancialDonutChart
          deposits={totalDeposits}
          withdrawals={totalWithdrawals}
          loss={totalProfitLoss}
        />
      </div>

      <div className="mt-5 space-y-2.5 border-t border-dark-border pt-4 text-sm sm:text-base">
        <div className="flex items-center justify-between gap-2">
          <span className="text-gray-400">Total Deposits</span>
          <span className="font-semibold text-green-400 tabular-nums">{formatSignedMoney(totalDeposits, currency)}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-gray-400">Total Withdrawals</span>
          <span className="font-semibold text-yellow-400 tabular-nums">{formatSignedMoney(-totalWithdrawals, currency)}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-gray-400">Total Profit/Loss</span>
          <span className={`font-semibold tabular-nums ${totalProfitLoss >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {formatSignedMoney(totalProfitLoss, currency)}
          </span>
        </div>
        <div className="border-t border-dark-border/50 pt-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium text-gray-300">Net Worth</span>
            <span className={`text-lg font-bold tabular-nums sm:text-xl ${netWorth >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {formatMoney(netWorth, currency)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
