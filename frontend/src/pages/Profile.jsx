import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Edit3,
  KeyRound,
  LogOut,
  Save,
  Shield,
  User,
  X,
} from "lucide-react";
import AppLayout from "../components/AppLayout";
import Loader from "../components/Loader";
import { apiFetch } from "../utils/api";
import { showToast } from "../utils/toast";

function Profile() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const activeTabParam = searchParams.get("tab") || "profile";

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    role: "",
    createdAt: "",
  });

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPass, setChangingPass] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await apiFetch("/api/auth/profile");
        const data = await response.json();

        if (!response.ok) {
          showToast(data.message || "Unable to load profile.", "error");
          return;
        }

        setProfile({
          name: data.name || "",
          email: data.email || "",
          role: data.role || "student",
          createdAt: data.createdAt || "",
        });
      } catch (error) {
        console.error("Profile loading error:", error);
        showToast("Unable to connect to the server.", "error");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const updateProfile = async (e) => {
    e.preventDefault();

    if (!profile.name.trim() || !profile.email.trim()) {
      showToast("Name and email are required.", "error");
      return;
    }

    try {
      setSaving(true);

      const response = await apiFetch("/api/auth/profile", {
        method: "PUT",
        body: {
          name: profile.name.trim(),
          email: profile.email.trim(),
        },
      });

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || "Profile update failed.", "error");
        return;
      }

      setProfile((prev) => ({
        ...prev,
        name: data.name,
        email: data.email,
        role: data.role,
      }));

      localStorage.setItem(
        "user_profile",
        JSON.stringify({
          _id: data._id,
          name: data.name,
          email: data.email,
          role: data.role,
        })
      );

      showToast("Profile updated successfully!", "success");
      setEditMode(false);
    } catch (error) {
      console.error("Profile update error:", error);
      showToast("Unable to connect to the server.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    if (!passwords.currentPassword || !passwords.newPassword) {
      showToast("Please enter current and new passwords.", "error");
      return;
    }

    if (passwords.newPassword.length < 6) {
      showToast("New password must be at least 6 characters.", "error");
      return;
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      showToast("New passwords do not match.", "error");
      return;
    }

    try {
      setChangingPass(true);

      const res = await apiFetch("/api/auth/change-password", {
        method: "PUT",
        body: {
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.message || "Password update failed.", "error");
        return;
      }

      showToast("Password changed successfully!", "success");
      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      console.error("Change password error:", error);
      showToast("Unable to change password.", "error");
    } finally {
      setChangingPass(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user_profile");
    showToast("Logged out successfully", "info");
    navigate("/login");
  };

  return (
    <AppLayout
      title={activeTabParam === "settings" ? "Account Settings" : "Profile"}
      subtitle="Manage your personal information, security, and session"
    >
      {loading ? (
        <Loader text="Loading your profile..." />
      ) : (
        <div className="grid-2">
          {/* PROFILE INFO CARD */}
          <section className="panel-card">
            <div className="panel-header">
              <h3>
                <User size={18} color="#a78bfa" /> Account Information
              </h3>
              {profile.role === "admin" && (
                <Link to="/admin" className="chip-link">
                  <Shield size={14} /> Admin Panel
                </Link>
              )}
            </div>

            <form onSubmit={updateProfile}>
              <div className="control-group">
                <label>Full Name</label>
                {editMode ? (
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) =>
                      setProfile({ ...profile, name: e.target.value })
                    }
                    required
                  />
                ) : (
                  <div
                    style={{
                      padding: "11px 14px",
                      borderRadius: "var(--radius-md)",
                      background: "var(--bg-secondary)",
                      border: "1px solid var(--border-subtle)",
                      fontWeight: 600,
                      fontSize: "14.5px",
                    }}
                  >
                    {profile.name}
                  </div>
                )}
              </div>

              <div className="control-group">
                <label>Email Address</label>
                {editMode ? (
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(e) =>
                      setProfile({ ...profile, email: e.target.value })
                    }
                    required
                  />
                ) : (
                  <div
                    style={{
                      padding: "11px 14px",
                      borderRadius: "var(--radius-md)",
                      background: "var(--bg-secondary)",
                      border: "1px solid var(--border-subtle)",
                      fontWeight: 600,
                      fontSize: "14.5px",
                    }}
                  >
                    {profile.email}
                  </div>
                )}
              </div>

              <div className="control-group">
                <label>Account Role</label>
                <div>
                  <span
                    className={`role-pill ${profile.role}`}
                    style={{ fontSize: "12.5px", padding: "4px 12px" }}
                  >
                    {profile.role}
                  </span>
                </div>
              </div>

              {profile.createdAt && (
                <div className="control-group">
                  <label>Member Since</label>
                  <span
                    style={{
                      color: "var(--text-secondary)",
                      fontSize: "14px",
                    }}
                  >
                    {new Date(profile.createdAt).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </span>
                </div>
              )}

              <div
                style={{
                  marginTop: "20px",
                  display: "flex",
                  gap: "10px",
                  flexWrap: "wrap",
                }}
              >
                {editMode ? (
                  <>
                    <button type="submit" disabled={saving}>
                      <Save size={15} />
                      {saving ? "Saving..." : "Save Changes"}
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setEditMode(false)}
                    >
                      <X size={15} /> Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button type="button" onClick={() => setEditMode(true)}>
                      <Edit3 size={15} /> Edit Profile
                    </button>
                    <button
                      type="button"
                      className="btn-danger-sm"
                      style={{ padding: "10px 16px" }}
                      onClick={logout}
                    >
                      <LogOut size={15} /> Logout
                    </button>
                  </>
                )}
              </div>
            </form>
          </section>

          {/* PASSWORD & SECURITY CARD */}
          <section className="panel-card">
            <div className="panel-header">
              <h3>
                <KeyRound size={18} color="#35c5e8" /> Security & Password
              </h3>
            </div>
            <p
              style={{
                color: "var(--text-secondary)",
                fontSize: "13.5px",
                marginBottom: "18px",
              }}
            >
              Update your password regularly to keep your study library secure.
            </p>

            <form onSubmit={handlePasswordChange}>
              <div className="control-group">
                <label>Current Password</label>
                <input
                  type="password"
                  placeholder="Enter current password"
                  value={passwords.currentPassword}
                  onChange={(e) =>
                    setPasswords({
                      ...passwords,
                      currentPassword: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="control-group">
                <label>New Password</label>
                <input
                  type="password"
                  placeholder="Minimum 6 characters"
                  value={passwords.newPassword}
                  onChange={(e) =>
                    setPasswords({
                      ...passwords,
                      newPassword: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="control-group">
                <label>Confirm New Password</label>
                <input
                  type="password"
                  placeholder="Re-enter new password"
                  value={passwords.confirmPassword}
                  onChange={(e) =>
                    setPasswords({
                      ...passwords,
                      confirmPassword: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <button
                type="submit"
                disabled={changingPass}
                style={{ marginTop: "6px" }}
              >
                <KeyRound size={15} />
                {changingPass ? "Updating..." : "Update Password"}
              </button>
            </form>
          </section>
        </div>
      )}
    </AppLayout>
  );
}

export default Profile;
