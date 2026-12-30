import { useContext, createContext, useState, useEffect } from 'react'
import api from '../api/api.js'

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api
            .get("/auth/me")
            .then((res) => setUser(res.data))
            .catch(() => setUser(null))
            .finally(() => setLoading(false))
    }, []);

    const login = async (form) => {
        const res = await api.post("/auth/login", form);
        setUser(res.data);
    }

    const register = async (form) => {
        const res = await api.post("/auth/register", form)
        setUser(res.data);
    }
    const logout = async () => {
        try {
            await api.post("/auth/logout");
        } catch (err) {
            // Still clear local auth state on 401/500 so the UI logs out cleanly
            console.warn("Logout request failed:", err?.response?.status || err.message);
        } finally {
            setUser(null);
            localStorage.removeItem("token");
        }
    };
    const updateProfile = async (data) => {
        const res = await api.put("/auth/updateme", data);
        setUser((prev) => ({ ...prev, ...res.data }));
    };
    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout , updateProfile }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => {
    const ctx = useContext(AuthContext)
    if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
    return ctx
}