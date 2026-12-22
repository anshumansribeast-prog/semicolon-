/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Terminal, Send, Bot, User, Sparkles, Play, Code2, Layers, CheckCircle2 } from 'lucide-react';

interface SemicolonChatViewProps {
  pipelines: any[];
}

export const SemicolonChatView: React.FC<SemicolonChatViewProps> = ({ pipelines }) => {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchMessages = async () => {
    try {
      const res = await fetch('/api/chat/messages');
      const data = await res.json();
      setMessages(data.messages || []);
    } catch (err) {
      console.error('Failed to fetch chat messages:', err);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sending) return;

    const userText = input;
    setInput('');
    setSending(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userText })
      });
      const data = await res.json();
      if (data.messages) {
        setMessages(data.messages);
      }
    } catch (err) {
      console.error('Chat message failed:', err);
    } finally {
      setSending(false);
    }
  };

  const handleRunPipeline = (pipeName: string) => {
    setInput(`Run pipeline "${pipeName}" and verify telemetry output on Cosmos nodes.`);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-mono mb-1">
            <Bot className="w-3.5 h-3.5" />
            <span>semicolon.punah.pro · SEMICOLON AI & PIPELINE ORCHESTRATOR</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Semicolon AI Chat & Pipeline Agent
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Conversational LLM reasoning engine and automated pipeline orchestrator for enterprise code and telemetry.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="px-3 py-1.5 text-xs font-mono bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-lg">
            Gemini 2.5 Flash Powered
          </span>
        </div>
      </div>

      {/* Main Grid: Chat & Pipeline Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Sidebar: Pipeline Templates */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs lg:col-span-1 space-y-6">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-500" />
              Enterprise Pipeline Library
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Click any pipeline to load it into the Semicolon AI chatbot.
            </p>
          </div>

          <div className="space-y-3">
            {pipelines.map((pipe) => (
              <div
                key={pipe.id}
                onClick={() => handleRunPipeline(pipe.name)}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 hover:border-indigo-500 dark:hover:border-indigo-500 cursor-pointer transition-all shadow-xs"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-mono text-indigo-600 dark:text-indigo-400">{pipe.status}</span>
                  <span className="text-[10px] font-mono text-slate-400">{pipe.runs24h.toLocaleString()} runs</span>
                </div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">{pipe.name}</div>
                <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 font-mono">Duration: {pipe.lastDuration}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Conversational Chat Interface */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs lg:col-span-2 flex flex-col h-[600px]">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-500" />
              Semicolon AI Workspace
            </h2>
            <span className="text-xs font-mono text-slate-400">Active Session</span>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 p-6 overflow-y-auto space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  msg.sender === 'user' ? 'bg-indigo-600 text-white' : 'bg-emerald-600 text-white'
                }`}>
                  {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                <div className={`max-w-[80%] rounded-2xl p-4 text-sm ${
                  msg.sender === 'user'
                    ? 'bg-indigo-600 text-white rounded-tr-none'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-tl-none font-sans'
                }`}>
                  <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                  <span className={`block text-[10px] mt-2 font-mono ${msg.sender === 'user' ? 'text-indigo-200' : 'text-slate-400'}`}>
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Form */}
          <form onSubmit={handleSend} className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Semicolon AI to analyze pipeline, run diagnostics, or write code..."
              className="flex-1 px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="px-5 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm rounded-xl transition-colors flex items-center gap-2 cursor-pointer shadow-sm disabled:opacity-50 shrink-0"
            >
              <Send className="w-4 h-4" />
              {sending ? 'Thinking...' : 'Send'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
