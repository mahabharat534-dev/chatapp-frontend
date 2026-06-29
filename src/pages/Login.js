import React, { useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const Login = () => {
    const { login } = useAuth();
    const [step, setStep] = useState("email"); // email | otp | profile
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [name, setName] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [token, setToken] = useState("");

    const API = process.env.REACT_APP_API_URL;

    // Step 1 - Send OTP
    const handleSendOtp = async (e) => {
        e.preventDefault();
        if (!email) return setError("Please enter your email");
        setLoading(true);
        setError("");
        try {
            await axios.post(`${API}/api/auth/send-otp`, { email });
            setStep("otp");
        } catch (err) {
            setError(err.response?.data?.message || "Failed to send OTP");
        } finally {
            setLoading(false);
        }
    };

    // Step 2 - Verify OTP
    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        if (!otp) return setError("Please enter OTP");
        setLoading(true);
        setError("");
        try {
            const res = await axios.post(`${API}/api/auth/verify-otp`, { email, otp });
            setToken(res.data.token);
            if (res.data.isNew) {
                setStep("profile");
            } else {
                login(res.data.token, res.data.user);
            }
        } catch (err) {
            setError(err.response?.data?.message || "Invalid OTP");
        } finally {
            setLoading(false);
        }
    };

    // Step 3 - Save profile
    const handleSaveProfile = async (e) => {
        e.preventDefault();
        if (!name.trim()) return setError("Please enter your name");
        setLoading(true);
        setError("");
        try {
            const res = await axios.post(`${API}/api/auth/profile`, { token, name });
            login(token, res.data);
        } catch (err) {
            setError("Failed to save profile");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <div style={styles.logo}>💬</div>
                <h1 style={styles.title}>ChatApp</h1>
                <p style={styles.subtitle}>Simple. Fast. Free.</p>

                {error && <p style={styles.error}>{error}</p>}

                {step === "email" && (
                    <form onSubmit={handleSendOtp} style={styles.form}>
                        <p style={styles.label}>Enter your email to get started</p>
                        <input
                            style={styles.input}
                            type="email"
                            placeholder="your@email.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                        <button style={styles.button} type="submit" disabled={loading}>
                            {loading ? "Sending OTP..." : "Send OTP"}
                        </button>
                    </form>
                )}

                {step === "otp" && (
                    <form onSubmit={handleVerifyOtp} style={styles.form}>
                        <p style={styles.label}>Enter the 6-digit OTP sent to {email}</p>
                        <input
                            style={{ ...styles.input, letterSpacing: "8px", fontSize: "22px", textAlign: "center" }}
                            type="text"
                            placeholder="000000"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                        />
                        <button style={styles.button} type="submit" disabled={loading}>
                            {loading ? "Verifying..." : "Verify OTP"}
                        </button>
                        <button
                            style={styles.ghostButton}
                            type="button"
                            onClick={() => { setStep("email"); setOtp(""); setError(""); }}
                        >
                            Change email
                        </button>
                    </form>
                )}

                {step === "profile" && (
                    <form onSubmit={handleSaveProfile} style={styles.form}>
                        <p style={styles.label}>Welcome! What's your name?</p>
                        <input
                            style={styles.input}
                            type="text"
                            placeholder="Enter your full name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                        <button style={styles.button} type="submit" disabled={loading}>
                            {loading ? "Saving..." : "Start Chatting 🚀"}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

const styles = {
    container: {
        minHeight: "100vh",
        background: "linear-gradient(135deg, #0a000216 0%, #00062161 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
    },
    card: {
        background: "#fff",
        borderRadius: "20px",
        padding: "40px",
        width: "100%",
        maxWidth: "400px",
        textAlign: "center",
        boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
    },
    logo: { fontSize: "60px", marginBottom: "10px" },
    title: { fontSize: "28px", fontWeight: "700", color: "#111", margin: "0 0 6px" },
    subtitle: { fontSize: "14px", color: "#888", marginBottom: "24px" },
    form: { display: "flex", flexDirection: "column", gap: "12px" },
    label: { fontSize: "14px", color: "#555", textAlign: "left", margin: "0" },
    input: {
        padding: "12px 16px",
        borderRadius: "10px",
        border: "1.5px solid #e0e0e0",
        fontSize: "16px",
        outline: "none",
        transition: "border 0.2s",
    },
    button: {
        padding: "13px",
        background: "#00021c",
        color: "#fff",
        border: "none",
        borderRadius: "10px",
        fontSize: "16px",
        fontWeight: "600",
        cursor: "pointer",
    },
    ghostButton: {
        padding: "10px",
        background: "transparent",
        border: "1.5px solid #020015",
        color: "#04001b",
        borderRadius: "10px",
        fontSize: "14px",
        cursor: "pointer",
    },
    error: { color: "#e53e3e", fontSize: "13px", margin: "0 0 8px" },
};

export default Login;