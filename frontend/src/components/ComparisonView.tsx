import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { Trophy } from 'lucide-react';
import type { AnalysisResult } from '../types';

interface Props {
  result: AnalysisResult;
}

const COLORS = { positive: '#a3e635', negative: '#ef4444', neutral: '#555', mixed: '#f97316' };

export default function ComparisonView({ result }: Props) {
  const names = Object.keys(result.sentiment_distribution);

  let winner = '';
  let best = -1;
  for (const n of names) {
    const d = result.sentiment_distribution[n];
    const p = d.total > 0 ? (d.positive / d.total) * 100 : 0;
    if (p > best) { best = p; winner = n; }
  }

  const data = names.map((n) => {
    const d = result.sentiment_distribution[n];
    const t = d.total || 1;
    return {
      name: n.length > 18 ? n.slice(0, 18) + '..' : n,
      Positive: Math.round((d.positive / t) * 100),
      Negative: Math.round((d.negative / t) * 100),
      Neutral: Math.round((d.neutral / t) * 100),
      Mixed: Math.round((d.mixed / t) * 100),
    };
  });

  return (
    <div style={{ background: '#111', border: '1px solid #222', borderRadius: 12, padding: 32 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h3 style={{ fontSize: 14, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>comparison</h3>
          <p style={{ fontSize: 11, color: '#666', marginTop: 2 }}>// side-by-side sentiment</p>
        </div>
        {winner && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '6px 12px', borderRadius: 6,
            background: 'rgba(163,230,53,0.08)', border: '1px solid rgba(163,230,53,0.15)',
          }}>
            <Trophy style={{ width: 13, height: 13, color: '#a3e635' }} />
            <span style={{ fontSize: 12, fontWeight: 600, color: '#a3e635' }}>{winner}</span>
          </div>
        )}
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(names.length, 4)}, 1fr)`, gap: 10, marginBottom: 24 }}>
        {names.map((n) => {
          const d = result.sentiment_distribution[n];
          const p = d.total > 0 ? Math.round((d.positive / d.total) * 100) : 0;
          const isW = n === winner;
          return (
            <motion.div key={n} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              style={{
                padding: 16, borderRadius: 8,
                background: isW ? 'rgba(163,230,53,0.05)' : '#0a0a0a',
                border: `1px solid ${isW ? 'rgba(163,230,53,0.2)' : '#1a1a1a'}`,
              }}>
              <p style={{ fontSize: 11, color: '#666', marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{n}</p>
              <div style={{ fontSize: 28, fontWeight: 800, color: isW ? '#a3e635' : '#e5e5e5' }}>{p}%</div>
              <p style={{ fontSize: 10, color: '#555', marginTop: 2 }}>{d.total} comments</p>
            </motion.div>
          );
        })}
      </div>

      {/* Chart */}
      <div style={{ height: 240 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barCategoryGap={16}>
            <XAxis dataKey="name" tick={{ fill: '#666', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#444', fontSize: 10 }} axisLine={false} tickLine={false} unit="%" />
            <Tooltip
              contentStyle={{ background: '#111', border: '1px solid #333', borderRadius: 8, color: '#e5e5e5', fontSize: 12 }}
              formatter={(value) => [`${value}%`, '']}
            />
            <Legend wrapperStyle={{ color: '#666', fontSize: '11px' }} />
            <Bar dataKey="Positive" stackId="a" fill={COLORS.positive} />
            <Bar dataKey="Negative" stackId="a" fill={COLORS.negative} />
            <Bar dataKey="Neutral" stackId="a" fill={COLORS.neutral} />
            <Bar dataKey="Mixed" stackId="a" fill={COLORS.mixed} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
