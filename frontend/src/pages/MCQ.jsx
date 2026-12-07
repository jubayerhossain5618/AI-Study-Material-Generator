import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  CheckCircle2,
  Copy,
  Download,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trash2,
  XCircle,
} from "lucide-react";
import AppLayout from "../components/AppLayout";
import Loader from "../components/Loader";
import { apiFetch } from "../utils/api";
import { cleanMarkdown, parseMCQs } from "../utils/parsers";
import { showToast } from "../utils/toast";

function MCQ() {
  const [searchParams] = useSearchParams();
  const initialDocId = searchParams.get("doc") || "";
  const initialMaterialId = searchParams.get("material") || "";

  const [documents, setDocuments] = useState([]);
  const [selectedDocument, setSelectedDocument] = useState(initialDocId);
  const [count, setCount] = useState(10);
  const [difficulty, setDifficulty] = useState("mixed");

  const [mcqs, setMcqs] = useState("");
  const [parsedQuestions, setParsedQuestions] = useState([]);
  const [userAnswers, setUserAnswers] = useState({});
  const [viewMode, setViewMode] = useState("interactive");

  const [savedMcqSets, setSavedMcqSets] = useState([]);
  const [activeMaterialId, setActiveMaterialId] = useState(initialMaterialId);
  const [loading, setLoading] = useState(false);

  const applyMcqContent = (rawContent, matId = "") => {
    setMcqs(cleanMarkdown(rawContent));
    setActiveMaterialId(matId);
    const parsed = parseMCQs(rawContent);
    setParsedQuestions(parsed);
    setUserAnswers({});
    setViewMode(parsed.length > 0 ? "interactive" : "text");
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const [docsRes, matsRes] = await Promise.all([
          apiFetch("/api/documents"),
          apiFetch("/api/ai/materials?type=mcq"),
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
          setSavedMcqSets(matsData);
          if (initialMaterialId) {
            const target = matsData.find((m) => m._id === initialMaterialId);
            if (target) {
              applyMcqContent(target.content, target._id);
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

  const generateMCQ = async () => {
    if (!selectedDocument) {
      showToast("Please select an uploaded document first.", "error");
      return;
    }

    try {
      setLoading(true);
      setMcqs("");
      setParsedQuestions([]);
      setUserAnswers({});

      const res = await apiFetch(`/api/ai/mcq/${selectedDocument}`, {
        method: "POST",
        body: {
          count: Number(count),
          difficulty,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.message || "MCQ generation failed.", "error");
        return;
      }

      if (!data.content || !data.content.trim()) {
        showToast("AI returned an empty MCQ response.", "error");
        return;
      }

      applyMcqContent(data.content, data._id);
      setSavedMcqSets((prev) => [data, ...prev]);
      showToast("Interactive MCQs ready!", "success");
    } catch (error) {
      console.error("MCQ generation error:", error);
      showToast("AI connection failed. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (questionId, letter) => {
    if (userAnswers[questionId]) return;
    setUserAnswers((prev) => ({
      ...prev,
      [questionId]: letter,
    }));
  };

  const copyMCQ = async () => {
    if (!mcqs) return;
    try {
      await navigator.clipboard.writeText(mcqs);
      showToast("MCQs copied to clipboard!", "success");
    } catch (error) {
      console.error("Copy error:", error);
    }
  };

  const downloadMCQ = () => {
    if (!mcqs) return;
    const blob = new Blob([mcqs], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "AI-MCQs.txt";
    a.click();
    URL.revokeObjectURL(url);
    showToast("MCQs downloaded!", "info");
  };

  const deleteSavedMcq = async (e, id) => {
    e.stopPropagation();
    try {
      const res = await apiFetch(`/api/ai/materials/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setSavedMcqSets((prev) => prev.filter((item) => item._id !== id));
        if (activeMaterialId === id) {
          setMcqs("");
          setParsedQuestions([]);
          setActiveMaterialId("");
        }
        showToast("Saved MCQ set deleted.", "info");
      }
    } catch (error) {
      console.error("Delete MCQ error:", error);
    }
  };

  const answeredCount = Object.keys(userAnswers).length;
  const correctCount = parsedQuestions.filter(
    (q) => userAnswers[q.id] === q.answer
  ).length;

  return (
    <AppLayout
      title="MCQ Generator"
      subtitle="Practice auto-graded multiple-choice questions with instant explanations"
    >
      <div className="tool-split-grid">
        {/* CONTROLS */}
        <section className="panel-card">
          <div className="panel-header">
            <h3>
              <Sparkles size={17} color="#a78bfa" /> Configure MCQs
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
              <option value={20}>20 Questions</option>
            </select>
          </div>

          <div className="control-group">
            <label>Difficulty</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
            >
              <option value="mixed">Balanced Mix</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>

          <button
            type="button"
            onClick={generateMCQ}
            disabled={loading}
            style={{ width: "100%" }}
          >
            {loading ? (
              "Generating..."
            ) : mcqs ? (
              <>
                <RefreshCw size={15} /> Regenerate MCQs
              </>
            ) : (
              <>
                <Sparkles size={15} /> Generate MCQs
              </>
            )}
          </button>

          {savedMcqSets.length > 0 && (
            <div className="saved-history-list">
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  color: "var(--text-muted)",
                  textTransform: "uppercase",
                }}
              >
                Saved Sets ({savedMcqSets.length})
              </span>
              {savedMcqSets.slice(0, 6).map((item) => {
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
                      applyMcqContent(item.content, item._id);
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
                      onClick={(e) => deleteSavedMcq(e, item._id)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* RESULT */}
        <section className="panel-card">
          <div className="panel-header">
            <h3>
              <CheckCircle2 size={17} color="#35c5e8" /> Practice Questions
            </h3>

            {mcqs && parsedQuestions.length > 0 && (
              <div className="view-mode-tabs">
                <button
                  type="button"
                  className={`view-tab-btn ${
                    viewMode === "interactive" ? "active" : ""
                  }`}
                  onClick={() => setViewMode("interactive")}
                >
                  Interactive ({parsedQuestions.length})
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
              text="Crafting multiple-choice questions..."
              subtext="Designing distractors and writing explanations"
            />
          ) : viewMode === "interactive" && parsedQuestions.length > 0 ? (
            <div>
              <div className="mcq-score-banner">
                <div>
                  <strong>
                    Score: {correctCount} / {parsedQuestions.length}
                  </strong>{" "}
                  <span
                    style={{
                      color: "var(--text-secondary)",
                      fontSize: "13.5px",
                    }}
                  >
                    ({answeredCount} of {parsedQuestions.length} answered)
                  </span>
                </div>

                {answeredCount > 0 && (
                  <button
                    type="button"
                    className="btn-secondary-sm"
                    onClick={() => setUserAnswers({})}
                  >
                    <RotateCcw size={13} /> Reset
                  </button>
                )}
              </div>

              <div className="mcq-interactive-list">
                {parsedQuestions.map((q) => {
                  const picked = userAnswers[q.id];
                  const isAnswered = Boolean(picked);

                  return (
                    <div className="mcq-card" key={q.id}>
                      <div className="mcq-question-title">
                        Q{q.id}. {q.question}
                      </div>

                      <div className="mcq-options-grid">
                        {q.options.map((opt) => {
                          let stateClass = "";
                          if (isAnswered) {
                            if (opt.letter === q.answer) stateClass = "correct";
                            else if (opt.letter === picked)
                              stateClass = "wrong";
                          }

                          return (
                            <button
                              key={opt.letter}
                              type="button"
                              className={`mcq-option-btn ${stateClass}`}
                              onClick={() =>
                                handleSelectOption(q.id, opt.letter)
                              }
                              disabled={isAnswered}
                            >
                              <strong>{opt.letter})</strong>
                              <span style={{ flex: 1 }}>{opt.text}</span>
                              {isAnswered && opt.letter === q.answer && (
                                <CheckCircle2 size={16} />
                              )}
                              {isAnswered &&
                                opt.letter === picked &&
                                opt.letter !== q.answer && (
                                  <XCircle size={16} />
                                )}
                            </button>
                          );
                        })}
                      </div>

                      {isAnswered && (
                        <div className="mcq-explanation-box">
                          <strong style={{ color: "var(--text-main)" }}>
                            {picked === q.answer
                              ? "Correct!"
                              : `Incorrect — Correct Answer: ${q.answer}`}
                          </strong>
                          {q.explanation && (
                            <p style={{ marginTop: "4px" }}>{q.explanation}</p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="reading-surface">
              {mcqs ||
                "Select an uploaded document, pick your question count & difficulty, and click Generate MCQs."}
            </div>
          )}

          <div className="result-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={copyMCQ}
              disabled={!mcqs}
            >
              <Copy size={15} /> Copy All
            </button>

            <button
              type="button"
              className="btn-secondary"
              onClick={downloadMCQ}
              disabled={!mcqs}
            >
              <Download size={15} /> Download
            </button>
          </div>
        </section>
      </div>
    </AppLayout>
  );
}

export default MCQ;
