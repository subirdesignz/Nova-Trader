import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ChartDataPoint } from '../types';

interface StockChartProps {
  data?: ChartDataPoint[];
  price?: string;
  verdict?: string;
}

// Procedural generation of chart data based on a base price
// Since we don't have historical data API access in this demo, we simulate a trend 
// that matches the verdict (Buy -> Up trend, Sell -> Down trend).
const generateMockData = (basePriceStr: string | undefined, verdict: string = 'HOLD'): ChartDataPoint[] => {
  let basePrice = 150; // Default
  if (basePriceStr && basePriceStr !== 'N/A') {
    const clean = basePriceStr.replace(/,/g, '');
    const parsed = parseFloat(clean);
    if (!isNaN(parsed)) basePrice = parsed;
  }

  const data: ChartDataPoint[] = [];
  let currentPrice = basePrice * 0.9; // Start slightly lower/higher based on trend
  if (verdict === 'SELL') currentPrice = basePrice * 1.1;

  const points = 50;
  
  for (let i = 0; i < points; i++) {
    const volatility = basePrice * 0.02;
    const change = (Math.random() - 0.5) * volatility;
    
    // Bias the walk based on verdict
    let trend = 0;
    if (verdict === 'BUY') trend = volatility * 0.2;
    if (verdict === 'SELL') trend = -volatility * 0.2;
    
    // If it's the last point, force it close to the current price
    if (i > points - 5) {
        const diff = basePrice - currentPrice;
        trend += diff * 0.3;
    }

    const open = currentPrice;
    const close = currentPrice + change + trend;
    const high = Math.max(open, close) + Math.random() * volatility * 0.5;
    const low = Math.min(open, close) - Math.random() * volatility * 0.5;

    data.push({
      time: `${i}m`,
      open,
      close,
      high,
      low
    });

    currentPrice = close;
  }
  return data;
};

const StockChart: React.FC<StockChartProps> = ({ price, verdict }) => {
  const data = useMemo(() => generateMockData(price, verdict), [price, verdict]);
  
  const isPositive = verdict === 'BUY';
  const color = isPositive ? '#22c55e' : (verdict === 'SELL' ? '#ef4444' : '#eab308');

  return (
    <div className="w-full h-64 bg-gray-900/50 rounded-xl border border-gray-800 p-4 relative overflow-hidden">
        <div className="absolute top-4 left-4 z-10">
            <h3 className="text-gray-400 text-sm font-medium uppercase tracking-wider">Simulated Price Action</h3>
            <p className="text-2xl font-mono font-bold text-white mt-1">
                 {price && price !== 'N/A' ? `$${price}` : '---'}
            </p>
        </div>

      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorClose" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
              <stop offset="95%" stopColor={color} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
          <XAxis 
            dataKey="time" 
            hide={true} 
          />
          <YAxis 
            domain={['auto', 'auto']} 
            orientation="right" 
            tick={{fill: '#9ca3af', fontSize: 12, fontFamily: 'monospace'}}
            axisLine={false}
            tickLine={false}
            tickFormatter={(val) => `$${val.toFixed(2)}`}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff' }}
            itemStyle={{ color: '#fff' }}
            formatter={(value: number) => [`$${value.toFixed(2)}`, 'Price']}
            labelStyle={{ display: 'none' }}
          />
          <Area 
            type="monotone" 
            dataKey="close" 
            stroke={color} 
            strokeWidth={2}
            fillOpacity={1} 
            fill="url(#colorClose)" 
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default StockChart;