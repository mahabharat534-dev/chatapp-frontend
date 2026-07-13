import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import "./AdminDashboard.css";

const API = process.env.REACT_APP_API_URL;

export default function AdminDashboard() {
    const { token } = useAuth();
    const [tab, setTab] = useState("overview");
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [posts, setPosts] = useState([]);
    const [reports, setReports] = useState([]);
    const [activity, setActivity] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const authHeader = { headers: { Authorization: `Bearer ${token}` } };

    const loadOverview = async () => {
        const [s, a] = await Promise.all([
            axios.get(`${API}/api/admin/stats`, authHeader),
            axios.get(`${API}/api/admin/message-activity`, authHeader),
        ]);
        setStats(s.data);
        setActivity(a.data);
    };

    const loadUsers = async () => {
        const res = await axios.get(`${API}/api/admin/users`, authHeader);
        setUsers(res.data);
    };

    const loadPosts = async () => {
        const res = await axios.get(`${API}/api/admin/posts`, authHeader);
        setPosts(res.data);
    };

    const loadReports = async () => {
        const res = await axios.get(`${API}/api/admin/reports`, authHeader);
        setReports(res.data);
    };

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            setError("");
            try {
                if (tab === "overview") await loadOverview();
                if (tab === "users") await loadUsers();
                if (tab === "posts") await loadPosts();
                if (tab === "reports") await loadReports();
            } catch (err) {
                setError(err.response?.data?.message || "Failed to load data");
            } finally {
                setLoading(false);
            }
        };
        load();
        // eslint-disable-next-line
    }, [tab]);

    const deleteUser = async (id) => {
        if (!window.confirm("Delete this user? This cannot be undone.")) return;
        await axios.delete(`${API}/api/admin/users/${id}`, authHeader);
        setUsers(users.filter((u) => u._id !== id));
    };

    const deletePost = async (id) => {
        if (!window.confirm("Delete this post?")) return;
        await axios.delete(`${API}/api/admin/posts/${id}`, authHeader);
        setPosts(posts.filter((p) => p._id !== id));
    };

    const updateReportStatus = async (id, status) => {
        const res = await axios.patch(`${API}/api/admin/reports/${id}`, { status }, authHeader);
        setReports(reports.map((r) => (r._id === id ? res.data : r)));
    };

    return (
        <div className="admin-dashboard">
            <header className="admin-header">
                <h1>Admin Dashboard</h1>
            </header>

            <nav className="admin-tabs">
                {["overview", "users", "posts", "reports"].map((t) => (
                    <button
                        key={t}
                        className={tab === t ? "active" : ""}
                        onClick={() => setTab(t)}
                    >
                        {t.charAt(0).toUpperCase() + t.slice(1)}
                    </button>
                ))}
            </nav>

            <main className="admin-content">
                {error && <div className="admin-error">{error}</div>}
                {loading ? (
                    <div className="admin-loading">Loading...</div>
                ) : (
                    <>
                        {tab === "overview" && stats && (
                            <div className="admin-overview">
                                <div className="stat-grid">
                                    <div className="stat-card">
                                        <span className="stat-value">{stats.totalUsers}</span>
                                        <span className="stat-label">Total Users</span>
                                    </div>
                                    <div className="stat-card">
                                        <span className="stat-value">{stats.totalPosts}</span>
                                        <span className="stat-label">Total Posts</span>
                                    </div>
                                    <div className="stat-card">
                                        <span className="stat-value">{stats.totalMessages}</span>
                                        <span className="stat-label">Total Messages</span>
                                    </div>
                                    <div className="stat-card highlight">
                                        <span className="stat-value">{stats.pendingReports}</span>
                                        <span className="stat-label">Pending Reports</span>
                                    </div>
                                </div>

                                <h3>Message Activity (Last 7 Days)</h3>
                                <div className="activity-chart">
                                    {activity.length === 0 && <p className="empty">No message activity yet.</p>}
                                    {activity.map((day) => (
                                        <div key={day._id} className="activity-bar-row">
                                            <span className="activity-date">{day._id}</span>
                                            <div className="activity-bar-track">
                                                <div
                                                    className="activity-bar-fill"
                                                    style={{ width: `${Math.min(day.count * 8, 100)}%` }}
                                                />
                                            </div>
                                            <span className="activity-count">{day.count}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {tab === "users" && (
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Phone</th>
                                        <th>Online</th>
                                        <th>Joined</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map((u) => (
                                        <tr key={u._id}>
                                            <td>{u.name}</td>
                                            <td>{u.email}</td>
                                            <td>{u.phone || "—"}</td>
                                            <td>{u.isOnline ? "🟢" : "⚪"}</td>
                                            <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                                            <td>
                                                <button className="danger-btn" onClick={() => deleteUser(u._id)}>
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}

                        {tab === "posts" && (
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Author</th>
                                        <th>Content</th>
                                        <th>Likes</th>
                                        <th>Comments</th>
                                        <th>Posted</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {posts.map((p) => (
                                        <tr key={p._id}>
                                            <td>{p.author?.name || "Unknown"}</td>
                                            <td className="content-cell">{p.content?.slice(0, 60) || "—"}</td>
                                            <td>{p.likes?.length || 0}</td>
                                            <td>{p.comments?.length || 0}</td>
                                            <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                                            <td>
                                                <button className="danger-btn" onClick={() => deletePost(p._id)}>
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}

                        {tab === "reports" && (
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Reported By</th>
                                        <th>Type</th>
                                        <th>Reason</th>
                                        <th>Status</th>
                                        <th>Date</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {reports.length === 0 && (
                                        <tr>
                                            <td colSpan="6" className="empty">No reports yet.</td>
                                        </tr>
                                    )}
                                    {reports.map((r) => (
                                        <tr key={r._id}>
                                            <td>{r.reportedBy?.name || "Unknown"}</td>
                                            <td>{r.targetType}</td>
                                            <td>{r.reason}</td>
                                            <td>
                                                <span className={`status-badge ${r.status}`}>{r.status}</span>
                                            </td>
                                            <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                                            <td className="action-cell">
                                                {r.status === "pending" && (
                                                    <>
                                                        <button onClick={() => updateReportStatus(r._id, "reviewed")}>
                                                            Resolve
                                                        </button>
                                                        <button
                                                            className="danger-btn"
                                                            onClick={() => updateReportStatus(r._id, "dismissed")}
                                                        >
                                                            Dismiss
                                                        </button>
                                                    </>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </>
                )}
            </main>
        </div>
    );
}