import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Play, Loader2 } from 'lucide-react';

interface URLInputProps {
  onSubmit: (url: string) => void;
  isLoading: boolean;
}

export default function URLInput({ onSubmit, isLoading }: URLInputProps) {
  const [url, setUrl] = useState('');
  const [focused, setFocused] = useState(false);

  const isValid = /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)[\w-]{11}/.test(url);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isValid && !isLoading) onSubmit(url);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      style={{ width: '100%', maxWidth: 680, margin: '0 auto' }}
    >
      {/* Logo */}
      <div style={{ textAlign: 'center', marginBottom: 48 }}>
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring' }}
          style={{
            display: 'inline-flex',
            width: 48, height: 48,
            alignItems: 'center', justifyContent: 'center',
            marginBottom: 24,
          }}
        >
          <div className="pixel-border" style={{ width: 32, height: 32, background: '#a3e635' }} />
        </motion.div>

        <h1 style={{
          fontSize: 40, fontWeight: 900, letterSpacing: -1,
          fontFamily: "'JetBrains Mono', monospace",
        }}>
          SENTIMENT<span style={{ color: '#a3e635' }}>_</span><span className="blink" style={{ color: '#a3e635' }}>|</span>
        </h1>
        <p style={{ color: '#999', fontSize: 14, marginTop: 8, fontFamily: "'JetBrains Mono', monospace" }}>
          // analyze youtube product reviews with AI
        </p>
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit}>
        <div
          className={focused ? 'pulse-glow' : ''}
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '16px 20px',
            background: '#111',
            border: `1px solid ${focused ? '#a3e635' : '#222'}`,
            borderRadius: 12,
            transition: 'all 0.3s',
          }}
        >
          <Search style={{ width: 18, height: 18, color: '#666', marginRight: 12, flexShrink: 0 }} />
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder="paste youtube url..."
            disabled={isLoading}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: '#e5e5e5',
              fontSize: 14,
              fontFamily: "'JetBrains Mono', monospace",
            }}
          />
          <motion.button
            type="submit"
            disabled={!isValid || isLoading}
            whileHover={isValid ? { scale: 1.05 } : {}}
            whileTap={isValid ? { scale: 0.95 } : {}}
            style={{
              marginLeft: 12,
              padding: '10px 24px',
              background: isValid && !isLoading ? '#a3e635' : '#222',
              color: isValid && !isLoading ? '#000' : '#666',
              border: 'none',
              borderRadius: 8,
              fontWeight: 700,
              fontSize: 13,
              cursor: isValid && !isLoading ? 'pointer' : 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            {isLoading ? <Loader2 style={{ width: 16, height: 16, animation: 'spin 1s linear infinite' }} /> : <Play style={{ width: 14, height: 14 }} />}
            {isLoading ? 'loading' : 'analyze'}
          </motion.button>
        </div>
      </form>

      {/* Feature tags */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 24, marginTop: 32, fontSize: 12, color: '#666' }}>
        {[
          { color: '#a3e635', label: 'product_detection' },
          { color: '#f97316', label: 'sentiment_analysis' },
          { color: '#fbbf24', label: 'ai_summaries' },
        ].map((f) => (
          <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 6, height: 6, background: f.color, borderRadius: 1 }} />
            {f.label}
          </div>
        ))}
      </div>
    </motion.div>
  );
}
