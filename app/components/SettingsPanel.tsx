'use client';

import React, { useState, useEffect } from 'react';
import { X, Key, Shield, HelpCircle, Check, AlertCircle } from 'lucide-react';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export default function SettingsPanel({ isOpen, onClose, onSaved }: SettingsPanelProps) {
  const [apiKey, setApiKey] = useState('');
  const [isVisible, setIsVisible] = useState(false);
  const [statusMessage, setStatusMessage] = useState<'success' | 'info' | 'error' | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedKey = localStorage.getItem('aura_gemini_api_key') || '';
      setApiKey(savedKey);
    }
  }, [isOpen]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (typeof window !== 'undefined') {
      localStorage.setItem('aura_gemini_api_key', apiKey.trim());
      setStatusMessage('success');
      onSaved();
      setTimeout(() => {
        setStatusMessage(null);
        onClose();
      }, 1000);
    }
  };

  const handleClear = () => {
    if (confirm('Clear saved Gemini API Key?')) {
      setApiKey('');
      localStorage.removeItem('aura_gemini_api_key');
      setStatusMessage('info');
      onSaved();
      setTimeout(() => setStatusMessage(null), 2000);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div 
        onClick={onClose} 
        className="fixed inset-0 bg-black/30 backdrop-blur-xs transition-opacity" 
      />

      {/* Drawer */}
      <div className="relative w-full max-w-md bg-background border-l border-card-border h-full flex flex-col justify-between shadow-2xl p-6 md:p-8 animate-in slide-in-from-right duration-250">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between pb-6 border-b border-card-border">
            <div className="flex items-center gap-2">
              <Key className="h-5 w-5 text-accent-brand" />
              <h2 className="font-mono text-sm font-semibold tracking-wider text-foreground">
                API CONFIGURATION
              </h2>
            </div>
            <button 
              onClick={onClose}
              className="text-foreground/60 hover:text-foreground p-1 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSave} className="mt-8 space-y-6">
            <div className="space-y-2">
              <label className="block text-xs font-semibold tracking-wider uppercase text-foreground/80">
                Gemini API Key
              </label>
              <div className="relative">
                <input
                  type={isVisible ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Enter your AI Studio API Key..."
                  className="w-full bg-card-bg border border-card-border px-3.5 py-2.5 text-sm focus:outline-none focus:border-accent-brand transition-colors text-foreground font-mono"
                />
                <button
                  type="button"
                  onClick={() => setIsVisible(!isVisible)}
                  className="absolute right-3.5 top-3 text-xs font-semibold tracking-wider uppercase text-foreground/50 hover:text-foreground"
                >
                  {isVisible ? 'Hide' : 'Show'}
                </button>
              </div>
              <p className="text-[10px] text-foreground/50 leading-relaxed pt-1">
                Your key is stored securely in your local browser storage and is only used to query the Gemini API via our backend proxy.
              </p>
            </div>

            {/* Instruction Callout */}
            <div className="bg-card-bg border border-card-border p-4 rounded-sm space-y-3">
              <div className="flex items-start gap-2.5">
                <Shield className="h-4 w-4 text-accent-brand mt-0.5" />
                <h4 className="text-xs font-semibold tracking-wider uppercase text-foreground">
                  Get a Free API Key
                </h4>
              </div>
              <p className="text-[11px] text-foreground/75 leading-relaxed">
                Gemini 1.5 Flash offers a free-of-cost developer tier with high rate limits. You can create your key in seconds:
              </p>
              <a
                href="https://aistudio.google.com/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-brand hover:underline"
              >
                <span>Google AI Studio Console</span>
                <HelpCircle className="h-3 w-3" />
              </a>
            </div>

            {/* Status alerts */}
            {statusMessage === 'success' && (
              <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-sm">
                <Check className="h-4 w-4" />
                <span>API Configuration Saved Successfully</span>
              </div>
            )}
            {statusMessage === 'info' && (
              <div className="flex items-center gap-2 p-3 bg-neutral-100 border border-neutral-200 text-neutral-800 text-xs rounded-sm">
                <AlertCircle className="h-4 w-4" />
                <span>API Configuration Reset</span>
              </div>
            )}

            {/* Buttons */}
            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                className="flex-1 bg-foreground text-background py-2.5 px-4 text-xs font-semibold tracking-widest uppercase hover:bg-foreground/90 transition-colors cursor-pointer"
              >
                Save Changes
              </button>
              {apiKey && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="border border-red-200 text-red-700 hover:bg-red-50 hover:border-red-300 py-2.5 px-4 text-xs font-semibold tracking-widest uppercase transition-colors"
                >
                  Clear
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="text-[10px] text-foreground/40 font-mono text-center border-t border-card-border pt-4">
          AURA AI // v1.0.0
        </div>
      </div>
    </div>
  );
}
