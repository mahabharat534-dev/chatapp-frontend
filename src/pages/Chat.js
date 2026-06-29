import React, { useState } from "react";
import Sidebar from "../components/Sidebar";
import ChatWindow from "../components/ChatWindow";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const Chat = () => {
    const [selectedChat, setSelectedChat] = useState(null);
    const { logout } = useAuth();
    const navigate = useNavigate();

    return (
        <div style={styles.container}>
            <div style={styles.sidebar}>
                <Sidebar onSelectChat={setSelectedChat} selectedChat={selectedChat} />
            </div>
            <div style={styles.main}>
                {selectedChat ? (
                    <ChatWindow chat={selectedChat} />
                ) : (
                    <div style={styles.empty}>
                        <div style={{ fontSize: "80px" }}>💬</div>
                        <h2>Welcome to ChatApp</h2>
                        <p>Select a chat to start messaging</p>
                        <button style={styles.feedBtn} onClick={() => navigate("/feed")}>
                            📰 Go to Feed
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

const styles = {
    container: { display: "flex", height: "100vh", overflow: "hidden" },
    sidebar: { width: "350px", minWidth: "300px", borderRight: "1px solid #e9edef" },
    main: { flex: 1, display: "flex", alignItems: "center", justifyContent: "center", background: "#f0f2f5" },
    empty: { textAlign: "center", color: "#667781" },
    feedBtn: { marginTop: "16px", padding: "10px 24px", background: "#25d366", color: "#fff", border: "none", borderRadius: "8px", fontSize: "15px", cursor: "pointer" },
};

export default Chat;