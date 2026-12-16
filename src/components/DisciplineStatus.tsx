import React from 'react';
import { DisciplineRules, TradingStatus } from '../types';
import { formatMoney, formatSignedMoney } from '../utils';

interface DisciplineStatusProps {
  rules: DisciplineRules;
  onUpdateRules: (rules: DisciplineRules) => void;
  todayTradeCount: number;
  todayProfitLoss: number;
  todayStartBalance: number;
  currentStatus: TradingStatus;
  currency?: string;
}

/**
 * DisciplineStatus Component
 * Displays current trading status based on discipline rules
 * Now checks against TOTAL daily P/L, not individual trades
 */
export const DisciplineStatus: React.FC<DisciplineStatusProps> = ({
  rules,
  onUpdateRules,
  todayTradeCount,
  todayProfitLoss,
  todayStartBalance,
  currentStatus,
  currency,
}) => {
  const [isEditing, setIsEditing] = React.useState(false);
  const [maxLoss, setMaxLoss] = React.useState(rules.maxDailyLossPercent.toString());
  const [profitTarget, setProfitTarget] = React.useState(rules.dailyProfitTargetPercent.toString());
  
  // Keep the form in step with rules that change elsewhere (another tab, first load)
  React.useEffect(() => {
    if (!isEditing) {
      setMaxLoss(rules.maxDailyLossPercent.toString());
      setProfitTarget(rules.dailyProfitTargetPercent.toString());
    }
  }, [rules, isEditing]);

  const profitTargetAmount = (todayStartBalance * rules.dailyProfitTargetPercent) / 100;
  const maxLossAmount = (todayStartBalance * rules.maxDailyLossPercent) / 100;
  // Progress from -max loss (0%) through 0 (50%) to +target (100%)
  const progress =
    todayProfitLoss >= 0
      ? 50 + Math.min(50, profitTargetAmount > 0 ? (todayProfitLoss / profitTargetAmount) * 50 : 0)
      : 50 - Math.min(50, maxLossAmount > 0 ? (-todayProfitLoss / maxLossAmount) * 50 : 0);
  
  const getStatusConfig = () => {
    switch (currentStatus) {
      case 'TARGET_HIT':
        return {
          icon: '🟢',
          text: 'STOP - TARGET HIT',
          color: 'bg-profit/10 border-profit text-profit',
          message: 'Daily profit target reached! Stop trading.'
        };
      case 'MAX_LOSS':
        return {
          icon: '🔴',
          text: 'STOP - MAX LOSS',
          color: 'bg-loss/10 border-loss text-loss',
          message: 'Max daily loss hit. Stop trading immediately.'
        };
      default:
        return {
          icon: '🟡',
          text: 'CONTINUE',
          color: 'bg-warning/10 border-warning text-warning',
          message: todayTradeCount > 0
            ? `Within limits. ${todayTradeCount} trade(s) today.`
            : 'Within limits. Trade with discipline.'
        };
    }
  };
  
  const status = getStatusConfig();
  
  const handleSaveRules = () => {
    const parsedLoss = parseFloat(maxLoss);
    const parsedTarget = parseFloat(profitTarget);
    
    if (isNaN(parsedLoss) || isNaN(parsedTarget)) {
      alert('Please enter valid numbers');
      return;
    }
    
    if (parsedLoss < 0 || parsedLoss > 100 || parsedTarget < 0 || parsedTarget > 100) {
      alert('Percentages must be between 0 and 100');
      return;
    }
    
    if (parsedLoss === 0) {
      alert('Max loss cannot be 0%');
      return;
    }
    
    if (parsedTarget === 0) {
      alert('Profit target cannot be 0%');
      return;
    }
    
    if (parsedTarget <= parsedLoss) {
      if (!window.confirm('Profit target should be higher than max loss. Continue anyway?')) {
        return;
      }
    }
    
    try {
      onUpdateRules({
        maxDailyLossPercent: Math.abs(parsedLoss),
        dailyProfitTargetPercent: Math.abs(parsedTarget),
      });
      
      setIsEditing(false);
    } catch (error) {
      console.error('Error saving rules:', error);
      alert('Failed to save rules. Please try again.');
    }
  };

  return (
    <div className="dash-card p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold tracking-tight text-dark-text sm:text-xl">Discipline Rules</h2>
        <button
          type="button"
          onClick={() => setIsEditing(!isEditing)}
          aria-expanded={isEditing}
          className="dash-focus inline-flex min-h-[44px] items-center rounded-md px-3 py-2 text-sm font-medium text-blue-400 transition-colors hover:bg-blue-500/10 hover:text-blue-300 active:bg-blue-500/20 sm:min-h-[36px] sm:py-1.5"
        >
          {isEditing ? 'Cancel' : 'Edit'}
        </button>
      </div>
      
      {isEditing ? (
        <div className="space-y-4">
          <div>
            <label htmlFor="max-daily-loss" className="mb-2 block text-sm font-medium text-gray-300">
              Max Daily Loss (% of balance)
            </label>
            <input
              id="max-daily-loss"
              type="number"
              step="0.1"
              min="0"
              max="100"
              value={maxLoss}
              onChange={(e) => setMaxLoss(e.target.value)}
              placeholder="5-7%"
              className="dash-focus w-full rounded-lg border border-dark-border bg-dark-bg px-4 py-2.5 text-sm text-dark-text transition-colors placeholder:text-gray-500 hover:border-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>
          
          <div>
            <label htmlFor="daily-profit-target" className="mb-2 block text-sm font-medium text-gray-300">
              Daily Profit Target (% of balance)
            </label>
            <input
              id="daily-profit-target"
              type="number"
              step="0.1"
              min="0"
              max="100"
              value={profitTarget}
              onChange={(e) => setProfitTarget(e.target.value)}
              placeholder="15-18%"
              className="dash-focus w-full rounded-lg border border-dark-border bg-dark-bg px-4 py-2.5 text-sm text-dark-text transition-colors placeholder:text-gray-500 hover:border-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>
          
          <button
            type="button"
            onClick={handleSaveRules}
            className="dash-focus min-h-[44px] w-full rounded-lg bg-blue-600 py-2.5 font-semibold text-white transition-colors duration-200 hover:bg-blue-500 active:bg-blue-700"
          >
            Save Rules
          </button>
        </div>
      ) : (
        <>
          <div className="mb-6 space-y-3">
            <div className="mb-4 rounded-lg border border-dark-border/60 bg-dark-bg p-3.5">
              <div className="mb-1 text-xs text-gray-400">Today's Starting Balance</div>
              <div className="text-lg font-bold text-dark-text tabular-nums">{formatMoney(todayStartBalance, currency)}</div>
            </div>
            
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="text-gray-400">Max Daily Loss:</span>
              <span className="font-medium text-loss tabular-nums">
                {rules.maxDailyLossPercent}% ({formatSignedMoney(-maxLossAmount, currency)})
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="text-gray-400">Daily Target:</span>
              <span className="font-medium text-profit tabular-nums">
                {rules.dailyProfitTargetPercent}% ({formatSignedMoney(profitTargetAmount, currency)})
              </span>
            </div>
            
            <div className="mt-3 border-t border-dark-border pt-2.5">
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="text-gray-400">Today's P/L:</span>
                <span className={`font-bold tabular-nums ${todayProfitLoss >= 0 ? 'text-profit' : 'text-loss'}`}>
                  {formatSignedMoney(todayProfitLoss, currency)}
                </span>
              </div>
              {/* Where today sits between max loss and target */}
              <div
                className="relative mt-2.5 h-2 rounded-full bg-dark-bg"
                role="meter"
                aria-label="Today's P/L between max loss and target"
                aria-valuemin={-maxLossAmount}
                aria-valuemax={profitTargetAmount}
                aria-valuenow={todayProfitLoss}
              >
                <div className="absolute inset-y-0 left-1/2 w-px bg-gray-600" />
                <div
                  className={`absolute inset-y-0 ${todayProfitLoss >= 0 ? 'left-1/2 rounded-r-full bg-profit' : 'rounded-l-full bg-loss'}`}
                  style={todayProfitLoss >= 0 ? { width: `${progress - 50}%` } : { left: `${progress}%`, width: `${50 - progress}%` }}
                />
              </div>
              <div className="mt-1 flex justify-between text-[10px] text-gray-500">
                <span>Max loss</span>
                <span>Target</span>
              </div>
            </div>
          </div>
          
          <div className={`rounded-lg border-2 p-5 text-center sm:p-6 ${status.color}`}>
            <div className="mb-2 text-3xl sm:text-4xl" aria-hidden="true">{status.icon}</div>
            <div className="mb-2 text-2xl font-bold tracking-tight sm:text-3xl">{status.text}</div>
            <div className="text-sm opacity-90">{status.message}</div>
          </div>
        </>
      )}
    </div>
  );
};
