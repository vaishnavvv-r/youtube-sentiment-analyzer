import httpx
from typing import List, Dict, Any, Optional
from app.config import settings


class AugmentationService:
    """Web search augmentation for videos with few comments."""

    def __init__(self):
        self.api_key = settings.SERPAPI_KEY

    @property
    def is_available(self) -> bool:
        return bool(self.api_key)

    async def search_product_reviews(self, product_name: str) -> List[Dict[str, Any]]:
        """Search for product reviews using SerpAPI."""
        if not self.is_available:
            return []

        async with httpx.AsyncClient() as client:
            response = await client.get(
                "https://serpapi.com/search",
                params={
                    "q": f"{product_name} review",
                    "api_key": self.api_key,
                    "engine": "google",
                    "num": 10,
                },
                timeout=15.0,
            )
            if response.status_code == 200:
                data = response.json()
                return data.get("organic_results", [])
        return []

    def extract_review_snippets(self, search_results: List[Dict[str, Any]]) -> List[str]:
        """Extract review text snippets from search results."""
        snippets = []
        for result in search_results:
            snippet = result.get("snippet", "")
            if snippet:
                snippets.append(snippet)
        return snippets
