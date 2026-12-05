import React, { useEffect, useState } from 'react';
import { ref, onValue } from 'firebase/database';
import { database } from '../firebase';

interface MT5StatusProps {
  tradesCount: number;
}

interface MT5StatusData {
  connected: boolean;
  lastUpdate: number;
  account: number;
  server: string;
  balance: number;
}

/**
 * MT5 Status Component
 * Shows connection/sync info. Displays last known values (or zeros) when unavailable.
 */
export const MT5Status: React.FC<MT5StatusProps> = ({ tradesCount }) => {
  const [mt5Status, setMT5Status] = useState<MT5StatusData | null>(null);

  useEffect(() => {
    const statusRef = ref(database, 'mt5Status');
    const unsubscribe = onValue(statusRef, (snapshot) => {
      const data = snapshot.val() as MT5StatusData | null;
      setMT5Status(data);
    });
    return () => unsubscribe();
  }, []);

  const connected = (() => {
    if (!mt5Status) return false;
    const timeDiff = Date.now() - (mt5Status.lastUpdate || 0);
    return !!mt5Status.connected && timeDiff < 30000;
  })();

  const formatLastSync = () => {
    if (!mt5Status?.lastUpdate) return 'No sync yet';
    const diff = Date.now() - mt5Status.lastUpdate;
    if (diff < 10000) return 'Just now';
    if (diff < 60000) return `${Math.floor(diff / 1000)}s ago`;
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return `${Math.floor(diff / 86400000)}d ago`;
  };

  return (
    <div className="dash-card p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold tracking-tight text-dark-text sm:text-xl">MT5 Sync</h2>
        <div className="flex items-center gap-2 text-sm">
          <span className={`h-2.5 w-2.5 rounded-full ${connected ? 'bg-green-500' : 'bg-red-500'}`} aria-hidden="true"></span>
          <span className={connected ? 'text-green-400' : 'text-red-400'}>{connected ? 'Connected' : 'Disconnected'}</span>
        </div>
      </div>

      <div className="space-y-3 text-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-gray-400">Account</span>
          <span className="font-medium text-dark-text tabular-nums">{mt5Status?.account || '—'}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-gray-400">Server</span>
          <span className="font-medium text-dark-text">{mt5Status?.server || '—'}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-gray-400">Balance (MT5)</span>
          <span className="font-medium text-dark-text tabular-nums">{mt5Status?.balance ? `${mt5Status.balance.toFixed(2)}$` : '0.00$'}</span>
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-dark-border pt-3">
          <span className="text-gray-400">Trades synced</span>
          <span className="font-semibold text-blue-400 tabular-nums">{tradesCount}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-gray-400">Last sync</span>
          <span className="text-dark-text">{formatLastSync()}</span>
        </div>
      </div>
    </div>
  );
};
