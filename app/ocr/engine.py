from pathlib import Path

import cv2
import pytesseract

TESSERACT_PATH = Path(
    r"C:\Program Files\Tesseract-OCR\tesseract.exe"
)

if TESSERACT_PATH.exists():
    pytesseract.pytesseract.tesseract_cmd = str(TESSERACT_PATH)


def extract_text(image_path: str) -> str:
    """Extract text from an image using Tesseract OCR."""

    path = Path(image_path)

    if not path.exists():
        raise FileNotFoundError(f"Image not found: {path}")

    image = cv2.imread(str(path))

    if image is None:
        raise ValueError("Unable to read image file")

    grayscale = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

    processed = cv2.threshold(
        grayscale,
        0,
        255,
        cv2.THRESH_BINARY + cv2.THRESH_OTSU
    )[1]

    text = pytesseract.image_to_string(
        processed,
        lang="eng"
    )

    return text.strip()
