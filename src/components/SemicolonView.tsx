/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Terminal, Play, Code2, Key, Webhook, CheckCircle2 } from 'lucide-react';

interface SemicolonViewProps {
  sandboxRuns: any[];
  webhooks: any[];
  apiKeys: any[];
  onExecute: (payload: { language: string; code: string }) => void;
  onTriggerWebhook: (webhookId: string) => void;
}

export const SemicolonView: React.FC<SemicolonViewProps> = ({
  sandboxRuns,
  webhooks,
  apiKeys,
  onExecute,
  onTriggerWebhook
}) => {
  const [language, setLanguage] = useState('typescript');
  const [code, setCode] = useState('console.log("Hello from Semicolon sandbox at semicolon.punah.pro");\nconst result = [1, 2, 3].map(x => x * 2);\nconsole.log("Processed:", result);');
  const [running, setRunning] = useState(false);
  const [whMsg, setWhMsg] = useState<string | null>(null);

  const handleRun = (e: React.FormEvent) => {
    e.preventDefault();
    setRunning(true);
    onExecute({ language, code });
    setTimeout(() => {
      setRunning(false);
    }, 500);
  };

  const handleTestWebhook = (id: string) => {
    onTriggerWebhook(id);
    setWhMsg('Test webhook event dispatched successfully with HMAC SHA-256 signature.');
    setTimeout(() => setWhMsg(null), 4000);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-mono mb-1">
            <Terminal className="w-3.5 h-3.5" />
            <span>semicolon.punah.pro · DEVELOPER PLATFORM & SANDBOX</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Semicolon Code Execution & AST Analyzer
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Secure firecracker VM container workers, AST code inspection, and automated webhook dispatch.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="px-3 py-1.5 text-xs font-mono bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-lg">
            Sandbox Workers: 4 Active
          </span>
        </div>
      </div>

      {whMsg && (
        <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>{whMsg}</span>
        </div>
      )}

      {/* Code Sandbox Runner Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: Code Editor Input */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Code2 className="w-4 h-4 text-emerald-500" />
                Interactive Code Sandbox
              </h2>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="px-3 py-1 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md text-xs font-mono text-slate-900 dark:text-white focus:outline-none"
              >
                <option value="typescript">TypeScript / JS</option>
                <option value="python">Python 3.11</option>
                <option value="sql">SQL Query Plan</option>
              </select>
            </div>

            <form onSubmit={handleRun} className="space-y-4">
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                rows={8}
                className="w-full p-3 font-mono text-xs bg-slate-950 text-emerald-400 rounded-lg border border-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="Enter script to evaluate..."
                required
              />

              <button
                type="submit"
                disabled={running}
                className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-50"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                {running ? 'Executing in Container...' : 'Execute Snippet'}
              </button>
            </form>
          </div>
        </div>

        {/* Right: Execution Console Output */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs flex flex-col">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Terminal className="w-4 h-4 text-indigo-500" />
            Execution Output & AST Logs
          </h2>
          <div className="flex-1 space-y-3 overflow-y-auto max-h-[340px]">
            {sandboxRuns.map((run) => (
              <div key={run.id} className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono">
                <div className="flex items-center justify-between text-slate-400 mb-1 border-b border-slate-800 pb-1">
                  <span className="text-emerald-400">{run.language} run ({run.runtimeMs}ms)</span>
                  <span className="text-slate-500">{run.status}</span>
                </div>
                <pre className="text-slate-200 whitespace-pre-wrap mt-2">{run.output}</pre>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Webhooks & API Keys Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Webhooks Manager */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Webhook className="w-4 h-4 text-purple-500" />
            Registered Webhooks
          </h2>
          <div className="space-y-4">
            {webhooks.map((wh) => (
              <div key={wh.id} className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">{wh.name}</div>
                  <div className="text-xs text-indigo-600 dark:text-indigo-400 font-mono mt-0.5">{wh.url}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">Events: {wh.events.join(', ')}</div>
                </div>
                <button
                  onClick={() => handleTestWebhook(wh.id)}
                  className="px-3 py-1.5 text-xs font-medium bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer shadow-xs whitespace-nowrap"
                >
                  Test Dispatch
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* API Keys Manager */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Key className="w-4 h-4 text-amber-500" />
            API Keys & Authentication Scopes
          </h2>
          <div className="space-y-4">
            {apiKeys.map((key) => (
              <div key={key.id} className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">{key.name}</div>
                  <div className="text-xs text-slate-600 dark:text-slate-400 font-mono mt-0.5">{key.prefix}</div>
                  <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-1">Scope: {key.scope}</div>
                </div>
                <span className="text-xs font-mono px-2.5 py-1 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  {key.created}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
