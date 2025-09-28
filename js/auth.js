/**
 * Authentication JavaScript
 * Handles user authentication, registration, profile management, and session handling
 */

// Authentication state
let authState = {
    isAuthenticated: false,
    user: null,
    token: null,
    loginAttempts: 0,
    lastAttempt: null
};

// DOM Elements
const loginModal = document.getElementById('loginModal');
const registerModal = document.getElementById('registerModal');
const profileModal = document.getElementById('profileModal');
const forgotPasswordModal = document.getElementById('forgotPasswordModal');

// Forms
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const profileForm = document.getElementById('profileForm');
const forgotPasswordForm = document.getElementById('forgotPasswordForm');
const changePasswordForm = document.getElementById('changePasswordForm');

// Buttons and links
const loginBtn = document.getElementById('loginBtn');
const registerBtn = document.getElementById('registerBtn');
const logoutBtn = document.getElementById('logoutBtn');
const profileBtn = document.getElementById('profileBtn');
const userNameDisplay = document.getElementById('userNameDisplay');

// Initialize authentication system
document.addEventListener('DOMContentLoaded', function() {
    initializeAuth();
    setupEventListeners();
    checkAuthState();
    setupPasswordToggle();
    setupFormValidation();
});

/**
 * Initialize authentication system
 */
function initializeAuth() {
    // Load auth state from localStorage
    const savedAuth = localStorage.getItem('bizzhussAuth');
    if (savedAuth) {
        try {
            const parsedAuth = JSON.parse(savedAuth);
            if (isValidAuthToken(parsedAuth.token)) {
                authState = parsedAuth;
                updateAuthUI();
            } else {
                clearAuthState();
            }
        } catch (e) {
            clearAuthState();
        }
    }
    
    // Check for session timeout
    checkSessionTimeout();
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
    // Login form
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Register form
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
    
    // Profile form
    if (profileForm) {
        profileForm.addEventListener('submit', handleProfileUpdate);
    }
    
    // Forgot password form
    if (forgotPasswordForm) {
        forgotPasswordForm.addEventListener('submit', handleForgotPassword);
    }
    
    // Change password form
    if (changePasswordForm) {
        changePasswordForm.addEventListener('submit', handleChangePassword);
    }
    
    // Auth buttons
    if (loginBtn) {
        loginBtn.addEventListener('click', showLoginModal);
    }
    
    if (registerBtn) {
        registerBtn.addEventListener('click', showRegisterModal);
    }
    
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
    
    if (profileBtn) {
        profileBtn.addEventListener('click', showProfileModal);
    }
    
    // Modal events
    if (loginModal) {
        loginModal.addEventListener('hidden.bs.modal', clearLoginForm);
    }
    
    if (registerModal) {
        registerModal.addEventListener('hidden.bs.modal', clearRegisterForm);
    }
    
    // Social login buttons
    setupSocialLogin();
    
    // Auto logout on tab close
    window.addEventListener('beforeunload', function() {
        updateLastActivity();
    });
    
    // Activity tracking
    document.addEventListener('click', updateLastActivity);
    document.addEventListener('keypress', updateLastActivity);
}

/**
 * Handle login
 */
async function handleLogin(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const email = formData.get('email').trim();
    const password = formData.get('password');
    const rememberMe = formData.get('rememberMe');
    
    // Validate input
    if (!email || !password) {
        showAuthError('Please fill in all fields');
        return;
    }
    
    if (!isValidEmail(email)) {
        showAuthError('Please enter a valid email address');
        return;
    }
    
    // Check login attempts
    if (isLoginBlocked()) {
        showAuthError('Too many login attempts. Please try again later.');
        return;
    }
    
    // Show loading state
    showLoginLoading(true);
    
    try {
        // Simulate API login
        const loginResult = await simulateLogin(email, password);
        
        if (loginResult.success) {
            // Successful login
            authState = {
                isAuthenticated: true,
                user: loginResult.user,
                token: loginResult.token,
                loginAttempts: 0,
                lastAttempt: null,
                rememberMe: rememberMe,
                lastActivity: Date.now()
            };
            
            saveAuthState();
            updateAuthUI();
            hideLoginModal();
            
            showNotification(`Welcome back, ${loginResult.user.firstName}!`, 'success');
            
            // Redirect if needed
            const redirectUrl = sessionStorage.getItem('authRedirect');
            if (redirectUrl) {
                sessionStorage.removeItem('authRedirect');
                window.location.href = redirectUrl;
            }
            
        } else {
            // Failed login
            handleLoginFailure();
            showAuthError(loginResult.message || 'Invalid email or password');
        }
        
    } catch (error) {
        console.error('Login error:', error);
        showAuthError('Login failed. Please try again.');
    } finally {
        showLoginLoading(false);
    }
}

/**
 * Handle register
 */
async function handleRegister(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const userData = {
        firstName: formData.get('firstName').trim(),
        lastName: formData.get('lastName').trim(),
        email: formData.get('email').trim(),
        password: formData.get('password'),
        confirmPassword: formData.get('confirmPassword'),
        acceptTerms: formData.get('acceptTerms')
    };
    
    // Validate registration data
    const validation = validateRegistration(userData);
    if (!validation.isValid) {
        showAuthError(validation.message);
        return;
    }
    
    // Show loading state
    showRegisterLoading(true);
    
    try {
        // Simulate API registration
        const registerResult = await simulateRegister(userData);
        
        if (registerResult.success) {
            // Successful registration
            hideRegisterModal();
            showNotification('Registration successful! Please check your email for verification.', 'success');
            
            // Auto-login or show login modal
            setTimeout(() => {
                showLoginModal();
            }, 1000);
            
        } else {
            showAuthError(registerResult.message || 'Registration failed');
        }
        
    } catch (error) {
        console.error('Registration error:', error);
        showAuthError('Registration failed. Please try again.');
    } finally {
        showRegisterLoading(false);
    }
}

/**
 * Handle profile update
 */
async function handleProfileUpdate(event) {
    event.preventDefault();
    
    if (!authState.isAuthenticated) {
        showAuthError('You must be logged in to update your profile');
        return;
    }
    
    const formData = new FormData(event.target);
    const updateData = {
        firstName: formData.get('firstName').trim(),
        lastName: formData.get('lastName').trim(),
        email: formData.get('email').trim(),
        phone: formData.get('phone').trim(),
        dateOfBirth: formData.get('dateOfBirth'),
        address: formData.get('address').trim(),
        city: formData.get('city').trim(),
        state: formData.get('state').trim(),
        zipCode: formData.get('zipCode').trim()
    };
    
    // Show loading state
    showProfileLoading(true);
    
    try {
        // Simulate API update
        const updateResult = await simulateProfileUpdate(updateData);
        
        if (updateResult.success) {
            // Update local user data
            authState.user = { ...authState.user, ...updateData };
            saveAuthState();
            updateAuthUI();
            
            showNotification('Profile updated successfully!', 'success');
            hideProfileModal();
            
        } else {
            showAuthError(updateResult.message || 'Profile update failed');
        }
        
    } catch (error) {
        console.error('Profile update error:', error);
        showAuthError('Profile update failed. Please try again.');
    } finally {
        showProfileLoading(false);
    }
}

/**
 * Handle forgot password
 */
async function handleForgotPassword(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const email = formData.get('email').trim();
    
    if (!email || !isValidEmail(email)) {
        showAuthError('Please enter a valid email address');
        return;
    }
    
    // Show loading state
    showForgotPasswordLoading(true);
    
    try {
        // Simulate API call
        await simulateForgotPassword(email);
        
        hideForgotPasswordModal();
        showNotification('Password reset instructions have been sent to your email.', 'success');
        
    } catch (error) {
        console.error('Forgot password error:', error);
        showAuthError('Failed to send reset email. Please try again.');
    } finally {
        showForgotPasswordLoading(false);
    }
}

/**
 * Handle change password
 */
async function handleChangePassword(event) {
    event.preventDefault();
    
    if (!authState.isAuthenticated) {
        showAuthError('You must be logged in to change your password');
        return;
    }
    
    const formData = new FormData(event.target);
    const passwordData = {
        currentPassword: formData.get('currentPassword'),
        newPassword: formData.get('newPassword'),
        confirmPassword: formData.get('confirmPassword')
    };
    
    // Validate passwords
    if (passwordData.newPassword !== passwordData.confirmPassword) {
        showAuthError('New passwords do not match');
        return;
    }
    
    if (!isValidPassword(passwordData.newPassword)) {
        showAuthError('Password must be at least 8 characters long and contain uppercase, lowercase, number and special character');
        return;
    }
    
    try {
        // Simulate API call
        const result = await simulateChangePassword(passwordData);
        
        if (result.success) {
            showNotification('Password changed successfully!', 'success');
            event.target.reset();
        } else {
            showAuthError(result.message || 'Failed to change password');
        }
        
    } catch (error) {
        console.error('Change password error:', error);
        showAuthError('Failed to change password. Please try again.');
    }
}

/**
 * Handle logout
 */
function handleLogout() {
    // Clear auth state
    clearAuthState();
    
    // Update UI
    updateAuthUI();
    
    // Clear any sensitive data
    clearSensitiveData();
    
    // Show notification
    showNotification('You have been logged out successfully', 'info');
    
    // Redirect to home if on protected page
    if (isProtectedPage()) {
        window.location.href = 'index.html';
    }
}

/**
 * Simulate login API call
 */
async function simulateLogin(email, password) {
    return new Promise((resolve) => {
        setTimeout(() => {
            // Simulate different users
            const users = {
                'user@bizzhuss.com': {
                    id: 'user_1',
                    firstName: 'John',
                    lastName: 'Smith',
                    email: 'user@bizzhuss.com',
                    role: 'customer',
                    avatar: 'https://via.placeholder.com/80x80',
                    verified: true
                },
                'vendor@bizzhuss.com': {
                    id: 'vendor_1',
                    firstName: 'Jane',
                    lastName: 'Doe',
                    email: 'vendor@bizzhuss.com',
                    role: 'vendor',
                    avatar: 'https://via.placeholder.com/80x80',
                    verified: true
                },
                'admin@bizzhuss.com': {
                    id: 'admin_1',
                    firstName: 'Admin',
                    lastName: 'User',
                    email: 'admin@bizzhuss.com',
                    role: 'admin',
                    avatar: 'https://via.placeholder.com/80x80',
                    verified: true
                }
            };
            
            const user = users[email];
            if (user && password === 'password123') {
                resolve({
                    success: true,
                    user: user,
                    token: generateAuthToken(),
                    expiresIn: 3600000 // 1 hour
                });
            } else {
                resolve({
                    success: false,
                    message: 'Invalid email or password'
                });
            }
        }, 1000); // Simulate network delay
    });
}

/**
 * Simulate register API call
 */
async function simulateRegister(userData) {
    return new Promise((resolve) => {
        setTimeout(() => {
            // Check if email already exists (simulate)
            const existingEmails = ['existing@bizzhuss.com'];
            
            if (existingEmails.includes(userData.email)) {
                resolve({
                    success: false,
                    message: 'Email address is already registered'
                });
            } else {
                resolve({
                    success: true,
                    message: 'Registration successful'
                });
            }
        }, 1000);
    });
}

/**
 * Simulate profile update API call
 */
async function simulateProfileUpdate(updateData) {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                success: true,
                user: updateData
            });
        }, 800);
    });
}

/**
 * Simulate forgot password API call
 */
async function simulateForgotPassword(email) {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({ success: true });
        }, 1000);
    });
}

/**
 * Simulate change password API call
 */
async function simulateChangePassword(passwordData) {
    return new Promise((resolve) => {
        setTimeout(() => {
            // Simulate current password validation
            if (passwordData.currentPassword === 'password123') {
                resolve({ success: true });
            } else {
                resolve({
                    success: false,
                    message: 'Current password is incorrect'
                });
            }
        }, 800);
    });
}

/**
 * Validate registration data
 */
function validateRegistration(userData) {
    if (!userData.firstName || !userData.lastName) {
        return { isValid: false, message: 'Please enter your full name' };
    }
    
    if (!userData.email || !isValidEmail(userData.email)) {
        return { isValid: false, message: 'Please enter a valid email address' };
    }
    
    if (!userData.password || userData.password.length < 8) {
        return { isValid: false, message: 'Password must be at least 8 characters long' };
    }
    
    if (userData.password !== userData.confirmPassword) {
        return { isValid: false, message: 'Passwords do not match' };
    }
    
    if (!userData.acceptTerms) {
        return { isValid: false, message: 'You must accept the terms and conditions' };
    }
    
    if (!isValidPassword(userData.password)) {
        return { 
            isValid: false, 
            message: 'Password must contain at least one uppercase letter, lowercase letter, number, and special character' 
        };
    }
    
    return { isValid: true };
}

/**
 * Validate email format
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Validate password strength
 */
function isValidPassword(password) {
    // At least 8 characters, 1 uppercase, 1 lowercase, 1 number, 1 special character
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return passwordRegex.test(password);
}

/**
 * Check if login is blocked due to too many attempts
 */
function isLoginBlocked() {
    if (authState.loginAttempts >= 5) {
        const timeDiff = Date.now() - (authState.lastAttempt || 0);
        return timeDiff < 300000; // 5 minutes
    }
    return false;
}

/**
 * Handle login failure
 */
function handleLoginFailure() {
    authState.loginAttempts = (authState.loginAttempts || 0) + 1;
    authState.lastAttempt = Date.now();
    
    if (authState.loginAttempts >= 5) {
        showAuthError('Account temporarily locked due to multiple failed attempts');
    }
}

/**
 * Generate authentication token
 */
function generateAuthToken() {
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(2);
    return btoa(`bizzhuss_${timestamp}_${randomStr}`);
}

/**
 * Validate auth token
 */
function isValidAuthToken(token) {
    if (!token) return false;
    
    try {
        const decoded = atob(token);
        const parts = decoded.split('_');
        const timestamp = parseInt(parts[1]);
        const maxAge = authState.rememberMe ? 2592000000 : 3600000; // 30 days or 1 hour
        
        return (Date.now() - timestamp) < maxAge;
    } catch {
        return false;
    }
}

/**
 * Save auth state to localStorage
 */
function saveAuthState() {
    const stateToSave = {
        ...authState,
        timestamp: Date.now()
    };
    
    if (authState.rememberMe) {
        localStorage.setItem('bizzhussAuth', JSON.stringify(stateToSave));
    } else {
        sessionStorage.setItem('bizzhussAuth', JSON.stringify(stateToSave));
    }
}

/**
 * Clear auth state
 */
function clearAuthState() {
    authState = {
        isAuthenticated: false,
        user: null,
        token: null,
        loginAttempts: 0,
        lastAttempt: null
    };
    
    localStorage.removeItem('bizzhussAuth');
    sessionStorage.removeItem('bizzhussAuth');
}

/**
 * Update authentication UI
 */
function updateAuthUI() {
    const isAuth = authState.isAuthenticated;
    const user = authState.user;
    
    // Show/hide auth elements
    const authElements = document.querySelectorAll('.auth-required');
    const guestElements = document.querySelectorAll('.guest-only');
    
    authElements.forEach(el => {
        el.style.display = isAuth ? 'block' : 'none';
    });
    
    guestElements.forEach(el => {
        el.style.display = isAuth ? 'none' : 'block';
    });
    
    // Update user display
    if (isAuth && user) {
        if (userNameDisplay) {
            userNameDisplay.textContent = `${user.firstName} ${user.lastName}`;
        }
        
        // Update avatar if exists
        const userAvatar = document.getElementById('userAvatar');
        if (userAvatar && user.avatar) {
            userAvatar.src = user.avatar;
        }
        
        // Update role-specific elements
        updateRoleBasedUI(user.role);
    }
    
    // Update cart count for authenticated users
    if (isAuth) {
        updateCartDisplay();
        loadUserPreferences();
    }
}

/**
 * Update UI based on user role
 */
function updateRoleBasedUI(role) {
    const adminElements = document.querySelectorAll('.admin-only');
    const vendorElements = document.querySelectorAll('.vendor-only');
    const customerElements = document.querySelectorAll('.customer-only');
    
    adminElements.forEach(el => {
        el.style.display = role === 'admin' ? 'block' : 'none';
    });
    
    vendorElements.forEach(el => {
        el.style.display = role === 'vendor' ? 'block' : 'none';
    });
    
    customerElements.forEach(el => {
        el.style.display = role === 'customer' ? 'block' : 'none';
    });
}

/**
 * Check authentication state
 */
function checkAuthState() {
    // Check for protected pages
    if (isProtectedPage() && !authState.isAuthenticated) {
        sessionStorage.setItem('authRedirect', window.location.href);
        showLoginModal();
    }
}

/**
 * Check if current page requires authentication
 */
function isProtectedPage() {
    const protectedPaths = ['/checkout.html', '/profile.html', '/orders.html', '/admin/', '/vendor/'];
    const currentPath = window.location.pathname;
    
    return protectedPaths.some(path => currentPath.includes(path));
}

/**
 * Check session timeout
 */
function checkSessionTimeout() {
    if (authState.isAuthenticated) {
        const lastActivity = authState.lastActivity || Date.now();
        const timeoutDuration = 1800000; // 30 minutes
        
        if (Date.now() - lastActivity > timeoutDuration) {
            handleLogout();
            showNotification('Your session has expired. Please log in again.', 'warning');
        }
    }
    
    // Set interval to check periodically
    setInterval(() => {
        if (authState.isAuthenticated && authState.lastActivity) {
            const inactiveTime = Date.now() - authState.lastActivity;
            const warningTime = 1500000; // 25 minutes
            const timeoutTime = 1800000; // 30 minutes
            
            if (inactiveTime > timeoutTime) {
                handleLogout();
                showNotification('Your session has expired. Please log in again.', 'warning');
            } else if (inactiveTime > warningTime) {
                showSessionWarning();
            }
        }
    }, 60000); // Check every minute
}

/**
 * Update last activity timestamp
 */
function updateLastActivity() {
    if (authState.isAuthenticated) {
        authState.lastActivity = Date.now();
        saveAuthState();
    }
}

/**
 * Show session warning
 */
function showSessionWarning() {
    const remainingTime = Math.ceil((1800000 - (Date.now() - authState.lastActivity)) / 60000);
    showNotification(`Your session will expire in ${remainingTime} minutes. Click anywhere to extend.`, 'warning');
}

/**
 * Setup password toggle functionality
 */
function setupPasswordToggle() {
    const toggleButtons = document.querySelectorAll('.password-toggle');
    
    toggleButtons.forEach(button => {
        button.addEventListener('click', function() {
            const input = this.previousElementSibling;
            const icon = this.querySelector('i');
            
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
}

/**
 * Setup form validation
 */
function setupFormValidation() {
    const forms = document.querySelectorAll('.needs-validation');
    
    forms.forEach(form => {
        form.addEventListener('submit', function(event) {
            if (!form.checkValidity()) {
                event.preventDefault();
                event.stopPropagation();
            }
            form.classList.add('was-validated');
        });
    });
    
    // Real-time password strength indicator
    const passwordInputs = document.querySelectorAll('input[type="password"]');
    passwordInputs.forEach(input => {
        if (input.name === 'password' || input.name === 'newPassword') {
            input.addEventListener('input', function() {
                showPasswordStrength(this);
            });
        }
    });
}

/**
 * Show password strength indicator
 */
function showPasswordStrength(input) {
    const password = input.value;
    const strengthIndicator = input.parentNode.querySelector('.password-strength');
    
    if (!strengthIndicator) return;
    
    let strength = 0;
    let feedback = [];
    
    if (password.length >= 8) strength++;
    else feedback.push('At least 8 characters');
    
    if (/[A-Z]/.test(password)) strength++;
    else feedback.push('Uppercase letter');
    
    if (/[a-z]/.test(password)) strength++;
    else feedback.push('Lowercase letter');
    
    if (/\d/.test(password)) strength++;
    else feedback.push('Number');
    
    if (/[@$!%*?&]/.test(password)) strength++;
    else feedback.push('Special character');
    
    const strengthLevels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
    const strengthColors = ['danger', 'warning', 'info', 'primary', 'success'];
    
    strengthIndicator.className = `password-strength text-${strengthColors[strength]}`;
    strengthIndicator.textContent = strengthLevels[strength];
    
    if (feedback.length > 0 && password.length > 0) {
        strengthIndicator.textContent += ` (Missing: ${feedback.join(', ')})`;
    }
}

/**
 * Setup social login
 */
function setupSocialLogin() {
    const socialButtons = document.querySelectorAll('.social-login-btn');
    
    socialButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const provider = this.dataset.provider;
            handleSocialLogin(provider);
        });
    });
}

/**
 * Handle social login
 */
function handleSocialLogin(provider) {
    showNotification(`${provider} login is not implemented in demo mode`, 'info');
    
    // In a real implementation, this would integrate with OAuth providers
    // Example for Google OAuth:
    // window.location.href = '/auth/google';
}

/**
 * Modal helper functions
 */
function showLoginModal() {
    if (loginModal) {
        const modal = new bootstrap.Modal(loginModal);
        modal.show();
    }
}

function hideLoginModal() {
    if (loginModal) {
        const modal = bootstrap.Modal.getInstance(loginModal);
        if (modal) modal.hide();
    }
}

function showRegisterModal() {
    if (registerModal) {
        const modal = new bootstrap.Modal(registerModal);
        modal.show();
    }
}

function hideRegisterModal() {
    if (registerModal) {
        const modal = bootstrap.Modal.getInstance(registerModal);
        if (modal) modal.hide();
    }
}

function showProfileModal() {
    if (profileModal && authState.user) {
        // Pre-populate form with user data
        populateProfileForm();
        const modal = new bootstrap.Modal(profileModal);
        modal.show();
    }
}

function hideProfileModal() {
    if (profileModal) {
        const modal = bootstrap.Modal.getInstance(profileModal);
        if (modal) modal.hide();
    }
}

function showForgotPasswordModal() {
    if (forgotPasswordModal) {
        const modal = new bootstrap.Modal(forgotPasswordModal);
        modal.show();
    }
}

function hideForgotPasswordModal() {
    if (forgotPasswordModal) {
        const modal = bootstrap.Modal.getInstance(forgotPasswordModal);
        if (modal) modal.hide();
    }
}

/**
 * Populate profile form with user data
 */
function populateProfileForm() {
    if (!profileForm || !authState.user) return;
    
    const user = authState.user;
    const formElements = profileForm.elements;
    
    if (formElements.firstName) formElements.firstName.value = user.firstName || '';
    if (formElements.lastName) formElements.lastName.value = user.lastName || '';
    if (formElements.email) formElements.email.value = user.email || '';
    if (formElements.phone) formElements.phone.value = user.phone || '';
    if (formElements.dateOfBirth) formElements.dateOfBirth.value = user.dateOfBirth || '';
    if (formElements.address) formElements.address.value = user.address || '';
    if (formElements.city) formElements.city.value = user.city || '';
    if (formElements.state) formElements.state.value = user.state || '';
    if (formElements.zipCode) formElements.zipCode.value = user.zipCode || '';
}

/**
 * Loading state functions
 */
function showLoginLoading(show) {
    const submitBtn = loginForm?.querySelector('[type="submit"]');
    if (submitBtn) {
        if (show) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Signing In...';
        } else {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fas fa-sign-in-alt me-2"></i>Sign In';
        }
    }
}

function showRegisterLoading(show) {
    const submitBtn = registerForm?.querySelector('[type="submit"]');
    if (submitBtn) {
        if (show) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Creating Account...';
        } else {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fas fa-user-plus me-2"></i>Create Account';
        }
    }
}

function showProfileLoading(show) {
    const submitBtn = profileForm?.querySelector('[type="submit"]');
    if (submitBtn) {
        if (show) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Updating...';
        } else {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fas fa-save me-2"></i>Update Profile';
        }
    }
}

function showForgotPasswordLoading(show) {
    const submitBtn = forgotPasswordForm?.querySelector('[type="submit"]');
    if (submitBtn) {
        if (show) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Sending...';
        } else {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fas fa-paper-plane me-2"></i>Send Reset Link';
        }
    }
}

/**
 * Clear form functions
 */
function clearLoginForm() {
    if (loginForm) {
        loginForm.reset();
        loginForm.classList.remove('was-validated');
        clearFormErrors(loginForm);
    }
}

function clearRegisterForm() {
    if (registerForm) {
        registerForm.reset();
        registerForm.classList.remove('was-validated');
        clearFormErrors(registerForm);
    }
}

function clearFormErrors(form) {
    const errorElements = form.querySelectorAll('.invalid-feedback, .auth-error');
    errorElements.forEach(el => el.remove());
}

/**
 * Show authentication error
 */
function showAuthError(message) {
    showNotification(message, 'error');
}

/**
 * Clear sensitive data
 */
function clearSensitiveData() {
    // Clear any cached sensitive information
    sessionStorage.removeItem('checkoutData');
    sessionStorage.removeItem('paymentInfo');
    
    // Clear any temporary tokens
    localStorage.removeItem('tempToken');
}

/**
 * Update cart display for authenticated users
 */
function updateCartDisplay() {
    // This would sync with the main cart functionality
    if (window.BizzhussApp && typeof window.BizzhussApp.syncCartWithUser === 'function') {
        window.BizzhussApp.syncCartWithUser(authState.user);
    }
}

/**
 * Load user preferences
 */
function loadUserPreferences() {
    if (authState.user) {
        // Load saved preferences like theme, language, etc.
        const savedPrefs = localStorage.getItem(`userPrefs_${authState.user.id}`);
        if (savedPrefs) {
            try {
                const prefs = JSON.parse(savedPrefs);
                applyUserPreferences(prefs);
            } catch (e) {
                console.warn('Could not load user preferences');
            }
        }
    }
}

/**
 * Apply user preferences
 */
function applyUserPreferences(prefs) {
    // Apply theme, language, or other user-specific settings
    if (prefs.theme) {
        document.body.setAttribute('data-theme', prefs.theme);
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
        notification.className = `alert alert-${type === 'error' ? 'danger' : type} alert-dismissible fade show position-fixed notification-toast`;
        notification.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
        notification.innerHTML = `
            <div class="d-flex align-items-center">
                <i class="fas fa-${getNotificationIcon(type)} me-2"></i>
                <span>${message}</span>
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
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

// Export authentication functions for global use
window.BizzhussAuth = {
    isAuthenticated: () => authState.isAuthenticated,
    getUser: () => authState.user,
    getToken: () => authState.token,
    login: handleLogin,
    logout: handleLogout,
    register: handleRegister,
    updateProfile: handleProfileUpdate,
    showLoginModal,
    showRegisterModal,
    showProfileModal,
    requireAuth: () => {
        if (!authState.isAuthenticated) {
            showLoginModal();
            return false;
        }
        return true;
    }
};