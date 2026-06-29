import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";

const ChatWindow = ({ chat }) => {
    const { user, token } = useAuth();
    const { socket } = useSocket();
    const [messages, setMessages] = useState([]);
    const [text, setText] = useState("");
    const [uploading, setUploading] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const [typingUser, setTypingUser] = useState("");
    const bottomRef = useRef(null);
    const typingTimeout = useRef(null);

    const API = process.env.REACT_APP_API_URL;
    const headers = { Authorization: `Bearer ${token}` };
    const otherUser = chat.participants?.find((p) => p._id !== user?._id);

    useEffect(() => {
        fetchMessages();
        socket?.emit("join_chat", chat._id);
        socket?.on("new_message", (msg) => {
            if (msg.chatId === chat._id) setMessages((prev) => [...prev, msg]);
        });
        socket?.on("user_typing", ({ userName, isTyping }) => {
            if (isTyping) {
                setTypingUser(userName);
                setIsTyping(true);
            } else {
                setIsTyping(false);
                setTypingUser("");
            }
        });
        return () => {
            socket?.off("new_message");
            socket?.off("user_typing");
            socket?.emit("leave_chat", chat._id);
        };
    }, [chat._id]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const fetchMessages = async () => {
        try {
            const res = await axios.get(`${API}/api/messages/${chat._id}`, { headers });
            setMessages(res.data);
        } catch (err) { console.error(err); }
    };

    const sendMessage = async (type = "text", content = text) => {
        if (!content.trim() && type === "text") return;
        try {
            const res = await axios.post(`${API}/api/messages`, { chatId: chat._id, type, content }, { headers });
            setMessages((prev) => [...prev, res.data]);
            setText("");
            socket?.emit("send_message", { ...res.data, chatId: chat._id });
        } catch (err) { console.error(err); }
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setUploading(true);
        try {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("upload_preset", process.env.REACT_APP_CLOUDINARY_UPLOAD_PRESET);
            const res = await fetch(
                `https://api.cloudinary.com/v1_1/${process.env.REACT_APP_CLOUDINARY_CLOUD_NAME}/image/upload`,
                { method: "POST", body: formData }
            );
            const data = await res.json();
            await sendMessage("image", data.secure_url);
        } catch (err) { console.error(err); }
        finally { setUploading(false); }
    };

    const handleTyping = (e) => {
        setText(e.target.value);
        socket?.emit("typing", { chatId: chat._id, userName: user?.name, isTyping: true });
        clearTimeout(typingTimeout.current);
        typingTimeout.current = setTimeout(() => {
            socket?.emit("typing", { chatId: chat._id, userName: user?.name, isTyping: false });
        }, 1500);
    };

    const isMe = (msg) =>
        msg.sender?._id === user?._id || msg.sender === user?._id;

    const formatTime = (date) =>
        new Date(date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    return (
        <div style={styles.container}>
            {/* Header */}
            <div style={styles.header}>
                <div style={styles.avatar}>{otherUser?.name?.[0]?.toUpperCase()}</div>
                <div>
                    <p style={styles.headerName}>{otherUser?.name}</p>
                    <p style={styles.headerStatus}>
                        {isTyping ? `${typingUser} is typing...` : otherUser?.isOnline ? "Online" : "Offline"}
                    </p>
                </div>
            </div>

            {/* Messages */}
            <div style={styles.messagesArea}>
                {messages.map((msg, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: isMe(msg) ? "flex-end" : "flex-start", marginBottom: "4px" }}>
                        <div style={{ ...styles.bubble, background: isMe(msg) ? "#d9fdd3" : "#fff", borderRadius: isMe(msg) ? "12px 0 12px 12px" : "0 12px 12px 12px" }}>
                            {msg.type === "image" ? (
                                <img src={msg.content} alt="media" style={{ maxWidth: "220px", borderRadius: "8px", display: "block" }} />
                            ) : (
                                <p style={{ margin: 0, fontSize: "14px", color: "#111" }}>{msg.content}</p>
                            )}
                            <div style={{ display: "flex", justifyContent: "flex-end", gap: "4px", marginTop: "2px" }}>
                                <span style={styles.time}>{formatTime(msg.createdAt)}</span>
                                {isMe(msg) && <span style={{ fontSize: "11px", color: msg.read ? "#000000" : "#667781" }}>{msg.read ? "✓✓" : "✓"}</span>}
                            </div>
                        </div>
                    </div>
                ))}
                <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div style={styles.inputBar}>
                <label style={styles.attachBtn} title="Send image">
                    📎
                    <input type="file" accept="image/*" onChange={handleImageUpload} hidden />
                </label>
                <input
                    style={styles.input}
                    type="text"
                    placeholder="Type a message"
                    value={text}
                    onChange={handleTyping}
                    onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                />
                <button
                    style={{ ...styles.sendBtn, opacity: (!text.trim() || uploading) ? 0.5 : 1 }}
                    onClick={() => sendMessage()}
                    disabled={!text.trim() || uploading}
                >
                    {uploading ? "⏳" : "➤"}
                </button>
            </div>
        </div>
    );
};

const styles = {
    container: { display: "flex", flexDirection: "column", height: "100vh", width: "100%" },
    header: { display: "flex", alignItems: "center", gap: "12px", padding: "10px 20px", background: "#f0f2f5", borderBottom: "1px solid #e9edef" },
    avatar: { width: "42px", height: "42px", borderRadius: "50%", background: "#000010", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "700", fontSize: "18px" },
    headerName: { margin: 0, fontWeight: "600", fontSize: "15px", color: "#111" },
    headerStatus: { margin: 0, fontSize: "12px", color: "#667781" },
    messagesArea: { flex: 1, overflowY: "auto", padding: "16px 20px", background: "#efeae2", display: "flex", flexDirection: "column", gap: "2px" },
    bubble: { maxWidth: "65%", padding: "8px 12px", boxShadow: "0 1px 2px rgba(0,0,0,0.08)" },
    time: { fontSize: "11px", color: "#667781" },
    inputBar: { display: "flex", alignItems: "center", gap: "10px", padding: "10px 16px", background: "#f0f2f5", borderTop: "1px solid #e9edef" },
    attachBtn: { fontSize: "22px", cursor: "pointer", background: "none", border: "none", padding: "4px" },
    input: { flex: 1, padding: "10px 16px", borderRadius: "24px", border: "none", background: "#fff", fontSize: "15px", outline: "none" },
    sendBtn: { width: "42px", height: "42px", borderRadius: "50%", background: "#000000", color: "#fff", border: "none", fontSize: "18px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" },
};

export default ChatWindow;
