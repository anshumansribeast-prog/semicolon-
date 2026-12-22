/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Activity, Globe, Server, ArrowUpRight, Zap, ShieldCheck, Database, RefreshCw } from 'lucide-react';

interface SystemHealthViewProps {
  system: any;
  services: any[];
  onRefresh: () => void;
  setActiveTab: (tab: string) => void;
}

export const SystemHealthView: React.FC<SystemHealthViewProps> = ({ system, services, onRefresh, setActiveTab }) => {
  if (!system) return <div className="p-8 text-slate-500 font-mono">Loading cluster state...</div>;

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 py-8">
      {/* Top Banner / Hero */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono mb-1">
            <span>ENTERPRISE BACKEND CONTROL PLANE</span>
            <span>·</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">ALL SYSTEMS NOMINAL</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            cosmos.punah.pro & semicolon.punah.pro
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Real-time distributed service mesh, data ingestion pipelines, and developer code execution workers.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onRefresh}
            className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Sync Cluster
          </button>
          <button
            onClick={() => setActiveTab('cosmos')}
            className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 dark:bg-slate-800 rounded-lg hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors flex items-center gap-2 cursor-pointer"
          >
            Manage Cosmos <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Key Metric Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium uppercase tracking-wider">
            <span>System Uptime</span>
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-3xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
            {system.uptime}%
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            SLA target: 99.95% (Exceeded)
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium uppercase tracking-wider">
            <span>24h Request Volume</span>
            <Activity className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="mt-2 text-3xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
            {(system.totalRequests24h / 1000000).toFixed(2)}M
          </div>
          <div className="mt-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
            +14.2% vs previous 24h
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium uppercase tracking-wider">
            <span>Avg Latency (P99)</span>
            <Zap className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 text-3xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
            {system.avgLatencyMs}ms
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Global edge CDN routed
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium uppercase tracking-wider">
            <span>Active Mesh Nodes</span>
            <Server className="w-4 h-4 text-cyan-500" />
          </div>
          <div className="mt-2 text-3xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
            {system.activeNodes}
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Across 4 global cloud regions
          </div>
        </div>
      </div>

      {/* Services Status Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Active Core Services</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Managed microservices powering cosmos.punah.pro & semicolon.punah.pro</p>
          </div>
          <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            4 / 4 Healthy
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider font-semibold border-b border-slate-200 dark:border-slate-800">
                <th className="px-6 py-3">Service Name</th>
                <th className="px-6 py-3">Domain Target</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Throughput (QPS)</th>
                <th className="px-6 py-3">Version</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              {services.map((svc) => (
                <tr key={svc.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                    {svc.name}
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-indigo-600 dark:text-indigo-400">
                    {svc.domain}
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400">
                      {svc.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {svc.qps}
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-slate-500 dark:text-slate-400">
                    {svc.version}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => setActiveTab(svc.domain.includes('cosmos') ? 'cosmos' : 'semicolon')}
                      className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                    >
                      Configure →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Regional Infrastructure Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Globe className="w-4 h-4 text-indigo-500" />
            Global Edge Regions
          </h3>
          <div className="space-y-4">
            {system.regions.map((reg: any, idx: number) => (
              <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className={`w-2.5 h-2.5 rounded-full ${reg.status === 'healthy' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                  <div>
                    <div className="text-sm font-medium text-slate-900 dark:text-white">{reg.name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">Latency: {reg.latency}</div>
                  </div>
                </div>
                <div className="text-right font-mono text-xs text-slate-600 dark:text-slate-300">
                  Load: {reg.load}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
              <Database className="w-4 h-4 text-purple-500" />
              Unified Backend Architecture
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-6">
              Punah Core bridges high-speed data streams for <strong className="text-indigo-600 dark:text-indigo-400">cosmos.punah.pro</strong> and isolated secure container execution for <strong className="text-emerald-600 dark:text-emerald-400">semicolon.punah.pro</strong>.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400 font-mono uppercase">Cosmos Protocol</div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white mt-1">gRPC / WebSockets</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">Sub-10ms event delivery</div>
              </div>
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400 font-mono uppercase">Semicolon Engine</div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white mt-1">Secure Firecracker VM</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">Isolated AST analysis</div>
              </div>
            </div>
          </div>
          <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Cluster ID: punah-core-prod-us-east-99</span>
            <span>API v4.2</span>
          </div>
        </div>
      </div>
    </div>
  );
};
