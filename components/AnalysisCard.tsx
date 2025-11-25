import React from 'react';
import ReactMarkdown from 'react-markdown';
import { StockAnalysis } from '../types';
import { ExternalLink, TrendingUp, TrendingDown, Minus, AlertTriangle } from 'lucide-react';

interface AnalysisCardProps {
  analysis: StockAnalysis | null;
  loading: boolean;
}

const AnalysisCard: React.FC<AnalysisCardProps> = ({ analysis, loading }) => {
  if (loading) {
    return (
      <div className="w-full h-full min-h-[400px] flex flex-col items-center justify-center bg-gray-900/50 rounded-xl border border-gray-800 animate-pulse p-8">
        <div className="h-4 w-3/4 bg-gray-800 rounded mb-4"></div>
        <div className="h-4 w-1/2 bg-gray-800 rounded mb-8"></div>
        <div className="h-32 w-full bg-gray-800 rounded mb-4"></div>
        <p className="text-gray-500 font-mono text-sm animate-bounce mt-4">Analysing market data via Gemini 2.0 Pro...</p>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="w-full h-full min-h-[400px] flex items-center justify-center bg-gray-900/50 rounded-xl border border-gray-800 text-gray-500 p-8 text-center">
        <div>
          <TrendingUp className="w-16 h-16 mx-auto mb-4 opacity-20" />
          <p>Enter a stock ticker to generate AI-powered analysis.</p>
        </div>
      </div>
    );
  }

  const getVerdictColor = (v: string) => {
    switch (v) {
      case 'BUY': return 'text-green-500 border-green-500/30 bg-green-500/10';
      case 'SELL': return 'text-red-500 border-red-500/30 bg-red-500/10';
      case 'HOLD': return 'text-yellow-500 border-yellow-500/30 bg-yellow-500/10';
      default: return 'text-gray-500 border-gray-500/30 bg-gray-500/10';
    }
  };

  const VerdictIcon = {
    'BUY': TrendingUp,
    'SELL': TrendingDown,
    'HOLD': Minus,
    'UNKNOWN': AlertTriangle
  }[analysis.verdict];

  return (
    <div className="flex flex-col gap-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className={`p-6 rounded-xl border-2 flex items-center justify-between ${getVerdictColor(analysis.verdict)}`}>
          <div>
            <p className="text-sm uppercase font-bold tracking-wider opacity-80">AI Verdict</p>
            <h2 className="text-4xl font-black mt-1">{analysis.verdict}</h2>
          </div>
          <VerdictIcon className="w-12 h-12 opacity-80" />
        </div>

        <div className="p-6 rounded-xl border border-gray-800 bg-gray-900/50 flex flex-col justify-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-brand-600/10 blur-3xl rounded-full pointer-events-none"></div>
          <p className="text-sm text-gray-400 uppercase font-bold tracking-wider">Confidence Score</p>
          <div className="flex items-end gap-2 mt-1">
            <span className={`text-4xl font-black ${analysis.confidence > 70 ? 'text-brand-500' : 'text-gray-300'}`}>
              {analysis.confidence}%
            </span>
            <span className="text-gray-500 mb-1.5 font-mono text-sm">probability</span>
          </div>
          <div className="w-full bg-gray-800 h-2 rounded-full mt-3 overflow-hidden">
            <div 
              className="bg-brand-500 h-full rounded-full transition-all duration-1000" 
              style={{ width: `${analysis.confidence}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Analysis Content */}
      <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-6 md:p-8">
        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <span className="w-1 h-6 bg-brand-500 rounded-full"></span>
          Deep Dive Analysis
        </h3>
        <div className="prose prose-invert prose-sm md:prose-base max-w-none prose-p:text-gray-300 prose-headings:text-gray-100 prose-strong:text-white prose-a:text-brand-400">
          <ReactMarkdown>{analysis.analysisText}</ReactMarkdown>
        </div>
      </div>

      {/* Grounding / Sources */}
      {analysis.groundingMetadata?.groundingChunks && analysis.groundingMetadata.groundingChunks.length > 0 && (
        <div className="bg-gray-950 rounded-xl border border-gray-800 p-6">
          <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
            <ExternalLink className="w-4 h-4" />
            Sources & Market Data
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {analysis.groundingMetadata.groundingChunks.map((chunk: any, i: number) => {
              if (chunk.web?.uri) {
                return (
                  <a 
                    key={i} 
                    href={chunk.web.uri} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex flex-col p-3 rounded-lg bg-gray-900 hover:bg-gray-800 transition-colors border border-gray-800 hover:border-gray-700 group"
                  >
                    <span className="text-brand-400 text-xs font-medium truncate mb-1 group-hover:underline">
                      {chunk.web.title || new URL(chunk.web.uri).hostname}
                    </span>
                    <span className="text-gray-500 text-xs truncate font-mono">
                      {chunk.web.uri}
                    </span>
                  </a>
                );
              }
              return null;
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalysisCard;