'use client';

import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import SearchForm from './components/SearchForm';
import SettingsPanel from './components/SettingsPanel';
import AgentSteps from './components/AgentSteps';
import DashboardView from './components/DashboardView';
import CompareView from './components/CompareView';
import { AgentLog } from './lib/agents';
import { Sliders, Layers, PlayCircle, AlertCircle } from 'lucide-react';

export default function Home() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'terminal' | 'compare'>('terminal');
  
  // Research Results
  const [activeResult, setActiveResult] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Comparison State
  const [comparedCompanies, setComparedCompanies] = useState<any[]>([]);

  // Logs stream during research
  const [logs, setLogs] = useState<AgentLog[]>([]);
  const [activeAgent, setActiveAgent] = useState('');

  // Check if API key is stored locally
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const key = localStorage.getItem('aura_gemini_api_key');
      setHasApiKey(!!key);
    }
  }, []);

  const handleSavedSettings = () => {
    if (typeof window !== 'undefined') {
      const key = localStorage.getItem('aura_gemini_api_key');
      setHasApiKey(!!key);
    }
  };

  const runResearch = async (query: string) => {
    setIsLoading(true);
    setErrorMsg(null);
    setActiveResult(null);
    setLogs([]);
    setActiveAgent('Research Agent');

    // Fetch API Key from LocalStorage (optional if server environment variable is configured)
    const userApiKey = typeof window !== 'undefined' ? localStorage.getItem('aura_gemini_api_key') || '' : '';

    // Set up a simulated log streaming effect
    const addLog = (agent: string, message: string, status: AgentLog['status'] = 'running') => {
      setLogs(prev => [
        ...prev,
        {
          agentName: agent,
          status,
          message,
          timestamp: new Date().toLocaleTimeString()
        }
      ]);
    };

    // Step 1: Research Agent starts
    addLog('Research Agent', `Initiating ticker lookup and profiling for "${query}"...`);
    
    // Launch actual request in background
    let responseData: any = null;
    let apiError: string | null = null;

    const apiPromise = fetch('/api/research', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, geminiApiKey: userApiKey })
    })
    .then(async (res) => {
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Server error occurred');
      }
      return data;
    })
    .then((data) => {
      responseData = data.data;
    })
    .catch((err) => {
      apiError = err.message || 'Failed to complete research pipeline';
    });

    // Animate simulated steps to match agent progress
    const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

    try {
      await wait(1500);
      if (apiError) throw new Error(apiError);
      addLog('Research Agent', 'Resolved ticker matching equity asset class.', 'completed');
      
      // Step 2: Financial Agent
      setActiveAgent('Financial Agent');
      addLog('Financial Agent', 'Fetching key balance sheets, revenue growth, and debt leverage statements...');
      await wait(1800);
      if (apiError) throw new Error(apiError);
      addLog('Financial Agent', 'Calculated deterministic cash flows, Operating Margins, and ROE ratios.', 'completed');

      // Step 3: News Agent
      setActiveAgent('News Agent');
      addLog('News Agent', 'Fetching news headlines via Yahoo Finance and scanning sentiment...');
      await wait(1800);
      if (apiError) throw new Error(apiError);
      addLog('News Agent', 'Extracted market news sentiment metrics with Gemini model.', 'completed');

      // Step 4: Risk Agent
      setActiveAgent('Risk Agent');
      addLog('Risk Agent', 'Assessing Beta volatility levels, regulatory risk parameters, and leverage ratios...');
      await wait(1600);
      if (apiError) throw new Error(apiError);
      addLog('Risk Agent', 'Completed threat profiling matrix.', 'completed');

      // Step 5: Decision Agent
      setActiveAgent('Decision Agent');
      addLog('Decision Agent', 'Synthesizing recommendations and calculating final weighted score...');
      
      // Wait for API call to fully settle if it hasn't yet
      await apiPromise;
      if (apiError) throw new Error(apiError);

      addLog('Decision Agent', `Pipeline finished. Committee decision: ${responseData.analysis.decision} (${responseData.analysis.finalScore}/100)`, 'completed');
      await wait(800);

      // Successfully resolved
      setActiveResult(responseData);
      
      // Also automatically push logs from backend API if they differ
      if (responseData.analysis.logs) {
        setLogs(responseData.analysis.logs);
      }

    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'An error occurred during analysis.');
      addLog('System', 'Research pipeline aborted due to errors.', 'failed');
    } finally {
      setIsLoading(false);
      setActiveAgent('');
    }
  };

  const handleAddToCompare = (ticker: string) => {
    if (activeResult && activeResult.metrics.ticker === ticker) {
      // Check if already exists
      if (!comparedCompanies.some(c => c.metrics.ticker === ticker)) {
        setComparedCompanies(prev => [...prev, activeResult]);
        // Visual indicator/auto-nav to comparison if needed
      }
    }
  };

  const handleRemoveCompare = (ticker: string) => {
    setComparedCompanies(prev => prev.filter(c => c.metrics.ticker !== ticker));
  };

  const handleClearCompare = () => {
    setComparedCompanies([]);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground font-sans">
      <Header 
        onOpenSettings={() => setIsSettingsOpen(true)} 
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Navigation / Mode Switcher */}
        <div className="flex justify-between items-center pb-4 border-b border-card-border">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('terminal')}
              className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider font-mono border-b-2 cursor-pointer transition-colors ${
                activeTab === 'terminal' 
                  ? 'border-foreground text-foreground' 
                  : 'border-transparent text-foreground/45 hover:text-foreground/75'
              }`}
            >
              Research Terminal
            </button>
            <button
              onClick={() => setActiveTab('compare')}
              className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider font-mono border-b-2 cursor-pointer transition-colors flex items-center gap-1.5 ${
                activeTab === 'compare' 
                  ? 'border-foreground text-foreground' 
                  : 'border-transparent text-foreground/45 hover:text-foreground/75'
              }`}
            >
              <span>Comparison Matrix</span>
              {comparedCompanies.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-foreground text-background">
                  {comparedCompanies.length}
                </span>
              )}
            </button>
          </div>
          
          <div className="text-[10px] font-mono text-foreground/40 hidden sm:block uppercase">
            Aura Investment Agent // Active
          </div>
        </div>

        {/* TERMINAL VIEW */}
        {activeTab === 'terminal' && (
          <div className="space-y-8">
            
            {/* Search Section */}
            <div className="text-center py-6 space-y-3">
              <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                AURA INVESTMENT RESEARCH
              </h2>
              <p className="max-w-xl mx-auto text-xs text-foreground/60 leading-relaxed uppercase tracking-wider font-mono">
                An autonomous committee of specialized AI agents evaluating fundamentals, news sentiments, and valuation metrics in real-time.
              </p>

              <p className="text-[10px] text-foreground/40 font-mono uppercase tracking-wider">
                * SYSTEM PREFERS GEMINI_API_KEY FROM SERVER ENV FILE OR CLIENT SETTINGS
              </p>
            </div>

            <SearchForm onSearch={runResearch} isLoading={isLoading} />

            {/* Error Message */}
            {errorMsg && (
              <div className="max-w-2xl mx-auto p-4 border border-rose-200 bg-rose-50/45 text-rose-900 text-xs flex items-start gap-2.5">
                <AlertCircle className="h-5 w-5 text-rose-700 shrink-0" />
                <div>
                  <h4 className="font-bold uppercase tracking-wider text-[10px]">Analysis Error</h4>
                  <p className="mt-0.5 leading-relaxed">{errorMsg}</p>
                </div>
              </div>
            )}

            {/* Stepper / Agent Pipeline stream */}
            {isLoading && (
              <div className="py-6 border-t border-card-border">
                <AgentSteps logs={logs} activeAgent={activeAgent} />
              </div>
            )}

            {/* Main Result Dashboard */}
            {activeResult && !isLoading && (
              <div className="pt-6 border-t border-card-border">
                <DashboardView 
                  analysis={activeResult.analysis} 
                  metrics={activeResult.metrics} 
                  news={activeResult.news}
                  onCompare={handleAddToCompare}
                  compareList={comparedCompanies.map(c => c.metrics.ticker)}
                />
              </div>
            )}

            {/* Welcome / Idle state */}
            {!activeResult && !isLoading && !errorMsg && (
              <div className="py-16 text-center text-foreground/35 space-y-2">
                <PlayCircle className="h-10 w-10 mx-auto stroke-1" />
                <h4 className="font-mono text-xs uppercase tracking-wider">Ready for Search</h4>
                <p className="text-[11px] max-w-xs mx-auto leading-relaxed">
                  Enter a ticker or company name above to invoke the research pipeline.
                </p>
              </div>
            )}

          </div>
        )}

        {/* COMPARISON VIEW */}
        {activeTab === 'compare' && (
          <div className="space-y-6">
            <CompareView 
              companies={comparedCompanies} 
              onRemove={handleRemoveCompare} 
              onClear={handleClearCompare} 
            />
          </div>
        )}

      </main>

      {/* Settings Modal Drawer */}
      <SettingsPanel 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        onSaved={handleSavedSettings} 
      />

      <footer className="border-t border-card-border bg-card-bg py-6 text-center text-[10px] font-mono text-foreground/40 mt-12">
        AURA INVESTMENT LABS &bull; POWERED BY GEMINI PRO & YAHOO FINANCE &bull; &copy; {new Date().getFullYear()}
      </footer>
    </div>
  );
}
