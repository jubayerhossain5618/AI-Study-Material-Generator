import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  FileText,
  FolderOpen,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import AppLayout from "../components/AppLayout";
import Loader from "../components/Loader";
import { apiFetch } from "../utils/api";
import { showToast } from "../utils/toast";

function Upload() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [dragActive, setDragActive] = useState(false);
  const [uploadedDoc, setUploadedDoc] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [search, setSearch] = useState("");

  const fileInputRef = useRef(null);
  const allowedExtensions = ["pdf", "docx", "txt"];

  const loadDocuments = async () => {
    try {
      setLoadingDocs(true);
      const res = await apiFetch("/api/documents");
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        setDocuments(data);
      }
    } catch (error) {
      console.error("Load documents error:", error);
    } finally {
      setLoadingDocs(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  const validateAndSetFile = (selectedFile) => {
    if (!selectedFile) {
      setFile(null);
      return;
    }

    const extension = selectedFile.name.split(".").pop().toLowerCase();

    if (!allowedExtensions.includes(extension)) {
      showToast("Only PDF, DOCX, and TXT files are allowed.", "error");
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setFile(selectedFile);
    setUploadedDoc(null);
  };

  const handleFileChange = (e) => {
    validateAndSetFile(e.target.files[0]);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return "0 KB";
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const handleUpload = async () => {
    if (!file) {
      showToast("Please select a file first.", "error");
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("file", file);

      const res = await apiFetch("/api/documents/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(
          data.message || "File upload failed. Please try again.",
          "error"
        );
        return;
      }

      showToast("Document uploaded and text extracted!", "success");
      setUploadedDoc(data.document);
      setDocuments((prev) => [data.document, ...prev]);
      setFile(null);

      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (error) {
      console.error("Upload error:", error);
      showToast(
        "Unable to upload file. Please check the server connection.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDocument = async (docId, fileName) => {
    if (
      !window.confirm(
        `Delete "${fileName}" and its associated generated materials?`
      )
    ) {
      return;
    }

    try {
      const res = await apiFetch(`/api/documents/${docId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setDocuments((prev) => prev.filter((d) => d._id !== docId));
        if (uploadedDoc?._id === docId) setUploadedDoc(null);
        showToast("Document deleted.", "info");
      }
    } catch (error) {
      console.error("Delete document error:", error);
    }
  };

  const wordCount = uploadedDoc?.extractedText
    ? uploadedDoc.extractedText.trim().split(/\s+/).length
    : 0;

  const filteredDocs = documents.filter((d) =>
    d.fileName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppLayout
      title="My Documents"
      subtitle="Upload PDF, DOCX, or TXT files and manage your study library"
      search={search}
      onSearchChange={setSearch}
      searchPlaceholder="Filter your documents..."
    >
      {/* UPLOAD DROPZONE CARD */}
      <section className="panel-card">
        <div className="panel-header" style={{ marginBottom: "8px" }}>
          <h3>
            <UploadCloud size={19} color="#a78bfa" /> Upload Study Material
          </h3>
          <span style={{ fontSize: "12.5px", color: "var(--text-muted)" }}>
            PDF, DOCX, TXT • Max 15 MB
          </span>
        </div>

        <div
          className={`dropzone-area ${dragActive ? "drag-active" : ""}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <div
            className="stat-icon-box"
            style={{ margin: "0 auto 14px", width: 52, height: 52 }}
          >
            <UploadCloud size={26} />
          </div>
          <p style={{ fontWeight: 700, fontSize: "15.5px", marginBottom: "6px" }}>
            Drag & drop your study document here, or{" "}
            <span style={{ color: "var(--accent-cyan)" }}>Browse Files</span>
          </p>
          <span style={{ fontSize: "13px", color: "var(--text-muted)" }}>
            Automatic text extraction for Gemini AI processing
          </span>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt"
            onChange={handleFileChange}
            style={{ display: "none" }}
          />

          {file && (
            <div
              className="selected-file-pill"
              onClick={(e) => e.stopPropagation()}
            >
              <FileText size={16} color="#35c5e8" />
              <span>
                <strong>{file.name}</strong> ({formatFileSize(file.size)})
              </span>
              <button
                type="button"
                className="btn-danger-sm"
                style={{ padding: "4px 7px" }}
                onClick={() => {
                  setFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
              >
                <X size={13} />
              </button>
            </div>
          )}
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button
            type="button"
            onClick={handleUpload}
            disabled={loading || !file}
          >
            <UploadCloud size={16} />
            {loading ? "Extracting Text & Uploading..." : "Upload & Extract Text"}
          </button>
        </div>

        {uploadedDoc && (
          <div
            style={{
              marginTop: "20px",
              padding: "16px",
              borderRadius: "var(--radius-md)",
              background: "var(--success-bg)",
              border: "1px solid rgba(16, 185, 129, 0.3)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                color: "#6ee7b7",
                fontWeight: 700,
                fontSize: "14px",
                marginBottom: "12px",
              }}
            >
              <CheckCircle2 size={18} />
              <span>
                "{uploadedDoc.fileName}" ready ({wordCount.toLocaleString()}{" "}
                words extracted)
              </span>
            </div>

            <div className="file-row-actions">
              <Link
                to={`/summary?doc=${uploadedDoc._id}`}
                className="chip-link"
              >
                Generate Summary
              </Link>
              <Link to={`/mcq?doc=${uploadedDoc._id}`} className="chip-link">
                Practice MCQs
              </Link>
              <Link
                to={`/flashcards?doc=${uploadedDoc._id}`}
                className="chip-link"
              >
                3D Flashcards
              </Link>
              <Link to={`/quiz?doc=${uploadedDoc._id}`} className="chip-link">
                Create Quiz
              </Link>
              <Link
                to={`/chatbot?doc=${uploadedDoc._id}`}
                className="chip-link"
              >
                Ask AI Tutor
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* DOCUMENTS LIBRARY */}
      <section className="panel-card">
        <div className="panel-header">
          <h3>
            <FolderOpen size={18} color="#35c5e8" />
            Uploaded Documents ({filteredDocs.length})
          </h3>
        </div>

        {loadingDocs ? (
          <Loader text="Loading documents..." />
        ) : filteredDocs.length === 0 ? (
          <p style={{ padding: "16px 0", color: "var(--text-secondary)" }}>
            {search
              ? `No documents match "${search}".`
              : "No documents uploaded yet. Upload your first study file above."}
          </p>
        ) : (
          filteredDocs.map((doc) => {
            const wc = doc.extractedText
              ? doc.extractedText.trim().split(/\s+/).length
              : 0;
            return (
              <div className="file-row" key={doc._id}>
                <div className="file-info-main">
                  <div
                    className="stat-icon-box"
                    style={{ width: 36, height: 36 }}
                  >
                    <FileText size={16} />
                  </div>
                  <div>
                    <strong style={{ fontSize: "14px" }}>{doc.fileName}</strong>
                    <span className="file-meta-sub">
                      {wc > 0 ? `${wc.toLocaleString()} words • ` : ""}
                      {doc.createdAt
                        ? new Date(doc.createdAt).toLocaleDateString()
                        : ""}
                    </span>
                  </div>
                </div>

                <div className="file-row-actions">
                  <Link to={`/summary?doc=${doc._id}`} className="chip-link">
                    Summary
                  </Link>
                  <Link to={`/mcq?doc=${doc._id}`} className="chip-link">
                    MCQ
                  </Link>
                  <Link
                    to={`/flashcards?doc=${doc._id}`}
                    className="chip-link"
                  >
                    Flashcards
                  </Link>
                  <Link to={`/quiz?doc=${doc._id}`} className="chip-link">
                    Quiz
                  </Link>
                  <Link to={`/chatbot?doc=${doc._id}`} className="chip-link">
                    Tutor
                  </Link>
                  <button
                    type="button"
                    className="btn-danger-sm"
                    onClick={() => handleDeleteDocument(doc._id, doc.fileName)}
                    title="Delete Document"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </section>
    </AppLayout>
  );
}

export default Upload;
