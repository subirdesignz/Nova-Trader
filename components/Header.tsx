import React from 'react';
import { LineChart, Zap } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-800 bg-gray-950/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-brand-600 to-blue-800 rounded-lg flex items-center justify-center shadow-lg shadow-brand-900/20">
            <LineChart className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              NovaTrader <span className="text-brand-500">AI</span>
            </h1>
            <p className="text-[10px] text-gray-500 font-mono uppercase tracking-widest">Powered by Gemini 2.0 Pro</p>
          </div>
        </div>
        
        <div className="hidden md:flex items-center gap-6">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-900 border border-gray-800">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-xs font-mono text-gray-400">Market Data: Live</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-900 border border-gray-800">
            <Zap className="w-3 h-3 text-yellow-500" />
            <span className="text-xs font-mono text-gray-400">Model: gemini-3-pro-preview</span>
          </div>
        </div>
      </div>
    </header>
  );
};