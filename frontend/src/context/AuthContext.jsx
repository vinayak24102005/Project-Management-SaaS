import { useContext, createContext, useState, useEffect} from 'react'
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
        const res = await api.post("/auth/register",form)
        setUser(res.data);
    }
    const logout = async () => { 
        await api.post("/auth/logout");
        setUser(null);
    }
    return (
        <AuthContext.Provider value={{user,loading,login,register,logout}}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}