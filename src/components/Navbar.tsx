/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Globe, Terminal, Shield, Database, Cpu, Bot, Activity, BookOpen } from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  systemStatus: { uptime: number; activeNodes: number } | null;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  return (
    <header className="flex items-center justify-between gap-8 px-6 py-4 bg-slate-900 text-slate-100 border-b border-slate-800 sticky top-0 z-50">
      {/* Zone 1: Single text element wordmark */}
      <div className="flex items-center gap-3 shrink-0 cursor-pointer" onClick={() => setActiveTab('overview')}>
        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white shadow-sm">
          P
        </div>
        <div>
          <span className="text-base font-bold tracking-tight text-white whitespace-nowrap">
            Punah Enterprise Core
          </span>
          <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
            <span className="text-emerald-400">● 99.98% Uptime</span>
            <span>·</span>
            <span>Cosmos & Semicolon</span>
          </div>
        </div>
      </div>

      {/* Zone 2: 4-5 concise single-line text navigation links */}
      <nav className="hidden lg:flex items-center gap-1.5 text-sm font-medium text-slate-300">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 ${
            activeTab === 'overview' ? 'bg-slate-800 text-white font-semibold' : 'hover:text-white hover:bg-slate-800/50'
          }`}
        >
          <Activity className="w-4 h-4 text-indigo-400" />
          Overview
        </button>
        <button
          onClick={() => setActiveTab('cosmos')}
          className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 ${
            activeTab === 'cosmos' ? 'bg-slate-800 text-white font-semibold' : 'hover:text-white hover:bg-slate-800/50'
          }`}
        >
          <Globe className="w-4 h-4 text-cyan-400" />
          Cosmos (3D Planets)
        </button>
        <button
          onClick={() => setActiveTab('semicolon')}
          className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 ${
            activeTab === 'semicolon' ? 'bg-slate-800 text-white font-semibold' : 'hover:text-white hover:bg-slate-800/50'
          }`}
        >
          <Bot className="w-4 h-4 text-emerald-400" />
          Semicolon (AI Chat)
        </button>
        <button
          onClick={() => setActiveTab('about')}
          className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 ${
            activeTab === 'about' ? 'bg-slate-800 text-white font-semibold' : 'hover:text-white hover:bg-slate-800/50'
          }`}
        >
          <BookOpen className="w-4 h-4 text-purple-400" />
          About & Learn
        </button>
        <button
          onClick={() => setActiveTab('logs')}
          className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 ${
            activeTab === 'logs' ? 'bg-slate-800 text-white font-semibold' : 'hover:text-white hover:bg-slate-800/50'
          }`}
        >
          <Database className="w-4 h-4 text-amber-400" />
          Logs & DB
        </button>
      </nav>

      {/* Zone 3: 1 primary action */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          onClick={() => setActiveTab('semicolon')}
          className="px-4 py-2 text-xs font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0 shadow-sm flex items-center gap-2 cursor-pointer"
        >
          <Shield className="w-3.5 h-3.5" />
          Launch AI Agent
        </button>
      </div>
    </header>
  );
};
