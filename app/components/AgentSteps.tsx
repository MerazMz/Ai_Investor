'use client';

import React, { useEffect, useRef } from 'react';
import { Play, CheckCircle2, Loader2, XCircle, Terminal } from 'lucide-react';
import { AgentLog } from '../lib/agents';

interface AgentStepsProps {
  logs: AgentLog[];
  activeAgent: string;
}

export default function AgentSteps({ logs, activeAgent }: AgentStepsProps) {
  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll terminal log to bottom
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  const pipelineSteps = [
    { name: 'Research Agent', description: 'Ticker Lookup & Sector Profiling' },
    { name: 'Financial Agent', description: 'Fundamentals & Statement Scoring' },
    { name: 'News Agent', description: 'RSS Headline Sentiment Analysis' },
    { name: 'Risk Agent', description: 'Leverage & Volatility Analysis' },
    { name: 'Decision Agent', description: 'Investment Committee Consensus' },
  ];

  const getStepStatus = (agentName: string) => {
    const log = logs.find((l) => l.agentName === agentName);
    if (!log) return 'pending';
    return log.status;
  };

  return (
    <div className="w-full max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 animate-in fade-in duration-300">
      
      {/* Visual Pipeline Steps */}
      <div className="md:col-span-1 border border-card-border bg-card-bg p-5 space-y-4">
        <h3 className="font-mono text-xs font-semibold tracking-wider text-foreground/80 uppercase pb-2 border-b border-card-border">
          COMMITTEE PIPELINE
        </h3>
        <div className="space-y-4">
          {pipelineSteps.map((step, idx) => {
            const status = getStepStatus(step.name);
            
            return (
              <div key={idx} className="flex items-start gap-3">
                <div className="mt-0.5">
                  {status === 'pending' && (
                    <div className="h-4.5 w-4.5 rounded-full border border-card-border bg-background flex items-center justify-center text-[10px] text-foreground/30 font-mono">
                      {idx + 1}
                    </div>
                  )}
                  {status === 'running' && (
                    <Loader2 className="h-4.5 w-4.5 text-accent-brand animate-spin" />
                  )}
                  {status === 'completed' && (
                    <CheckCircle2 className="h-4.5 w-4.5 text-foreground" />
                  )}
                  {status === 'failed' && (
                    <XCircle className="h-4.5 w-4.5 text-red-600" />
                  )}
                </div>
                <div>
                  <h4 className={`text-xs font-semibold ${status === 'running' ? 'text-foreground' : 'text-foreground/75'}`}>
                    {step.name}
                  </h4>
                  <p className="text-[10px] text-foreground/45">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Agent Terminal Terminal Log */}
      <div className="md:col-span-2 border border-card-border bg-black text-emerald-400 p-5 font-mono text-xs h-72 flex flex-col justify-between shadow-lg">
        {/* Terminal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-emerald-900/50 text-[10px] text-emerald-500/80">
          <div className="flex items-center gap-2">
            <Terminal className="h-3.5 w-3.5" />
            <span>AGENT_EXECUTION_STREAM.LOG</span>
          </div>
          <span className="animate-pulse bg-emerald-500 h-1.5 w-1.5 rounded-full" />
        </div>

        {/* Terminal Logs stream */}
        <div className="flex-1 overflow-y-auto my-3 space-y-2.5 pr-2 custom-scrollbar select-none text-[11px]">
          {logs.length === 0 ? (
            <div className="text-emerald-500/55 flex items-center gap-1.5 animate-pulse">
              <Play className="h-3 w-3" />
              <span>Aura Research Agent waiting for command...</span>
            </div>
          ) : (
            logs.map((log, i) => (
              <div key={i} className="space-y-0.5">
                <div className="flex items-center gap-1 text-[9px] text-emerald-500/40">
                  <span>[{log.timestamp}]</span>
                  <span className="uppercase font-semibold">[{log.agentName}]</span>
                  <span className="uppercase text-emerald-500/60">({log.status})</span>
                </div>
                <div className="text-emerald-300 pl-1 leading-relaxed">
                  &gt; {log.message}
                </div>
                {log.output && (
                  <div className="text-emerald-500/60 pl-3 italic line-clamp-2 max-w-full text-[10px]">
                    {log.output.substring(0, 100)}...
                  </div>
                )}
              </div>
            ))
          )}
          <div ref={terminalEndRef} />
        </div>

        {/* Terminal Prompt line */}
        <div className="border-t border-emerald-900/50 pt-2 flex items-center gap-2 text-[10px] text-emerald-500/80">
          <span>aura@committee:~$&nbsp;</span>
          <span className="animate-pulse font-bold text-emerald-300">
            {activeAgent ? `${activeAgent.toLowerCase().replace(/\s+/g, '_')}_working...` : 'idle'}
          </span>
        </div>
      </div>
      
    </div>
  );
}
