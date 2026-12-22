/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Database, Filter, Search } from 'lucide-react';

interface LogsDatabaseViewProps {
  logs: any[];
  databaseTables: any;
}

export const LogsDatabaseView: React.FC<LogsDatabaseViewProps> = ({ logs, databaseTables }) => {
  const [domainFilter, setDomainFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTable, setActiveTable] = useState<'telemetry' | 'sandbox' | 'webhooks' | 'keys'>('telemetry');

  const filteredLogs = logs.filter(l => {
    if (domainFilter !== 'all' && l.domain !== domainFilter) return false;
    if (statusFilter !== 'all' && String(l.status) !== String(statusFilter)) return false;
    if (searchTerm && !l.path.toLowerCase().includes(searchTerm.toLowerCase()) && !l.ip.includes(searchTerm)) return false;
    return true;
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400 font-mono mb-1">
            <Database className="w-3.5 h-3.5" />
            <span>ENTERPRISE AUDIT LOGS & DATABASE INSPECTOR</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Backend Logs & Persistent Datastore
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Real-time request log streaming for cosmos.punah.pro and semicolon.punah.pro with persistent tables.
          </p>
        </div>
      </div>

      {/* Logs Section */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">API Gateway Request Logs</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Showing recent traffic across both domains</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search path or IP..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none"
              />
            </div>

            <select
              value={domainFilter}
              onChange={(e) => setDomainFilter(e.target.value)}
              className="px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none font-mono"
            >
              <option value="all">All Domains</option>
              <option value="cosmos.punah.pro">cosmos.punah.pro</option>
              <option value="semicolon.punah.pro">semicolon.punah.pro</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none font-mono"
            >
              <option value="all">All Status</option>
              <option value="200">200 OK</option>
              <option value="201">201 Created</option>
              <option value="204">204 No Content</option>
              <option value="422">422 Unprocessable</option>
              <option value="500">500 Error</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider font-semibold border-b border-slate-200 dark:border-slate-800">
                <th className="px-6 py-3">Timestamp</th>
                <th className="px-6 py-3">Domain Target</th>
                <th className="px-6 py-3">Method</th>
                <th className="px-6 py-3">Endpoint Path</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Latency</th>
                <th className="px-6 py-3 text-right">Client IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs font-mono">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-3 text-slate-500">{new Date(log.timestamp).toLocaleTimeString()}</td>
                  <td className="px-6 py-3 text-indigo-600 dark:text-indigo-400">{log.domain}</td>
                  <td className="px-6 py-3 font-bold text-slate-700 dark:text-slate-300">{log.method}</td>
                  <td className="px-6 py-3 text-slate-900 dark:text-white">{log.path}</td>
                  <td className="px-6 py-3">
                    <span className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                      log.status < 300 ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400' : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400'
                    }`}>
                      {log.status}
                    </span>
                  </td>
                  <td className="px-6 py-3 tabular-nums text-slate-600 dark:text-slate-300">{log.latency}</td>
                  <td className="px-6 py-3 text-right text-slate-500">{log.ip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Database Tables Inspector */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Persistent Database Inspector</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Relational & NoSQL collections stored in backend memory</p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <button
              onClick={() => setActiveTable('telemetry')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                activeTable === 'telemetry' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Telemetry
            </button>
            <button
              onClick={() => setActiveTable('sandbox')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                activeTable === 'sandbox' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Sandbox Runs
            </button>
            <button
              onClick={() => setActiveTable('webhooks')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                activeTable === 'webhooks' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Webhooks
            </button>
            <button
              onClick={() => setActiveTable('keys')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                activeTable === 'keys' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              API Keys
            </button>
          </div>
        </div>

        <div className="p-6">
          <pre className="p-4 rounded-lg bg-slate-950 text-emerald-400 font-mono text-xs overflow-x-auto">
            {JSON.stringify(
              activeTable === 'telemetry' ? databaseTables.telemetryEvents :
              activeTable === 'sandbox' ? databaseTables.sandboxRuns :
              activeTable === 'webhooks' ? databaseTables.webhooks : databaseTables.apiKeys,
              null,
              2
            )}
          </pre>
        </div>
      </div>
    </div>
  );
};
