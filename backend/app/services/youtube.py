from googleapiclient.discovery import build
from typing import List, Optional
from youtube_transcript_api import YouTubeTranscriptApi
from app.config import settings
from app.models.schemas import VideoMetadata, Comment
from app.utils.helpers import extract_video_id


class YouTubeService:
    def __init__(self):
        self.youtube = build("youtube", "v3", developerKey=settings.YOUTUBE_API_KEY)

    def get_video_metadata(self, url: str) -> Optional[VideoMetadata]:
        """Fetch video metadata from YouTube URL."""
        video_id = extract_video_id(url)
        if not video_id:
            return None

        response = self.youtube.videos().list(
            part="snippet,statistics",
            id=video_id
        ).execute()

        if not response.get("items"):
            return None

        item = response["items"][0]
        snippet = item["snippet"]
        stats = item.get("statistics", {})

        return VideoMetadata(
            video_id=video_id,
            title=snippet.get("title", ""),
            description=snippet.get("description", ""),
            thumbnail=snippet.get("thumbnails", {}).get("high", {}).get("url", ""),
            view_count=int(stats.get("viewCount", 0)),
            comment_count=int(stats.get("commentCount", 0)),
            channel_title=snippet.get("channelTitle", ""),
        )

    def get_comments(self, video_id: str, max_results: int = 500) -> List[Comment]:
        """Fetch comments with pagination."""
        comments = []
        next_page_token = None

        while len(comments) < max_results:
            response = self.youtube.commentThreads().list(
                part="snippet",
                videoId=video_id,
                maxResults=min(100, max_results - len(comments)),
                pageToken=next_page_token,
                order="relevance",
                textFormat="plainText"
            ).execute()

            for item in response.get("items", []):
                snippet = item["snippet"]["topLevelComment"]["snippet"]
                comments.append(Comment(
                    comment_id=item["id"],
                    text=snippet.get("textDisplay", ""),
                    author=snippet.get("authorDisplayName", ""),
                    likes=snippet.get("likeCount", 0),
                    timestamp=snippet.get("publishedAt", ""),
                ))

            next_page_token = response.get("nextPageToken")
            if not next_page_token:
                break

        return comments

    @staticmethod
    def get_transcript(video_id: str) -> str:
        """Fetch video transcript. Returns empty string if unavailable."""
        try:
            transcript_list = YouTubeTranscriptApi.list_transcripts(video_id)
            # Try English first, then any available language
            try:
                transcript = transcript_list.find_transcript(['en'])
            except Exception:
                transcript = transcript_list.find_generated_transcript(['en'])

            entries = transcript.fetch()
            text = " ".join(entry.text for entry in entries)
            return text
        except Exception:
            return ""

    @staticmethod
    def filter_spam_comments(comments: List[Comment]) -> List[Comment]:
        """Basic spam filtering."""
        filtered = []
        for comment in comments:
            text = comment.text.lower()
            # Skip very short comments or likely spam
            if len(text) < 3:
                continue
            if text.count("http") > 2:
                continue
            if len(set(text)) < 5:  # Repetitive characters
                continue
            filtered.append(comment)
        return filtered
