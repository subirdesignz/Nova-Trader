import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { StockAnalysis } from "../types";

// Helper to extract data from the structured text response
const parseAnalysisResponse = (ticker: string, text: string, groundingMetadata?: any): StockAnalysis => {
  const priceMatch = text.match(/PRICE:\s*\$?([\d,]+\.?\d*)/i);
  const verdictMatch = text.match(/VERDICT:\s*(BUY|SELL|HOLD)/i);
  const confidenceMatch = text.match(/CONFIDENCE:\s*(\d+)%/i);
  
  // Remove the header lines from the text to show only the analysis body
  const cleanText = text
    .replace(/PRICE:.*\n?/i, '')
    .replace(/VERDICT:.*\n?/i, '')
    .replace(/CONFIDENCE:.*\n?/i, '')
    .trim();

  return {
    ticker: ticker.toUpperCase(),
    price: priceMatch ? priceMatch[1] : "N/A",
    verdict: (verdictMatch ? verdictMatch[1].toUpperCase() : 'UNKNOWN') as any,
    confidence: confidenceMatch ? parseInt(confidenceMatch[1], 10) : 0,
    analysisText: cleanText,
    timestamp: new Date().toLocaleTimeString(),
    groundingMetadata: groundingMetadata
  };
};

export const analyzeStock = async (ticker: string): Promise<StockAnalysis> => {
  // Always create a new instance to ensure we capture the latest selected API key
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Analyze the stock market performance for ticker: ${ticker}.
    
    You have access to Google Search. Use it to find:
    1. The current real-time price.
    2. Recent major news headlines affecting the stock.
    3. Analyst sentiment and ratings.
    4. Key technical indicators (RSI, Moving Averages, Support/Resistance).

    CRITICAL: You must format the START of your response exactly as follows (replace brackets with values):
    PRICE: [Insert Current Price, e.g. 150.25]
    VERDICT: [BUY or SELL or HOLD]
    CONFIDENCE: [0-100]%

    After these three lines, provide a comprehensive Markdown report. 
    Use bolding for key points. 
    Include a "Risk Factors" section.
    Include a "Technical Outlook" section.
  `;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', // Using Pro Preview for search capabilities
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        // responseMimeType must NOT be set when using search
      }
    });

    const text = response.text || "No analysis generated.";
    const grounding = response.candidates?.[0]?.groundingMetadata;

    return parseAnalysisResponse(ticker, text, grounding);
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};
