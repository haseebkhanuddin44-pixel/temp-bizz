/**
 * Cart Page JavaScript
 * Handles cart item management, quantity updates, price calculations, and checkout integration
 */

// Cart page variables
let cart = [];
let cartSubtotal = 0;
let cartTax = 0;
let cartShipping = 0;
let cartTotal = 0;

// DOM Elements
const cartItemsContainer = document.getElementById('cartItems');
const cartSummarySubtotal = document.getElementById('cartSubtotal');
const cartSummaryTax = document.getElementById('cartTax');
const cartSummaryShipping = document.getElementById('cartShipping');
const cartSummaryTotal = document.getElementById('cartTotal');
const cartItemCount = document.getElementById('cartItemCount');
const clearCartBtn = document.getElementById('clearCartBtn');
const checkoutBtn = document.getElementById('checkoutBtn');
const continueShoppingBtn = document.getElementById('continueShoppingBtn');
const couponInput = document.getElementById('couponInput');
const applyCouponBtn = document.getElementById('applyCouponBtn');

// Initialize cart page
document.addEventListener('DOMContentLoaded', function() {
    loadCartData();
    renderCartItems();
    calculateCartTotals();
    updateCartSummary();
    setupEventListeners();
    initializeCartAnimations();
});

/**
 * Load cart data from localStorage or global app
 */
function loadCartData() {
    if (window.BizzhussApp && typeof window.BizzhussApp.getCart === 'function') {
        cart = window.BizzhussApp.getCart();
    } else {
        cart = JSON.parse(localStorage.getItem('bizzhussCart')) || [];
    }
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
    // Clear cart button
    if (clearCartBtn) {
        clearCartBtn.addEventListener('click', function() {
            if (confirm('Are you sure you want to clear your cart?')) {
                clearCart();
            }
        });
    }
    
    // Checkout button
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', function() {
            if (cart.length === 0) {
                showNotification('Your cart is empty', 'warning');
                return;
            }
            window.location.href = 'checkout.html';
        });
    }
    
    // Continue shopping button
    if (continueShoppingBtn) {
        continueShoppingBtn.addEventListener('click', function() {
            window.location.href = 'shop.html';
        });
    }
    
    // Apply coupon button
    if (applyCouponBtn && couponInput) {
        applyCouponBtn.addEventListener('click', applyCoupon);
        
        couponInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                applyCoupon();
            }
        });
    }
    
    // Handle quantity changes with delegation
    if (cartItemsContainer) {
        cartItemsContainer.addEventListener('click', handleCartItemClick);
        cartItemsContainer.addEventListener('change', handleQuantityChange);
        cartItemsContainer.addEventListener('input', handleQuantityInput);
    }
}

/**
 * Handle cart item clicks (remove, quantity buttons)
 */
function handleCartItemClick(e) {
    const target = e.target;
    
    // Remove item button
    if (target.classList.contains('remove-item-btn') || target.closest('.remove-item-btn')) {
        e.preventDefault();
        const itemId = parseInt(target.dataset.itemId || target.closest('.remove-item-btn').dataset.itemId);
        removeCartItem(itemId);
    }
    
    // Quantity increase button
    if (target.classList.contains('qty-increase') || target.closest('.qty-increase')) {
        e.preventDefault();
        const itemId = parseInt(target.dataset.itemId || target.closest('.qty-increase').dataset.itemId);
        increaseQuantity(itemId);
    }
    
    // Quantity decrease button
    if (target.classList.contains('qty-decrease') || target.closest('.qty-decrease')) {
        e.preventDefault();
        const itemId = parseInt(target.dataset.itemId || target.closest('.qty-decrease').dataset.itemId);
        decreaseQuantity(itemId);
    }
    
    // Move to wishlist
    if (target.classList.contains('move-to-wishlist') || target.closest('.move-to-wishlist')) {
        e.preventDefault();
        const itemId = parseInt(target.dataset.itemId || target.closest('.move-to-wishlist').dataset.itemId);
        moveToWishlist(itemId);
    }
}

/**
 * Handle quantity input changes
 */
function handleQuantityChange(e) {
    if (e.target.classList.contains('quantity-input')) {
        const itemId = parseInt(e.target.dataset.itemId);
        const newQuantity = parseInt(e.target.value);
        
        if (newQuantity > 0 && newQuantity <= 99) {
            updateItemQuantity(itemId, newQuantity);
        } else {
            // Reset to current quantity if invalid
            const item = cart.find(item => item.id === itemId);
            if (item) {
                e.target.value = item.quantity;
            }
        }
    }
}

/**
 * Handle quantity input typing (prevent invalid characters)
 */
function handleQuantityInput(e) {
    if (e.target.classList.contains('quantity-input')) {
        // Allow only numbers
        e.target.value = e.target.value.replace(/[^0-9]/g, '');
        
        // Limit to 2 digits
        if (e.target.value.length > 2) {
            e.target.value = e.target.value.slice(0, 2);
        }
    }
}

/**
 * Render cart items in the page
 */
function renderCartItems() {
    if (!cartItemsContainer) return;
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart text-center py-5">
                <div class="empty-cart-icon mb-4">
                    <i class="fas fa-shopping-cart fa-4x text-muted"></i>
                </div>
                <h4 class="text-muted mb-3">Your cart is empty</h4>
                <p class="text-muted mb-4">Looks like you haven't added any items to your cart yet.</p>
                <a href="shop.html" class="btn btn-orange">Start Shopping</a>
            </div>
        `;
        return;
    }
    
    cartItemsContainer.innerHTML = '';
    
    cart.forEach((item, index) => {
        const cartItemElement = createCartItemElement(item, index);
        cartItemsContainer.appendChild(cartItemElement);
    });
    
    // Update cart item count
    if (cartItemCount) {
        cartItemCount.textContent = cart.length;
    }
}

/**
 * Create cart item HTML element
 */
function createCartItemElement(item, index) {
    const itemElement = document.createElement('div');
    itemElement.className = 'cart-item bg-white rounded shadow-sm p-4 mb-3';
    itemElement.setAttribute('data-item-id', item.id);
    itemElement.setAttribute('data-aos', 'fade-up');
    itemElement.setAttribute('data-aos-delay', index * 100);
    
    const itemTotal = (item.price * item.quantity).toFixed(2);
    const oldPriceHtml = item.oldPrice ? `<small class="text-muted text-decoration-line-through ms-2">$${item.oldPrice.toFixed(2)}</small>` : '';
    
    itemElement.innerHTML = `
        <div class="row align-items-center g-3">
            <div class="col-md-2 col-4">
                <div class="product-image">
                    <img src="${item.image}" alt="${item.name}" class="img-fluid rounded" loading="lazy">
                </div>
            </div>
            <div class="col-md-4 col-8">
                <div class="product-details">
                    <h5 class="product-title mb-1">
                        <a href="product.html?id=${item.id}" class="text-decoration-none">${item.name}</a>
                    </h5>
                    <p class="text-muted small mb-1">
                        Category: ${item.category}
                        ${item.variant ? ` | ${item.variant}` : ''}
                    </p>
                    <div class="product-price">
                        <span class="current-price fw-bold text-orange">$${item.price.toFixed(2)}</span>
                        ${oldPriceHtml}
                    </div>
                    <div class="product-rating mt-1">
                        <div class="stars text-warning small">
                            ${generateStarRating(item.rating)}
                        </div>
                        <span class="text-muted small ms-1">(${item.reviews} reviews)</span>
                    </div>
                </div>
            </div>
            <div class="col-md-3 col-6">
                <div class="quantity-controls">
                    <label class="form-label small">Quantity</label>
                    <div class="input-group input-group-sm">
                        <button class="btn btn-outline-secondary qty-decrease" type="button" data-item-id="${item.id}">
                            <i class="fas fa-minus"></i>
                        </button>
                        <input type="number" class="form-control text-center quantity-input" 
                               value="${item.quantity}" min="1" max="99" data-item-id="${item.id}">
                        <button class="btn btn-outline-secondary qty-increase" type="button" data-item-id="${item.id}">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                    <div class="item-actions mt-2">
                        <button class="btn btn-link btn-sm p-0 me-3 move-to-wishlist" data-item-id="${item.id}" title="Move to Wishlist">
                            <i class="fas fa-heart me-1"></i>Save for later
                        </button>
                        <button class="btn btn-link btn-sm p-0 text-danger remove-item-btn" data-item-id="${item.id}" title="Remove from cart">
                            <i class="fas fa-trash me-1"></i>Remove
                        </button>
                    </div>
                </div>
            </div>
            <div class="col-md-3 col-6">
                <div class="item-total text-end">
                    <div class="total-label small text-muted">Total</div>
                    <div class="total-price h5 text-orange mb-0">$${itemTotal}</div>
                    <div class="stock-status mt-1">
                        ${getStockStatus(item)}
                    </div>
                </div>
            </div>
        </div>
    `;
    
    return itemElement;
}

/**
 * Generate star rating HTML
 */
function generateStarRating(rating) {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);
    
    let stars = '';
    
    for (let i = 0; i < fullStars; i++) {
        stars += '<i class="fas fa-star"></i>';
    }
    
    if (halfStar) {
        stars += '<i class="fas fa-star-half-alt"></i>';
    }
    
    for (let i = 0; i < emptyStars; i++) {
        stars += '<i class="far fa-star"></i>';
    }
    
    return stars;
}

/**
 * Get stock status HTML
 */
function getStockStatus(item) {
    // This would normally come from API/database
    const stockLevel = Math.floor(Math.random() * 20) + 5; // Simulate stock level
    
    if (stockLevel > 10) {
        return '<small class="text-success"><i class="fas fa-check-circle me-1"></i>In Stock</small>';
    } else if (stockLevel > 0) {
        return `<small class="text-warning"><i class="fas fa-exclamation-circle me-1"></i>Only ${stockLevel} left</small>`;
    } else {
        return '<small class="text-danger"><i class="fas fa-times-circle me-1"></i>Out of Stock</small>';
    }
}

/**
 * Update item quantity
 */
function updateItemQuantity(itemId, newQuantity) {
    const item = cart.find(item => item.id === itemId);
    if (!item) return;
    
    if (newQuantity <= 0) {
        removeCartItem(itemId);
        return;
    }
    
    item.quantity = newQuantity;
    saveCart();
    
    // Update the display
    const quantityInput = document.querySelector(`input[data-item-id="${itemId}"]`);
    if (quantityInput) {
        quantityInput.value = newQuantity;
    }
    
    // Update item total
    const itemElement = document.querySelector(`[data-item-id="${itemId}"] .total-price`);
    if (itemElement) {
        itemElement.textContent = `$${(item.price * newQuantity).toFixed(2)}`;
    }
    
    calculateCartTotals();
    updateCartSummary();
    updateGlobalCartCount();
    
    // Show notification
    showNotification('Quantity updated', 'success');
}

/**
 * Increase item quantity
 */
function increaseQuantity(itemId) {
    const item = cart.find(item => item.id === itemId);
    if (!item) return;
    
    if (item.quantity < 99) {
        updateItemQuantity(itemId, item.quantity + 1);
    }
}

/**
 * Decrease item quantity
 */
function decreaseQuantity(itemId) {
    const item = cart.find(item => item.id === itemId);
    if (!item) return;
    
    if (item.quantity > 1) {
        updateItemQuantity(itemId, item.quantity - 1);
    } else {
        if (confirm('Remove this item from cart?')) {
            removeCartItem(itemId);
        }
    }
}

/**
 * Remove item from cart
 */
function removeCartItem(itemId) {
    const itemIndex = cart.findIndex(item => item.id === itemId);
    if (itemIndex === -1) return;
    
    const removedItem = cart[itemIndex];
    cart.splice(itemIndex, 1);
    saveCart();
    
    // Animate removal
    const itemElement = document.querySelector(`[data-item-id="${itemId}"]`);
    if (itemElement) {
        itemElement.style.transition = 'all 0.3s ease';
        itemElement.style.opacity = '0';
        itemElement.style.transform = 'translateX(-100%)';
        
        setTimeout(() => {
            renderCartItems();
            calculateCartTotals();
            updateCartSummary();
            updateGlobalCartCount();
        }, 300);
    }
    
    showNotification(`${removedItem.name} removed from cart`, 'info');
}

/**
 * Move item to wishlist
 */
function moveToWishlist(itemId) {
    const item = cart.find(item => item.id === itemId);
    if (!item) return;
    
    // Add to wishlist
    if (window.BizzhussApp) {
        window.BizzhussApp.addToWishlist(itemId);
    } else {
        let wishlist = JSON.parse(localStorage.getItem('bizzhussWishlist')) || [];
        if (!wishlist.some(wishItem => wishItem.id === itemId)) {
            wishlist.push({
                ...item,
                addedAt: new Date().toISOString()
            });
            localStorage.setItem('bizzhussWishlist', JSON.stringify(wishlist));
        }
    }
    
    // Remove from cart
    removeCartItem(itemId);
    
    showNotification(`${item.name} moved to wishlist`, 'success');
}

/**
 * Clear entire cart
 */
function clearCart() {
    cart = [];
    saveCart();
    renderCartItems();
    calculateCartTotals();
    updateCartSummary();
    updateGlobalCartCount();
    
    showNotification('Cart cleared', 'info');
}

/**
 * Calculate cart totals
 */
function calculateCartTotals() {
    cartSubtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    
    // Calculate tax (8% for example)
    cartTax = cartSubtotal * 0.08;
    
    // Calculate shipping
    cartShipping = cartSubtotal > 50 ? 0 : 9.99; // Free shipping over $50
    
    // Calculate total
    cartTotal = cartSubtotal + cartTax + cartShipping;
}

/**
 * Update cart summary display
 */
function updateCartSummary() {
    if (cartSummarySubtotal) {
        cartSummarySubtotal.textContent = `$${cartSubtotal.toFixed(2)}`;
    }
    
    if (cartSummaryTax) {
        cartSummaryTax.textContent = `$${cartTax.toFixed(2)}`;
    }
    
    if (cartSummaryShipping) {
        cartSummaryShipping.textContent = cartShipping === 0 ? 'Free' : `$${cartShipping.toFixed(2)}`;
        
        // Show free shipping message
        const freeShippingMessage = document.getElementById('freeShippingMessage');
        if (freeShippingMessage) {
            if (cartShipping === 0 && cartSubtotal > 0) {
                freeShippingMessage.innerHTML = '<small class="text-success"><i class="fas fa-check-circle me-1"></i>You qualify for free shipping!</small>';
            } else if (cartSubtotal > 0) {
                const needed = (50 - cartSubtotal).toFixed(2);
                freeShippingMessage.innerHTML = `<small class="text-muted">Add $${needed} more for free shipping</small>`;
            } else {
                freeShippingMessage.innerHTML = '';
            }
        }
    }
    
    if (cartSummaryTotal) {
        cartSummaryTotal.textContent = `$${cartTotal.toFixed(2)}`;
    }
    
    // Update checkout button state
    if (checkoutBtn) {
        checkoutBtn.disabled = cart.length === 0;
        if (cart.length === 0) {
            checkoutBtn.innerHTML = '<i class="fas fa-lock me-2"></i>Cart is Empty';
        } else {
            checkoutBtn.innerHTML = `<i class="fas fa-lock me-2"></i>Proceed to Checkout ($${cartTotal.toFixed(2)})`;
        }
    }
}

/**
 * Apply coupon code
 */
function applyCoupon() {
    const couponCode = couponInput.value.trim().toLowerCase();
    
    if (!couponCode) {
        showNotification('Please enter a coupon code', 'warning');
        return;
    }
    
    // Simulate coupon validation
    const validCoupons = {
        'save10': { discount: 0.10, type: 'percentage', description: '10% off your order' },
        'welcome20': { discount: 0.20, type: 'percentage', description: '20% off for new customers' },
        'free5': { discount: 5.00, type: 'fixed', description: '$5 off your order' },
        'freeship': { discount: 0, type: 'shipping', description: 'Free shipping' }
    };
    
    const coupon = validCoupons[couponCode];
    
    if (!coupon) {
        showNotification('Invalid coupon code', 'error');
        return;
    }
    
    // Apply coupon discount
    let discount = 0;
    
    if (coupon.type === 'percentage') {
        discount = cartSubtotal * coupon.discount;
    } else if (coupon.type === 'fixed') {
        discount = coupon.discount;
    } else if (coupon.type === 'shipping') {
        cartShipping = 0;
        showNotification(`Coupon applied: ${coupon.description}`, 'success');
        updateCartSummary();
        return;
    }
    
    // Update totals with discount
    cartTotal = cartSubtotal + cartTax + cartShipping - discount;
    
    // Show discount in summary
    const discountRow = document.getElementById('discountRow');
    if (discountRow) {
        discountRow.style.display = 'flex';
        document.getElementById('discountAmount').textContent = `-$${discount.toFixed(2)}`;
    }
    
    updateCartSummary();
    showNotification(`Coupon applied: ${coupon.description}`, 'success');
    
    // Disable coupon input
    couponInput.disabled = true;
    applyCouponBtn.disabled = true;
    applyCouponBtn.innerHTML = '<i class="fas fa-check me-1"></i>Applied';
}

/**
 * Save cart to localStorage and sync with global app
 */
function saveCart() {
    localStorage.setItem('bizzhussCart', JSON.stringify(cart));
    
    // Sync with global app if available
    if (window.BizzhussApp && typeof window.BizzhussApp.updateCart === 'function') {
        window.BizzhussApp.updateCart(cart);
    }
}

/**
 * Update global cart count
 */
function updateGlobalCartCount() {
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    const cartCountElements = document.querySelectorAll('#cartCount, [data-cart-count]');
    
    cartCountElements.forEach(element => {
        element.textContent = totalItems;
        element.style.display = totalItems > 0 ? 'inline' : 'none';
    });
}

/**
 * Show notification
 */
function showNotification(message, type = 'info') {
    if (window.BizzhussApp && typeof window.BizzhussApp.showNotification === 'function') {
        window.BizzhussApp.showNotification(message, type);
    } else {
        // Fallback notification
        const notification = document.createElement('div');
        notification.className = `alert alert-${type === 'error' ? 'danger' : type} notification-toast position-fixed`;
        notification.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
        notification.innerHTML = `
            <div class="d-flex align-items-center">
                <i class="fas fa-${getNotificationIcon(type)} me-2"></i>
                <span>${message}</span>
                <button type="button" class="btn-close ms-auto" onclick="this.parentElement.parentElement.remove()"></button>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }
}

/**
 * Get notification icon
 */
function getNotificationIcon(type) {
    const icons = {
        success: 'check-circle',
        error: 'exclamation-circle',
        warning: 'exclamation-triangle',
        info: 'info-circle'
    };
    return icons[type] || 'info-circle';
}

/**
 * Initialize cart page animations
 */
function initializeCartAnimations() {
    // Initialize AOS if available
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 600,
            once: true
        });
    }
    
    // Add loading states
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        button.addEventListener('click', function() {
            if (!this.disabled) {
                this.classList.add('btn-loading');
                setTimeout(() => {
                    this.classList.remove('btn-loading');
                }, 1000);
            }
        });
    });
}

/**
 * Handle cart recommendations (suggested products)
 */
function loadCartRecommendations() {
    // This would typically load from an API based on cart items
    // For now, we'll just show placeholder functionality
    const recommendationsContainer = document.getElementById('cartRecommendations');
    if (recommendationsContainer && cart.length > 0) {
        // Show recommended products based on cart items
        // Implementation would depend on your product recommendation system
    }
}

// Initialize recommendations after cart loads
setTimeout(loadCartRecommendations, 500);