/**
 * Checkout Page JavaScript
 * Handles checkout process with form validation, payment processing, and order completion
 */

// Checkout page variables
let cart = [];
let checkoutData = {
    shipping: {},
    billing: {},
    payment: {},
    orderNotes: ''
};
let orderTotal = 0;

// DOM Elements
const checkoutForm = document.getElementById('checkoutForm');
const paymentMethodInputs = document.querySelectorAll('input[name="paymentMethod"]');
const creditCardDetails = document.getElementById('creditCardDetails');
const sameAsBillingCheckbox = document.getElementById('sameAsBilling');
const placeOrderBtn = document.getElementById('placeOrderBtn');
const discountCodeInput = document.getElementById('discountCode');
const applyDiscountBtn = document.getElementById('applyDiscount');

// Form inputs
const shippingInputs = {
    firstName: document.getElementById('firstName'),
    lastName: document.getElementById('lastName'),
    email: document.getElementById('email'),
    phone: document.getElementById('phone'),
    address: document.getElementById('address'),
    city: document.getElementById('city'),
    state: document.getElementById('state'),
    zip: document.getElementById('zip')
};

const paymentInputs = {
    cardNumber: document.getElementById('cardNumber'),
    expiryDate: document.getElementById('expiryDate'),
    cvv: document.getElementById('cvv'),
    cardName: document.getElementById('cardName')
};

// Initialize checkout page
document.addEventListener('DOMContentLoaded', function() {
    loadCartData();
    loadOrderSummary();
    setupEventListeners();
    initializeFormValidation();
    initializePaymentHandlers();
    loadSavedAddresses();
});

/**
 * Load cart data
 */
function loadCartData() {
    if (window.BizzhussApp && typeof window.BizzhussApp.getCart === 'function') {
        cart = window.BizzhussApp.getCart();
    } else {
        cart = JSON.parse(localStorage.getItem('bizzhussCart')) || [];
    }
    
    // Redirect if cart is empty
    if (cart.length === 0) {
        showNotification('Your cart is empty. Redirecting to shop...', 'warning');
        setTimeout(() => {
            window.location.href = 'shop.html';
        }, 2000);
    }
}

/**
 * Load and display order summary
 */
function loadOrderSummary() {
    const orderItems = document.querySelectorAll('.order-item');
    const subtotalElement = document.querySelector('.price-breakdown .d-flex:nth-child(1) span:last-child');
    const shippingElement = document.querySelector('.price-breakdown .d-flex:nth-child(3) span:last-child');
    const taxElement = document.querySelector('.price-breakdown .d-flex:nth-child(4) span:last-child');
    const totalElement = document.querySelector('.price-breakdown .fw-bold span:last-child');
    
    // Calculate totals
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    const shipping = subtotal > 50 ? 0 : 9.99;
    const tax = subtotal * 0.08; // 8% tax
    orderTotal = subtotal + shipping + tax;
    
    // Update summary display
    if (subtotalElement) subtotalElement.textContent = `$${subtotal.toFixed(2)}`;
    if (shippingElement) shippingElement.textContent = shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`;
    if (taxElement) taxElement.textContent = `$${tax.toFixed(2)}`;
    if (totalElement) totalElement.textContent = `$${orderTotal.toFixed(2)}`;
    
    // Update place order button
    if (placeOrderBtn) {
        placeOrderBtn.innerHTML = `<i class="fas fa-lock me-2"></i>Place Order ($${orderTotal.toFixed(2)})`;
    }
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
    // Payment method change
    paymentMethodInputs.forEach(input => {
        input.addEventListener('change', handlePaymentMethodChange);
    });
    
    // Same as billing checkbox
    if (sameAsBillingCheckbox) {
        sameAsBillingCheckbox.addEventListener('change', handleSameAsBilling);
    }
    
    // Form submission
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', handleFormSubmit);
    }
    
    // Place order button
    if (placeOrderBtn) {
        placeOrderBtn.addEventListener('click', handlePlaceOrder);
    }
    
    // Discount code
    if (applyDiscountBtn) {
        applyDiscountBtn.addEventListener('click', applyDiscountCode);
    }
    
    if (discountCodeInput) {
        discountCodeInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                applyDiscountCode();
            }
        });
    }
}

/**
 * Initialize form validation
 */
function initializeFormValidation() {
    // Real-time validation for required fields
    Object.values(shippingInputs).forEach(input => {
        if (input) {
            input.addEventListener('blur', function() {
                validateField(this);
            });
            
            input.addEventListener('input', function() {
                clearFieldError(this);
            });
        }
    });
    
    // Email validation
    if (shippingInputs.email) {
        shippingInputs.email.addEventListener('blur', function() {
            validateEmail(this);
        });
    }
    
    // Phone validation
    if (shippingInputs.phone) {
        shippingInputs.phone.addEventListener('input', function() {
            formatPhoneNumber(this);
        });
    }
    
    // ZIP code validation
    if (shippingInputs.zip) {
        shippingInputs.zip.addEventListener('input', function() {
            this.value = this.value.replace(/[^0-9-]/g, '');
        });
    }
}

/**
 * Initialize payment handlers
 */
function initializePaymentHandlers() {
    // Card number formatting
    if (paymentInputs.cardNumber) {
        paymentInputs.cardNumber.addEventListener('input', function() {
            formatCardNumber(this);
        });
    }
    
    // Expiry date formatting
    if (paymentInputs.expiryDate) {
        paymentInputs.expiryDate.addEventListener('input', function() {
            formatExpiryDate(this);
        });
    }
    
    // CVV validation
    if (paymentInputs.cvv) {
        paymentInputs.cvv.addEventListener('input', function() {
            this.value = this.value.replace(/[^0-9]/g, '');
            if (this.value.length > 4) {
                this.value = this.value.slice(0, 4);
            }
        });
    }
}

/**
 * Handle payment method change
 */
function handlePaymentMethodChange() {
    const selectedMethod = document.querySelector('input[name="paymentMethod"]:checked').value;
    
    if (selectedMethod === 'credit') {
        if (creditCardDetails) creditCardDetails.style.display = 'block';
    } else {
        if (creditCardDetails) creditCardDetails.style.display = 'none';
    }
    
    // Update place order button based on method
    updatePlaceOrderButton(selectedMethod);
}

/**
 * Update place order button based on payment method
 */
function updatePlaceOrderButton(paymentMethod) {
    if (!placeOrderBtn) return;
    
    let buttonText = 'Place Order';
    let buttonClass = 'btn-orange';
    
    switch (paymentMethod) {
        case 'paypal':
            buttonText = 'Pay with PayPal';
            buttonClass = 'btn-warning';
            break;
        case 'applepay':
            buttonText = 'Pay with Apple Pay';
            buttonClass = 'btn-dark';
            break;
        default:
            buttonText = 'Place Order';
            buttonClass = 'btn-orange';
    }
    
    placeOrderBtn.className = `btn ${buttonClass} w-100 btn-lg`;
    placeOrderBtn.innerHTML = `<i class="fas fa-lock me-2"></i>${buttonText} ($${orderTotal.toFixed(2)})`;
}

/**
 * Handle same as billing checkbox
 */
function handleSameAsBilling() {
    // This would copy shipping address to billing address
    // Implementation depends on if you have separate billing fields
    if (this.checked) {
        console.log('Using shipping address for billing');
        // Copy shipping data to billing
        checkoutData.billing = { ...checkoutData.shipping };
    } else {
        checkoutData.billing = {};
    }
}

/**
 * Format card number with spaces
 */
function formatCardNumber(input) {
    let value = input.value.replace(/\s/g, '').replace(/[^0-9]/gi, '');
    let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
    input.value = formattedValue;
    
    // Detect card type
    detectCardType(value);
}

/**
 * Format expiry date as MM/YY
 */
function formatExpiryDate(input) {
    let value = input.value.replace(/\D/g, '');
    if (value.length >= 2) {
        value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    input.value = value;
}

/**
 * Detect and show card type
 */
function detectCardType(cardNumber) {
    const cardTypes = {
        visa: /^4/,
        mastercard: /^5[1-5]/,
        amex: /^3[47]/,
        discover: /^6(?:011|5)/
    };
    
    let detectedType = '';
    for (const [type, pattern] of Object.entries(cardTypes)) {
        if (pattern.test(cardNumber)) {
            detectedType = type;
            break;
        }
    }
    
    // Update UI to show detected card type
    updateCardTypeDisplay(detectedType);
}

/**
 * Update card type display
 */
function updateCardTypeDisplay(cardType) {
    const cardIcons = document.querySelectorAll('.card-icons i');
    cardIcons.forEach(icon => {
        icon.classList.remove('text-primary');
        if (icon.classList.contains(`fa-cc-${cardType}`)) {
            icon.classList.add('text-primary');
        }
    });
}

/**
 * Format phone number
 */
function formatPhoneNumber(input) {
    let value = input.value.replace(/\D/g, '');
    if (value.length >= 6) {
        value = value.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
    } else if (value.length >= 3) {
        value = value.replace(/(\d{3})(\d{3})/, '($1) $2');
    }
    input.value = value;
}

/**
 * Validate field
 */
function validateField(field) {
    const value = field.value.trim();
    let isValid = true;
    let errorMessage = '';
    
    if (field.hasAttribute('required') && !value) {
        isValid = false;
        errorMessage = 'This field is required';
    }
    
    if (isValid) {
        clearFieldError(field);
    } else {
        showFieldError(field, errorMessage);
    }
    
    return isValid;
}

/**
 * Validate email
 */
function validateEmail(field) {
    const email = field.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (email && !emailRegex.test(email)) {
        showFieldError(field, 'Please enter a valid email address');
        return false;
    } else {
        clearFieldError(field);
        return true;
    }
}

/**
 * Show field error
 */
function showFieldError(field, message) {
    clearFieldError(field);
    
    field.classList.add('is-invalid');
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'invalid-feedback';
    errorDiv.textContent = message;
    
    field.parentNode.appendChild(errorDiv);
}

/**
 * Clear field error
 */
function clearFieldError(field) {
    field.classList.remove('is-invalid');
    const existingError = field.parentNode.querySelector('.invalid-feedback');
    if (existingError) {
        existingError.remove();
    }
}

/**
 * Validate all form fields
 */
function validateAllFields() {
    let isValid = true;
    const requiredFields = document.querySelectorAll('[required]');
    
    requiredFields.forEach(field => {
        if (!validateField(field)) {
            isValid = false;
        }
    });
    
    // Validate email specifically
    if (shippingInputs.email && !validateEmail(shippingInputs.email)) {
        isValid = false;
    }
    
    // Validate payment fields if credit card is selected
    const selectedPayment = document.querySelector('input[name="paymentMethod"]:checked');
    if (selectedPayment && selectedPayment.value === 'credit') {
        Object.values(paymentInputs).forEach(field => {
            if (field && field.hasAttribute('required') && !validateField(field)) {
                isValid = false;
            }
        });
        
        // Validate card number length
        if (paymentInputs.cardNumber && paymentInputs.cardNumber.value.replace(/\s/g, '').length < 13) {
            showFieldError(paymentInputs.cardNumber, 'Card number is too short');
            isValid = false;
        }
        
        // Validate expiry date format
        if (paymentInputs.expiryDate && !/^\d{2}\/\d{2}$/.test(paymentInputs.expiryDate.value)) {
            showFieldError(paymentInputs.expiryDate, 'Invalid expiry date format');
            isValid = false;
        }
        
        // Validate CVV length
        if (paymentInputs.cvv && (paymentInputs.cvv.value.length < 3 || paymentInputs.cvv.value.length > 4)) {
            showFieldError(paymentInputs.cvv, 'CVV must be 3-4 digits');
            isValid = false;
        }
    }
    
    return isValid;
}

/**
 * Handle form submit
 */
function handleFormSubmit(e) {
    e.preventDefault();
    handlePlaceOrder();
}

/**
 * Handle place order
 */
function handlePlaceOrder(e) {
    if (e) e.preventDefault();
    
    // Validate form
    if (!validateAllFields()) {
        showNotification('Please fix the errors in the form', 'error');
        scrollToFirstError();
        return;
    }
    
    // Collect form data
    collectFormData();
    
    // Show loading state
    showOrderProcessing();
    
    // Simulate order processing
    processOrder();
}

/**
 * Collect form data
 */
function collectFormData() {
    // Collect shipping data
    checkoutData.shipping = {};
    Object.keys(shippingInputs).forEach(key => {
        const input = shippingInputs[key];
        if (input) {
            checkoutData.shipping[key] = input.value.trim();
        }
    });
    
    // Collect payment data
    const selectedPaymentMethod = document.querySelector('input[name="paymentMethod"]:checked');
    checkoutData.payment = {
        method: selectedPaymentMethod ? selectedPaymentMethod.value : 'credit'
    };
    
    if (checkoutData.payment.method === 'credit') {
        checkoutData.payment.cardNumber = paymentInputs.cardNumber ? paymentInputs.cardNumber.value.replace(/\s/g, '') : '';
        checkoutData.payment.expiryDate = paymentInputs.expiryDate ? paymentInputs.expiryDate.value : '';
        checkoutData.payment.cvv = paymentInputs.cvv ? paymentInputs.cvv.value : '';
        checkoutData.payment.cardName = paymentInputs.cardName ? paymentInputs.cardName.value.trim() : '';
    }
    
    // Collect order notes
    const orderNotesField = document.getElementById('orderNotes');
    checkoutData.orderNotes = orderNotesField ? orderNotesField.value.trim() : '';
}

/**
 * Show order processing state
 */
function showOrderProcessing() {
    if (placeOrderBtn) {
        placeOrderBtn.disabled = true;
        placeOrderBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Processing Order...';
    }
    
    // Disable form fields
    const formFields = document.querySelectorAll('input, select, textarea');
    formFields.forEach(field => {
        field.disabled = true;
    });
}

/**
 * Process order (simulate API call)
 */
function processOrder() {
    // Simulate processing time
    setTimeout(() => {
        // Generate order number
        const orderNumber = 'BZ' + Date.now().toString().slice(-6);
        
        // Create order object
        const order = {
            orderNumber: orderNumber,
            orderDate: new Date().toISOString(),
            items: cart,
            shipping: checkoutData.shipping,
            payment: {
                method: checkoutData.payment.method,
                // Don't store sensitive payment details
                lastFourDigits: checkoutData.payment.cardNumber ? checkoutData.payment.cardNumber.slice(-4) : null
            },
            totals: {
                subtotal: cart.reduce((total, item) => total + (item.price * item.quantity), 0),
                shipping: orderTotal - cart.reduce((total, item) => total + (item.price * item.quantity), 0) - (cart.reduce((total, item) => total + (item.price * item.quantity), 0) * 0.08),
                tax: cart.reduce((total, item) => total + (item.price * item.quantity), 0) * 0.08,
                total: orderTotal
            },
            status: 'confirmed',
            orderNotes: checkoutData.orderNotes
        };
        
        // Save order to localStorage
        saveOrder(order);
        
        // Clear cart
        clearCart();
        
        // Show success and redirect
        showOrderSuccess(order);
        
    }, 2000);
}

/**
 * Save order to localStorage
 */
function saveOrder(order) {
    let orders = JSON.parse(localStorage.getItem('bizzhussOrders')) || [];
    orders.unshift(order); // Add to beginning of array
    localStorage.setItem('bizzhussOrders', JSON.stringify(orders));
}

/**
 * Clear cart after successful order
 */
function clearCart() {
    localStorage.setItem('bizzhussCart', JSON.stringify([]));
    
    if (window.BizzhussApp && typeof window.BizzhussApp.clearCart === 'function') {
        window.BizzhussApp.clearCart();
    }
}

/**
 * Show order success
 */
function showOrderSuccess(order) {
    // Create success modal or redirect to success page
    const successModal = createOrderSuccessModal(order);
    document.body.appendChild(successModal);
    
    const modal = new bootstrap.Modal(successModal);
    modal.show();
    
    // Auto redirect after 5 seconds
    setTimeout(() => {
        window.location.href = `orders.html?order=${order.orderNumber}`;
    }, 5000);
}

/**
 * Create order success modal
 */
function createOrderSuccessModal(order) {
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.id = 'orderSuccessModal';
    modal.setAttribute('data-bs-backdrop', 'static');
    modal.setAttribute('data-bs-keyboard', 'false');
    
    modal.innerHTML = `
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-body text-center p-5">
                    <div class="success-icon mb-4">
                        <i class="fas fa-check-circle fa-4x text-success"></i>
                    </div>
                    <h3 class="mb-3">Order Placed Successfully!</h3>
                    <p class="text-muted mb-4">Thank you for your order. We'll send you a confirmation email shortly.</p>
                    
                    <div class="order-details bg-light p-3 rounded mb-4">
                        <div class="row">
                            <div class="col-6">
                                <strong>Order Number:</strong><br>
                                <span class="text-orange">#${order.orderNumber}</span>
                            </div>
                            <div class="col-6">
                                <strong>Total Amount:</strong><br>
                                <span class="text-success">$${order.totals.total.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="d-flex gap-3 justify-content-center">
                        <a href="orders.html?order=${order.orderNumber}" class="btn btn-orange">
                            <i class="fas fa-eye me-2"></i>View Order
                        </a>
                        <a href="shop.html" class="btn btn-outline-secondary">
                            <i class="fas fa-shopping-cart me-2"></i>Continue Shopping
                        </a>
                    </div>
                    
                    <p class="small text-muted mt-3">Redirecting to order details in <span id="countdown">5</span> seconds...</p>
                </div>
            </div>
        </div>
    `;
    
    // Start countdown
    let countdown = 5;
    const countdownElement = modal.querySelector('#countdown');
    const countdownInterval = setInterval(() => {
        countdown--;
        if (countdownElement) {
            countdownElement.textContent = countdown;
        }
        if (countdown <= 0) {
            clearInterval(countdownInterval);
        }
    }, 1000);
    
    return modal;
}

/**
 * Apply discount code
 */
function applyDiscountCode() {
    const discountCode = discountCodeInput.value.trim();
    
    if (!discountCode) {
        showNotification('Please enter a discount code', 'warning');
        return;
    }
    
    // Simulate discount code validation
    const validDiscounts = {
        'SAVE10': { discount: 0.10, type: 'percentage', description: '10% off your order' },
        'WELCOME15': { discount: 0.15, type: 'percentage', description: '15% off for new customers' },
        'FREE10': { discount: 10.00, type: 'fixed', description: '$10 off your order' }
    };
    
    const discount = validDiscounts[discountCode.toUpperCase()];
    
    if (!discount) {
        showNotification('Invalid discount code', 'error');
        return;
    }
    
    // Apply discount
    let discountAmount = 0;
    if (discount.type === 'percentage') {
        discountAmount = orderTotal * discount.discount;
    } else {
        discountAmount = discount.discount;
    }
    
    orderTotal -= discountAmount;
    
    // Update display
    const totalElement = document.querySelector('.price-breakdown .fw-bold span:last-child');
    if (totalElement) {
        totalElement.textContent = `$${orderTotal.toFixed(2)}`;
    }
    
    // Show discount row
    const priceBreakdown = document.querySelector('.price-breakdown');
    if (priceBreakdown) {
        const discountRow = document.createElement('div');
        discountRow.className = 'd-flex justify-content-between mb-2 text-success';
        discountRow.innerHTML = `
            <span>Discount (${discountCode.toUpperCase()})</span>
            <span>-$${discountAmount.toFixed(2)}</span>
        `;
        priceBreakdown.insertBefore(discountRow, priceBreakdown.lastElementChild);
    }
    
    // Update place order button
    if (placeOrderBtn) {
        const selectedPayment = document.querySelector('input[name="paymentMethod"]:checked');
        const paymentMethod = selectedPayment ? selectedPayment.value : 'credit';
        updatePlaceOrderButton(paymentMethod);
    }
    
    // Disable discount input
    discountCodeInput.disabled = true;
    applyDiscountBtn.disabled = true;
    applyDiscountBtn.innerHTML = '<i class="fas fa-check me-1"></i>Applied';
    
    showNotification(`Discount applied: ${discount.description}`, 'success');
}

/**
 * Scroll to first error
 */
function scrollToFirstError() {
    const firstError = document.querySelector('.is-invalid');
    if (firstError) {
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstError.focus();
    }
}

/**
 * Load saved addresses (from localStorage or user account)
 */
function loadSavedAddresses() {
    // This would typically load from user's saved addresses
    // For now, we'll just prefill with demo data if no existing data
    const savedAddress = localStorage.getItem('bizzhussDefaultAddress');
    if (savedAddress) {
        try {
            const addressData = JSON.parse(savedAddress);
            Object.keys(addressData).forEach(key => {
                if (shippingInputs[key]) {
                    shippingInputs[key].value = addressData[key];
                }
            });
        } catch (e) {
            console.warn('Could not load saved address');
        }
    }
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

// Initialize payment method on load
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        const defaultPayment = document.querySelector('input[name="paymentMethod"]:checked');
        if (defaultPayment) {
            handlePaymentMethodChange();
        }
    }, 100);
});