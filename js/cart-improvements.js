displayCart = function() {
    console.log('Enhanced displayCart called, cart items:', cart ? cart.length : 0);
    const cartEmpty = document.getElementById('cartEmpty');
    const cartContent = document.getElementById('cartContent');
    const itemsList = document.getElementById('cartItemsList');
    const itemCount = document.getElementById('cartItemCount');
    if (!cartEmpty || !itemsList) {
        console.error('Cart elements not found');
        return;
    }
    if (!cart || cart.length === 0) {
        console.log('Cart is empty, showing empty state');
        cartEmpty.style.display = 'flex';
        if (cartContent) cartContent.style.display = 'none';
        if (itemCount) itemCount.textContent = '0';
        return;
    }
    console.log('Displaying', cart.length, 'cart items');
    cartEmpty.style.display = 'none';
    if (cartContent) cartContent.style.display = 'grid';
    if (itemCount) itemCount.textContent = cart.length;
    itemsList.innerHTML = cart.map(item => {
        const itemTotal = item.product.price * item.quantity;
        const stockInfo = item.product.stock ?
            (item.product.stock < 10 ? `<p class="item-stock low-stock">Only ${item.product.stock} left!</p>` :
             `<p class="item-stock">In Stock</p>`) : '';
        return `
        <div class="cart-item" data-id="${item.id}">
            <div class="item-product">
                <div class="item-image">
                    <img src="${item.product.image || 'https:
                </div>
                <div class="item-details">
                    <h3>${item.product.name}</h3>
                    <p class="item-sku">SKU: SH-${String(item.product.id).padStart(5, '0')}</p>
                    ${stockInfo}
                </div>
            </div>
            <div class="item-price">$${item.product.price.toFixed(2)}</div>
            <div class="item-quantity">
                <button class="qty-btn" onclick="updateCartQuantity(${item.id}, ${item.quantity - 1})" ${item.quantity <= 1 ? 'disabled' : ''} title="Decrease quantity">
                    <i class="fas fa-minus"></i>
                </button>
                <input type="number" value="${item.quantity}" min="1" max="${item.product.stock || 99}"
                       onchange="updateCartQuantity(${item.id}, this.value)" readonly>
                <button class="qty-btn" onclick="updateCartQuantity(${item.id}, ${item.quantity + 1})"
                        ${item.product.stock && item.quantity >= item.product.stock ? 'disabled' : ''} title="Increase quantity">
                    <i class="fas fa-plus"></i>
                </button>
            </div>
            <div class="item-total">$${itemTotal.toFixed(2)}</div>
            <button class="item-remove" onclick="removeFromCart(${item.id})" title="Remove item">
                <i class="fas fa-trash-alt"></i>
            </button>
        </div>
        `;
    }).join('');
    updateCartTotals();
    initCheckoutButton();
};
updateCartTotals = function() {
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
    if (subtotal > 0 && subtotal < 50) {
        const remaining = 50 - subtotal;
        showShippingProgress(remaining);
    } else {
        const progressContainer = document.querySelector('.shipping-progress-container');
        if (progressContainer) {
            progressContainer.remove();
        }
    }
};
function showShippingProgress(remaining) {
    const shippingEl = document.getElementById('cartShipping');
    if (shippingEl && shippingEl.parentElement) {
        const progressHtml = `
            <div class="shipping-progress">
                <p class="shipping-message">Add $${remaining.toFixed(2)} more for FREE shipping!</p>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${((50 - remaining) / 50 * 100)}%"></div>
                </div>
            </div>
        `;
        let progressContainer = document.querySelector('.shipping-progress-container');
        if (!progressContainer) {
            progressContainer = document.createElement('div');
            progressContainer.className = 'shipping-progress-container';
            shippingEl.parentElement.parentElement.insertBefore(progressContainer, shippingEl.parentElement.nextSibling);
        }
        progressContainer.innerHTML = progressHtml;
    }
}
function initCheckoutButton() {
    const checkoutBtn = document.getElementById('proceedCheckout');
    if (checkoutBtn && !checkoutBtn.hasAttribute('data-initialized')) {
        checkoutBtn.setAttribute('data-initialized', 'true');
        checkoutBtn.onclick = function(e) {
            e.preventDefault();
            if (!isAuthenticated()) {
                showNotification('Please login to proceed to checkout', 'info');
                setTimeout(() => {
                    window.location.href = 'login.html?redirect=checkout';
                }, 1500);
            } else {
                window.location.href = 'checkout.html';
            }
        };
    }
}
updateCartQuantity = async function(cartItemId, newQuantity) {
    newQuantity = parseInt(newQuantity);
    if (isNaN(newQuantity) || newQuantity < 1) {
        showNotification('Invalid quantity', 'error');
        if (typeof loadCart === 'function') loadCart();
        else if (typeof loadLocalCart === 'function') loadLocalCart();
        return;
    }
    const item = cart.find(i => i.id == cartItemId);
    if (item && item.product.stock && newQuantity > item.product.stock) {
        showNotification(`Only ${item.product.stock} items available`, 'error');
        return;
    }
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
                quantity: newQuantity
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
        showNotification('Cart updated', 'success');
    } catch (error) {
        console.error('Error updating cart:', error);
        showNotification('Failed to update cart', 'error');
    }
};
updateLocalCartQuantity = function(cartItemId, newQuantity) {
    console.log('Updating local cart quantity:', cartItemId, 'to', newQuantity);
    let guestCart = JSON.parse(localStorage.getItem('guest_cart') || '[]');
    const item = guestCart.find(item => item.id == cartItemId);
    if (item) {
        if (item.product.stock && newQuantity > item.product.stock) {
            showNotification(`Only ${item.product.stock} items available`, 'error');
            return;
        }
        item.quantity = parseInt(newQuantity);
        localStorage.setItem('guest_cart', JSON.stringify(guestCart));
        cart = guestCart;
        displayCart();
        updateCartCount();
        showNotification('Cart updated', 'success');
    }
};
removeFromCart = async function(cartItemId) {
    const item = cart.find(i => i.id == cartItemId);
    const itemName = item ? item.product.name : 'this item';
    if (!confirm(`Remove ${itemName} from cart?`)) {
        return;
    }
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
        showNotification('Item removed from cart', 'success');
        await loadCart();
    } catch (error) {
        console.error('Error removing from cart:', error);
        showNotification('Failed to remove item', 'error');
    }
};
removeFromLocalCart = function(cartItemId) {
    console.log('Removing item from local cart:', cartItemId);
    let guestCart = JSON.parse(localStorage.getItem('guest_cart') || '[]');
    console.log('Cart before removal:', guestCart.length, 'items');
    guestCart = guestCart.filter(item => item.id != cartItemId);
    console.log('Cart after removal:', guestCart.length, 'items');
    localStorage.setItem('guest_cart', JSON.stringify(guestCart));
    cart = guestCart;
    displayCart();
    updateCartCount();
    showNotification('Item removed from cart', 'success');
};
function clearCart() {
    if (!confirm('Are you sure you want to clear your entire cart?')) {
        return;
    }
    if (!isAuthenticated()) {
        localStorage.setItem('guest_cart', '[]');
        cart = [];
        displayCart();
        updateCartCount();
        showNotification('Cart cleared', 'success');
    } else {
        cart = [];
        displayCart();
        updateCartCount();
        showNotification('Cart cleared', 'success');
    }
}
if (window.location.pathname.includes('cart.html')) {
    setTimeout(() => {
        console.log('Re-triggering displayCart after improvements loaded');
        if (typeof cart !== 'undefined' && cart.length > 0) {
            displayCart();
        }
    }, 100);
}
console.log('Cart improvements loaded successfully');