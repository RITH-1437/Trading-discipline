import React, { useMemo, useRef, useState } from 'react';
import { LedgerRow } from '../types';
import { formatDayLabel, formatMoney, formatSignedMoney, formatTime } from '../utils';

interface EquityChartProps {
  ledger: LedgerRow[]; // Oldest first
  currency?: string;
}

const WIDTH = 720;
const HEIGHT = 220;
const PAD = { top: 12, right: 12, bottom: 26, left: 64 };
const PLOT_W = WIDTH - PAD.left - PAD.right;
const PLOT_H = HEIGHT - PAD.top - PAD.bottom;

/**
 * Balance after each trade over the history window. X is trade sequence
 * (sessions with no trades take no space); day starts are marked on the axis.
 */
export const EquityChart: React.FC<EquityChartProps> = ({ ledger, currency }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<number | null>(null);

  const geometry = useMemo(() => {
    if (ledger.length === 0) return null;
    // Start the line at the first trade's opening balance
    const values = [ledger[0].trade.startingBalance, ...ledger.map((r) => r.balanceAfter)];
    let min = Math.min(...values);
    let max = Math.max(...values);
    if (max - min < 1e-9) {
      min -= 1;
      max += 1;
    }
    const span = max - min;
    min -= span * 0.06;
    max += span * 0.06;

    const x = (i: number) => PAD.left + (values.length === 1 ? PLOT_W / 2 : (i / (values.length - 1)) * PLOT_W);
    const y = (v: number) => PAD.top + (1 - (v - min) / (max - min)) * PLOT_H;

    const path = values.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    const area = `${path} L${x(values.length - 1).toFixed(1)},${PAD.top + PLOT_H} L${x(0).toFixed(1)},${PAD.top + PLOT_H} Z`;

    const yTicks = Array.from({ length: 4 }, (_, i) => min + ((max - min) * (i + 0.5)) / 4);

    // Label the first trade of each day, thinned so labels never collide
    const dayStarts: { i: number; date: string }[] = [];
    ledger.forEach((r, i) => {
      if (i === 0 || r.trade.date !== ledger[i - 1].trade.date) dayStarts.push({ i: i + 1, date: r.trade.date });
    });
    const minGap = 70;
    const xTicks: typeof dayStarts = [];
    for (const d of dayStarts) {
      const last = xTicks[xTicks.length - 1];
      if (!last || x(d.i) - x(last.i) >= minGap) xTicks.push(d);
    }

    return { values, x, y, path, area, yTicks, xTicks };
  }, [ledger]);

  if (!geometry) {
    return (
      <div className="dash-card p-5 sm:p-6">
        <h2 className="text-lg font-bold tracking-tight text-dark-text sm:text-xl">Equity Curve</h2>
        <p className="py-10 text-center text-sm text-gray-400">No trades in this period yet.</p>
      </div>
    );
  }

  const { values, x, y, path, area, yTicks, xTicks } = geometry;
  const first = values[0];
  const last = values[values.length - 1];
  const change = last - first;
  const lineColor = change >= 0 ? '#10b981' : '#ef4444';

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * WIDTH;
    const i = Math.round(((px - PAD.left) / PLOT_W) * (values.length - 1));
    // Index 0 is the opening point, not a trade
    setHover(Math.min(Math.max(i, 1), values.length - 1));
  };

  const hovered = hover !== null ? ledger[hover - 1] : null;
  const hx = hover !== null ? x(hover) : 0;
  const tooltipLeftPct = (hx / WIDTH) * 100;

  return (
    <div className="dash-card p-5 sm:p-6">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-dark-text sm:text-xl">Equity Curve</h2>
          <p className="mt-1 text-sm text-gray-400">Balance after each closed trade</p>
        </div>
        <div className="text-right">
          <div className="text-lg font-bold tabular-nums text-dark-text">{formatMoney(last, currency)}</div>
          <div className={`text-xs font-medium tabular-nums ${change >= 0 ? 'text-profit' : 'text-loss'}`}>
            {formatSignedMoney(change, currency)} ({first > 0 ? `${change >= 0 ? '+' : ''}${((change / first) * 100).toFixed(2)}%` : '—'})
          </div>
        </div>
      </div>

      <div className="relative">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="h-auto w-full touch-none select-none"
          role="img"
          aria-label={`Equity curve over ${ledger.length} trades, from ${formatMoney(first, currency)} to ${formatMoney(last, currency)}`}
          onPointerMove={onMove}
          onPointerDown={onMove}
          onPointerLeave={() => setHover(null)}
        >
          <defs>
            <linearGradient id="equity-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={lineColor} stopOpacity="0.22" />
              <stop offset="100%" stopColor={lineColor} stopOpacity="0" />
            </linearGradient>
          </defs>

          {yTicks.map((v) => (
            <g key={v}>
              <line x1={PAD.left} x2={WIDTH - PAD.right} y1={y(v)} y2={y(v)} stroke="#1e2739" strokeWidth="1" />
              <text x={PAD.left - 8} y={y(v)} textAnchor="end" dominantBaseline="middle" fill="#9ca3af" fontSize="11">
                {Math.round(v).toLocaleString()}
              </text>
            </g>
          ))}

          {xTicks.map((t) => (
            <text key={t.date} x={x(t.i)} y={HEIGHT - 8} textAnchor="middle" fill="#9ca3af" fontSize="11">
              {formatDayLabel(t.date).replace(/^\w+, /, '')}
            </text>
          ))}

          <path d={area} fill="url(#equity-fill)" />
          <path d={path} fill="none" stroke={lineColor} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />

          {hover !== null && (
            <g pointerEvents="none">
              <line x1={hx} x2={hx} y1={PAD.top} y2={PAD.top + PLOT_H} stroke="#6b7280" strokeWidth="1" strokeDasharray="3 3" />
              <circle cx={hx} cy={y(values[hover])} r="4.5" fill={lineColor} stroke="#151b2e" strokeWidth="2" />
            </g>
          )}
        </svg>

        {hovered && (
          <div
            className="pointer-events-none absolute top-0 z-10 w-max -translate-x-1/2 rounded-lg border border-dark-border bg-dark-bg/95 px-3 py-2 text-xs shadow-xl"
            style={{ left: `clamp(80px, ${tooltipLeftPct}%, calc(100% - 80px))` }}
          >
            <div className="font-medium text-gray-300">
              {formatDayLabel(hovered.trade.date)} · {formatTime(hovered.trade.timestamp)}
            </div>
            <div className="mt-1 text-gray-400">
              {hovered.trade.symbol ?? 'Trade'} #{hovered.trade.tradeNumber}
            </div>
            <div className="mt-1 flex gap-3 tabular-nums">
              <span className="text-dark-text">{formatMoney(hovered.balanceAfter, currency)}</span>
              <span className={hovered.trade.profitLoss >= 0 ? 'text-profit' : 'text-loss'}>
                {formatSignedMoney(hovered.trade.profitLoss, currency)}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
