import React from 'react';
import { TradingTrade, DisciplineRules, TradingStatus } from '../types';
import { determineTradingStatus } from '../utils';

interface DisciplineStatusProps {
  latestDay: TradingTrade | null;
  rules: DisciplineRules;
  onUpdateRules: (rules: DisciplineRules) => void;
  todayTrades: TradingTrade[];
}

/**
 * DisciplineStatus Component
 * Displays current trading status based on discipline rules
 * Now checks against TOTAL daily P/L, not individual trades
 */
export const DisciplineStatus: React.FC<DisciplineStatusProps> = ({ 
  latestDay, 
  rules,
  onUpdateRules,
  todayTrades
}) => {
  const [isEditing, setIsEditing] = React.useState(false);
  const [maxLoss, setMaxLoss] = React.useState(rules.maxDailyLossPercent.toString());
  const [profitTarget, setProfitTarget] = React.useState(rules.dailyProfitTargetPercent.toString());
  
  // Calculate today's total P/L
  const todayProfitLoss = todayTrades.reduce((sum, trade) => sum + trade.profitLoss, 0);
  const todayStartBalance =
    todayTrades.length > 0
      ? todayTrades[0].startingBalance
      : (latestDay?.startingBalance ?? 0);
  
  const currentStatus: TradingStatus = todayTrades.length > 0
    ? determineTradingStatus(todayProfitLoss, todayStartBalance, rules)
    : 'CONTINUE';
  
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
          message: todayTrades.length > 0 
            ? `Within limits. ${todayTrades.length} trade(s) today.`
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
              <div className="text-lg font-bold text-dark-text tabular-nums">{todayStartBalance.toFixed(2)}¢</div>
            </div>
            
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="text-gray-400">Max Daily Loss:</span>
              <span className="font-medium text-loss tabular-nums">
                {rules.maxDailyLossPercent}% (-{((todayStartBalance * rules.maxDailyLossPercent) / 100).toFixed(2)}¢)
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="text-gray-400">Daily Target:</span>
              <span className="font-medium text-profit tabular-nums">
                {rules.dailyProfitTargetPercent}% (+{((todayStartBalance * rules.dailyProfitTargetPercent) / 100).toFixed(2)}¢)
              </span>
            </div>
            
            {todayTrades.length > 0 && (
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-dark-border pt-2.5 text-sm">
                <span className="text-gray-400">Today's P/L:</span>
                <span className={`font-bold tabular-nums ${todayProfitLoss >= 0 ? 'text-profit' : 'text-loss'}`}>
                  {todayProfitLoss >= 0 ? '+' : ''}{todayProfitLoss.toFixed(2)}¢
                </span>
              </div>
            )}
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
