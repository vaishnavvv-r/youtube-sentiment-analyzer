from pydantic import BaseModel, Field
from typing import List, Optional, Dict
from enum import Enum


class SentimentType(str, Enum):
    POSITIVE = "positive"
    NEGATIVE = "negative"
    NEUTRAL = "neutral"
    MIXED = "mixed"


class VideoMetadata(BaseModel):
    video_id: str
    title: str
    description: str
    thumbnail: str = ""
    view_count: int = 0
    comment_count: int = 0
    channel_title: str = ""


class Product(BaseModel):
    name: str
    confidence: float = Field(ge=0.0, le=1.0, default=0.0)


class Comment(BaseModel):
    comment_id: str
    text: str
    author: str = ""
    likes: int = 0
    timestamp: str = ""
    product_assigned: Optional[str] = None


class SentimentResult(BaseModel):
    comment_id: str
    sentiment: SentimentType
    confidence: float = Field(ge=0.0, le=1.0, default=0.0)
    aspects: List[str] = []
    key_phrases: List[str] = []


class CommentWithSentiment(BaseModel):
    comment: Comment
    sentiment: SentimentResult


class ProductSummary(BaseModel):
    overall_sentiment: str = ""
    pros: List[str] = []
    concerns: List[str] = []
    key_takeaway: str = ""


class SentimentDistribution(BaseModel):
    positive: int = 0
    negative: int = 0
    neutral: int = 0
    mixed: int = 0
    total: int = 0

    @property
    def positive_percent(self) -> float:
        return round((self.positive / self.total) * 100, 1) if self.total > 0 else 0

    @property
    def negative_percent(self) -> float:
        return round((self.negative / self.total) * 100, 1) if self.total > 0 else 0


class AnalysisResult(BaseModel):
    video: VideoMetadata
    products: List[Product] = []
    sentiment_distribution: Dict[str, SentimentDistribution] = {}
    top_positive: Dict[str, List[CommentWithSentiment]] = {}
    top_negative: Dict[str, List[CommentWithSentiment]] = {}
    summaries: Dict[str, ProductSummary] = {}
    total_comments_analyzed: int = 0


class AnalyzeRequest(BaseModel):
    url: str
    products: Optional[List[str]] = None


class ExtractVideoRequest(BaseModel):
    url: str


class AnalysisProgress(BaseModel):
    step: str
    progress_percent: int = 0
    message: str = ""
