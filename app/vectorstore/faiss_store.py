
from pathlib import Path
import pickle

import faiss
import numpy as np


class FAISSVectorStore:
    """FAISS vector store with separately persisted metadata."""

    def __init__(self, dimension: int = 384):
        if dimension <= 0:
            raise ValueError("Dimension must be positive")

        self.dimension = dimension
        self.index = faiss.IndexFlatIP(dimension)
        self.metadata = []

    def add_vectors(
        self,
        embeddings: np.ndarray,
        metadata: list[dict]
    ) -> None:
        embeddings = np.asarray(embeddings, dtype=np.float32)

        if embeddings.ndim != 2:
            raise ValueError("Embeddings must be a 2D array")

        if embeddings.shape[1] != self.dimension:
            raise ValueError("Embedding dimension mismatch")

        if len(embeddings) != len(metadata):
            raise ValueError("Each vector must have metadata")

        if not np.isfinite(embeddings).all():
            raise ValueError("Embeddings contain invalid values")

        if len(embeddings) == 0:
            return

        self.index.add(np.ascontiguousarray(embeddings))
        self.metadata.extend(metadata)

    def search(
        self,
        query_embedding: np.ndarray,
        top_k: int = 5
    ) -> list[dict]:
        if top_k <= 0:
            raise ValueError("top_k must be positive")

        if self.index.ntotal == 0:
            return []

        query = np.asarray(query_embedding, dtype=np.float32)

        if query.ndim == 1:
            query = query.reshape(1, -1)

        if query.shape != (1, self.dimension):
            raise ValueError("Query embedding dimension mismatch")

        if not np.isfinite(query).all():
            raise ValueError("Query embedding contains invalid values")

        scores, indices = self.index.search(
            np.ascontiguousarray(query),
            min(top_k, self.index.ntotal)
        )

        results = []

        for score, idx in zip(scores[0], indices[0]):
            if idx < 0:
                continue

            results.append({
                "score": float(score),
                "metadata": self.metadata[idx]
            })

        return results

    def save(self, directory: str) -> None:
        path = Path(directory)
        path.mkdir(parents=True, exist_ok=True)

        faiss.write_index(
            self.index,
            str(path / "index.faiss")
        )

        with open(path / "metadata.pkl", "wb") as file:
            pickle.dump(self.metadata, file)

    @classmethod
    def load(cls, directory: str):
        path = Path(directory)

        index_path = path / "index.faiss"
        metadata_path = path / "metadata.pkl"

        if not index_path.exists() or not metadata_path.exists():
            raise FileNotFoundError("FAISS index or metadata file not found")

        index = faiss.read_index(str(index_path))

        with open(metadata_path, "rb") as file:
            metadata = pickle.load(file)

        if index.ntotal != len(metadata):
            raise ValueError("Index and metadata count mismatch")

        store = cls(dimension=index.d)
        store.index = index
        store.metadata = metadata

        return store
