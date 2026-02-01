let cart = [];
let products = [];
let categories = [];
let filteredProducts = [];
let currentPage = 1;
const itemsPerPage = 12;
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initNavigation();
    initHeroSlider();
    initCountdown();
    initNewsletter();
    updateCartCount();
    updateAuthUI();
    initSmoothScroll();
    loadCategories();
    loadProducts();
    initFilters();
    initSearch();
    initCheckout();
    initAuth();
    if (window.location.pathname.includes('product.html')) {
        loadProductDetails();
    }
    if (window.location.pathname.includes('cart.html')) {
        loadCart();
        initCartButtons();
    }
});
function initTheme() {
    const themeToggle = document.getElementById('themeToggle');
    const savedTheme = localStorage.getItem('theme') || 'light';
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        updateThemeIcon(true);
    }
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
}
function toggleTheme() {
    const isDarkMode = document.body.classList.toggle('dark-mode');
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    updateThemeIcon(isDarkMode);
}
function updateThemeIcon(isDarkMode) {
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.innerHTML = isDarkMode
            ? '<i class="fas fa-sun"></i>'
            : '<i class="fas fa-moon"></i>';
    }
}
function initNavigation() {
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobileMenu');
    if (hamburger && mobileMenu) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            mobileMenu.classList.toggle('active');
        });
    }
    const mobileLinks = document.querySelectorAll('.mobile-menu a');
    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (hamburger) hamburger.classList.remove('active');
            if (mobileMenu) mobileMenu.classList.remove('active');
        });
    });
}
function initSearch() {
    const searchBtn = document.getElementById('searchBtn');
    const searchInput = document.getElementById('searchInput');
    if (searchBtn) {
        searchBtn.addEventListener('click', performSearch);
    }
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') performSearch();
        });
    }
}
function performSearch() {
    const searchInput = document.getElementById('searchInput');
    if (!searchInput) return;
    const query = searchInput.value.toLowerCase().trim();
    if (query) {
        filteredProducts = products.filter(product =>
            product.name.toLowerCase().includes(query) ||
            (product.description && product.description.toLowerCase().includes(query))
        );
        currentPage = 1;
        if (window.location.pathname.includes('shop.html')) {
            displayProducts(filteredProducts);
        } else {
            window.location.href = 'shop.html';
        }
    }
}
function initHeroSlider() {
    const slides = document.querySelectorAll('.hero-slide');
    const dots = document.querySelectorAll('.dot');
    const prevBtn = document.getElementById('prevSlide');
    const nextBtn = document.getElementById('nextSlide');
    if (!slides.length) return;
    let currentSlide = 0;
    const autoSlideInterval = 5000;
    function showSlide(index) {
        slides.forEach(slide => slide.classList.remove('active'));
        dots.forEach(dot => dot.classList.remove('active'));
        slides[index].classList.add('active');
        if (dots[index]) dots[index].classList.add('active');
    }
    function nextSlide() {
        currentSlide = (currentSlide + 1) % slides.length;
        showSlide(currentSlide);
    }
    function prevSlide() {
        currentSlide = (currentSlide - 1 + slides.length) % slides.length;
        showSlide(currentSlide);
    }
    if (prevBtn) prevBtn.addEventListener('click', prevSlide);
    if (nextBtn) nextBtn.addEventListener('click', nextSlide);
    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            currentSlide = index;
            showSlide(currentSlide);
        });
    });
    setInterval(nextSlide, autoSlideInterval);
}
function initCountdown() {
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');
    if (!hoursEl || !minutesEl || !secondsEl) return;
    function updateCountdown() {
        const now = new Date();
        const endOfDay = new Date(now);
        endOfDay.setHours(23, 59, 59, 999);
        const diff = endOfDay - now;
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        hoursEl.textContent = hours.toString().padStart(2, '0');
        minutesEl.textContent = minutes.toString().padStart(2, '0');
        secondsEl.textContent = seconds.toString().padStart(2, '0');
    }
    updateCountdown();
    setInterval(updateCountdown, 1000);
}
function initNewsletter() {
    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = newsletterForm.querySelector('input[type="email"]').value;
            showNotification('Thank you for subscribing! 🎉');
            newsletterForm.reset();
        });
    }
}
async function loadProducts() {
    try {
        const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.PRODUCTS));
        if (!response.ok) {
            console.error('Failed to fetch products');
            products = getFallbackProducts();
            filteredProducts = [...products];
            displayProductsOnPage();
            return;
        }
        products = await response.json();
        filteredProducts = [...products];
        displayProductsOnPage();
    } catch (error) {
        console.error('Error loading products:', error);
        products = getFallbackProducts();
        filteredProducts = [...products];
        displayProductsOnPage();
    }
}
function displayProductsOnPage() {
    const trendingContainer = document.getElementById('trendingProducts');
    if (trendingContainer) {
        const trendingProducts = products.filter(p => p.trending).slice(0, 6);
        displayTrendingProducts(trendingProducts);
    }
    const productsGrid = document.getElementById('productsGrid');
    if (productsGrid) {
        displayProducts(filteredProducts);
    }
}
async function loadCategories() {
    try {
        const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.CATEGORIES));
        if (!response.ok) {
            console.error('Failed to fetch categories');
            return;
        }
        categories = await response.json();
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}
function displayTrendingProducts(products) {
    const container = document.getElementById('trendingProducts');
    if (!container) return;
    container.innerHTML = products.map(product => createProductCard(product)).join('');
    attachProductCardListeners();
}
function displayProducts(products) {
    const productsGrid = document.getElementById('productsGrid');
    const productCount = document.getElementById('productCount');
    const noProducts = document.getElementById('noProducts');
    if (!productsGrid) return;
    if (products.length === 0) {
        productsGrid.style.display = 'none';
        if (noProducts) noProducts.style.display = 'flex';
        if (productCount) productCount.textContent = '0';
        return;
    }
    productsGrid.style.display = 'grid';
    if (noProducts) noProducts.style.display = 'none';
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedProducts = products.slice(startIndex, startIndex + itemsPerPage);
    productsGrid.innerHTML = paginatedProducts.map(product => createProductCard(product)).join('');
    if (productCount) productCount.textContent = products.length;
    createPagination(products.length);
    attachProductCardListeners();
}
function createProductCard(product) {
    const discount = product.originalPrice
        ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
        : 0;
    const badgeHTML = discount > 0 ? `<span class="product-badge">${discount}% OFF</span>` : '';
    const originalPrice = product.originalPrice || product.price * 1.25;
    return `
        <div class="product-card" data-id="${product.id}">
            <div class="product-image">
                <img src="${product.image || 'https://via.placeholder.com/400x400/667eea/ffffff?text=Product'}
                     alt="${product.name}"
                     onerror="this.src='https://via.placeholder.com/400x400/667eea/ffffff?text=Product+Image'">
                <button class="wishlist-btn" data-id="${product.id}">
                    <i class="far fa-heart"></i>
                </button>
                ${badgeHTML}
            </div>
            <div class="product-info">
                <h3 class="product-title">${product.name}</h3>
                <div class="product-rating">
                    <div class="stars">
                        ${generateStars(product.rating || 4.5)}
                    </div>
                    <span class="rating-count">(${product.reviews || 0})</span>
                </div>
                <div class="product-price">
                    <span class="price-original">$${originalPrice.toFixed(2)}</span>
                    <span class="price-current">$${product.price.toFixed(2)}</span>
                </div>
                <div class="product-actions">
                    <button class="btn btn-primary add-to-cart-btn" data-id="${product.id}">
                        <i class="fas fa-shopping-cart"></i> Add to Cart
                    </button>
                </div>
            </div>
        </div>
    `;
}
function generateStars(rating) {
    let stars = '';
    for (let i = 1; i <= 5; i++) {
        if (i <= Math.floor(rating)) {
            stars += '<i class="fas fa-star"></i>';
        } else if (i - rating < 1) {
            stars += '<i class="fas fa-star-half-alt"></i>';
        } else {
            stars += '<i class="far fa-star"></i>';
        }
    }
    return stars;
}
function attachProductCardListeners() {
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            e.stopPropagation();
            const productId = btn.getAttribute('data-id');
            await addToCart(productId, 1);
        });
    });
    document.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (!e.target.closest('.wishlist-btn') && !e.target.closest('.add-to-cart-btn')) {
                const productId = card.getAttribute('data-id');
                window.location.href = `product.html?id=${productId}`;
            }
        });
    });
    document.querySelectorAll('.wishlist-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            btn.querySelector('i').classList.toggle('far');
            btn.querySelector('i').classList.toggle('fas');
            btn.style.color = btn.querySelector('i').classList.contains('fas') ? '#f5576c' : '';
            showNotification('Added to wishlist!');
        });
    });
}
async function loadProductDetails() {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');
    if (!productId) return;
    try {
        const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.PRODUCT_DETAIL(productId)));
        if (!response.ok) {
            throw new Error('Product not found');
        }
        const product = await response.json();
        displayProductDetails(product);
    } catch (error) {
        console.error('Error loading product details:', error);
        const product = products.find(p => p.id == productId) || getFallbackProducts().find(p => p.id == productId);
        if (product) {
            displayProductDetails(product);
        }
    }
}
function displayProductDetails(product) {
    const breadcrumb = document.getElementById('breadcrumbProduct');
    const mainImage = document.getElementById('mainImage');
    const productTitle = document.getElementById('productTitle');
    const originalPrice = document.getElementById('originalPrice');
    const currentPrice = document.getElementById('currentPrice');
    const productDesc = document.getElementById('productDesc');
    const productRating = document.getElementById('productRating');
    if (breadcrumb) breadcrumb.textContent = product.name;
    if (mainImage) mainImage.src = product.image || 'https://via.placeholder.com/400';
    if (productTitle) productTitle.textContent = product.name;
    if (originalPrice) originalPrice.textContent = `$${(product.originalPrice || product.price * 1.25).toFixed(2)}`;
    if (currentPrice) currentPrice.textContent = `$${product.price.toFixed(2)}`;
    if (productDesc) productDesc.textContent = product.description || 'No description available';
    if (productRating) productRating.innerHTML = generateStars(product.rating || 4.5);
    const specsList = document.getElementById('productSpecs');
    if (specsList && product.specifications) {
        specsList.innerHTML = `
            <li><strong>Brand:</strong> <span>${product.specifications.brand || 'N/A'}</span></li>
            <li><strong>Category:</strong> <span>${product.specifications.category || 'N/A'}</span></li>
            <li><strong>Warranty:</strong> <span>${product.specifications.warranty || 'N/A'}</span></li>
            <li><strong>Stock:</strong> <span>${product.stock > 0 ? 'In Stock' : 'Out of Stock'}</span></li>
        `;
    }
    const addToCartBtn = document.getElementById('addToCartBtn');
    if (addToCartBtn) {
        addToCartBtn.onclick = async () => {
            const quantity = parseInt(document.getElementById('quantityInput')?.value || 1);
            await addToCart(product.id, quantity);
        };
    }
    const decreaseBtn = document.getElementById('decreaseQty');
    const increaseBtn = document.getElementById('increaseQty');
    const quantityInput = document.getElementById('quantityInput');
    if (decreaseBtn && quantityInput) {
        decreaseBtn.onclick = () => {
            if (quantityInput.value > 1) quantityInput.value--;
        };
    }
    if (increaseBtn && quantityInput) {
        increaseBtn.onclick = () => {
            quantityInput.value++;
        };
    }
}
async function addToCart(productId, quantity) {
    if (!isAuthenticated()) {
        addToLocalCart(productId, quantity);
        return;
    }
    try {
        const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.CART_ADD), {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({
                product_id: productId,
                quantity: quantity
            })
        });
        if (response.status === 401) {
            logout();
            return;
        }
        if (!response.ok) {
            throw new Error('Failed to add to cart');
        }
        showNotification('Added to cart!');
        updateCartCount();
    } catch (error) {
        console.error('Error adding to cart:', error);
        addToLocalCart(productId, quantity);
    }
}
function addToLocalCart(productId, quantity) {
    let localCart = JSON.parse(localStorage.getItem('guest_cart') || '[]');
    const product = products.find(p => p.id == productId) || getFallbackProducts().find(p => p.id == productId);
    if (!product) {
        showNotification('Product not found', 'error');
        return;
    }
    const existingItem = localCart.find(item => item.product.id == productId);
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        localCart.push({
            id: Date.now(),
            product: product,
            quantity: quantity
        });
    }
    localStorage.setItem('guest_cart', JSON.stringify(localCart));
    showNotification('Added to cart!');
    updateCartCount();
}
async function loadCart() {
    if (!isAuthenticated()) {
        loadLocalCart();
        return;
    }
    try {
        const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.CART), {
            headers: getAuthHeaders()
        });
        if (response.status === 401) {
            logout();
            return;
        }
        if (!response.ok) {
            throw new Error('Failed to load cart');
        }
        cart = await response.json();
        displayCart();
        updateCartCount();
    } catch (error) {
        console.error('Error loading cart:', error);
    }
}
function loadLocalCart() {
    const guestCart = JSON.parse(localStorage.getItem('guest_cart') || '[]');
    cart = guestCart;
    displayCart();
    updateCartCount();
}
function displayCart() {
    const cartEmpty = document.getElementById('cartEmpty');
    const cartContent = document.getElementById('cartContent');
    const itemsList = document.getElementById('cartItemsList');
    if (!cartEmpty || !itemsList) return;
    if (!cart || cart.length === 0) {
        cartEmpty.style.display = 'flex';
        if (cartContent) cartContent.style.display = 'none';
        return;
    }
    cartEmpty.style.display = 'none';
    if (cartContent) cartContent.style.display = 'grid';
    itemsList.innerHTML = cart.map(item => `
        <div class="cart-item" data-id="${item.id}">
            <div class="item-product">
                <div class="item-image">
                    <img src="${item.product.image || 'https://via.placeholder.com/100'}" alt="${item.product.name}">
                </div>
                <div class="item-details">
                    <h3>${item.product.name}</h3>
                    <p>SKU: SH-${item.product.id}</p>
                </div>
            </div>
            <div class="item-price">$${item.product.price.toFixed(2)}</div>
            <div class="item-quantity">
                <button class="qty-btn" onclick="updateCartQuantity(${item.id}, ${item.quantity - 1})">-</button>
                <input type="number" value="${item.quantity}" min="1" onchange="updateCartQuantity(${item.id}, this.value)">
                <button class="qty-btn" onclick="updateCartQuantity(${item.id}, ${item.quantity + 1})">+</button>
            </div>
            <div class="item-total">$${(item.product.price * item.quantity).toFixed(2)}</div>
            <button class="item-remove" onclick="removeFromCart(${item.id})">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');
    updateCartTotals();
}
function updateCartTotals() {
    const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    const shipping = subtotal > 50 ? 0 : 10;
    const tax = subtotal * 0.1;
    const total = subtotal + shipping + tax;
    const subtotalEl = document.getElementById('cartSubtotal');
    const shippingEl = document.getElementById('cartShipping');
    const taxEl = document.getElementById('cartTax');
    const totalEl = document.getElementById('cartTotal');
    if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
    if (shippingEl) shippingEl.textContent = subtotal > 50 ? 'FREE' : `$${shipping.toFixed(2)}`;
    if (taxEl) taxEl.textContent = `$${tax.toFixed(2)}`;
    if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
}
async function updateCartQuantity(cartItemId, newQuantity) {
    if (newQuantity < 1) return;
    if (!isAuthenticated()) {
        updateLocalCartQuantity(cartItemId, newQuantity);
        return;
    }
    try {
        const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.CART_UPDATE), {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify({
                cart_item_id: cartItemId,
                quantity: parseInt(newQuantity)
            })
        });
        if (response.status === 401) {
            logout();
            return;
        }
        if (!response.ok) {
            throw new Error('Failed to update cart');
        }
        await loadCart();
    } catch (error) {
        console.error('Error updating cart:', error);
        showNotification('Failed to update cart', 'error');
    }
}
function updateLocalCartQuantity(cartItemId, newQuantity) {
    console.log('Updating quantity:', cartItemId, 'to', newQuantity);
    let guestCart = JSON.parse(localStorage.getItem('guest_cart') || '[]');
    const item = guestCart.find(item => item.id == cartItemId);
    if (item) {
        item.quantity = parseInt(newQuantity);
        localStorage.setItem('guest_cart', JSON.stringify(guestCart));
        cart = guestCart;
        displayCart();
        updateCartCount();
    }
}
async function removeFromCart(cartItemId) {
    if (!isAuthenticated()) {
        removeFromLocalCart(cartItemId);
        return;
    }
    try {
        const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.CART_REMOVE(cartItemId)), {
            method: 'DELETE',
            headers: getAuthHeaders()
        });
        if (response.status === 401) {
            logout();
            return;
        }
        if (!response.ok) {
            throw new Error('Failed to remove item');
        }
        showNotification('Item removed from cart');
        await loadCart();
    } catch (error) {
        console.error('Error removing from cart:', error);
        showNotification('Failed to remove item', 'error');
    }
}
function removeFromLocalCart(cartItemId) {
    console.log('Removing item:', cartItemId);
    let guestCart = JSON.parse(localStorage.getItem('guest_cart') || '[]');
    console.log('Before removal:', guestCart.length, 'items');
    guestCart = guestCart.filter(item => item.id != cartItemId);
    console.log('After removal:', guestCart.length, 'items');
    localStorage.setItem('guest_cart', JSON.stringify(guestCart));
    cart = guestCart;
    showNotification('Item removed from cart');
    displayCart();
    updateCartCount();
}
function updateCartCount() {
    const cartCount = document.getElementById('cartCount');
    if (!cartCount) return;
    let total = 0;
    if (isAuthenticated() && cart.length > 0) {
        total = cart.reduce((sum, item) => sum + item.quantity, 0);
    } else {
        const guestCart = JSON.parse(localStorage.getItem('guest_cart') || '[]');
        total = guestCart.reduce((sum, item) => sum + item.quantity, 0);
    }
    cartCount.textContent = total;
}
function clearCart() {
    console.log('Clearing entire cart');
    if (!confirm('Are you sure you want to clear your entire cart?')) {
        return;
    }
    localStorage.setItem('guest_cart', '[]');
    cart = [];
    displayCart();
    updateCartCount();
    showNotification('Cart cleared successfully');
}
function initCartButtons() {
    const checkoutBtn = document.getElementById('proceedCheckout');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            if (cart.length === 0) {
                showNotification('Your cart is empty', 'error');
                return;
            }
            if (!isAuthenticated()) {
                showNotification('Please login to proceed to checkout', 'info');
                setTimeout(() => {
                    window.location.href = 'login.html?redirect=checkout';
                }, 1500);
            } else {
                window.location.href = 'checkout.html';
            }
        });
    }
}
function initCheckout() {
    const checkoutForm = document.getElementById('checkoutForm');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            await placeOrder();
        });
    }
}
async function placeOrder() {
    if (!isAuthenticated()) {
        showNotification('Please login to place order', 'error');
        window.location.href = 'login.html';
        return;
    }
    try {
        const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.ORDER_CREATE), {
            method: 'POST',
            headers: getAuthHeaders()
        });
        if (response.status === 401) {
            logout();
            return;
        }
        if (!response.ok) {
            throw new Error('Failed to create order');
        }
        const order = await response.json();
        showNotification('Order placed successfully! 🎉');
        cart = [];
        updateCartCount();
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
    } catch (error) {
        console.error('Error placing order:', error);
        showNotification('Failed to place order', 'error');
    }
}
function initAuth() {
    if (window.location.pathname.includes('login.html') || window.location.pathname.includes('signup.html')) {
        if (isAuthenticated()) {
            window.location.href = 'index.html';
            return;
        }
    }
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    setupPasswordToggles();
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            await handleLogin();
        });
    }
    if (signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            await handleSignup();
        });
    }
}
function setupPasswordToggles() {
    setTimeout(() => {
        const toggleButtons = document.querySelectorAll('.toggle-password');
        toggleButtons.forEach((button) => {
            const newButton = button.cloneNode(true);
            button.parentNode.replaceChild(newButton, button);
            newButton.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                const targetId = this.getAttribute('data-target');
                const input = document.getElementById(targetId);
                const icon = this.querySelector('i');
                if (!input) return;
                if (input.type === 'password') {
                    input.type = 'text';
                    icon.classList.remove('fa-eye');
                    icon.classList.add('fa-eye-slash');
                } else {
                    input.type = 'password';
                    icon.classList.remove('fa-eye-slash');
                    icon.classList.add('fa-eye');
                }
            });
        });
    }, 100);
}
async function handleLogin() {
    const email = document.getElementById('loginEmail')?.value.trim();
    const password = document.getElementById('loginPassword')?.value;
    if (!email || !password) {
        showNotification('Please fill in all fields', 'error');
        return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showNotification('Please enter a valid email', 'error');
        return;
    }
    const username = email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
    const backendUrl = API_CONFIG.BASE_URL;
    const isBackendConfigured = backendUrl && !backendUrl.includes('your-backend-url');
    if (!isBackendConfigured) {
        handleLocalLogin(email, password);
        return;
    }
    try {
        const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.LOGIN), {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: username,
                password: password
            })
        });
        const data = await response.json();
        if (!response.ok) {
            if (response.status === 401 || response.status === 404) {
                showNotification('Account not found. Please sign up first.', 'error');
            } else {
                showNotification('Invalid email or password', 'error');
            }
            return;
        }
        localStorage.setItem('access_token', data.tokens.access);
        localStorage.setItem('refresh_token', data.tokens.refresh);
        localStorage.setItem('user', JSON.stringify({
            email: email,
            username: data.user.username,
            first_name: data.user.first_name,
            last_name: data.user.last_name
        }));
        showNotification('Welcome back!');
        setTimeout(() => {
            location.href = 'index.html';
        }, 1000);
    } catch (error) {
        showNotification('Backend unavailable. Checking local account...', 'error');
        setTimeout(() => {
            handleLocalLogin(email, password);
        }, 1000);
    }
}
function handleLocalLogin(email, password) {
    const users = JSON.parse(localStorage.getItem('local_users') || '[]');
    const user = users.find(u => u.email === email);
    if (!user) {
        showNotification('Account not found. Please sign up first.', 'error');
        return;
    }
    if (atob(user.password) !== password) {
        showNotification('Invalid password', 'error');
        return;
    }
    const localToken = 'local_' + btoa(email + ':' + Date.now());
    localStorage.setItem('access_token', localToken);
    localStorage.setItem('user', JSON.stringify({
        email: user.email,
        username: user.username,
        first_name: user.first_name,
        last_name: user.last_name,
        local_mode: true
    }));
    showNotification('Welcome back! (Local Mode)');
    setTimeout(() => {
        location.href = 'index.html';
    }, 1000);
}
async function handleSignup() {
    const firstName = document.getElementById('firstName')?.value.trim();
    const lastName = document.getElementById('lastName')?.value.trim();
    const email = document.getElementById('signupEmail')?.value.trim();
    const phone = document.getElementById('signupPhone')?.value.trim();
    const password = document.getElementById('signupPassword')?.value;
    const confirmPassword = document.getElementById('confirmPassword')?.value;
    if (!firstName || !lastName || !email || !password || !confirmPassword) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showNotification('Please enter a valid email', 'error');
        return;
    }
    if (password !== confirmPassword) {
        showNotification('Passwords do not match', 'error');
        return;
    }
    if (password.length < 8) {
        showNotification('Password must be at least 8 characters', 'error');
        return;
    }
    const username = email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
    const backendUrl = API_CONFIG.BASE_URL;
    const isBackendConfigured = backendUrl && !backendUrl.includes('your-backend-url');
    if (!isBackendConfigured) {
        handleLocalSignup({ firstName, lastName, email, password, username });
        return;
    }
    try {
        const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.REGISTER), {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: username,
                email: email,
                first_name: firstName,
                last_name: lastName,
                password: password,
                password2: confirmPassword
            })
        });
        const data = await response.json();
        if (!response.ok) {
            if (data.username) {
                showNotification('Username already taken. Please try a different email.', 'error');
            } else if (data.email) {
                showNotification('Email already registered. Please login.', 'error');
            } else if (data.password) {
                showNotification(data.password[0] || 'Password validation failed', 'error');
            } else {
                showNotification(data.error || data.message || 'Registration failed', 'error');
            }
            return;
        }
        showNotification('Account created successfully!');
        setTimeout(() => {
            location.href = 'login.html';
        }, 2000);
    } catch (error) {
        showNotification('Backend unavailable. Creating local account...', 'error');
        setTimeout(() => {
            handleLocalSignup({ firstName, lastName, email, password, username });
        }, 1000);
    }
}
function handleLocalSignup(userData) {
    const { firstName, lastName, email, password, username } = userData;
    const users = JSON.parse(localStorage.getItem('local_users') || '[]');
    if (users.find(u => u.email === email)) {
        showNotification('Email already registered. Please login.', 'error');
        return;
    }
    users.push({
        username: username,
        email: email,
        first_name: firstName,
        last_name: lastName,
        password: btoa(password),
        created_at: new Date().toISOString()
    });
    localStorage.setItem('local_users', JSON.stringify(users));
    showNotification('Account created successfully! (Local Mode)');
    setTimeout(() => {
        location.href = 'login.html';
    }, 2000);
}
function updateAuthUI() {
    const loginBtn = document.querySelector('.btn-login');
    const user = getCurrentUser();
    if (loginBtn && user) {
        loginBtn.innerHTML = `<i class="fas fa-user"></i> ${user.username || user.email}`;
        loginBtn.href = '#';
        loginBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (confirm('Do you want to logout?')) {
                logout();
            }
        });
    }
}
function initFilters() {
    const categoryFilters = document.querySelectorAll('.category-filter');
    const ratingFilters = document.querySelectorAll('.rating-filter');
    const priceRange = document.getElementById('priceRange');
    const priceValue = document.getElementById('priceValue');
    const sortBy = document.getElementById('sortBy');
    const clearBtn = document.getElementById('clearFilters');
    categoryFilters.forEach(filter => {
        filter.addEventListener('change', applyFilters);
    });
    ratingFilters.forEach(filter => {
        filter.addEventListener('change', applyFilters);
    });
    if (priceRange) {
        priceRange.addEventListener('input', (e) => {
            if (priceValue) {
                priceValue.textContent = `$${e.target.value}`;
            }
            applyFilters();
        });
    }
    if (sortBy) {
        sortBy.addEventListener('change', applySorting);
    }
    if (clearBtn) {
        clearBtn.addEventListener('click', clearAllFilters);
    }
}
function applyFilters() {
    const categories = Array.from(document.querySelectorAll('.category-filter:checked')).map(c => c.value);
    const ratings = Array.from(document.querySelectorAll('.rating-filter:checked')).map(r => parseFloat(r.value));
    const maxPrice = parseFloat(document.getElementById('priceRange')?.value || 2000);
    filteredProducts = products.filter(product => {
        const categoryMatch = categories.length === 0 || categories.includes(product.category);
        const priceMatch = product.price <= maxPrice;
        const ratingMatch = ratings.length === 0 || ratings.some(rating => (product.rating || 4.5) >= rating);
        return categoryMatch && priceMatch && ratingMatch;
    });
    currentPage = 1;
    displayProducts(filteredProducts);
}
function applySorting() {
    const sortBy = document.getElementById('sortBy')?.value;
    switch (sortBy) {
        case 'price-low':
            filteredProducts.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            filteredProducts.sort((a, b) => b.price - a.price);
            break;
        case 'rating':
            filteredProducts.sort((a, b) => (b.rating || 4.5) - (a.rating || 4.5));
            break;
        case 'popular':
            filteredProducts.sort((a, b) => (b.reviews || 0) - (a.reviews || 0));
            break;
        case 'newest':
            filteredProducts.sort((a, b) => b.id - a.id);
            break;
    }
    currentPage = 1;
    displayProducts(filteredProducts);
}
function clearAllFilters() {
    document.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);
    const priceRange = document.getElementById('priceRange');
    if (priceRange) priceRange.value = 2000;
    if (document.getElementById('priceValue')) {
        document.getElementById('priceValue').textContent = '$2000';
    }
    const sortBy = document.getElementById('sortBy');
    if (sortBy) sortBy.value = 'newest';
    filteredProducts = [...products];
    currentPage = 1;
    displayProducts(filteredProducts);
}
function createPagination(totalItems) {
    const pagination = document.getElementById('pagination');
    if (!pagination) return;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }
    let html = '';
    for (let i = 1; i <= totalPages; i++) {
        html += `
            <button class="page-btn ${i === currentPage ? 'active' : ''}" data-page="${i}">
                ${i}
            </button>
        `;
    }
    pagination.innerHTML = html;
    pagination.querySelectorAll('.page-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            currentPage = parseInt(btn.getAttribute('data-page'));
            displayProducts(filteredProducts);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    });
}
function showNotification(message, type = 'success') {
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'error' ? '#f5576c' : '#27ae60'};
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    document.body.appendChild(notification);
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}
if (!document.getElementById('notification-styles')) {
    const style = document.createElement('style');
    style.id = 'notification-styles';
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(400px);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
}
function getFallbackProducts() {
    return [
        {
            id: 1,
            name: 'Premium Wireless Headphones',
            category: 'electronics',
            price: 199.99,
            originalPrice: 249.99,
            image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop',
            rating: 4.5,
            reviews: 245,
            description: 'Premium quality wireless headphones with active noise cancellation, 30-hour battery life, and superior sound quality.',
            stock: 50,
            trending: true,
            specifications: {
                brand: 'AudioMax',
                category: 'Electronics',
                warranty: '2 Years'
            }
        },
        {
            id: 2,
            name: 'Classic Cotton T-Shirt',
            category: 'fashion',
            price: 29.99,
            originalPrice: 39.99,
            image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop',
            rating: 4.2,
            reviews: 128,
            description: 'Comfortable classic cotton t-shirt, perfect for everyday wear. Available in multiple colors and sizes.',
            stock: 100,
            trending: true,
            specifications: {
                brand: 'StyleMax',
                category: 'Fashion',
                warranty: 'Lifetime'
            }
        },
        {
            id: 3,
            name: 'Stainless Steel Coffee Maker',
            category: 'home',
            price: 89.99,
            originalPrice: 119.99,
            image: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=400&h=400&fit=crop',
            rating: 4.7,
            reviews: 312,
            description: 'Professional grade stainless steel coffee maker. Makes up to 12 cups with programmable timer.',
            stock: 30,
            trending: true,
            specifications: {
                brand: 'KitchenPro',
                category: 'Home',
                warranty: '3 Years'
            }
        },
        {
            id: 4,
            name: 'Running Shoes Professional',
            category: 'footwear',
            price: 129.99,
            originalPrice: 179.99,
            image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop',
            rating: 4.4,
            reviews: 189,
            description: 'High-performance running shoes with advanced cushioning and breathable material for maximum comfort.',
            stock: 75,
            trending: true,
            specifications: {
                brand: 'SportMax',
                category: 'Footwear',
                warranty: '1 Year'
            }
        },
        {
            id: 5,
            name: 'Smart Watch Pro',
            category: 'electronics',
            price: 279.99,
            originalPrice: 349.99,
            image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop',
            rating: 4.6,
            reviews: 198,
            description: 'Advanced smartwatch with health tracking, GPS, and 7-day battery life. Water resistant up to 50m.',
            stock: 45,
            trending: true,
            specifications: {
                brand: 'TechWear',
                category: 'Electronics',
                warranty: '1 Year'
            }
        },
        {
            id: 6,
            name: 'Designer Sunglasses',
            category: 'fashion',
            price: 149.99,
            originalPrice: 199.99,
            image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400&h=400&fit=crop',
            rating: 4.8,
            reviews: 267,
            description: 'Premium designer sunglasses with UV protection and polarized lenses. Includes luxury case.',
            stock: 60,
            trending: true,
            specifications: {
                brand: 'LuxVision',
                category: 'Fashion',
                warranty: '2 Years'
            }
        },
        {
            id: 7,
            name: 'Leather Backpack',
            category: 'fashion',
            price: 89.99,
            originalPrice: 129.99,
            image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop',
            rating: 4.5,
            reviews: 156,
            description: 'Genuine leather backpack with laptop compartment. Perfect for work or travel with multiple pockets.',
            stock: 35,
            trending: false,
            specifications: {
                brand: 'LeatherCraft',
                category: 'Fashion',
                warranty: 'Lifetime'
            }
        },
        {
            id: 8,
            name: 'Wireless Gaming Mouse',
            category: 'electronics',
            price: 79.99,
            originalPrice: 99.99,
            image: 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=400&h=400&fit=crop',
            rating: 4.7,
            reviews: 234,
            description: 'High-precision wireless gaming mouse with RGB lighting and programmable buttons. 20,000 DPI sensor.',
            stock: 80,
            trending: true,
            specifications: {
                brand: 'GameTech',
                category: 'Electronics',
                warranty: '2 Years'
            }
        },
        {
            id: 9,
            name: 'Yoga Mat Premium',
            category: 'sports',
            price: 49.99,
            originalPrice: 69.99,
            image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400&h=400&fit=crop',
            rating: 4.6,
            reviews: 189,
            description: 'Extra thick premium yoga mat with non-slip surface. Eco-friendly material with carrying strap.',
            stock: 120,
            trending: false,
            specifications: {
                brand: 'FitnessPro',
                category: 'Sports',
                warranty: '1 Year'
            }
        },
        {
            id: 10,
            name: 'Portable Bluetooth Speaker',
            category: 'electronics',
            price: 59.99,
            originalPrice: 89.99,
            image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=400&fit=crop',
            rating: 4.4,
            reviews: 312,
            description: 'Waterproof portable Bluetooth speaker with 360° sound. 24-hour battery life and deep bass.',
            stock: 95,
            trending: true,
            specifications: {
                brand: 'SoundWave',
                category: 'Electronics',
                warranty: '1 Year'
            }
        },
        {
            id: 11,
            name: 'Ceramic Plant Pot Set',
            category: 'home',
            price: 39.99,
            originalPrice: 54.99,
            image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=400&h=400&fit=crop',
            rating: 4.3,
            reviews: 145,
            description: 'Set of 3 modern ceramic plant pots with drainage holes. Perfect for indoor plants and succulents.',
            stock: 70,
            trending: false,
            specifications: {
                brand: 'HomeDecor',
                category: 'Home',
                warranty: '6 Months'
            }
        },
        {
            id: 12,
            name: 'Professional Camera',
            category: 'electronics',
            price: 899.99,
            originalPrice: 1199.99,
            image: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=400&h=400&fit=crop',
            rating: 4.9,
            reviews: 456,
            description: 'Professional DSLR camera with 24MP sensor, 4K video, and WiFi connectivity. Includes 18-55mm lens.',
            stock: 25,
            trending: true,
            specifications: {
                brand: 'PhotoPro',
                category: 'Electronics',
                warranty: '3 Years'
            }
        }
    ];
}
function initSmoothScroll() {
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    anchorLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (!href || href === '#') {
                e.preventDefault();
                return;
            }
            const targetId = href.substring(1);
            const targetElement = document.getElementById(targetId);
            if (targetElement) {
                e.preventDefault();
                const hamburger = document.getElementById('hamburger');
                const mobileMenu = document.getElementById('mobileMenu');
                if (hamburger && mobileMenu) {
                    hamburger.classList.remove('active');
                    mobileMenu.classList.remove('active');
                }
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
                if (history.pushState) {
                    history.pushState(null, null, href);
                }
            }
        });
    });
}
const GOOGLE_CONFIG = {
    CLIENT_ID: 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com',
    REDIRECT_URI: window.location.origin,
    SCOPE: 'email profile'
};
function initGoogleAuth() {
    const googleLoginBtns = document.querySelectorAll('.social-btn.google');
    googleLoginBtns.forEach(btn => {
        btn.addEventListener('click', handleGoogleSignIn);
    });
}
function handleGoogleSignIn(e) {
    e.preventDefault();
    if (GOOGLE_CONFIG.CLIENT_ID === 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com') {
        showNotification('Google Sign-In not configured. Please add your Client ID.', 'error');
        console.error('Please configure GOOGLE_CONFIG.CLIENT_ID in script.js');
        return;
    }
    const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
        `client_id=${GOOGLE_CONFIG.CLIENT_ID}&` +
        `redirect_uri=${encodeURIComponent(GOOGLE_CONFIG.REDIRECT_URI)}&` +
        `response_type=token&` +
        `scope=${encodeURIComponent(GOOGLE_CONFIG.SCOPE)}&` +
        `include_granted_scopes=true&` +
        `state=google_signin`;
    window.location.href = googleAuthUrl;
}
function handleGoogleCallback() {
    const hash = window.location.hash;
    const params = new URLSearchParams(hash.substring(1));
    const accessToken = params.get('access_token');
    const state = params.get('state');
    if (accessToken && state === 'google_signin') {
        fetchGoogleUserInfo(accessToken);
        window.history.replaceState({}, document.title, window.location.pathname);
    }
}
async function fetchGoogleUserInfo(accessToken) {
    try {
        const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
            headers: {
                'Authorization': `Bearer ${accessToken}`
            }
        });
        if (!response.ok) {
            throw new Error('Failed to fetch user info');
        }
        const userInfo = await response.json();
        await handleGoogleAuth(userInfo);
    } catch (error) {
        console.error('Google auth error:', error);
        showNotification('Google Sign-In failed. Please try again.', 'error');
    }
}
async function handleGoogleAuth(googleUser) {
    try {
        const username = googleUser.email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
        const randomPassword = generateRandomPassword();
        const registerResponse = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.REGISTER), {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: username + '_google',
                email: googleUser.email,
                first_name: googleUser.given_name || 'User',
                last_name: googleUser.family_name || '',
                password: randomPassword,
                password2: randomPassword
            })
        });
        if (registerResponse.ok) {
            const data = await registerResponse.json();
            saveGoogleAuthData(data, googleUser);
            showNotification('Welcome to ShopHub! 🎉');
            setTimeout(() => window.location.href = 'index.html', 1000);
        } else {
            localStorage.setItem('user', JSON.stringify({
                email: googleUser.email,
                username: username,
                first_name: googleUser.given_name,
                last_name: googleUser.family_name,
                picture: googleUser.picture,
                google_auth: true
            }));
            localStorage.setItem('access_token', 'google_' + btoa(googleUser.email));
            showNotification('Welcome back! 🎉');
            setTimeout(() => window.location.href = 'index.html', 1000);
        }
    } catch (error) {
        console.error('Google auth error:', error);
        showNotification('Google Sign-In failed. Please try again.', 'error');
    }
}
function saveGoogleAuthData(data, googleUser) {
    if (data.tokens) {
        localStorage.setItem('access_token', data.tokens.access);
        localStorage.setItem('refresh_token', data.tokens.refresh);
    }
    localStorage.setItem('user', JSON.stringify({
        email: googleUser.email,
        username: data.user?.username || googleUser.email.split('@')[0],
        first_name: googleUser.given_name,
        last_name: googleUser.family_name,
        picture: googleUser.picture,
        google_auth: true
    }));
}
function generateRandomPassword() {
    const length = 16;
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < length; i++) {
        password += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    return password;
}
document.addEventListener('DOMContentLoaded', () => {
    initGoogleAuth();
    handleGoogleCallback();
});
(function() {
    function setupPasswordToggles() {
        const toggleButtons = document.querySelectorAll('.toggle-password');
        if (toggleButtons.length === 0) {
            setTimeout(setupPasswordToggles, 200);
            return;
        }
        console.log('🔐 Setting up', toggleButtons.length, 'password toggles');
        toggleButtons.forEach((button) => {
            button.setAttribute('type', 'button');
            button.onclick = function(e) {
                e.preventDefault();
                e.stopPropagation();
                const targetId = this.getAttribute('data-target');
                const input = document.getElementById(targetId);
                const icon = this.querySelector('i');
                if (!input) {
                    console.error('❌ Input not found:', targetId);
                    return;
                }
                if (input.type === 'password') {
                    input.type = 'text';
                    icon.className = 'fas fa-eye-slash';
                    console.log('👁️ Password visible for', targetId);
                } else {
                    input.type = 'password';
                    icon.className = 'fas fa-eye';
                    console.log('🔒 Password hidden for', targetId);
                }
                return false;
            };
        });
        console.log('✅ Password toggles ready!');
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', setupPasswordToggles);
    } else {
        setupPasswordToggles();
    }
})();