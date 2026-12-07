import { useEffect, useState } from "react";
import {
  FileText,
  Lock,
  MessageSquare,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import AppLayout from "../components/AppLayout";
import Loader from "../components/Loader";
import { apiFetch } from "../utils/api";
import { showToast } from "../utils/toast";

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalDocuments: 0,
    totalMaterials: 0,
    totalChats: 0,
    materialsByType: { summary: 0, mcq: 0, flashcard: 0, quiz: 0 },
  });

  const [users, setUsers] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [chats, setChats] = useState([]);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("users");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAdminData = async () => {
    try {
      const [
        statsResponse,
        usersResponse,
        documentsResponse,
        chatsResponse,
      ] = await Promise.all([
        apiFetch("/api/admin/dashboard"),
        apiFetch("/api/admin/users"),
        apiFetch("/api/admin/documents"),
        apiFetch("/api/admin/chats"),
      ]);

      const statsData = await statsResponse.json();
      const usersData = await usersResponse.json();
      const documentsData = await documentsResponse.json();
      const chatsData = await chatsResponse.json();

      if (!statsResponse.ok) {
        setError(statsData.message || "Unable to load admin statistics.");
        return;
      }

      setStats(statsData);
      setUsers(Array.isArray(usersData) ? usersData : []);
      setDocuments(Array.isArray(documentsData) ? documentsData : []);
      setChats(Array.isArray(chatsData) ? chatsData : []);
      setError("");
    } catch (error) {
      console.error("Admin dashboard error:", error);
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const deleteUser = async (userId, userName) => {
    if (!window.confirm(`Are you sure you want to delete user "${userName}"?`)) {
      return;
    }

    try {
      const response = await apiFetch(`/api/admin/users/${userId}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || "Unable to delete user.", "error");
        return;
      }

      showToast(data.message || "User deleted successfully.", "success");
      await loadAdminData();
    } catch (error) {
      console.error("Delete user error:", error);
      showToast("Unable to connect to the server.", "error");
    }
  };

  const toggleUserRole = async (user) => {
    const nextRole = user.role === "admin" ? "student" : "admin";
    if (!window.confirm(`Change ${user.name}'s role to "${nextRole}"?`)) {
      return;
    }

    try {
      const res = await apiFetch(`/api/admin/users/${user._id}/role`, {
        method: "PUT",
        body: { role: nextRole },
      });
      const data = await res.json();

      if (!res.ok) {
        showToast(data.message || "Could not update role.", "error");
        return;
      }

      showToast(data.message, "success");
      await loadAdminData();
    } catch (error) {
      console.error("Role update error:", error);
    }
  };

  const deleteDocument = async (documentId, fileName) => {
    if (!window.confirm(`Are you sure you want to delete "${fileName}"?`)) {
      return;
    }

    try {
      const response = await apiFetch(`/api/admin/documents/${documentId}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || "Unable to delete document.", "error");
        return;
      }

      showToast("Document deleted successfully.", "success");
      await loadAdminData();
    } catch (error) {
      console.error("Delete document error:", error);
      showToast("Unable to connect to the server.", "error");
    }
  };

  const deleteChat = async (chatId) => {
    try {
      const response = await apiFetch(`/api/admin/chats/${chatId}`, {
        method: "DELETE",
      });
      if (response.ok) {
        showToast("Chat entry deleted.", "info");
        setChats((prev) => prev.filter((c) => c._id !== chatId));
      }
    } catch (error) {
      console.error("Delete chat error:", error);
    }
  };

  const q = search.toLowerCase();
  const filteredUsers = users.filter(
    (u) =>
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.role?.toLowerCase().includes(q)
  );
  const filteredDocs = documents.filter(
    (d) =>
      d.fileName?.toLowerCase().includes(q) ||
      d.userId?.name?.toLowerCase().includes(q) ||
      d.userId?.email?.toLowerCase().includes(q)
  );
  const filteredChats = chats.filter(
    (c) =>
      c.question?.toLowerCase().includes(q) ||
      c.userId?.name?.toLowerCase().includes(q) ||
      c.userId?.email?.toLowerCase().includes(q)
  );

  return (
    <AppLayout
      title="Admin Dashboard"
      subtitle="Platform telemetry, user management, and content moderation"
      search={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search users, files, or chats..."
    >
      {loading && <Loader text="Loading administrative telemetry..." />}

      {error && (
        <div className="panel-card" style={{ color: "#fca5a5" }}>
          {error}
        </div>
      )}

      {!loading && !error && (
        <>
          <section className="stats-grid">
            <div className="stat-card">
              <div>
                <div className="stat-label">Registered Users</div>
                <div className="stat-value">{stats.totalUsers}</div>
              </div>
              <div className="stat-icon-box">
                <Users size={20} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Uploaded Documents</div>
                <div className="stat-value">{stats.totalDocuments}</div>
              </div>
              <div className="stat-icon-box">
                <FileText size={20} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Generated Materials</div>
                <div className="stat-value">{stats.totalMaterials}</div>
              </div>
              <div className="stat-icon-box">
                <Sparkles size={20} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">AI Tutor Queries</div>
                <div className="stat-value">{stats.totalChats}</div>
              </div>
              <div className="stat-icon-box">
                <MessageSquare size={20} />
              </div>
            </div>
          </section>

          <section className="panel-card">
            <div className="panel-header">
              <div className="view-mode-tabs">
                <button
                  type="button"
                  className={`view-tab-btn ${
                    activeTab === "users" ? "active" : ""
                  }`}
                  onClick={() => setActiveTab("users")}
                >
                  Users ({filteredUsers.length})
                </button>
                <button
                  type="button"
                  className={`view-tab-btn ${
                    activeTab === "documents" ? "active" : ""
                  }`}
                  onClick={() => setActiveTab("documents")}
                >
                  Documents ({filteredDocs.length})
                </button>
                <button
                  type="button"
                  className={`view-tab-btn ${
                    activeTab === "chats" ? "active" : ""
                  }`}
                  onClick={() => setActiveTab("chats")}
                >
                  AI Chats ({filteredChats.length})
                </button>
              </div>
            </div>

            {activeTab === "users" && (
              <div className="table-scroll">
                {filteredUsers.length === 0 ? (
                  <p style={{ color: "var(--text-secondary)" }}>
                    No matching users found.
                  </p>
                ) : (
                  <table className="saas-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((user) => (
                        <tr key={user._id}>
                          <td>
                            <strong>{user.name}</strong>
                          </td>
                          <td style={{ color: "var(--text-secondary)" }}>
                            {user.email}
                          </td>
                          <td>
                            <span className={`role-pill ${user.role}`}>
                              {user.role}
                            </span>
                          </td>
                          <td>
                            <div
                              style={{
                                display: "flex",
                                gap: "8px",
                                alignItems: "center",
                              }}
                            >
                              <button
                                type="button"
                                className="btn-secondary-sm"
                                onClick={() => toggleUserRole(user)}
                              >
                                {user.role === "admin"
                                  ? "Make Student"
                                  : "Make Admin"}
                              </button>

                              {user.role === "admin" ? (
                                <span
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "4px",
                                    fontSize: "12px",
                                    color: "var(--text-muted)",
                                  }}
                                >
                                  <Lock size={12} /> Protected
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  className="btn-danger-sm"
                                  onClick={() =>
                                    deleteUser(user._id, user.name)
                                  }
                                >
                                  <Trash2 size={13} /> Delete
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {activeTab === "documents" && (
              <div className="table-scroll">
                {filteredDocs.length === 0 ? (
                  <p style={{ color: "var(--text-secondary)" }}>
                    No matching documents found.
                  </p>
                ) : (
                  <table className="saas-table">
                    <thead>
                      <tr>
                        <th>File Name</th>
                        <th>Uploaded By</th>
                        <th>Email</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredDocs.map((doc) => (
                        <tr key={doc._id}>
                          <td>
                            <strong>{doc.fileName}</strong>
                          </td>
                          <td>{doc.userId?.name || "Unknown User"}</td>
                          <td style={{ color: "var(--text-secondary)" }}>
                            {doc.userId?.email || "N/A"}
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn-danger-sm"
                              onClick={() =>
                                deleteDocument(doc._id, doc.fileName)
                              }
                            >
                              <Trash2 size={13} /> Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {activeTab === "chats" && (
              <div className="table-scroll">
                {filteredChats.length === 0 ? (
                  <p style={{ color: "var(--text-secondary)" }}>
                    No matching chat history found.
                  </p>
                ) : (
                  <table className="saas-table">
                    <thead>
                      <tr>
                        <th>User</th>
                        <th>Question</th>
                        <th>AI Answer</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredChats.map((chat) => (
                        <tr key={chat._id}>
                          <td>
                            <strong>{chat.userId?.name || "Unknown"}</strong>
                            <div className="file-meta-sub">
                              {chat.userId?.email || ""}
                            </div>
                          </td>
                          <td>{chat.question}</td>
                          <td
                            style={{
                              whiteSpace: "pre-wrap",
                              maxWidth: "440px",
                              fontSize: "13px",
                              color: "var(--text-secondary)",
                            }}
                          >
                            {chat.answer}
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn-danger-sm"
                              onClick={() => deleteChat(chat._id)}
                            >
                              <Trash2 size={13} /> Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}
          </section>
        </>
      )}
    </AppLayout>
  );
}

export default AdminDashboard;
