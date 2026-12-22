/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Info, BookOpen, Play, Shield, Globe, Terminal, CheckCircle2, ArrowRight } from 'lucide-react';

interface AboutLearnViewProps {
  setActiveTab: (tab: string) => void;
}

export const AboutLearnView: React.FC<AboutLearnViewProps> = ({ setActiveTab }) => {
  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-purple-600 dark:text-purple-400 font-mono mb-1">
            <BookOpen className="w-3.5 h-3.5" />
            <span>DOCUMENTATION & ARCHITECTURAL GUIDES</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            About & Learn Punah Enterprise Core
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Comprehensive architectural walkthroughs, video tutorials, and technical guides for Cosmos & Semicolon.
          </p>
        </div>
      </div>

      {/* Video Walkthrough Simulation Section */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
          <Play className="w-5 h-5 text-indigo-500 fill-current" />
          Interactive System Walkthrough Video
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 mb-6">
          Watch how <strong className="text-indigo-600 dark:text-indigo-400">cosmos.punah.pro</strong> and <strong className="text-emerald-600 dark:text-emerald-400">semicolon.punah.pro</strong> interconnect to deliver sub-10ms data ingestion and secure AI reasoning.
        </p>

        <div className="aspect-video bg-slate-950 rounded-xl border border-slate-800 flex flex-col items-center justify-center p-8 text-center relative overflow-hidden group cursor-pointer shadow-inner">
          <div className="absolute inset-0 bg-gradient-to-tr from-indigo-950/40 via-purple-950/30 to-slate-950 pointer-events-none" />
          <div className="w-16 h-16 rounded-full bg-indigo-600 flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform mb-4 z-10">
            <Play className="w-6 h-6 fill-current ml-1" />
          </div>
          <span className="text-base font-bold text-white z-10">Punah Enterprise Architecture (5:42)</span>
          <span className="text-xs text-slate-400 mt-1 z-10">Click to preview interactive cinematic walkthrough</span>
        </div>
      </div>

      {/* Two-Column Core Architecture Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-mono text-xs mb-2">
              <Globe className="w-4 h-4" />
              <span>cosmos.punah.pro</span>
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">Cosmic Data Mesh & 3D Telemetry</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
              Cosmos is an enterprise-grade distributed event streaming network. It handles millions of high-frequency telemetry packets per second through global edge nodes, visualized in an interactive 3D planetary mesh.
            </p>
            <ul className="space-y-2 text-xs font-mono text-slate-600 dark:text-slate-300">
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Sub-10ms Anycast BGP routing</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Interactive 3D planetary node explorer</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Automated CDN cache purging</li>
            </ul>
          </div>
          <div className="mt-8 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              onClick={() => setActiveTab('cosmos')}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1.5 cursor-pointer"
            >
              Explore Cosmos 3D Nodes <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-mono text-xs mb-2">
              <Terminal className="w-4 h-4" />
              <span>semicolon.punah.pro</span>
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">Semicolon AI & Pipeline Orchestrator</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
              Semicolon is the developer platform and AI conversational reasoning engine. Powered by Gemini, it allows teams to chat with an SRE agent, trigger enterprise pipelines, and execute sandboxed code securely.
            </p>
            <ul className="space-y-2 text-xs font-mono text-slate-600 dark:text-slate-300">
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Gemini 2.5 Flash conversational assistant</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Secure Firecracker container sandbox</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Automated AST security auditing</li>
            </ul>
          </div>
          <div className="mt-8 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              onClick={() => setActiveTab('semicolon')}
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1.5 cursor-pointer"
            >
              Launch Semicolon AI Chat <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
