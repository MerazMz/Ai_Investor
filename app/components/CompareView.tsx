'use client';

import React from 'react';
import { Trash2, TrendingUp, TrendingDown, Layers, HelpCircle } from 'lucide-react';
import { AnalysisReport } from '../lib/agents';
import { FinancialMetrics } from '../lib/finance';

interface CompareViewProps {
  companies: {
    analysis: AnalysisReport;
    metrics: FinancialMetrics;
  }[];
  onRemove: (ticker: string) => void;
  onClear: () => void;
}

export default function CompareView({ companies, onRemove, onClear }: CompareViewProps) {
  if (companies.length === 0) {
    return (
      <div className="w-full max-w-4xl mx-auto border border-card-border bg-card-bg p-8 text-center space-y-3">
        <Layers className="h-8 w-8 text-accent-brand mx-auto opacity-60" />
        <h3 className="font-mono text-xs font-semibold uppercase text-foreground/80">Comparison Console</h3>
        <p className="text-xs text-foreground/50 max-w-sm mx-auto leading-relaxed">
          No stocks added for comparison. Search for a company and click "Add to Compare" to see side-by-side fundamentals.
        </p>
      </div>
    );
  }

  // Format helper
  const formatCurrency = (val: number | null) => {
    if (val === null) return 'N/A';
    if (val >= 1e12) return `₹${(val / 1e12).toFixed(2)}T`;
    if (val >= 1e9) return `₹${(val / 1e9).toFixed(2)}B`;
    if (val >= 1e6) return `₹${(val / 1e6).toFixed(2)}M`;
    return `₹${val.toLocaleString()}`;
  };

  return (
    <div className="w-full max-w-7xl mx-auto border border-card-border bg-card-bg p-6 space-y-6 animate-in fade-in duration-300">
      <div className="flex justify-between items-center pb-4 border-b border-card-border">
        <div>
          <h2 className="font-mono text-sm font-semibold tracking-wider text-foreground">
            SIDE-BY-SIDE INVESTMENT MATRIX
          </h2>
          <p className="text-[10px] text-foreground/45 uppercase tracking-wide mt-1">
            Comparing {companies.length} active asset(s)
          </p>
        </div>
        <button
          onClick={onClear}
          className="text-xs font-semibold text-red-700 hover:text-red-800 transition-colors uppercase font-mono tracking-wider cursor-pointer"
        >
          Clear Matrix
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-card-border bg-background">
              <th className="p-3 font-mono font-bold text-foreground/50 uppercase">Metric</th>
              {companies.map((c) => (
                <th key={c.metrics.ticker} className="p-3 font-mono font-bold text-foreground text-center relative group min-w-[200px] border-l border-card-border">
                  <div className="flex flex-col items-center gap-1.5">
                    <span className="text-sm font-bold text-foreground uppercase">{c.metrics.name}</span>
                    <span className="px-1.5 py-0.5 border border-card-border bg-card-bg text-[10px] font-semibold text-foreground/60">{c.metrics.ticker}</span>
                    <button
                      onClick={() => onRemove(c.metrics.ticker)}
                      className="text-red-700 hover:text-red-800 p-1 hover:bg-red-50 rounded-sm mt-1 transition-colors"
                      title={`Remove ${c.metrics.ticker}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-card-border">
            {/* Live Share Price */}
            <tr>
              <td className="p-3 font-mono text-foreground/60">Share Price</td>
              {companies.map((c) => (
                <td key={c.metrics.ticker} className="p-3 text-center font-semibold text-sm border-l border-card-border">
                  ₹{c.metrics.price.toFixed(2)}
                  <span className={`block text-[10px] font-medium ${c.metrics.change >= 0 ? 'text-emerald-700' : 'text-rose-700'} mt-0.5`}>
                    {c.metrics.change >= 0 ? '+' : ''}{c.metrics.change.toFixed(2)} ({c.metrics.changePercent.toFixed(2)}%)
                  </span>
                </td>
              ))}
            </tr>

            {/* Committee Recommendation */}
            <tr>
              <td className="p-3 font-mono text-foreground/60">AI Recommendation</td>
              {companies.map((c) => {
                const isInvest = c.analysis.decision === 'INVEST';
                return (
                  <td key={c.metrics.ticker} className="p-3 text-center border-l border-card-border">
                    <span className={`inline-block px-3 py-1 font-bold rounded-sm tracking-wide ${
                      isInvest 
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}>
                      {c.analysis.decision}
                    </span>
                    <span className="block text-[10px] text-foreground/50 mt-1 uppercase font-mono">
                      Conf: {c.analysis.confidence}
                    </span>
                  </td>
                );
              })}
            </tr>

            {/* Quantitative Score */}
            <tr>
              <td className="p-3 font-mono text-foreground/60">Final Quant Score</td>
              {companies.map((c) => (
                <td key={c.metrics.ticker} className="p-3 text-center font-bold text-base border-l border-card-border font-mono">
                  {c.analysis.finalScore} <span className="text-[10px] text-foreground/40 font-normal">/ 100</span>
                </td>
              ))}
            </tr>

            {/* Financial Health Index */}
            <tr>
              <td className="p-3 font-mono text-foreground/60">Financial Health Score</td>
              {companies.map((c) => (
                <td key={c.metrics.ticker} className="p-3 text-center border-l border-card-border font-mono">
                  {c.analysis.scores.financial}%
                </td>
              ))}
            </tr>

            {/* Valuation Score */}
            <tr>
              <td className="p-3 font-mono text-foreground/60">Valuation Score</td>
              {companies.map((c) => (
                <td key={c.metrics.ticker} className="p-3 text-center border-l border-card-border font-mono">
                  {c.analysis.scores.valuation}%
                </td>
              ))}
            </tr>

            {/* Sentiment Index */}
            <tr>
              <td className="p-3 font-mono text-foreground/60">News Sentiment Index</td>
              {companies.map((c) => (
                <td key={c.metrics.ticker} className="p-3 text-center border-l border-card-border font-mono">
                  {c.analysis.scores.sentiment}%
                </td>
              ))}
            </tr>

            {/* Risk Safety Score */}
            <tr>
              <td className="p-3 font-mono text-foreground/60">Risk Safety Index</td>
              {companies.map((c) => (
                <td key={c.metrics.ticker} className="p-3 text-center border-l border-card-border font-mono">
                  {c.analysis.scores.risk}%
                </td>
              ))}
            </tr>

            {/* Market Capitalization */}
            <tr>
              <td className="p-3 font-mono text-foreground/60">Market Cap</td>
              {companies.map((c) => (
                <td key={c.metrics.ticker} className="p-3 text-center font-medium border-l border-card-border">
                  {formatCurrency(c.metrics.marketCap)}
                </td>
              ))}
            </tr>

            {/* P/E Ratio */}
            <tr>
              <td className="p-3 font-mono text-foreground/60">Trailing P/E Ratio</td>
              {companies.map((c) => (
                <td key={c.metrics.ticker} className="p-3 text-center font-medium border-l border-card-border font-mono">
                  {c.metrics.peRatio ? `${c.metrics.peRatio.toFixed(1)}x` : 'N/A'}
                </td>
              ))}
            </tr>

            {/* Revenue Growth */}
            <tr>
              <td className="p-3 font-mono text-foreground/60">Revenue Growth (YoY)</td>
              {companies.map((c) => (
                <td key={c.metrics.ticker} className="p-3 text-center font-medium border-l border-card-border font-mono">
                  {c.metrics.revenueGrowth ? `${(c.metrics.revenueGrowth * 100).toFixed(1)}%` : 'N/A'}
                </td>
              ))}
            </tr>

            {/* Debt to Equity */}
            <tr>
              <td className="p-3 font-mono text-foreground/60">Debt-to-Equity</td>
              {companies.map((c) => (
                <td key={c.metrics.ticker} className="p-3 text-center font-medium border-l border-card-border font-mono">
                  {c.metrics.debtToEquity !== null ? `${c.metrics.debtToEquity.toFixed(1)}%` : 'N/A'}
                </td>
              ))}
            </tr>

            {/* Current Ratio */}
            <tr>
              <td className="p-3 font-mono text-foreground/60">Current Ratio</td>
              {companies.map((c) => (
                <td key={c.metrics.ticker} className="p-3 text-center font-medium border-l border-card-border font-mono">
                  {c.metrics.currentRatio !== null ? `${c.metrics.currentRatio.toFixed(2)}` : 'N/A'}
                </td>
              ))}
            </tr>

            {/* Operating Margin */}
            <tr>
              <td className="p-3 font-mono text-foreground/60">Operating Margin</td>
              {companies.map((c) => (
                <td key={c.metrics.ticker} className="p-3 text-center font-medium border-l border-card-border font-mono">
                  {c.metrics.operatingMargin ? `${(c.metrics.operatingMargin * 100).toFixed(1)}%` : 'N/A'}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
