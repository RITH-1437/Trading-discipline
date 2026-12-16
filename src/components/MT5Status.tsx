import React, { useEffect, useState } from 'react';
import { MT5StatusData } from '../types';
import { formatMoney } from '../utils';

interface MT5StatusProps {
  status: MT5StatusData | null;
  tradesCount: number;
}

/** The connector writes status every ~10s; older than this counts as offline */
const STALE_AFTER_MS = 30_000;

const formatAgo = (ms: number): string => {
  if (ms < 10_000) return 'Just now';
  if (ms < 60_000) return `${Math.floor(ms / 1000)}s ago`;
  if (ms < 3_600_000) return `${Math.floor(ms / 60_000)}m ago`;
  if (ms < 86_400_000) return `${Math.floor(ms / 3_600_000)}h ago`;
  return `${Math.floor(ms / 86_400_000)}d ago`;
};

/**
 * MT5 Status Component
 * Connection is judged on the status's age, re-checked every few seconds so the
 * badge turns red when the connector stops, not just when new data arrives.
 */
export const MT5Status: React.FC<MT5StatusProps> = ({ status, tradesCount }) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 5000);
    return () => window.clearInterval(id);
  }, []);

  const age = status?.lastUpdate ? now - status.lastUpdate : Infinity;
  const connected = !!status?.connected && age < STALE_AFTER_MS;

  return (
    <div className="dash-card p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold tracking-tight text-dark-text sm:text-xl">MT5 Sync</h2>
        <div className="flex items-center gap-2 text-sm" role="status">
          <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
            {connected && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-60" />}
            <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${connected ? 'bg-green-500' : 'bg-red-500'}`} />
          </span>
          <span className={connected ? 'text-green-400' : 'text-red-400'}>{connected ? 'Connected' : 'Disconnected'}</span>
        </div>
      </div>

      <div className="space-y-3 text-sm">
        <Row label="Account" value={status?.account ? String(status.account) : '—'} />
        <Row label="Server" value={status?.server || '—'} />
        <Row label="Balance (MT5)" value={status ? formatMoney(status.balance || 0, status.currency) : '—'} strong />
        <div className="border-t border-dark-border pt-3">
          <Row label="Trades (30 days)" value={String(tradesCount)} />
        </div>
        <Row label="Last sync" value={status?.lastUpdate ? formatAgo(age) : 'No sync yet'} />
      </div>

      {!connected && (
        <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/5 p-3 text-xs leading-relaxed text-red-200/90">
          The connector isn't reporting. Make sure MT5 is open and logged in, then run <code className="text-red-100">start_mt5_connector.bat</code>.
        </p>
      )}
    </div>
  );
};

const Row: React.FC<{ label: string; value: string; strong?: boolean }> = ({ label, value, strong }) => (
  <div className="flex items-center justify-between gap-2">
    <span className="text-gray-400">{label}</span>
    <span className={`tabular-nums ${strong ? 'font-semibold text-dark-text' : 'font-medium text-dark-text'}`}>{value}</span>
  </div>
);
