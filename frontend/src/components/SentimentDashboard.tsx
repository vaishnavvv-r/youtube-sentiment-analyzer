import { motion } from 'framer-motion';
import { Eye, MessageSquare, BarChart3, ArrowLeft, Sparkles } from 'lucide-react';
import type { AnalysisResult } from '../types';
import SentimentChart from './SentimentChart';
import CommentList from './CommentList';
import ComparisonView from './ComparisonView';

interface Props {
  result: AnalysisResult;
  onReset: () => void;
}

function fmt(n: number): string {
  if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
  if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
  return n.toString();
}

export default function SentimentDashboard({ result, onReset }: Props) {
  const products = Object.keys(result.sentiment_distribution);
  const multi = products.length > 1;

  return (
    <div style={{ width: '100%', maxWidth: 1100, margin: '0 auto', padding: '0 24px' }}>
      {/* Top bar */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <button onClick={onReset} style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '8px 16px', borderRadius: 8,
          background: '#111', border: '1px solid #222',
          color: '#999', fontSize: 12, cursor: 'pointer',
          fontFamily: "'JetBrains Mono', monospace",
        }}>
          <ArrowLeft style={{ width: 14, height: 14 }} /> new_analysis
        </button>
        <span style={{
          padding: '8px 16px', borderRadius: 8,
          background: '#111', border: '1px solid #222',
          color: '#666', fontSize: 12,
        }}>
          {result.total_comments_analyzed} analyzed
        </span>
      </motion.div>

      {/* Video card */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        style={{ background: '#111', border: '1px solid #222', borderRadius: 12, padding: 24, marginBottom: 32 }}>
        <div style={{ display: 'flex', gap: 20 }}>
          {result.video.thumbnail && (
            <img src={result.video.thumbnail} alt=""
              style={{ width: 160, height: 90, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }} />
          )}
          <div style={{ minWidth: 0, overflow: 'hidden' }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 6, lineHeight: 1.4,
              display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
              {result.video.title}
            </h2>
            <p style={{ fontSize: 12, color: '#666', marginBottom: 12 }}>{result.video.channel_title}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {[
                { icon: Eye, text: `${fmt(result.video.view_count)} views` },
                { icon: MessageSquare, text: `${fmt(result.video.comment_count)} comments` },
                { icon: BarChart3, text: `${result.products.length} product${result.products.length !== 1 ? 's' : ''}` },
              ].map((item, i) => {
                const Icon = item.icon;
                return (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    padding: '4px 10px', borderRadius: 6,
                    background: '#0a0a0a', fontSize: 11, color: '#666',
                  }}>
                    <Icon style={{ width: 12, height: 12 }} /> {item.text}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Comparison */}
      {multi && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          style={{ marginBottom: 32 }}>
          <ComparisonView result={result} />
        </motion.div>
      )}

      {/* Per product */}
      {products.map((name, i) => {
        const dist = result.sentiment_distribution[name];
        const summary = result.summaries[name];
        const pos = result.top_positive[name] || [];
        const neg = result.top_negative[name] || [];

        return (
          <motion.div key={name} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.1 }} style={{ marginBottom: 40 }}>

            {multi && (
              <h3 style={{
                fontSize: 18, fontWeight: 800, textTransform: 'uppercase',
                letterSpacing: 1, marginBottom: 20,
                display: 'flex', alignItems: 'center', gap: 10,
              }}>
                <div style={{ width: 8, height: 8, borderRadius: 2, background: '#a3e635' }} />
                {name}
              </h3>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
              {dist && <SentimentChart distribution={dist} productName={name} />}
              {summary && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  style={{ background: '#111', border: '1px solid #222', borderRadius: 12, padding: 32, overflow: 'hidden' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: 8,
                      background: 'rgba(251,191,36,0.1)', display: 'flex',
                      alignItems: 'center', justifyContent: 'center',
                    }}>
                      <Sparkles style={{ width: 16, height: 16, color: '#fbbf24' }} />
                    </div>
                    <h3 style={{ fontSize: 14, fontWeight: 700 }}>ai_summary</h3>
                  </div>

                  <p style={{ fontSize: 13, lineHeight: 1.7, color: '#999', marginBottom: 20 }}>
                    {summary.overall_sentiment}
                  </p>

                  {summary.pros.length > 0 && (
                    <div style={{ marginBottom: 16 }}>
                      <h4 style={{ fontSize: 10, fontWeight: 700, color: '#a3e635', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 8 }}>PROS</h4>
                      {summary.pros.map((p, j) => (
                        <div key={j} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 6 }}>
                          <div style={{ width: 4, height: 4, borderRadius: 1, background: '#a3e635', marginTop: 7, flexShrink: 0 }} />
                          <span style={{ fontSize: 12, lineHeight: 1.5, color: '#aaa' }}>{p}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {summary.concerns.length > 0 && (
                    <div style={{ marginBottom: 16 }}>
                      <h4 style={{ fontSize: 10, fontWeight: 700, color: '#ef4444', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 8 }}>CONCERNS</h4>
                      {summary.concerns.map((c, j) => (
                        <div key={j} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 6 }}>
                          <div style={{ width: 4, height: 4, borderRadius: 1, background: '#ef4444', marginTop: 7, flexShrink: 0 }} />
                          <span style={{ fontSize: 12, lineHeight: 1.5, color: '#aaa' }}>{c}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {summary.key_takeaway && (
                    <div style={{
                      marginTop: 20, padding: 16, borderRadius: 8,
                      background: '#0a0a0a', border: '1px solid #1a1a1a',
                    }}>
                      <p style={{ fontSize: 9, color: '#555', textTransform: 'uppercase', letterSpacing: 2, fontWeight: 700, marginBottom: 6 }}>
                        key_takeaway
                      </p>
                      <p style={{ fontSize: 12, color: '#e5e5e5', lineHeight: 1.5, fontWeight: 500 }}>
                        {summary.key_takeaway}
                      </p>
                    </div>
                  )}
                </motion.div>
              )}
            </div>

            <CommentList positive={pos} negative={neg} productName={name} />
          </motion.div>
        );
      })}
    </div>
  );
}
