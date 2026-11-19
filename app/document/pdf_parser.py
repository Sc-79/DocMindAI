from pathlib import Path
import pymupdf

from app.ocr.engine import extract_text


def extract_pdf_text(pdf_path: str) -> str:
    """Extract text from a PDF, using OCR for scanned pages."""

    path = Path(pdf_path)

    if not path.exists():
        raise FileNotFoundError(f"PDF not found: {path}")

    if path.suffix.lower() != ".pdf":
        raise ValueError("Only PDF files are supported")

    document = pymupdf.open(str(path))

    extracted_pages = []

    try:
        for page_number, page in enumerate(document):
            text = page.get_text().strip()

            if not text:
                pixmap = page.get_pixmap(dpi=200)
                image_path = (
                    path.parent / f"_ocr_page_{page_number}.png"
                )

                try:
                    pixmap.save(str(image_path))
                    text = extract_text(str(image_path))
                finally:
                    image_path.unlink(missing_ok=True)

            extracted_pages.append(text)

    finally:
        document.close()

    return "\n\n".join(extracted_pages)
