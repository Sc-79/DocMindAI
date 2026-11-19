
from pathlib import Path
from tempfile import NamedTemporaryFile

from fastapi import APIRouter, File, HTTPException, UploadFile

from app.document.pdf_parser import extract_pdf_text
from app.llm.extraction import extract_invoice_data


router = APIRouter(
    prefix="/api/v1/documents",
    tags=["Documents"]
)

MAX_FILE_SIZE = 10 * 1024 * 1024


@router.post("/extract-invoice")
async def extract_invoice(file: UploadFile = File(...)):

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

    temp_path = None

    try:
        with NamedTemporaryFile(
            suffix=".pdf",
            delete=False
        ) as temp_file:
            temp_file.write(content)
            temp_path = Path(temp_file.name)

        extracted_text = extract_pdf_text(str(temp_path))

        if not extracted_text.strip():
            raise HTTPException(
                status_code=422,
                detail="No readable text found in PDF."
            )

        invoice_data = extract_invoice_data(extracted_text)

        return {
            "success": True,
            "filename": file.filename,
            "invoice": invoice_data
        }

    except HTTPException:
        raise

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Invoice extraction failed: {str(exc)}"
        ) from exc

    finally:
        if temp_path:
            temp_path.unlink(missing_ok=True)

        await file.close()
