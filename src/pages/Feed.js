import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import Carousel from "../components/Carousel";

const Feed = () => {
    const { user, token, logout } = useAuth();
    const navigate = useNavigate();
    const [posts, setPosts] = useState([]);
    const [content, setContent] = useState("");
    const [images, setImages] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [loading, setLoading] = useState(false);
    const [comment, setComment] = useState({});

    const API = process.env.REACT_APP_API_URL;
    const headers = { Authorization: `Bearer ${token}` };

    useEffect(() => { fetchPosts(); }, []);

    const fetchPosts = async () => {
        try {
            const res = await axios.get(`${API}/api/posts`, { headers });
            setPosts(res.data);
        } catch (err) { console.error(err); }
    };

    const handlePost = async (e) => {
        e.preventDefault();
        if (!content.trim()) return;
        setLoading(true);
        try {
            await axios.post(`${API}/api/posts`, { content, images }, { headers });
            setContent("");
            setImages([]);
            fetchPosts();
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const handleImageUpload = async (e) => {
        const files = Array.from(e.target.files);
        if (!files.length) return;
        setUploading(true);
        try {
            const uploadedUrls = [];
            for (const file of files) {
                const formData = new FormData();
                formData.append("file", file);
                formData.append("upload_preset", process.env.REACT_APP_CLOUDINARY_UPLOAD_PRESET);
                const res = await fetch(
                    `https://api.cloudinary.com/v1_1/${process.env.REACT_APP_CLOUDINARY_CLOUD_NAME}/image/upload`,
                    { method: "POST", body: formData }
                );
                const data = await res.json();
                uploadedUrls.push(data.secure_url);
            }
            setImages((prev) => [...prev, ...uploadedUrls]);
        } catch (err) {
            console.error(err);
        } finally {
            setUploading(false);
            e.target.value = "";
        }
    };

    const removeImage = (urlToRemove) => {
        setImages((prev) => prev.filter((url) => url !== urlToRemove));
    };

    const handleLike = async (postId) => {
        try {
            await axios.post(`${API}/api/posts/like/${postId}`, {}, { headers });
            fetchPosts();
        } catch (err) { console.error(err); }
    };

    const handleComment = async (postId) => {
        if (!comment[postId]?.trim()) return;
        try {
            await axios.post(`${API}/api/posts/comment/${postId}`, { text: comment[postId] }, { headers });
            setComment({ ...comment, [postId]: "" });
            fetchPosts();
        } catch (err) { console.error(err); }
    };

    const handleDelete = async (postId) => {
        try {
            await axios.delete(`${API}/api/posts/${postId}`, { headers });
            fetchPosts();
        } catch (err) { console.error(err); }
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h2 style={{ margin: 0, color: "#fff" }}>📰 Feed</h2>
                <div style={{ display: "flex", gap: "10px" }}>
                    <button style={styles.headerBtn} onClick={() => navigate("/")}>💬 Chat</button>
                    <button style={styles.headerBtn} onClick={logout}>Logout</button>
                </div>
            </div>

            <div style={styles.content}>
                {/* Create Post */}
                <div style={styles.card}>
                    <form onSubmit={handlePost}>
                        <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                            <div style={styles.avatar}>{user?.name?.[0]?.toUpperCase()}</div>
                            <textarea
                                style={styles.textarea}
                                placeholder={`What's on your mind, ${user?.name?.split(" ")[0]}?`}
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                rows={3}
                            />
                        </div>

                        {images.length > 0 && (
                            <div style={styles.previewGrid}>
                                {images.map((url) => (
                                    <div key={url} style={styles.previewItem}>
                                        <img src={url} alt="preview" style={styles.previewImage} />
                                        <button
                                            type="button"
                                            style={styles.removeBtn}
                                            onClick={() => removeImage(url)}
                                        >
                                            ✕
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "12px" }}>
                            <label style={styles.uploadBtn}>
                                {uploading ? "Uploading..." : "📷 Photo"}
                                <input
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    onChange={handleImageUpload}
                                    hidden
                                    disabled={uploading}
                                />
                            </label>
                            <button style={styles.postBtn} type="submit" disabled={loading || uploading}>
                                {loading ? "Posting..." : "Post"}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Posts Feed */}
                {posts.map((post) => (
                    <div key={post._id} style={styles.card}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                                <div style={styles.avatar}>{post.author?.name?.[0]?.toUpperCase()}</div>
                                <div>
                                    <p style={{ margin: 0, fontWeight: "600" }}>{post.author?.name}</p>
                                    <p style={{ margin: 0, fontSize: "12px", color: "#888" }}>
                                        {new Date(post.createdAt).toLocaleString()}
                                    </p>
                                </div>
                            </div>
                            {post.author?._id === user?._id && (
                                <button onClick={() => handleDelete(post._id)} style={styles.deleteBtn}>🗑️</button>
                            )}
                        </div>

                        {post.content && <p style={{ margin: "12px 0" }}>{post.content}</p>}
                        <Carousel images={post.images} />

                        <div style={{ display: "flex", gap: "16px", padding: "8px 0", borderTop: "1px solid #f0f0f0", borderBottom: "1px solid #f0f0f0" }}>
                            <button style={styles.actionBtn} onClick={() => handleLike(post._id)}>
                                {post.likes?.includes(user?._id) ? "❤️" : "🤍"} {post.likes?.length} Like
                            </button>
                            <button style={styles.actionBtn}>💬 {post.comments?.length} Comment</button>
                        </div>

                        {/* Comments */}
                        <div style={{ marginTop: "8px" }}>
                            {post.comments?.map((c, i) => (
                                <div key={i} style={{ display: "flex", gap: "8px", marginBottom: "6px", alignItems: "flex-start" }}>
                                    <div style={{ ...styles.avatar, width: "28px", height: "28px", fontSize: "12px" }}>
                                        {c.user?.name?.[0]?.toUpperCase()}
                                    </div>
                                    <div style={{ background: "#f0f2f5", borderRadius: "8px", padding: "6px 10px" }}>
                                        <p style={{ margin: 0, fontWeight: "600", fontSize: "13px" }}>{c.user?.name}</p>
                                        <p style={{ margin: 0, fontSize: "14px" }}>{c.text}</p>
                                    </div>
                                </div>
                            ))}
                            <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
                                <input
                                    style={styles.commentInput}
                                    placeholder="Write a comment..."
                                    value={comment[post._id] || ""}
                                    onChange={(e) => setComment({ ...comment, [post._id]: e.target.value })}
                                    onKeyDown={(e) => e.key === "Enter" && handleComment(post._id)}
                                />
                                <button style={styles.sendBtn} onClick={() => handleComment(post._id)}>➤</button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const styles = {
    container: { minHeight: "100vh", background: "#f0f2f5" },
    header: { background: "#25d366", padding: "12px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, zIndex: 100 },
    headerBtn: { padding: "6px 14px", background: "rgba(255,255,255,0.2)", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "14px" },
    content: { maxWidth: "600px", margin: "0 auto", padding: "20px 16px" },
    card: { background: "#fff", borderRadius: "12px", padding: "16px", marginBottom: "16px", boxShadow: "0 1px 3px rgba(0,0,0,0.08)" },
    avatar: { width: "40px", height: "40px", borderRadius: "50%", background: "#25d366", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "700", fontSize: "16px", flexShrink: 0 },
    textarea: { flex: 1, border: "none", outline: "none", fontSize: "15px", resize: "none", background: "transparent", width: "100%" },
    uploadBtn: { padding: "6px 14px", background: "#f0f2f5", borderRadius: "6px", cursor: "pointer", fontSize: "14px", fontWeight: "500" },
    postBtn: { padding: "8px 20px", background: "#25d366", color: "#fff", border: "none", borderRadius: "8px", fontSize: "14px", fontWeight: "600", cursor: "pointer" },
    actionBtn: { background: "none", border: "none", cursor: "pointer", fontSize: "14px", color: "#65676b", fontWeight: "500", padding: "4px 8px" },
    deleteBtn: { background: "none", border: "none", cursor: "pointer", fontSize: "18px" },
    commentInput: { flex: 1, padding: "8px 12px", borderRadius: "20px", border: "1px solid #e0e0e0", outline: "none", fontSize: "14px" },
    sendBtn: { padding: "8px 12px", background: "#25d366", color: "#fff", border: "none", borderRadius: "50%", cursor: "pointer" },
    previewGrid: { display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "10px" },
    previewItem: { position: "relative", width: "90px", height: "90px" },
    previewImage: { width: "100%", height: "100%", objectFit: "cover", borderRadius: "8px" },
    removeBtn: { position: "absolute", top: "-6px", right: "-6px", background: "#000", color: "#fff", border: "2px solid #fff", borderRadius: "50%", width: "22px", height: "22px", fontSize: "12px", cursor: "pointer", lineHeight: "0" },
};

export default Feed;