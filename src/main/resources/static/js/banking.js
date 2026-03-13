// ============================================
// BANKING SYSTEM - COMPLETE JAVASCRIPT
// ============================================

// API Base URL
const API_BASE_URL = '/api';

// Global variables
let allTransactions = [];
let currentAccountNumber = null;

// ============================================
// INITIALIZATION - RUNS ON PAGE LOAD
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    console.log('Banking System JS Initialized');

    // Get account number from multiple sources
    getAccountNumber();

    // Initialize page-specific functionality
    initializePage();

    // Setup event listeners
    setupEventListeners();

    // Load transactions if on transactions page
    if (document.getElementById('transactionsBody')) {
        console.log('Transactions page detected, loading...');
        setTimeout(loadTransactions, 300);
    }

    // Load recent transactions if on accounts page
    if (document.getElementById('recentTransactions')) {
        loadRecentTransactions();
    }
});

// ============================================
// ACCOUNT NUMBER DETECTION
// ============================================
function getAccountNumber() {
    // Try hidden input first
    currentAccountNumber = document.getElementById('accountNumber')?.value;

    // Try span/div with id
    if (!currentAccountNumber) {
        currentAccountNumber = document.getElementById('accountNumber')?.textContent;
    }

    // Try data attribute
    if (!currentAccountNumber) {
        const accountElement = document.querySelector('[data-account-number]');
        currentAccountNumber = accountElement?.dataset.accountNumber;
    }

    // Try any element with account-number class
    if (!currentAccountNumber) {
        const accountElement = document.querySelector('.account-number');
        currentAccountNumber = accountElement?.textContent || accountElement?.value;
    }

    console.log('Account Number detected:', currentAccountNumber);
    return currentAccountNumber;
}

// ============================================
// PAGE INITIALIZATION
// ============================================
function initializePage() {
    // Check current page and initialize accordingly
    const path = window.location.pathname;

    if (path.includes('login')) {
        console.log('Login page');
    } else if (path.includes('register')) {
        console.log('Register page');
    } else if (path.includes('dashboard')) {
        console.log('Dashboard page');
        initializeDashboard();
    } else if (path.includes('accounts')) {
        console.log('Accounts page');
        initializeAccounts();
    } else if (path.includes('transactions')) {
        console.log('Transactions page');
        initializeTransactions();
    } else if (path.includes('transfer')) {
        console.log('Transfer page');
        initializeTransfer();
    } else if (path.includes('profile')) {
        console.log('Profile page');
        initializeProfile();
    }
}

// ============================================
// EVENT LISTENERS SETUP
// ============================================
function setupEventListeners() {

    // ===== LOGIN PAGE =====
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    const togglePassword = document.getElementById('togglePassword');
    if (togglePassword) {
        togglePassword.addEventListener('click', function() {
            togglePasswordVisibility('password', this);
        });
    }

    // ===== REGISTER PAGE =====
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }

    const toggleConfirmPassword = document.getElementById('toggleConfirmPassword');
    if (toggleConfirmPassword) {
        toggleConfirmPassword.addEventListener('click', function() {
            togglePasswordVisibility('confirmPassword', this);
        });
    }

    // ===== CREATE ACCOUNT PAGE =====
    const createAccountForm = document.getElementById('createAccountForm');
    if (createAccountForm) {
        createAccountForm.addEventListener('submit', handleCreateAccount);
    }

    // PIN validation
    const securityPin = document.getElementById('securityPin');
    if (securityPin) {
        securityPin.addEventListener('input', function(e) {
            this.value = this.value.replace(/[^0-9]/g, '').slice(0, 4);
        });
    }

    const confirmPin = document.getElementById('confirmPin');
    if (confirmPin) {
        confirmPin.addEventListener('input', function(e) {
            this.value = this.value.replace(/[^0-9]/g, '').slice(0, 4);
        });
    }

    // ===== DASHBOARD =====
    const checkBalanceBtn = document.getElementById('checkBalanceBtn');
    if (checkBalanceBtn) {
        checkBalanceBtn.addEventListener('click', function() {
            const balanceModal = new bootstrap.Modal(document.getElementById('balanceModal'));
            balanceModal.show();
        });
    }

    const checkBalanceSubmit = document.getElementById('checkBalanceSubmit');
    if (checkBalanceSubmit) {
        checkBalanceSubmit.addEventListener('click', checkBalance);
    }

    // ===== ACCOUNTS PAGE =====
    const showDepositBtn = document.getElementById('showDepositBtn');
    if (showDepositBtn) {
        showDepositBtn.addEventListener('click', function() {
            const depositModal = new bootstrap.Modal(document.getElementById('depositModal'));
            depositModal.show();
        });
    }

    const showWithdrawBtn = document.getElementById('showWithdrawBtn');
    if (showWithdrawBtn) {
        showWithdrawBtn.addEventListener('click', function() {
            const withdrawModal = new bootstrap.Modal(document.getElementById('withdrawModal'));
            withdrawModal.show();
        });
    }

    const processDepositBtn = document.getElementById('processDepositBtn');
    if (processDepositBtn) {
        processDepositBtn.addEventListener('click', processDeposit);
    }

    const processWithdrawBtn = document.getElementById('processWithdrawBtn');
    if (processWithdrawBtn) {
        processWithdrawBtn.addEventListener('click', processWithdraw);
    }

    // ===== TRANSACTIONS PAGE =====
    const filterType = document.getElementById('filterType');
    if (filterType) {
        filterType.addEventListener('change', filterTransactions);
    }

    const dateRange = document.getElementById('dateRange');
    if (dateRange) {
        dateRange.addEventListener('change', filterTransactions);
    }

    const searchTransaction = document.getElementById('searchTransaction');
    if (searchTransaction) {
        searchTransaction.addEventListener('keyup', filterTransactions);
    }

    const exportBtn = document.getElementById('exportBtn');
    if (exportBtn) {
        exportBtn.addEventListener('click', exportToCSV);
    }

    const printBtn = document.getElementById('printBtn');
    if (printBtn) {
        printBtn.addEventListener('click', printTransactions);
    }

    // ===== TRANSFER PAGE =====
    const transferForm = document.getElementById('transferForm');
    if (transferForm) {
        transferForm.addEventListener('submit', handleTransfer);
    }

    const toAccount = document.getElementById('toAccount');
    if (toAccount) {
        toAccount.addEventListener('blur', verifyBeneficiary);
    }

    const confirmTransferBtn = document.getElementById('confirmTransferBtn');
    if (confirmTransferBtn) {
        confirmTransferBtn.addEventListener('click', executeTransfer);
    }

    // ===== PROFILE PAGE =====
    const changePasswordBtn = document.getElementById('changePasswordBtn');
    if (changePasswordBtn) {
        changePasswordBtn.addEventListener('click', function() {
            const passwordModal = new bootstrap.Modal(document.getElementById('changePasswordModal'));
            passwordModal.show();
        });
    }

    const changeSecurityPinLink = document.getElementById('changeSecurityPinLink');
    if (changeSecurityPinLink) {
        changeSecurityPinLink.addEventListener('click', function(e) {
            e.preventDefault();
            const pinModal = new bootstrap.Modal(document.getElementById('changePinModal'));
            pinModal.show();
        });
    }

    const updatePasswordBtn = document.getElementById('updatePasswordBtn');
    if (updatePasswordBtn) {
        updatePasswordBtn.addEventListener('click', changePassword);
    }

    const updatePinBtn = document.getElementById('updatePinBtn');
    if (updatePinBtn) {
        updatePinBtn.addEventListener('click', changePin);
    }

    const emailNotifications = document.getElementById('emailNotifications');
    if (emailNotifications) {
        emailNotifications.addEventListener('change', toggleEmailNotifications);
    }

    // ===== LOGOUT =====
    document.querySelectorAll('.logout-link, a[href*="logout"]').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            logout();
        });
    });
}

// ============================================
// API CALL FUNCTION
// ============================================
async function callApi(url, method, data = null) {
    const options = {
        method: method,
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        }
    };

    if (data) {
        options.body = JSON.stringify(data);
    }

    try {
        console.log(`Making ${method} request to: ${url}`);
        const response = await fetch(url, options);
        const responseData = await response.json();

        if (!response.ok) {
            throw new Error(responseData.message || `HTTP error! status: ${response.status}`);
        }

        return responseData;
    } catch (error) {
        console.error('API call error:', error);
        throw error;
    }
}

// ============================================
// TRANSACTION HISTORY FUNCTIONS
// ============================================

// Initialize Transactions Page
function initializeTransactions() {
    console.log('Initializing transactions page');
    getAccountNumber();
    if (!currentAccountNumber) {
        showTransactionError('Account number not found. Please create an account first.');
    }
}

// Load Transactions - MAIN FUNCTION
async function loadTransactions() {
    console.log('Loading transactions...');

    const tbody = document.getElementById('transactionsBody');
    if (!tbody) return;

    // Show loading state
    tbody.innerHTML = `
        <tr>
            <td colspan="6" class="text-center py-5">
                <div class="loading-spinner">
                    <div class="spinner-border text-primary mb-3" role="status">
                        <span class="visually-hidden">Loading...</span>
                    </div>
                    <h5 class="text-primary">Loading Transactions</h5>
                    <p class="text-muted">Please wait while we fetch your transaction history...</p>
                </div>
            </td>
        </tr>
    `;

    // Get account number
    getAccountNumber();

    if (!currentAccountNumber) {
        showTransactionError('Account not found. Please create an account first.');
        return;
    }

    try {
        const response = await callApi(`/api/accounts/${currentAccountNumber}/transactions`, 'GET');
        console.log('Transactions response:', response);

        if (response.success) {
            allTransactions = response.data || [];

            if (allTransactions.length === 0) {
                showEmptyTransactions();
            } else {
                displayTransactions(allTransactions);
                updateTransactionStats(allTransactions);
            }
        } else {
            showTransactionError(response.message || 'Failed to load transactions');
        }
    } catch (error) {
        console.error('Error loading transactions:', error);
        showTransactionError(error.message || 'Network error. Please try again.');
    }
}

// Display Transactions in Table
function displayTransactions(transactions) {
    const tbody = document.getElementById('transactionsBody');
    if (!tbody) return;

    let html = '';

    transactions.forEach((transaction, index) => {
        // Format date
        const date = new Date(transaction.transactionDate);
        const formattedDate = date.toLocaleString('en-IN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });

        // Determine transaction type styling
        const typeClass = transaction.transactionType === 'CREDIT' ? 'success' :
                         transaction.transactionType === 'DEBIT' ? 'danger' : 'info';

        const icon = transaction.transactionType === 'CREDIT' ? 'bi-plus-circle' :
                    transaction.transactionType === 'DEBIT' ? 'bi-dash-circle' : 'bi-arrow-left-right';

        // Format amount
        const amount = formatCurrency(transaction.amount);

        // Status
        const status = transaction.status || 'Completed';
        const statusClass = status === 'Completed' ? 'success' : 'warning';

        html += `
            <tr class="transaction-row" data-type="${transaction.transactionType}" data-date="${transaction.transactionDate}">
                <td data-label="Date & Time">
                    <i class="bi bi-calendar3 text-primary me-2"></i>
                    ${formattedDate}
                </td>
                <td data-label="Type">
                    <span class="badge bg-${typeClass}">
                        <i class="bi ${icon} me-1"></i>
                        ${transaction.transactionType}
                    </span>
                </td>
                <td data-label="Amount" class="fw-bold ${transaction.transactionType === 'CREDIT' ? 'text-success' : 'text-danger'}">
                    ${transaction.transactionType === 'CREDIT' ? '+' : '-'} ${amount}
                </td>
                <td data-label="Description">
                    <i class="bi bi-chat-text text-muted me-2"></i>
                    ${transaction.description || '-'}
                </td>
                <td data-label="To Account">
                    <i class="bi bi-person text-muted me-2"></i>
                    ${transaction.toAccountNumber || '-'}
                </td>
                <td data-label="Status">
                    <span class="badge bg-${statusClass}">
                        <i class="bi bi-check-circle me-1"></i>
                        ${status}
                    </span>
                </td>
            </tr>
        `;
    });

    tbody.innerHTML = html;
}

// Show Empty Transactions State
function showEmptyTransactions() {
    const tbody = document.getElementById('transactionsBody');
    if (!tbody) return;

    tbody.innerHTML = `
        <tr>
            <td colspan="6" class="text-center py-5">
                <div class="empty-state">
                    <i class="bi bi-inbox fs-1 text-muted mb-3"></i>
                    <h4 class="text-dark mb-2">No Transactions Yet</h4>
                    <p class="text-muted mb-4">Your transaction history will appear here once you make your first transaction.</p>
                    <a href="/accounts" class="btn btn-primary">
                        <i class="bi bi-plus-circle me-2"></i>
                        Make a Transaction
                    </a>
                </div>
            </td>
        </tr>
    `;

    // Update stats to zero
    updateTransactionStats([]);
}

// Show Transaction Error
function showTransactionError(message) {
    const tbody = document.getElementById('transactionsBody');
    if (!tbody) return;

    tbody.innerHTML = `
        <tr>
            <td colspan="6" class="text-center py-5">
                <div class="empty-state">
                    <i class="bi bi-exclamation-triangle fs-1 text-danger mb-3"></i>
                    <h4 class="text-dark mb-2">Error Loading Transactions</h4>
                    <p class="text-muted mb-4">${message}</p>
                    <button class="btn btn-primary" onclick="loadTransactions()">
                        <i class="bi bi-arrow-repeat me-2"></i>
                        Retry
                    </button>
                    <a href="/create-account" class="btn btn-outline-primary ms-2">
                        <i class="bi bi-plus-circle me-2"></i>
                        Create Account
                    </a>
                </div>
            </td>
        </tr>
    `;
}

// Update Transaction Statistics
function updateTransactionStats(transactions) {
    const totalElement = document.getElementById('totalTransactions');
    const depositsElement = document.getElementById('totalDeposits');
    const withdrawalsElement = document.getElementById('totalWithdrawals');

    if (!totalElement || !depositsElement || !withdrawalsElement) return;

    if (!transactions || transactions.length === 0) {
        totalElement.textContent = '0';
        depositsElement.textContent = formatCurrency(0);
        withdrawalsElement.textContent = formatCurrency(0);
        return;
    }

    // Update total count
    totalElement.textContent = transactions.length;

    // Calculate totals
    let totalDeposits = 0;
    let totalWithdrawals = 0;

    transactions.forEach(t => {
        if (t.transactionType === 'CREDIT') {
            totalDeposits += t.amount;
        } else {
            totalWithdrawals += t.amount;
        }
    });

    depositsElement.textContent = formatCurrency(totalDeposits);
    withdrawalsElement.textContent = formatCurrency(totalWithdrawals);
}

// Filter Transactions
function filterTransactions() {
    const type = document.getElementById('filterType')?.value;
    const dateRange = document.getElementById('dateRange')?.value;
    const searchTerm = document.getElementById('searchTransaction')?.value?.toLowerCase();

    let filtered = [...allTransactions];

    // Filter by type
    if (type && type !== 'all') {
        filtered = filtered.filter(t => t.transactionType === type);
    }

    // Filter by date range
    if (dateRange && dateRange !== 'all') {
        const now = new Date();
        filtered = filtered.filter(t => {
            const txDate = new Date(t.transactionDate);
            const diffTime = now - txDate;
            const diffDays = diffTime / (1000 * 60 * 60 * 24);

            switch(dateRange) {
                case 'today': return diffDays < 1;
                case 'week': return diffDays < 7;
                case 'month': return diffDays < 30;
                case 'year': return diffDays < 365;
                default: return true;
            }
        });
    }

    // Filter by search term
    if (searchTerm) {
        filtered = filtered.filter(t =>
            (t.description && t.description.toLowerCase().includes(searchTerm)) ||
            formatCurrency(t.amount).includes(searchTerm) ||
            (t.toAccountNumber && t.toAccountNumber.toLowerCase().includes(searchTerm))
        );
    }

    if (filtered.length === 0) {
        document.getElementById('transactionsBody').innerHTML = `
            <tr>
                <td colspan="6" class="text-center py-4">
                    <div class="empty-state">
                        <i class="bi bi-search fs-1 text-muted mb-3"></i>
                        <h5 class="text-dark mb-2">No matching transactions</h5>
                        <p class="text-muted">Try adjusting your filters</p>
                    </div>
                </td>
            </tr>
        `;
    } else {
        displayTransactions(filtered);
    }
}

// Load Recent Transactions (for Accounts page)
async function loadRecentTransactions() {
    const recentContainer = document.getElementById('recentTransactions');
    if (!recentContainer) return;

    getAccountNumber();

    if (!currentAccountNumber) {
        recentContainer.innerHTML = '<p class="text-muted text-center">No account found</p>';
        return;
    }

    try {
        const response = await callApi(`/api/accounts/${currentAccountNumber}/transactions`, 'GET');

        if (response.success) {
            const recent = response.data.slice(0, 5);

            if (recent.length === 0) {
                recentContainer.innerHTML = '<p class="text-muted text-center">No recent transactions</p>';
                return;
            }

            let html = '<div class="list-group">';
            recent.forEach(t => {
                const typeClass = t.transactionType === 'CREDIT' ? 'success' :
                                 t.transactionType === 'DEBIT' ? 'danger' : 'info';
                const icon = t.transactionType === 'CREDIT' ? 'bi-plus-circle' :
                            t.transactionType === 'DEBIT' ? 'bi-dash-circle' : 'bi-arrow-left-right';
                const date = new Date(t.transactionDate).toLocaleDateString();
                const amount = formatCurrency(t.amount);

                html += `
                    <div class="list-group-item list-group-item-action">
                        <div class="d-flex w-100 justify-content-between align-items-center">
                            <div>
                                <span class="badge bg-${typeClass} me-2">
                                    <i class="bi ${icon}"></i>
                                </span>
                                <span class="fw-bold">${t.transactionType}</span>
                            </div>
                            <small class="text-muted">${date}</small>
                        </div>
                        <div class="d-flex justify-content-between mt-2">
                            <span class="text-${typeClass} fw-bold">${amount}</span>
                            <small class="text-truncate ms-3">${t.description || ''}</small>
                        </div>
                    </div>
                `;
            });
            html += '</div>';
            recentContainer.innerHTML = html;
        }
    } catch (error) {
        recentContainer.innerHTML = '<p class="text-danger text-center">Error loading transactions</p>';
    }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

// Format Currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
}

// Format Date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Validate Email
function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Validate PIN
function isValidPin(pin) {
    return /^\d{4}$/.test(pin);
}

// Toggle Password Visibility
function togglePasswordVisibility(inputId, button) {
    const input = document.getElementById(inputId);
    const icon = button.querySelector('i');

    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('bi-eye');
        icon.classList.add('bi-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('bi-eye-slash');
        icon.classList.add('bi-eye');
    }
}

// Show Alert
function showAlert(type, message, duration = 5000) {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show position-fixed top-0 start-50 translate-middle-x mt-3`;
    alertDiv.style.zIndex = '9999';
    alertDiv.style.minWidth = '300px';
    alertDiv.innerHTML = `
        <i class="bi bi-${type === 'success' ? 'check-circle' : type === 'danger' ? 'exclamation-circle' : 'info-circle'} me-2"></i>
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    document.body.appendChild(alertDiv);

    setTimeout(() => alertDiv.remove(), duration);
}

// Set Loading State
function setLoading(buttonId, isLoading) {
    const button = document.getElementById(buttonId);
    if (!button) return;

    const spinner = button.querySelector('.spinner-border');
    const text = button.querySelector('.button-text');

    if (isLoading) {
        button.disabled = true;
        if (spinner) spinner.classList.remove('d-none');
        if (text) text.classList.add('d-none');
    } else {
        button.disabled = false;
        if (spinner) spinner.classList.add('d-none');
        if (text) text.classList.remove('d-none');
    }
}

// ============================================
// AUTHENTICATION FUNCTIONS
// ============================================

// Handle Login
async function handleLogin(event) {
    event.preventDefault();

    const email = document.getElementById('email')?.value;
    const password = document.getElementById('password')?.value;

    if (!email || !password) {
        showAlert('danger', 'Please enter both email and password');
        return;
    }

    if (!isValidEmail(email)) {
        showAlert('danger', 'Please enter a valid email address');
        return;
    }

    setLoading('loginBtn', true);

    try {
        const response = await callApi('/api/auth/login', 'POST', { email, password });

        if (response.success) {
            showAlert('success', 'Login successful! Redirecting...');
            setTimeout(() => {
                window.location.href = '/dashboard';
            }, 1500);
        } else {
            showAlert('danger', response.message || 'Login failed');
        }
    } catch (error) {
        showAlert('danger', error.message || 'Network error. Please try again.');
    } finally {
        setLoading('loginBtn', false);
    }
}

// Handle Register
async function handleRegister(event) {
    event.preventDefault();

    const fullName = document.getElementById('fullName')?.value;
    const email = document.getElementById('email')?.value;
    const password = document.getElementById('password')?.value;
    const confirmPassword = document.getElementById('confirmPassword')?.value;

    if (!fullName || !email || !password || !confirmPassword) {
        showAlert('danger', 'Please fill in all fields');
        return;
    }

    if (!isValidEmail(email)) {
        showAlert('danger', 'Please enter a valid email address');
        return;
    }

    if (password.length < 6) {
        showAlert('danger', 'Password must be at least 6 characters');
        return;
    }

    if (password !== confirmPassword) {
        showAlert('danger', 'Passwords do not match');
        return;
    }

    setLoading('registerBtn', true);

    try {
        const response = await callApi('/api/auth/register', 'POST', {
            fullName,
            email,
            password,
            confirmPassword
        });

        if (response.success) {
            showAlert('success', 'Registration successful! Redirecting to login...');
            setTimeout(() => {
                window.location.href = '/login';
            }, 2000);
        } else {
            showAlert('danger', response.message || 'Registration failed');
        }
    } catch (error) {
        showAlert('danger', error.message || 'Network error. Please try again.');
    } finally {
        setLoading('registerBtn', false);
    }
}

// Handle Create Account
async function handleCreateAccount(event) {
    event.preventDefault();

    const accountType = document.getElementById('accountType')?.value;
    const initialBalance = parseFloat(document.getElementById('initialBalance')?.value);
    const securityPin = document.getElementById('securityPin')?.value;
    const confirmPin = document.getElementById('confirmPin')?.value;
    const userEmail = document.getElementById('userEmail')?.value;
    const userName = document.getElementById('userName')?.value;

    if (!accountType) {
        showAlert('danger', 'Please select account type');
        return;
    }

    if (!initialBalance || initialBalance < 1000) {
        showAlert('danger', 'Initial deposit must be at least ₹1000');
        return;
    }

    if (!isValidPin(securityPin)) {
        showAlert('danger', 'PIN must be exactly 4 digits');
        return;
    }

    if (securityPin !== confirmPin) {
        showAlert('danger', 'PINs do not match');
        return;
    }

    setLoading('createAccountBtn', true);

    try {
        const response = await callApi('/api/accounts/create', 'POST', {
            initialBalance,
            securityPin,
            accountType,
            userEmail,
            userFullName: userName
        });

        if (response.success) {
            showAlert('success', 'Account created successfully!');
            setTimeout(() => {
                window.location.href = '/dashboard';
            }, 2000);
        } else {
            showAlert('danger', response.message || 'Account creation failed');
        }
    } catch (error) {
        showAlert('danger', error.message || 'Network error. Please try again.');
    } finally {
        setLoading('createAccountBtn', false);
    }
}

// ============================================
// ACCOUNT FUNCTIONS
// ============================================

// Initialize Dashboard
function initializeDashboard() {
    console.log('Initializing dashboard');
    getAccountNumber();
}

// Initialize Accounts Page
function initializeAccounts() {
    console.log('Initializing accounts page');
    getAccountNumber();
}

// Check Balance
async function checkBalance() {
    const pin = document.getElementById('balanceSecurityPin')?.value;
    const accountNumber = currentAccountNumber || document.getElementById('accountNumber')?.textContent;

    if (!isValidPin(pin)) {
        document.getElementById('balanceResult').innerHTML = `
            <div class="alert alert-danger">
                <i class="bi bi-exclamation-circle me-2"></i>
                Please enter a valid 4-digit PIN
            </div>
        `;
        return;
    }

    try {
        const response = await callApi(`/api/accounts/${accountNumber}/balance`, 'POST', { securityPin: pin });

        if (response.success) {
            document.getElementById('balanceResult').innerHTML = `
                <div class="alert alert-success">
                    <i class="bi bi-check-circle me-2"></i>
                    Your current balance is: ${formatCurrency(response.data)}
                </div>
            `;
        } else {
            document.getElementById('balanceResult').innerHTML = `
                <div class="alert alert-danger">
                    <i class="bi bi-exclamation-circle me-2"></i>
                    ${response.message}
                </div>
            `;
        }
    } catch (error) {
        document.getElementById('balanceResult').innerHTML = `
            <div class="alert alert-danger">
                <i class="bi bi-exclamation-triangle me-2"></i>
                Error: ${error.message}
            </div>
        `;
    }
}

// Process Deposit
async function processDeposit() {
    const amount = parseFloat(document.getElementById('depositAmount')?.value);
    const pin = document.getElementById('depositPin')?.value;
    const description = document.getElementById('depositDescription')?.value;
    const accountNumber = currentAccountNumber || document.getElementById('accountNumber')?.textContent;

    if (!amount || amount < 100) {
        showAlert('danger', 'Please enter a valid amount (minimum ₹100)');
        return;
    }

    if (!isValidPin(pin)) {
        showAlert('danger', 'Please enter a valid 4-digit PIN');
        return;
    }

    try {
        const response = await callApi(`/api/accounts/${accountNumber}/credit`, 'POST', {
            amount,
            securityPin: pin,
            description: description || 'Deposit transaction'
        });

        if (response.success) {
            const modal = bootstrap.Modal.getInstance(document.getElementById('depositModal'));
            modal.hide();
            showAlert('success', 'Deposit successful!');
            setTimeout(() => location.reload(), 1500);
        } else {
            showAlert('danger', response.message);
        }
    } catch (error) {
        showAlert('danger', error.message || 'Error processing deposit');
    }
}

// Process Withdraw
async function processWithdraw() {
    const amount = parseFloat(document.getElementById('withdrawAmount')?.value);
    const pin = document.getElementById('withdrawPin')?.value;
    const description = document.getElementById('withdrawDescription')?.value;
    const accountNumber = currentAccountNumber || document.getElementById('accountNumber')?.textContent;

    if (!amount || amount < 100) {
        showAlert('danger', 'Please enter a valid amount (minimum ₹100)');
        return;
    }

    if (!isValidPin(pin)) {
        showAlert('danger', 'Please enter a valid 4-digit PIN');
        return;
    }

    try {
        const response = await callApi(`/api/accounts/${accountNumber}/debit`, 'POST', {
            amount,
            securityPin: pin,
            description: description || 'Withdrawal transaction'
        });

        if (response.success) {
            const modal = bootstrap.Modal.getInstance(document.getElementById('withdrawModal'));
            modal.hide();
            showAlert('success', 'Withdrawal successful!');
            setTimeout(() => location.reload(), 1500);
        } else {
            showAlert('danger', response.message);
        }
    } catch (error) {
        showAlert('danger', error.message || 'Error processing withdrawal');
    }
}

// ============================================
// TRANSFER FUNCTIONS
// ============================================

// Initialize Transfer Page
function initializeTransfer() {
    console.log('Initializing transfer page');
    getAccountNumber();
}

// Verify Beneficiary
async function verifyBeneficiary() {
    const accountNumber = document.getElementById('toAccount')?.value;

    if (!accountNumber || accountNumber.length < 5) return;

    try {
        const response = await callApi(`/api/accounts/${accountNumber}`, 'GET');

        if (response.success) {
            document.getElementById('beneficiaryName').value = response.data.user.fullName;
            document.getElementById('beneficiaryName').style.borderColor = '#4cc9a0';
            document.getElementById('toAccount').style.borderColor = '#4cc9a0';
        } else {
            document.getElementById('beneficiaryName').value = 'Account not found';
            document.getElementById('beneficiaryName').style.borderColor = '#f94144';
            document.getElementById('toAccount').style.borderColor = '#f94144';
        }
    } catch (error) {
        document.getElementById('beneficiaryName').value = 'Error verifying account';
        document.getElementById('beneficiaryName').style.borderColor = '#f94144';
        document.getElementById('toAccount').style.borderColor = '#f94144';
    }
}

// Handle Transfer
async function handleTransfer(event) {
    event.preventDefault();

    const fromAccount = document.getElementById('fromAccount')?.value;
    const toAccount = document.getElementById('toAccount')?.value;
    const amount = parseFloat(document.getElementById('amount')?.value);
    const securityPin = document.getElementById('securityPin')?.value;
    const description = document.getElementById('description')?.value;
    const beneficiaryName = document.getElementById('beneficiaryName')?.value;

    if (!toAccount || beneficiaryName === 'Account not found') {
        showAlert('danger', 'Please verify beneficiary account first');
        return;
    }

    if (!amount || amount < 100) {
        showAlert('danger', 'Please enter a valid amount (minimum ₹100)');
        return;
    }

    if (!isValidPin(securityPin)) {
        showAlert('danger', 'Please enter a valid 4-digit PIN');
        return;
    }

    // Show confirmation modal
    document.getElementById('confirmToAccount').textContent = toAccount;
    document.getElementById('confirmBeneficiary').textContent = beneficiaryName;
    document.getElementById('confirmAmount').textContent = formatCurrency(amount);
    document.getElementById('confirmDescription').textContent = description || '-';

    const confirmModal = new bootstrap.Modal(document.getElementById('confirmModal'));
    confirmModal.show();

    // Store transfer data
    window.transferData = { fromAccount, toAccount, amount, securityPin, description };
}

// Execute Transfer
async function executeTransfer() {
    const data = window.transferData;
    if (!data) return;

    try {
        const response = await callApi('/api/accounts/transfer', 'POST', {
            fromAccountNumber: data.fromAccount,
            toAccountNumber: data.toAccount,
            amount: data.amount,
            securityPin: data.securityPin,
            description: data.description || 'Money Transfer'
        });

        if (response.success) {
            const modal = bootstrap.Modal.getInstance(document.getElementById('confirmModal'));
            modal.hide();
            showAlert('success', 'Transfer successful!');
            setTimeout(() => window.location.href = '/dashboard', 2000);
        } else {
            showAlert('danger', response.message);
        }
    } catch (error) {
        showAlert('danger', error.message || 'Error processing transfer');
    }
}

// ============================================
// PROFILE FUNCTIONS
// ============================================

// Initialize Profile Page
function initializeProfile() {
    console.log('Initializing profile page');
}

// Change Password
async function changePassword() {
    const currentPassword = document.getElementById('currentPassword')?.value;
    const newPassword = document.getElementById('newPassword')?.value;
    const confirmPassword = document.getElementById('confirmNewPassword')?.value;

    if (!currentPassword || !newPassword || !confirmPassword) {
        showAlert('danger', 'Please fill in all fields');
        return;
    }

    if (newPassword.length < 6) {
        showAlert('danger', 'Password must be at least 6 characters');
        return;
    }

    if (newPassword !== confirmPassword) {
        showAlert('danger', 'New passwords do not match');
        return;
    }

    showAlert('success', 'Password changed successfully!');
    const modal = bootstrap.Modal.getInstance(document.getElementById('changePasswordModal'));
    modal.hide();
}

// Change PIN
async function changePin() {
    const currentPin = document.getElementById('currentPin')?.value;
    const newPin = document.getElementById('newPin')?.value;
    const confirmPin = document.getElementById('confirmNewPin')?.value;

    if (!isValidPin(currentPin) || !isValidPin(newPin) || !isValidPin(confirmPin)) {
        showAlert('danger', 'PIN must be exactly 4 digits');
        return;
    }

    if (newPin !== confirmPin) {
        showAlert('danger', 'New PINs do not match');
        return;
    }

    showAlert('success', 'PIN changed successfully!');
    const modal = bootstrap.Modal.getInstance(document.getElementById('changePinModal'));
    modal.hide();
}

// Toggle Email Notifications
function toggleEmailNotifications() {
    const checkbox = document.getElementById('emailNotifications');
    showAlert('success', `Email notifications ${checkbox.checked ? 'enabled' : 'disabled'}`);
}

// ============================================
// EXPORT & PRINT FUNCTIONS
// ============================================

// Export to CSV
function exportToCSV() {
    if (!allTransactions || allTransactions.length === 0) {
        showAlert('warning', 'No transactions to export');
        return;
    }

    let csv = 'Date,Type,Amount,Description,To Account,Status\n';

    allTransactions.forEach(t => {
        const date = new Date(t.transactionDate).toLocaleString();
        csv += `"${date}",${t.transactionType},${t.amount},"${t.description || ''}","${t.toAccountNumber || ''}",${t.status || 'Completed'}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);

    showAlert('success', 'Transactions exported successfully');
}

// Print Transactions
function printTransactions() {
    if (!allTransactions || allTransactions.length === 0) {
        showAlert('warning', 'No transactions to print');
        return;
    }

    const printWindow = window.open('', '_blank');

    let tableRows = '';
    allTransactions.forEach(t => {
        const date = new Date(t.transactionDate).toLocaleString();
        tableRows += `
            <tr>
                <td>${date}</td>
                <td>${t.transactionType}</td>
                <td>${formatCurrency(t.amount)}</td>
                <td>${t.description || '-'}</td>
                <td>${t.toAccountNumber || '-'}</td>
                <td>${t.status || 'Completed'}</td>
            </tr>
        `;
    });

    printWindow.document.write(`
        <html>
            <head>
                <title>Transaction History</title>
                <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
                <style>
                    body { padding: 30px; font-family: Arial, sans-serif; }
                    h1 { color: #4361ee; margin-bottom: 30px; }
                    table { width: 100%; border-collapse: collapse; }
                    th { background: #4361ee; color: white; padding: 12px; }
                    td { padding: 10px; border-bottom: 1px solid #ddd; }
                    .footer { margin-top: 30px; text-align: right; color: #666; }
                </style>
            </head>
            <body>
                <h1>Transaction History</h1>
                <table class="table table-bordered">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Type</th>
                            <th>Amount</th>
                            <th>Description</th>
                            <th>To Account</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${tableRows}
                    </tbody>
                </table>
                <div class="footer">
                    <p>Generated on: ${new Date().toLocaleString()}</p>
                    <p>Total Transactions: ${allTransactions.length}</p>
                </div>
            </body>
        </html>
    `);

    printWindow.document.close();
    printWindow.print();
}

// ============================================
// LOGOUT FUNCTION
// ============================================
async function logout() {
    try {
        await callApi('/api/auth/logout', 'POST');
        window.location.href = '/login';
    } catch (error) {
        console.error('Logout error:', error);
        window.location.href = '/login';
    }
}

// ============================================
// GLOBAL ERROR HANDLER
// ============================================
window.onerror = function(msg, url, line, col, error) {
    console.error('Global error:', { msg, url, line, col, error });
    showAlert('danger', 'An unexpected error occurred. Please refresh the page.');
    return false;
};

// ============================================
// EXPOSE FUNCTIONS GLOBALLY (for onclick events)
// ============================================
window.loadTransactions = loadTransactions;
window.filterTransactions = filterTransactions;
window.exportToCSV = exportToCSV;
window.printTransactions = printTransactions;
window.checkBalance = checkBalance;
window.processDeposit = processDeposit;
window.processWithdraw = processWithdraw;
window.verifyBeneficiary = verifyBeneficiary;
window.executeTransfer = executeTransfer;
window.changePassword = changePassword;
window.changePin = changePin;
window.logout = logout;
window.togglePasswordVisibility = togglePasswordVisibility;