import { GroundingMetadata } from "@google/genai";

export interface StockAnalysis {
  ticker: string;
  price: string;
  verdict: 'BUY' | 'SELL' | 'HOLD' | 'UNKNOWN';
  confidence: number;
  analysisText: string;
  timestamp: string;
  groundingMetadata?: GroundingMetadata;
}

export interface ChartDataPoint {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

// Augment the global AIStudio interface to match the environment's window.aistudio type
declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
}