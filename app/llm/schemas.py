from pydantic import BaseModel, Field, ConfigDict


class InvoiceData(BaseModel):
    model_config = ConfigDict(extra="forbid")

    invoice_number: str = Field(min_length=1)
    customer_name: str = Field(min_length=1)
    invoice_date: str = Field(min_length=1)
    total_amount: float = Field(gt=0)
    currency: str = Field(min_length=3, max_length=3)
    payment_status: str = Field(min_length=1)
    