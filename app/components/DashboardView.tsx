'use client';

import React, { useState, useEffect } from 'react';
import { 
  Download, 
  Layers, 
  TrendingUp, 
  Activity, 
  FileText, 
  Percent, 
  AlertTriangle, 
  Newspaper, 
  ExternalLink,
  ChevronRight,
  TrendingDown
} from 'lucide-react';
import { AnalysisReport } from '../lib/agents';
import { FinancialMetrics, NewsArticle } from '../lib/finance';
import { generatePDFReport } from '../lib/pdf-generator';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  Legend
} from 'recharts';

interface DashboardViewProps {
  analysis: AnalysisReport;
  metrics: FinancialMetrics;
  news: NewsArticle[];
  onCompare: (ticker: string) => void;
  compareList: string[];
}

export default function DashboardView({ 
  analysis, 
  metrics, 
  news,
  onCompare,
  compareList
}: DashboardViewProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'financials' | 'sentiment' | 'risks' | 'transcripts'>('overview');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isInvest = analysis.decision === 'INVEST';
  const scoreColors = {
    financial: 'bg-emerald-600',
    valuation: 'bg-indigo-600',
    sentiment: 'bg-amber-600',
    risk: 'bg-rose-600',
  };

  // Helper formatting values
  const formatLargeNum = (num: number | null) => {
    if (num === null) return 'N/A';
    const symbol = metrics.currency === 'INR' ? '₹' : '$';
    if (num >= 1e12) return `${symbol}${(num / 1e12).toFixed(2)}T`;
    if (num >= 1e9) return `${symbol}${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `${symbol}${(num / 1e6).toFixed(2)}M`;
    return `${symbol}${num.toLocaleString()}`;
  };

  const downloadPDF = () => {
    generatePDFReport(analysis, metrics);
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 animate-in fade-in duration-300">
      
      {/* Overview Block */}
      <div className="border border-card-border bg-card-bg p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-foreground uppercase">
              {metrics.name}
            </h1>
            <span className="font-mono text-xs px-2 py-0.5 border border-card-border bg-background rounded-xs font-semibold text-foreground/60">
              {metrics.ticker}
            </span>
          </div>
          <p className="text-xs text-foreground/50 mt-1 uppercase tracking-wider font-mono">
            {metrics.sector} &bull; {metrics.industry}
          </p>
        </div>

        {/* Action Row */}
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => onCompare(metrics.ticker)}
            disabled={compareList.includes(metrics.ticker)}
            className="flex items-center gap-2 px-4 py-2 border border-card-border bg-background hover:bg-accent-brand-light/30 disabled:opacity-50 disabled:bg-card-bg text-foreground text-xs font-semibold tracking-wide uppercase transition-colors cursor-pointer"
          >
            <Layers className="h-3.5 w-3.5 text-accent-brand" />
            <span>{compareList.includes(metrics.ticker) ? 'Added to Compare' : 'Add to Compare'}</span>
          </button>

          <button
            onClick={downloadPDF}
            className="flex items-center gap-2 px-4 py-2 bg-foreground text-background hover:bg-foreground/90 text-xs font-semibold tracking-wide uppercase transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download PDF Memo</span>
          </button>
        </div>
      </div>

      {/* Main Stats Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Consensus Card */}
        <div className={`border p-6 flex flex-col justify-between ${
          isInvest 
            ? 'bg-emerald-50/40 border-emerald-200/60' 
            : 'bg-amber-50/20 border-amber-200/50'
        }`}>
          <div>
            <span className="font-mono text-[10px] tracking-widest text-foreground/45 uppercase block mb-1">
              Investment Committee Consensus
            </span>
            <div className="flex items-baseline gap-2.5">
              <h2 className={`text-4xl font-extrabold tracking-tight ${isInvest ? 'text-emerald-800' : 'text-amber-800'}`}>
                {analysis.decision}
              </h2>
              <span className="text-xs font-medium text-foreground/60">
                Confidence: <strong className="text-foreground uppercase">{analysis.confidence}</strong>
              </span>
            </div>
            <p className="text-xs text-foreground/75 leading-relaxed mt-4">
              {analysis.decisionThesis.split('\n')[0].replace(/^[#\*\-\s]+/, '')}
            </p>
          </div>

          <div className="pt-6 border-t border-card-border/60 mt-6 flex items-center justify-between text-xs font-mono text-foreground/50">
            <span>Analyzed At</span>
            <span>{analysis.analyzedAt}</span>
          </div>
        </div>

        {/* Quantitative Index (Score) */}
        <div className="border border-card-border bg-card-bg p-6 flex flex-col justify-between">
          <div>
            <span className="font-mono text-[10px] tracking-widest text-foreground/45 uppercase block mb-1">
              Deterministic Rating
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-5xl font-black tracking-tighter text-foreground">{analysis.finalScore}</span>
              <span className="text-xl text-foreground/40">/100</span>
            </div>

            {/* Micro Score meters */}
            <div className="mt-6 space-y-3.5">
              <div>
                <div className="flex justify-between text-[11px] font-medium pb-1">
                  <span className="text-foreground/75">Financial Health</span>
                  <span className="font-mono">{analysis.scores.financial}%</span>
                </div>
                <div className="h-1.5 bg-accent-brand-light w-full rounded-full overflow-hidden">
                  <div className="h-full bg-foreground" style={{ width: `${analysis.scores.financial}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[11px] font-medium pb-1">
                  <span className="text-foreground/75">Valuation Index</span>
                  <span className="font-mono">{analysis.scores.valuation}%</span>
                </div>
                <div className="h-1.5 bg-accent-brand-light w-full rounded-full overflow-hidden">
                  <div className="h-full bg-foreground" style={{ width: `${analysis.scores.valuation}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[11px] font-medium pb-1">
                  <span className="text-foreground/75">News Sentiment</span>
                  <span className="font-mono">{analysis.scores.sentiment}%</span>
                </div>
                <div className="h-1.5 bg-accent-brand-light w-full rounded-full overflow-hidden">
                  <div className="h-full bg-foreground" style={{ width: `${analysis.scores.sentiment}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[11px] font-medium pb-1">
                  <span className="text-foreground/75">Risk Safety Index</span>
                  <span className="font-mono">{analysis.scores.risk}%</span>
                </div>
                <div className="h-1.5 bg-accent-brand-light w-full rounded-full overflow-hidden">
                  <div className="h-full bg-foreground" style={{ width: `${analysis.scores.risk}%` }} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Live Market Price Card */}
        <div className="border border-card-border bg-card-bg p-6 flex flex-col justify-between">
          <div>
            <span className="font-mono text-[10px] tracking-widest text-foreground/45 uppercase block mb-1">
              Market Price Data
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold tracking-tight text-foreground">
                {metrics.currency === 'INR' ? '₹' : '$'}{metrics.price.toFixed(2)}
              </span>
              <span className={`inline-flex items-center gap-1 text-xs font-semibold ${metrics.change >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                {metrics.change >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                {metrics.change >= 0 ? '+' : ''}{metrics.change.toFixed(2)} ({metrics.changePercent.toFixed(2)}%)
              </span>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 gap-y-4 gap-x-2.5 mt-6 pt-6 border-t border-card-border/60">
              <div>
                <span className="block text-[10px] font-mono text-foreground/40 uppercase">Market Cap</span>
                <span className="text-xs font-semibold">{formatLargeNum(metrics.marketCap)}</span>
              </div>
              <div>
                <span className="block text-[10px] font-mono text-foreground/40 uppercase">Trailing P/E</span>
                <span className="text-xs font-semibold">{metrics.peRatio ? `${metrics.peRatio.toFixed(1)}x` : 'N/A'}</span>
              </div>
              <div>
                <span className="block text-[10px] font-mono text-foreground/40 uppercase">PEG Ratio / Beta</span>
                <span className="text-xs font-semibold">{metrics.beta ? metrics.beta.toFixed(2) : 'N/A'}</span>
              </div>
              <div>
                <span className="block text-[10px] font-mono text-foreground/40 uppercase">Operating Margin</span>
                <span className="text-xs font-semibold">{metrics.operatingMargin ? `${(metrics.operatingMargin * 100).toFixed(1)}%` : 'N/A'}</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Tabs Menu */}
      <div className="border-b border-card-border flex gap-1 overflow-x-auto select-none no-scrollbar">
        {[
          { id: 'overview', label: 'Committee Thesis', icon: FileText },
          { id: 'financials', label: 'Financial Health', icon: Percent },
          { id: 'sentiment', label: 'Market Sentiment', icon: Newspaper },
          { id: 'risks', label: 'Risk Register', icon: AlertTriangle },
          { id: 'transcripts', label: 'Agent Transcripts', icon: Activity },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-5 py-3.5 border-b-2 text-xs font-semibold tracking-wider uppercase transition-colors whitespace-nowrap cursor-pointer ${
                isActive 
                  ? 'border-foreground text-foreground bg-accent-brand-light/20' 
                  : 'border-transparent text-foreground/60 hover:text-foreground hover:border-card-border'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content Panels */}
      <div className="min-h-96">
        
        {/* OVERVIEW PANEL */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Thesis Statement */}
            <div className="lg:col-span-2 space-y-6">
              <div className="border border-card-border bg-card-bg p-6 md:p-8 space-y-4">
                <h3 className="font-mono text-xs font-bold tracking-widest text-accent-brand uppercase">
                  INVESTMENT MEMORANDUM // DECISION THESIS
                </h3>
                <div className="prose prose-sm prose-stone max-w-none text-foreground/80 leading-relaxed text-sm whitespace-pre-wrap">
                  {analysis.decisionThesis}
                </div>
              </div>

              {/* Price Chart */}
              <div className="border border-card-border bg-card-bg p-6 space-y-4">
                <h3 className="font-mono text-xs font-bold tracking-widest text-accent-brand uppercase">
                  HISTORICAL SHARE PRICE TREND (1 YEAR)
                </h3>
                <div className="h-64 w-full">
                  {mounted && metrics.historicalPrices.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={metrics.historicalPrices} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E8E3DA" />
                        <XAxis dataKey="date" stroke="#8C7853" fontSize={10} tickLine={false} />
                        <YAxis stroke="#8C7853" fontSize={10} tickLine={false} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#FCFBF9', borderColor: '#E8E3DA', fontFamily: 'monospace', fontSize: 11 }}
                          labelStyle={{ fontWeight: 'bold' }}
                        />
                        <Line type="monotone" dataKey="close" stroke="#1A1A1A" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-xs text-foreground/40 font-mono">
                      No historical price charting data available.
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Profile Summary sidebar */}
            <div className="space-y-6">
              <div className="border border-card-border bg-card-bg p-6 space-y-5">
                <h3 className="font-mono text-xs font-bold tracking-widest text-accent-brand uppercase pb-3 border-b border-card-border">
                  COMPANY PROFILE
                </h3>
                <p className="text-xs text-foreground/75 leading-relaxed">
                  {metrics.description.substring(0, 280)}...
                </p>
                <div className="space-y-3 pt-3 border-t border-card-border text-xs">
                  <div className="flex justify-between">
                    <span className="text-foreground/45 font-mono">Sector</span>
                    <span className="font-medium text-foreground">{metrics.sector}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-foreground/45 font-mono">Industry</span>
                    <span className="font-medium text-foreground text-right max-w-[180px] truncate">{metrics.industry}</span>
                  </div>
                  {metrics.website && (
                    <div className="flex justify-between">
                      <span className="text-foreground/45 font-mono">Website</span>
                      <a href={metrics.website} target="_blank" rel="noreferrer" className="font-medium text-accent-brand hover:underline flex items-center gap-1">
                        <span>Link</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-foreground/45 font-mono">Employees</span>
                    <span className="font-medium text-foreground">{metrics.employees ? metrics.employees.toLocaleString() : 'N/A'}</span>
                  </div>
                </div>
              </div>

              {/* Committee Logs */}
              <div className="border border-card-border bg-card-bg p-6 space-y-4">
                <h3 className="font-mono text-xs font-bold tracking-widest text-accent-brand uppercase pb-3 border-b border-card-border">
                  RESEARCH STREAM
                </h3>
                <div className="space-y-3 max-h-72 overflow-y-auto">
                  {analysis.logs.map((log, idx) => (
                    <div key={idx} className="flex gap-2.5 text-[11px] leading-relaxed">
                      <ChevronRight className="h-3.5 w-3.5 text-accent-brand mt-0.5 shrink-0" />
                      <div>
                        <span className="font-mono font-bold text-foreground/75">[{log.agentName}]</span>
                        <span className="text-foreground/60 ml-1.5">{log.message}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        )}

        {/* FINANCIALS PANEL */}
        {activeTab === 'financials' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Fundamental Details Table */}
            <div className="lg:col-span-2 border border-card-border bg-card-bg p-6 space-y-6">
              <h3 className="font-mono text-xs font-bold tracking-widest text-accent-brand uppercase pb-3 border-b border-card-border">
                FUNDAMENTAL INCOME STATEMENT & RATIO SUMMARY
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                <div className="space-y-3.5 text-xs">
                  <div className="flex justify-between py-2 border-b border-card-border/40">
                    <span className="text-foreground/50 font-mono">Total Revenue</span>
                    <span className="font-semibold">{formatLargeNum(metrics.revenue)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-card-border/40">
                    <span className="text-foreground/50 font-mono">Net Income</span>
                    <span className="font-semibold">{formatLargeNum(metrics.netIncome)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-card-border/40">
                    <span className="text-foreground/50 font-mono">Free Cash Flow</span>
                    <span className="font-semibold">{formatLargeNum(metrics.freeCashFlow)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-card-border/40">
                    <span className="text-foreground/50 font-mono">YoY Revenue Growth</span>
                    <span className="font-semibold">{metrics.revenueGrowth ? `${(metrics.revenueGrowth * 100).toFixed(2)}%` : 'N/A'}</span>
                  </div>
                </div>

                <div className="space-y-3.5 text-xs">
                  <div className="flex justify-between py-2 border-b border-card-border/40">
                    <span className="text-foreground/50 font-mono">Debt-to-Equity Ratio</span>
                    <span className="font-semibold">{metrics.debtToEquity !== null ? `${metrics.debtToEquity.toFixed(2)}%` : 'N/A'}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-card-border/40">
                    <span className="text-foreground/50 font-mono">Current Liquidity Ratio</span>
                    <span className="font-semibold">{metrics.currentRatio !== null ? `${metrics.currentRatio.toFixed(2)}` : 'N/A'}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-card-border/40">
                    <span className="text-foreground/50 font-mono">Return on Equity (ROE)</span>
                    <span className="font-semibold">{metrics.returnOnEquity ? `${(metrics.returnOnEquity * 100).toFixed(2)}%` : 'N/A'}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-card-border/40">
                    <span className="text-foreground/50 font-mono">Operating Profit Margin</span>
                    <span className="font-semibold">{metrics.operatingMargin ? `${(metrics.operatingMargin * 100).toFixed(2)}%` : 'N/A'}</span>
                  </div>
                </div>
              </div>

              {/* Financial Performance Narrative */}
              <div className="pt-6 border-t border-card-border/60 space-y-3">
                <h4 className="font-mono text-xs font-bold text-foreground/80">FINANCIAL AGENT ANALYSIS REPORT:</h4>
                <p className="text-xs text-foreground/75 leading-relaxed whitespace-pre-wrap bg-background p-4 border border-card-border rounded-xs">
                  {analysis.financialAnalysis}
                </p>
              </div>
            </div>

            {/* Income statement trend chart */}
            <div className="border border-card-border bg-card-bg p-6 space-y-4">
              <h3 className="font-mono text-xs font-bold tracking-widest text-accent-brand uppercase pb-3 border-b border-card-border">
                ANNUAL REVENUE & INCOME HISTORIC TREND
              </h3>
              <div className="h-72 w-full">
                {mounted && metrics.financialHistory.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={metrics.financialHistory} margin={{ top: 20, right: 10, left: -10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E8E3DA" />
                      <XAxis dataKey="year" stroke="#8C7853" fontSize={10} tickLine={false} />
                      <YAxis stroke="#8C7853" fontSize={10} tickLine={false} tickFormatter={(v) => `${metrics.currency === 'INR' ? '₹' : '$'}${(v / 1e9).toFixed(0)}B`} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#FCFBF9', borderColor: '#E8E3DA', fontFamily: 'monospace', fontSize: 11 }}
                        formatter={(value: any) => formatLargeNum(value)}
                      />
                      <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: 10, fontFamily: 'monospace' }} />
                      <Bar dataKey="revenue" name="Total Revenue" fill="#1A1A1A" />
                      <Bar dataKey="netIncome" name="Net Income" fill="#8C7853" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-xs text-foreground/40 font-mono">
                    No historical financials charting data available.
                  </div>
                )}
              </div>
            </div>

          </div>
        )}

        {/* NEWS SENTIMENT PANEL */}
        {activeTab === 'sentiment' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Sentiment synthesis and gauge */}
            <div className="border border-card-border bg-card-bg p-6 space-y-5">
              <h3 className="font-mono text-xs font-bold tracking-widest text-accent-brand uppercase pb-3 border-b border-card-border">
                SENTIMENT SYNTHESIS
              </h3>
              <div className="flex flex-col items-center py-4 space-y-2 border border-card-border rounded-xs bg-background">
                <span className="text-[10px] font-mono text-foreground/45 uppercase tracking-wider">Overall Sentiment Index</span>
                <span className="text-4xl font-black text-foreground font-mono">{analysis.scores.sentiment}%</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-sm font-semibold tracking-wider uppercase font-mono ${
                  analysis.scores.sentiment >= 65 
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
                    : analysis.scores.sentiment <= 35 
                      ? 'bg-rose-50 text-rose-800 border border-rose-200' 
                      : 'bg-neutral-50 text-neutral-800 border border-card-border'
                }`}>
                  {analysis.scores.sentiment >= 65 ? 'Bullish Sentiment' : analysis.scores.sentiment <= 35 ? 'Bearish Sentiment' : 'Neutral Sentiment'}
                </span>
              </div>
              <p className="text-xs text-foreground/75 leading-relaxed whitespace-pre-wrap bg-background p-4 border border-card-border rounded-xs">
                {analysis.sentimentSummary}
              </p>
            </div>

            {/* Headlines feed list */}
            <div className="lg:col-span-2 border border-card-border bg-card-bg p-6 space-y-4">
              <h3 className="font-mono text-xs font-bold tracking-widest text-accent-brand uppercase pb-3 border-b border-card-border">
                YAHOO FINANCE NEWS RECENT HEADLINES
              </h3>

              {/* News list */}
              <div className="divide-y divide-card-border max-h-[420px] overflow-y-auto pr-2 custom-scrollbar">
                {news.length === 0 ? (
                  <div className="text-center py-12 text-xs text-foreground/40 font-mono">
                    No relevant news headlines found for this ticker.
                  </div>
                ) : (
                  news.map((item, idx) => (
                    <div key={idx} className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <a 
                          href={item.link} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="text-xs font-semibold text-foreground hover:text-accent-brand leading-snug flex items-center gap-1 inline-flex"
                        >
                          <span>{item.title}</span>
                          <ExternalLink className="h-3 w-3 shrink-0 opacity-40 hover:opacity-100" />
                        </a>
                        <div className="flex items-center gap-2 text-[10px] text-foreground/45 font-mono">
                          <span>{item.publisher}</span>
                          <span>&bull;</span>
                          <span>{new Date(item.providerPublishTime * 1000).toLocaleDateString(undefined, { dateStyle: 'medium' })}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        )}

        {/* RISKS PANEL */}
        {activeTab === 'risks' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Risk indicators list */}
            <div className="border border-card-border bg-card-bg p-6 space-y-5">
              <h3 className="font-mono text-xs font-bold tracking-widest text-accent-brand uppercase pb-3 border-b border-card-border">
                RISK ASSESSMENT INDEX
              </h3>
              <div className="flex flex-col items-center py-4 space-y-2 border border-card-border rounded-xs bg-background">
                <span className="text-[10px] font-mono text-foreground/45 uppercase tracking-wider">Risk Safety Score</span>
                <span className="text-4xl font-black text-foreground font-mono">{analysis.scores.risk}%</span>
                <span className="text-[10px] text-foreground/45 uppercase font-mono">Higher is safer</span>
              </div>

              {/* Ratios checkpoints */}
              <div className="space-y-3 text-xs pt-2">
                <div className="flex items-center justify-between p-2.5 border border-card-border rounded-sm">
                  <span className="text-foreground/75 font-mono">Debt Leverage Risk</span>
                  <span className={`font-semibold ${metrics.debtToEquity && metrics.debtToEquity > 150 ? 'text-amber-800' : 'text-emerald-800'}`}>
                    {metrics.debtToEquity && metrics.debtToEquity > 150 ? 'HIGH EXPOSURE' : 'MODERATE / LOW'}
                  </span>
                </div>
                <div className="flex items-center justify-between p-2.5 border border-card-border rounded-sm">
                  <span className="text-foreground/75 font-mono">Price Volatility Risk (Beta)</span>
                  <span className={`font-semibold ${metrics.beta && metrics.beta > 1.4 ? 'text-amber-800' : 'text-emerald-800'}`}>
                    {metrics.beta && metrics.beta > 1.4 ? 'HIGH VOLATILITY' : 'STABLE / MARKET LEVEL'}
                  </span>
                </div>
                <div className="flex items-center justify-between p-2.5 border border-card-border rounded-sm">
                  <span className="text-foreground/75 font-mono">Liquidity Coverage Risk</span>
                  <span className={`font-semibold ${metrics.currentRatio && metrics.currentRatio < 1.0 ? 'text-rose-800' : 'text-emerald-800'}`}>
                    {metrics.currentRatio && metrics.currentRatio < 1.0 ? 'CRITICAL RISK' : 'HEALTHY LIQUIDITY'}
                  </span>
                </div>
              </div>
            </div>

            {/* Risk description notes */}
            <div className="lg:col-span-2 border border-card-border bg-card-bg p-6 space-y-4">
              <h3 className="font-mono text-xs font-bold tracking-widest text-accent-brand uppercase pb-3 border-b border-card-border">
                RISK FACTOR NARRATIVE ANALYSIS
              </h3>
              <p className="text-xs text-foreground/75 leading-relaxed whitespace-pre-wrap bg-background p-4 border border-card-border rounded-xs">
                {analysis.riskSummary}
              </p>
            </div>

          </div>
        )}

        {/* TRANSCRIPTS PANEL */}
        {activeTab === 'transcripts' && (
          <div className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Research Agent */}
              <div className="border border-card-border bg-card-bg p-6 space-y-3">
                <h4 className="font-mono text-xs font-bold text-accent-brand uppercase pb-2 border-b border-card-border">
                  1. RESEARCH AGENT MEMO
                </h4>
                <div className="text-xs text-foreground/75 leading-relaxed whitespace-pre-wrap h-48 overflow-y-auto pr-1">
                  {analysis.researchSummary}
                </div>
              </div>

              {/* Financial Agent */}
              <div className="border border-card-border bg-card-bg p-6 space-y-3">
                <h4 className="font-mono text-xs font-bold text-accent-brand uppercase pb-2 border-b border-card-border">
                  2. FINANCIAL AGENT MEMO
                </h4>
                <div className="text-xs text-foreground/75 leading-relaxed whitespace-pre-wrap h-48 overflow-y-auto pr-1">
                  {analysis.financialAnalysis}
                </div>
              </div>

              {/* News Sentiment Agent */}
              <div className="border border-card-border bg-card-bg p-6 space-y-3">
                <h4 className="font-mono text-xs font-bold text-accent-brand uppercase pb-2 border-b border-card-border">
                  3. NEWS SENTIMENT AGENT MEMO
                </h4>
                <div className="text-xs text-foreground/75 leading-relaxed whitespace-pre-wrap h-48 overflow-y-auto pr-1">
                  {analysis.sentimentSummary}
                </div>
              </div>

              {/* Risk Agent */}
              <div className="border border-card-border bg-card-bg p-6 space-y-3">
                <h4 className="font-mono text-xs font-bold text-accent-brand uppercase pb-2 border-b border-card-border">
                  4. RISK AGENT MEMO
                </h4>
                <div className="text-xs text-foreground/75 leading-relaxed whitespace-pre-wrap h-48 overflow-y-auto pr-1">
                  {analysis.riskSummary}
                </div>
              </div>

            </div>

            {/* Decision Agent Consensus */}
            <div className="border border-card-border bg-card-bg p-6 space-y-3">
              <h4 className="font-mono text-xs font-bold text-accent-brand uppercase pb-2 border-b border-card-border">
                5. DECISION COMMITTEE SYNTHESIS REPORT
              </h4>
              <div className="text-xs text-foreground/75 leading-relaxed whitespace-pre-wrap">
                {analysis.decisionThesis}
              </div>
            </div>

          </div>
        )}

      </div>
      
    </div>
  );
}
