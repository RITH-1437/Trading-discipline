import React from 'react';
import { DayStats, TradingStatus } from '../types';
import { formatDayLabel, formatSignedMoney, formatSignedPercentage } from '../utils';

interface DailyBreakdownProps {
  days: DayStats[]; // Newest first
  currency?: string;
  selectedDate: string | null;
  onSelectDate: (date: string | null) => void;
}

const STATUS: Record<TradingStatus, { label: string; icon: string; className: string }> = {
  TARGET_HIT: { label: 'Target hit', icon: '▲', className: 'border-profit/40 bg-profit/10 text-profit' },
  MAX_LOSS: { label: 'Max loss', icon: '▼', className: 'border-loss/40 bg-loss/10 text-loss' },
  CONTINUE: { label: 'Within limits', icon: '•', className: 'border-dark-border bg-dark-bg text-gray-300' },
};

/**
 * One row per trading day: P/L against the rules, and how many trades were
 * taken after the day should have stopped. Clicking a day filters History.
 */
export const DailyBreakdown: React.FC<DailyBreakdownProps> = ({ days, currency, selectedDate, onSelectDate }) => {
  const maxAbs = Math.max(1e-9, ...days.map((d) => Math.abs(d.profitLoss)));
  const greenDays = days.filter((d) => d.profitLoss > 0).length;
  const disciplinedDays = days.filter((d) => d.tradesAfterStop === 0).length;
  const overtradeTotal = days.reduce((s, d) => s + d.tradesAfterStop, 0);
  const overtradePnl = days.reduce((s, d) => s + d.profitLossAfterStop, 0);

  return (
    <div className="dash-card p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-dark-text sm:text-xl">Daily Discipline</h2>
          <p className="mt-1 text-sm text-gray-400">Each day against your rules. Select a day to filter History.</p>
        </div>
        {selectedDate && (
          <button
            type="button"
            onClick={() => onSelectDate(null)}
            className="dash-focus rounded-md px-3 py-1.5 text-sm font-medium text-blue-400 transition-colors hover:bg-blue-500/10"
          >
            Show all days
          </button>
        )}
      </div>

      {days.length === 0 ? (
        <p className="py-8 text-center text-sm text-gray-400">No trading days in this period.</p>
      ) : (
        <>
          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Green days" value={`${greenDays} / ${days.length}`} />
            <Stat label="Disciplined days" value={`${disciplinedDays} / ${days.length}`} hint="No trades after a stop" />
            <Stat label="Trades after stop" value={String(overtradeTotal)} tone={overtradeTotal > 0 ? 'loss' : undefined} />
            <Stat
              label="P/L after stop"
              value={formatSignedMoney(overtradePnl, currency)}
              tone={overtradePnl < 0 ? 'loss' : overtradePnl > 0 ? 'profit' : undefined}
            />
          </div>

          <ul className="max-h-[420px] space-y-1.5 overflow-y-auto pr-1">
            {days.map((d) => {
              const status = STATUS[d.status];
              const selected = selectedDate === d.date;
              const barPct = (Math.abs(d.profitLoss) / maxAbs) * 50;
              return (
                <li key={d.date}>
                  <button
                    type="button"
                    onClick={() => onSelectDate(selected ? null : d.date)}
                    aria-pressed={selected}
                    className={`dash-focus grid w-full grid-cols-[minmax(84px,auto)_1fr_auto] items-center gap-3 rounded-lg border px-3 py-2 text-left text-sm transition-colors sm:grid-cols-[110px_1fr_120px_130px] ${
                      selected ? 'border-blue-500/60 bg-blue-500/10' : 'border-transparent hover:bg-dark-bg/70'
                    }`}
                  >
                    <div>
                      <div className="font-medium text-dark-text">{formatDayLabel(d.date)}</div>
                      <div className="text-xs text-gray-500">
                        {d.trades.length} trade{d.trades.length === 1 ? '' : 's'} · {d.wins}W/{d.losses}L
                      </div>
                    </div>

                    {/* Diverging bar: losses left of center, profits right */}
                    <div className="relative h-2.5 rounded-full bg-dark-bg" aria-hidden="true">
                      <div className="absolute inset-y-0 left-1/2 w-px bg-gray-600" />
                      <div
                        className={`absolute inset-y-0 ${d.profitLoss >= 0 ? 'left-1/2 rounded-r-full bg-profit' : 'right-1/2 rounded-l-full bg-loss'}`}
                        style={{ width: `${barPct}%` }}
                      />
                    </div>

                    <div className="text-right tabular-nums">
                      <div className={`font-semibold ${d.profitLoss >= 0 ? 'text-profit' : 'text-loss'}`}>
                        {formatSignedMoney(d.profitLoss, currency)}
                      </div>
                      <div className="text-xs text-gray-500">{formatSignedPercentage(d.profitLossPercent)}</div>
                    </div>

                    <div className="col-span-3 flex flex-wrap items-center gap-1.5 sm:col-span-1 sm:justify-end">
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${status.className}`}>
                        <span aria-hidden="true">{status.icon}</span>
                        {status.label}
                      </span>
                      {d.tradesAfterStop > 0 && (
                        <span
                          className="inline-flex items-center rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-300"
                          title={`${d.tradesAfterStop} trade(s) after the stop, ${formatSignedMoney(d.profitLossAfterStop, currency)}`}
                        >
                          +{d.tradesAfterStop} after stop
                        </span>
                      )}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
};

const Stat: React.FC<{ label: string; value: string; hint?: string; tone?: 'profit' | 'loss' }> = ({ label, value, hint, tone }) => (
  <div className="rounded-lg border border-dark-border bg-dark-bg p-3" title={hint}>
    <div className="text-[11px] font-medium uppercase tracking-wider text-gray-400">{label}</div>
    <div className={`mt-1 text-base font-bold tabular-nums ${tone === 'profit' ? 'text-profit' : tone === 'loss' ? 'text-loss' : 'text-dark-text'}`}>
      {value}
    </div>
  </div>
);
