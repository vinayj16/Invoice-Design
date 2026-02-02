import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
})

// Request interceptor for adding auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token')
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`
        }
        return config
    },
    (error) => {
        return Promise.reject(error)
    }
)

// Response interceptor for handling 401s
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            localStorage.removeItem('token')
            window.location.href = '/login'
        }
        return Promise.reject(error)
    }
)

export const authAPI = {
    login: (credentials) => api.post('/auth/login', credentials),
    register: (userData) => api.post('/auth/register', userData),
    getMe: () => api.get('/auth/me'),
}

export const clientAPI = {
    getAll: (params) => api.get('/clients', { params }),
    getOne: (id) => api.get(`/clients/${id}`),
    create: (data) => api.post('/clients', data),
    update: (id, data) => api.put(`/clients/${id}`, data),
    delete: (id) => api.delete(`/clients/${id}`),
}

export const invoiceAPI = {
    getAll: (params) => api.get('/invoices', { params }),
    getOne: (id) => api.get(`/invoices/${id}`),
    create: (data) => api.post('/invoices', data),
    update: (id, data) => api.put(`/invoices/${id}`, data),
    updateStatus: (id, status) => api.patch(`/invoices/${id}/status`, { status }),
    delete: (id) => api.delete(`/invoices/${id}`),
    downloadPdf: (id) => api.get(`/invoices/${id}/pdf`, { responseType: 'blob' }),
    sendEmail: (id) => api.post(`/invoices/${id}/send-email`),
}

export const quoteAPI = {
    getAll: (params) => api.get('/quotes', { params }),
    getOne: (id) => api.get(`/quotes/${id}`),
    create: (data) => api.post('/quotes', data),
    update: (id, data) => api.put(`/quotes/${id}`, data),
    delete: (id) => api.delete(`/quotes/${id}`),
    downloadPdf: (id) => api.get(`/quotes/${id}/pdf`, { responseType: 'blob' }),
    sendEmail: (id) => api.post(`/quotes/${id}/send-email`),
}

export const settingsAPI = {
    getAll: () => api.get('/settings'),
    getSection: (section) => api.get(`/settings/${section}`),
    updateSection: (section, data) => api.put(`/settings/${section}`, data),
}

export const paymentAPI = {
    getAll: (params) => api.get('/payments', { params }),
    create: (data) => api.post('/payments', data),
    delete: (id) => api.delete(`/payments/${id}`),
}

export const dataAPI = {
    export: () => api.get('/data/export'),
    import: (data) => api.post('/data/import', data),
    syncLocal: (data) => api.post('/data/sync-local', data),
}

export const uploadAPI = {
    logo: (formData) => api.post('/upload/logo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
}

export default api
