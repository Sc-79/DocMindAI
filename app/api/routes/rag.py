
from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, File, HTTPException, UploadFile
from pydantic import BaseModel, Field

from app.vectorstore.faiss_store import FAISSVectorStore
from app.rag.retriever import DocumentRetriever
from app.rag.answer import RAGAnswerEngine
from app.rag.ingestion import DocumentIngestion


router = APIRouter(
    prefix="/api/v1/documents",
    tags=["Document Intelligence"]
)

PROJECT_ROOT = Path(__file__).resolve().parents[3]

VECTORSTORE_DIR = (
    PROJECT_ROOT / "data" / "processed" / "vectorstore"
)

RAW_DIR = PROJECT_ROOT / "data" / "raw"

MAX_FILE_SIZE = 10 * 1024 * 1024


class QuestionRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)
    top_k: int = Field(default=3, ge=1, le=10)


@router.post("/ingest")
async def ingest_document(file: UploadFile = File(...)):

    if not file.filename or Path(file.filename).suffix.lower() != ".pdf":
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are supported."
        )

    content = await file.read()

    if not content:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty."
        )

    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="File exceeds the 10 MB limit."
        )

    raw_file_path = None

    try:
        RAW_DIR.mkdir(parents=True, exist_ok=True)

        safe_filename = Path(file.filename).name
        unique_filename = f"{uuid4().hex}_{safe_filename}"

        raw_file_path = RAW_DIR / unique_filename
        raw_file_path.write_bytes(content)

        VECTORSTORE_DIR.mkdir(parents=True, exist_ok=True)

        index_file = VECTORSTORE_DIR / "index.faiss"
        metadata_file = VECTORSTORE_DIR / "metadata.pkl"

        if index_file.exists() and metadata_file.exists():
            store = FAISSVectorStore.load(str(VECTORSTORE_DIR))
        elif index_file.exists() or metadata_file.exists():
            raise RuntimeError(
                "Vector store files are incomplete."
            )
        else:
            store = FAISSVectorStore(dimension=384)

        ingestion = DocumentIngestion(
            vector_store=store
        )

        result = ingestion.ingest_pdf(
            str(raw_file_path)
        )

        ingestion.save(str(VECTORSTORE_DIR))

        return {
            "success": True,
            "message": "Document ingested successfully.",
            **result
        }

    except (ValueError, FileNotFoundError) as exc:
        if raw_file_path:
            raw_file_path.unlink(missing_ok=True)

        raise HTTPException(
            status_code=422,
            detail=str(exc)
        ) from exc

    except HTTPException:
        if raw_file_path:
            raw_file_path.unlink(missing_ok=True)
        raise

    except Exception as exc:
        if raw_file_path:
            raw_file_path.unlink(missing_ok=True)

        raise HTTPException(
            status_code=500,
            detail=f"Document ingestion failed: {str(exc)}"
        ) from exc

    finally:
        await file.close()


@router.post("/ask")
async def ask_document(request: QuestionRequest):

    if not VECTORSTORE_DIR.exists():
        raise HTTPException(
            status_code=503,
            detail="No document index available. Ingest a document first."
        )

    try:
        store = FAISSVectorStore.load(str(VECTORSTORE_DIR))

        if store.index.ntotal == 0:
            raise HTTPException(
                status_code=404,
                detail="No document chunks found."
            )

        retriever = DocumentRetriever(store)
        rag_engine = RAGAnswerEngine(retriever)

        result = rag_engine.answer(
            question=request.question,
            top_k=request.top_k
        )

        return {
            "success": True,
            "question": request.question,
            **result
        }

    except HTTPException:
        raise

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Question answering failed: {str(exc)}"
        ) from exc
