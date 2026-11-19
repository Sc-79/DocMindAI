
from types import SimpleNamespace

import app.rag.ingestion as ingestion_module
from app.rag.ingestion import DocumentIngestion


class FakeVectorStore:

    def __init__(self):
        self.metadata = []
        self.index = SimpleNamespace(ntotal=0)

    def add_vectors(self, embeddings, metadata):
        self.metadata.extend(metadata)
        self.index.ntotal += len(metadata)


def test_duplicate_document_detection(monkeypatch, tmp_path):

    # Create a sample PDF file
    pdf_path = tmp_path / "test_invoice.pdf"
    pdf_path.write_bytes(b"Sample invoice PDF content")

    # Mock PDF extraction
    monkeypatch.setattr(
        ingestion_module,
        "extract_pdf_text",
        lambda path: "Invoice Number: INV-1001 Total: INR 5000"
    )

    # Mock text chunking
    monkeypatch.setattr(
        ingestion_module,
        "chunk_text",
        lambda text, chunk_size, overlap: [text]
    )

    # Mock embedding generation
    monkeypatch.setattr(
        ingestion_module,
        "generate_embeddings",
        lambda chunks: [[0.1] * 384]
    )

    store = FakeVectorStore()
    ingestion = DocumentIngestion(vector_store=store)

    # First ingestion
    first_result = ingestion.ingest_pdf(str(pdf_path))

    assert first_result["success"] is True
    assert first_result["duplicate"] is False
    assert store.index.ntotal == 1

    # Second ingestion of the same PDF
    second_result = ingestion.ingest_pdf(str(pdf_path))

    assert second_result["success"] is True
    assert second_result["duplicate"] is True
    assert second_result["document_id"] == first_result["document_id"]

    # Verify no additional vectors were added
    assert store.index.ntotal == 1
    assert len(store.metadata) == 1
