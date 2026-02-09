import { motion } from 'framer-motion';
import { ThumbsUp, User } from 'lucide-react';
import type { CommentWithSentiment } from '../types';

interface Props {
  data: CommentWithSentiment;
  index: number;
}

const STYLES: Record<string, { bg: string; color: string; label: string }> = {
  positive: { bg: 'rgba(163,230,53,0.1)', color: '#a3e635', label: 'POS' },
  negative: { bg: 'rgba(239,68,68,0.1)', color: '#ef4444', label: 'NEG' },
  neutral: { bg: 'rgba(85,85,85,0.15)', color: '#888', label: 'NEU' },
  mixed: { bg: 'rgba(249,115,22,0.1)', color: '#f97316', label: 'MIX' },
};

export default function CommentCard({ data, index }: Props) {
  const s = STYLES[data.sentiment.sentiment] || STYLES.neutral;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      style={{
        padding: 20, background: '#0a0a0a',
        border: '1px solid #1a1a1a', borderRadius: 10,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            width: 24, height: 24, borderRadius: 12,
            background: '#1a1a1a', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
          }}>
            <User style={{ width: 12, height: 12, color: '#666' }} />
          </div>
          <span style={{ fontSize: 12, color: '#888' }}>
            {data.comment.author || 'anon'}
          </span>
        </div>
        <span style={{
          fontSize: 10, fontWeight: 700, padding: '3px 8px',
          borderRadius: 4, background: s.bg, color: s.color,
          fontFamily: "'JetBrains Mono', monospace",
          letterSpacing: 1,
        }}>
          {s.label}
        </span>
      </div>

      <p style={{ fontSize: 13, lineHeight: 1.6, color: '#ccc', marginBottom: 10 }}>
        {data.comment.text}
      </p>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {data.sentiment.aspects.slice(0, 3).map((a) => (
            <span key={a} style={{
              fontSize: 10, padding: '2px 6px', borderRadius: 3,
              background: '#111', color: '#666', border: '1px solid #1a1a1a',
            }}>{a}</span>
          ))}
        </div>
        {data.comment.likes > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#555' }}>
            <ThumbsUp style={{ width: 11, height: 11 }} /> {data.comment.likes}
          </div>
        )}
      </div>
    </motion.div>
  );
}
