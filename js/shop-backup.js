/**
 * Shop Page JavaScript
 * Handles product filtering, sorting, searching, and display functionality
 */

// Shop-specific variables
let filteredProducts = [];
let currentFilters = {
    categories: [],
    priceRange: 500,
    rating: 0,
    searchTerm: ''
};
let currentSort = 'default';
let currentView = 'grid';

// DOM Elements
const productsGrid = document.getElementById('productsGrid');
const sortSelect = document.getElementById('sortSelect');
const priceRange = document.getElementById('priceRange');
const priceValue = document.getElementById('priceValue');
const resultsCount = document.getElementById('resultsCount');
const totalResults = document.getElementById('totalResults');
const clearFiltersBtn = document.getElementById('clearFilters');
const gridViewBtn = document.getElementById('gridView');
const listViewBtn = document.getElementById('listView');

// Category checkboxes
const categoryCheckboxes = {
    all: document.getElementById('categoryAll'),
    electronics: document.getElementById('categoryElectronics'),
    fashion: document.getElementById('categoryFashion'),
    beauty: document.getElementById('categoryBeauty'),
    home: document.getElementById('categoryHome'),
    sports: document.getElementById('categorySports')
};

// Rating radio buttons
const ratingRadios = document.querySelectorAll('input[name="rating"]');

// Initialize shop page
document.addEventListener('DOMContentLoaded', function() {
    initializeShop();
    setupEventListeners();
    loadProducts();
});

/**
 * Initialize shop page
 */
function initializeShop() {
    // Check for URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const category = urlParams.get('category');
    const filter = urlParams.get('filter');
    const searchTerm = localStorage.getItem('searchTerm');
    
    // Apply URL filters
    if (category) {
        currentFilters.categories = [category];
        updateCategoryCheckboxes();
    }
    
    if (filter === 'new') {
        currentSort = 'newest';
        sortSelect.value = 'newest';
    }
    
    if (searchTerm) {
        currentFilters.searchTerm = searchTerm;
        localStorage.removeItem('searchTerm'); // Clear after use
    }
    
    // Initialize price range
    priceRange.addEventListener('input', function() {
        priceValue.textContent = `$${this.value}`;
        currentFilters.priceRange = parseFloat(this.value);
        debounceFilter();
    });
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
    // Sort dropdown
    sortSelect.addEventListener('change', function() {
        currentSort = this.value;
        loadProducts();
    });
    
    // Category checkboxes
    Object.keys(categoryCheckboxes).forEach(key => {
        const checkbox = categoryCheckboxes[key];
        if (checkbox) {
            checkbox.addEventListener('change', function() {
                handleCategoryFilter(key, this.checked);
            });
        }
    });
    
    // Rating radio buttons
    ratingRadios.forEach(radio => {
        radio.addEventListener('change', function() {
            currentFilters.rating = parseFloat(this.value);
            loadProducts();
        });
    });
    
    // Clear filters button
    clearFiltersBtn.addEventListener('click', clearAllFilters);
    
    // View toggle buttons
    gridViewBtn.addEventListener('click', () => switchView('grid'));
    listViewBtn.addEventListener('click', () => switchView('list'));
}

/**
 * Handle category filter changes
 */
function handleCategoryFilter(category, checked) {
    if (category === 'all') {
        if (checked) {
            // If "All" is checked, uncheck others and clear category filters
            Object.keys(categoryCheckboxes).forEach(key => {
                if (key !== 'all' && categoryCheckboxes[key]) {
                    categoryCheckboxes[key].checked = false;
                }
            });
            currentFilters.categories = [];
        }
    } else {
        // Uncheck "All" when specific category is selected
        if (checked && categoryCheckboxes.all) {
            categoryCheckboxes.all.checked = false;
        }
        
        // Update categories array
        if (checked) {
            if (!currentFilters.categories.includes(category)) {
                currentFilters.categories.push(category);
            }
        } else {
            currentFilters.categories = currentFilters.categories.filter(cat => cat !== category);
            
            // If no categories selected, check "All"
            if (currentFilters.categories.length === 0 && categoryCheckboxes.all) {
                categoryCheckboxes.all.checked = true;
            }
        }
    }
    
    loadProducts();
}

/**
 * Update category checkboxes based on current filters
 */
function updateCategoryCheckboxes() {
    Object.keys(categoryCheckboxes).forEach(key => {
        const checkbox = categoryCheckboxes[key];
        if (checkbox) {
            if (key === 'all') {
                checkbox.checked = currentFilters.categories.length === 0;
            } else {
                checkbox.checked = currentFilters.categories.includes(key);
            }
        }
    });
}

/**
 * Load and display products
 */
function loadProducts() {
    // Get products from main.js
    const allProducts = window.BizzhussApp ? window.BizzhussApp.products() : [];
    
    if (allProducts.length === 0) {
        productsGrid.innerHTML = '<div class="col-12 text-center py-5"><p class="text-muted">No products available.</p></div>';
        return;
    }
    
    // Apply filters
    filteredProducts = filterProducts(allProducts);
    
    // Apply sorting
    filteredProducts = sortProducts(filteredProducts);
    
    // Update results count
    updateResultsCount();
    
    // Display products
    displayProducts();
}

/**
 * Filter products based on current filters
 */
function filterProducts(products) {
    return products.filter(product => {
        // Category filter
        if (currentFilters.categories.length > 0 && 
            !currentFilters.categories.includes(product.category)) {
            return false;
        }
        
        // Price filter
        if (product.price > currentFilters.priceRange) {
            return false;
        }
        
        // Rating filter
        if (currentFilters.rating > 0 && product.rating < currentFilters.rating) {
            return false;
        }
        
        // Search term filter
        if (currentFilters.searchTerm) {
            const searchTerm = currentFilters.searchTerm.toLowerCase();
            const productName = product.name.toLowerCase();
            const productCategory = product.category.toLowerCase();
            
            if (!productName.includes(searchTerm) && !productCategory.includes(searchTerm)) {
                return false;
            }
        }
        
        return true;
    });
}

/**
 * Sort products based on current sort option
 */
function sortProducts(products) {
    const sortedProducts = [...products];
    
    switch (currentSort) {
        case 'name':
            return sortedProducts.sort((a, b) => a.name.localeCompare(b.name));
            
        case 'price-low':
            return sortedProducts.sort((a, b) => a.price - b.price);
            
        case 'price-high':
            return sortedProducts.sort((a, b) => b.price - a.price);
            
        case 'rating':
            return sortedProducts.sort((a, b) => b.rating - a.rating);
            
        case 'newest':
            return sortedProducts.sort((a, b) => {
                // Sort by isNew first, then by id (assuming higher id = newer)
                if (a.isNew && !b.isNew) return -1;
                if (!a.isNew && b.isNew) return 1;
                return b.id - a.id;
            });
            
        case 'popular':
            return sortedProducts.sort((a, b) => b.reviews - a.reviews);
            
        default:
            return sortedProducts;
    }
}

/**
 * Display products in grid or list view
 */
function displayProducts() {
    if (!productsGrid) return;
    
    if (filteredProducts.length === 0) {
        productsGrid.innerHTML = `
            <div class="col-12 text-center py-5">
                <div class="no-products">
                    <i class="fas fa-search fa-3x text-muted mb-3"></i>
                    <h4>No products found</h4>
                    <p class="text-muted">Try adjusting your filters or search terms</p>
                    <button class="btn btn-orange" onclick="clearAllFilters()">Clear All Filters</button>
                </div>
            </div>
        `;
        return;
    }
    
    productsGrid.innerHTML = '';
    
    filteredProducts.forEach((product, index) => {
        const productElement = currentView === 'grid' ? 
            createGridProductCard(product, index * 100) : 
            createListProductCard(product, index * 100);
        
        productsGrid.appendChild(productElement);
    });
    
    // Initialize any animations
    if (typeof AOS !== 'undefined') {
        AOS.refresh();
    }
}

/**
 * Create grid view product card
 */
function createGridProductCard(product, delay = 0) {
    const col = document.createElement('div');
    col.className = 'col-lg-4 col-md-6 col-sm-6 mb-4';
    col.setAttribute('data-aos', 'fade-up');
    col.setAttribute('data-aos-delay', delay);
    
    const stars = generateStarRating(product.rating);
    const badgeHtml = product.badge ? `<div class="product-badge">${product.badge}</div>` : '';
    const oldPriceHtml = product.oldPrice ? `<span class="old-price">$${product.oldPrice.toFixed(2)}</span>` : '';
    const isWishlisted = window.BizzhussApp ? window.BizzhussApp.getWishlist().some(item => item.id === product.id) : false;
    const heartClass = isWishlisted ? 'fas fa-heart text-danger' : 'fas fa-heart';
    
    col.innerHTML = `
        <div class="product-card" data-product-id="${product.id}">
            ${badgeHtml}
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}" class="img-fluid" loading="lazy">
                <div class="product-overlay">
                    <button class="btn btn-white btn-sm" onclick="quickViewProduct(${product.id})" title="Quick View">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-white btn-sm" onclick="toggleWishlist(${product.id})" title="${isWishlisted ? 'Remove from' : 'Add to'} Wishlist">
                        <i class="${heartClass}"></i>
                    </button>
                </div>
            </div>
            <div class="product-info">
                <div class="product-category text-uppercase small text-muted">${product.category}</div>
                <h5 class="product-title">
                    <a href="product.html?id=${product.id}" class="text-decoration-none">${product.name}</a>
                </h5>
                <div class="product-rating mb-2">
                    <div class="stars text-warning">${stars}</div>
                    <span class="rating-count text-muted small">(${product.reviews} reviews)</span>
                </div>
                <div class="product-price mb-3">
                    <span class="price h6 text-orange mb-0">$${product.price.toFixed(2)}</span>
                    ${oldPriceHtml}
                </div>
                <button class="btn btn-orange w-100" onclick="addToCartFromShop(${product.id})">
                    <i class="fas fa-shopping-cart me-2"></i>Add to Cart
                </button>
            </div>
        </div>
    `;
    
    return col;
}

/**
 * Create list view product card
 */
function createListProductCard(product, delay = 0) {
    const col = document.createElement('div');
    col.className = 'col-12 mb-4';
    col.setAttribute('data-aos', 'fade-up');
    col.setAttribute('data-aos-delay', delay);
    
    const stars = generateStarRating(product.rating);
    const badgeHtml = product.badge ? `<div class="product-badge">${product.badge}</div>` : '';
    const oldPriceHtml = product.oldPrice ? `<span class="old-price ms-2">$${product.oldPrice.toFixed(2)}</span>` : '';
    const isWishlisted = window.BizzhussApp ? window.BizzhussApp.getWishlist().some(item => item.id === product.id) : false;
    const heartClass = isWishlisted ? 'fas fa-heart text-danger' : 'fas fa-heart';
    
    col.innerHTML = `
        <div class="product-card product-card-list" data-product-id="${product.id}">
            <div class="row g-0 align-items-center">
                <div class="col-md-3">
                    <div class="product-image position-relative">
                        ${badgeHtml}
                        <img src="${product.image}" alt="${product.name}" class="img-fluid" loading="lazy">
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="product-info p-4">
                        <div class="product-category text-uppercase small text-muted">${product.category}</div>
                        <h5 class="product-title mb-2">
                            <a href="product.html?id=${product.id}" class="text-decoration-none">${product.name}</a>
                        </h5>
                        <div class="product-rating mb-2">
                            <div class="stars text-warning d-inline">${stars}</div>
                            <span class="rating-count text-muted small ms-2">(${product.reviews} reviews)</span>
                        </div>
                        <p class="product-description text-muted mb-0">Premium quality product with excellent features and great customer satisfaction rating.</p>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="product-actions p-4 text-center">
                        <div class="product-price mb-3">
                            <div class="price h5 text-orange mb-0">$${product.price.toFixed(2)}</div>
                            ${oldPriceHtml}
                        </div>
                        <div class="d-flex gap-2 justify-content-center">
                            <button class="btn btn-orange" onclick="addToCartFromShop(${product.id})">
                                <i class="fas fa-shopping-cart me-1"></i>Add to Cart
                            </button>
                            <button class="btn btn-outline-orange" onclick="toggleWishlist(${product.id})" title="${isWishlisted ? 'Remove from' : 'Add to'} Wishlist">
                                <i class="${heartClass}"></i>
                            </button>
                        </div>
                        <button class="btn btn-link btn-sm mt-2" onclick="quickViewProduct(${product.id})">
                            <i class="fas fa-eye me-1"></i>Quick View
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    return col;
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
 * Update results count
 */
function updateResultsCount() {
    if (resultsCount) {
        resultsCount.textContent = filteredProducts.length;
    }
    
    if (totalResults) {
        const allProducts = window.BizzhussApp ? window.BizzhussApp.products() : [];
        totalResults.textContent = allProducts.length;
    }
}

/**
 * Clear all filters
 */
function clearAllFilters() {
    // Reset filter values
    currentFilters = {
        categories: [],
        priceRange: 500,
        rating: 0,
        searchTerm: ''
    };
    
    // Reset UI elements
    if (priceRange) {
        priceRange.value = 500;
        priceValue.textContent = '$500';
    }
    
    // Reset category checkboxes
    Object.keys(categoryCheckboxes).forEach(key => {
        if (categoryCheckboxes[key]) {
            categoryCheckboxes[key].checked = key === 'all';
        }
    });
    
    // Reset rating radio buttons
    ratingRadios.forEach(radio => {
        radio.checked = radio.value === '0';
    });
    
    // Reset sort
    currentSort = 'default';
    if (sortSelect) {
        sortSelect.value = 'default';
    }
    
    // Clear search
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.value = '';
    }
    
    // Reload products
    loadProducts();
    
    // Show notification
    if (window.BizzhussApp) {
        window.BizzhussApp.showNotification('All filters cleared', 'info');
    }
}

/**
 * Switch between grid and list view
 */
function switchView(view) {
    currentView = view;
    
    // Update button states
    if (gridViewBtn && listViewBtn) {
        gridViewBtn.classList.toggle('active', view === 'grid');
        listViewBtn.classList.toggle('active', view === 'list');
    }
    
    // Update container class
    if (productsGrid) {
        productsGrid.className = view === 'grid' ? 'row g-4' : 'row';
    }
    
    // Save preference
    localStorage.setItem('bizzhussShopView', view);
    
    // Redisplay products
    displayProducts();
}

/**
 * Add product to cart from shop page
 */
function addToCartFromShop(productId) {
    if (window.BizzhussApp) {
        window.BizzhussApp.addToCart(productId);
    } else {
        console.warn('BizzhussApp not available');
    }
}

/**
 * Toggle product wishlist status
 */
function toggleWishlist(productId) {
    if (!window.BizzhussApp) {
        console.warn('BizzhussApp not available');
        return;
    }
    
    const wishlist = window.BizzhussApp.getWishlist();
    const isWishlisted = wishlist.some(item => item.id === productId);
    
    if (isWishlisted) {
        window.BizzhussApp.removeFromWishlist(productId);
    } else {
        window.BizzhussApp.addToWishlist(productId);
    }
    
    // Update the icon in the current view
    updateWishlistIconInShop(productId, !isWishlisted);
}

/**
 * Update wishlist icon in shop page
 */
function updateWishlistIconInShop(productId, isWishlisted) {
    const productCards = document.querySelectorAll(`[data-product-id="${productId}"]`);
    productCards.forEach(card => {
        const heartIcon = card.querySelector('.product-overlay button:last-child i, .product-actions button:last-child i');
        if (heartIcon) {
            heartIcon.className = isWishlisted ? 'fas fa-heart text-danger' : 'fas fa-heart';
        }
        
        const wishlistBtn = card.querySelector('.product-overlay button:last-child, .product-actions button:last-child');
        if (wishlistBtn && wishlistBtn.onclick) {
            wishlistBtn.title = isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist';
        }
    });
}

/**
 * Quick view product from shop
 */
function quickViewProduct(productId) {
    if (window.BizzhussApp) {
        window.BizzhussApp.quickView(productId);
    } else {
        // Fallback to product page
        window.location.href = `product.html?id=${productId}`;
    }
}

/**
 * Debounced filter function
 */
const debounceFilter = window.BizzhussApp ? 
    window.BizzhussApp.debounce(loadProducts, 300) : 
    loadProducts;

/**
 * Initialize shop page load more functionality
 */
function initializePagination() {
    // This would be expanded for pagination functionality
    // For now, we'll just show all filtered products
}

/**
 * Handle URL parameters and update filters
 */
function handleURLParameters() {
    const urlParams = new URLSearchParams(window.location.search);
    
    // Handle category parameter
    const category = urlParams.get('category');
    if (category && categoryCheckboxes[category]) {
        currentFilters.categories = [category];
        categoryCheckboxes[category].checked = true;
        if (categoryCheckboxes.all) {
            categoryCheckboxes.all.checked = false;
        }
    }
    
    // Handle search parameter
    const search = urlParams.get('search') || localStorage.getItem('searchTerm');
    if (search) {
        currentFilters.searchTerm = search;
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.value = search;
        }
        localStorage.removeItem('searchTerm'); // Clean up
    }
    
    // Handle filter parameter for new products
    const filter = urlParams.get('filter');
    if (filter === 'new') {
        currentSort = 'newest';
        if (sortSelect) {
            sortSelect.value = 'newest';
        }
    }
}

/**
 * Initialize shop page with saved preferences
 */
function initializeShopPreferences() {
    // Load saved view preference
    const savedView = localStorage.getItem('bizzhussShopView') || 'grid';
    switchView(savedView);
    
    // Load saved filters if any
    const savedFilters = localStorage.getItem('bizzhussShopFilters');
    if (savedFilters) {
        try {
            const filters = JSON.parse(savedFilters);
            // Apply saved filters if they exist
            // This would be expanded based on requirements
        } catch (e) {
            console.warn('Could not parse saved filters');
        }
    }
}

// Update the initialization
document.addEventListener('DOMContentLoaded', function() {
    initializeShop();
    handleURLParameters();
    initializeShopPreferences();
    setupEventListeners();
    initializePagination();
    
    // Load products after a short delay to ensure all dependencies are loaded
    setTimeout(() => {
        loadProducts();
    }, 100);
});
                <button class="btn btn-orange btn-sm w-100" onclick="addToCart(${product.id})">
                    <i class="fas fa-cart-plus me-1"></i>Add to Cart
                </button>
            </div>
        </div>
    `;
}

/**
 * Create list view card HTML
 */
function createListCard(product) {
    const stars = generateStarRating(product.rating);
    const badgeHtml = product.badge ? `<span class="badge bg-orange me-2">${product.badge}</span>` : '';
    const oldPriceHtml = product.oldPrice ? `<span class="old-price ms-2">$${product.oldPrice.toFixed(2)}</span>` : '';
    
    return `
        <div class="product-card product-card-list">
            <div class="row g-0 align-items-center">
                <div class="col-md-3">
                    <div class="product-image-list" style="background-image: url('${product.image}')">
                        ${badgeHtml}
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="product-info-list p-3">
                        <h6 class="product-title mb-2">${product.name}</h6>
                        <div class="rating mb-2">
                            <div class="stars">${stars}</div>
                            <span class="rating-text">(${product.reviews} reviews)</span>
                        </div>
                        <p class="text-muted small mb-0">Category: ${product.category.charAt(0).toUpperCase() + product.category.slice(1)}</p>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="product-actions-list p-3 text-center">
                        <div class="product-price mb-3">
                            <span class="h5 text-orange">$${product.price.toFixed(2)}</span>
                            ${oldPriceHtml}
                        </div>
                        <div class="d-grid gap-2">
                            <button class="btn btn-orange btn-sm" onclick="addToCart(${product.id})">
                                <i class="fas fa-cart-plus me-1"></i>Add to Cart
                            </button>
                            <button class="btn btn-outline-secondary btn-sm" onclick="viewProduct(${product.id})">
                                <i class="fas fa-eye me-1"></i>View Details
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

/**
 * Generate star rating HTML (reuse from main.js)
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
 * Update results count display
 */
function updateResultsCount() {
    const count = filteredProducts.length;
    resultsCount.textContent = `Showing ${count} result${count !== 1 ? 's' : ''}`;
    totalResults.textContent = count;
}

/**
 * Clear all filters
 */
function clearAllFilters() {
    // Reset filters
    currentFilters = {
        categories: [],
        priceRange: 500,
        rating: 0,
        searchTerm: ''
    };
    
    // Reset UI elements
    Object.keys(categoryCheckboxes).forEach(key => {
        const checkbox = categoryCheckboxes[key];
        if (checkbox) {
            checkbox.checked = key === 'all';
        }
    });
    
    priceRange.value = 500;
    priceValue.textContent = '$500';
    
    ratingRadios.forEach(radio => {
        radio.checked = false;
    });
    
    sortSelect.value = 'default';
    currentSort = 'default';
    
    // Reload products
    loadProducts();
    
    // Show notification
    if (window.BizzhussApp) {
        window.BizzhussApp.showNotification('Filters cleared', 'info');
    }
}

/**
 * Switch between grid and list view
 */
function switchView(view) {
    currentView = view;
    
    // Update button states
    if (view === 'grid') {
        gridViewBtn.classList.add('active');
        listViewBtn.classList.remove('active');
    } else {
        listViewBtn.classList.add('active');
        gridViewBtn.classList.remove('active');
    }
    
    // Reload products with new view
    displayProducts();
}

/**
 * Add to wishlist (placeholder function)
 */
function addToWishlist(productId) {
    if (window.BizzhussApp) {
        window.BizzhussApp.showNotification('Added to wishlist!', 'success');
    }
}

/**
 * Debounced filter function
 */
const debounceFilter = debounce(() => {
    loadProducts();
}, 300);

/**
 * Debounce utility function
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

// Export functions for external use
window.ShopApp = {
    loadProducts,
    clearAllFilters,
    switchView,
    addToWishlist
};