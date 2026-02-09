import axios from 'axios';
import type { VideoMetadata, Product } from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const api = axios.create({ baseURL: API_BASE, timeout: 60000 });

export interface ExtractVideoResponse {
  video: VideoMetadata;
  products: Product[];
  has_transcript: boolean;
}

export async function extractVideoInfo(url: string): Promise<ExtractVideoResponse> {
  const response = await api.post('/api/extract-video', { url });
  return response.data;
}

export { API_BASE };
