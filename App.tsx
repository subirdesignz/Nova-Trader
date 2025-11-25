import React, { useState, useEffect } from 'react';
import { Search, Loader2, Lock } from 'lucide-react';
import { Header } from './components/Header';
import StockChart from './components/StockChart';
import AnalysisCard from './components/AnalysisCard';
import { analyzeStock } from './services/geminiService';
import { StockAnalysis } from './types';

function App() {
  const [hasKey, setHasKey] = useState<boolean>(false);
  const [ticker, setTicker] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [analysis, setAnalysis] = useState<StockAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkApiKey();
  }, []);

  const checkApiKey = async () => {
    if (window.aistudio && window.aistudio.hasSelectedApiKey) {
      const has = await window.aistudio.hasSelectedApiKey();
      setHasKey(has);
    } else {
        // Fallback for development outside of the specific preview environment if needed, 
        // but strictly following instructions we rely on window.aistudio for this app type.
        // Assuming false if undefined to force selection if possible, or handle gracefully.
        setHasKey(false); 
    }
  };

  const handleSelectKey = async () => {
    if (window.aistudio && window.aistudio.openSelectKey) {
      await window.aistudio.openSelectKey();
      // Assume success after dialog closes (race condition mitigation)
      setHasKey(true);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticker.trim()) return;
    
    setLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      const result = await analyzeStock(ticker);
      setAnalysis(result);
    } catch (err: any) {
        // If error suggests API key issue, reset key state
        if (err.message && err.message.includes("Requested entity was not found")) {
            setHasKey(false);
            setError("Session expired or invalid API key. Please select a key again.");
        } else {
            setError("Failed to analyze stock. Please try again later.");
        }
    } finally {
      setLoading(false);
    }
  };

  if (!hasKey) {
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-gray-900 border border-gray-800 rounded-2xl p-8 text-center shadow-2xl shadow-black/50">
          <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
            <Lock className="w-8 h-8 text-brand-500" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Authentication Required</h2>
          <p className="text-gray-400 mb-8 leading-relaxed">
            NovaTrader uses the advanced <span className="text-brand-400 font-mono">gemini-3-pro-preview</span> model with real-time Google Search grounding. Please select a paid API key project to continue.
          </p>
          <button
            onClick={handleSelectKey}
            className="w-full py-3 px-4 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-brand-900/50 flex items-center justify-center gap-2"
          >
            Select API Key
          </button>
          <div className="mt-6 text-xs text-gray-500">
            <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="underline hover:text-gray-300">
              View billing documentation
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        
        {/* Search Section */}
        <div className="max-w-3xl mx-auto mb-12">
          <form onSubmit={handleSearch} className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-brand-600 to-blue-600 rounded-xl blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
            <div className="relative flex items-center bg-gray-900 rounded-xl border border-gray-800 overflow-hidden shadow-2xl">
              <input
                type="text"
                value={ticker}
                onChange={(e) => setTicker(e.target.value)}
                placeholder="Enter symbol (e.g. AAPL, BTC, NVDA)..."
                className="w-full bg-transparent border-none text-white px-6 py-5 text-lg placeholder-gray-500 focus:outline-none focus:ring-0 font-mono uppercase"
              />
              <button
                type="submit"
                disabled={loading}
                className="mr-2 px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-medium"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                <span className="hidden sm:inline">Analyze</span>
              </button>
            </div>
          </form>
          {/* Quick suggestions */}
          <div className="flex items-center justify-center gap-2 mt-4">
            <span className="text-xs text-gray-500 uppercase font-bold tracking-wider">Trending:</span>
            {['NVDA', 'TSLA', 'AMD', 'PLTR'].map(t => (
              <button 
                key={t}
                onClick={() => { setTicker(t); }} 
                className="text-xs px-2 py-1 rounded border border-gray-800 bg-gray-900/50 text-gray-400 hover:text-white hover:border-gray-600 transition-colors font-mono"
              >
                ${t}
              </button>
            ))}
          </div>
        </div>

        {error && (
            <div className="max-w-3xl mx-auto mb-8 p-4 bg-red-900/20 border border-red-900/50 text-red-400 rounded-xl text-center">
                {error}
            </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Visuals */}
          <div className="lg:col-span-1 space-y-6">
            <div className="sticky top-24 space-y-6">
              <StockChart 
                price={analysis?.price} 
                verdict={analysis?.verdict} 
              />
              
              <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Market Context</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center pb-3 border-b border-gray-800">
                    <span className="text-gray-500 text-sm">Target Period</span>
                    <span className="text-white font-mono text-sm">Short Term (1-4w)</span>
                  </div>
                  <div className="flex justify-between items-center pb-3 border-b border-gray-800">
                    <span className="text-gray-500 text-sm">Analysis Model</span>
                    <span className="text-brand-400 font-mono text-sm">Gemini 2.0 Pro</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-500 text-sm">Data Source</span>
                    <span className="text-white font-mono text-sm flex items-center gap-1">
                         Google Search
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Text Analysis */}
          <div className="lg:col-span-2">
            <AnalysisCard analysis={analysis} loading={loading} />
          </div>
        </div>

      </main>
      
      <footer className="border-t border-gray-900 py-8 mt-12 bg-gray-950">
        <div className="container mx-auto px-4 text-center text-gray-600 text-sm">
          <p>© {new Date().getFullYear()} NovaTrader AI. Not financial advice. For demonstration purposes only.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;