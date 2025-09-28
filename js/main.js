/**
 * Bizzhuss - Main JavaScript File
 * Handles all interactive functionality including product display, search, cart, and animations
 */

// Global Variables
let cart = JSON.parse(localStorage.getItem('bizzhussCart')) || [];
let wishlist = JSON.parse(localStorage.getItem('bizzhussWishlist')) || [];
let products = [];

// Sample Products Data
const sampleProducts = [
    {
        id: 1,
        name: "Premium Wireless Headphones",
        category: "electronics",
        price: 149.99,
        oldPrice: 199.99,
        rating: 4.8,
        reviews: 127,
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400",
        badge: "Best Seller",
        featured: true,
        isNew: false
    },
    {
        id: 2,
        name: "Stylish Summer Dress",
        category: "fashion",
        price: 79.99,
        oldPrice: 99.99,
        rating: 4.6,
        reviews: 89,
        image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400",
        badge: "Sale",
        featured: true,
        isNew: false
    },
    {
        id: 3,
        name: "Smart Fitness Watch",
        category: "electronics",
        price: 299.99,
        oldPrice: null,
        rating: 4.9,
        reviews: 203,
        image: "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=400",
        badge: "New",
        featured: false,
        isNew: true
    },
    {
        id: 4,
        name: "Luxury Skincare Set",
        category: "beauty",
        price: 189.99,
        oldPrice: 249.99,
        rating: 4.7,
        reviews: 156,
        image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400",
        badge: "Limited",
        featured: true,
        isNew: false
    },
    {
        id: 5,
        name: "Modern Coffee Table",
        category: "home",
        price: 449.99,
        oldPrice: null,
        rating: 4.5,
        reviews: 67,
        image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400",
        badge: null,
        featured: false,
        isNew: true
    },
    {
        id: 6,
        name: "Professional Running Shoes",
        category: "sports",
        price: 129.99,
        oldPrice: 159.99,
        rating: 4.8,
        reviews: 234,
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400",
        badge: "Popular",
        featured: true,
        isNew: false
    },
    {
        id: 7,
        name: "Bluetooth Speaker",
        category: "electronics",
        price: 89.99,
        oldPrice: null,
        rating: 4.4,
        reviews: 89,
        image: "https://images.unsplash.com/photo-1589492477829-5e65395b66cc?w=400",
        badge: null,
        featured: false,
        isNew: true
    },
    {
        id: 8,
        name: "Designer Handbag",
        category: "fashion",
        price: 249.99,
        oldPrice: 299.99,
        rating: 4.6,
        reviews: 112,
        image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400",
        badge: "Trending",
        featured: true,
        isNew: false
    }
];

// DOM Elements
const featuredProductsContainer = document.getElementById('featuredProductsContainer');
const latestProductsContainer = document.getElementById('latestProductsContainer');
const searchInput = document.getElementById('searchInput');
const cartCountElement = document.getElementById('cartCount');
const wishlistCountElement = document.getElementById('wishlistCount');
const notificationCountElement = document.getElementById('notificationCount');
const scrollToTopBtn = document.getElementById('scrollToTop');
const navbar = document.getElementById('mainNavbar');

// Initialize the website
document.addEventListener('DOMContentLoaded', function() {
    initializeProducts();
    loadFeaturedProducts();
    loadLatestProducts();
    updateCartCount();
    updateWishlistCount();
    updateNotificationCount();
    initializeScrollEffects();
    initializeAnimations();
    initializeEventListeners();
});

/**
 * Initialize products data
 */
function initializeProducts() {
    products = [...sampleProducts];
}

/**
 * Load featured products into the homepage
 */
function loadFeaturedProducts() {
    if (!featuredProductsContainer) return;
    
    const featuredProducts = products.filter(product => product.featured).slice(0, 4);
    featuredProductsContainer.innerHTML = '';
    
    featuredProducts.forEach((product, index) => {
        const productCard = createProductCard(product, index * 100);
        featuredProductsContainer.appendChild(productCard);
    });
}

/**
 * Load latest products into the homepage
 */
function loadLatestProducts() {
    if (!latestProductsContainer) return;
    
    const latestProducts = products.filter(product => product.isNew).slice(0, 4);
    latestProductsContainer.innerHTML = '';
    
    latestProducts.forEach((product, index) => {
        const productCard = createProductCard(product, index * 100);
        latestProductsContainer.appendChild(productCard);
    });
}

/**
 * Create a product card element
 * @param {Object} product - Product data
 * @param {Number} delay - Animation delay
 * @returns {HTMLElement} Product card element
 */
function createProductCard(product, delay = 0) {
    const col = document.createElement('div');
    col.className = 'col-lg-3 col-md-6 col-sm-6';
    col.setAttribute('data-aos', 'fade-up');
    col.setAttribute('data-aos-delay', delay);
    
    const stars = generateStarRating(product.rating);
    const badgeHtml = product.badge ? `<div class="product-badge">${product.badge}</div>` : '';
    const oldPriceHtml = product.oldPrice ? `<span class="old-price">$${product.oldPrice.toFixed(2)}</span>` : '';
    const isWishlisted = isInWishlist(product.id);
    const heartClass = isWishlisted ? 'fas fa-heart text-danger' : 'fas fa-heart';
    const heartAction = isWishlisted ? `removeFromWishlist(${product.id})` : `addToWishlist(${product.id})`;
    const heartTitle = isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist';
    
    col.innerHTML = `
        <div class="product-card" data-product-id="${product.id}">
            ${badgeHtml}
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}" class="img-fluid">
                <div class="product-overlay">
                    <button class="btn btn-white btn-sm quick-view-btn" onclick="quickView(${product.id})" title="Quick View">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-white btn-sm wishlist-btn" onclick="${heartAction}" title="${heartTitle}">
                        <i class="${heartClass}"></i>
                    </button>
                </div>
            </div>
            <div class="product-info">
                <div class="product-category">${product.category}</div>
                <h5 class="product-title">
                    <a href="product.html?id=${product.id}" class="text-decoration-none">${product.name}</a>
                </h5>
                <div class="product-rating">
                    <div class="stars">${stars}</div>
                    <span class="rating-count">(${product.reviews})</span>
                </div>
                <div class="product-price">
                    <span class="price">$${product.price.toFixed(2)}</span>
                    ${oldPriceHtml}
                </div>
                <div class="product-actions">
                    <button class="btn btn-orange w-100" onclick="addToCart(${product.id})">
                        <i class="fas fa-shopping-cart me-2"></i>Add to Cart
                    </button>
                </div>
            </div>
        </div>
    `;
    
    return col;
}

/**
 * Generate star rating HTML
 * @param {number} rating - Rating value
 * @returns {string} Star rating HTML
 */
function generateStarRating(rating) {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);
    
    let stars = '';
    
    // Full stars
    for (let i = 0; i < fullStars; i++) {
        stars += '<i class="fas fa-star"></i>';
    }
    
    // Half star
    if (halfStar) {
        stars += '<i class="fas fa-star-half-alt"></i>';
    }
    
    // Empty stars
    for (let i = 0; i < emptyStars; i++) {
        stars += '<i class="far fa-star"></i>';
    }
    
    return stars;
}

/**
 * Add product to cart
 * @param {number} productId - Product ID
 */
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
        showNotification('Product quantity updated in cart!', 'success');
    } else {
        cart.push({
            ...product,
            quantity: 1,
            addedAt: new Date().toISOString()
        });
        showNotification(`${product.name} added to cart!`, 'success');
    }
    
    saveCart();
    updateCartCount();
    updateCartDropdown();
}

/**
 * Remove product from cart
 * @param {number} productId - Product ID
 */
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartCount();
    updateCartDropdown();
    showNotification('Product removed from cart!', 'info');
}

/**
 * Update cart item quantity
 * @param {number} productId - Product ID
 * @param {number} quantity - New quantity
 */
function updateCartQuantity(productId, quantity) {
    const item = cart.find(item => item.id === productId);
    if (!item) return;
    
    if (quantity <= 0) {
        removeFromCart(productId);
        return;
    }
    
    item.quantity = quantity;
    saveCart();
    updateCartCount();
    updateCartDropdown();
}

/**
 * Get cart total
 * @returns {number} Cart total amount
 */
function getCartTotal() {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

/**
 * Get cart item count
 * @returns {number} Total number of items in cart
 */
function getCartItemCount() {
    return cart.reduce((total, item) => total + item.quantity, 0);
}

/**
 * Save cart to localStorage
 */
function saveCart() {
    localStorage.setItem('bizzhussCart', JSON.stringify(cart));
}

/**
 * Update cart count display
 */
function updateCartCount() {
    if (cartCountElement) {
        const count = getCartItemCount();
        cartCountElement.textContent = count;
        cartCountElement.style.display = count > 0 ? 'inline' : 'none';
    }
}

/**
 * Update cart dropdown
 */
function updateCartDropdown() {
    // This would update a cart dropdown if present
    const cartDropdown = document.querySelector('.cart-dropdown');
    if (!cartDropdown) return;
    
    // Implementation for cart dropdown update
}

/**
 * Add product to wishlist
 * @param {number} productId - Product ID
 */
function addToWishlist(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    if (!isInWishlist(productId)) {
        wishlist.push({
            ...product,
            addedAt: new Date().toISOString()
        });
        saveWishlist();
        updateWishlistCount();
        showNotification(`${product.name} added to wishlist!`, 'success');
        
        // Update heart icon
        updateWishlistIcon(productId, true);
    }
}

/**
 * Remove product from wishlist
 * @param {number} productId - Product ID
 */
function removeFromWishlist(productId) {
    const product = products.find(p => p.id === productId);
    wishlist = wishlist.filter(item => item.id !== productId);
    saveWishlist();
    updateWishlistCount();
    showNotification(`Product removed from wishlist!`, 'info');
    
    // Update heart icon
    updateWishlistIcon(productId, false);
}

/**
 * Check if product is in wishlist
 * @param {number} productId - Product ID
 * @returns {boolean} Is in wishlist
 */
function isInWishlist(productId) {
    return wishlist.some(item => item.id === productId);
}

/**
 * Update wishlist icon
 * @param {number} productId - Product ID
 * @param {boolean} isWishlisted - Is in wishlist
 */
function updateWishlistIcon(productId, isWishlisted) {
    const productCards = document.querySelectorAll(`[data-product-id="${productId}"]`);
    productCards.forEach(card => {
        const heartIcon = card.querySelector('.wishlist-btn i');
        if (heartIcon) {
            heartIcon.className = isWishlisted ? 'fas fa-heart text-danger' : 'fas fa-heart';
        }
        
        const wishlistBtn = card.querySelector('.wishlist-btn');
        if (wishlistBtn) {
            wishlistBtn.onclick = isWishlisted ? 
                () => removeFromWishlist(productId) : 
                () => addToWishlist(productId);
            wishlistBtn.title = isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist';
        }
    });
}

/**
 * Save wishlist to localStorage
 */
function saveWishlist() {
    localStorage.setItem('bizzhussWishlist', JSON.stringify(wishlist));
}

/**
 * Update wishlist count display
 */
function updateWishlistCount() {
    if (wishlistCountElement) {
        const count = wishlist.length;
        wishlistCountElement.textContent = count;
        wishlistCountElement.style.display = count > 0 ? 'inline' : 'none';
    }
}

/**
 * Update notification count
 */
function updateNotificationCount() {
    if (notificationCountElement) {
        // Get notifications from localStorage or API
        const notifications = JSON.parse(localStorage.getItem('bizzhussNotifications')) || [];
        const unreadCount = notifications.filter(n => !n.read).length;
        
        notificationCountElement.textContent = unreadCount;
        notificationCountElement.style.display = unreadCount > 0 ? 'inline' : 'none';
    }
}

/**
 * Quick view product
 * @param {number} productId - Product ID
 */
function quickView(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    // Create and show quick view modal
    createQuickViewModal(product);
}

/**
 * Create quick view modal
 * @param {Object} product - Product data
 */
function createQuickViewModal(product) {
    const modalId = 'quickViewModal';
    
    // Remove existing modal
    const existingModal = document.getElementById(modalId);
    if (existingModal) {
        existingModal.remove();
    }
    
    const stars = generateStarRating(product.rating);
    const oldPriceHtml = product.oldPrice ? `<span class="old-price ms-2">$${product.oldPrice.toFixed(2)}</span>` : '';
    const isWishlisted = isInWishlist(product.id);
    const heartClass = isWishlisted ? 'fas fa-heart text-danger' : 'fas fa-heart';
    
    const modalHTML = `
        <div class="modal fade" id="${modalId}" tabindex="-1">
            <div class="modal-dialog modal-lg modal-dialog-centered">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Quick View</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="row g-4">
                            <div class="col-md-6">
                                <img src="${product.image}" alt="${product.name}" class="img-fluid rounded">
                            </div>
                            <div class="col-md-6">
                                <div class="product-category text-muted text-uppercase small">${product.category}</div>
                                <h3 class="product-title mb-3">${product.name}</h3>
                                <div class="product-rating mb-3">
                                    <div class="stars text-warning">${stars}</div>
                                    <span class="ms-2">(${product.reviews} reviews)</span>
                                </div>
                                <div class="product-price mb-4">
                                    <span class="h4 text-orange">$${product.price.toFixed(2)}</span>
                                    ${oldPriceHtml}
                                </div>
                                <div class="product-description mb-4">
                                    <p class="text-muted">This is a premium quality product with excellent features and great customer satisfaction.</p>
                                </div>
                                <div class="product-actions d-flex gap-2">
                                    <button class="btn btn-orange flex-fill" onclick="addToCart(${product.id}); bootstrap.Modal.getInstance(document.getElementById('${modalId}')).hide();">
                                        <i class="fas fa-shopping-cart me-2"></i>Add to Cart
                                    </button>
                                    <button class="btn btn-outline-orange" onclick="${isWishlisted ? `removeFromWishlist(${product.id})` : `addToWishlist(${product.id})`}">
                                        <i class="${heartClass}"></i>
                                    </button>
                                    <a href="product.html?id=${product.id}" class="btn btn-outline-secondary">
                                        <i class="fas fa-external-link-alt"></i>
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    const modal = new bootstrap.Modal(document.getElementById(modalId));
    modal.show();
    
    // Remove modal from DOM when hidden
    document.getElementById(modalId).addEventListener('hidden.bs.modal', function() {
        this.remove();
    });
}

/**
 * Search products
 * @param {string} searchTerm - Search term
 */
function searchProducts(searchTerm) {
    if (!searchTerm.trim()) return;
    
    // Store search term for shop page
    localStorage.setItem('searchTerm', searchTerm);
    
    // Redirect to shop page
    window.location.href = 'shop.html';
}

/**
 * Show notification
 * @param {string} message - Notification message
 * @param {string} type - Notification type (success, error, info, warning)
 */
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `alert alert-${type === 'error' ? 'danger' : type} notification-toast`;
    notification.innerHTML = `
        <div class="d-flex align-items-center">
            <i class="fas fa-${getNotificationIcon(type)} me-2"></i>
            <span>${message}</span>
            <button type="button" class="btn-close ms-auto" onclick="this.parentElement.parentElement.remove()"></button>
        </div>
    `;
    
    // Add to notification container or body
    const container = document.querySelector('.notification-container') || document.body;
    container.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

/**
 * Get notification icon based on type
 * @param {string} type - Notification type
 * @returns {string} Icon class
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
 * Initialize scroll effects
 */
function initializeScrollEffects() {
    let lastScrollTop = 0;
    
    window.addEventListener('scroll', function() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        // Navbar scroll effect
        if (navbar) {
            if (scrollTop > 100) {
                navbar.classList.add('navbar-scrolled');
            } else {
                navbar.classList.remove('navbar-scrolled');
            }
        }
        
        // Scroll to top button
        if (scrollToTopBtn) {
            if (scrollTop > 500) {
                scrollToTopBtn.style.display = 'block';
            } else {
                scrollToTopBtn.style.display = 'none';
            }
        }
        
        lastScrollTop = scrollTop;
    });
    
    // Scroll to top functionality
    if (scrollToTopBtn) {
        scrollToTopBtn.addEventListener('click', function() {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
}

/**
 * Initialize animations
 */
function initializeAnimations() {
    // Initialize AOS (Animate On Scroll) if available
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 800,
            once: true,
            offset: 100
        });
    }
    
    // Add loading animations
    document.querySelectorAll('img').forEach(img => {
        img.addEventListener('load', function() {
            this.classList.add('loaded');
        });
    });
}

/**
 * Initialize event listeners
 */
function initializeEventListeners() {
    // Search functionality
    if (searchInput) {
        const searchForm = searchInput.closest('form');
        if (searchForm) {
            searchForm.addEventListener('submit', function(e) {
                e.preventDefault();
                const searchTerm = searchInput.value.trim();
                if (searchTerm) {
                    searchProducts(searchTerm);
                }
            });
        }
        
        // Search suggestions (optional)
        searchInput.addEventListener('input', debounce(function() {
            const searchTerm = this.value.trim();
            if (searchTerm.length > 2) {
                showSearchSuggestions(searchTerm);
            } else {
                hideSearchSuggestions();
            }
        }, 300));
    }
    
    // Newsletter subscription
    const newsletterForms = document.querySelectorAll('.newsletter-form');
    newsletterForms.forEach(form => {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = this.querySelector('input[type="email"]').value;
            subscribeNewsletter(email);
        });
    });
    
    // Mobile menu toggle
    const mobileMenuToggle = document.querySelector('.navbar-toggler');
    if (mobileMenuToggle) {
        mobileMenuToggle.addEventListener('click', function() {
            const navbarCollapse = document.querySelector('.navbar-collapse');
            if (navbarCollapse) {
                navbarCollapse.classList.toggle('show');
            }
        });
    }
    
    // Category navigation
    const categoryLinks = document.querySelectorAll('[href*="shop.html?category="]');
    categoryLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            // Optional: Add loading state
            this.classList.add('loading');
        });
    });
}

/**
 * Show search suggestions
 * @param {string} searchTerm - Search term
 */
function showSearchSuggestions(searchTerm) {
    const suggestions = products
        .filter(product => 
            product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.category.toLowerCase().includes(searchTerm.toLowerCase())
        )
        .slice(0, 5);
    
    // Create suggestions dropdown
    const suggestionsContainer = document.querySelector('.search-suggestions') || createSearchSuggestions();
    
    if (suggestions.length > 0) {
        suggestionsContainer.innerHTML = suggestions
            .map(product => `
                <div class="search-suggestion" onclick="goToProduct(${product.id})">
                    <img src="${product.image}" alt="${product.name}" class="suggestion-image">
                    <div class="suggestion-info">
                        <div class="suggestion-name">${product.name}</div>
                        <div class="suggestion-price">$${product.price.toFixed(2)}</div>
                    </div>
                </div>
            `)
            .join('');
        
        suggestionsContainer.style.display = 'block';
    } else {
        suggestionsContainer.innerHTML = '<div class="no-suggestions">No products found</div>';
        suggestionsContainer.style.display = 'block';
    }
}

/**
 * Hide search suggestions
 */
function hideSearchSuggestions() {
    const suggestionsContainer = document.querySelector('.search-suggestions');
    if (suggestionsContainer) {
        setTimeout(() => {
            suggestionsContainer.style.display = 'none';
        }, 200);
    }
}

/**
 * Create search suggestions container
 * @returns {HTMLElement} Suggestions container
 */
function createSearchSuggestions() {
    const container = document.createElement('div');
    container.className = 'search-suggestions';
    
    const searchContainer = searchInput.closest('.input-group') || searchInput.parentElement;
    searchContainer.style.position = 'relative';
    searchContainer.appendChild(container);
    
    return container;
}

/**
 * Go to product page
 * @param {number} productId - Product ID
 */
function goToProduct(productId) {
    window.location.href = `product.html?id=${productId}`;
}

/**
 * Subscribe to newsletter
 * @param {string} email - Email address
 */
function subscribeNewsletter(email) {
    if (!validateEmail(email)) {
        showNotification('Please enter a valid email address', 'error');
        return;
    }
    
    // Simulate API call
    showNotification('Subscribing...', 'info');
    
    setTimeout(() => {
        showNotification('Successfully subscribed to newsletter!', 'success');
        document.querySelectorAll('.newsletter-form input[type="email"]').forEach(input => {
            input.value = '';
        });
    }, 1000);
}

/**
 * Validate email format
 * @param {string} email - Email address
 * @returns {boolean} Is valid email
 */
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Debounce function
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func.apply(this, args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Format currency
 * @param {number} amount - Amount to format
 * @param {string} currency - Currency code
 * @returns {string} Formatted currency
 */
function formatCurrency(amount, currency = 'USD') {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency
    }).format(amount);
}

/**
 * Format date
 * @param {string|Date} date - Date to format
 * @returns {string} Formatted date
 */
function formatDate(date) {
    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    }).format(new Date(date));
}

// Export functions for global use
window.BizzhussApp = {
    // Product functions
    products: () => products,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    addToWishlist,
    removeFromWishlist,
    quickView,
    
    // Cart functions
    getCart: () => cart,
    getCartTotal,
    getCartItemCount,
    
    // Wishlist functions
    getWishlist: () => wishlist,
    
    // Utility functions
    showNotification,
    formatCurrency,
    formatDate,
    validateEmail,
    debounce
};

/**
 * Generate star rating HTML
 * @param {Number} rating - Rating value
 * @returns {String} Star rating HTML
 */
function generateStarRating(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    let stars = '';
    
    for (let i = 0; i < fullStars; i++) {
        stars += '<i class="fas fa-star"></i>';
    }
    
    if (hasHalfStar) {
        stars += '<i class="fas fa-star-half-alt"></i>';
    }
    
    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
        stars += '<i class="far fa-star"></i>';
    }
    
    return stars;
}

/**
 * Add product to cart
 * @param {Number} productId - Product ID
 */
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }
    
    localStorage.setItem('bizzhussCart', JSON.stringify(cart));
    updateCartCount();
    showNotification(`${product.name} added to cart!`, 'success');
    
    // Add visual feedback
    const button = event.target.closest('button');
    button.innerHTML = '<i class="fas fa-check me-1"></i>Added!';
    button.classList.add('btn-success');
    button.classList.remove('btn-orange');
    
    setTimeout(() => {
        button.innerHTML = '<i class="fas fa-cart-plus me-1"></i>Add to Cart';
        button.classList.remove('btn-success');
        button.classList.add('btn-orange');
    }, 1500);
}

/**
 * View product details
 * @param {Number} productId - Product ID
 */
function viewProduct(productId) {
    // Store product ID in localStorage for product details page
    localStorage.setItem('currentProductId', productId);
    window.location.href = 'product-details.html';
}

/**
 * Update cart count in navbar
 */
function updateCartCount() {
    if (!cartCountElement) return;
    
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    cartCountElement.textContent = totalItems;
    
    // Show/hide badge
    if (totalItems > 0) {
        cartCountElement.style.display = 'flex';
        cartCountElement.style.transform = 'scale(1.2)';
        setTimeout(() => {
            cartCountElement.style.transform = 'scale(1)';
        }, 200);
    } else {
        cartCountElement.style.display = 'none';
    }
}

/**
 * Update wishlist count in navbar
 */
function updateWishlistCount() {
    if (!wishlistCountElement) return;
    
    const totalItems = wishlist.length;
    wishlistCountElement.textContent = totalItems;
    
    // Show/hide badge
    if (totalItems > 0) {
        wishlistCountElement.style.display = 'flex';
    } else {
        wishlistCountElement.style.display = 'none';
    }
}

/**
 * Update notification count in navbar
 */
function updateNotificationCount() {
    if (!notificationCountElement) return;
    
    // Simulate notifications count (in real app, get from API)
    const notificationCount = 3;
    notificationCountElement.textContent = notificationCount;
    
    // Show/hide badge
    if (notificationCount > 0) {
        notificationCountElement.style.display = 'flex';
    } else {
        notificationCountElement.style.display = 'none';
    }
}

/**
 * Add product to wishlist
 * @param {Number} productId - Product ID
 */
function addToWishlist(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const existingItem = wishlist.find(item => item.id === productId);
    
    if (!existingItem) {
        wishlist.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            rating: product.rating
        });
        
        localStorage.setItem('bizzhussWishlist', JSON.stringify(wishlist));
        updateWishlistCount();
        showNotification(`${product.name} added to wishlist!`, 'success');
        
        // Update heart icon if it exists
        const heartIcons = document.querySelectorAll(`[onclick*="addToWishlist(${productId})"]`);
        heartIcons.forEach(icon => {
            icon.innerHTML = '<i class="fas fa-heart text-danger"></i>';
            icon.setAttribute('onclick', `removeFromWishlist(${productId})`);
            icon.setAttribute('title', 'Remove from Wishlist');
        });
    } else {
        showNotification(`${product.name} is already in your wishlist!`, 'warning');
    }
}

/**
 * Remove product from wishlist
 * @param {Number} productId - Product ID
 */
function removeFromWishlist(productId) {
    const product = products.find(p => p.id === productId);
    wishlist = wishlist.filter(item => item.id !== productId);
    
    localStorage.setItem('bizzhussWishlist', JSON.stringify(wishlist));
    updateWishlistCount();
    
    if (product) {
        showNotification(`${product.name} removed from wishlist`, 'info');
    }
    
    // Update heart icon if it exists
    const heartIcons = document.querySelectorAll(`[onclick*="removeFromWishlist(${productId})"]`);
    heartIcons.forEach(icon => {
        icon.innerHTML = '<i class="fas fa-heart"></i>';
        icon.setAttribute('onclick', `addToWishlist(${productId})`);
        icon.setAttribute('title', 'Add to Wishlist');
    });
}

/**
 * Check if product is in wishlist
 * @param {Number} productId - Product ID
 * @returns {Boolean}
 */
function isInWishlist(productId) {
    return wishlist.some(item => item.id === productId);
}

/**
 * Show notification
 * @param {String} message - Notification message
 * @param {String} type - Notification type (success, error, warning)
 */
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    const notification = document.createElement('div');
    notification.className = `notification alert alert-${type === 'error' ? 'danger' : type} alert-dismissible fade show position-fixed`;
    notification.style.cssText = 'top: 100px; right: 20px; z-index: 1050; min-width: 300px;';
    
    notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(notification);
    
    // Auto-remove after 3 seconds
    setTimeout(() => {
        if (notification) {
            notification.remove();
        }
    }, 3000);
}

/**
 * Initialize scroll effects
 */
function initializeScrollEffects() {
    // Navbar scroll effect
    window.addEventListener('scroll', () => {
        if (navbar) {
            if (window.scrollY > 100) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        }
        
        // Scroll to top button
        if (scrollToTopBtn) {
            if (window.scrollY > 300) {
                scrollToTopBtn.style.display = 'block';
            } else {
                scrollToTopBtn.style.display = 'none';
            }
        }
    });
    
    // Scroll to top functionality
    if (scrollToTopBtn) {
        scrollToTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
}

/**
 * Initialize AOS animations
 */
function initializeAnimations() {
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 800,
            easing: 'ease-in-out',
            once: true,
            offset: 100
        });
    }
}

/**
 * Initialize event listeners
 */
function initializeEventListeners() {
    // Search functionality
    if (searchInput) {
        const searchForm = searchInput.closest('form');
        searchForm.addEventListener('submit', handleSearch);
        
        // Real-time search suggestions (optional)
        searchInput.addEventListener('input', debounce(handleSearchInput, 300));
    }
    
    // Newsletter form
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', handleNewsletterSubmit);
    }
    
    // Category card clicks
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
        card.addEventListener('click', function(e) {
            e.preventDefault();
            const href = this.getAttribute('href');
            if (href) {
                window.location.href = href;
            }
        });
    });
}

/**
 * Handle search form submission
 * @param {Event} e - Form submit event
 */
function handleSearch(e) {
    e.preventDefault();
    const searchTerm = searchInput.value.trim();
    
    if (searchTerm) {
        // Store search term and redirect to shop page
        localStorage.setItem('searchTerm', searchTerm);
        window.location.href = 'shop.html';
    }
}

/**
 * Handle search input for suggestions
 * @param {Event} e - Input event
 */
function handleSearchInput(e) {
    const searchTerm = e.target.value.trim().toLowerCase();
    
    if (searchTerm.length < 2) return;
    
    // Filter products based on search term
    const suggestions = products.filter(product => 
        product.name.toLowerCase().includes(searchTerm) ||
        product.category.toLowerCase().includes(searchTerm)
    ).slice(0, 5);
    
    // Show suggestions dropdown (implement as needed)
    showSearchSuggestions(suggestions);
}

/**
 * Show search suggestions
 * @param {Array} suggestions - Array of product suggestions
 */
function showSearchSuggestions(suggestions) {
    // Remove existing suggestions
    const existingSuggestions = document.querySelector('.search-suggestions');
    if (existingSuggestions) {
        existingSuggestions.remove();
    }
    
    if (suggestions.length === 0) return;
    
    const suggestionsContainer = document.createElement('div');
    suggestionsContainer.className = 'search-suggestions position-absolute w-100 bg-white border rounded shadow-lg mt-1';
    suggestionsContainer.style.zIndex = '1000';
    
    suggestions.forEach(product => {
        const suggestionItem = document.createElement('div');
        suggestionItem.className = 'p-2 border-bottom cursor-pointer';
        suggestionItem.style.cursor = 'pointer';
        suggestionItem.innerHTML = `
            <div class="d-flex align-items-center">
                <img src="${product.image}" alt="${product.name}" class="me-2" style="width: 30px; height: 30px; object-fit: cover; border-radius: 4px;">
                <div>
                    <div class="fw-bold small">${product.name}</div>
                    <div class="text-muted small">$${product.price.toFixed(2)}</div>
                </div>
            </div>
        `;
        
        suggestionItem.addEventListener('click', () => {
            searchInput.value = product.name;
            suggestionsContainer.remove();
            viewProduct(product.id);
        });
        
        suggestionsContainer.appendChild(suggestionItem);
    });
    
    const searchInputGroup = searchInput.closest('.input-group');
    searchInputGroup.style.position = 'relative';
    searchInputGroup.appendChild(suggestionsContainer);
    
    // Remove suggestions when clicking outside
    document.addEventListener('click', function(e) {
        if (!searchInputGroup.contains(e.target)) {
            suggestionsContainer.remove();
        }
    }, { once: true });
}

/**
 * Handle newsletter subscription
 * @param {Event} e - Form submit event
 */
function handleNewsletterSubmit(e) {
    e.preventDefault();
    const emailInput = e.target.querySelector('input[type="email"]');
    const email = emailInput.value.trim();
    
    if (email) {
        // Simulate API call
        const button = e.target.querySelector('button');
        const originalText = button.textContent;
        
        button.textContent = 'Subscribing...';
        button.disabled = true;
        
        setTimeout(() => {
            showNotification('Successfully subscribed to our newsletter!', 'success');
            emailInput.value = '';
            button.textContent = originalText;
            button.disabled = false;
        }, 1000);
    }
}

/**
 * Debounce function to limit function calls
 * @param {Function} func - Function to debounce
 * @param {Number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Filter products by category
 * @param {String} category - Category to filter by
 * @returns {Array} Filtered products
 */
function filterProductsByCategory(category) {
    return products.filter(product => product.category === category);
}

/**
 * Sort products
 * @param {Array} products - Products to sort
 * @param {String} sortBy - Sort criteria
 * @returns {Array} Sorted products
 */
function sortProducts(products, sortBy) {
    const productsCopy = [...products];
    
    switch (sortBy) {
        case 'price-low':
            return productsCopy.sort((a, b) => a.price - b.price);
        case 'price-high':
            return productsCopy.sort((a, b) => b.price - a.price);
        case 'rating':
            return productsCopy.sort((a, b) => b.rating - a.rating);
        case 'name':
            return productsCopy.sort((a, b) => a.name.localeCompare(b.name));
        case 'newest':
            return productsCopy.filter(p => p.isNew);
        default:
            return productsCopy;
    }
}

/**
 * Get cart items
 * @returns {Array} Cart items
 */
function getCartItems() {
    return cart;
}

/**
 * Remove item from cart
 * @param {Number} productId - Product ID to remove
 */
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    localStorage.setItem('bizzhussCart', JSON.stringify(cart));
    updateCartCount();
    showNotification('Item removed from cart', 'info');
}

/**
 * Update cart item quantity
 * @param {Number} productId - Product ID
 * @param {Number} quantity - New quantity
 */
function updateCartQuantity(productId, quantity) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        if (quantity <= 0) {
            removeFromCart(productId);
        } else {
            item.quantity = quantity;
            localStorage.setItem('bizzhussCart', JSON.stringify(cart));
            updateCartCount();
        }
    }
}

/**
 * Get cart total
 * @returns {Number} Cart total amount
 */
function getCartTotal() {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

/**
 * Clear cart
 */
function clearCart() {
    cart = [];
    localStorage.removeItem('bizzhussCart');
    updateCartCount();
    showNotification('Cart cleared', 'info');
}

