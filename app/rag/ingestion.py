
import hashlib

from pathlib import Path
from uuid import uuid4

from app.document.pdf_parser import extract_pdf_text
from app.rag.chunker import chunk_text
from app.embeddings.engine import generate_embeddings
from app.vectorstore.faiss_store import FAISSVectorStore


class DocumentIngestion:
    """Process PDF documents and store searchable chunks."""

    def __init__(
        self,
        vector_store: FAISSVectorStore | None = None
    ):
        self.vector_store = vector_store or FAISSVectorStore(
            dimension=384
        )

    def ingest_pdf(self, pdf_path: str) -> dict:

        path = Path(pdf_path)

        # 1. Validate file existence
        if not path.exists():
            raise FileNotFoundError(
                f"Document not found: {path}"
            )

        # 2. Validate file extension
        if path.suffix.lower() != ".pdf":
            raise ValueError(
                "Only PDF files are supported"
            )

        # 3. Generate SHA-256 document fingerprint
        document_hash = hashlib.sha256(
            path.read_bytes()
        ).hexdigest()

        # 4. Check for duplicate documents
        for existing_metadata in self.vector_store.metadata:

            if existing_metadata.get("document_hash") == document_hash:

                return {
                    "success": True,
                    "duplicate": True,
                    "message": "Document already exists in the vector store.",
                    "document_id": existing_metadata["document_id"],
                    "filename": existing_metadata["filename"],
                    "total_chunks": 0,
                    "total_vectors": self.vector_store.index.ntotal
                }

        # 5. Extract PDF text
        raw_text = extract_pdf_text(str(path))

        if not raw_text.strip():
            raise ValueError(
                "No readable text found in PDF"
            )

        # 6. Split text into chunks
        chunks = chunk_text(
            raw_text,
            chunk_size=500,
            overlap=100
        )

        if not chunks:
            raise ValueError(
                "Document produced no chunks"
            )

        # 7. Generate embeddings
        embeddings = generate_embeddings(chunks)

        # 8. Generate unique document ID
        document_id = str(uuid4())

        # 9. Prepare document metadata
        metadata = [
            {
                "document_id": document_id,
                "document_hash": document_hash,
                "filename": path.name,
                "chunk_id": index,
                "text": chunk
            }
            for index, chunk in enumerate(chunks)
        ]

        # 10. Store vectors and metadata
        self.vector_store.add_vectors(
            embeddings,
            metadata
        )

        # 11. Return ingestion result
        return {
            "success": True,
            "duplicate": False,
            "message": "Document ingested successfully.",
            "document_id": document_id,
            "document_hash": document_hash,
            "filename": path.name,
            "total_chunks": len(chunks),
            "total_vectors": self.vector_store.index.ntotal
        }

    def save(
        self,
        directory: str = "data/processed/vectorstore"
    ):
        self.vector_store.save(directory)
