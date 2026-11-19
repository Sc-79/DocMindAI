
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.invoices import router as invoice_router
from app.api.routes.rag import router as rag_router


app = FastAPI(
    title="DocMind AI",
    description=(
        "AI-powered Document Intelligence, "
        "Invoice Extraction and RAG Platform"
    ),
    version="1.0.0",
)

# CORS configuration
ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API routers
app.include_router(invoice_router)
app.include_router(rag_router)


@app.get("/")
async def root():
    return {
        "message": "Welcome to DocMind AI",
        "status": "running",
    }


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "DocMind AI",
    }
