import { createContext, useContext, useState, useEffect } from 'react'
import { authAPI } from '../services/api'

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        const initAuth = async () => {
            const token = localStorage.getItem('token')
            if (token) {
                try {
                    const res = await authAPI.getMe()
                    setUser(res.data)
                } catch (err) {
                    console.error('Auth initialization failed:', err)
                    localStorage.removeItem('token')
                }
            }
            setLoading(false)
        }

        initAuth()
    }, [])

    const login = async (credentials) => {
        try {
            setLoading(true)
            setError(null)
            const res = await authAPI.login(credentials)
            const { token, user } = res.data
            localStorage.setItem('token', token)
            setUser(user)
            return { success: true }
        } catch (err) {
            const message = err.response?.data?.error || 'Login failed'
            setError(message)
            return { success: false, error: message }
        } finally {
            setLoading(false)
        }
    }

    const register = async (userData) => {
        try {
            setLoading(true)
            setError(null)
            await authAPI.register(userData)
            return { success: true }
        } catch (err) {
            const message = err.response?.data?.error || 'Registration failed'
            setError(message)
            return { success: false, error: message }
        } finally {
            setLoading(false)
        }
    }

    const logout = () => {
        localStorage.removeItem('token')
        setUser(null)
    }

    return (
        <AuthContext.Provider value={{ user, loading, error, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}
