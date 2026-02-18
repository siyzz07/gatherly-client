import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

const API_URL = '/api/auth'; 

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const checkLoggedIn = async () => {
            const token = localStorage.getItem('token');
            if (token) {
                try {
                    // Set default auth header for axios
                    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
                    const res = await axios.get(`${API_URL}/me`);
                    setUser(res.data.data);
                } catch (err) {
                    localStorage.removeItem('token');
                    delete axios.defaults.headers.common['Authorization'];
                    setUser(null);
                }
            }
            setLoading(false);
        };
        checkLoggedIn();
    }, []);

    const login = async (email, password) => {
        try {
            console.log('Attempting login for:', email);
            setError(null);
            const res = await axios.post(`${API_URL}/login`, { email, password });
            console.log('Login response:', res.data);
            if (res.data.success) {
                localStorage.setItem('token', res.data.token);
                axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
                setUser(res.data.user);
                return true;
            }
        } catch (err) {
            console.error('Login error details:', err.response?.data || err.message);
            setError(err.response?.data?.error || 'Login failed');
            return false;
        }
    };

    const register = async (userData) => {
        try {
            setError(null);
            const res = await axios.post(`${API_URL}/register`, userData);
            if (res.data.success) {
                localStorage.setItem('token', res.data.token);
                axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
                setUser(res.data.user);
                return true;
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Registration failed');
            return false;
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        delete axios.defaults.headers.common['Authorization'];
        setUser(null);
    };

    const googleLogin = async (idToken) => {
        try {
            setError(null);
            const res = await axios.post(`${API_URL}/google`, { idToken });
            if (res.data.success) {
                localStorage.setItem('token', res.data.token);
                axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
                setUser(res.data.user);
                return true;
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Google Login failed');
            return false;
        }
    };

    const refreshUser = async () => {
        try {
            const res = await axios.get(`${API_URL}/me`);
            setUser(res.data.data);
        } catch (err) {
            console.error('Error refreshing user', err);
        }
    };

    return (
        <AuthContext.Provider value={{ 
            user, 
            setUser, 
            login, 
            register, 
            logout, 
            googleLogin, 
            refreshUser, 
            error, 
            setError,
            loading 
        }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        return {
            user: null,
            setUser: () => {},
            login: async () => false,
            register: async () => false,
            logout: () => {},
            googleLogin: async () => false,
            refreshUser: async () => {},
            error: null,
            setError: () => {},
            loading: false
        };
    }
    return context;
};
