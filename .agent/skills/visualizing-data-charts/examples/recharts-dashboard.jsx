/*
 * Example: Interactive Sales Dashboard Chart (Recharts + React)
 * 
 * Demonstrates a premium multi-line chart with:
 * - Responsive container
 * - Custom tooltip styling
 * - Gradient fills
 * - Smooth animations
 * - Dark theme
 */
import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

const sampleData = [
  { month: 'Jan', revenue: 4200, expenses: 2400, profit: 1800 },
  { month: 'Feb', revenue: 3800, expenses: 2210, profit: 1590 },
  { month: 'Mar', revenue: 5100, expenses: 2890, profit: 2210 },
  { month: 'Apr', revenue: 4700, expenses: 2600, profit: 2100 },
  { month: 'May', revenue: 6200, expenses: 3100, profit: 3100 },
  { month: 'Jun', revenue: 5800, expenses: 2950, profit: 2850 },
  { month: 'Jul', revenue: 7100, expenses: 3400, profit: 3700 },
  { month: 'Aug', revenue: 6500, expenses: 3200, profit: 3300 },
  { month: 'Sep', revenue: 7800, expenses: 3600, profit: 4200 },
  { month: 'Oct', revenue: 8200, expenses: 3800, profit: 4400 },
  { month: 'Nov', revenue: 7600, expenses: 3500, profit: 4100 },
  { month: 'Dec', revenue: 9100, expenses: 4100, profit: 5000 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload) return null;

  return (
    <div style={{
      background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
      border: '1px solid #334155',
      borderRadius: '12px',
      padding: '16px',
      boxShadow: '0 10px 40px rgba(0, 0, 0, 0.4)',
    }}>
      <p style={{ color: '#f1f5f9', fontWeight: 600, marginBottom: 8 }}>{label}</p>
      {payload.map((entry, index) => (
        <p key={index} style={{ color: entry.color, fontSize: 13, margin: '4px 0' }}>
          {entry.name}: ${entry.value.toLocaleString()}
        </p>
      ))}
    </div>
  );
};

export default function SalesDashboardChart({ data = sampleData }) {
  return (
    <div style={{
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
      borderRadius: 16,
      padding: 24,
      boxShadow: '0 4px 24px rgba(0, 0, 0, 0.12)',
    }}>
      <h3 style={{ color: '#f1f5f9', fontFamily: "'Inter', sans-serif", marginBottom: 4 }}>
        Revenue Overview
      </h3>
      <p style={{ color: '#94a3b8', fontSize: 14, marginBottom: 24 }}>
        Monthly financial performance — {new Date().getFullYear()}
      </p>

      <ResponsiveContainer width="100%" height={400}>
        <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="gradRevenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradProfit" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradExpenses" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: '#334155' }} />
          <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: '#334155' }} tickFormatter={v => `$${v / 1000}k`} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ color: '#94a3b8', paddingTop: 20 }} />
          <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} fill="url(#gradRevenue)" animationDuration={1500} />
          <Area type="monotone" dataKey="profit" stroke="#22c55e" strokeWidth={2} fill="url(#gradProfit)" animationDuration={1500} animationBegin={300} />
          <Area type="monotone" dataKey="expenses" stroke="#f43f5e" strokeWidth={2} fill="url(#gradExpenses)" animationDuration={1500} animationBegin={600} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
