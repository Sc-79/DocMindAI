
import json

from app.llm.client import generate_response
from app.llm.schemas import InvoiceData


def extract_invoice_data(raw_text: str) -> dict:
    if not raw_text.strip():
        raise ValueError("Document text cannot be empty")

    prompt = f"""
You are an invoice data extraction system.

Extract the following fields from the invoice text:
- invoice_number
- customer_name
- invoice_date
- total_amount
- currency
- payment_status

Rules:
1. Return valid JSON only.
2. Do not invent missing information.
3. Use null for missing values.
4. total_amount must be a number.
5. currency must be a three-letter currency code.

Invoice text:
{raw_text}
"""

    response = generate_response(prompt)

    try:
        result = json.loads(response)
    except json.JSONDecodeError as exc:
        raise ValueError("LLM returned invalid JSON") from exc

    try:
        validated_invoice = InvoiceData.model_validate(result)
    except Exception as exc:
        raise ValueError(
            f"Invoice data validation failed: {exc}"
        ) from exc

    return validated_invoice.model_dump()
