import React, { useState } from 'react';
import { TradingTrade } from '../types';

interface TradeInputProps {
  onAddTrade: (trade: Omit<TradingTrade, 'id' | 'timestamp' | 'date'>) => void;
  nextTradeNumber: number;
  lastBalance: number;
  todayTradesCount: number;
}

/**
 * TradeInput Component
 * Form for adding new trading records (multiple per day)
 */
export const DailyInput: React.FC<TradeInputProps> = ({ 
  onAddTrade, 
  nextTradeNumber,
  lastBalance,
  todayTradesCount
}) => {
  const [startingBalance, setStartingBalance] = useState(lastBalance.toString());
  const [profitLoss, setProfitLoss] = useState('');
  const [deposit, setDeposit] = useState('');
  const [withdrawal, setWithdrawal] = useState('');
  const [note, setNote] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const parsedStart = parseFloat(startingBalance);
    const parsedPL = parseFloat(profitLoss);
    const parsedDeposit = deposit ? parseFloat(deposit) : undefined;
    const parsedWithdrawal = withdrawal ? parseFloat(withdrawal) : undefined;
    
    if (isNaN(parsedStart) || isNaN(parsedPL)) {
      alert('Please enter valid numbers');
      return;
    }
    
    if (parsedDeposit && isNaN(parsedDeposit)) {
      alert('Please enter a valid deposit amount');
      return;
    }
    
    if (parsedWithdrawal && isNaN(parsedWithdrawal)) {
      alert('Please enter a valid withdrawal amount');
      return;
    }
    
    if (parsedStart <= 0) {
      alert('Starting balance must be greater than 0');
      return;
    }
    
    if (Math.abs(parsedPL) > parsedStart * 10) {
      if (!window.confirm('P/L is very large compared to balance. Continue?')) {
        return;
      }
    }
    
    try {
      onAddTrade({
        tradeNumber: nextTradeNumber,
        startingBalance: parsedStart,
        profitLoss: parsedPL,
        deposit: parsedDeposit,
        withdrawal: parsedWithdrawal,
        note: note.trim() || undefined,
      });
      
      // Calculate new balance: starting + P/L + deposit - withdrawal
      const newBalance = parsedStart + parsedPL + (parsedDeposit || 0) - (parsedWithdrawal || 0);
      setStartingBalance(newBalance.toString());
      setProfitLoss('');
      setDeposit('');
      setWithdrawal('');
      setNote('');
    } catch (error) {
      console.error('Error adding trade:', error);
      alert('Failed to add trading record. Please try again.');
    }
  };

  return (
    <div className="dash-card p-5 sm:p-6">
      <h2 className="mb-5 text-lg font-bold tracking-tight text-dark-text sm:text-xl">Trade Input</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <p className="mb-1 text-sm font-medium text-gray-300">
            Trade #{nextTradeNumber} <span className="text-xs text-blue-400">({todayTradesCount} today)</span>
          </p>
        </div>
        
        <div>
          <label htmlFor="trade-starting-balance" className="mb-2 block text-sm font-medium text-gray-300">
            Starting Balance (¢)
          </label>
          <input
            id="trade-starting-balance"
            type="number"
            step="0.01"
            value={startingBalance}
            onChange={(e) => setStartingBalance(e.target.value)}
            className="dash-focus w-full rounded-lg border border-dark-border bg-dark-bg px-4 py-2.5 text-sm text-dark-text transition-colors placeholder:text-gray-500 hover:border-slate-500 focus:border-blue-500 focus:outline-none"
            required
          />
        </div>
        
        <div>
          <label htmlFor="trade-profit-loss" className="mb-2 block text-sm font-medium text-gray-300">
            Profit / Loss Today (¢)
          </label>
          <input
            id="trade-profit-loss"
            type="number"
            step="0.01"
            value={profitLoss}
            onChange={(e) => setProfitLoss(e.target.value)}
            placeholder="Enter + or - amount"
            className="dash-focus w-full rounded-lg border border-dark-border bg-dark-bg px-4 py-2.5 text-sm text-dark-text transition-colors placeholder:text-gray-500 hover:border-slate-500 focus:border-blue-500 focus:outline-none"
            required
          />
        </div>
        
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="trade-deposit" className="mb-2 block text-sm font-medium text-green-400">
              Deposit (¢)
            </label>
            <input
              id="trade-deposit"
              type="number"
              step="0.01"
              value={deposit}
              onChange={(e) => setDeposit(e.target.value)}
              placeholder="Optional"
              className="dash-focus w-full rounded-lg border border-dark-border bg-dark-bg px-4 py-2.5 text-sm text-dark-text transition-colors placeholder:text-gray-500 hover:border-slate-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          
          <div>
            <label htmlFor="trade-withdrawal" className="mb-2 block text-sm font-medium text-red-400">
              Withdrawal (¢)
            </label>
            <input
              id="trade-withdrawal"
              type="number"
              step="0.01"
              value={withdrawal}
              onChange={(e) => setWithdrawal(e.target.value)}
              placeholder="Optional"
              className="dash-focus w-full rounded-lg border border-dark-border bg-dark-bg px-4 py-2.5 text-sm text-dark-text transition-colors placeholder:text-gray-500 hover:border-slate-500 focus:border-red-500 focus:outline-none"
            />
          </div>
        </div>
        
        <div>
          <label htmlFor="trade-note" className="mb-2 block text-sm font-medium text-gray-300">
            Note (Optional)
          </label>
          <input
            id="trade-note"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Discipline note..."
            className="dash-focus w-full rounded-lg border border-dark-border bg-dark-bg px-4 py-2.5 text-sm text-dark-text transition-colors placeholder:text-gray-500 hover:border-slate-500 focus:border-blue-500 focus:outline-none"
          />
        </div>
        
        <button
          type="submit"
          className="dash-focus flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 font-semibold text-white transition-all duration-200 hover:bg-blue-500 hover:shadow-lg hover:shadow-blue-900/30 active:bg-blue-700 active:shadow-none"
        >
          <span aria-hidden="true">➕</span> Add Trade
        </button>
      </form>
    </div>
  );
};
