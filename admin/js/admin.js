/**
 * Bizzhuss Admin Panel JavaScript
 * Handles sidebar toggle, notifications, search, and other admin functionality
 */

// DOM Elements
const sidebar = document.getElementById('adminSidebar');
const sidebarToggle = document.getElementById('sidebarToggle');
const mainContent = document.querySelector('.main-content');

// Initialize admin panel
document.addEventListener('DOMContentLoaded', function() {
    initializeAdmin();
    setupEventListeners();
    updateRealTimeData();
});

/**
 * Initialize admin panel
 */
function initializeAdmin() {
    // Set active navigation item based on current page
    setActiveNavigation();
    
    // Initialize tooltips
    initializeTooltips();
    
    // Check for stored sidebar state
    const sidebarState = localStorage.getItem('adminSidebarCollapsed');
    if (sidebarState === 'true' && window.innerWidth > 991) {
        toggleSidebar();
    }
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
    // Sidebar toggle
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', toggleSidebar);
    }
    
    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', function(e) {
        if (window.innerWidth <= 991) {
            if (!sidebar.contains(e.target) && !sidebarToggle.contains(e.target)) {
                closeSidebar();
            }
        }
    });
    
    // Handle window resize
    window.addEventListener('resize', handleResize);
    
    // Search functionality
    const searchInput = document.querySelector('.search-box input');
    if (searchInput) {
        searchInput.addEventListener('input', handleSearch);
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                performSearch(this.value);
            }
        });
    }
    
    // Stats card hover effects
    const statsCards = document.querySelectorAll('.stats-card');
    statsCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
}

/**
 * Toggle sidebar visibility
 */
function toggleSidebar() {
    if (window.innerWidth > 991) {
        // Desktop: slide sidebar and adjust main content
        sidebar.classList.toggle('collapsed');
        mainContent.classList.toggle('sidebar-collapsed');
        
        // Save state
        localStorage.setItem('adminSidebarCollapsed', sidebar.classList.contains('collapsed'));
    } else {
        // Mobile: show/hide sidebar overlay
        sidebar.classList.toggle('show');
    }
}

/**
 * Close sidebar (mobile)
 */
function closeSidebar() {
    sidebar.classList.remove('show');
}

/**
 * Handle window resize
 */
function handleResize() {
    if (window.innerWidth > 991) {
        sidebar.classList.remove('show');
    }
}

/**
 * Set active navigation item
 */
function setActiveNavigation() {
    const currentPage = window.location.pathname.split('/').pop();
    const navLinks = document.querySelectorAll('.sidebar-nav .nav-link');
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        const href = link.getAttribute('href');
        if (href === currentPage || (currentPage === '' && href === 'index.html')) {
            link.classList.add('active');
        }
    });
}

/**
 * Initialize tooltips
 */
function initializeTooltips() {
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
}

/**
 * Handle search input
 */
function handleSearch(e) {
    const query = e.target.value.toLowerCase();
    
    if (query.length < 2) {
        hideSearchSuggestions();
        return;
    }
    
    // Debounce search
    clearTimeout(window.searchTimeout);
    window.searchTimeout = setTimeout(() => {
        showSearchSuggestions(query);
    }, 300);
}

/**
 * Show search suggestions
 */
function showSearchSuggestions(query) {
    const suggestions = [
        { title: 'Products', icon: 'fas fa-box', url: 'products.html' },
        { title: 'Orders', icon: 'fas fa-shopping-cart', url: 'orders.html' },
        { title: 'Vendors', icon: 'fas fa-store', url: 'vendors.html' },
        { title: 'Customers', icon: 'fas fa-users', url: 'customers.html' },
        { title: 'Analytics', icon: 'fas fa-chart-bar', url: 'analytics-sales.html' },
        { title: 'Settings', icon: 'fas fa-cog', url: 'settings.html' }
    ];
    
    const filteredSuggestions = suggestions.filter(item => 
        item.title.toLowerCase().includes(query)
    );
    
    if (filteredSuggestions.length === 0) {
        hideSearchSuggestions();
        return;
    }
    
    const searchBox = document.querySelector('.search-box');
    let suggestionsContainer = document.querySelector('.search-suggestions');
    
    if (!suggestionsContainer) {
        suggestionsContainer = document.createElement('div');
        suggestionsContainer.className = 'search-suggestions position-absolute w-100 bg-white border rounded shadow-sm mt-1';
        suggestionsContainer.style.top = '100%';
        suggestionsContainer.style.zIndex = '1000';
        searchBox.style.position = 'relative';
        searchBox.appendChild(suggestionsContainer);
    }
    
    suggestionsContainer.innerHTML = filteredSuggestions.map(item => `
        <a href="${item.url}" class="d-block px-3 py-2 text-decoration-none text-dark border-bottom search-suggestion-item">
            <i class="${item.icon} me-2 text-orange"></i>
            ${item.title}
        </a>
    `).join('');
    
    // Add hover effects
    const suggestionItems = suggestionsContainer.querySelectorAll('.search-suggestion-item');
    suggestionItems.forEach(item => {
        item.addEventListener('mouseenter', function() {
            this.style.backgroundColor = '#f8f9fa';
        });
        
        item.addEventListener('mouseleave', function() {
            this.style.backgroundColor = '';
        });
    });
}

/**
 * Hide search suggestions
 */
function hideSearchSuggestions() {
    const suggestionsContainer = document.querySelector('.search-suggestions');
    if (suggestionsContainer) {
        suggestionsContainer.remove();
    }
}

/**
 * Perform search
 */
function performSearch(query) {
    hideSearchSuggestions();
    
    if (query.trim()) {
        // Redirect to a search results page or filter current page
        console.log('Searching for:', query);
        
        // For demonstration, we'll just show an alert
        showNotification(`Searching for "${query}"...`, 'info');
    }
}

/**
 * Show notification
 */
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.admin-notification');
    existingNotifications.forEach(notification => notification.remove());
    
    const notification = document.createElement('div');
    notification.className = `admin-notification alert alert-${type === 'error' ? 'danger' : type} alert-dismissible fade show position-fixed`;
    notification.style.cssText = 'top: 90px; right: 20px; z-index: 1050; min-width: 300px;';
    
    notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(notification);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (notification && notification.parentNode) {
            notification.remove();
        }
    }, 5000);
}

/**
 * Update real-time data
 */
function updateRealTimeData() {
    // Simulate real-time updates every 30 seconds
    setInterval(() => {
        updateNotificationCount();
        updateStatistics();
    }, 30000);
}

/**
 * Update notification count
 */
function updateNotificationCount() {
    const notificationBadge = document.querySelector('.fa-bell + .badge');
    if (notificationBadge) {
        const currentCount = parseInt(notificationBadge.textContent);
        // Simulate new notifications occasionally
        if (Math.random() > 0.7) {
            notificationBadge.textContent = currentCount + 1;
            
            // Add a subtle animation
            notificationBadge.style.animation = 'pulse 0.5s';
            setTimeout(() => {
                notificationBadge.style.animation = '';
            }, 500);
        }
    }
}

/**
 * Update statistics (simulate real-time data)
 */
function updateStatistics() {
    const statsNumbers = document.querySelectorAll('.stats-number');
    
    statsNumbers.forEach(stat => {
        const currentValue = stat.textContent;
        
        // Simulate small changes in statistics
        if (Math.random() > 0.8) {
            const isRevenue = currentValue.includes('$');
            const isCurrency = currentValue.includes('$');
            const isLarge = currentValue.includes('K');
            
            let numericValue;
            if (isCurrency) {
                numericValue = parseFloat(currentValue.replace('$', '').replace(',', ''));
                const change = Math.floor(Math.random() * 100) + 1;
                numericValue += change;
                stat.textContent = '$' + numericValue.toLocaleString();
            } else if (isLarge) {
                numericValue = parseFloat(currentValue.replace('K', ''));
                const change = Math.random() * 0.1;
                numericValue += change;
                stat.textContent = numericValue.toFixed(1) + 'K';
            } else {
                numericValue = parseInt(currentValue.replace(',', ''));
                const change = Math.floor(Math.random() * 5) + 1;
                numericValue += change;
                stat.textContent = numericValue.toLocaleString();
            }
        }
    });
}

/**
 * Format number with appropriate suffix
 */
function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
}

/**
 * Animate counter
 */
function animateCounter(element, start, end, duration) {
    let startTimestamp = null;
    
    function step(timestamp) {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const value = Math.floor(progress * (end - start) + start);
        
        element.textContent = formatNumber(value);
        
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    }
    
    window.requestAnimationFrame(step);
}

/**
 * Admin Panel Management System
 * Comprehensive functionality for all admin operations
 */

// Admin data storage
let adminData = {
    products: [],
    orders: [],
    vendors: [],
    customers: [],
    categories: [],
    reviews: []
};

// Current page data
let currentPage = 1;
let itemsPerPage = 25;
let currentFilters = {};
let selectedItems = new Set();

/**
 * Load page-specific functionality
 */
function loadPageSpecific() {
    const currentPageName = window.location.pathname.split('/').pop();
    
    switch (currentPageName) {
        case 'products.html':
            initializeProductsPage();
            break;
        case 'orders.html':
            initializeOrdersPage();
            break;
        case 'vendors.html':
            initializeVendorsPage();
            break;
        case 'customers.html':
            initializeCustomersPage();
            break;
        default:
            // Dashboard or other pages
            break;
    }
}

/**
 * Initialize products page functionality
 */
function initializeProductsPage() {
    console.log('Initializing Products page...');
    
    // Load sample data
    loadSampleProducts();
    
    // Setup event listeners
    setupProductEventListeners();
    
    // Render initial data
    renderProductsTable();
    updateProductStats();
}

/**
 * Initialize orders page functionality
 */
function initializeOrdersPage() {
    console.log('Initializing Orders page...');
    
    // Load sample data
    loadSampleOrders();
    
    // Setup event listeners
    setupOrderEventListeners();
    
    // Render initial data
    renderOrdersTable();
    updateOrderStats();
}

/**
 * Initialize vendors page functionality
 */
function initializeVendorsPage() {
    console.log('Initializing Vendors page...');
    
    // Load sample data
    loadSampleVendors();
    
    // Setup event listeners
    setupVendorEventListeners();
    
    // Render initial data
    renderVendorsTable();
}

/**
 * Initialize customers page functionality
 */
function initializeCustomersPage() {
    console.log('Initializing Customers page...');
    
    // Load sample data
    loadSampleCustomers();
    
    // Setup event listeners
    setupCustomerEventListeners();
    
    // Render initial data
    renderCustomersTable();
}

/**
 * Load sample products data
 */
function loadSampleProducts() {
    adminData.products = [
        {
            id: 1,
            name: 'Premium Wireless Headphones',
            sku: 'PWH001',
            category: 'Electronics',
            vendor: 'Tech Store',
            price: 149.99,
            salePrice: 129.99,
            stock: 45,
            status: 'active',
            dateAdded: '2024-01-15',
            image: 'https://via.placeholder.com/60x60'
        },
        {
            id: 2,
            name: 'Smart Fitness Watch',
            sku: 'SFW002',
            category: 'Wearables',
            vendor: 'Tech Store',
            price: 299.99,
            stock: 23,
            status: 'active',
            dateAdded: '2024-01-20',
            image: 'https://via.placeholder.com/60x60'
        },
        {
            id: 3,
            name: 'Bluetooth Speaker',
            sku: 'BTS003',
            category: 'Electronics',
            vendor: 'Audio Pro',
            price: 79.99,
            stock: 0,
            status: 'out_of_stock',
            dateAdded: '2024-02-01',
            image: 'https://via.placeholder.com/60x60'
        },
        {
            id: 4,
            name: 'Stylish Summer Dress',
            sku: 'SSD004',
            category: 'Fashion',
            vendor: 'Fashion Hub',
            price: 89.99,
            stock: 67,
            status: 'pending',
            dateAdded: '2024-02-05',
            image: 'https://via.placeholder.com/60x60'
        },
        {
            id: 5,
            name: 'Professional Camera Lens',
            sku: 'PCL005',
            category: 'Electronics',
            vendor: 'Camera World',
            price: 549.99,
            stock: 12,
            status: 'active',
            dateAdded: '2024-02-10',
            image: 'https://via.placeholder.com/60x60'
        }
    ];
}

/**
 * Load sample orders data
 */
function loadSampleOrders() {
    adminData.orders = [
        {
            id: 1,
            orderNumber: 'BZ789456',
            customer: 'John Smith',
            email: 'john@example.com',
            products: 2,
            total: 279.98,
            paymentStatus: 'paid',
            status: 'pending',
            date: '2024-12-15'
        },
        {
            id: 2,
            orderNumber: 'BZ789455',
            customer: 'Sarah Johnson',
            email: 'sarah@example.com',
            products: 1,
            total: 299.99,
            paymentStatus: 'paid',
            status: 'shipped',
            date: '2024-12-14'
        },
        {
            id: 3,
            orderNumber: 'BZ789454',
            customer: 'Mike Wilson',
            email: 'mike@example.com',
            products: 3,
            total: 149.97,
            paymentStatus: 'paid',
            status: 'delivered',
            date: '2024-12-13'
        },
        {
            id: 4,
            orderNumber: 'BZ789453',
            customer: 'Emily Davis',
            email: 'emily@example.com',
            products: 1,
            total: 89.99,
            paymentStatus: 'refunded',
            status: 'cancelled',
            date: '2024-12-12'
        },
        {
            id: 5,
            orderNumber: 'BZ789452',
            customer: 'David Brown',
            email: 'david@example.com',
            products: 2,
            total: 419.98,
            paymentStatus: 'paid',
            status: 'processing',
            date: '2024-12-11'
        }
    ];
}

/**
 * Setup product event listeners
 */
function setupProductEventListeners() {
    // Add product button
    const addProductBtn = document.getElementById('addProductBtn');
    if (addProductBtn) {
        addProductBtn.addEventListener('click', showAddProductModal);
    }
    
    // Product form
    const productForm = document.getElementById('productForm');
    if (productForm) {
        productForm.addEventListener('submit', handleProductSubmit);
    }
    
    // Filter listeners
    const filters = ['categoryFilter', 'statusFilter', 'vendorFilter'];
    filters.forEach(filterId => {
        const filter = document.getElementById(filterId);
        if (filter) {
            filter.addEventListener('change', applyProductFilters);
        }
    });
    
    // Select all functionality
    const selectAllCheckbox = document.getElementById('selectAllProducts');
    if (selectAllCheckbox) {
        selectAllCheckbox.addEventListener('change', toggleSelectAllProducts);
    }
    
    // Bulk actions
    const bulkActions = ['bulkApprove', 'bulkReject', 'bulkActivate', 'bulkDeactivate', 'bulkDelete'];
    bulkActions.forEach(actionId => {
        const action = document.getElementById(actionId);
        if (action) {
            action.addEventListener('click', () => handleBulkAction(actionId.replace('bulk', '').toLowerCase()));
        }
    });
    
    // Export/Import
    const exportBtn = document.getElementById('exportProducts');
    if (exportBtn) {
        exportBtn.addEventListener('click', exportProducts);
    }
}

/**
 * Setup order event listeners
 */
function setupOrderEventListeners() {
    // Filter listeners
    const filters = ['statusFilter', 'paymentFilter', 'dateFilter'];
    filters.forEach(filterId => {
        const filter = document.getElementById(filterId);
        if (filter) {
            filter.addEventListener('change', applyOrderFilters);
        }
    });
    
    // Select all functionality
    const selectAllCheckbox = document.getElementById('selectAllOrders');
    if (selectAllCheckbox) {
        selectAllCheckbox.addEventListener('change', toggleSelectAllOrders);
    }
    
    // Update status form
    const updateStatusForm = document.getElementById('updateStatusForm');
    if (updateStatusForm) {
        updateStatusForm.addEventListener('submit', handleStatusUpdate);
    }
    
    // Status change listener
    const newStatusSelect = document.getElementById('newStatus');
    if (newStatusSelect) {
        newStatusSelect.addEventListener('change', toggleShippingFields);
    }
}

/**
 * Render products table
 */
function renderProductsTable() {
    const tableBody = document.getElementById('productsTableBody');
    if (!tableBody) return;
    
    const filteredProducts = applyProductFiltersToData();
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedProducts = filteredProducts.slice(startIndex, endIndex);
    
    tableBody.innerHTML = '';
    
    paginatedProducts.forEach(product => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <div class="form-check">
                    <input class="form-check-input product-checkbox" type="checkbox" value="${product.id}">
                </div>
            </td>
            <td>
                <div class="d-flex align-items-center">
                    <img src="${product.image}" alt="${product.name}" class="product-thumbnail me-2" width="40" height="40">
                    <div>
                        <div class="fw-medium">${product.name}</div>
                        <small class="text-muted">${product.sku}</small>
                    </div>
                </div>
            </td>
            <td>${product.category}</td>
            <td>${product.vendor}</td>
            <td>
                ${product.salePrice ? 
                    `<span class="text-decoration-line-through text-muted">$${product.price}</span> $${product.salePrice}` : 
                    `$${product.price}`
                }
            </td>
            <td>
                <span class="badge ${getStockBadgeClass(product.stock, product.status)}">
                    ${getStockText(product.stock, product.status)}
                </span>
            </td>
            <td>
                <span class="badge ${getStatusBadgeClass(product.status)}">
                    ${getStatusText(product.status)}
                </span>
            </td>
            <td>${formatDate(product.dateAdded)}</td>
            <td>
                <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-primary" onclick="editProduct(${product.id})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-outline-info" onclick="viewProduct(${product.id})" title="View">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-outline-danger" onclick="deleteProduct(${product.id})" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
    
    // Update pagination
    updatePagination('productsPagination', filteredProducts.length);
    updateTableInfo('products', startIndex + 1, Math.min(endIndex, filteredProducts.length), filteredProducts.length);
    
    // Setup row selection
    setupRowSelection('.product-checkbox');
}

/**
 * Render orders table
 */
function renderOrdersTable() {
    const tableBody = document.getElementById('ordersTableBody');
    if (!tableBody) return;
    
    const filteredOrders = applyOrderFiltersToData();
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedOrders = filteredOrders.slice(startIndex, endIndex);
    
    tableBody.innerHTML = '';
    
    paginatedOrders.forEach(order => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <div class="form-check">
                    <input class="form-check-input order-checkbox" type="checkbox" value="${order.id}">
                </div>
            </td>
            <td>
                <a href="#" onclick="viewOrderDetails(${order.id})" class="text-decoration-none">
                    #${order.orderNumber}
                </a>
            </td>
            <td>
                <div>
                    <div class="fw-medium">${order.customer}</div>
                    <small class="text-muted">${order.email}</small>
                </div>
            </td>
            <td>${order.products}</td>
            <td>$${order.total.toFixed(2)}</td>
            <td>
                <span class="badge ${getPaymentStatusBadgeClass(order.paymentStatus)}">
                    ${order.paymentStatus}
                </span>
            </td>
            <td>
                <span class="badge ${getOrderStatusBadgeClass(order.status)}">
                    ${getOrderStatusText(order.status)}
                </span>
            </td>
            <td>${formatDate(order.date)}</td>
            <td>
                <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-primary" onclick="viewOrderDetails(${order.id})" title="View">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-outline-success" onclick="updateOrderStatus(${order.id})" title="Update">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-outline-info" onclick="printOrder(${order.id})" title="Print">
                        <i class="fas fa-print"></i>
                    </button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
    
    // Update pagination
    updatePagination('ordersPagination', filteredOrders.length);
    updateTableInfo('orders', startIndex + 1, Math.min(endIndex, filteredOrders.length), filteredOrders.length);
    
    // Setup row selection
    setupRowSelection('.order-checkbox');
}

/**
 * Apply product filters to data
 */
function applyProductFiltersToData() {
    let filtered = [...adminData.products];
    
    // Apply category filter
    if (currentFilters.category) {
        filtered = filtered.filter(p => p.category.toLowerCase() === currentFilters.category);
    }
    
    // Apply status filter
    if (currentFilters.status) {
        filtered = filtered.filter(p => p.status === currentFilters.status);
    }
    
    // Apply vendor filter
    if (currentFilters.vendor) {
        filtered = filtered.filter(p => p.vendor === currentFilters.vendor);
    }
    
    return filtered;
}

/**
 * Apply order filters to data
 */
function applyOrderFiltersToData() {
    let filtered = [...adminData.orders];
    
    // Apply status filter
    if (currentFilters.status) {
        filtered = filtered.filter(o => o.status === currentFilters.status);
    }
    
    // Apply payment filter
    if (currentFilters.payment) {
        filtered = filtered.filter(o => o.paymentStatus === currentFilters.payment);
    }
    
    // Apply date filter
    if (currentFilters.date) {
        filtered = filtered.filter(o => o.date === currentFilters.date);
    }
    
    return filtered;
}

/**
 * Utility function to confirm actions
 */
function confirmAction(message, callback) {
    if (confirm(message)) {
        callback();
    }
}

/**
 * Utility function to show loading state
 */
function showLoading(element) {
    element.classList.add('loading');
    const spinner = document.createElement('div');
    spinner.className = 'spinner-border spinner-border-sm spinner-border-orange me-2';
    element.prepend(spinner);
}

/**
 * Utility function to hide loading state
 */
function hideLoading(element) {
    element.classList.remove('loading');
    const spinner = element.querySelector('.spinner-border');
    if (spinner) {
        spinner.remove();
    }
}

// Admin helper functions

/**
 * Get badge class for stock status
 */
function getStockBadgeClass(stock, status) {
    if (status === 'out_of_stock' || stock === 0) return 'bg-danger';
    if (stock < 20) return 'bg-warning';
    return 'bg-success';
}

/**
 * Get stock text
 */
function getStockText(stock, status) {
    if (status === 'out_of_stock' || stock === 0) return 'Out of Stock';
    if (stock < 20) return `Low Stock (${stock})`;
    return `In Stock (${stock})`;
}

/**
 * Get status badge class
 */
function getStatusBadgeClass(status) {
    const classes = {
        'active': 'bg-success',
        'pending': 'bg-warning',
        'inactive': 'bg-secondary',
        'out_of_stock': 'bg-danger'
    };
    return classes[status] || 'bg-secondary';
}

/**
 * Get status text
 */
function getStatusText(status) {
    const texts = {
        'active': 'Active',
        'pending': 'Pending',
        'inactive': 'Inactive',
        'out_of_stock': 'Out of Stock'
    };
    return texts[status] || status;
}

/**
 * Get order status badge class
 */
function getOrderStatusBadgeClass(status) {
    const classes = {
        'pending': 'bg-warning',
        'confirmed': 'bg-info',
        'processing': 'bg-primary',
        'shipped': 'bg-info',
        'delivered': 'bg-success',
        'cancelled': 'bg-danger',
        'refunded': 'bg-secondary'
    };
    return classes[status] || 'bg-secondary';
}

/**
 * Get order status text
 */
function getOrderStatusText(status) {
    return status.charAt(0).toUpperCase() + status.slice(1);
}

/**
 * Get payment status badge class
 */
function getPaymentStatusBadgeClass(status) {
    const classes = {
        'paid': 'bg-success',
        'pending': 'bg-warning',
        'failed': 'bg-danger',
        'refunded': 'bg-info'
    };
    return classes[status] || 'bg-secondary';
}

/**
 * Format date
 */
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

/**
 * Update pagination
 */
function updatePagination(containerId, totalItems) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const maxVisiblePages = 5;
    
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage + 1 < maxVisiblePages) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    let paginationHTML = '';
    
    // Previous button
    paginationHTML += `
        <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="changePage(${currentPage - 1})">
                <i class="fas fa-chevron-left"></i>
            </a>
        </li>
    `;
    
    // Page numbers
    for (let i = startPage; i <= endPage; i++) {
        paginationHTML += `
            <li class="page-item ${i === currentPage ? 'active' : ''}">
                <a class="page-link" href="#" onclick="changePage(${i})">${i}</a>
            </li>
        `;
    }
    
    // Next button
    paginationHTML += `
        <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="changePage(${currentPage + 1})">
                <i class="fas fa-chevron-right"></i>
            </a>
        </li>
    `;
    
    container.innerHTML = paginationHTML;
}

/**
 * Change page
 */
function changePage(page) {
    const totalPages = Math.ceil(getTotalFilteredItems() / itemsPerPage);
    if (page < 1 || page > totalPages) return;
    
    currentPage = page;
    
    // Re-render current page
    const currentPageName = window.location.pathname.split('/').pop();
    if (currentPageName === 'products.html') {
        renderProductsTable();
    } else if (currentPageName === 'orders.html') {
        renderOrdersTable();
    }
}

/**
 * Get total filtered items count
 */
function getTotalFilteredItems() {
    const currentPageName = window.location.pathname.split('/').pop();
    if (currentPageName === 'products.html') {
        return applyProductFiltersToData().length;
    } else if (currentPageName === 'orders.html') {
        return applyOrderFiltersToData().length;
    }
    return 0;
}

/**
 * Update table info
 */
function updateTableInfo(type, start, end, total) {
    const startElement = document.getElementById('showingStart');
    const endElement = document.getElementById('showingEnd');
    const totalElement = document.getElementById('totalRecords');
    
    if (startElement) startElement.textContent = start;
    if (endElement) endElement.textContent = end;
    if (totalElement) totalElement.textContent = total.toLocaleString();
}

/**
 * Setup row selection
 */
function setupRowSelection(checkboxSelector) {
    const checkboxes = document.querySelectorAll(checkboxSelector);
    
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const bulkActions = document.querySelector('.bulk-actions');
            const checkedBoxes = document.querySelectorAll(`${checkboxSelector}:checked`);
            
            if (checkedBoxes.length > 0) {
                bulkActions.style.display = 'block';
            } else {
                bulkActions.style.display = 'none';
            }
        });
    });
}

/**
 * Apply product filters
 */
function applyProductFilters() {
    currentFilters.category = document.getElementById('categoryFilter')?.value || '';
    currentFilters.status = document.getElementById('statusFilter')?.value || '';
    currentFilters.vendor = document.getElementById('vendorFilter')?.value || '';
    
    currentPage = 1; // Reset to first page
    renderProductsTable();
}

/**
 * Apply order filters
 */
function applyOrderFilters() {
    currentFilters.status = document.getElementById('statusFilter')?.value || '';
    currentFilters.payment = document.getElementById('paymentFilter')?.value || '';
    currentFilters.date = document.getElementById('dateFilter')?.value || '';
    
    currentPage = 1; // Reset to first page
    renderOrdersTable();
}

/**
 * Show add product modal
 */
function showAddProductModal() {
    const modal = document.getElementById('productModal');
    const modalTitle = document.getElementById('productModalLabel');
    const form = document.getElementById('productForm');
    
    if (modalTitle) modalTitle.textContent = 'Add New Product';
    if (form) form.reset();
    
    if (modal) {
        const bsModal = new bootstrap.Modal(modal);
        bsModal.show();
    }
}

/**
 * Handle product form submission
 */
function handleProductSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const productData = {
        id: Date.now(), // Generate ID
        name: formData.get('productName'),
        sku: formData.get('productSku'),
        category: formData.get('productCategory'),
        vendor: formData.get('productVendor'),
        price: parseFloat(formData.get('productPrice')),
        salePrice: formData.get('productSalePrice') ? parseFloat(formData.get('productSalePrice')) : null,
        stock: parseInt(formData.get('productStock')),
        status: formData.get('productStatus'),
        dateAdded: new Date().toISOString().split('T')[0],
        image: 'https://via.placeholder.com/60x60'
    };
    
    // Add to data
    adminData.products.unshift(productData);
    
    // Close modal
    const modal = document.getElementById('productModal');
    if (modal) {
        const bsModal = bootstrap.Modal.getInstance(modal);
        bsModal.hide();
    }
    
    // Refresh table
    renderProductsTable();
    updateProductStats();
    
    showNotification('Product added successfully!', 'success');
}

/**
 * Edit product
 */
function editProduct(productId) {
    const product = adminData.products.find(p => p.id === productId);
    if (!product) return;
    
    // Populate form with product data
    const form = document.getElementById('productForm');
    const modal = document.getElementById('productModal');
    const modalTitle = document.getElementById('productModalLabel');
    
    if (modalTitle) modalTitle.textContent = 'Edit Product';
    
    if (form) {
        form.querySelector('[name="productName"]').value = product.name;
        form.querySelector('[name="productSku"]').value = product.sku;
        form.querySelector('[name="productCategory"]').value = product.category;
        form.querySelector('[name="productVendor"]').value = product.vendor;
        form.querySelector('[name="productPrice"]').value = product.price;
        if (product.salePrice) form.querySelector('[name="productSalePrice"]').value = product.salePrice;
        form.querySelector('[name="productStock"]').value = product.stock;
        form.querySelector('[name="productStatus"]').value = product.status;
        
        // Store product ID for update
        form.dataset.editingId = productId;
    }
    
    if (modal) {
        const bsModal = new bootstrap.Modal(modal);
        bsModal.show();
    }
}

/**
 * Delete product
 */
function deleteProduct(productId) {
    if (!confirm('Are you sure you want to delete this product?')) return;
    
    adminData.products = adminData.products.filter(p => p.id !== productId);
    renderProductsTable();
    updateProductStats();
    
    showNotification('Product deleted successfully!', 'success');
}

/**
 * View product details
 */
function viewProduct(productId) {
    const product = adminData.products.find(p => p.id === productId);
    if (!product) return;
    
    // Create and show product details modal
    showNotification('Product details view not implemented in demo', 'info');
}

/**
 * Update product statistics
 */
function updateProductStats() {
    const totalProducts = adminData.products.length;
    const activeProducts = adminData.products.filter(p => p.status === 'active').length;
    const pendingProducts = adminData.products.filter(p => p.status === 'pending').length;
    const lowStockProducts = adminData.products.filter(p => p.stock < 20 && p.status !== 'out_of_stock').length;
    
    const elements = {
        'totalProducts': totalProducts,
        'activeProducts': activeProducts,
        'pendingProducts': pendingProducts,
        'lowStockProducts': lowStockProducts
    };
    
    Object.keys(elements).forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = elements[id].toLocaleString();
        }
    });
}

/**
 * Update order statistics
 */
function updateOrderStats() {
    const totalOrders = adminData.orders.length;
    const pendingOrders = adminData.orders.filter(o => o.status === 'pending').length;
    const shippedOrders = adminData.orders.filter(o => o.status === 'shipped').length;
    const deliveredOrders = adminData.orders.filter(o => o.status === 'delivered').length;
    
    const elements = {
        'totalOrders': totalOrders,
        'pendingOrders': pendingOrders,
        'shippedOrders': shippedOrders,
        'deliveredOrders': deliveredOrders
    };
    
    Object.keys(elements).forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = elements[id].toLocaleString();
        }
    });
}

/**
 * View order details
 */
function viewOrderDetails(orderId) {
    const order = adminData.orders.find(o => o.id === orderId);
    if (!order) return;
    
    showNotification('Order details view not fully implemented in demo', 'info');
}

/**
 * Update order status
 */
function updateOrderStatus(orderId) {
    const modal = document.getElementById('updateStatusModal');
    if (modal) {
        const form = document.getElementById('updateStatusForm');
        if (form) {
            form.dataset.orderId = orderId;
        }
        
        const bsModal = new bootstrap.Modal(modal);
        bsModal.show();
    }
}

/**
 * Print order
 */
function printOrder(orderId) {
    showNotification('Print functionality not implemented in demo', 'info');
}

/**
 * Toggle shipping fields based on status
 */
function toggleShippingFields() {
    const statusSelect = document.getElementById('newStatus');
    const trackingGroup = document.getElementById('trackingNumberGroup');
    const carrierGroup = document.getElementById('carrierGroup');
    
    if (statusSelect && statusSelect.value === 'shipped') {
        if (trackingGroup) trackingGroup.style.display = 'block';
        if (carrierGroup) carrierGroup.style.display = 'block';
    } else {
        if (trackingGroup) trackingGroup.style.display = 'none';
        if (carrierGroup) carrierGroup.style.display = 'none';
    }
}

/**
 * Handle status update
 */
function handleStatusUpdate(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const orderId = parseInt(e.target.dataset.orderId);
    const newStatus = formData.get('newStatus');
    
    const order = adminData.orders.find(o => o.id === orderId);
    if (order) {
        order.status = newStatus;
        renderOrdersTable();
        updateOrderStats();
        
        // Close modal
        const modal = document.getElementById('updateStatusModal');
        if (modal) {
            const bsModal = bootstrap.Modal.getInstance(modal);
            bsModal.hide();
        }
        
        showNotification(`Order status updated to ${getOrderStatusText(newStatus)}`, 'success');
    }
}

/**
 * Toggle select all products
 */
function toggleSelectAllProducts() {
    const selectAll = document.getElementById('selectAllProducts');
    const checkboxes = document.querySelectorAll('.product-checkbox');
    const bulkActions = document.querySelector('.bulk-actions');
    
    checkboxes.forEach(checkbox => {
        checkbox.checked = selectAll.checked;
    });
    
    if (selectAll.checked) {
        bulkActions.style.display = 'block';
    } else {
        bulkActions.style.display = 'none';
    }
}

/**
 * Toggle select all orders
 */
function toggleSelectAllOrders() {
    const selectAll = document.getElementById('selectAllOrders');
    const checkboxes = document.querySelectorAll('.order-checkbox');
    const bulkActions = document.querySelector('.bulk-actions');
    
    checkboxes.forEach(checkbox => {
        checkbox.checked = selectAll.checked;
    });
    
    if (selectAll.checked) {
        bulkActions.style.display = 'block';
    } else {
        bulkActions.style.display = 'none';
    }
}

/**
 * Handle bulk actions
 */
function handleBulkAction(action) {
    const currentPageName = window.location.pathname.split('/').pop();
    let selectedIds = [];
    
    if (currentPageName === 'products.html') {
        selectedIds = Array.from(document.querySelectorAll('.product-checkbox:checked')).map(cb => parseInt(cb.value));
    } else if (currentPageName === 'orders.html') {
        selectedIds = Array.from(document.querySelectorAll('.order-checkbox:checked')).map(cb => parseInt(cb.value));
    }
    
    if (selectedIds.length === 0) {
        showNotification('Please select items first', 'warning');
        return;
    }
    
    if (!confirm(`Are you sure you want to ${action} ${selectedIds.length} item(s)?`)) {
        return;
    }
    
    // Perform bulk action
    if (currentPageName === 'products.html') {
        handleBulkProductAction(action, selectedIds);
    } else if (currentPageName === 'orders.html') {
        handleBulkOrderAction(action, selectedIds);
    }
}

/**
 * Handle bulk product actions
 */
function handleBulkProductAction(action, productIds) {
    productIds.forEach(id => {
        const product = adminData.products.find(p => p.id === id);
        if (product) {
            switch (action) {
                case 'approve':
                    product.status = 'active';
                    break;
                case 'reject':
                    product.status = 'inactive';
                    break;
                case 'activate':
                    product.status = 'active';
                    break;
                case 'deactivate':
                    product.status = 'inactive';
                    break;
                case 'delete':
                    adminData.products = adminData.products.filter(p => p.id !== id);
                    break;
            }
        }
    });
    
    renderProductsTable();
    updateProductStats();
    showNotification(`Bulk ${action} completed for ${productIds.length} product(s)`, 'success');
}

/**
 * Handle bulk order actions
 */
function handleBulkOrderAction(action, orderIds) {
    orderIds.forEach(id => {
        const order = adminData.orders.find(o => o.id === id);
        if (order) {
            switch (action) {
                case 'confirm':
                    order.status = 'confirmed';
                    break;
                case 'process':
                    order.status = 'processing';
                    break;
                case 'ship':
                    order.status = 'shipped';
                    break;
                case 'cancel':
                    order.status = 'cancelled';
                    break;
            }
        }
    });
    
    renderOrdersTable();
    updateOrderStats();
    showNotification(`Bulk ${action} completed for ${orderIds.length} order(s)`, 'success');
}

/**
 * Export products to CSV
 */
function exportProducts() {
    const csvData = adminData.products.map(product => [
        product.name,
        product.sku,
        product.category,
        product.vendor,
        product.price,
        product.salePrice || '',
        product.stock,
        product.status,
        product.dateAdded
    ]);
    
    const csvContent = [
        ['Name', 'SKU', 'Category', 'Vendor', 'Price', 'Sale Price', 'Stock', 'Status', 'Date Added'],
        ...csvData
    ].map(row => row.join(',')).join('\n');
    
    downloadCSV(csvContent, 'products-export.csv');
    showNotification('Products exported successfully!', 'success');
}

/**
 * Download CSV file
 */
function downloadCSV(content, filename) {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
}

// Placeholder functions for missing functionality
function loadSampleVendors() {
    console.log('Load sample vendors - placeholder');
}

function loadSampleCustomers() {
    console.log('Load sample customers - placeholder');
}

function setupVendorEventListeners() {
    console.log('Setup vendor event listeners - placeholder');
}

function setupCustomerEventListeners() {
    console.log('Setup customer event listeners - placeholder');
}

function renderVendorsTable() {
    console.log('Render vendors table - placeholder');
}

function renderCustomersTable() {
    console.log('Render customers table - placeholder');
}

// Export functions for use in other files and global access
window.AdminPanel = {
    initializeProducts: initializeProductsPage,
    initializeOrders: initializeOrdersPage,
    initializeVendors: initializeVendorsPage,
    initializeCustomers: initializeCustomersPage,
    showNotification,
    confirmAction,
    showLoading,
    hideLoading,
    animateCounter,
    formatNumber
};

window.AdminApp = {
    showNotification,
    confirmAction,
    showLoading,
    hideLoading,
    animateCounter,
    formatNumber
};

// Global functions for onclick handlers
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;
window.viewProduct = viewProduct;
window.viewOrderDetails = viewOrderDetails;
window.updateOrderStatus = updateOrderStatus;
window.printOrder = printOrder;
window.changePage = changePage;

// CSS for animations (injected dynamically)
const style = document.createElement('style');
style.textContent = `
    @keyframes pulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.1); }
        100% { transform: scale(1); }
    }
    
    .search-suggestion-item:hover {
        background-color: #f8f9fa !important;
    }
    
    .sidebar.collapsed {
        width: 80px;
    }
    
    .sidebar.collapsed .sidebar-header h4 {
        display: none;
    }
    
    .sidebar.collapsed .nav-link span:not(.badge) {
        display: none;
    }
    
    .sidebar.collapsed .dropdown-toggle::after {
        display: none;
    }
    
    .main-content.sidebar-collapsed {
        margin-left: 80px;
    }
    
    .loading {
        opacity: 0.6;
        pointer-events: none;
    }
`;
document.head.appendChild(style);