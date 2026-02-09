import asyncio
from langchain_groq import ChatGroq
from langchain.prompts import ChatPromptTemplate
from typing import List, Dict, Any
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type
from app.config import settings
from app.models.schemas import Product, SentimentResult, Comment
from app.utils.json_parser import parse_json_array, parse_output
from app.utils.helpers import chunk_list


# Retry decorator for rate-limited calls
def llm_retry():
    return retry(
        stop=stop_after_attempt(5),
        wait=wait_exponential(multiplier=2, min=3, max=30),
        retry=retry_if_exception_type(Exception),
        reraise=True,
    )


class LLMService:
    def __init__(self):
        self.llm = ChatGroq(
            model=settings.LLM_MODEL,
            temperature=settings.LLM_TEMPERATURE,
            max_tokens=settings.LLM_MAX_TOKENS,
            groq_api_key=settings.GROQ_API_KEY,
        )

    @llm_retry()
    async def _invoke(self, prompt: ChatPromptTemplate, params: dict) -> str:
        """Invoke LLM with automatic retry on rate limits."""
        chain = prompt | self.llm
        response = await chain.ainvoke(params)
        return response.content

    async def extract_products(
        self, title: str, description: str, transcript: str = "",
        sample_comments: str = ""
    ) -> List[Product]:
        """Extract products from all available context."""
        context_parts = [f"Video Title: {title}"]
        if description:
            context_parts.append(f"Video Description (first 500 chars): {description[:500]}")
        if transcript:
            context_parts.append(f"Video Transcript (first 3000 chars):\n{transcript[:3000]}")
        if sample_comments:
            context_parts.append(f"Sample Comments:\n{sample_comments}")
        context = "\n\n".join(context_parts)

        prompt = ChatPromptTemplate.from_template(
            """You are a product identification expert. A YouTube video reviews or compares products.
Your job is to extract the SPECIFIC product names (brand + model).

{context}

CRITICAL RULES:
1. Extract SPECIFIC product names: brand + model like "Realme P3 Pro", "Samsung Galaxy S24 FE", "iPhone 16"
2. NEVER return the video title itself as a product
3. NEVER return generic categories like "best phones under 20000" or "budget phones"
4. Look for brand names: Samsung, Apple, Xiaomi, Realme, OnePlus, Oppo, Vivo, Google, Nothing, Motorola, etc.
5. Look in transcript and comments for specific model names being discussed
6. Return 1-10 products maximum

Return ONLY a JSON array (no other text):
[{{"name": "Brand Model", "confidence": 0.95}}]

If truly no specific products are identifiable, return: []"""
        )

        content = await self._invoke(prompt, {"context": context})
        results = parse_json_array(content, Product)

        title_lower = title.lower().strip()
        products = []
        for r in results:
            p = Product(**r) if isinstance(r, dict) else r
            name_lower = p.name.lower().strip()
            # Filter out video titles and generic terms
            if (len(p.name) > 3
                and name_lower != title_lower
                and "best phone" not in name_lower
                and "under" not in name_lower
                and "budget" not in name_lower):
                products.append(p)
        return products

    async def assign_comments_to_products(
        self, comments: List[Comment], products: List[Product]
    ) -> List[Dict[str, Any]]:
        """Map comments to products they discuss."""
        if len(products) <= 1:
            product_name = products[0].name if products else "the product"
            return [
                {"comment_id": c.comment_id, "product": product_name}
                for c in comments
            ]

        product_names = [p.name for p in products]
        batches = chunk_list(comments, settings.BATCH_SIZE)
        all_assignments = []

        for batch in batches:
            comments_text = "\n".join(
                [f"[{c.comment_id}]: {c.text[:200]}" for c in batch]
            )

            prompt = ChatPromptTemplate.from_template(
                """Assign each comment to the product it discusses most.
Products: {products}

Comments:
{comments}

Return a JSON array:
[{{"comment_id": "...", "product": "Product Name"}}]

If a comment is general (not about a specific product), assign it to the most relevant one.
Return ONLY the JSON array."""
            )

            content = await self._invoke(prompt, {
                "products": ", ".join(product_names),
                "comments": comments_text,
            })
            results = parse_json_array(content)
            all_assignments.extend(results)
            await asyncio.sleep(2)  # Rate limit delay

        return all_assignments

    async def analyze_sentiment_batch(
        self, comments: List[Comment], product_name: str
    ) -> List[SentimentResult]:
        """Batch sentiment analysis on comments."""
        batches = chunk_list(comments, settings.BATCH_SIZE)
        all_results = []

        for batch in batches:
            comments_text = "\n".join(
                [f"[{c.comment_id}]: {c.text[:200]}" for c in batch]
            )

            prompt = ChatPromptTemplate.from_template(
                """Analyze these YouTube comments for sentiment about: {product_name}

Comments:
{comments}

For each comment, return JSON:
[{{
  "comment_id": "...",
  "sentiment": "positive|negative|neutral|mixed",
  "confidence": 0.0-1.0,
  "aspects": ["quality", "price", "features", "performance", "reliability"],
  "key_phrases": ["phrase1", "phrase2"]
}}]

Sentiment definitions:
- positive: Recommends product, satisfaction expressed
- negative: Problems, regrets, disappointment
- neutral: Factual questions or statements
- mixed: Both pros and cons mentioned

Return ONLY the JSON array."""
            )

            content = await self._invoke(prompt, {
                "product_name": product_name,
                "comments": comments_text,
            })
            results = parse_json_array(content, SentimentResult)
            for r in results:
                if isinstance(r, dict):
                    all_results.append(SentimentResult(**r))
                else:
                    all_results.append(r)

            await asyncio.sleep(3)  # Rate limit delay between batches

        return all_results

    async def generate_summary(
        self, product_name: str, sentiment_data: Dict[str, Any],
        comments: List[Comment] = None,
    ) -> Dict[str, Any]:
        """Generate a final summary for a product based on actual comments and sentiment stats."""
        # Build a sample of actual comments for the LLM to summarize
        comment_sample = ""
        if comments:
            # Take up to 30 representative comments (mix of lengths), truncated
            sample = sorted(comments, key=lambda c: c.likes, reverse=True)[:30]
            comment_lines = [f"- {c.text[:200]}" for c in sample]
            comment_sample = "\n".join(comment_lines)

        prompt = ChatPromptTemplate.from_template(
            """You are an expert product review analyst. Summarize the YouTube comment sentiment for "{product_name}".

SENTIMENT STATISTICS:
- Total comments analyzed: {total}
- Positive: {positive_count} ({positive_percent} percent)
- Negative: {negative_count} ({negative_percent} percent)
- Neutral: {neutral_count}
- Mixed: {mixed_count}

TOP ASPECTS MENTIONED:
{aspects_distribution}

SAMPLE COMMENTS FROM VIEWERS:
{comment_sample}

Based on the statistics AND the actual comments above, generate a detailed summary.

You MUST return ONLY a valid JSON object in this exact format (no extra text before or after):
{{"overall_sentiment": "Write 2-3 sentences summarizing what viewers think about this product based on their comments. Reference specific opinions from the comments.", "pros": ["specific pro 1 mentioned in comments", "specific pro 2", "specific pro 3"], "concerns": ["specific concern 1 from comments", "specific concern 2", "specific concern 3"], "key_takeaway": "One sentence capturing the overall viewer consensus"}}"""
        )

        content = await self._invoke(prompt, {
            "product_name": product_name,
            "total": sentiment_data.get("total", 0),
            "positive_count": sentiment_data.get("positive_count", 0),
            "positive_percent": sentiment_data.get("positive_percent", 0),
            "negative_count": sentiment_data.get("negative_count", 0),
            "negative_percent": sentiment_data.get("negative_percent", 0),
            "neutral_count": sentiment_data.get("neutral_count", 0),
            "mixed_count": sentiment_data.get("mixed_count", 0),
            "aspects_distribution": sentiment_data.get("aspects_distribution", "No aspects identified"),
            "comment_sample": comment_sample if comment_sample else "No comments available",
        })
        result = parse_output(content)
        if result and isinstance(result, dict):
            # Ensure all required keys exist
            result.setdefault("overall_sentiment", "")
            result.setdefault("pros", [])
            result.setdefault("concerns", [])
            result.setdefault("key_takeaway", "")
            return result
        return {
            "overall_sentiment": f"Analysis of {sentiment_data.get('total', 0)} comments shows "
            f"{sentiment_data.get('positive_count', 0)} positive and "
            f"{sentiment_data.get('negative_count', 0)} negative responses.",
            "pros": ["Users expressed positive sentiment"],
            "concerns": ["Some users raised concerns"],
            "key_takeaway": f"{product_name} received mixed feedback from viewers.",
        }
