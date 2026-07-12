'use client';

import React, { useState } from 'react';
import { Search, Loader2 } from 'lucide-react';

interface SearchFormProps {
  onSearch: (query: string) => void;
  isLoading: boolean;
}

export default function SearchForm({ onSearch, isLoading }: SearchFormProps) {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim() && !isLoading) {
      onSearch(query.trim());
    }
  };

  const quickTickers = [
    { ticker: 'AAPL', name: 'Apple' },
    { ticker: 'MSFT', name: 'Microsoft' },
    { ticker: 'NVDA', name: 'Nvidia' },
    { ticker: 'TSLA', name: 'Tesla' },
    { ticker: 'AMZN', name: 'Amazon' },
  ];

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4">
      <form onSubmit={handleSubmit} className="relative">
        <div className="flex overflow-hidden border border-card-border shadow-xs bg-card-bg group focus-within:border-accent-brand transition-colors">
          <div className="flex items-center pl-4 text-foreground/40 group-focus-within:text-accent-brand transition-colors">
            <Search className="h-5 w-5" />
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by company name or stock ticker (e.g. Apple or TSLA)..."
            disabled={isLoading}
            className="w-full bg-transparent px-4 py-4 text-sm md:text-base focus:outline-none text-foreground placeholder:text-foreground/45"
          />
          <button
            type="submit"
            disabled={isLoading || !query.trim()}
            className="bg-foreground text-background hover:bg-foreground/90 disabled:bg-foreground/30 px-6 font-mono text-xs font-semibold tracking-wider uppercase transition-colors flex items-center gap-2 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Running Pipeline</span>
              </>
            ) : (
              <span>Research</span>
            )}
          </button>
        </div>
      </form>

      {/* Quick links */}
      <div className="flex flex-wrap items-center gap-2.5 justify-center text-xs">
        <span className="text-foreground/50 font-mono">POPULAR:</span>
        {quickTickers.map((item) => (
          <button
            key={item.ticker}
            type="button"
            disabled={isLoading}
            onClick={() => {
              setQuery(item.ticker);
              onSearch(item.ticker);
            }}
            className="px-2.5 py-1 border border-card-border bg-card-bg/60 hover:bg-accent-brand-light/40 text-foreground text-xs transition-colors cursor-pointer"
          >
            <span className="font-mono font-semibold pr-1">{item.ticker}</span>
            <span className="text-foreground/60">({item.name})</span>
          </button>
        ))}
      </div>
    </div>
  );
}
