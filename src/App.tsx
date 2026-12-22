/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Globe, Terminal, Database, Download, ExternalLink, RefreshCw, Activity } from 'lucide-react';

export default function App() {
  const [activeView, setActiveView] = useState<'portal' | 'logs'>('portal');
  const [system, setSystem] = useState<any>(null);
  const [services, setServices] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [aiConnected, setAiConnected] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchBackend = async () => {
    try {
      const [hRes, sRes, lRes] = await Promise.all([
        fetch('/api/health'),
        fetch('/api/services'),
        fetch('/api/logs')
      ]);
      const hData = await hRes.json();
      const sData = await sRes.json();
      const lData = await lRes.json();
      setSystem(hData.system);
      setAiConnected(Boolean(hData.aiConnected));
      setServices(sData.services || []);
      setLogs(lData.logs || []);
    } catch (err) {
      console.error('Backend fetch failed:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBackend();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      {/* 3-Zone Top Bar */}
      <header className="flex items-center justify-between gap-8 px-6 py-4 bg-slate-900 border-b border-slate-800 sticky top-0 z-50">
        <a href="/" className="text-base font-bold tracking-tight text-white whitespace-nowrap shrink-0">
          Punah Enterprise Core
        </a>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
          <button
            type="button"
            onClick={() => setActiveView('portal')}
            className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              activeView === 'portal' ? 'text-white font-semibold' : 'hover:text-white'
            }`}
          >
            Sites &amp; Patches
          </button>
          <a href="/cosmos/explore-3d.html" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
            Cosmos 3D Game
          </a>
          <a href="/semicolon/pages/axiom.html" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
            Axiom AI (Claude-Style)
          </a>
          <button
            type="button"
            onClick={() => setActiveView('logs')}
            className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              activeView === 'logs' ? 'text-white font-semibold' : 'hover:text-white'
            }`}
          >
            Backend Logs
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={fetchBackend}
            className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Sync Backend
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10 space-y-8">
        {loading ? (
          <div className="p-8 text-sm text-slate-400 font-mono">Loading Punah backend...</div>
        ) : activeView === 'portal' ? (
          <>
            {/* Intro Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-6">
              <div>
                <p className="text-xs font-mono text-slate-400">
                  Unified Backend &amp; Upgraded GitHub Sites · {aiConnected ? 'Gemini AI Active' : 'Offline Fallback Active'}
                </p>
                <h1 className="text-3xl font-bold tracking-tight text-white mt-1">
                  cosmos.punah.pro &amp; semicolon.punah.pro
                </h1>
              </div>
              <div className="text-xs font-mono text-slate-400 tabular-nums">
                {system?.uptime ?? 99.98}% Uptime · {system?.activeNodes ?? 12} Edge Nodes · {system?.avgLatencyMs ?? 24.5}ms Avg
              </div>
            </div>

            {/* Two Primary Site Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Cosmos Card */}
              <section className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col justify-between space-y-6">
                <div>
                  <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
                    <span className="flex items-center gap-2 text-amber-300">
                      <Globe className="w-4 h-4" />
                      cosmos.punah.pro
                    </span>
                    <span>astronomy-site</span>
                  </div>
                  <h2 className="text-xl font-bold text-white">Cosmos — 3D Planet Explorer &amp; Observatory</h2>
                  <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                    Includes the Three.js 3D spacecraft explorer linking all planets to Semicolon Axiom, the upgraded Observatory Field Manual (JWST/Voyager/Artemis missions, spectral classes, Bortle sky guide), and enhanced Beast astronomy calculators.
                  </p>
                </div>

                <div className="space-y-3 pt-4 border-t border-slate-800">
                  <div className="flex flex-wrap gap-2">
                    <a
                      href="/cosmos/explore-3d.html"
                      className="px-4 py-2 text-xs font-semibold bg-amber-400 text-slate-950 rounded-lg hover:bg-amber-300 transition-colors inline-flex items-center gap-1.5"
                    >
                      Launch 3D Planet Game <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href="/cosmos/"
                      className="px-4 py-2 text-xs font-medium bg-slate-800 text-slate-100 rounded-lg hover:bg-slate-700 transition-colors"
                    >
                      Home
                    </a>
                    <a
                      href="/cosmos/observatory.html"
                      className="px-4 py-2 text-xs font-medium bg-slate-800 text-slate-100 rounded-lg hover:bg-slate-700 transition-colors"
                    >
                      Observatory + Video
                    </a>
                    <a
                      href="/cosmos/beast.html"
                      className="px-4 py-2 text-xs font-medium bg-slate-800 text-slate-100 rounded-lg hover:bg-slate-700 transition-colors"
                    >
                      Beast AI
                    </a>
                  </div>
                  <div>
                    <a
                      href="/patches/cosmos-upgrade.patch"
                      download="cosmos-upgrade.patch"
                      className="text-xs font-mono text-indigo-400 hover:underline inline-flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" /> Download cosmos-upgrade.patch for GitHub repo
                    </a>
                  </div>
                </div>
              </section>

              {/* Semicolon Card */}
              <section className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col justify-between space-y-6">
                <div>
                  <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
                    <span className="flex items-center gap-2 text-emerald-400">
                      <Terminal className="w-4 h-4" />
                      semicolon.punah.pro
                    </span>
                    <span>semicolon</span>
                  </div>
                  <h2 className="text-xl font-bold text-white">Semicolon — Axiom AI (Claude Style) &amp; CS Reference</h2>
                  <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                    Renamed from Ada to <strong>Axiom</strong> in a warm Claude-style split-screen editorial workbench with Semicolon Knowledge retrieval, live HTML/JS/SVG Artifacts Preview, and Developer Field Reference guides.
                  </p>
                </div>

                <div className="space-y-3 pt-4 border-t border-slate-800">
                  <div className="flex flex-wrap gap-2">
                    <a
                      href="/semicolon/pages/axiom.html"
                      className="px-4 py-2 text-xs font-semibold bg-emerald-500 text-slate-950 rounded-lg hover:bg-emerald-400 transition-colors inline-flex items-center gap-1.5"
                    >
                      Open Axiom (Claude Style) <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href="/semicolon/"
                      className="px-4 py-2 text-xs font-medium bg-slate-800 text-slate-100 rounded-lg hover:bg-slate-700 transition-colors"
                    >
                      Home
                    </a>
                    <a
                      href="/semicolon/pages/about.html"
                      className="px-4 py-2 text-xs font-medium bg-slate-800 text-slate-100 rounded-lg hover:bg-slate-700 transition-colors"
                    >
                      About + Video
                    </a>
                    <a
                      href="/semicolon/pages/learn.html"
                      className="px-4 py-2 text-xs font-medium bg-slate-800 text-slate-100 rounded-lg hover:bg-slate-700 transition-colors"
                    >
                      Learn + Reference
                    </a>
                  </div>
                  <div>
                    <a
                      href="/patches/semicolon-upgrade.patch"
                      download="semicolon-upgrade.patch"
                      className="text-xs font-mono text-indigo-400 hover:underline inline-flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" /> Download semicolon-upgrade.patch for GitHub repo
                    </a>
                  </div>
                </div>
              </section>
            </div>

            {/* Active Backend Services Table */}
            <section className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
                <h2 className="text-base font-semibold text-white flex items-center gap-2">
                  <Activity className="w-4 h-4 text-indigo-400" />
                  Company Backend Services
                </h2>
                <span className="text-xs font-mono text-slate-400">{services.length} Services Active</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-950/60 text-slate-400 text-xs uppercase tracking-wider border-b border-slate-800">
                      <th className="px-6 py-3">Service</th>
                      <th className="px-6 py-3">Site Target</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3 text-right">Throughput</th>
                      <th className="px-6 py-3 text-right">Version</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {services.map((svc) => (
                      <tr key={svc.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="px-6 py-3 font-medium text-white">{svc.name}</td>
                        <td className="px-6 py-3 font-mono text-xs text-indigo-400">{svc.domain}</td>
                        <td className="px-6 py-3 text-emerald-400 text-xs font-medium">{svc.status}</td>
                        <td className="px-6 py-3 font-mono text-xs text-slate-300 text-right tabular-nums">{svc.qps}</td>
                        <td className="px-6 py-3 font-mono text-xs text-slate-400 text-right">{svc.version}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        ) : (
          <section className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                <Database className="w-4 h-4 text-amber-400" />
                Live Gateway &amp; AI Request Logs
              </h2>
              <button
                type="button"
                onClick={fetchBackend}
                className="text-xs font-mono text-indigo-400 hover:underline cursor-pointer"
              >
                Refresh Logs
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-mono">
                <thead>
                  <tr className="bg-slate-950/60 text-slate-400 uppercase tracking-wider border-b border-slate-800">
                    <th className="px-6 py-3">Time</th>
                    <th className="px-6 py-3">Domain</th>
                    <th className="px-6 py-3">Method</th>
                    <th className="px-6 py-3">Path</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Latency</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-800/40">
                      <td className="px-6 py-3 text-slate-400">{new Date(log.timestamp).toLocaleTimeString()}</td>
                      <td className="px-6 py-3 text-indigo-400">{log.domain}</td>
                      <td className="px-6 py-3 text-white font-semibold">{log.method}</td>
                      <td className="px-6 py-3 text-slate-200">{log.path}</td>
                      <td className="px-6 py-3 text-emerald-400">{log.status}</td>
                      <td className="px-6 py-3 text-slate-300 text-right tabular-nums">{log.latency}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
