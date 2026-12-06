// src/services/dbService.js
const API_BASE = '/api';

export const DatabaseService = {
    async login(id, pin = null) {
        const res = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, pin })
        });
        if (!res.ok) {
            const err = await res.json();
            throw new Error(err.error || 'Authentication failed');
        }
        return res.json();
    },

    async getProducts() {
        const res = await fetch(`${API_BASE}/products`);
        return res.json();
    },

    async addProduct(product) {
        const res = await fetch(`${API_BASE}/products`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(product)
        });
        return res.json();
    },

    async updateProduct(id, updates) {
        const res = await fetch(`${API_BASE}/products/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updates)
        });
        return res.json();
    },

    async deleteProduct(id) {
        const res = await fetch(`${API_BASE}/products/${id}`, {
            method: 'DELETE'
        });
        return res.json();
    },

    async getVouchers() {
        const res = await fetch(`${API_BASE}/vouchers`);
        return res.json();
    },

    async topUpBalance(studentId, amount = 500) {
        const res = await fetch(`${API_BASE}/students/${studentId}/topup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ amount })
        });
        return res.json();
    },

    async getStudentActivity(studentId) {
        const res = await fetch(`${API_BASE}/students/${studentId}/activity`);
        return res.json();
    },

    async getAllOrders() {
        const res = await fetch(`${API_BASE}/orders`);
        return res.json();
    },

    async processCheckout(payload) {
        const res = await fetch(`${API_BASE}/checkout`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if (!res.ok) {
            const err = await res.json();
            throw new Error(err.error || 'Checkout failed');
        }
        return res.json();
    }
};