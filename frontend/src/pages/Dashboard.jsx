import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Bot,
  CheckCircle2,
  FileText,
  FolderOpen,
  GraduationCap,
  Layers,
  Sparkles,
  Trash2,
  UploadCloud,
} from "lucide-react";
import AppLayout from "../components/AppLayout";
import Loader from "../components/Loader";
import { apiFetch } from "../utils/api";
import { showToast } from "../utils/toast";

function Dashboard() {
  const [documents, setDocuments] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [search, setSearch] = useState("");
  const [materialFilter, setMaterialFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const [user] = useState(() => {
    try {
      const cached = localStorage.getItem("user_profile");
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const [documentsResponse, materialsResponse] = await Promise.all([
        apiFetch("/api/documents"),
        apiFetch("/api/ai/materials"),
      ]);

      const documentsData = await documentsResponse.json();
      const materialsData = await materialsResponse.json();

      if (documentsResponse.ok && Array.isArray(documentsData)) {
        setDocuments(documentsData);
      }

      if (materialsResponse.ok && Array.isArray(materialsData)) {
        setMaterials(materialsData);
      }
    } catch (error) {
      console.error("Dashboard loading error:", error);
      showToast("Unable to load dashboard data.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleDeleteDocument = async (docId, fileName) => {
    if (
      !window.confirm(
        `Delete "${fileName}" and all study materials generated from it?`
      )
    ) {
      return;
    }

    try {
      const res = await apiFetch(`/api/documents/${docId}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (!res.ok) {
        showToast(data.message || "Could not delete document.", "error");
        return;
      }

      showToast("Document deleted.", "success");
      setDocuments((prev) => prev.filter((d) => d._id !== docId));
      setMaterials((prev) =>
        prev.filter((m) => (m.documentId?._id || m.documentId) !== docId)
      );
    } catch (error) {
      console.error("Delete document error:", error);
      showToast("Error deleting document.", "error");
    }
  };

  const handleDeleteMaterial = async (materialId) => {
    try {
      const res = await apiFetch(`/api/ai/materials/${materialId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setMaterials((prev) => prev.filter((m) => m._id !== materialId));
        showToast("Study material removed.", "info");
      }
    } catch (error) {
      console.error("Delete material error:", error);
    }
  };

  // Real Backend Statistics
  const summaries = materials.filter(
    (item) => item.materialType === "summary"
  ).length;
  const quizzesAndMcqs = materials.filter(
    (item) => item.materialType === "quiz" || item.materialType === "mcq"
  ).length;

  const filteredDocuments = documents.filter((doc) =>
    doc.fileName?.toLowerCase().includes(search.toLowerCase())
  );

  const filteredMaterials = materials.filter((mat) => {
    const matchesType =
      materialFilter === "all" || mat.materialType === materialFilter;
    const docName = mat.documentId?.fileName || "";
    const matchesSearch =
      !search ||
      docName.toLowerCase().includes(search.toLowerCase()) ||
      mat.materialType?.toLowerCase().includes(search.toLowerCase());
    return matchesType && matchesSearch;
  });

  const getToolRoute = (type, docId) => {
    const base =
      type === "summary"
        ? "/summary"
        : type === "mcq"
        ? "/mcq"
        : type === "flashcard"
        ? "/flashcards"
        : "/quiz";
    return docId ? `${base}?doc=${docId}` : base;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    try {
      return new Date(dateStr).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return "";
    }
  };

  const quickActions = [
    { to: "/upload", label: "Upload Document", icon: UploadCloud },
    { to: "/summary", label: "AI Summary", icon: FileText },
    { to: "/mcq", label: "Create MCQs", icon: CheckCircle2 },
    { to: "/flashcards", label: "Flashcards", icon: Layers },
    { to: "/quiz", label: "Start a Quiz", icon: GraduationCap },
    { to: "/chatbot", label: "Ask AI Tutor", icon: Bot },
  ];

  return (
    <AppLayout
      title="Overview"
      subtitle="Your AI-powered learning hub"
      search={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search documents & materials..."
    >
      {/* WELCOME BANNER */}
      <section className="welcome-banner">
        <div>
          <h2>
            Welcome back{user?.name ? `, ${user.name.split(" ")[0]}` : ""}! Ready
            to make your learning smarter?
          </h2>
          <p>
            Upload lecture notes or revisit your saved AI summaries, quizzes,
            and 3D flashcards below.
          </p>
        </div>

        <Link to="/upload" className="hero-primary-btn">
          <UploadCloud size={17} /> Upload New Document
        </Link>
      </section>

      {/* REAL STATISTICS */}
      <section className="stats-grid" aria-label="Workspace statistics">
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Documents</div>
            <div className="stat-value">{documents.length}</div>
          </div>
          <div className="stat-icon-box">
            <FolderOpen size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Generated Summaries</div>
            <div className="stat-value">{summaries}</div>
          </div>
          <div className="stat-icon-box">
            <FileText size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Quizzes & MCQs</div>
            <div className="stat-value">{quizzesAndMcqs}</div>
          </div>
          <div className="stat-icon-box">
            <GraduationCap size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Study Materials Created</div>
            <div className="stat-value">{materials.length}</div>
          </div>
          <div className="stat-icon-box">
            <Sparkles size={20} />
          </div>
        </div>
      </section>

      {/* QUICK ACTIONS */}
      <section>
        <div className="panel-header" style={{ marginBottom: "12px" }}>
          <h3>Quick Actions</h3>
        </div>
        <div className="quick-actions-grid">
          {quickActions.map((act) => {
            const Icon = act.icon;
            return (
              <Link key={act.to} to={act.to} className="quick-action-card">
                <div className="stat-icon-box" style={{ width: 36, height: 36 }}>
                  <Icon size={18} />
                </div>
                <span>{act.label}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* RECENT DOCUMENTS */}
      <section className="panel-card">
        <div className="panel-header">
          <h3>
            <FolderOpen size={18} color="#a78bfa" />
            {search
              ? `Matching Documents (${filteredDocuments.length})`
              : `Recent Documents (${documents.length})`}
          </h3>
          <Link to="/upload" className="chip-link">
            Manage All <ArrowUpRight size={14} />
          </Link>
        </div>

        {loading ? (
          <Loader
            text="Loading your study library..."
            subtext="Fetching uploaded documents and generated materials"
          />
        ) : documents.length === 0 ? (
          <div style={{ padding: "24px 0", color: "var(--text-secondary)" }}>
            <p>
              No documents uploaded yet. Upload your first PDF, DOCX, or TXT
              file to unlock AI study tools.
            </p>
          </div>
        ) : filteredDocuments.length === 0 ? (
          <p style={{ padding: "16px 0", color: "var(--text-secondary)" }}>
            No documents match "{search}".
          </p>
        ) : (
          filteredDocuments.slice(0, 6).map((doc) => {
            const wordCount = doc.extractedText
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
                      {wordCount > 0
                        ? `${wordCount.toLocaleString()} words • `
                        : ""}
                      Uploaded {formatDate(doc.createdAt)}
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
                    aria-label={`Delete ${doc.fileName}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </section>

      {/* RECENT GENERATED MATERIALS */}
      <section className="panel-card">
        <div className="panel-header">
          <h3>
            <Sparkles size={18} color="#35c5e8" />
            Recent Study Materials ({filteredMaterials.length})
          </h3>

          <div className="view-mode-tabs">
            {[
              { key: "all", label: "All" },
              { key: "summary", label: "Summaries" },
              { key: "mcq", label: "MCQs" },
              { key: "flashcard", label: "Flashcards" },
              { key: "quiz", label: "Quizzes" },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                className={`view-tab-btn ${
                  materialFilter === tab.key ? "active" : ""
                }`}
                onClick={() => setMaterialFilter(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {!loading && filteredMaterials.length === 0 ? (
          <p style={{ padding: "14px 0", color: "var(--text-secondary)" }}>
            No generated study materials found for this filter yet.
          </p>
        ) : (
          filteredMaterials.slice(0, 8).map((mat) => {
            const docId = mat.documentId?._id || mat.documentId;
            const docObj = documents.find((d) => d._id === docId);
            const docName =
              mat.documentId?.fileName || docObj?.fileName || "Study Document";

            const labelMap = {
              summary: "Summary",
              mcq: "MCQ Set",
              flashcard: "Flashcards",
              quiz: "Quiz",
            };

            return (
              <div className="file-row" key={mat._id}>
                <div className="file-info-main">
                  <span className="role-pill">
                    {labelMap[mat.materialType] || mat.materialType}
                  </span>
                  <div>
                    <strong style={{ fontSize: "14px" }}>{docName}</strong>
                    <span className="file-meta-sub">
                      {formatDate(mat.createdAt)} •{" "}
                      {(mat.content || "").slice(0, 85).replace(/\n/g, " ")}...
                    </span>
                  </div>
                </div>

                <div className="file-row-actions">
                  <Link
                    to={`${getToolRoute(mat.materialType, docId)}&material=${
                      mat._id
                    }`}
                    className="chip-link"
                  >
                    Open <ArrowUpRight size={13} />
                  </Link>
                  <button
                    type="button"
                    className="btn-danger-sm"
                    onClick={() => handleDeleteMaterial(mat._id)}
                    title="Delete Material"
                    aria-label="Delete Material"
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

export default Dashboard;
