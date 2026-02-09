import { motion } from 'framer-motion';
import type { AnalysisProgress as ProgressType } from '../types';

interface Props {
  progress: ProgressType;
}

const STEPS = [
  { key: 'metadata', label: 'fetch_video' },
  { key: 'comments', label: 'collect_comments' },
  { key: 'mapping', label: 'map_products' },
  { key: 'sentiment', label: 'analyze_sentiment' },
  { key: 'summary', label: 'generate_summary' },
  { key: 'complete', label: 'done' },
];

export default function AnalysisProgress({ progress }: Props) {
  const currentIdx = STEPS.findIndex((s) => s.key === progress.step);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ width: '100%', maxWidth: 560, margin: '0 auto' }}
    >
      <div style={{
        background: '#111', border: '1px solid #222', borderRadius: 12, padding: 40,
      }}>
        {/* Progress bar */}
        <div style={{
          height: 4, background: '#1a1a1a', borderRadius: 2,
          overflow: 'hidden', marginBottom: 32,
        }}>
          <motion.div
            initial={{ width: '0%' }}
            animate={{ width: `${progress.progress_percent}%` }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            style={{
              height: '100%', background: '#a3e635', borderRadius: 2,
            }}
          />
        </div>

        {/* Big percentage */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <span style={{
            fontSize: 64, fontWeight: 900, color: '#a3e635',
            fontFamily: "'JetBrains Mono', monospace",
          }}>
            {progress.progress_percent}
          </span>
          <span style={{ fontSize: 24, color: '#666', marginLeft: 2 }}>%</span>
          <p style={{ color: '#999', fontSize: 13, marginTop: 8 }}>
            {progress.message}
          </p>
        </div>

        {/* Steps */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {STEPS.map((s, i) => {
            const active = s.key === progress.step;
            const done = i < currentIdx;
            return (
              <div
                key={s.key}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '8px 12px', borderRadius: 6,
                  background: active ? 'rgba(163,230,53,0.08)' : 'transparent',
                  border: active ? '1px solid rgba(163,230,53,0.15)' : '1px solid transparent',
                  opacity: done ? 0.5 : active ? 1 : 0.25,
                }}
              >
                <div style={{
                  width: 8, height: 8, borderRadius: 2,
                  background: active ? '#a3e635' : done ? '#65a30d' : '#333',
                }} />
                <span style={{
                  fontSize: 12, color: active ? '#a3e635' : done ? '#999' : '#444',
                  fontFamily: "'JetBrains Mono', monospace",
                }}>
                  {done ? '✓' : active ? '>' : ' '} {s.label}
                </span>
                {active && (
                  <motion.div
                    animate={{ opacity: [1, 0.3, 1] }}
                    transition={{ duration: 1.2, repeat: Infinity }}
                    style={{
                      width: 6, height: 6, borderRadius: 1,
                      background: '#a3e635', marginLeft: 'auto',
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
