import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import { useNavigate } from "react-router-dom";

const Sidebar = ({ onSelectChat, selectedChat }) => {
    const { user, token, logout } = useAuth();
    const { onlineUsers } = useSocket();
    const navigate = useNavigate();
    const [chats, setChats] = useState([]);
    const [search, setSearch] = useState("");
    const [searchResults, setSearchResults] = useState([]);

    const API = process.env.REACT_APP_API_URL;
    const headers = { Authorization: `Bearer ${token}` };

    useEffect(() => { fetchChats(); }, []);

    const fetchChats = async () => {
        try {
            const res = await axios.get(`${API}/api/chats`, { headers });
            setChats(res.data);
        } catch (err) { console.error(err); }
    };

    const handleSearch = async (e) => {
        const val = e.target.value;
        setSearch(val);
        if (val.trim().length < 2) return setSearchResults([]);
        try {
            const res = await axios.get(`${API}/api/users/search?q=${val}`, { headers });
            setSearchResults(res.data);
        } catch (err) { console.error(err); }
    };

    const startChat = async (userId) => {
        try {
            const res = await axios.post(`${API}/api/chats`, { userId }, { headers });
            setSearch("");
            setSearchResults([]);
            fetchChats();
            onSelectChat(res.data);
        } catch (err) { console.error(err); }
    };

    const togglePin = async (e, chatId) => {
        e.stopPropagation(); // don't trigger onSelectChat when clicking the pin icon
        try {
            const res = await axios.post(`${API}/api/chats/pin/${chatId}`, {}, { headers });
            setChats((prev) => prev.map((c) => (c._id === chatId ? res.data : c)));
        } catch (err) { console.error(err); }
    };

    const getOtherUser = (chat) =>
        chat.participants?.find((p) => p._id !== user?._id);

    const formatTime = (date) => {
        if (!date) return "";
        const d = new Date(date);
        return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    };

    const isPinned = (chat) => chat.pinnedBy?.includes(user?._id);

    // Sort pinned chats to the top, keep relative order otherwise
    const sortedChats = [...chats].sort((a, b) => {
        const aPinned = isPinned(a) ? 1 : 0;
        const bPinned = isPinned(b) ? 1 : 0;
        return bPinned - aPinned;
    });

    return (
        <div style={styles.sidebar}>
            {/* Header */}
            <div style={styles.header}>
                <div style={styles.avatar}>{user?.name?.[0]?.toUpperCase()}</div>
                <span style={styles.name}>{user?.name}</span>
                <div style={{ display: "flex", gap: "8px" }}>
                    <button style={styles.iconBtn} onClick={() => navigate("/feed")} title="Feed">📰</button>
                    <button style={styles.iconBtn} onClick={logout} title="Logout">⏻</button>
                </div>
            </div>

            {/* Search */}
            <div style={styles.searchBox}>
                <input
                    style={styles.searchInput}
                    placeholder="Search users or start new chat"
                    value={search}
                    onChange={handleSearch}
                />
            </div>

            {/* Search Results */}
            {search && (
                <div style={styles.searchResults}>
                    {searchResults.length === 0 && <p style={styles.noResult}>No users found</p>}
                    {searchResults.map((u) => (
                        <div key={u._id} style={styles.searchItem} onClick={() => startChat(u._id)}>
                            <div style={styles.avatar}>{u.name?.[0]?.toUpperCase()}</div>
                            <div>
                                <p style={styles.userName}>{u.name}</p>
                                <p style={styles.userEmail}>{u.email}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Chat List */}
            {!search && (
                <div style={styles.chatList}>
                    {chats.length === 0 && (
                        <p style={{ textAlign: "center", color: "#888", padding: "20px", fontSize: "14px" }}>
                            No chats yet. Search for users to start chatting!
                        </p>
                    )}
                    {sortedChats.map((chat) => {
                        const other = getOtherUser(chat);
                        const isOnline = onlineUsers.includes(other?._id);
                        const isSelected = selectedChat?._id === chat._id;
                        const pinned = isPinned(chat);
                        return (
                            <div
                                key={chat._id}
                                style={{
                                    ...styles.chatItem,
                                    background: isSelected ? "#f0f2f5" : pinned ? "#fbfdf9" : "#fff",
                                }}
                                onClick={() => onSelectChat(chat)}
                            >
                                <div style={{ position: "relative" }}>
                                    <div style={styles.avatar}>{other?.name?.[0]?.toUpperCase()}</div>
                                    {isOnline && <span style={styles.onlineDot} />}
                                </div>
                                <div style={styles.chatInfo}>
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                        <span style={styles.chatName}>
                                            {pinned && <span style={{ marginRight: "4px" }}>📌</span>}
                                            {other?.name}
                                        </span>
                                        <span style={styles.chatTime}>{formatTime(chat.lastMessage?.createdAt)}</span>
                                    </div>
                                    <p style={styles.chatPreview}>
                                        {chat.lastMessage?.type === "image" ? "📷 Photo" : chat.lastMessage?.content?.slice(0, 35) || "Start a conversation"}
                                    </p>
                                </div>
                                <button
                                    style={{ ...styles.pinBtn, opacity: pinned ? 1 : 0.35 }}
                                    onClick={(e) => togglePin(e, chat._id)}
                                    title={pinned ? "Unpin chat" : "Pin chat"}
                                >
                                    📌
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

const styles = {
    sidebar: { display: "flex", flexDirection: "column", height: "100vh", background: "#fff" },
    header: { display: "flex", alignItems: "center", gap: "10px", padding: "12px 16px", background: "#f0f2f5" },
    avatar: { width: "40px", height: "40px", borderRadius: "50%", background: "#25d366", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "700", fontSize: "16px", flexShrink: 0 },
    name: { flex: 1, fontWeight: "600", fontSize: "15px", color: "#111" },
    iconBtn: { background: "none", border: "none", cursor: "pointer", fontSize: "18px", padding: "4px" },
    searchBox: { padding: "8px 12px", background: "#f0f2f5" },
    searchInput: { width: "100%", padding: "8px 14px", borderRadius: "8px", border: "none", background: "#fff", fontSize: "14px", outline: "none", boxSizing: "border-box" },
    searchResults: { borderBottom: "1px solid #e9edef" },
    noResult: { padding: "10px 16px", color: "#888", fontSize: "13px", margin: 0 },
    searchItem: { display: "flex", alignItems: "center", gap: "12px", padding: "10px 16px", cursor: "pointer", borderBottom: "1px solid #f5f6f6" },
    userName: { margin: 0, fontWeight: "500", fontSize: "15px" },
    userEmail: { margin: 0, fontSize: "12px", color: "#888" },
    chatList: { flex: 1, overflowY: "auto" },
    chatItem: { display: "flex", alignItems: "center", gap: "12px", padding: "12px 16px", cursor: "pointer", borderBottom: "1px solid #f5f6f6" },
    onlineDot: { position: "absolute", bottom: "2px", right: "2px", width: "10px", height: "10px", background: "#25d366", borderRadius: "50%", border: "2px solid #fff" },
    chatInfo: { flex: 1, minWidth: 0 },
    chatName: { fontWeight: "500", fontSize: "15px", color: "#111" },
    chatTime: { fontSize: "12px", color: "#667781" },
    chatPreview: { margin: "2px 0 0", fontSize: "13px", color: "#667781", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
    pinBtn: { background: "none", border: "none", cursor: "pointer", fontSize: "16px", padding: "4px", flexShrink: 0 },
};

export default Sidebar;
