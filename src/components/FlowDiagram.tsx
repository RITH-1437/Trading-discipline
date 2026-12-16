import React from 'react';
import { formatSignedMoney } from '../utils';

interface FlowDiagramProps {
  currentStatus: 'CONTINUE' | 'TARGET_HIT' | 'MAX_LOSS';
  todayPnL: number;
  profitTargetAmount: number;
  maxLossAmount: number;
  currency?: string;
}

/**
 * FlowDiagram Component
 * Visualizes the system data flow (MT5 -> Connector -> Firebase -> Dashboard)
 * and the daily discipline decision flowchart.
 */
export const FlowDiagram: React.FC<FlowDiagramProps> = ({
  currentStatus,
  todayPnL,
  profitTargetAmount,
  maxLossAmount,
  currency,
}) => {
  const statusLabel =
    currentStatus === 'TARGET_HIT'
      ? 'STOP: Target Hit'
      : currentStatus === 'MAX_LOSS'
      ? 'STOP: Max Loss'
      : 'CONTINUE Trading';

  const statusColor =
    currentStatus === 'TARGET_HIT'
      ? '#10b981'
      : currentStatus === 'MAX_LOSS'
      ? '#ef4444'
      : '#f59e0b';

  const statusBg =
    currentStatus === 'TARGET_HIT'
      ? 'rgba(16,185,129,0.12)'
      : currentStatus === 'MAX_LOSS'
      ? 'rgba(239,68,68,0.12)'
      : 'rgba(245,158,11,0.12)';

  return (
    <div>
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-400/80">System overview</p>
          <h2 className="mt-1 text-lg font-bold tracking-tight text-dark-text sm:text-xl">Flow &amp; Discipline Diagram</h2>
          <p className="mt-1 text-sm text-gray-400">How trades move through the system and how the daily rule is decided.</p>
        </div>
        <div
          className="inline-flex items-center gap-2 self-start rounded-full border px-3 py-1.5 text-xs font-semibold"
          style={{ color: statusColor, borderColor: statusColor + '55', backgroundColor: statusBg }}
        >
          <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: statusColor }} aria-hidden="true" />
          Live status: {statusLabel}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* System data flow */}
        <div className="rounded-xl border border-dark-border/70 bg-dark-bg/60 p-4 sm:p-5">
          <h3 className="mb-1 text-sm font-semibold text-dark-text">1. Data flow (MT5 to dashboard)</h3>
          <p className="mb-4 text-xs text-gray-400">Auto-sync pipeline from your trading terminal to this screen.</p>

          <div className="overflow-x-auto">
            <svg viewBox="0 0 760 220" className="min-w-[640px] w-full h-auto" role="img" aria-label="System flow: MetaTrader 5 sends trades to the Python connector, which writes to Firebase Realtime Database, which streams to the dashboard in real time.">
              <defs>
                <linearGradient id="flowLine" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#34d399" stopOpacity="0.9" />
                </linearGradient>
                <marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto" markerUnits="strokeWidth">
                  <path d="M0,0 L0,6 L9,3 z" fill="#60a5fa" />
                </marker>
                <marker id="arrow2" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto" markerUnits="strokeWidth">
                  <path d="M0,0 L0,6 L9,3 z" fill="#34d399" />
                </marker>
              </defs>

              {/* connectors */}
              <line x1="165" y1="85" x2="215" y2="85" stroke="url(#flowLine)" strokeWidth="2.5" markerEnd="url(#arrow)" />
              <line x1="355" y1="85" x2="405" y2="85" stroke="url(#flowLine)" strokeWidth="2.5" markerEnd="url(#arrow)" />
              <line x1="545" y1="85" x2="595" y2="85" stroke="url(#flowLine)" strokeWidth="2.5" markerEnd="url(#arrow2)" />

              {/* step labels above arrows */}
              <text x="190" y="70" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="system-ui, sans-serif">closed trades</text>
              <text x="380" y="70" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="system-ui, sans-serif">writes data</text>
              <text x="570" y="70" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="system-ui, sans-serif">real-time sync</text>

              {/* Node 1: MT5 */}
              <g>
                <rect x="20" y="45" width="145" height="80" rx="14" fill="#151b2e" stroke="#3b82f6" strokeWidth="1.5" />
                <text x="92.5" y="75" textAnchor="middle" fill="#e5e7eb" fontSize="14" fontWeight="700" fontFamily="system-ui, sans-serif">MT5 Terminal</text>
                <text x="92.5" y="95" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="system-ui, sans-serif">Trades &amp; balance events</text>
                <circle cx="42" cy="67" r="4" fill="#3b82f6" />
              </g>

              {/* Node 2: Connector */}
              <g>
                <rect x="215" y="45" width="140" height="80" rx="14" fill="#151b2e" stroke="#60a5fa" strokeWidth="1.5" />
                <text x="285" y="75" textAnchor="middle" fill="#e5e7eb" fontSize="14" fontWeight="700" fontFamily="system-ui, sans-serif">mt5_connector.py</text>
                <text x="285" y="95" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="system-ui, sans-serif">Monitors &amp; pushes</text>
                <circle cx="237" cy="67" r="4" fill="#60a5fa" />
              </g>

              {/* Node 3: Firebase */}
              <g>
                <rect x="405" y="45" width="140" height="80" rx="14" fill="#151b2e" stroke="#f59e0b" strokeWidth="1.5" />
                <text x="475" y="75" textAnchor="middle" fill="#e5e7eb" fontSize="14" fontWeight="700" fontFamily="system-ui, sans-serif">Firebase DB</text>
                <text x="475" y="95" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="system-ui, sans-serif">Realtime source of truth</text>
                <circle cx="427" cy="67" r="4" fill="#f59e0b" />
              </g>

              {/* Node 4: Dashboard */}
              <g>
                <rect x="595" y="45" width="145" height="80" rx="14" fill="#151b2e" stroke="#34d399" strokeWidth="1.5" />
                <text x="667.5" y="75" textAnchor="middle" fill="#e5e7eb" fontSize="14" fontWeight="700" fontFamily="system-ui, sans-serif">This Dashboard</text>
                <text x="667.5" y="95" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="system-ui, sans-serif">Live stats &amp; discipline</text>
                <circle cx="617" cy="67" r="4" fill="#34d399" />
              </g>

              {/* bottom note */}
              <rect x="140" y="150" width="480" height="44" rx="10" fill="#0f172a" stroke="#1e2739" />
              <text x="380" y="168" textAnchor="middle" fill="#9ca3af" fontSize="10" fontFamily="system-ui, sans-serif">When a position closes in MT5, the connector syncs it and the dashboard updates automatically.</text>
              <text x="380" y="183" textAnchor="middle" fill="#6b7280" fontSize="9" fontFamily="system-ui, sans-serif">Deposits and withdrawals are tracked the same way.</text>
            </svg>
          </div>
        </div>

        {/* Discipline decision flowchart */}
        <div className="rounded-xl border border-dark-border/70 bg-dark-bg/60 p-4 sm:p-5">
          <h3 className="mb-1 text-sm font-semibold text-dark-text">2. Daily discipline decision flow</h3>
          <p className="mb-4 text-xs text-gray-400">The rule check that protects your day. Resets daily at midnight.</p>

          <div className="overflow-x-auto">
            <svg viewBox="0 0 760 360" className="min-w-[640px] w-full h-auto" role="img" aria-label="Discipline flowchart: a new trade updates today's profit and loss. If profit reaches the daily target, stop trading. If loss reaches the max daily loss, stop trading. Otherwise continue trading.">
              <defs>
                <marker id="fa" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L8,3 z" fill="#64748b" />
                </marker>
                <marker id="faGreen" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L8,3 z" fill="#10b981" />
                </marker>
                <marker id="faRed" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L8,3 z" fill="#ef4444" />
                </marker>
                <marker id="faAmber" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L8,3 z" fill="#f59e0b" />
                </marker>
              </defs>

              {/* Start */}
              <rect x="280" y="15" width="200" height="44" rx="22" fill="#1e293b" stroke="#60a5fa" strokeWidth="1.5" />
              <text x="380" y="42" textAnchor="middle" fill="#e5e7eb" fontSize="12" fontWeight="600" fontFamily="system-ui, sans-serif">Trade synced / added</text>
              <line x1="380" y1="59" x2="380" y2="85" stroke="#64748b" strokeWidth="1.5" markerEnd="url(#fa)" />

              {/* Process: sum */}
              <rect x="255" y="85" width="250" height="48" rx="10" fill="#151b2e" stroke="#94a3b8" strokeWidth="1.2" />
              <text x="380" y="106" textAnchor="middle" fill="#e5e7eb" fontSize="12" fontWeight="600" fontFamily="system-ui, sans-serif">Calculate today&apos;s total P/L</text>
              <text x="380" y="122" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="system-ui, sans-serif">Sum of all trades since midnight</text>
              <line x1="380" y1="133" x2="380" y2="160" stroke="#64748b" strokeWidth="1.5" markerEnd="url(#fa)" />

              {/* Decision 1: target */}
              <polygon points="380,160 470,205 380,250 290,205" fill="#151b2e" stroke="#10b981" strokeWidth="1.5" />
              <text x="380" y="202" textAnchor="middle" fill="#e5e7eb" fontSize="11" fontWeight="600" fontFamily="system-ui, sans-serif">P/L &gt;= Target?</text>
              <text x="380" y="217" textAnchor="middle" fill="#6ee7b7" fontSize="9" fontFamily="system-ui, sans-serif">({formatSignedMoney(profitTargetAmount, currency)})</text>

              {/* Yes -> Target hit */}
              <line x1="470" y1="205" x2="560" y2="205" stroke="#10b981" strokeWidth="1.5" markerEnd="url(#faGreen)" />
              <text x="505" y="197" textAnchor="middle" fill="#10b981" fontSize="10" fontWeight="600" fontFamily="system-ui, sans-serif">YES</text>
              <rect x="560" y="182" width="170" height="46" rx="10" fill="rgba(16,185,129,0.12)" stroke="#10b981" strokeWidth="1.5" />
              <text x="645" y="202" textAnchor="middle" fill="#10b981" fontSize="12" fontWeight="700" fontFamily="system-ui, sans-serif">STOP</text>
              <text x="645" y="218" textAnchor="middle" fill="#6ee7b7" fontSize="9" fontFamily="system-ui, sans-serif">Daily target reached</text>

              {/* No -> down */}
              <line x1="380" y1="250" x2="380" y2="268" stroke="#64748b" strokeWidth="1.5" markerEnd="url(#fa)" />
              <text x="395" y="264" fill="#94a3b8" fontSize="10" fontWeight="600" fontFamily="system-ui, sans-serif">NO</text>

              {/* Decision 2: max loss */}
              <polygon points="380,268 470,313 380,358 290,313" fill="#151b2e" stroke="#ef4444" strokeWidth="1.5" />
              <text x="380" y="310" textAnchor="middle" fill="#e5e7eb" fontSize="11" fontWeight="600" fontFamily="system-ui, sans-serif">P/L &lt;= -Max Loss?</text>
              <text x="380" y="325" textAnchor="middle" fill="#fca5a5" fontSize="9" fontFamily="system-ui, sans-serif">({formatSignedMoney(-maxLossAmount, currency)})</text>

              {/* Yes -> Max loss */}
              <line x1="470" y1="313" x2="560" y2="313" stroke="#ef4444" strokeWidth="1.5" markerEnd="url(#faRed)" />
              <text x="505" y="305" textAnchor="middle" fill="#ef4444" fontSize="10" fontWeight="600" fontFamily="system-ui, sans-serif">YES</text>
              <rect x="560" y="290" width="170" height="46" rx="10" fill="rgba(239,68,68,0.12)" stroke="#ef4444" strokeWidth="1.5" />
              <text x="645" y="310" textAnchor="middle" fill="#ef4444" fontSize="12" fontWeight="700" fontFamily="system-ui, sans-serif">STOP</text>
              <text x="645" y="326" textAnchor="middle" fill="#fca5a5" fontSize="9" fontFamily="system-ui, sans-serif">Max daily loss hit</text>

              {/* No -> Continue */}
              <line x1="290" y1="313" x2="200" y2="313" stroke="#f59e0b" strokeWidth="1.5" markerEnd="url(#faAmber)" />
              <text x="255" y="305" textAnchor="middle" fill="#f59e0b" fontSize="10" fontWeight="600" fontFamily="system-ui, sans-serif">NO</text>
              <rect x="30" y="290" width="170" height="46" rx="10" fill="rgba(245,158,11,0.12)" stroke="#f59e0b" strokeWidth="1.5" />
              <text x="115" y="310" textAnchor="middle" fill="#f59e0b" fontSize="12" fontWeight="700" fontFamily="system-ui, sans-serif">CONTINUE</text>
              <text x="115" y="326" textAnchor="middle" fill="#fcd34d" fontSize="9" fontFamily="system-ui, sans-serif">Trade with discipline</text>

              {/* current value badge */}
              <g>
                <rect x="30" y="182" width="170" height="46" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1" />
                <text x="115" y="200" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="system-ui, sans-serif">Today&apos;s P/L (live)</text>
                <text x="115" y="219" textAnchor="middle" fill={todayPnL >= 0 ? '#10b981' : '#ef4444'} fontSize="14" fontWeight="700" fontFamily="system-ui, sans-serif">
                  {formatSignedMoney(todayPnL, currency)}
                </text>
              </g>
              <line x1="200" y1="205" x2="290" y2="205" stroke="#334155" strokeWidth="1" strokeDasharray="4 3" />
            </svg>
          </div>
        </div>
      </div>

      {/* Compact legend / quick read */}
      <div className="mt-5 grid grid-cols-1 gap-3 text-xs text-gray-400 sm:grid-cols-3">
        <div className="flex items-start gap-2 rounded-lg border border-dark-border/60 bg-dark-bg/40 p-3">
          <span className="mt-0.5 inline-block h-2 w-2 flex-shrink-0 rounded-full bg-emerald-400" aria-hidden="true"></span>
          <p><span className="font-medium text-gray-300">Target hit:</span> daily profit reaches your target. Stop to protect gains.</p>
        </div>
        <div className="flex items-start gap-2 rounded-lg border border-dark-border/60 bg-dark-bg/40 p-3">
          <span className="mt-0.5 inline-block h-2 w-2 flex-shrink-0 rounded-full bg-red-400" aria-hidden="true"></span>
          <p><span className="font-medium text-gray-300">Max loss:</span> daily loss hits the limit. Stop to prevent revenge trading.</p>
        </div>
        <div className="flex items-start gap-2 rounded-lg border border-dark-border/60 bg-dark-bg/40 p-3">
          <span className="mt-0.5 inline-block h-2 w-2 flex-shrink-0 rounded-full bg-amber-400" aria-hidden="true"></span>
          <p><span className="font-medium text-gray-300">Continue:</span> you are within limits. Trade your plan, not your emotions.</p>
        </div>
      </div>
    </div>
  );
};
