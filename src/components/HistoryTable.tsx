import React, { useMemo, useState } from 'react';
import { LedgerRow } from '../types';
import { formatDayLabel, formatMoney, formatPercentage, formatSignedMoney, formatTime, tradeSide } from '../utils';

interface HistoryTableProps {
  ledger: LedgerRow[]; // Oldest first
  currency?: string;
  selectedDate: string | null;
  onClearDate: () => void;
  onDeleteTrade: (tradeId: string) => void;
}

const PAGE_SIZE = 50;

/**
 * Trade history, newest first, with symbol search and an optional day filter.
 */
export const HistoryTable: React.FC<HistoryTableProps> = ({ ledger, currency, selectedDate, onClearDate, onDeleteTrade }) => {
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(PAGE_SIZE);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ledger
      .filter((r) => !selectedDate || r.trade.date === selectedDate)
      .filter((r) => !q || (r.trade.symbol ?? r.trade.note ?? '').toLowerCase().includes(q) || String(r.trade.tradeNumber).includes(q))
      .reverse();
  }, [ledger, selectedDate, query]);

  const visible = rows.slice(0, limit);
  const filteredPnl = rows.reduce((s, r) => s + r.trade.profitLoss, 0);

  return (
    <div className="dash-card w-full p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-dark-text sm:text-xl">History</h2>
          <p className="mt-1 text-sm text-gray-400">
            {rows.length} trade{rows.length === 1 ? '' : 's'}
            {selectedDate ? ` on ${formatDayLabel(selectedDate)}` : ''} ·{' '}
            <span className={`tabular-nums ${filteredPnl >= 0 ? 'text-profit' : 'text-loss'}`}>{formatSignedMoney(filteredPnl, currency)}</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {selectedDate && (
            <button
              type="button"
              onClick={onClearDate}
              className="dash-focus inline-flex items-center gap-1.5 rounded-full border border-blue-500/40 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-300 hover:bg-blue-500/20"
            >
              {formatDayLabel(selectedDate)} <span aria-hidden="true">✕</span>
              <span className="sr-only">Clear day filter</span>
            </button>
          )}
          <label htmlFor="history-search" className="sr-only">
            Search by symbol or ticket
          </label>
          <input
            id="history-search"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(PAGE_SIZE);
            }}
            placeholder="Symbol or ticket"
            className="dash-focus w-40 rounded-lg border border-dark-border bg-dark-bg px-3 py-1.5 text-sm text-dark-text placeholder:text-gray-500 focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-gray-400">No trades match.</p>
      ) : (
        <div className="max-h-[600px] overflow-auto">
          <table className="w-full text-xs sm:text-sm">
            <thead className="sticky top-0 bg-dark-card">
              <tr className="border-b border-dark-border text-gray-400">
                <th scope="col" className="px-2 py-2.5 text-left font-medium whitespace-nowrap">Time</th>
                <th scope="col" className="px-2 py-2.5 text-left font-medium whitespace-nowrap">Symbol</th>
                <th scope="col" className="px-2 py-2.5 text-right font-medium whitespace-nowrap">Vol</th>
                <th scope="col" className="px-2 py-2.5 text-right font-medium whitespace-nowrap">P/L</th>
                <th scope="col" className="px-2 py-2.5 text-right font-medium whitespace-nowrap">Balance</th>
                <th scope="col" className="px-2 py-2.5 text-right font-medium whitespace-nowrap">DD</th>
                <th scope="col" className="px-2 py-2.5 text-center font-medium whitespace-nowrap">
                  <span className="sr-only">Delete</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.map(({ trade, balanceAfter, drawdownPercent }, i) => {
                const side = tradeSide(trade);
                const prev = visible[i - 1];
                const newDay = !selectedDate && (!prev || prev.trade.date !== trade.date);
                return (
                  <React.Fragment key={trade.id}>
                    {newDay && (
                      <tr>
                        <td colSpan={7} className="px-2 pb-1 pt-4 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                          {formatDayLabel(trade.date)}
                        </td>
                      </tr>
                    )}
                    <tr className="border-b border-dark-border/50 transition-colors hover:bg-dark-bg/50">
                      <td className="px-2 py-2 text-gray-400 whitespace-nowrap tabular-nums">{formatTime(trade.timestamp)}</td>
                      <td className="px-2 py-2 whitespace-nowrap">
                        <span className="font-medium text-dark-text">{trade.symbol ?? `#${trade.tradeNumber}`}</span>
                        {side && (
                          <span className={`ml-1.5 text-[10px] font-semibold ${side === 'BUY' ? 'text-blue-400' : 'text-orange-400'}`}>{side}</span>
                        )}
                      </td>
                      <td className="px-2 py-2 text-right text-gray-400 whitespace-nowrap tabular-nums">{trade.volume ?? '—'}</td>
                      <td className={`px-2 py-2 text-right font-medium whitespace-nowrap tabular-nums ${trade.profitLoss >= 0 ? 'text-profit' : 'text-loss'}`}>
                        {formatSignedMoney(trade.profitLoss, currency)}
                      </td>
                      <td className="px-2 py-2 text-right text-dark-text whitespace-nowrap tabular-nums">{formatMoney(balanceAfter, currency)}</td>
                      <td className="px-2 py-2 text-right text-gray-400 whitespace-nowrap tabular-nums">{formatPercentage(drawdownPercent)}</td>
                      <td className="px-1 py-1 text-center">
                        <button
                          type="button"
                          onClick={() => {
                            if (
                              window.confirm(
                                `Delete trade #${trade.tradeNumber}?\n\nThe MT5 connector re-adds trades from the last 30 days on its next sync, so this only lasts for older or manual entries.`
                              )
                            ) {
                              onDeleteTrade(trade.id);
                            }
                          }}
                          aria-label={`Delete trade #${trade.tradeNumber}`}
                          className="dash-focus inline-flex min-h-[32px] min-w-[32px] items-center justify-center rounded-md text-xs text-gray-500 transition-colors hover:bg-red-500/10 hover:text-red-300"
                        >
                          <span aria-hidden="true">✕</span>
                        </button>
                      </td>
                    </tr>
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
          {rows.length > limit && (
            <div className="pt-4 text-center">
              <button
                type="button"
                onClick={() => setLimit((l) => l + PAGE_SIZE)}
                className="dash-focus rounded-lg border border-dark-border px-4 py-2 text-sm font-medium text-gray-300 transition-colors hover:border-blue-500/50 hover:text-white"
              >
                Show more ({rows.length - limit} left)
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
