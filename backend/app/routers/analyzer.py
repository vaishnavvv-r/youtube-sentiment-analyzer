import json
import asyncio
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from typing import AsyncGenerator

from app.models.schemas import (
    AnalyzeRequest,
    ExtractVideoRequest,
    VideoMetadata,
    AnalysisProgress,
    Product,
    AnalysisResult,
    ProductSummary,
)
from app.services.youtube import YouTubeService
from app.services.llm_service import LLMService
from app.services.sentiment import (
    aggregate_sentiments,
    extract_top_comments,
    get_aspects_distribution,
)
from app.services.augmentation import AugmentationService
from app.config import settings

router = APIRouter(prefix="/api", tags=["analyzer"])


@router.get("/health")
async def health_check():
    return {"status": "ok"}


@router.post("/extract-video")
async def extract_video(request: ExtractVideoRequest):
    """Step 1: Get video metadata + detect products (quick call)."""
    yt = YouTubeService()
    metadata = yt.get_video_metadata(request.url)
    if not metadata:
        raise HTTPException(status_code=404, detail="Video not found or invalid URL")

    # Fetch transcript for product detection
    transcript = YouTubeService.get_transcript(metadata.video_id)

    # Fetch a small batch of comments for context
    sample_comments_list = yt.get_comments(metadata.video_id, max_results=20)
    sample_comments = "\n".join([c.text[:150] for c in sample_comments_list[:15]])

    # Extract products using LLM
    llm = LLMService()
    products = await llm.extract_products(
        metadata.title, metadata.description, transcript, sample_comments
    )

    return {
        "video": metadata.model_dump(),
        "products": [p.model_dump() for p in products],
        "has_transcript": bool(transcript),
    }


def sse_event(event: str, data: dict) -> str:
    """Format a Server-Sent Event."""
    return f"event: {event}\ndata: {json.dumps(data)}\n\n"


@router.post("/analyze")
async def analyze_video(request: AnalyzeRequest):
    """Step 2: Run full analysis with confirmed products (SSE stream)."""

    async def event_stream() -> AsyncGenerator[str, None]:
        try:
            # Step 1: Get metadata
            yield sse_event("progress", AnalysisProgress(
                step="metadata", progress_percent=5, message="Fetching video info..."
            ).model_dump())

            yt = YouTubeService()
            metadata = yt.get_video_metadata(request.url)
            if not metadata:
                yield sse_event("error", {"message": "Video not found or invalid URL"})
                return

            yield sse_event("metadata", metadata.model_dump())

            llm = LLMService()

            # Products are pre-confirmed from step 1
            if request.products and len(request.products) > 0:
                products = [Product(name=p, confidence=1.0) for p in request.products]
            else:
                products = [Product(name="General", confidence=0.5)]

            # Step 2: Fetch comments
            yield sse_event("progress", AnalysisProgress(
                step="comments", progress_percent=15, message="Collecting comments..."
            ).model_dump())

            comments = yt.get_comments(metadata.video_id, settings.MAX_COMMENTS)
            comments = YouTubeService.filter_spam_comments(comments)

            yield sse_event("progress", AnalysisProgress(
                step="comments", progress_percent=25,
                message=f"Found {len(comments)} comments"
            ).model_dump())

            # Step 3: Assign comments to products
            if len(products) > 1:
                yield sse_event("progress", AnalysisProgress(
                    step="mapping", progress_percent=30,
                    message="Mapping comments to products..."
                ).model_dump())

                assignments = await llm.assign_comments_to_products(comments, products)
                assignment_map = {a["comment_id"]: a["product"] for a in assignments}
                for comment in comments:
                    comment.product_assigned = assignment_map.get(
                        comment.comment_id, products[0].name
                    )
            else:
                for comment in comments:
                    comment.product_assigned = products[0].name

            # Step 4: Sentiment analysis per product
            result = AnalysisResult(
                video=metadata,
                products=products,
                total_comments_analyzed=len(comments),
            )

            progress_per_product = 50 // max(len(products), 1)
            for i, product in enumerate(products):
                base_progress = 35 + (i * progress_per_product)

                yield sse_event("progress", AnalysisProgress(
                    step="sentiment", progress_percent=base_progress,
                    message=f"Analyzing sentiment for {product.name}..."
                ).model_dump())

                product_comments = [
                    c for c in comments if c.product_assigned == product.name
                ]

                if not product_comments:
                    continue

                sentiments = await llm.analyze_sentiment_batch(
                    product_comments, product.name
                )

                distribution = aggregate_sentiments(sentiments)
                result.sentiment_distribution[product.name] = distribution
                result.top_positive[product.name] = extract_top_comments(
                    product_comments, sentiments, "positive", 5
                )
                result.top_negative[product.name] = extract_top_comments(
                    product_comments, sentiments, "negative", 5
                )

                # Step 5: Generate summary
                yield sse_event("progress", AnalysisProgress(
                    step="summary", progress_percent=base_progress + progress_per_product - 5,
                    message=f"Generating summary for {product.name}..."
                ).model_dump())

                aspects = get_aspects_distribution(sentiments)
                aspects_str = "\n".join(
                    [f"- {aspect}: {count}" for aspect, count in aspects.items()]
                ) if aspects else "- No specific aspects identified"

                summary_data = {
                    "total": distribution.total,
                    "positive_count": distribution.positive,
                    "positive_percent": distribution.positive_percent,
                    "negative_count": distribution.negative,
                    "negative_percent": distribution.negative_percent,
                    "neutral_count": distribution.neutral,
                    "mixed_count": distribution.mixed,
                    "aspects_distribution": aspects_str,
                }

                try:
                    summary = await llm.generate_summary(
                        product.name, summary_data, comments=product_comments
                    )
                    result.summaries[product.name] = ProductSummary(**summary)
                except Exception:
                    result.summaries[product.name] = ProductSummary(
                        overall_sentiment=f"Analysis of {distribution.total} comments shows "
                        f"{distribution.positive} positive, {distribution.negative} negative, "
                        f"and {distribution.neutral} neutral responses.",
                        pros=["Users express positive sentiment overall"],
                        concerns=["Some users raised concerns"],
                        key_takeaway=f"{product.name} received mostly {'positive' if distribution.positive > distribution.negative else 'mixed'} feedback.",
                    )

            # Step 6: Web augmentation if few comments
            if len(comments) < settings.MIN_COMMENTS_FOR_ANALYSIS:
                aug = AugmentationService()
                if aug.is_available:
                    yield sse_event("progress", AnalysisProgress(
                        step="augmentation", progress_percent=92,
                        message="Augmenting with web reviews..."
                    ).model_dump())
                    for product in products:
                        await aug.search_product_reviews(product.name)

            # Done
            yield sse_event("progress", AnalysisProgress(
                step="complete", progress_percent=100, message="Analysis complete!"
            ).model_dump())

            yield sse_event("result", result.model_dump())

        except Exception as e:
            yield sse_event("error", {"message": str(e)})

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
