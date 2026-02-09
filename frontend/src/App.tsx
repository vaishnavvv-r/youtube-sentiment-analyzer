import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAnalyzer } from './hooks/useAnalyzer';
import URLInput from './components/URLInput';
import Loader from './components/Loader';
import ProductSelector from './components/ProductSelector';
import AnalysisProgress from './components/AnalysisProgress';
import SentimentDashboard from './components/SentimentDashboard';
import { AlertCircle, RotateCcw } from 'lucide-react';

function App() {
  const { step, extractData, progress, result, error, extractVideo, startAnalysis, reset } = useAnalyzer();
  const [url, setUrl] = useState('');

  const handleURL = (u: string) => {
    setUrl(u);
    extractVideo(u);
  };

  const handleConfirm = (products: string[]) => {
    startAnalysis(url, products);
  };

  const handleReset = () => {
    setUrl('');
    reset();
  };

  return (
    <div style={{ minHeight: '100vh', background: '#050505' }}>
      {/* Top accent */}
      <div style={{ height: 2, background: 'linear-gradient(90deg, #a3e635, #f97316, #a3e635)' }} />

      <div style={{ padding: '48px 24px' }}>
        <AnimatePresence mode="wait">
          {/* Step 1: URL Input */}
          {step === 'idle' && (
            <motion.div key="input" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -20 }}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '70vh' }}>
              <URLInput onSubmit={handleURL} isLoading={false} />
            </motion.div>
          )}

          {/* Step 2: Loading video info */}
          {step === 'extracting' && (
            <motion.div key="extracting" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Loader
                message="extracting video info..."
                submessage="fetching metadata, transcript & detecting products"
              />
            </motion.div>
          )}

          {/* Step 3: Product selection */}
          {step === 'products' && extractData && (
            <motion.div key="products" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -20 }}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
              <ProductSelector
                video={extractData.video}
                products={extractData.products}
                onConfirm={handleConfirm}
                onBack={handleReset}
              />
            </motion.div>
          )}

          {/* Step 4: Analysis in progress */}
          {step === 'analyzing' && progress && (
            <motion.div key="analyzing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -20 }}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
              <AnalysisProgress progress={progress} />
            </motion.div>
          )}

          {/* Step 5: Results */}
          {step === 'complete' && result && (
            <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <SentimentDashboard result={result} onReset={handleReset} />
            </motion.div>
          )}

          {/* Error */}
          {step === 'error' && (
            <motion.div key="error" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
              <div style={{
                background: '#111', border: '1px solid rgba(239,68,68,0.3)',
                borderRadius: 12, padding: 40, maxWidth: 440, textAlign: 'center',
              }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 8,
                  background: 'rgba(239,68,68,0.1)', display: 'inline-flex',
                  alignItems: 'center', justifyContent: 'center', marginBottom: 16,
                }}>
                  <AlertCircle style={{ width: 20, height: 20, color: '#ef4444' }} />
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>error</h3>
                <p style={{ fontSize: 13, color: '#888', marginBottom: 24, lineHeight: 1.5 }}>{error}</p>
                <button onClick={handleReset} style={{
                  display: 'inline-flex', alignItems: 'center', gap: 8,
                  padding: '10px 24px', borderRadius: 8,
                  background: '#a3e635', color: '#000',
                  border: 'none', fontWeight: 700, fontSize: 13, cursor: 'pointer',
                  fontFamily: "'JetBrains Mono', monospace",
                }}>
                  <RotateCcw style={{ width: 14, height: 14 }} /> try_again
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default App;
