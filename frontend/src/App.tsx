
import { useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import {
  Activity,
  AlertCircle,
  Bot,
  BrainCircuit,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  FileSearch,
  FileText,
  Files,
  LayoutDashboard,
  LoaderCircle,
  MessageSquare,
  Plus,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  Zap,
} from "lucide-react";

import {
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import "./App.css";

const API_BASE_URL = "http://127.0.0.1:8000";

interface DocumentItem {
  name: string;
  type: string;
  size: string;
  status: string;
  date: string;
}

interface Source {
  document_id: string;
  filename: string;
  chunk_id: number;
  similarity_score: number;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
}

interface UploadPanelProps {
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  selectedFile: File | null;
  uploading: boolean;
  error: string;
  uploadMessage: string;
  onFileSelection: (event: ChangeEvent<HTMLInputElement>) => void;
  onUpload: () => void;
  onBrowse: () => void;
}

interface ChatPanelProps {
  messages: ChatMessage[];
  question: string;
  asking: boolean;
  onQuestionChange: (value: string) => void;
  onAsk: () => void;
  fullPage?: boolean;
}

const PAGE_TITLES: Record<string, string> = {
  "/": "Overview",
  "/documents": "Documents",
  "/assistant": "AI Assistant",
  "/extraction": "Data Extraction",
  "/activity": "Activity",
  "/settings": "Settings",
};


// --------------------------------------------------
// Main Application
// --------------------------------------------------

function App() {
  const location = useLocation();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [documents, setDocuments] = useState<DocumentItem[]>([
    {
      name: "sample_invoice.pdf",
      type: "PDF Document",
      size: "245 KB",
      status: "Processed",
      date: "Nov 19, 2026",
    },
    {
      name: "docmind_sample_invoice.pdf",
      type: "PDF Document",
      size: "182 KB",
      status: "Processed",
      date: "Nov 19, 2026",
    },
  ]);

  const [totalChunks, setTotalChunks] = useState(2);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [uploadMessage, setUploadMessage] = useState("");

  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hello! I am DocMind AI. Upload your documents and ask me questions. I will find relevant information and provide source citations.",
    },
  ]);

  const currentPageTitle =
    PAGE_TITLES[location.pathname] ?? "Overview";

  // --------------------------------------------------
  // File Size Formatter
  // --------------------------------------------------

  const formatFileSize = (bytes: number): string => {
    return bytes < 1024 * 1024
      ? `${(bytes / 1024).toFixed(1)} KB`
      : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  // --------------------------------------------------
  // PDF File Selection
  // --------------------------------------------------

  const handleFileSelection = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");
    setUploadMessage("");

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Only PDF files are supported.");
      event.target.value = "";
      return;
    }

    if (file.size === 0) {
      setError("The selected PDF is empty.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Maximum file size is 10 MB.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
  };

  // --------------------------------------------------
  // Document Upload API
  // --------------------------------------------------

  const uploadDocument = async () => {
    if (!selectedFile) {
      setError("Please select a PDF document first.");
      return;
    }

    setUploading(true);
    setError("");
    setUploadMessage("");

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/v1/documents/ingest`,
        {
          method: "POST",
          body: formData,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.detail || "Document upload failed."
        );
      }

      if (!result.duplicate) {
        setDocuments((previous) => [
          {
            name: result.filename,
            type: "PDF Document",
            size: formatFileSize(selectedFile.size),
            status: "Processed",
            date: new Date().toLocaleDateString(),
          },
          ...previous,
        ]);

        setTotalChunks(result.total_vectors);
      }

      setUploadMessage(
        result.duplicate
          ? "This document already exists in the knowledge base."
          : "Document uploaded and indexed successfully!"
      );

      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to the backend."
      );
    } finally {
      setUploading(false);
    }
  };

  // --------------------------------------------------
  // RAG Question Answering API
  // --------------------------------------------------

  const askQuestion = async () => {
    const cleanQuestion = question.trim();

    if (!cleanQuestion || asking) return;

    setMessages((previous) => [
      ...previous,
      {
        role: "user",
        content: cleanQuestion,
      },
    ]);

    setQuestion("");
    setAsking(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/v1/documents/ask`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            question: cleanQuestion,
            top_k: 3,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.detail || "Question answering failed."
        );
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: result.answer,
          sources: result.sources || [],
        },
      ]);
    } catch (err) {
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content:
            err instanceof Error
              ? `Error: ${err.message}`
              : "Unable to connect to DocMind AI.",
        },
      ]);
    } finally {
      setAsking(false);
    }
  };

  // --------------------------------------------------
  // Shared Application Layout
  // --------------------------------------------------

  return (
    <div className="app-shell">

      <Sidebar documentCount={documents.length} />

      <main className="main-content">

        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span> {currentPageTitle}
          </div>

          <div className="topbar-actions">
            <div className="search-box">
              <Search size={17} />
              <input placeholder="Search documents..." />
              <kbd>Ctrl K</kbd>
            </div>

            <button
              className="help-button"
              aria-label="Help"
              title="Help"
            >
              <CircleHelp size={19} />
            </button>
          </div>
        </header>

        <div className="page-container">

          <Routes>

            {/* Overview */}

            <Route
              path="/"
              element={
                <OverviewPage
                  documents={documents}
                  totalChunks={totalChunks}
                  fileInputRef={fileInputRef}
                  selectedFile={selectedFile}
                  uploading={uploading}
                  error={error}
                  uploadMessage={uploadMessage}
                  onFileSelection={handleFileSelection}
                  onUpload={uploadDocument}
                  onBrowse={() => fileInputRef.current?.click()}
                  messages={messages}
                  question={question}
                  asking={asking}
                  onQuestionChange={setQuestion}
                  onAsk={askQuestion}
                />
              }
            />

            {/* Documents */}

            <Route
              path="/documents"
              element={
                <DocumentsPage
                  documents={documents}
                  fileInputRef={fileInputRef}
                  selectedFile={selectedFile}
                  uploading={uploading}
                  error={error}
                  uploadMessage={uploadMessage}
                  onFileSelection={handleFileSelection}
                  onUpload={uploadDocument}
                  onBrowse={() => fileInputRef.current?.click()}
                />
              }
            />

            {/* AI Assistant */}

            <Route
              path="/assistant"
              element={
                <AssistantPage
                  messages={messages}
                  question={question}
                  asking={asking}
                  onQuestionChange={setQuestion}
                  onAsk={askQuestion}
                />
              }
            />

            {/* Data Extraction */}

            <Route
              path="/extraction"
              element={<DataExtractionPage />}
            />

            {/* Activity */}

            <Route
              path="/activity"
              element={
                <ActivityPage
                  documents={documents}
                  messages={messages}
                />
              }
            />

            {/* Settings */}

            <Route
              path="/settings"
              element={<SettingsPage />}
            />

            {/* Unknown Route */}

            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />

          </Routes>

          <footer className="footer">
            <span>© 2026 DocMind AI</span>
            <span>
              <ShieldCheck size={14} />
              Intelligent document processing
            </span>
          </footer>

        </div>
      </main>
    </div>
  );
}

// --------------------------------------------------
// Sidebar Navigation
// --------------------------------------------------

function Sidebar({
  documentCount,
}: {
  documentCount: number;
}) {
  return (
    <aside className="sidebar">

      <div className="brand">
        <div className="brand-icon">
          <BrainCircuit size={23} />
        </div>

        <div>
          <h2>
            DocMind<span> AI</span>
          </h2>
          <p>DOCUMENT INTELLIGENCE</p>
        </div>
      </div>

      <div className="workspace">
        <div className="workspace-icon">D</div>

        <div className="workspace-info">
          <strong>My Workspace</strong>
          <small>Personal workspace</small>
        </div>

        <ChevronDown size={16} />
      </div>

      <div className="nav-section">

        <p className="nav-label">WORKSPACE</p>

        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `nav-item ${isActive ? "active" : ""}`
          }
        >
          <LayoutDashboard size={18} />
          Overview
        </NavLink>

        <NavLink
          to="/documents"
          className={({ isActive }) =>
            `nav-item ${isActive ? "active" : ""}`
          }
        >
          <Files size={18} />
          Documents

          <span className="nav-count">
            {documentCount}
          </span>
        </NavLink>

        <NavLink
          to="/assistant"
          className={({ isActive }) =>
            `nav-item ${isActive ? "active" : ""}`
          }
        >
          <MessageSquare size={18} />
          AI Assistant
        </NavLink>

        <NavLink
          to="/extraction"
          className={({ isActive }) =>
            `nav-item ${isActive ? "active" : ""}`
          }
        >
          <FileSearch size={18} />
          Data Extraction
        </NavLink>

      </div>

      <div className="nav-section">

        <p className="nav-label">SYSTEM</p>

        <NavLink
          to="/activity"
          className={({ isActive }) =>
            `nav-item ${isActive ? "active" : ""}`
          }
        >
          <Activity size={18} />
          Activity
        </NavLink>

        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `nav-item ${isActive ? "active" : ""}`
          }
        >
          <Settings size={18} />
          Settings
        </NavLink>

      </div>

      <div className="sidebar-bottom">

        <div className="upgrade-card">
          <Sparkles size={20} />

          <strong>AI-powered workspace</strong>

          <p>
            Intelligent document processing and
            knowledge discovery.
          </p>
        </div>

        <div className="profile">
          <div className="avatar">SC</div>

          <div>
            <strong>Sourav Chongrey</strong>
            <small>Administrator</small>
          </div>

          <ChevronDown size={16} />
        </div>

      </div>
    </aside>
  );
}

// --------------------------------------------------
// Shared Page Heading
// --------------------------------------------------

function PageHeading({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <section className="welcome-section">
      <div>
        <div className="eyebrow">
          <span className="status-dot" />
          AI DOCUMENT INTELLIGENCE
        </div>

        <h1>{title}</h1>
        <p>{description}</p>
      </div>

      {action}
    </section>
  );
}

// --------------------------------------------------
// Overview Page
// --------------------------------------------------

function OverviewPage({
  documents,
  totalChunks,
  fileInputRef,
  selectedFile,
  uploading,
  error,
  uploadMessage,
  onFileSelection,
  onUpload,
  onBrowse,
  messages,
  question,
  asking,
  onQuestionChange,
  onAsk,
}: {
  documents: DocumentItem[];
  totalChunks: number;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  selectedFile: File | null;
  uploading: boolean;
  error: string;
  uploadMessage: string;
  onFileSelection: (event: ChangeEvent<HTMLInputElement>) => void;
  onUpload: () => void;
  onBrowse: () => void;
  messages: ChatMessage[];
  question: string;
  asking: boolean;
  onQuestionChange: (value: string) => void;
  onAsk: () => void;
}) {
  return (
    <>
      <PageHeading
        title="Good afternoon, Sourav ✦"
        description="Your documents, intelligently organized. Ask questions, extract insights, and discover information."
        action={
          <button className="primary-button" onClick={onBrowse}>
            <Plus size={18} />
            New Document
          </button>
        }
      />

      <section className="stats-grid">

        <div className="stat-card">
          <div className="stat-top">
            <span>Total Documents</span>
            <div className="stat-icon blue">
              <Files size={19} />
            </div>
          </div>
          <h2>{documents.length}</h2>
          <p>Uploaded documents in this session</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Indexed Vectors</span>
            <div className="stat-icon purple">
              <BrainCircuit size={19} />
            </div>
          </div>
          <h2>{totalChunks}</h2>
          <p>Available for semantic search</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>AI Model</span>
            <div className="stat-icon green">
              <Bot size={19} />
            </div>
          </div>
          <h2 className="model-name">Qwen 2.5 3B</h2>
          <p>
            <span className="online-dot" />
            Local inference
          </p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>System Status</span>
            <div className="stat-icon orange">
              <Zap size={19} />
            </div>
          </div>
          <h2 className="model-name">Backend Ready</h2>
          <p>
            <span className="online-dot" />
            API configured
          </p>
        </div>

      </section>

      <section className="content-grid">

        <UploadPanel
          fileInputRef={fileInputRef}
          selectedFile={selectedFile}
          uploading={uploading}
          error={error}
          uploadMessage={uploadMessage}
          onFileSelection={onFileSelection}
          onUpload={onUpload}
          onBrowse={onBrowse}
        />

        <ChatPanel
          messages={messages}
          question={question}
          asking={asking}
          onQuestionChange={onQuestionChange}
          onAsk={onAsk}
        />

      </section>

      <DocumentList documents={documents} compact />

    </>
  );
}

// --------------------------------------------------
// Upload Panel
// --------------------------------------------------

function UploadPanel({
  fileInputRef,
  selectedFile,
  uploading,
  error,
  uploadMessage,
  onFileSelection,
  onUpload,
  onBrowse,
}: UploadPanelProps) {
  return (
    <div className="panel upload-panel">

      <div className="panel-heading">
        <div>
          <h3>Upload Documents</h3>
          <p>Add PDFs to your intelligent knowledge base.</p>
        </div>
        <UploadCloud size={21} />
      </div>

      <div className="upload-area">

        <div className="upload-icon">
          <UploadCloud size={28} />
        </div>

        <h4>Upload your documents</h4>

        <p>
          Select a PDF to add it to your knowledge base.
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          onChange={onFileSelection}
          hidden
        />

        <button
          className="secondary-button"
          onClick={onBrowse}
          disabled={uploading}
        >
          Browse Files
        </button>

        {selectedFile && (
          <p className="selected-file">
            {selectedFile.name}
          </p>
        )}

        {selectedFile && (
          <button
            className="primary-button"
            onClick={onUpload}
            disabled={uploading}
          >
            {uploading ? (
              <LoaderCircle size={16} className="spin" />
            ) : (
              <UploadCloud size={16} />
            )}

            {uploading ? "Processing..." : "Upload & Process"}
          </button>
        )}

        <small>PDF files · Maximum size 10 MB</small>

      </div>

      {uploadMessage && (
        <p className="success-message">
          <CheckCircle2 size={15} />
          {uploadMessage}
        </p>
      )}

      {error && (
        <p className="error-message">
          <AlertCircle size={15} />
          {error}
        </p>
      )}

    </div>
  );
}

// --------------------------------------------------
// Chat Panel
// --------------------------------------------------

function ChatPanel({
  messages,
  question,
  asking,
  onQuestionChange,
  onAsk,
  fullPage = false,
}: ChatPanelProps) {
  return (
    <div
      className={`panel assistant-panel ${
        fullPage ? "full-chat-panel" : ""
      }`}
    >

      <div className="panel-heading">

        <div>
          <h3>Ask DocMind AI</h3>
          <p>Get answers from your documents.</p>
        </div>

        <div className="assistant-icon">
          <Sparkles size={20} />
        </div>

      </div>

      <div className="chat-history">

        {messages.map((message, index) => (
          <div
            className={`chat-preview ${
              message.role === "user" ? "user-message" : ""
            }`}
            key={index}
          >

            <div className="bot-avatar">
              {message.role === "assistant" ? (
                <Bot size={19} />
              ) : (
                <MessageSquare size={18} />
              )}
            </div>

            <div className="chat-message">

              <strong>
                {message.role === "assistant"
                  ? "DocMind Assistant"
                  : "You"}
              </strong>

              <p>{message.content}</p>

              {message.sources && message.sources.length > 0 && (
                <div className="source-list">

                  <strong>Sources</strong>

                  {message.sources.map((source, i) => (
                    <div
                      className="source-item"
                      key={`${source.document_id}-${source.chunk_id}-${i}`}
                    >
                      <FileText size={14} />

                      <span>
                        {source.filename}
                        {" · Chunk "}
                        {source.chunk_id}
                      </span>

                      <small>
                        {(source.similarity_score * 100).toFixed(1)}%
                      </small>
                    </div>
                  ))}

                </div>
              )}

            </div>
          </div>
        ))}

        {asking && (
          <div className="loading-message">
            <LoaderCircle size={17} className="spin" />
            DocMind AI is thinking...
          </div>
        )}

      </div>

      <div className="question-input">

        <input
          value={question}
          onChange={(event) => onQuestionChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !asking) {
              onAsk();
            }
          }}
          placeholder="Ask anything about your documents..."
          disabled={asking}
        />

        <button
          onClick={onAsk}
          disabled={asking || !question.trim()}
          aria-label="Send question"
        >
          <Send size={17} />
        </button>

      </div>

    </div>
  );
}

// --------------------------------------------------
// Documents Page
// --------------------------------------------------

function DocumentsPage({
  documents,
  fileInputRef,
  selectedFile,
  uploading,
  error,
  uploadMessage,
  onFileSelection,
  onUpload,
  onBrowse,
}: {
  documents: DocumentItem[];
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  selectedFile: File | null;
  uploading: boolean;
  error: string;
  uploadMessage: string;
  onFileSelection: (event: ChangeEvent<HTMLInputElement>) => void;
  onUpload: () => void;
  onBrowse: () => void;
}) {
  return (
    <>
      <PageHeading
        title="My Documents"
        description="Upload, organize and manage your document knowledge base."
        action={
          <button className="primary-button" onClick={onBrowse}>
            <Plus size={18} />
            Add Document
          </button>
        }
      />

      <UploadPanel
        fileInputRef={fileInputRef}
        selectedFile={selectedFile}
        uploading={uploading}
        error={error}
        uploadMessage={uploadMessage}
        onFileSelection={onFileSelection}
        onUpload={onUpload}
        onBrowse={onBrowse}
      />

      <DocumentList documents={documents} />

    </>
  );
}

// --------------------------------------------------
// Document List
// --------------------------------------------------

function DocumentList({
  documents,
  compact = false,
}: {
  documents: DocumentItem[];
  compact?: boolean;
}) {
  return (
    <section className="panel documents-panel">

      <div className="documents-heading">

        <div>
          <h3>
            {compact ? "Recent Documents" : "All Documents"}
          </h3>

          <p>
            {documents.length} document(s) in this session.
          </p>
        </div>

      </div>

      <div className="table-header">
        <span>DOCUMENT</span>
        <span>TYPE</span>
        <span>SIZE</span>
        <span>STATUS</span>
        <span>UPLOADED</span>
      </div>

      {documents.length === 0 ? (
        <p style={{ padding: "24px" }}>
          No documents uploaded yet.
        </p>
      ) : (
        documents.map((document, index) => (
          <div
            className="document-row"
            key={`${document.name}-${index}`}
          >

            <div className="document-name">
              <div className="pdf-icon">
                <FileText size={19} />
              </div>

              <strong>{document.name}</strong>
            </div>

            <span>{document.type}</span>

            <span>{document.size}</span>

            <span className="processed-status">
              <span className="online-dot" />
              {document.status}
            </span>

            <span>{document.date}</span>

          </div>
        ))
      )}

    </section>
  );
}

// --------------------------------------------------
// AI Assistant Page
// --------------------------------------------------

function AssistantPage({
  messages,
  question,
  asking,
  onQuestionChange,
  onAsk,
}: {
  messages: ChatMessage[];
  question: string;
  asking: boolean;
  onQuestionChange: (value: string) => void;
  onAsk: () => void;
}) {
  return (
    <>
      <PageHeading
        title="AI Assistant"
        description="Ask questions and get document-grounded answers with source citations."
      />

      <ChatPanel
        messages={messages}
        question={question}
        asking={asking}
        onQuestionChange={onQuestionChange}
        onAsk={onAsk}
        fullPage
      />
    </>
  );
}

// --------------------------------------------------
// Data Extraction Page
// --------------------------------------------------

function DataExtractionPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Record<string, unknown> | null>(
    null
  );

  const handleSelection = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");
    setResult(null);

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Only PDF files are supported.");
      event.target.value = "";
      return;
    }

    if (file.size === 0) {
      setError("The selected PDF is empty.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Maximum file size is 10 MB.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
  };

  const extractInvoice = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!selectedFile || extracting) return;

    setExtracting(true);
    setError("");
    setResult(null);

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/v1/documents/extract-invoice`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Invoice extraction failed."
        );
      }

      setResult(data.invoice);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to the backend."
      );
    } finally {
      setExtracting(false);
    }
  };

  return (
    <>
      <PageHeading
        title="Data Extraction"
        description="Extract structured invoice information from PDF documents using AI."
      />

      <section className="panel upload-panel">

        <div className="panel-heading">
          <div>
            <h3>Invoice Information Extraction</h3>
            <p>
              Upload an invoice PDF to extract structured information.
            </p>
          </div>

          <FileSearch size={22} />
        </div>

        <form
          className="upload-area"
          onSubmit={extractInvoice}
        >

          <div className="upload-icon">
            <FileSearch size={28} />
          </div>

          <h4>Select an invoice PDF</h4>

          <p>
            Supported format: PDF. Maximum size: 10 MB.
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleSelection}
            hidden
          />

          <button
            type="button"
            className="secondary-button"
            onClick={() => fileInputRef.current?.click()}
          >
            Browse Files
          </button>

          {selectedFile && (
            <p className="selected-file">
              {selectedFile.name}
            </p>
          )}

          <button
            type="submit"
            className="primary-button"
            disabled={!selectedFile || extracting}
          >
            {extracting ? (
              <LoaderCircle size={16} className="spin" />
            ) : (
              <Sparkles size={16} />
            )}

            {extracting ? "Extracting..." : "Extract Information"}
          </button>

        </form>

        {error && (
          <p className="error-message">
            <AlertCircle size={15} />
            {error}
          </p>
        )}

      </section>

      {result && (
        <section className="panel documents-panel">

          <div className="documents-heading">
            <div>
              <h3>Extracted Invoice Data</h3>
              <p>Structured information returned by DocMind AI.</p>
            </div>

            <CheckCircle2 size={21} />
          </div>

          {Object.entries(result).map(([key, value]) => (
            <div
              className="document-row"
              key={key}
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "20px",
              }}
            >
              <strong>
                {key.replace(/_/g, " ").replace(/\b\w/g, (char) =>
                  char.toUpperCase()
                )}
              </strong>

              <span>{String(value ?? "")}</span>
            </div>
          ))}

        </section>
      )}
    </>
  );
}

// --------------------------------------------------
// Activity Page
// --------------------------------------------------

function ActivityPage({
  documents,
  messages,
}: {
  documents: DocumentItem[];
  messages: ChatMessage[];
}) {
  const activityCount = documents.length + messages.length;

  return (
    <>
      <PageHeading
        title="Workspace Activity"
        description="Review document and assistant activity in this browser session."
      />

      <section className="stats-grid">

        <div className="stat-card">
          <div className="stat-top">
            <span>Documents</span>
            <div className="stat-icon blue">
              <Files size={19} />
            </div>
          </div>

          <h2>{documents.length}</h2>
          <p>Documents currently listed</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Chat Messages</span>
            <div className="stat-icon purple">
              <MessageSquare size={19} />
            </div>
          </div>

          <h2>{messages.length}</h2>
          <p>Messages in current session</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Total Items</span>
            <div className="stat-icon green">
              <Activity size={19} />
            </div>
          </div>

          <h2>{activityCount}</h2>
          <p>Current session activity items</p>
        </div>

      </section>

      <section className="panel documents-panel">

        <div className="documents-heading">
          <div>
            <h3>Recent Activity</h3>
            <p>Current session information.</p>
          </div>
        </div>

        <p style={{ padding: "20px" }}>
          Activity history is currently maintained in application
          memory. Persistent activity tracking has not been
          connected to the backend yet.
        </p>

      </section>
    </>
  );
}

// --------------------------------------------------
// Settings Page
// --------------------------------------------------

function SettingsPage() {
  return (
    <>
      <PageHeading
        title="Settings"
        description="View your current DocMind AI workspace configuration."
      />

      <section className="panel documents-panel">

        <div className="documents-heading">
          <div>
            <h3>Workspace Settings</h3>
            <p>Current application configuration.</p>
          </div>

          <Settings size={21} />
        </div>

        <div className="document-row">
          <strong>Workspace Name</strong>
          <span>My Workspace</span>
        </div>

        <div className="document-row">
          <strong>Application</strong>
          <span>DocMind AI</span>
        </div>

        <div className="document-row">
          <strong>AI Model</strong>
          <span>Qwen 2.5 3B</span>
        </div>

        <div className="document-row">
          <strong>LLM Provider</strong>
          <span>Ollama</span>
        </div>

        <div className="document-row">
          <strong>Vector Database</strong>
          <span>FAISS</span>
        </div>

        <div className="document-row">
          <strong>Embedding Model</strong>
          <span>all-MiniLM-L6-v2</span>
        </div>

        <div className="document-row">
          <strong>Backend API</strong>
          <span>{API_BASE_URL}</span>
        </div>

        <p style={{ padding: "20px" }}>
          These are informational settings. Editable account,
          security and workspace configuration have not yet
          been connected.
        </p>

      </section>
    </>
  );
}

export default App;
