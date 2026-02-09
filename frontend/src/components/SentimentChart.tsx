import { motion } from 'framer-motion';
import {
  PieChart, Pie, Cell, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip,
} from 'recharts';
import type { SentimentDistribution } from '../types';

interface Props {
  distribution: SentimentDistribution;
  productName: string;
}

const COLORS = {
  positive: '#a3e635',
  negative: '#ef4444',
  neutral: '#555555',
  mixed: '#f97316',
};

export default function SentimentChart({ distribution, productName }: Props) {
  const total = distribution.total || 1;
  const pct = (v: number) => Math.round((v / total) * 100);

  const pieData = [
    { name: 'Positive', value: distribution.positive, color: COLORS.positive },
    { name: 'Negative', value: distribution.negative, color: COLORS.negative },
    { name: 'Neutral', value: distribution.neutral, color: COLORS.neutral },
    { name: 'Mixed', value: distribution.mixed, color: COLORS.mixed },
  ].filter((d) => d.value > 0);

  const barData = [
    { name: 'Positive', value: distribution.positive, fill: COLORS.positive, pct: pct(distribution.positive) },
    { name: 'Negative', value: distribution.negative, fill: COLORS.negative, pct: pct(distribution.negative) },
    { name: 'Neutral', value: distribution.neutral, fill: COLORS.neutral, pct: pct(distribution.neutral) },
    { name: 'Mixed', value: distribution.mixed, fill: COLORS.mixed, pct: pct(distribution.mixed) },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ background: '#111', border: '1px solid #222', borderRadius: 12, padding: 32 }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>
          {productName}
        </h3>
        <span style={{ fontSize: 12, color: '#666' }}>{distribution.total} comments</span>
      </div>

      {/* Stat grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 28 }}>
        {[
          { label: 'positive', value: pct(distribution.positive), color: '#a3e635' },
          { label: 'negative', value: pct(distribution.negative), color: '#ef4444' },
          { label: 'neutral', value: pct(distribution.neutral), color: '#555' },
          { label: 'mixed', value: pct(distribution.mixed), color: '#f97316' },
        ].map((s) => (
          <div key={s.label} style={{
            textAlign: 'center', padding: 12, background: '#0a0a0a',
            borderRadius: 8, border: '1px solid #1a1a1a',
          }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: s.color }}>{s.value}%</div>
            <div style={{ fontSize: 10, color: '#666', marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Donut chart */}
      <div style={{ height: 200, marginBottom: 24 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={pieData} cx="50%" cy="50%"
              innerRadius={50} outerRadius={78}
              paddingAngle={3} dataKey="value" strokeWidth={0}
            >
              {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
            </Pie>
            <Tooltip
              formatter={(value) => [`${value} comments`, '']}
              contentStyle={{ background: '#111', border: '1px solid #333', borderRadius: 8, color: '#e5e5e5', fontSize: 12 }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Bar chart */}
      <div style={{ height: 120 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={barData} layout="vertical" barCategoryGap={4}>
            <XAxis type="number" hide />
            <YAxis type="category" dataKey="name" width={60}
              tick={{ fill: '#666', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip
              formatter={(value, _n, props) => [`${value} (${(props as { payload: { pct: number } }).payload.pct}%)`, '']}
              contentStyle={{ background: '#111', border: '1px solid #333', borderRadius: 8, color: '#e5e5e5', fontSize: 12 }}
            />
            <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={12}>
              {barData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 20, paddingTop: 16, borderTop: '1px solid #1a1a1a' }}>
        {pieData.map((e) => (
          <div key={e.name} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#666' }}>
            <div style={{ width: 8, height: 8, borderRadius: 2, background: e.color }} />
            {e.name}
          </div>
        ))}
      </div>
    </motion.div>
  );
}
