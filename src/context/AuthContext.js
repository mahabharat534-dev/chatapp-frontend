import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem("token"));
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUser = async () => {
            if (!token) { setLoading(false); return; }
            try {
                const res = await axios.get(
                    `${process.env.REACT_APP_API_URL}/api/users/me`,
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                setUser(res.data);
            } catch {
                localStorage.removeItem("token");
                setToken(null);
            } finally {
                setLoading(false);
            }
        };
        fetchUser();
    }, [token]);

    const login = (newToken, userData) => {
        localStorage.setItem("token", newToken);
        setToken(newToken);
        setUser(userData);
    };

    const logout = () => {
        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, setUser, token, login, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};