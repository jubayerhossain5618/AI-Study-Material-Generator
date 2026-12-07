import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Layers,
  RefreshCw,
  RotateCw,
  Shuffle,
  Sparkles,
  Trash2,
} from "lucide-react";
import AppLayout from "../components/AppLayout";
import Loader from "../components/Loader";
import { apiFetch } from "../utils/api";
import { cleanMarkdown, parseFlashcards } from "../utils/parsers";
import { showToast } from "../utils/toast";

function Flashcards() {
  const [searchParams] = useSearchParams();
  const initialDocId = searchParams.get("doc") || "";
  const initialMaterialId = searchParams.get("material") || "";

  const [documents, setDocuments] = useState([]);
  const [selectedDocument, setSelectedDocument] = useState(initialDocId);
  const [count, setCount] = useState(15);

  const [flashcards, setFlashcards] = useState("");
  const [cards, setCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredIds, setMasteredIds] = useState([]);
  const [viewMode, setViewMode] = useState("3d");

  const [savedDecks, setSavedDecks] = useState([]);
  const [activeMaterialId, setActiveMaterialId] = useState(initialMaterialId);
  const [loading, setLoading] = useState(false);

  const applyFlashcardContent = (rawContent, matId = "") => {
    setFlashcards(cleanMarkdown(rawContent));
    setActiveMaterialId(matId);
    const parsed = parseFlashcards(rawContent);
    setCards(parsed);
    setCurrentIndex(0);
    setIsFlipped(false);
    setMasteredIds([]);
    setViewMode(parsed.length > 0 ? "3d" : "text");
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const [docsRes, matsRes] = await Promise.all([
          apiFetch("/api/documents"),
          apiFetch("/api/ai/materials?type=flashcard"),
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
          setSavedDecks(matsData);
          if (initialMaterialId) {
            const target = matsData.find((m) => m._id === initialMaterialId);
            if (target) {
              applyFlashcardContent(target.content, target._id);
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

  const generateFlashcards = async () => {
    if (!selectedDocument) {
      showToast("Please select an uploaded document first.", "error");
      return;
    }

    try {
      setLoading(true);
      setFlashcards("");
      setCards([]);

      const res = await apiFetch(`/api/ai/flashcards/${selectedDocument}`, {
        method: "POST",
        body: { count: Number(count) },
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.message || "Flashcard generation failed.", "error");
        return;
      }

      if (!data.content || !data.content.trim()) {
        showToast("AI returned an empty flashcard response.", "error");
        return;
      }

      applyFlashcardContent(data.content, data._id);
      setSavedDecks((prev) => [data, ...prev]);
      showToast("3D Flashcard deck generated!", "success");
    } catch (error) {
      console.error("Flashcard generation error:", error);
      showToast("AI connection failed. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const shuffleDeck = () => {
    if (cards.length < 2) return;
    const shuffled = [...cards].sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setCurrentIndex(0);
    setIsFlipped(false);
    showToast("Flashcard deck shuffled!", "info");
  };

  const toggleMastered = (cardId) => {
    setMasteredIds((prev) =>
      prev.includes(cardId)
        ? prev.filter((id) => id !== cardId)
        : [...prev, cardId]
    );
  };

  const copyFlashcards = async () => {
    if (!flashcards) return;
    try {
      await navigator.clipboard.writeText(flashcards);
      showToast("Flashcards copied to clipboard!", "success");
    } catch (error) {
      console.error("Copy error:", error);
    }
  };

  const downloadFlashcards = () => {
    if (!flashcards) return;
    const blob = new Blob([flashcards], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "AI-Flashcards.txt";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Flashcards downloaded!", "info");
  };

  const deleteSavedDeck = async (e, id) => {
    e.stopPropagation();
    try {
      const res = await apiFetch(`/api/ai/materials/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setSavedDecks((prev) => prev.filter((item) => item._id !== id));
        if (activeMaterialId === id) {
          setFlashcards("");
          setCards([]);
          setActiveMaterialId("");
        }
        showToast("Saved flashcard deck deleted.", "info");
      }
    } catch (error) {
      console.error("Delete deck error:", error);
    }
  };

  const currentCard = cards[currentIndex];
  const progressPercent =
    cards.length > 0 ? ((currentIndex + 1) / cards.length) * 100 : 0;
  const allMastered = cards.length > 0 && masteredIds.length === cards.length;

  return (
    <AppLayout
      title="Flashcards"
      subtitle="Active recall with 3D flip animations and mastery tracking"
    >
      <div className="tool-split-grid">
        {/* CONTROLS */}
        <section className="panel-card">
          <div className="panel-header">
            <h3>
              <Sparkles size={17} color="#a78bfa" /> Configure Deck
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
            <label>Deck Size</label>
            <select
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
            >
              <option value={10}>10 Flashcards</option>
              <option value={15}>15 Flashcards</option>
              <option value={20}>20 Flashcards</option>
              <option value={25}>25 Flashcards</option>
            </select>
          </div>

          <button
            type="button"
            onClick={generateFlashcards}
            disabled={loading}
            style={{ width: "100%" }}
          >
            {loading ? (
              "Generating..."
            ) : flashcards ? (
              <>
                <RefreshCw size={15} /> Regenerate Deck
              </>
            ) : (
              <>
                <Sparkles size={15} /> Generate Flashcards
              </>
            )}
          </button>

          {savedDecks.length > 0 && (
            <div className="saved-history-list">
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  color: "var(--text-muted)",
                  textTransform: "uppercase",
                }}
              >
                Saved Decks ({savedDecks.length})
              </span>
              {savedDecks.slice(0, 6).map((item) => {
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
                      applyFlashcardContent(item.content, item._id);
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
                      onClick={(e) => deleteSavedDeck(e, item._id)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* 3D DECK WORKSPACE */}
        <section className="panel-card">
          <div className="panel-header">
            <h3>
              <Layers size={17} color="#35c5e8" /> Study Deck
            </h3>

            {flashcards && cards.length > 0 && (
              <div className="view-mode-tabs">
                <button
                  type="button"
                  className={`view-tab-btn ${viewMode === "3d" ? "active" : ""}`}
                  onClick={() => setViewMode("3d")}
                >
                  3D Cards ({cards.length})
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
              text="Building your 3D flashcard deck..."
              subtext="Extracting key definitions and recall prompts"
            />
          ) : viewMode === "3d" && cards.length > 0 && currentCard ? (
            <div className="flashcard-deck-container">
              <div
                style={{
                  width: "100%",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  fontSize: "13.5px",
                  fontWeight: 600,
                }}
              >
                <span>
                  Card {currentIndex + 1} of {cards.length}
                </span>
                <span style={{ color: "#6ee7b7" }}>
                  Mastered: {masteredIds.length} / {cards.length}
                </span>
              </div>

              <div className="flashcard-progress-bar">
                <div
                  className="flashcard-progress-fill"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              {allMastered && (
                <div
                  style={{
                    width: "100%",
                    padding: "12px 16px",
                    borderRadius: "var(--radius-md)",
                    background: "var(--success-bg)",
                    border: "1px solid rgba(16, 185, 129, 0.3)",
                    color: "#6ee7b7",
                    fontSize: "13.5px",
                    fontWeight: 600,
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <CheckCircle2 size={17} />
                  <span>
                    Deck Complete! You marked all {cards.length} flashcards as
                    mastered.
                  </span>
                </div>
              )}

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentCard.id + "-" + currentIndex}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.2 }}
                  style={{ width: "100%", display: "flex", justifyContent: "center" }}
                >
                  <div
                    className="flashcard-3d-scene"
                    onClick={() => setIsFlipped(!isFlipped)}
                  >
                    <div
                      className={`flashcard-3d-inner ${
                        isFlipped ? "is-flipped" : ""
                      }`}
                    >
                      <div className="flashcard-3d-face flashcard-3d-front">
                        <span className="flashcard-face-label">
                          Question / Prompt
                        </span>
                        <div className="flashcard-face-content">
                          {currentCard.question}
                        </div>
                        <span className="flashcard-face-hint">
                          Click card to flip to answer
                        </span>
                      </div>

                      <div className="flashcard-3d-face flashcard-3d-back">
                        <span className="flashcard-face-label">Answer</span>
                        <div className="flashcard-face-content">
                          {currentCard.answer}
                        </div>
                        <span className="flashcard-face-hint">
                          Click card to flip back
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="flashcard-controls">
                <button
                  type="button"
                  className="btn-secondary-sm"
                  disabled={currentIndex === 0}
                  onClick={() => {
                    setIsFlipped(false);
                    setCurrentIndex((i) => Math.max(0, i - 1));
                  }}
                >
                  <ChevronLeft size={15} /> Previous
                </button>

                <button
                  type="button"
                  onClick={() => setIsFlipped(!isFlipped)}
                >
                  <RotateCw size={15} /> Flip Card
                </button>

                <button
                  type="button"
                  className="btn-secondary-sm"
                  onClick={() => toggleMastered(currentCard.id)}
                  style={
                    masteredIds.includes(currentCard.id)
                      ? {
                          background: "var(--success-bg)",
                          borderColor: "var(--success)",
                          color: "#6ee7b7",
                        }
                      : {}
                  }
                >
                  <CheckCircle2 size={14} />
                  {masteredIds.includes(currentCard.id)
                    ? "Mastered"
                    : "Mark Mastered"}
                </button>

                <button
                  type="button"
                  className="btn-secondary-sm"
                  onClick={shuffleDeck}
                >
                  <Shuffle size={14} /> Shuffle
                </button>

                <button
                  type="button"
                  className="btn-secondary-sm"
                  disabled={currentIndex === cards.length - 1}
                  onClick={() => {
                    setIsFlipped(false);
                    setCurrentIndex((i) =>
                      Math.min(cards.length - 1, i + 1)
                    );
                  }}
                >
                  Next <ChevronRight size={15} />
                </button>
              </div>
            </div>
          ) : (
            <div className="reading-surface">
              {flashcards ||
                "Select an uploaded document and click Generate Flashcards."}
            </div>
          )}

          <div className="result-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={copyFlashcards}
              disabled={!flashcards}
            >
              <Copy size={15} /> Copy Deck
            </button>

            <button
              type="button"
              className="btn-secondary"
              onClick={downloadFlashcards}
              disabled={!flashcards}
            >
              <Download size={15} /> Download
            </button>
          </div>
        </section>
      </div>
    </AppLayout>
  );
}

export default Flashcards;
