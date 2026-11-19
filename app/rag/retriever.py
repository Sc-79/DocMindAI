
from app.embeddings.engine import generate_embeddings
from app.vectorstore.faiss_store import FAISSVectorStore


class DocumentRetriever:
    """Retrieve relevant document chunks using semantic similarity."""

    def __init__(self, vector_store: FAISSVectorStore):
        self.vector_store = vector_store

    def retrieve(
        self,
        query: str,
        top_k: int = 3,
        min_score: float = 0.0
    ) -> list[dict]:

        if not query or not query.strip():
            raise ValueError("Query cannot be empty")

        if top_k <= 0:
            raise ValueError("top_k must be positive")

        if not -1.0 <= min_score <= 1.0:
            raise ValueError("min_score must be between -1 and 1")

        query_embedding = generate_embeddings([query])

        results = self.vector_store.search(
            query_embedding,
            top_k=top_k
        )

        filtered_results = [
            result
            for result in results
            if result["score"] >= min_score
        ]

        return filtered_results
