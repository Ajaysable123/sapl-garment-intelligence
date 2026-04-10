import base64
import json
import logging
from pathlib import Path

import openai

from config import settings
from prompts.tagging_prompt import TAGGING_PROMPT

logger = logging.getLogger(__name__)

_MIME_MAP = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
}


class TaggingService:
    def __init__(self):
        self.client = openai.AzureOpenAI(
            api_key=settings.azure_openai_api_key,
            azure_endpoint=settings.azure_openai_api_base,
            api_version=settings.azure_openai_api_version,
        )
        self.deployment = settings.azure_openai_deployment_name
        self.auto_threshold = settings.confidence_auto_save_threshold
        self.review_threshold = settings.confidence_review_threshold

    def _encode_image(self, image_path: str) -> tuple[str, str]:
        """Return (base64_data, mime_type)."""
        ext = Path(image_path).suffix.lower()
        mime = _MIME_MAP.get(ext, "image/jpeg")
        with open(image_path, "rb") as f:
            return base64.b64encode(f.read()).decode("utf-8"), mime

    async def tag_image(self, image_path: str) -> dict:
        """Send image to Azure GPT-5 Vision, return processed tags with confidence buckets."""
        b64, mime = self._encode_image(image_path)

        response = self.client.chat.completions.create(
            model=self.deployment,
            messages=[
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": TAGGING_PROMPT},
                        {
                            "type": "image_url",
                            "image_url": {"url": f"data:{mime};base64,{b64}"},
                        },
                    ],
                }
            ],
            response_format={"type": "json_object"},
            temperature=0.1,
            max_tokens=1500,
        )

        raw = json.loads(response.choices[0].message.content)
        return self._process_tags(raw)

    def _process_tags(self, raw: dict) -> dict:
        """Split tags into auto_save / needs_review / rejected based on confidence."""
        tags = raw.get("tags", {})
        result: dict = {
            "auto_save": {},
            "needs_review": {},
            "rejected": {},
            "notes": raw.get("tagging_notes", ""),
        }

        for field, data in tags.items():
            conf = float(data.get("confidence", 0))
            label = (
                "high" if conf >= 0.85
                else "medium" if conf >= 0.65
                else "low"
            )
            entry = {
                "value": data.get("value", ""),
                "confidence": conf,
                "confidence_label": label,
            }

            if conf >= self.auto_threshold:
                result["auto_save"][field] = entry
            elif conf >= self.review_threshold:
                result["needs_review"][field] = entry
            else:
                result["rejected"][field] = entry

        return result
