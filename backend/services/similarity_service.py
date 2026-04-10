import logging

from config import settings
from services.embedding_service import EmbeddingService

logger = logging.getLogger(__name__)


class SimilarityService:
    def __init__(self, embedding_service: EmbeddingService):
        self.emb = embedding_service
        self.dup_threshold = settings.similarity_duplicate_threshold  # 0.90

    def find_similar(
        self, garment_id: str, tags: dict, garment_meta: dict, n: int = 5
    ) -> dict:
        """
        Find similar garments on upload.
        Returns: {similar: [...], possible_duplicates: [...]}
        """
        tag_text = self.emb._tags_to_text(tags, garment_meta)

        try:
            results = self.emb.query_similar(tag_text, n_results=n + 1)
        except Exception as e:
            # ChromaDB returns error if collection is empty
            logger.warning("Similarity query failed (likely empty collection): %s", e)
            return {"similar": [], "possible_duplicates": []}

        similar, duplicates = [], []
        ids = results.get("ids", [[]])[0]
        distances = results.get("distances", [[]])[0]
        metadatas = results.get("metadatas", [[]])[0]

        for i, (doc_id, distance) in enumerate(zip(ids, distances)):
            if doc_id == garment_id:
                continue
            score = round(1 - distance, 3)  # ChromaDB cosine returns distance
            entry = {
                "garment_id": doc_id,
                "similarity_score": score,
                "style_number": metadatas[i].get("style_number", ""),
                "metadata": metadatas[i],
            }
            if score >= self.dup_threshold:
                duplicates.append(entry)
            else:
                similar.append(entry)

        return {"similar": similar[:3], "possible_duplicates": duplicates}
