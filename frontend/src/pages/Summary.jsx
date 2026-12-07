import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Copy,
  Download,
  FileText,
  RefreshCw,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
} from "lucide-react";
import AppLayout from "../components/AppLayout";
import Loader from "../components/Loader";
import { apiFetch } from "../utils/api";
import { cleanMarkdown } from "../utils/parsers";
import { showToast } from "../utils/toast";

function Summary() {
  const [searchParams] = useSearchParams();
  const initialDocId = searchParams.get("doc") || "";
  const initialMaterialId = searchParams.get("material") || "";

  const [documents, setDocuments] = useState([]);
  const [selectedDocument, setSelectedDocument] = useState(initialDocId);
  const [style, setStyle] = useState("comprehensive");
  const [focusTopic, setFocusTopic] = useState("");
  const [summary, setSummary] = useState("");
  const [savedSummaries, setSavedSummaries] = useState([]);
  const [activeMaterialId, setActiveMaterialId] = useState(initialMaterialId);
  const [loading, setLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [docsRes, matsRes] = await Promise.all([
          apiFetch("/api/documents"),
          apiFetch("/api/ai/materials?type=summary"),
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
          setSavedSummaries(matsData);
          if (initialMaterialId) {
            const target = matsData.find((m) => m._id === initialMaterialId);
            if (target) {
              setSummary(cleanMarkdown(target.content));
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

  const generateSummary = async () => {
    if (!selectedDocument) {
      showToast("Please select an uploaded document first.", "error");
      return;
    }

    try {
      setLoading(true);
      setSummary("");

      const res = await apiFetch(`/api/ai/summary/${selectedDocument}`, {
        method: "POST",
        body: {
          style,
          focusTopic: focusTopic.trim(),
        },
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.message || "Summary generation failed.", "error");
        return;
      }

      if (!data.content || !data.content.trim()) {
        showToast("AI returned an empty summary.", "error");
        return;
      }

      setSummary(cleanMarkdown(data.content));
      setActiveMaterialId(data._id);
      setSavedSummaries((prev) => [data, ...prev]);
      showToast("Summary generated!", "success");
    } catch (error) {
      console.error("Summary generation error:", error);
      showToast("AI connection failed. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const toggleSpeech = () => {
    if (!summary || !window.speechSynthesis) {
      showToast("Voice read-aloud is not supported in this browser.", "error");
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(summary);
    utterance.rate = 1.0;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  const copySummary = async () => {
    if (!summary) return;
    try {
      await navigator.clipboard.writeText(summary);
      showToast("Summary copied to clipboard!", "success");
    } catch (error) {
      console.error("Copy error:", error);
    }
  };

  const downloadSummary = () => {
    if (!summary) return;
    const blob = new Blob([summary], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "AI-Summary.txt";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Summary downloaded!", "info");
  };

  const deleteSavedSummary = async (e, id) => {
    e.stopPropagation();
    try {
      const res = await apiFetch(`/api/ai/materials/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setSavedSummaries((prev) => prev.filter((item) => item._id !== id));
        if (activeMaterialId === id) {
          setSummary("");
          setActiveMaterialId("");
        }
        showToast("Saved summary deleted.", "info");
      }
    } catch (error) {
      console.error("Delete summary error:", error);
    }
  };

  const wordCount = summary ? summary.trim().split(/\s+/).length : 0;
  const readingTimeMin = Math.max(1, Math.ceil(wordCount / 180));

  return (
    <AppLayout
      title="AI Summary"
      subtitle="Distill documents into structured, distraction-free study notes"
    >
      <div className="tool-split-grid">
        {/* CONFIG & HISTORY */}
        <section className="panel-card">
          <div className="panel-header">
            <h3>
              <Sparkles size={17} color="#a78bfa" /> Configure Summary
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
            <label>Summary Format</label>
            <select value={style} onChange={(e) => setStyle(e.target.value)}>
              <option value="comprehensive">Comprehensive Study Notes</option>
              <option value="concise">Concise 2-Minute Overview</option>
              <option value="bullet-points">High-Yield Exam Bullets</option>
              <option value="definitions">Key Terms & Principles</option>
            </select>
          </div>

          <div className="control-group">
            <label>Optional Focus Topic</label>
            <input
              type="text"
              placeholder="e.g., Neural Networks, Chapter 3..."
              value={focusTopic}
              onChange={(e) => setFocusTopic(e.target.value)}
            />
          </div>

          <button
            type="button"
            onClick={generateSummary}
            disabled={loading}
            style={{ width: "100%" }}
          >
            {loading ? (
              "Generating..."
            ) : summary ? (
              <>
                <RefreshCw size={15} /> Regenerate Summary
              </>
            ) : (
              <>
                <Sparkles size={15} /> Generate Summary
              </>
            )}
          </button>

          {savedSummaries.length > 0 && (
            <div className="saved-history-list">
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  color: "var(--text-muted)",
                  textTransform: "uppercase",
                }}
              >
                Saved Summaries ({savedSummaries.length})
              </span>
              {savedSummaries.slice(0, 6).map((item) => {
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
                      setSummary(cleanMarkdown(item.content));
                      setActiveMaterialId(item._id);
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
                      onClick={(e) => deleteSavedSummary(e, item._id)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* RESULT WORKSPACE */}
        <section className="panel-card">
          <div className="panel-header">
            <h3>
              <FileText size={17} color="#35c5e8" /> Generated Summary
            </h3>

            {summary && (
              <span
                style={{
                  fontSize: "12.5px",
                  color: "var(--text-secondary)",
                  fontWeight: 600,
                }}
              >
                {wordCount} words • ~{readingTimeMin} min read
              </span>
            )}
          </div>

          {loading ? (
            <Loader
              text="Synthesizing key concepts..."
              subtext="Extracting core themes, definitions, and exam takeaways"
            />
          ) : (
            <div className="reading-surface">
              {summary ||
                "Select an uploaded document, choose your preferred format, and click Generate Summary."}
            </div>
          )}

          <div className="result-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={copySummary}
              disabled={!summary}
            >
              <Copy size={15} /> Copy
            </button>

            <button
              type="button"
              className="btn-secondary"
              onClick={downloadSummary}
              disabled={!summary}
            >
              <Download size={15} /> Download
            </button>

            <button
              type="button"
              className="btn-secondary"
              onClick={toggleSpeech}
              disabled={!summary}
            >
              {isSpeaking ? (
                <>
                  <VolumeX size={15} /> Stop Reading
                </>
              ) : (
                <>
                  <Volume2 size={15} /> Listen Aloud
                </>
              )}
            </button>
          </div>
        </section>
      </div>
    </AppLayout>
  );
}

export default Summary;
