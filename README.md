# DocMind AI
### Enterprise Document Intelligence & Retrieval-Augmented Generation (RAG) Platform

**Developed by:** Sourav Chongrey

DocMind AI is an AI-powered document intelligence platform designed to extract, process, understand, search, and retrieve information from PDF documents and scanned images.

It combines Optical Character Recognition (OCR), Large Language Models (LLMs), structured information extraction, semantic embeddings, vector search, and Retrieval-Augmented Generation (RAG) to make document interaction more intelligent and efficient.

---

## Table of Contents

1. Project Overview
2. Key Features
3. System Architecture
4. Technology Stack
5. Project Structure
6. Prerequisites
7. Installation and Setup
8. Environment Configuration
9. Running the Application
10. API Documentation
11. RAG Pipeline
12. Invoice Extraction
13. Testing
14. Sample Documents
15. Security Considerations
16. Current Limitations
17. Future Improvements
18. Contributing
19. License
20. Author

---

## 1. Project Overview

Traditional document processing often requires manually reading PDFs, extracting information, and searching through large amounts of text.

DocMind AI aims to simplify this process through AI-powered automation.

The platform supports:

- PDF document processing.
- Scanned document OCR.
- Image-based text extraction.
- LLM-powered information extraction.
- Structured JSON generation.
- Semantic text embeddings.
- FAISS vector similarity search.
- Document-grounded question answering.
- Source-aware RAG responses.
- Web-based document management interface.

The primary objective is to build a practical Document Intelligence application using modern AI and backend technologies.

## 2. Key Features

### Document Processing
- Upload PDF documents.
- Validate file type and file size.
- Extract text from digital PDFs.
- Process scanned PDFs using OCR fallback.
- Extract text from images.

### Optical Character Recognition (OCR)
- Tesseract OCR integration.
- OpenCV image preprocessing.
- Grayscale conversion.
- Otsu thresholding.
- OCR-based text extraction.

### LLM Processing
- Local LLM integration using Ollama.
- Qwen2.5:3b model support.
- Natural language processing.
- Structured information extraction.
- JSON output generation.
- Pydantic schema validation.

### Vector Search
- Sentence Transformers integration.
- all-MiniLM-L6-v2 embedding model.
- 384-dimensional text embeddings.
- FAISS vector indexing.
- Cosine-similarity-style retrieval using normalized embeddings and inner product.
- Document metadata management.

### Retrieval-Augmented Generation (RAG)
- Text chunking with overlap.
- Semantic retrieval.
- Context-based question answering.
- Source document references.
- Relevance filtering.
- Document-grounded response generation.

### Frontend
- React-based user interface.
- Dashboard.
- Document upload interface.
- AI Assistant interface.
- Data Extraction interface.
- Activity page.
- Settings page.
- API integration with FastAPI.

---

## 3. System Architecture

```text
        PDF / Image / Scanned Documents
                       |
                       v
               Document Upload API
                       |
                       v
                 File Validation
                       |
                       v
                OCR Processing
                  Tesseract
                  OpenCV
                       |
                       v
                 Text Extraction
                       |
                       v
                 LLM Processing
                       |
                       v
                Structured JSON
                       |
                       v
                 Text Chunking
                       |
                       v
                   Embeddings
                       |
                       v
                 FAISS Vector Store
                       |
                       v
                  RAG Retrieval
                       |
                       v
               AI Question Answering
                       |
                       v
                 FastAPI Backend
                       |
                       v
                 React Frontend
```

**Important:** OCR is used when image-based text extraction is required. Digital PDFs can be processed directly using PyMuPDF.

---

## 4. Technology Stack

| Category | Technology |
|---|---|
| Programming Language | Python |
| Backend Framework | FastAPI |
| Frontend | React |
| Frontend Language | TypeScript |
| Build Tool | Vite |
| PDF Processing | PyMuPDF |
| Image Processing | OpenCV |
| OCR Engine | Tesseract |
| OCR Integration | Pytesseract |
| LLM Runtime | Ollama |
| LLM Model | Qwen2.5:3b |
| Data Validation | Pydantic |
| Embedding Model | Sentence Transformers |
| Embedding Model Name | all-MiniLM-L6-v2 |
| Vector Database / Index | FAISS |
| HTTP Client | Requests |
| Testing | Pytest |
| API Testing | HTTPX |
| Version Control | Git |
| Package Management | pip and npm |

---

## 5. Project Structure

```text
DocMind-AI/
│
├── app/
│   ├── api/
│   │   └── routes/
│   │       ├── invoices.py
│   │       └── rag.py
│   │
│   ├── document/
│   │   └── pdf_parser.py
│   │
│   ├── embeddings/
│   │   └── engine.py
│   │
│   ├── llm/
│   │   ├── client.py
│   │   ├── extraction.py
│   │   └── schemas.py
│   │
│   ├── ocr/
│   │   └── engine.py
│   │
│   ├── rag/
│   │   ├── answer.py
│   │   ├── chunker.py
│   │   ├── ingestion.py
│   │   └── retriever.py
│   │
│   ├── vectorstore/
│   │   └── faiss_store.py
│   │
│   └── main.py
│
├── data/
│   └── sample/
│       ├── sample_invoice.pdf
│       └── sample_invoice.png
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.tsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.tsx
│   │
│   ├── package.json
│   └── vite.config.ts
│
├── tests/
│   ├── test_api.py
│   └── test_ingestion.py
│
├── .env.example
├── .gitignore
├── README.md
└── requirements.txt
```

---

## 6. Prerequisites

Install the following software before running the application:

- Python 3.14.3
- Node.js and npm
- Git
- Ollama
- Tesseract OCR

You also need sufficient disk space for the local language model and embedding model.

### Verify installations

```powershell
python --version
node --version
npm --version
git --version
ollama --version
```

Verify Tesseract:

```powershell
tesseract --version
```

---

## 7. Installation and Setup

### Step 1: Clone the repository

```powershell
git clone https://github.com/Sc-79/DocMindAI.git
```

Navigate into the project:

```powershell
cd DocMindAI
```

### Step 2: Create a Python virtual environment

```powershell
python -m venv .venv
```

Activate it:

```powershell
.\.venv\Scripts\Activate.ps1
```

### Step 3: Install backend dependencies

```powershell
python -m pip install --upgrade pip
pip install -r requirements.txt
```

### Step 4: Install frontend dependencies

```powershell
cd frontend
npm install
cd ..
```

### Step 5: Install the Ollama model

Install Ollama and download the model:

```powershell
ollama pull qwen2.5:3b
```

Verify the model:

```powershell
ollama list
```

### Step 6: Configure environment variables

Create a `.env` file in the project root.

```env
LLM_PROVIDER=ollama
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=qwen2.5:3b
```

Never commit your real `.env` file or private credentials to GitHub.

---

## 8. Running the Application

The backend and frontend run separately.

### Start Ollama

```powershell
ollama serve
```

If Ollama is already running as a background service, you do not need to start it again.

### Start FastAPI Backend

Open a PowerShell terminal in the project root:

```powershell
.\.venv\Scripts\Activate.ps1
uvicorn app.main:app --reload
```

Backend:

```text
http://127.0.0.1:8000
```

Swagger API documentation:

```text
http://127.0.0.1:8000/docs
```

Health endpoint:

```text
http://127.0.0.1:8000/health
```

### Start React Frontend

Open another terminal:

```powershell
cd frontend
npm run dev
```

Frontend:

```text
http://localhost:5173
```

---

## 9. API Documentation

The backend provides REST APIs through FastAPI.

### Health Check

```http
GET /
GET /health
```

### Invoice Extraction

```http
POST /api/v1/documents/extract-invoice
Content-Type: multipart/form-data
```

Upload a PDF invoice and receive structured JSON.

### Document Ingestion

```http
POST /api/v1/documents/ingest
Content-Type: multipart/form-data
```

Upload and process a document for semantic retrieval.

### RAG Question Answering

```http
POST /api/v1/documents/ask
Content-Type: application/json
```

Submit a natural language question and retrieve an answer using indexed document content.

For exact request and response schemas, use the interactive Swagger documentation at:

`http://127.0.0.1:8000/docs`

---

## 10. RAG Pipeline

DocMind AI uses a Retrieval-Augmented Generation architecture.

### Step 1: Document Ingestion

A user uploads a PDF document.

### Step 2: Text Extraction

PyMuPDF extracts digital PDF text. OCR is used when a page does not contain extractable text.

### Step 3: Text Chunking

Extracted text is divided into smaller overlapping chunks.

Current default configuration:

```python
chunk_size = 500
overlap = 100
```

### Step 4: Embedding Generation

Sentence Transformers converts each text chunk into a numerical vector.

Model:

```text
sentence-transformers/all-MiniLM-L6-v2
```

Embedding dimension:

```text
384
```

### Step 5: Vector Indexing

FAISS stores and searches the document vectors.

### Step 6: Semantic Retrieval

The user submits a natural language question.

The system generates a query embedding and retrieves relevant document chunks.

### Step 7: Context-Based Answer Generation

The retrieved context is passed to the LLM to generate a document-grounded response.

The system can return source references associated with retrieved chunks.

---

## 11. Invoice Extraction

DocMind AI includes an LLM-powered invoice extraction workflow.

It extracts structured information such as:

- Invoice Number
- Customer Name
- Invoice Date
- Total Amount
- Currency
- Payment Status

Example output:

```json
{
  "invoice_number": "INV-1024",
  "customer_name": "ABC Technologies",
  "invoice_date": "15-10-2026",
  "total_amount": 45000.0,
  "currency": "INR",
  "payment_status": "Paid"
}
```

Pydantic validates the generated JSON against the invoice schema.

---

## 12. Testing

The project uses Pytest for automated testing.

Run the complete test suite:

```powershell
pytest -v
```

Run API tests:

```powershell
pytest tests/test_api.py -v
```

Run ingestion tests:

```powershell
pytest tests/test_ingestion.py -v
```

Test results should be checked against the current codebase before reporting a release.

---

## 13. Sample Documents

The repository includes sample invoice documents:

```text
data/sample/sample_invoice.pdf
data/sample/sample_invoice.png
```

These can be used to test PDF extraction, OCR, and invoice information extraction.

Use only synthetic or appropriately anonymized documents in public repositories.

---

## 14. Security Considerations

Important security practices:

- Do not commit `.env` files.
- Do not expose API keys or private credentials.
- Validate uploaded file types and sizes.
- Do not trust filenames supplied by users.
- Restrict access to uploaded documents.
- Use authentication and authorization before production deployment.
- Implement tenant-level data isolation for multi-user deployments.
- Treat uploaded documents and extracted text as untrusted input.
- Restrict access to local model and vector index files.
- Avoid loading untrusted pickle metadata files.

The current FAISS metadata persistence uses Python pickle. It should only load trusted local data.

---

## 15. Current Limitations

DocMind AI is a functional development project, not yet a fully production-hardened enterprise service.

Current implementation considerations:

1. Tesseract OCR is implemented; PaddleOCR integration is not yet verified.
2. OCR accuracy depends on document quality, image resolution, language, and layout.
3. The current embedding model is a pretrained model.
4. FAISS is used as the vector indexing and similarity search component.
5. Vector metadata is persisted locally.
6. Multi-tenant access control and enterprise authentication require further implementation.
7. Production deployment and Docker support require separate verification.
8. RAG relevance thresholds are heuristic and require evaluation against a representative dataset.
9. Retrieved context does not guarantee that an LLM answer is factually correct.
10. Frontend document state and backend persistence require further production-level integration.

---

## 16. Future Improvements

Potential development directions:

- PaddleOCR integration.
- Advanced document layout understanding.
- Table extraction.
- Multi-language OCR.
- Document classification.
- Advanced metadata extraction.
- Persistent relational database integration.
- Production vector database integration.
- User authentication and role-based access control.
- Multi-tenant architecture.
- Background document processing.
- Celery or distributed task processing.
- Redis caching.
- Docker and Docker Compose.
- CI/CD with GitHub Actions.
- Cloud deployment on AWS.
- Automated RAG evaluation.
- Monitoring and observability.
- Document-level permissions.
- Improved frontend document persistence.

---

## 17. Contributing

Contributions and suggestions are welcome.

Suggested workflow:

1. Fork the repository.
2. Create a feature branch.
3. Implement your changes.
4. Run the automated tests.
5. Submit a pull request.

---

## 18. License

A license has not yet been specified.

Add an appropriate open-source license before publicly distributing the project if you intend to permit reuse or modification.

---

## 19. Author

**Sourav Chongrey**

AI / ML Engineering | Python | FastAPI | React | LLM | RAG | Document Intelligence

GitHub: https://github.com/Sc-79

Project Repository:

https://github.com/Sc-79/DocMindAI

---

## 20. Project Summary

DocMind AI demonstrates the integration of modern AI technologies into a practical document-processing workflow.

It combines:

- Python backend engineering
- REST API development
- OCR and document processing
- LLM integration
- Structured information extraction
- Embedding generation
- Vector similarity search
- Retrieval-Augmented Generation
- React and TypeScript frontend development
- Automated testing

**DocMind AI — Turning Documents into Intelligent, Searchable Knowledge.**

