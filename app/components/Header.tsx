'use client';

import React from 'react';
import { Sliders, Activity } from 'lucide-react';

interface HeaderProps {
  onOpenSettings: () => void;
}

export default function Header({ onOpenSettings }: HeaderProps) {
  return (
    <header className="border-b border-card-border bg-card-bg/85 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 bg-foreground flex items-center justify-center text-background font-mono text-sm tracking-wider font-bold rounded-sm">
            A
          </div>
          <div>
            <span className="font-mono text-sm font-semibold tracking-widest text-foreground">
              AURA // RESEARCH
            </span>
            <span className="block text-[10px] font-sans text-accent-brand font-medium tracking-wider uppercase">
              AI Investment Committee
            </span>
          </div>
        </div>

        {/* Action Panel */}
        <div className="flex items-center gap-4">
          <button
            onClick={onOpenSettings}
            className="flex items-center gap-2 px-3.5 py-2 border border-card-border bg-background hover:bg-accent-brand-light/30 text-foreground text-xs font-medium tracking-wide uppercase transition-colors"
            title="Configure API Keys"
          >
            <Sliders className="h-3.5 w-3.5 text-accent-brand" />
            <span>Settings</span>
          </button>
        </div>
      </div>
    </header>
  );
}
