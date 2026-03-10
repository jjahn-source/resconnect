const API_BASE = '/api';

function getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
}

async function request(endpoint, options = {}) {
    const res = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers: { ...getAuthHeaders(), ...options.headers },
    });

    if (res.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        throw new Error('Session expired');
    }

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
}

// Auth
export const authAPI = {
    login: (username, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
    register: (userData) => request('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
    me: () => request('/auth/me'),
};

// Dashboard
export const dashboardAPI = {
    getStats: () => request('/dashboard'),
    markNotificationRead: (id) => request(`/dashboard/notifications/${id}/read`, { method: 'PUT' }),
    markAllRead: () => request('/dashboard/notifications/read-all', { method: 'PUT' }),
};

// Programs
export const programsAPI = {
    getAll: (params) => request(`/programs${params ? '?' + new URLSearchParams(params) : ''}`),
    getById: (id) => request(`/programs/${id}`),
    create: (data) => request('/programs', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/programs/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => request(`/programs/${id}`, { method: 'DELETE' }),
};

// Agreements
export const agreementsAPI = {
    getAll: (params) => request(`/agreements${params ? '?' + new URLSearchParams(params) : ''}`),
    getSummary: (params) => request(`/agreements/summary${params ? '?' + new URLSearchParams(params) : ''}`),
    getById: (id) => request(`/agreements/${id}`),
    create: (data) => request('/agreements', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/agreements/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => request(`/agreements/${id}`, { method: 'DELETE' }),
};

// Residents
export const residentsAPI = {
    getAll: (params) => request(`/residents${params ? '?' + new URLSearchParams(params) : ''}`),
    getById: (id) => request(`/residents/${id}`),
    create: (data) => request('/residents', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/residents/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => request(`/residents/${id}`, { method: 'DELETE' }),
};

// Evaluations
export const evaluationsAPI = {
    getAll: (params) => request(`/evaluations${params ? '?' + new URLSearchParams(params) : ''}`),
    getById: (id) => request(`/evaluations/${id}`),
    create: (data) => request('/evaluations', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/evaluations/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
};

// Bookings
export const bookingsAPI = {
    getAll: (params) => request(`/bookings${params ? '?' + new URLSearchParams(params) : ''}`),
    create: (data) => request('/bookings', { method: 'POST', body: JSON.stringify(data) }),
    cancel: (id) => request(`/bookings/${id}`, { method: 'DELETE' }),
};

// Surveys
export const surveysAPI = {
    getAll: (params) => request(`/surveys${params ? '?' + new URLSearchParams(params) : ''}`),
    getById: (id) => request(`/surveys/${id}`),
    create: (data) => request('/surveys', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/surveys/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
};

// Halls
export const hallsAPI = {
    getAll: (params) => request(`/halls${params ? '?' + new URLSearchParams(params) : ''}`),
};
