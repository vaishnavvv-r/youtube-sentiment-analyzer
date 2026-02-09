import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ThumbsUp, ThumbsDown } from 'lucide-react';
import type { CommentWithSentiment } from '../types';
import CommentCard from './CommentCard';

interface Props {
  positive: CommentWithSentiment[];
  negative: CommentWithSentiment[];
  productName: string;
}

type Tab = 'positive' | 'negative';

export default function CommentList({ positive, negative, productName }: Props) {
  const [tab, setTab] = useState<Tab>('positive');
  const comments = tab === 'positive' ? positive : negative;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ background: '#111', border: '1px solid #222', borderRadius: 12, padding: 32 }}
    >
      <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 1 }}>
        {productName}
      </h3>
      <p style={{ fontSize: 11, color: '#666', marginBottom: 20 }}>// top comments by sentiment</p>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {([
          { key: 'positive' as Tab, label: 'positive', icon: ThumbsUp, count: positive.length, color: '#a3e635' },
          { key: 'negative' as Tab, label: 'negative', icon: ThumbsDown, count: negative.length, color: '#ef4444' },
        ]).map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '8px 14px', borderRadius: 6,
                background: active ? '#0a0a0a' : 'transparent',
                border: active ? '1px solid #222' : '1px solid transparent',
                color: active ? '#e5e5e5' : '#666',
                fontSize: 12, cursor: 'pointer',
                fontFamily: "'JetBrains Mono', monospace",
              }}
            >
              <Icon style={{ width: 13, height: 13, color: active ? t.color : '#666' }} />
              {t.label}
              <span style={{
                fontSize: 10, padding: '1px 6px', borderRadius: 3,
                background: '#1a1a1a', color: '#666',
              }}>{t.count}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
        >
          {comments.length > 0 ? (
            comments.map((c, i) => <CommentCard key={c.comment.comment_id} data={c} index={i} />)
          ) : (
            <div style={{ textAlign: 'center', padding: 32, color: '#444', fontSize: 13 }}>
              no {tab} comments found
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}
