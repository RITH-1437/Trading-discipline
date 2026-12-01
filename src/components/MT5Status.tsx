import React, { useState, useEffect } from 'react';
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
 * Shows connection status and sync info
 */
export const MT5Status: React.FC<MT5StatusProps> = ({ tradesCount }) => {
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected' | 'syncing'>('disconnected');
  const [mt5Status, setMT5Status] = useState<MT5StatusData | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    // Listen to MT5 status from Firebase
    const statusRef = ref(database, 'mt5Status');
    const unsubscribe = onValue(statusRef, (snapshot) => {
      const data = snapshot.val() as MT5StatusData | null;
      setMT5Status(data);
      
      if (data) {
        const now = Date.now();
        const timeDiff = now - data.lastUpdate;
        
        // If last update was within 30 seconds, consider it connected
        if (data.connected && timeDiff < 30000) {
          setConnectionStatus('connected');
        } else {
          setConnectionStatus('disconnected');
        }
      } else {
        setConnectionStatus('disconnected');
      }
      
      setIsRefreshing(false);
    });

    return () => unsubscribe();
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    // Simulate refresh - in reality, this would trigger MT5 connector to reconnect
    // You can extend this to call a Firebase function or API endpoint
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'connected': return 'bg-green-500';
      case 'syncing': return 'bg-yellow-500';
      case 'disconnected': return 'bg-red-500';
    }
  };

  const getStatusText = () => {
    switch (connectionStatus) {
      case 'connected': return 'MT5 Connected';
      case 'syncing': return 'Syncing...';
      case 'disconnected': return 'MT5 Disconnected';
    }
  };

  const formatLastSync = () => {
    if (!mt5Status?.lastUpdate) return 'Never';
    
    const now = Date.now();
    const diff = now - mt5Status.lastUpdate;
    
    if (diff < 10000) return 'Just now';
    if (diff < 60000) return `${Math.floor(diff / 1000)}s ago`;
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return `${Math.floor(diff / 86400000)}d ago`;
  };

  return (
    <div className="dash-card p-5 sm:p-6">
      <h2 className="mb-4 text-lg font-bold tracking-tight text-dark-text sm:text-xl">MT5 Integration</h2>
      
      <div className="space-y-3.5 text-sm">
        {/* Connection Status */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-gray-400">Status:</span>
          <div className="flex items-center gap-2">
            <div className={`h-2.5 w-2.5 rounded-full ${getStatusColor()} animate-pulse`} aria-hidden="true"></div>
            <span className="font-medium text-dark-text">{getStatusText()}</span>
          </div>
        </div>

        {/* Account Info */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-gray-400">Account:</span>
          <span className="font-medium text-dark-text tabular-nums">{mt5Status?.account || '—'}</span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-gray-400">Server:</span>
          <span className="font-medium text-dark-text">{mt5Status?.server || '—'}</span>
        </div>

        {/* Sync Info */}
        <div className="mt-4 border-t border-dark-border pt-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-gray-400">Total Trades Synced:</span>
            <span className="text-xl font-bold text-blue-400 tabular-nums">{tradesCount}</span>
          </div>
          
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="text-gray-400">Last Sync:</span>
            <span className="text-dark-text">{formatLastSync()}</span>
          </div>
        </div>

        {/* Info Box */}
        <div className="mt-4 rounded-lg border border-blue-500/30 bg-dark-bg p-3.5">
          <div className="flex items-start gap-2.5">
            <span className="text-lg leading-none text-blue-400" aria-hidden="true">ℹ️</span>
            <div className="text-sm text-gray-300">
              <p className="mb-1 font-medium text-blue-400">Auto-Sync Enabled</p>
              <p className="text-gray-400">Trades are automatically synced from your MT5 account when you close positions.</p>
            </div>
          </div>
        </div>

        {/* Refresh Button */}
        <button
          type="button"
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="dash-focus mt-4 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 font-semibold text-white transition-colors duration-200 hover:bg-blue-500 active:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-gray-300"
        >
          <span className={isRefreshing ? 'animate-spin' : ''} aria-hidden="true">🔄</span>
          {isRefreshing ? 'Refreshing...' : 'Refresh MT5 Connection'}
        </button>
      </div>
    </div>
  );
};
