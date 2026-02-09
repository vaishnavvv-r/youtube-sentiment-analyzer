import { useState, useCallback, useRef } from 'react';
import { API_BASE, extractVideoInfo } from '../services/api';
import type { ExtractVideoResponse } from '../services/api';
import type {
  AnalysisProgress,
  AnalysisResult,
} from '../types';

type Step = 'idle' | 'extracting' | 'products' | 'analyzing' | 'complete' | 'error';

interface UseAnalyzerReturn {
  step: Step;
  extractData: ExtractVideoResponse | null;
  progress: AnalysisProgress | null;
  result: AnalysisResult | null;
  error: string | null;
  extractVideo: (url: string) => void;
  startAnalysis: (url: string, products: string[]) => void;
  reset: () => void;
}

export function useAnalyzer(): UseAnalyzerReturn {
  const [step, setStep] = useState<Step>('idle');
  const [extractData, setExtractData] = useState<ExtractVideoResponse | null>(null);
  const [progress, setProgress] = useState<AnalysisProgress | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setStep('idle');
    setExtractData(null);
    setProgress(null);
    setResult(null);
    setError(null);
  }, []);

  const extractVideo = useCallback(async (url: string) => {
    setStep('extracting');
    setError(null);
    try {
      const data = await extractVideoInfo(url);
      setExtractData(data);
      setStep('products');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to fetch video info';
      setError(msg);
      setStep('error');
    }
  }, []);

  const startAnalysis = useCallback(async (url: string, products: string[]) => {
    setStep('analyzing');
    setError(null);
    setProgress({ step: 'starting', progress_percent: 0, message: 'Starting analysis...' });

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch(`${API_BASE}/api/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, products }),
        signal: controller.signal,
      });

      if (!response.ok) throw new Error(`Server error: ${response.status}`);

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No response stream');

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        let eventType = '';
        for (const line of lines) {
          if (line.startsWith('event: ')) {
            eventType = line.slice(7).trim();
          } else if (line.startsWith('data: ') && eventType) {
            try {
              const data = JSON.parse(line.slice(6));
              if (eventType === 'progress') setProgress(data);
              else if (eventType === 'result') {
                setResult(data);
                setStep('complete');
              } else if (eventType === 'error') {
                setError(data.message);
                setStep('error');
              }
            } catch { /* skip malformed */ }
            eventType = '';
          }
        }
      }

      // If stream ended without result/error, check if we got a result
      // This handles the case where the last event is in the buffer
      if (buffer.trim()) {
        const lines = buffer.split('\n');
        let eventType = '';
        for (const line of lines) {
          if (line.startsWith('event: ')) eventType = line.slice(7).trim();
          else if (line.startsWith('data: ') && eventType) {
            try {
              const data = JSON.parse(line.slice(6));
              if (eventType === 'result') { setResult(data); setStep('complete'); }
              else if (eventType === 'error') { setError(data.message); setStep('error'); }
            } catch { /* skip */ }
          }
        }
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name !== 'AbortError') {
        setError(err.message || 'Analysis failed');
        setStep('error');
      }
    }
  }, []);

  return { step, extractData, progress, result, error, extractVideo, startAnalysis, reset };
}
