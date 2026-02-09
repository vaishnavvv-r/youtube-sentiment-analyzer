from typing import List, Dict
from collections import Counter
from app.models.schemas import (
    SentimentResult,
    SentimentDistribution,
    CommentWithSentiment,
    Comment,
)


def aggregate_sentiments(results: List[SentimentResult]) -> SentimentDistribution:
    """Calculate sentiment distribution from results."""
    counts = Counter(r.sentiment.value for r in results)
    return SentimentDistribution(
        positive=counts.get("positive", 0),
        negative=counts.get("negative", 0),
        neutral=counts.get("neutral", 0),
        mixed=counts.get("mixed", 0),
        total=len(results),
    )


def extract_top_comments(
    comments: List[Comment],
    results: List[SentimentResult],
    sentiment_type: str,
    n: int = 5,
) -> List[CommentWithSentiment]:
    """Get top N comments of a specific sentiment type, sorted by confidence."""
    comment_map = {c.comment_id: c for c in comments}
    filtered = [r for r in results if r.sentiment.value == sentiment_type]
    filtered.sort(key=lambda r: r.confidence, reverse=True)

    top = []
    for r in filtered[:n]:
        comment = comment_map.get(r.comment_id)
        if comment:
            top.append(CommentWithSentiment(comment=comment, sentiment=r))
    return top


def get_aspects_distribution(results: List[SentimentResult]) -> Dict[str, int]:
    """Count aspect mentions across all results."""
    aspects = Counter()
    for r in results:
        for aspect in r.aspects:
            aspects[aspect] += 1
    return dict(aspects.most_common(10))
