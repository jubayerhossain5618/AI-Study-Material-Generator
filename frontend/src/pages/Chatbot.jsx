import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Bot, Copy, Send, Sparkles, Trash2, User } from "lucide-react";
import AppLayout from "../components/AppLayout";
import { apiFetch } from "../utils/api";
import { cleanMarkdown } from "../utils/parsers";
import { showToast } from "../utils/toast";

const DEFAULT_GREETING = {
  sender: "ai",
  text: "Hello! I am your AI Study Tutor. Select a document above and ask me any question about your study material.",
  time: "",
};

const QUICK_PROMPTS = [
  "Summarize the main concepts in simple terms",
  "What are 5 likely exam questions from this material?",
  "List all key definitions and formulas",
  "Explain the hardest topic step-by-step",
];

function Chatbot() {
  const [searchParams] = useSearchParams();
  const initialDocId = searchParams.get("doc") || "";

  const [documents, setDocuments] = useState([]);
  const [selectedDocument, setSelectedDocument] = useState(initialDocId);
  const [messages, setMessages] = useState([DEFAULT_GREETING]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    const loadDocuments = async () => {
      try {
        const res = await apiFetch("/api/documents");
        const data = await res.json();

        if (res.ok && Array.isArray(data)) {
          setDocuments(data);
          if (data.length > 0 && !initialDocId) {
            setSelectedDocument((prev) => prev || data[0]._id);
          }
        }
      } catch (error) {
        console.error("Document loading error:", error);
      }
    };

    loadDocuments();
  }, [initialDocId]);

  useEffect(() => {
    const loadHistory = async () => {
      if (!selectedDocument) {
        setMessages([DEFAULT_GREETING]);
        return;
      }

      try {
        const res = await apiFetch(
          `/api/chat/history?documentId=${selectedDocument}`
        );
        const data = await res.json();

        if (res.ok && Array.isArray(data)) {
          const docChats = data.filter(
            (c) => (c.documentId?._id || c.documentId) === selectedDocument
          );

          if (docChats.length === 0) {
            setMessages([DEFAULT_GREETING]);
          } else {
            const historyMessages = [DEFAULT_GREETING];
            docChats.forEach((c) => {
              const t = c.createdAt
                ? new Date(c.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "";
              historyMessages.push({
                sender: "user",
                text: c.question,
                time: t,
              });
              historyMessages.push({
                sender: "ai",
                text: cleanMarkdown(c.answer),
                time: t,
              });
            });
            setMessages(historyMessages);
          }
        }
      } catch (error) {
        console.error("Chat history error:", error);
      }
    };

    loadHistory();
  }, [selectedDocument]);

  const sendMessage = async (overrideQuestion) => {
    const question = (
      typeof overrideQuestion === "string" ? overrideQuestion : input
    ).trim();

    if (!selectedDocument) {
      showToast("Please select a study document first.", "error");
      return;
    }

    if (!question) {
      showToast("Please enter a question.", "error");
      return;
    }

    const nowTime = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    setMessages((previous) => [
      ...previous,
      {
        sender: "user",
        text: question,
        time: nowTime,
      },
    ]);

    if (typeof overrideQuestion !== "string") {
      setInput("");
    }
    setLoading(true);

    try {
      const res = await apiFetch(`/api/chat/${selectedDocument}`, {
        method: "POST",
        body: { question },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "AI Tutor request failed.");
      }

      if (!data.answer || !data.answer.trim()) {
        throw new Error("AI returned an empty answer.");
      }

      setMessages((previous) => [
        ...previous,
        {
          sender: "ai",
          text: cleanMarkdown(data.answer),
          time: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    } catch (error) {
      setMessages((previous) => [
        ...previous,
        {
          sender: "ai",
          text: error.message,
          time: nowTime,
        },
      ]);
      showToast(error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = async () => {
    if (!selectedDocument) return;
    try {
      const res = await apiFetch(`/api/chat/document/${selectedDocument}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setMessages([DEFAULT_GREETING]);
        showToast("Chat history cleared for this document.", "info");
      }
    } catch (error) {
      console.error("Clear chat error:", error);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !loading) {
      sendMessage();
    }
  };

  return (
    <AppLayout
      title="AI Chat Tutor"
      subtitle="Ask questions and get answers grounded in your uploaded study materials"
    >
      <div className="chat-workspace">
        <div className="chat-toolbar">
          <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
            <select
              value={selectedDocument}
              onChange={(e) => setSelectedDocument(e.target.value)}
              style={{ minWidth: "280px" }}
            >
              <option value="">-- Select uploaded document --</option>
              {documents.map((doc) => (
                <option key={doc._id} value={doc._id}>
                  {doc.fileName}
                </option>
              ))}
            </select>

            {messages.length > 1 && (
              <button
                type="button"
                className="btn-danger-sm"
                onClick={clearHistory}
              >
                <Trash2 size={14} /> Clear History
              </button>
            )}
          </div>
        </div>

        <div className="prompt-chips-row">
          {QUICK_PROMPTS.map((promptText, idx) => (
            <button
              key={idx}
              type="button"
              className="prompt-chip"
              disabled={loading || !selectedDocument}
              onClick={() => sendMessage(promptText)}
            >
              <Sparkles size={12} color="#35c5e8" /> {promptText}
            </button>
          ))}
        </div>

        <div className="chat-box">
          {messages.map((msg, index) => (
            <div key={index} className={`chat-msg-row ${msg.sender}`}>
              <div className="chat-avatar">
                {msg.sender === "user" ? (
                  <User size={16} />
                ) : (
                  <Bot size={16} />
                )}
              </div>

              <div className="chat-bubble">
                <div>{msg.text}</div>
                <div className="chat-meta">
                  <span>{msg.time || "Just now"}</span>
                  {msg.sender === "ai" && index > 0 && (
                    <button
                      type="button"
                      className="btn-ghost"
                      style={{ padding: "2px 6px", fontSize: "11px" }}
                      onClick={async () => {
                        await navigator.clipboard.writeText(msg.text);
                        showToast("Answer copied!", "success");
                      }}
                    >
                      <Copy size={11} /> Copy
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="chat-msg-row ai">
              <div className="chat-avatar">
                <Bot size={16} />
              </div>
              <div className="chat-bubble" style={{ color: "var(--text-secondary)" }}>
                Analyzing your study material and formulating an answer...
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        <div className="chat-input-bar">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question from your selected study material..."
            disabled={loading}
          />

          <button
            type="button"
            onClick={() => sendMessage()}
            disabled={loading}
          >
            <Send size={15} />
            <span>{loading ? "Thinking..." : "Send"}</span>
          </button>
        </div>
      </div>
    </AppLayout>
  );
}

export default Chatbot;
