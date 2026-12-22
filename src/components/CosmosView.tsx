/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Globe, Send, RefreshCw, Layers, CheckCircle2, Zap } from 'lucide-react';

interface CosmosViewProps {
  telemetryEvents: any[];
  onIngest: (payload: { source: string; metric: string; value: string }) => void;
}

export const CosmosView: React.FC<CosmosViewProps> = ({ telemetryEvents, onIngest }) => {
  const [source, setSource] = useState('edge-node-09');
  const [metric, setMetric] = useState('DataIngestSpike');
  const [value, setValue] = useState('99.9%');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [purgeStatus, setPurgeStatus] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    onIngest({ source, metric, value });
    setTimeout(() => {
      setLoading(false);
      setSuccessMsg('Telemetry event successfully ingested into Cosmos pipeline.');
      setTimeout(() => setSuccessMsg(''), 4000);
    }, 400);
  };

  const handlePurgeCache = () => {
    setPurgeStatus('Purging global edge CDN cache for cosmos.punah.pro...');
    setTimeout(() => {
      setPurgeStatus('Edge CDN cache purged successfully across 12 nodes (0 active locks).');
    }, 800);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-indigo-600 dark:text-indigo-400 font-mono mb-1">
            <Globe className="w-3.5 h-3.5" />
            <span>cosmos.punah.pro · CLOUD MESH & TELEMETRY</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Cosmos Data Pipeline & Edge Router
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            High-throughput distributed event streaming and dynamic edge routing for enterprise telemetry.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handlePurgeCache}
            className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Purge Edge CDN
          </button>
        </div>
      </div>

      {purgeStatus && (
        <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>{purgeStatus}</span>
        </div>
      )}

      {/* Main Grid: Telemetry Ingest Simulator & Stream Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Form: Ingest Telemetry Payload */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs lg:col-span-1">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
            <Send className="w-4 h-4 text-indigo-500" />
            Simulate Telemetry Ingest
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
            Dispatch a test event payload directly into the <code className="font-mono text-indigo-600 dark:text-indigo-400">/api/v1/telemetry/ingest</code> endpoint.
          </p>

          {successMsg && (
            <div className="mb-4 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Event Source ID
              </label>
              <input
                type="text"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Event Metric Type
              </label>
              <input
                type="text"
                value={metric}
                onChange={(e) => setMetric(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Value / Status
              </label>
              <input
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-50"
            >
              <Zap className="w-3.5 h-3.5" />
              {loading ? 'Ingesting Event...' : 'Dispatch Telemetry Event'}
            </button>
          </form>
        </div>

        {/* Right Stream List */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-500" />
              Live Cosmos Ingestion Stream
            </h2>
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
              Streaming Active
            </span>
          </div>

          <div className="space-y-3">
            {telemetryEvents.map((ev) => (
              <div key={ev.id} className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-cyan-500" />
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white font-mono">{ev.event}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">Source: {ev.source}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-mono font-bold text-slate-900 dark:text-white">{ev.value}</div>
                  <div className="text-[11px] text-slate-400">{ev.timestamp}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
