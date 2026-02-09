import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, X, Check, Package, ArrowRight } from 'lucide-react';
import type { Product, VideoMetadata } from '../types';

interface ProductSelectorProps {
  video: VideoMetadata;
  products: Product[];
  onConfirm: (products: string[]) => void;
  onBack: () => void;
}

export default function ProductSelector({ video, products, onConfirm, onBack }: ProductSelectorProps) {
  const [selected, setSelected] = useState<string[]>(products.map((p) => p.name));
  const [newProduct, setNewProduct] = useState('');
  const [showInput, setShowInput] = useState(false);

  const toggle = (name: string) => {
    setSelected((prev) => prev.includes(name) ? prev.filter((p) => p !== name) : [...prev, name]);
  };

  const add = () => {
    const t = newProduct.trim();
    if (t && !selected.includes(t)) {
      setSelected((prev) => [...prev, t]);
      setNewProduct('');
      setShowInput(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ width: '100%', maxWidth: 640, margin: '0 auto' }}
    >
      {/* Video preview */}
      <div style={{
        display: 'flex', gap: 16, padding: 20,
        background: '#111', border: '1px solid #222', borderRadius: 12,
        marginBottom: 24,
      }}>
        {video.thumbnail && (
          <img src={video.thumbnail} alt="" style={{
            width: 120, height: 68, objectFit: 'cover', borderRadius: 8, flexShrink: 0,
          }} />
        )}
        <div style={{ minWidth: 0 }}>
          <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {video.title}
          </p>
          <p style={{ fontSize: 11, color: '#666' }}>{video.channel_title}</p>
        </div>
      </div>

      {/* Products card */}
      <div style={{
        background: '#111', border: '1px solid #222', borderRadius: 12, padding: 32,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 8,
            background: 'rgba(163,230,53,0.1)', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
          }}>
            <Package style={{ width: 18, height: 18, color: '#a3e635' }} />
          </div>
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 700 }}>products detected</h2>
            <p style={{ fontSize: 11, color: '#666' }}>
              {products.length > 0
                ? 'confirm or edit before analysis'
                : 'no products found — add manually below'}
            </p>
          </div>
        </div>

        {/* Product list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
          {selected.map((name, i) => (
            <motion.div
              key={name}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '12px 16px', background: '#0a0a0a',
                border: '1px solid #222', borderRadius: 8,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{
                  width: 24, height: 24, borderRadius: 6,
                  background: 'rgba(163,230,53,0.15)', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                }}>
                  <Check style={{ width: 12, height: 12, color: '#a3e635' }} />
                </div>
                <span style={{ fontSize: 13, fontWeight: 500 }}>{name}</span>
              </div>
              <button onClick={() => toggle(name)} style={{
                background: 'none', border: 'none', cursor: 'pointer', padding: 4,
                opacity: 0.4, color: '#e5e5e5',
              }}>
                <X style={{ width: 14, height: 14 }} />
              </button>
            </motion.div>
          ))}
        </div>

        {/* Add product */}
        {showInput ? (
          <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            <input
              value={newProduct}
              onChange={(e) => setNewProduct(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && add()}
              placeholder="product name..."
              autoFocus
              style={{
                flex: 1, padding: '10px 14px', background: '#0a0a0a',
                border: '1px solid #333', borderRadius: 8, color: '#e5e5e5',
                fontSize: 13, outline: 'none', fontFamily: "'JetBrains Mono', monospace",
              }}
            />
            <button onClick={add} style={{
              padding: '10px 16px', background: '#a3e635', color: '#000',
              border: 'none', borderRadius: 8, fontWeight: 700, fontSize: 12, cursor: 'pointer',
            }}>add</button>
          </div>
        ) : (
          <button onClick={() => setShowInput(true)} style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: 'none', border: 'none', color: '#666',
            fontSize: 12, cursor: 'pointer', marginBottom: 20, padding: 0,
            fontFamily: "'JetBrains Mono', monospace",
          }}>
            <Plus style={{ width: 14, height: 14 }} /> add_product
          </button>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={onBack} style={{
            padding: '12px 20px', background: '#0a0a0a', color: '#999',
            border: '1px solid #222', borderRadius: 8, fontSize: 13,
            cursor: 'pointer', fontFamily: "'JetBrains Mono', monospace",
          }}>back</button>
          <button
            onClick={() => onConfirm(selected)}
            disabled={selected.length === 0}
            style={{
              flex: 1, padding: '12px 20px',
              background: selected.length > 0 ? '#a3e635' : '#222',
              color: selected.length > 0 ? '#000' : '#666',
              border: 'none', borderRadius: 8, fontWeight: 700, fontSize: 13,
              cursor: selected.length > 0 ? 'pointer' : 'not-allowed',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            analyze {selected.length} product{selected.length !== 1 ? 's' : ''}
            <ArrowRight style={{ width: 14, height: 14 }} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
