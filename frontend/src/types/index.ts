export interface VideoMetadata {
  video_id: string;
  title: string;
  description: string;
  thumbnail: string;
  view_count: number;
  comment_count: number;
  channel_title: string;
}

export interface Product {
  name: string;
  confidence: number;
}

export interface Comment {
  comment_id: string;
  text: string;
  author: string;
  likes: number;
  timestamp: string;
  product_assigned?: string;
}

export interface SentimentResult {
  comment_id: string;
  sentiment: 'positive' | 'negative' | 'neutral' | 'mixed';
  confidence: number;
  aspects: string[];
  key_phrases: string[];
}

export interface CommentWithSentiment {
  comment: Comment;
  sentiment: SentimentResult;
}

export interface ProductSummary {
  overall_sentiment: string;
  pros: string[];
  concerns: string[];
  key_takeaway: string;
}

export interface SentimentDistribution {
  positive: number;
  negative: number;
  neutral: number;
  mixed: number;
  total: number;
}

export interface AnalysisResult {
  video: VideoMetadata;
  products: Product[];
  sentiment_distribution: Record<string, SentimentDistribution>;
  top_positive: Record<string, CommentWithSentiment[]>;
  top_negative: Record<string, CommentWithSentiment[]>;
  summaries: Record<string, ProductSummary>;
  total_comments_analyzed: number;
}

export interface AnalysisProgress {
  step: string;
  progress_percent: number;
  message: string;
}

export type AnalysisStep = 'idle' | 'input' | 'products' | 'analyzing' | 'complete' | 'error';
