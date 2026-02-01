const API_CONFIG = {
    BASE_URL: '',
    ENDPOINTS: {
        REGISTER: '/auth/register/',
        LOGIN: '/auth/login/',
        TOKEN_REFRESH: '/auth/token/refresh/',
        PRODUCTS: '/products/',
        PRODUCT_DETAIL: (id) => `/products/${id}/`,
        CATEGORIES: '/categories/',
        CART: '/cart/',
        CART_ADD: '/cart/add/',
        CART_UPDATE: '/cart/update/',
        CART_REMOVE: (id) => `/cart/remove/${id}/`,
        ORDERS: '/orders/',
        ORDER_CREATE: '/orders/create/',
        ORDER_DETAIL: (id) => `/orders/${id}/`
    }
};
function getApiUrl(endpoint) {
    return API_CONFIG.BASE_URL + endpoint;
}
function getAuthHeaders() {
    const token = localStorage.getItem('access_token');
    return {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
    };
}
function isAuthenticated() {
    return !!localStorage.getItem('access_token');
}
function getCurrentUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
}
function logout() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    if (typeof showNotification === 'function') {
        showNotification('Logged out');
    }
    setTimeout(() => {
        window.location.href = 'login.html';
    }, 1000);
}