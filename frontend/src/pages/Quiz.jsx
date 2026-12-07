import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  CheckCircle2,
  Copy,
  Download,
  Eye,
  EyeOff,
  GraduationCap,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";
import AppLayout from "../components/AppLayout";
import Loader from "../components/Loader";
import { apiFetch } from "../utils/api";
import { cleanMarkdown, parseQuiz } from "../utils/parsers";
import { showToast } from "../utils/toast";

function Quiz() {
  const [searchParams] = useSearchParams();
  const initialDocId = searchParams.get("doc") || "";
  const initialMaterialId = searchParams.get("material") || "";

  const [documents, setDocuments] = useState([]);
  const [selectedDocument, setSelectedDocument] = useState(initialDocId);
  const [count, setCount] = useState(10);
  const [difficulty, setDifficulty] = useState("mixed");

  const [quiz, setQuiz] = useState("");
  const [quizItems, setQuizItems] = useState([]);
  const [revealedAnswers, setRevealedAnswers] = useState({});
  const [selfGrades, setSelfGrades] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [viewMode, setViewMode] = useState("interactive");

  const [savedQuizzes, setSavedQuizzes] = useState([]);
  const [activeMaterialId, setActiveMaterialId] = useState(initialMaterialId);
  const [loading, setLoading] = useState(false);

  const applyQuizContent = (rawContent, matId = "") => {
    setQuiz(cleanMarkdown(rawContent));
    setActiveMaterialId(matId);
    const parsed = parseQuiz(rawContent);
    setQuizItems(parsed);
    setRevealedAnswers({});
    setSelfGrades({});
    setSubmitted(false);
    setViewMode(parsed.length > 0 ? "interactive" : "text");
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const [docsRes, matsRes] = await Promise.all([
          apiFetch("/api/documents"),
          apiFetch("/api/ai/materials?type=quiz"),
        ]);

        const docsData = await docsRes.json();
        const matsData = await matsRes.json();

        if (docsRes.ok && Array.isArray(docsData)) {
          setDocuments(docsData);
          if (docsData.length > 0 && !initialDocId) {
            setSelectedDocument((prev) => prev || docsData[0]._id);
          }
        }

        if (matsRes.ok && Array.isArray(matsData)) {
          setSavedQuizzes(matsData);
          if (initialMaterialId) {
            const target = matsData.find((m) => m._id === initialMaterialId);
            if (target) {
              applyQuizContent(target.content, target._id);
              const docId = target.documentId?._id || target.documentId;
              if (docId) setSelectedDocument(docId);
            }
          }
        }
      } catch (error) {
        console.error("Load error:", error);
      }
    };

    loadData();
  }, [initialDocId, initialMaterialId]);

  const generateQuiz = async () => {
    if (!selectedDocument) {
      showToast("Please select an uploaded document first.", "error");
      return;
    }

    try {
      setLoading(true);
      setQuiz("");
      setQuizItems([]);

      const res = await apiFetch(`/api/ai/quiz/${selectedDocument}`, {
        method: "POST",
        body: {
          count: Number(count),
          difficulty,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.message || "Quiz generation failed.", "error");
        return;
      }

      if (!data.content || !data.content.trim()) {
        showToast("AI returned an empty quiz response.", "error");
        return;
      }

      applyQuizContent(data.content, data._id);
      setSavedQuizzes((prev) => [data, ...prev]);
      showToast("Quiz generated!", "success");
    } catch (error) {
      console.error("Quiz generation error:", error);
      showToast("AI connection failed. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const toggleReveal = (id) => {
    setRevealedAnswers((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const markSelfGrade = (id, status) => {
    setSelfGrades((prev) => ({
      ...prev,
      [id]: status,
    }));
  };

  const copyQuiz = async () => {
    if (!quiz) return;
    try {
      await navigator.clipboard.writeText(quiz);
      showToast("Quiz copied to clipboard!", "success");
    } catch (error) {
      console.error("Copy error:", error);
    }
  };

  const downloadQuiz = () => {
    if (!quiz) return;
    const blob = new Blob([quiz], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "AI-Quiz.txt";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Quiz downloaded!", "info");
  };

  const deleteSavedQuiz = async (e, id) => {
    e.stopPropagation();
    try {
      const res = await apiFetch(`/api/ai/materials/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setSavedQuizzes((prev) => prev.filter((item) => item._id !== id));
        if (activeMaterialId === id) {
          setQuiz("");
          setQuizItems([]);
          setActiveMaterialId("");
        }
        showToast("Saved quiz deleted.", "info");
      }
    } catch (error) {
      console.error("Delete quiz error:", error);
    }
  };

  const correctSelfCount = Object.values(selfGrades).filter(
    (v) => v === "correct"
  ).length;
  const gradedCount = Object.keys(selfGrades).length;
  const progressPercent =
    quizItems.length > 0 ? (gradedCount / quizItems.length) * 100 : 0;

  return (
    <AppLayout
      title="Quiz Generator"
      subtitle="Multi-difficulty exam practice with model answers and self-assessment"
    >
      <div className="tool-split-grid">
        {/* CONTROLS */}
        <section className="panel-card">
          <div className="panel-header">
            <h3>
              <Sparkles size={17} color="#a78bfa" /> Configure Quiz
            </h3>
          </div>

          <div className="control-group">
            <label>Study Document</label>
            <select
              value={selectedDocument}
              onChange={(e) => setSelectedDocument(e.target.value)}
            >
              <option value="">-- Select uploaded document --</option>
              {documents.map((doc) => (
                <option key={doc._id} value={doc._id}>
                  {doc.fileName}
                </option>
              ))}
            </select>
          </div>

          <div className="control-group">
            <label>Question Count</label>
            <select
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
            >
              <option value={5}>5 Questions</option>
              <option value={10}>10 Questions</option>
              <option value={15}>15 Questions</option>
            </select>
          </div>

          <div className="control-group">
            <label>Difficulty Distribution</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
            >
              <option value="mixed">Progressive (Easy → Hard)</option>
              <option value="easy">All Easy</option>
              <option value="medium">All Medium</option>
              <option value="hard">All Hard</option>
            </select>
          </div>

          <button
            type="button"
            onClick={generateQuiz}
            disabled={loading}
            style={{ width: "100%" }}
          >
            {loading ? (
              "Generating..."
            ) : quiz ? (
              <>
                <RefreshCw size={15} /> Regenerate Quiz
              </>
            ) : (
              <>
                <Sparkles size={15} /> Generate Quiz
              </>
            )}
          </button>

          {savedQuizzes.length > 0 && (
            <div className="saved-history-list">
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  color: "var(--text-muted)",
                  textTransform: "uppercase",
                }}
              >
                Saved Quizzes ({savedQuizzes.length})
              </span>
              {savedQuizzes.slice(0, 6).map((item) => {
                const docId = item.documentId?._id || item.documentId;
                const docName =
                  item.documentId?.fileName ||
                  documents.find((d) => d._id === docId)?.fileName ||
                  "Document";
                return (
                  <div
                    key={item._id}
                    className={`saved-history-item ${
                      activeMaterialId === item._id ? "active" : ""
                    }`}
                    onClick={() => {
                      applyQuizContent(item.content, item._id);
                      if (docId) setSelectedDocument(docId);
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: "13px",
                          fontWeight: 600,
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {docName}
                      </div>
                      <span className="file-meta-sub">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn-danger-sm"
                      style={{ padding: "5px 7px" }}
                      onClick={(e) => deleteSavedQuiz(e, item._id)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* QUIZ WORKSPACE */}
        <section className="panel-card">
          <div className="panel-header">
            <h3>
              <GraduationCap size={17} color="#35c5e8" /> Quiz Practice
            </h3>

            {quiz && quizItems.length > 0 && (
              <div className="view-mode-tabs">
                <button
                  type="button"
                  className={`view-tab-btn ${
                    viewMode === "interactive" ? "active" : ""
                  }`}
                  onClick={() => setViewMode("interactive")}
                >
                  Interactive ({quizItems.length})
                </button>
                <button
                  type="button"
                  className={`view-tab-btn ${
                    viewMode === "text" ? "active" : ""
                  }`}
                  onClick={() => setViewMode("text")}
                >
                  Text Sheet
                </button>
              </div>
            )}
          </div>

          {loading ? (
            <Loader
              text="Formulating exam quiz questions..."
              subtext="Preparing graded questions and model answers"
            />
          ) : viewMode === "interactive" && quizItems.length > 0 ? (
            <div>
              <div className="mcq-score-banner">
                <div style={{ flex: 1, minWidth: "200px" }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: "8px",
                      fontSize: "13.5px",
                    }}
                  >
                    <strong>
                      Mastery: {correctSelfCount} / {quizItems.length}
                    </strong>
                    <span style={{ color: "var(--text-secondary)" }}>
                      {gradedCount} of {quizItems.length} reviewed
                    </span>
                  </div>
                  <div className="flashcard-progress-bar">
                    <div
                      className="flashcard-progress-fill"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>

                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="btn-secondary-sm"
                    onClick={() => {
                      const all = {};
                      quizItems.forEach((item) => {
                        all[item.id] = true;
                      });
                      setRevealedAnswers(all);
                    }}
                  >
                    <Eye size={13} /> Reveal All
                  </button>
                  <button
                    type="button"
                    className="btn-secondary-sm"
                    onClick={() => {
                      setRevealedAnswers({});
                      setSelfGrades({});
                      setSubmitted(false);
                    }}
                  >
                    <RotateCcw size={13} /> Reset
                  </button>
                </div>
              </div>

              {submitted && (
                <div
                  style={{
                    marginBottom: "18px",
                    padding: "16px 20px",
                    borderRadius: "var(--radius-md)",
                    background: "var(--bg-elevated)",
                    border: "1px solid var(--border-highlight)",
                  }}
                >
                  <strong style={{ fontSize: "16px" }}>
                    Final Performance Summary: {correctSelfCount} /{" "}
                    {quizItems.length} (
                    {Math.round((correctSelfCount / quizItems.length) * 100)}%)
                  </strong>
                  <p
                    style={{
                      color: "var(--text-secondary)",
                      fontSize: "13.5px",
                      marginTop: "4px",
                    }}
                  >
                    {correctSelfCount >= quizItems.length * 0.8
                      ? "Excellent command of the material! You are well-prepared."
                      : "Review the questions marked 'Needs Review' and try again."}
                  </p>
                </div>
              )}

              <div className="mcq-interactive-list">
                {quizItems.map((item) => {
                  const isRevealed = Boolean(revealedAnswers[item.id]);
                  const grade = selfGrades[item.id];

                  return (
                    <div className="mcq-card" key={item.id}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: "10px",
                        }}
                      >
                        <span
                          style={{
                            fontWeight: 700,
                            fontSize: "13px",
                            color: "#a78bfa",
                          }}
                        >
                          Question {item.id}
                        </span>
                        <span className={`difficulty-badge ${item.difficulty}`}>
                          {item.difficulty}
                        </span>
                      </div>

                      <div className="mcq-question-title">{item.question}</div>

                      <div
                        style={{
                          display: "flex",
                          gap: "8px",
                          flexWrap: "wrap",
                        }}
                      >
                        <button
                          type="button"
                          className="btn-secondary-sm"
                          onClick={() => toggleReveal(item.id)}
                        >
                          {isRevealed ? (
                            <>
                              <EyeOff size={13} /> Hide Answer
                            </>
                          ) : (
                            <>
                              <Eye size={13} /> Show Model Answer
                            </>
                          )}
                        </button>

                        {isRevealed && (
                          <>
                            <button
                              type="button"
                              className="btn-secondary-sm"
                              onClick={() => markSelfGrade(item.id, "correct")}
                              style={
                                grade === "correct"
                                  ? {
                                      background: "var(--success-bg)",
                                      borderColor: "var(--success)",
                                      color: "#6ee7b7",
                                    }
                                  : {}
                              }
                            >
                              <CheckCircle2 size={13} /> Got It Right
                            </button>
                            <button
                              type="button"
                              className="btn-secondary-sm"
                              onClick={() => markSelfGrade(item.id, "review")}
                              style={
                                grade === "review"
                                  ? {
                                      background: "var(--warning-bg)",
                                      borderColor: "var(--warning)",
                                      color: "#fcd34d",
                                    }
                                  : {}
                              }
                            >
                              <RotateCcw size={13} /> Needs Review
                            </button>
                          </>
                        )}
                      </div>

                      {isRevealed && (
                        <div className="mcq-explanation-box">
                          <strong style={{ color: "var(--text-main)" }}>
                            Model Answer:
                          </strong>
                          <p style={{ marginTop: "5px" }}>{item.answer}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div style={{ marginTop: "18px" }}>
                <button
                  type="button"
                  onClick={() => setSubmitted(true)}
                  disabled={gradedCount === 0}
                >
                  <CheckCircle2 size={16} /> Complete & View Score Summary
                </button>
              </div>
            </div>
          ) : (
            <div className="reading-surface">
              {quiz ||
                "Select an uploaded document and click Generate Quiz."}
            </div>
          )}

          <div className="result-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={copyQuiz}
              disabled={!quiz}
            >
              <Copy size={15} /> Copy Quiz
            </button>

            <button
              type="button"
              className="btn-secondary"
              onClick={downloadQuiz}
              disabled={!quiz}
            >
              <Download size={15} /> Download
            </button>
          </div>
        </section>
      </div>
    </AppLayout>
  );
}

export default Quiz;
