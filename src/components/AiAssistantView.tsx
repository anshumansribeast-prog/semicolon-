/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Bot, Send, Sparkles, Shield, Cpu } from 'lucide-react';

export const AiAssistantView: React.FC = () => {
  const [prompt, setPrompt] = useState('Analyze overall latency spikes on cosmos.punah.pro and suggest optimization strategies for edge CDN routing.');
  const [loading, setLoading] = useState(false);
  const [diagnosis, setDiagnosis] = useState<string | null>(
    'Punah SRE AI Assistant initialized. Click "Run Diagnostics" to query cluster health via Gemini API.'
  );

  const handleDiagnose = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setDiagnosis('Analyzing cluster telemetry and logs...');
    try {
      const res = await fetch('/api/ai/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt })
      });
      const data = await res.json();
      setDiagnosis(data.diagnosis || 'Diagnosis completed successfully.');
    } catch (err: any) {
      setDiagnosis(`Error invoking AI diagnosis: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-purple-600 dark:text-purple-400 font-mono mb-1">
            <Bot className="w-3.5 h-3.5" />
            <span>GEMINI AI SRE DOCTOR · AUTOMATED CLUSTER ANALYSIS</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Backend Intelligence & Incident Diagnosis
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Real-time backend log auditing, anomaly detection, and automated remediation powered by Gemini.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Query Form */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs lg:col-span-1">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-500" />
            Diagnostic Prompt
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
            Ask the AI SRE agent to investigate routing anomalies on <code className="font-mono text-indigo-600">cosmos.punah.pro</code> or container memory constraints on <code className="font-mono text-emerald-600">semicolon.punah.pro</code>.
          </p>

          <form onSubmit={handleDiagnose} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Investigation Prompt
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={5}
                className="w-full p-3 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 font-mono"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-purple-600 hover:bg-purple-500 text-white font-medium text-xs rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {loading ? 'Running AI Diagnostics...' : 'Run AI Cluster Audit'}
            </button>
          </form>
        </div>

        {/* Right: Diagnosis Report */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs lg:col-span-2 flex flex-col">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-500" />
            SRE Diagnostic Report
          </h2>
          <div className="flex-1 p-4 rounded-lg bg-slate-950 text-slate-200 font-mono text-xs overflow-y-auto max-h-[420px] whitespace-pre-wrap leading-relaxed">
            {diagnosis}
          </div>
        </div>
      </div>
    </div>
  );
};
