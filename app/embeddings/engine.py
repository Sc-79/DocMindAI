
from functools import lru_cache
from sentence_transformers import SentenceTransformer
import numpy as np


MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"


@lru_cache(maxsize=1)
def load_embedding_model() -> SentenceTransformer:
    """Load and cache the embedding model."""
    return SentenceTransformer(MODEL_NAME)


def generate_embeddings(texts: list[str]) -> np.ndarray:
    """Convert text into normalized semantic vectors."""

    if not texts:
        raise ValueError("Input texts cannot be empty")

    if not all(isinstance(text, str) and text.strip() for text in texts):
        raise ValueError("Every input must be a non-empty string")

    model = load_embedding_model()

    embeddings = model.encode(
        texts,
        convert_to_numpy=True,
        normalize_embeddings=True,
        show_progress_bar=False
    )

    return embeddings.astype(np.float32)


def get_embedding_dimension() -> int:
    """Return the embedding vector dimension."""
    return load_embedding_model().get_sentence_embedding_dimension()
