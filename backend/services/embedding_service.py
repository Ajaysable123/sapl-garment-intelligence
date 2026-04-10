import logging

import chromadb
import openai

from config import settings

logger = logging.getLogger(__name__)


class EmbeddingService:
    def __init__(self):
        self.client = openai.AzureOpenAI(
            api_key=settings.azure_openai_embeddings_api_key,
            azure_endpoint=settings.azure_openai_embeddings_api_base,
            api_version=settings.azure_openai_embeddings_api_version,
        )
        self.deployment = settings.azure_openai_embeddings_deployment
        self.chroma = chromadb.PersistentClient(path=settings.chromadb_path)
        self.collection = self.chroma.get_or_create_collection(
            name="garment_embeddings",
            metadata={"hnsw:space": "cosine"},
        )

    def _tags_to_text(self, tags: dict, garment_meta: dict) -> str:
        """Serialize garment tags + meta to a rich text string for embedding."""
        parts = [
            f"garment_type: {tags.get('garment_type', '')}",
            f"subtype: {tags.get('garment_subtype', '')}",
            f"sleeve: {tags.get('sleeve_type', '')}",
            f"neckline: {tags.get('neckline', '')}",
            f"closure: {tags.get('closure_type', '')}",
            f"pattern: {tags.get('print_pattern', '')}",
            f"embellishment: {tags.get('embellishment', '')}",
            f"silhouette: {tags.get('silhouette_fit', '')}",
            f"length: {tags.get('length', '')}",
            f"color: {tags.get('color_family', '')}",
            f"fabric: {tags.get('fabric_visual_texture', '')}",
            f"design_dna: {tags.get('design_dna', '')}",
            f"description: {garment_meta.get('description', '')}",
            f"season: {garment_meta.get('season', 'AW26')}",
        ]
        return " | ".join(parts)

    def embed_garment(self, garment_id: str, tags: dict, garment_meta: dict) -> list:
        """Generate 1536-dim embedding and upsert into ChromaDB."""
        text = self._tags_to_text(tags, garment_meta)
        response = self.client.embeddings.create(model=self.deployment, input=text)
        embedding = response.data[0].embedding  # 1536-dim

        self.collection.upsert(
            ids=[garment_id],
            embeddings=[embedding],
            documents=[text],
            metadatas=[
                {
                    "style_number": garment_meta.get("style_number", ""),
                    "garment_type": tags.get("garment_type", ""),
                    "print_pattern": tags.get("print_pattern", ""),
                    "color_family": tags.get("color_family", ""),
                    "design_dna": tags.get("design_dna", ""),
                    "season": garment_meta.get("season", "AW26"),
                    "series_code": garment_meta.get("series_code", "unknown"),
                }
            ],
        )
        logger.info("Embedded garment %s (%d dims)", garment_id, len(embedding))
        return embedding

    def query_similar(
        self, query_text: str, n_results: int = 5, filters: dict | None = None
    ) -> dict:
        """Vector similarity search — used for NL search and duplicate detection."""
        response = self.client.embeddings.create(model=self.deployment, input=query_text)
        query_embedding = response.data[0].embedding
        return self.collection.query(
            query_embeddings=[query_embedding],
            n_results=n_results,
            where=filters if filters else None,
        )
