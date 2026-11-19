
from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_health_endpoint():
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_root_endpoint():
    response = client.get("/")

    assert response.status_code == 200
    assert response.json()["message"] == "Welcome to DocMind AI"


def test_reject_non_pdf_file():
    response = client.post(
        "/api/v1/documents/extract-invoice",
        files={
            "file": (
                "sample.txt",
                b"This is not a PDF",
                "text/plain"
            )
        }
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Only PDF files are supported."

def test_reject_empty_file():
    response = client.post(
        "/api/v1/documents/extract-invoice",
        files={
            "file": (
                "empty.pdf",
                b"",
                "application/pdf"
            )
        }
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Uploaded file is empty."

def test_reject_oversized_file():
    oversized_content = b"A" * (10 * 1024 * 1024 + 1)

    response = client.post(
        "/api/v1/documents/extract-invoice",
        files={
            "file": (
                "large.pdf",
                oversized_content,
                "application/pdf"
            )
        }
    )

    assert response.status_code == 413
    assert response.json()["detail"] == "File exceeds the 10 MB limit."

from types import SimpleNamespace

import app.api.routes.rag as rag_route


def test_rag_question_answering_endpoint(monkeypatch):
    fake_store = SimpleNamespace(
        index=SimpleNamespace(ntotal=1)
    )

    expected_result = {
        "answer": "The total invoice amount is INR 45000 [Source 1].",
        "sources": [
            {
                "document_id": "test-document-id",
                "filename": "sample_invoice.pdf",
                "chunk_id": 0,
                "similarity_score": 0.65,
            }
        ],
        "grounded": True,
    }

    monkeypatch.setattr(
        rag_route.FAISSVectorStore,
        "load",
        lambda directory: fake_store,
    )

    monkeypatch.setattr(
        rag_route.RAGAnswerEngine,
        "answer",
        lambda self, question, top_k: expected_result,
    )

    response = client.post(
        "/api/v1/documents/ask",
        json={
            "question": "What is the total invoice amount?",
            "top_k": 3,
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert data["success"] is True
    assert data["question"] == "What is the total invoice amount?"
    assert "INR 45000" in data["answer"]
    assert len(data["sources"]) == 1
    assert data["grounded"] is True

import app.api.routes.rag as rag_route


def test_ingest_reject_non_pdf():
    response = client.post(
        "/api/v1/documents/ingest",
        files={
            "file": ("sample.txt", b"Not a PDF", "text/plain")
        },
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Only PDF files are supported."


def test_ingest_reject_empty_file():
    response = client.post(
        "/api/v1/documents/ingest",
        files={
            "file": ("empty.pdf", b"", "application/pdf")
        },
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Uploaded file is empty."


def test_ingest_pdf_success(monkeypatch, tmp_path):

    class FakeIngestion:
        def __init__(self, vector_store=None):
            self.vector_store = vector_store

        def ingest_pdf(self, pdf_path):
            return {
                "success": True,
                "document_id": "test-document-id",
                "filename": "test_invoice.pdf",
                "total_chunks": 1,
                "total_vectors": 1,
            }

        def save(self, directory):
            return None

    monkeypatch.setattr(
        rag_route,
        "DocumentIngestion",
        FakeIngestion,
    )

    monkeypatch.setattr(
        rag_route,
        "VECTORSTORE_DIR",
        tmp_path / "vectorstore",
    )

    monkeypatch.setattr(
        rag_route,
        "RAW_DIR",
        tmp_path / "raw",
    )

    response = client.post(
        "/api/v1/documents/ingest",
        files={
            "file": (
                "test_invoice.pdf",
                b"Fake PDF content",
                "application/pdf",
            )
        },
    )

    assert response.status_code == 200
    assert response.json()["success"] is True
    assert response.json()["document_id"] == "test-document-id"
    assert response.json()["total_chunks"] == 1
