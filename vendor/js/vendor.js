/**
 * Vendor Dashboard JavaScript
 * Comprehensive vendor management system with analytics, orders, inventory, and charts
 */

// Vendor dashboard data
let vendorData = {
    profile: {},
    products: [],
    orders: [],
    analytics: {},
    notifications: []
};

// Chart instances
let salesChart = null;
let revenueChart = null;
let productsChart = null;
let ordersChart = null;

// DOM Elements
const dashboardCards = document.querySelectorAll('.dashboard-card');
const productTableBody = document.getElementById('productTableBody');
const orderTableBody = document.getElementById('orderTableBody');
const notificationsList = document.getElementById('notificationsList');
const analyticsCards = document.querySelectorAll('.analytics-card');

// Modal elements
const addProductModal = document.getElementById('addProductModal');
const editProductModal = document.getElementById('editProductModal');
const orderDetailsModal = document.getElementById('orderDetailsModal');

// Initialize vendor dashboard
document.addEventListener('DOMContentLoaded', function() {
    initializeVendorDashboard();
    loadVendorData();
    setupEventListeners();
    initializeCharts();
    loadProducts();
    loadOrders();
    loadNotifications();
    startRealTimeUpdates();
});

/**
 * Initialize vendor dashboard
 */
function initializeVendorDashboard() {
    // Load vendor profile from localStorage or session
    const vendorProfile = JSON.parse(localStorage.getItem('vendorProfile')) || {
        id: 'vendor_' + Date.now(),
        name: 'Demo Vendor',
        businessName: 'Bizzhuss Store',
        email: 'vendor@bizzhuss.com',
        joinDate: new Date().toISOString(),
        status: 'active',
        rating: 4.8,
        totalSales: 15420.50,
        totalOrders: 342,
        totalProducts: 25
    };
    
    vendorData.profile = vendorProfile;
    localStorage.setItem('vendorProfile', JSON.stringify(vendorProfile));
    
    updateProfileDisplay();
}

/**
 * Load vendor data
 */
function loadVendorData() {
    // Generate sample analytics data
    vendorData.analytics = {
        todaySales: 1250.75,
        weekSales: 8430.20,
        monthSales: 25680.40,
        yearSales: 154200.80,
        pendingOrders: 15,
        completedOrders: 342,
        totalCustomers: 1250,
        averageOrderValue: 89.50,
        topProducts: [
            { name: 'Wireless Headphones', sales: 145, revenue: 7250 },
            { name: 'Smart Watch', sales: 98, revenue: 19600 },
            { name: 'Bluetooth Speaker', sales: 87, revenue: 6090 }
        ],
        monthlySales: [
            { month: 'Jan', sales: 12000 },
            { month: 'Feb', sales: 15000 },
            { month: 'Mar', sales: 18000 },
            { month: 'Apr', sales: 22000 },
            { month: 'May', sales: 25000 },
            { month: 'Jun', sales: 28000 }
        ]
    };
    
    updateAnalyticsCards();
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
    // Tab switching
    const tabButtons = document.querySelectorAll('.nav-link[data-bs-toggle="tab"]');
    tabButtons.forEach(button => {
        button.addEventListener('shown.bs.tab', handleTabSwitch);
    });
    
    // Add product button
    const addProductBtn = document.getElementById('addProductBtn');
    if (addProductBtn) {
        addProductBtn.addEventListener('click', showAddProductModal);
    }
    
    // Product form submission
    const addProductForm = document.getElementById('addProductForm');
    if (addProductForm) {
        addProductForm.addEventListener('submit', handleAddProduct);
    }
    
    // Edit product form submission
    const editProductForm = document.getElementById('editProductForm');
    if (editProductForm) {
        editProductForm.addEventListener('submit', handleEditProduct);
    }
    
    // Bulk actions
    const bulkActionBtn = document.getElementById('bulkActionBtn');
    if (bulkActionBtn) {
        bulkActionBtn.addEventListener('click', handleBulkActions);
    }
    
    // Export buttons
    const exportProductsBtn = document.getElementById('exportProducts');
    const exportOrdersBtn = document.getElementById('exportOrders');
    if (exportProductsBtn) exportProductsBtn.addEventListener('click', exportProducts);
    if (exportOrdersBtn) exportOrdersBtn.addEventListener('click', exportOrders);
    
    // Refresh buttons
    const refreshButtons = document.querySelectorAll('[data-action="refresh"]');
    refreshButtons.forEach(btn => {
        btn.addEventListener('click', refreshDashboardData);
    });
}

/**
 * Initialize charts
 */
function initializeCharts() {
    // Revenue chart
    const revenueCtx = document.getElementById('revenueChart');
    if (revenueCtx) {
        revenueChart = new Chart(revenueCtx, {
            type: 'line',
            data: {
                labels: vendorData.analytics.monthlySales.map(item => item.month),
                datasets: [{
                    label: 'Revenue ($)',
                    data: vendorData.analytics.monthlySales.map(item => item.sales),
                    borderColor: '#fd7e14',
                    backgroundColor: 'rgba(253, 126, 20, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '$' + value.toLocaleString();
                            }
                        }
                    }
                }
            }
        });
    }
    
    // Orders chart
    const ordersCtx = document.getElementById('ordersChart');
    if (ordersCtx) {
        ordersChart = new Chart(ordersCtx, {
            type: 'bar',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: 'Orders',
                    data: [12, 15, 18, 22, 25, 28, 20],
                    backgroundColor: 'rgba(25, 135, 84, 0.8)',
                    borderColor: '#198754',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }
    
    // Products performance chart
    const productsCtx = document.getElementById('productsChart');
    if (productsCtx) {
        productsChart = new Chart(productsCtx, {
            type: 'doughnut',
            data: {
                labels: vendorData.analytics.topProducts.map(p => p.name),
                datasets: [{
                    data: vendorData.analytics.topProducts.map(p => p.sales),
                    backgroundColor: [
                        '#fd7e14',
                        '#198754',
                        '#0d6efd',
                        '#dc3545',
                        '#6f42c1'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }
}

/**
 * Update analytics cards
 */
function updateAnalyticsCards() {
    const cards = {
        'totalSales': vendorData.profile.totalSales,
        'totalOrders': vendorData.profile.totalOrders,
        'totalProducts': vendorData.profile.totalProducts,
        'avgOrderValue': vendorData.analytics.averageOrderValue,
        'todaySales': vendorData.analytics.todaySales,
        'pendingOrders': vendorData.analytics.pendingOrders
    };
    
    Object.keys(cards).forEach(cardId => {
        const element = document.getElementById(cardId);
        if (element) {
            if (cardId.includes('Sales') || cardId.includes('Value')) {
                element.textContent = '$' + cards[cardId].toLocaleString();
            } else {
                element.textContent = cards[cardId].toLocaleString();
            }
        }
    });
}

/**
 * Update profile display
 */
function updateProfileDisplay() {
    const elements = {
        vendorName: vendorData.profile.name,
        businessName: vendorData.profile.businessName,
        vendorEmail: vendorData.profile.email,
        vendorRating: vendorData.profile.rating
    };
    
    Object.keys(elements).forEach(elementId => {
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = elements[elementId];
        }
    });
    
    // Update rating stars
    const ratingElement = document.getElementById('vendorRating');
    if (ratingElement) {
        const rating = vendorData.profile.rating;
        const stars = Math.floor(rating);
        const hasHalf = rating % 1 !== 0;
        
        let starsHtml = '';
        for (let i = 0; i < stars; i++) {
            starsHtml += '<i class="fas fa-star text-warning"></i>';
        }
        if (hasHalf) {
            starsHtml += '<i class="fas fa-star-half-alt text-warning"></i>';
        }
        for (let i = stars + (hasHalf ? 1 : 0); i < 5; i++) {
            starsHtml += '<i class="far fa-star text-warning"></i>';
        }
        
        ratingElement.innerHTML = `${starsHtml} <span class="ms-1">${rating}</span>`;
    }
}

/**
 * Load products
 */
function loadProducts() {
    // Generate sample products data
    vendorData.products = [
        {
            id: 'prod_1',
            name: 'Wireless Bluetooth Headphones',
            sku: 'WBH001',
            price: 89.99,
            stock: 45,
            category: 'Electronics',
            status: 'active',
            image: 'https://via.placeholder.com/60x60',
            sales: 145,
            revenue: 13048.55,
            dateAdded: '2024-01-15'
        },
        {
            id: 'prod_2',
            name: 'Smart Fitness Watch',
            sku: 'SFW002',
            price: 199.99,
            stock: 23,
            category: 'Wearables',
            status: 'active',
            image: 'https://via.placeholder.com/60x60',
            sales: 98,
            revenue: 19599.02,
            dateAdded: '2024-01-20'
        },
        {
            id: 'prod_3',
            name: 'Portable Bluetooth Speaker',
            sku: 'PBS003',
            price: 69.99,
            stock: 0,
            category: 'Electronics',
            status: 'out_of_stock',
            image: 'https://via.placeholder.com/60x60',
            sales: 87,
            revenue: 6089.13,
            dateAdded: '2024-02-01'
        },
        {
            id: 'prod_4',
            name: 'Wireless Charging Pad',
            sku: 'WCP004',
            price: 29.99,
            stock: 78,
            category: 'Accessories',
            status: 'active',
            image: 'https://via.placeholder.com/60x60',
            sales: 156,
            revenue: 4678.44,
            dateAdded: '2024-02-10'
        },
        {
            id: 'prod_5',
            name: 'USB-C Fast Charger',
            sku: 'UCF005',
            price: 24.99,
            stock: 12,
            category: 'Accessories',
            status: 'low_stock',
            image: 'https://via.placeholder.com/60x60',
            sales: 203,
            revenue: 5072.97,
            dateAdded: '2024-02-15'
        }
    ];
    
    updateProductsTable();
}

/**
 * Update products table
 */
function updateProductsTable() {
    if (!productTableBody) return;
    
    productTableBody.innerHTML = '';
    
    vendorData.products.forEach(product => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <input type="checkbox" class="form-check-input product-checkbox" value="${product.id}">
            </td>
            <td>
                <div class="d-flex align-items-center">
                    <img src="${product.image}" alt="${product.name}" class="product-thumbnail me-2" width="40" height="40">
                    <div>
                        <div class="fw-medium">${product.name}</div>
                        <small class="text-muted">SKU: ${product.sku}</small>
                    </div>
                </div>
            </td>
            <td>$${product.price.toFixed(2)}</td>
            <td>
                <span class="badge ${getStockBadgeClass(product.stock, product.status)}">${getStockText(product.stock, product.status)}</span>
            </td>
            <td>${product.category}</td>
            <td>
                <span class="badge ${getStatusBadgeClass(product.status)}">${getStatusText(product.status)}</span>
            </td>
            <td>${product.sales}</td>
            <td>$${product.revenue.toFixed(2)}</td>
            <td>
                <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-primary" onclick="editProduct('${product.id}')" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-outline-info" onclick="viewProductAnalytics('${product.id}')" title="Analytics">
                        <i class="fas fa-chart-line"></i>
                    </button>
                    <button class="btn btn-outline-danger" onclick="deleteProduct('${product.id}')" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        productTableBody.appendChild(row);
    });
}

/**
 * Load orders
 */
function loadOrders() {
    // Generate sample orders data
    vendorData.orders = [
        {
            id: 'ord_001',
            orderNumber: 'BZ789456',
            customer: 'John Smith',
            email: 'john@example.com',
            date: '2024-12-15',
            total: 189.98,
            status: 'pending',
            items: 2,
            paymentStatus: 'paid',
            shippingMethod: 'Standard'
        },
        {
            id: 'ord_002',
            orderNumber: 'BZ789455',
            customer: 'Sarah Johnson',
            email: 'sarah@example.com',
            date: '2024-12-14',
            total: 299.99,
            status: 'shipped',
            items: 1,
            paymentStatus: 'paid',
            shippingMethod: 'Express'
        },
        {
            id: 'ord_003',
            orderNumber: 'BZ789454',
            customer: 'Mike Wilson',
            email: 'mike@example.com',
            date: '2024-12-14',
            total: 149.97,
            status: 'delivered',
            items: 3,
            paymentStatus: 'paid',
            shippingMethod: 'Standard'
        },
        {
            id: 'ord_004',
            orderNumber: 'BZ789453',
            customer: 'Emily Davis',
            email: 'emily@example.com',
            date: '2024-12-13',
            total: 89.99,
            status: 'cancelled',
            items: 1,
            paymentStatus: 'refunded',
            shippingMethod: 'Standard'
        },
        {
            id: 'ord_005',
            orderNumber: 'BZ789452',
            customer: 'David Brown',
            email: 'david@example.com',
            date: '2024-12-13',
            total: 419.95,
            status: 'processing',
            items: 5,
            paymentStatus: 'paid',
            shippingMethod: 'Express'
        }
    ];
    
    updateOrdersTable();
}

/**
 * Update orders table
 */
function updateOrdersTable() {
    if (!orderTableBody) return;
    
    orderTableBody.innerHTML = '';
    
    vendorData.orders.forEach(order => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <a href="#" onclick="viewOrderDetails('${order.id}')" class="text-decoration-none">
                    #${order.orderNumber}
                </a>
            </td>
            <td>
                <div>
                    <div class="fw-medium">${order.customer}</div>
                    <small class="text-muted">${order.email}</small>
                </div>
            </td>
            <td>${formatDate(order.date)}</td>
            <td>$${order.total.toFixed(2)}</td>
            <td>
                <span class="badge ${getOrderStatusBadgeClass(order.status)}">${getOrderStatusText(order.status)}</span>
            </td>
            <td>
                <span class="badge ${getPaymentStatusBadgeClass(order.paymentStatus)}">${order.paymentStatus}</span>
            </td>
            <td>${order.items}</td>
            <td>
                <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-primary" onclick="viewOrderDetails('${order.id}')" title="View Details">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-outline-success" onclick="updateOrderStatus('${order.id}')" title="Update Status">
                        <i class="fas fa-shipping-fast"></i>
                    </button>
                    <button class="btn btn-outline-info" onclick="printOrder('${order.id}')" title="Print">
                        <i class="fas fa-print"></i>
                    </button>
                </div>
            </td>
        `;
        orderTableBody.appendChild(row);
    });
}

/**
 * Load notifications
 */
function loadNotifications() {
    vendorData.notifications = [
        {
            id: 'notif_1',
            type: 'order',
            title: 'New Order Received',
            message: 'Order #BZ789456 from John Smith',
            timestamp: new Date(Date.now() - 300000), // 5 minutes ago
            read: false
        },
        {
            id: 'notif_2',
            type: 'stock',
            title: 'Low Stock Alert',
            message: 'USB-C Fast Charger has only 12 units left',
            timestamp: new Date(Date.now() - 3600000), // 1 hour ago
            read: false
        },
        {
            id: 'notif_3',
            type: 'review',
            title: 'New Product Review',
            message: '5-star review for Wireless Bluetooth Headphones',
            timestamp: new Date(Date.now() - 7200000), // 2 hours ago
            read: true
        },
        {
            id: 'notif_4',
            type: 'payment',
            title: 'Payment Received',
            message: 'Payment of $299.99 received for order #BZ789455',
            timestamp: new Date(Date.now() - 86400000), // 1 day ago
            read: true
        }
    ];
    
    updateNotificationsList();
    updateNotificationBadge();
}

/**
 * Update notifications list
 */
function updateNotificationsList() {
    if (!notificationsList) return;
    
    notificationsList.innerHTML = '';
    
    vendorData.notifications.slice(0, 5).forEach(notification => {
        const item = document.createElement('div');
        item.className = `notification-item ${!notification.read ? 'unread' : ''}`;
        item.innerHTML = `
            <div class="d-flex align-items-start">
                <div class="notification-icon me-3">
                    <i class="fas fa-${getNotificationIcon(notification.type)} text-${getNotificationColor(notification.type)}"></i>
                </div>
                <div class="flex-grow-1">
                    <div class="notification-title">${notification.title}</div>
                    <div class="notification-message text-muted">${notification.message}</div>
                    <div class="notification-time text-muted small">${getTimeAgo(notification.timestamp)}</div>
                </div>
                ${!notification.read ? '<div class="unread-indicator"></div>' : ''}
            </div>
        `;
        
        item.addEventListener('click', () => markNotificationAsRead(notification.id));
        notificationsList.appendChild(item);
    });
}

/**
 * Update notification badge
 */
function updateNotificationBadge() {
    const unreadCount = vendorData.notifications.filter(n => !n.read).length;
    const badge = document.getElementById('notificationBadge');
    
    if (badge) {
        if (unreadCount > 0) {
            badge.textContent = unreadCount;
            badge.style.display = 'inline';
        } else {
            badge.style.display = 'none';
        }
    }
}

/**
 * Handle tab switch
 */
function handleTabSwitch(event) {
    const tabId = event.target.getAttribute('href').substring(1);
    
    switch (tabId) {
        case 'analytics':
            refreshCharts();
            break;
        case 'products':
            updateProductsTable();
            break;
        case 'orders':
            updateOrdersTable();
            break;
        case 'notifications':
            updateNotificationsList();
            break;
    }
}

/**
 * Show add product modal
 */
function showAddProductModal() {
    if (addProductModal) {
        const modal = new bootstrap.Modal(addProductModal);
        modal.show();
    }
}

/**
 * Handle add product
 */
function handleAddProduct(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const newProduct = {
        id: 'prod_' + Date.now(),
        name: formData.get('productName'),
        sku: formData.get('productSku'),
        price: parseFloat(formData.get('productPrice')),
        stock: parseInt(formData.get('productStock')),
        category: formData.get('productCategory'),
        status: 'active',
        image: 'https://via.placeholder.com/60x60',
        sales: 0,
        revenue: 0,
        dateAdded: new Date().toISOString().split('T')[0]
    };
    
    vendorData.products.unshift(newProduct);
    updateProductsTable();
    
    // Close modal
    const modal = bootstrap.Modal.getInstance(addProductModal);
    modal.hide();
    
    showNotification('Product added successfully!', 'success');
    
    // Reset form
    event.target.reset();
}

/**
 * Edit product
 */
function editProduct(productId) {
    const product = vendorData.products.find(p => p.id === productId);
    if (!product) return;
    
    // Populate edit form
    const form = document.getElementById('editProductForm');
    if (form) {
        form.querySelector('[name="productName"]').value = product.name;
        form.querySelector('[name="productSku"]').value = product.sku;
        form.querySelector('[name="productPrice"]').value = product.price;
        form.querySelector('[name="productStock"]').value = product.stock;
        form.querySelector('[name="productCategory"]').value = product.category;
        
        // Store product ID for update
        form.dataset.productId = productId;
        
        // Show modal
        const modal = new bootstrap.Modal(editProductModal);
        modal.show();
    }
}

/**
 * Handle edit product
 */
function handleEditProduct(event) {
    event.preventDefault();
    
    const productId = event.target.dataset.productId;
    const formData = new FormData(event.target);
    
    const productIndex = vendorData.products.findIndex(p => p.id === productId);
    if (productIndex !== -1) {
        vendorData.products[productIndex] = {
            ...vendorData.products[productIndex],
            name: formData.get('productName'),
            sku: formData.get('productSku'),
            price: parseFloat(formData.get('productPrice')),
            stock: parseInt(formData.get('productStock')),
            category: formData.get('productCategory')
        };
        
        updateProductsTable();
        
        // Close modal
        const modal = bootstrap.Modal.getInstance(editProductModal);
        modal.hide();
        
        showNotification('Product updated successfully!', 'success');
    }
}

/**
 * Delete product
 */
function deleteProduct(productId) {
    if (confirm('Are you sure you want to delete this product?')) {
        vendorData.products = vendorData.products.filter(p => p.id !== productId);
        updateProductsTable();
        showNotification('Product deleted successfully!', 'success');
    }
}

/**
 * View order details
 */
function viewOrderDetails(orderId) {
    const order = vendorData.orders.find(o => o.id === orderId);
    if (!order) return;
    
    // Populate order details modal
    if (orderDetailsModal) {
        const modalBody = orderDetailsModal.querySelector('.modal-body');
        modalBody.innerHTML = `
            <div class="row">
                <div class="col-md-6">
                    <h6>Order Information</h6>
                    <p><strong>Order Number:</strong> #${order.orderNumber}</p>
                    <p><strong>Date:</strong> ${formatDate(order.date)}</p>
                    <p><strong>Status:</strong> <span class="badge ${getOrderStatusBadgeClass(order.status)}">${getOrderStatusText(order.status)}</span></p>
                    <p><strong>Total:</strong> $${order.total.toFixed(2)}</p>
                </div>
                <div class="col-md-6">
                    <h6>Customer Information</h6>
                    <p><strong>Name:</strong> ${order.customer}</p>
                    <p><strong>Email:</strong> ${order.email}</p>
                    <p><strong>Items:</strong> ${order.items}</p>
                    <p><strong>Shipping:</strong> ${order.shippingMethod}</p>
                </div>
            </div>
            <hr>
            <div class="d-flex gap-2">
                <button class="btn btn-primary" onclick="updateOrderStatus('${orderId}')">
                    <i class="fas fa-edit me-2"></i>Update Status
                </button>
                <button class="btn btn-secondary" onclick="printOrder('${orderId}')">
                    <i class="fas fa-print me-2"></i>Print Order
                </button>
                <button class="btn btn-info" onclick="sendOrderUpdate('${orderId}')">
                    <i class="fas fa-envelope me-2"></i>Send Update
                </button>
            </div>
        `;
        
        const modal = new bootstrap.Modal(orderDetailsModal);
        modal.show();
    }
}

/**
 * Update order status
 */
function updateOrderStatus(orderId) {
    const order = vendorData.orders.find(o => o.id === orderId);
    if (!order) return;
    
    const statusOptions = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    const currentIndex = statusOptions.indexOf(order.status);
    const nextStatus = statusOptions[Math.min(currentIndex + 1, statusOptions.length - 1)];
    
    if (nextStatus !== order.status) {
        order.status = nextStatus;
        updateOrdersTable();
        showNotification(`Order status updated to ${getOrderStatusText(nextStatus)}`, 'success');
    }
}

/**
 * Print order
 */
function printOrder(orderId) {
    const order = vendorData.orders.find(o => o.id === orderId);
    if (!order) return;
    
    // Create printable content
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
            <head>
                <title>Order #${order.orderNumber}</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 20px; }
                    .header { border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
                    .order-info { margin-bottom: 20px; }
                    .customer-info { margin-bottom: 20px; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>Bizzhuss - Order Invoice</h1>
                </div>
                <div class="order-info">
                    <h2>Order #${order.orderNumber}</h2>
                    <p><strong>Date:</strong> ${formatDate(order.date)}</p>
                    <p><strong>Status:</strong> ${getOrderStatusText(order.status)}</p>
                    <p><strong>Total:</strong> $${order.total.toFixed(2)}</p>
                </div>
                <div class="customer-info">
                    <h3>Customer Information</h3>
                    <p><strong>Name:</strong> ${order.customer}</p>
                    <p><strong>Email:</strong> ${order.email}</p>
                    <p><strong>Shipping Method:</strong> ${order.shippingMethod}</p>
                </div>
            </body>
        </html>
    `);
    printWindow.document.close();
    printWindow.print();
}

/**
 * Start real-time updates
 */
function startRealTimeUpdates() {
    // Simulate real-time updates every 30 seconds
    setInterval(() => {
        // Update analytics
        vendorData.analytics.todaySales += Math.random() * 100;
        
        // Add random notification
        if (Math.random() < 0.1) { // 10% chance
            addRandomNotification();
        }
        
        updateAnalyticsCards();
        updateNotificationBadge();
    }, 30000);
}

/**
 * Add random notification
 */
function addRandomNotification() {
    const notifications = [
        { type: 'order', title: 'New Order', message: 'New order received' },
        { type: 'stock', title: 'Stock Alert', message: 'Product running low' },
        { type: 'review', title: 'New Review', message: 'New customer review' }
    ];
    
    const randomNotif = notifications[Math.floor(Math.random() * notifications.length)];
    const newNotification = {
        id: 'notif_' + Date.now(),
        type: randomNotif.type,
        title: randomNotif.title,
        message: randomNotif.message,
        timestamp: new Date(),
        read: false
    };
    
    vendorData.notifications.unshift(newNotification);
    updateNotificationsList();
    updateNotificationBadge();
}

/**
 * Export products
 */
function exportProducts() {
    const csvData = vendorData.products.map(product => [
        product.name,
        product.sku,
        product.price,
        product.stock,
        product.category,
        product.status,
        product.sales,
        product.revenue
    ]);
    
    const csvContent = [
        ['Name', 'SKU', 'Price', 'Stock', 'Category', 'Status', 'Sales', 'Revenue'],
        ...csvData
    ].map(row => row.join(',')).join('\n');
    
    downloadCSV(csvContent, 'products-export.csv');
    showNotification('Products exported successfully!', 'success');
}

/**
 * Export orders
 */
function exportOrders() {
    const csvData = vendorData.orders.map(order => [
        order.orderNumber,
        order.customer,
        order.email,
        order.date,
        order.total,
        order.status,
        order.paymentStatus,
        order.items
    ]);
    
    const csvContent = [
        ['Order Number', 'Customer', 'Email', 'Date', 'Total', 'Status', 'Payment Status', 'Items'],
        ...csvData
    ].map(row => row.join(',')).join('\n');
    
    downloadCSV(csvContent, 'orders-export.csv');
    showNotification('Orders exported successfully!', 'success');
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

/**
 * Refresh dashboard data
 */
function refreshDashboardData() {
    loadVendorData();
    updateAnalyticsCards();
    refreshCharts();
    showNotification('Dashboard data refreshed!', 'info');
}

/**
 * Refresh charts
 */
function refreshCharts() {
    if (revenueChart) revenueChart.update();
    if (ordersChart) ordersChart.update();
    if (productsChart) productsChart.update();
}

/**
 * Mark notification as read
 */
function markNotificationAsRead(notificationId) {
    const notification = vendorData.notifications.find(n => n.id === notificationId);
    if (notification) {
        notification.read = true;
        updateNotificationsList();
        updateNotificationBadge();
    }
}

// Utility Functions

function getStockBadgeClass(stock, status) {
    if (status === 'out_of_stock' || stock === 0) return 'bg-danger';
    if (status === 'low_stock' || stock < 20) return 'bg-warning';
    return 'bg-success';
}

function getStockText(stock, status) {
    if (status === 'out_of_stock' || stock === 0) return 'Out of Stock';
    if (status === 'low_stock' || stock < 20) return `Low Stock (${stock})`;
    return `In Stock (${stock})`;
}

function getStatusBadgeClass(status) {
    return status === 'active' ? 'bg-success' : 'bg-secondary';
}

function getStatusText(status) {
    return status === 'active' ? 'Active' : 'Inactive';
}

function getOrderStatusBadgeClass(status) {
    const classes = {
        'pending': 'bg-warning',
        'processing': 'bg-info',
        'shipped': 'bg-primary',
        'delivered': 'bg-success',
        'cancelled': 'bg-danger'
    };
    return classes[status] || 'bg-secondary';
}

function getOrderStatusText(status) {
    return status.charAt(0).toUpperCase() + status.slice(1);
}

function getPaymentStatusBadgeClass(status) {
    const classes = {
        'paid': 'bg-success',
        'pending': 'bg-warning',
        'failed': 'bg-danger',
        'refunded': 'bg-info'
    };
    return classes[status] || 'bg-secondary';
}

function getNotificationIcon(type) {
    const icons = {
        'order': 'shopping-cart',
        'stock': 'boxes',
        'review': 'star',
        'payment': 'credit-card'
    };
    return icons[type] || 'bell';
}

function getNotificationColor(type) {
    const colors = {
        'order': 'success',
        'stock': 'warning',
        'review': 'info',
        'payment': 'primary'
    };
    return colors[type] || 'secondary';
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function getTimeAgo(timestamp) {
    const now = new Date();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
}

/**
 * Show notification
 */
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} alert-dismissible fade show position-fixed notification-toast`;
    notification.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    notification.innerHTML = `
        <div class="d-flex align-items-center">
            <i class="fas fa-${getNotificationIcon(type)} me-2"></i>
            <span>${message}</span>
            <button type="button" class="btn-close ms-auto" data-bs-dismiss="alert"></button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// Export functions for global use
window.VendorDashboard = {
    editProduct,
    deleteProduct,
    viewOrderDetails,
    updateOrderStatus,
    printOrder,
    markNotificationAsRead,
    exportProducts,
    exportOrders,
    refreshDashboardData
};