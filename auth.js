// Simple hash function for passwords and security answers
function simpleHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return hash.toString();
}

// Simple encryption for contact and address (base64 + shift)
function simpleEncrypt(text) {
    return btoa(text + 'gymkey2024').replace(/=/g, '');
}

function simpleDecrypt(encrypted) {
    try {
        const decoded = atob(encrypted);
        return decoded.replace('gymkey2024', '');
    } catch {
        return '';
    }
}

// Initialize default accounts
function initDefaultAccounts() {
    const users = JSON.parse(localStorage.getItem('gym_users') || '[]');
    
    if (users.length === 0) {
        const admin = {
            id: Date.now(),
            fullName: 'Gym Admin',
            email: 'admin@gym.com',
            password: simpleHash('admin123'),
            contact: simpleEncrypt('1234567890'),
            address: simpleEncrypt('Admin Gym HQ'),
            birthdate: '1980-01-01',
            securityQuestion: 'What is your favorite color?',
            securityAnswer: simpleHash('pink'),
            role: 'Admin',
            createdAt: new Date().toISOString()
        };
        
        const user = {
            id: Date.now() + 1,
            fullName: 'Regular User',
            email: 'user@gym.com',
            password: simpleHash('user123'),
            contact: simpleEncrypt('0987654321'),
            address: simpleEncrypt('123 Fitness Street'),
            birthdate: '1990-05-15',
            securityQuestion: 'What is your pet name?',
            securityAnswer: simpleHash('max'),
            role: 'User',
            createdAt: new Date().toISOString()
        };
        
        localStorage.setItem('gym_users', JSON.stringify([admin, user]));
        addAuditLog(admin.email, 'SYSTEM', 'Default accounts created', 'Success');
    }
}

// Get current user from session
function getCurrentUser() {
    const userEmail = sessionStorage.getItem('gym_user_email');
    if (!userEmail) return null;
    
    const users = JSON.parse(localStorage.getItem('gym_users') || '[]');
    return users.find(u => u.email === userEmail) || null;
}

// Check if user is logged in
function isLoggedIn() {
    return !!sessionStorage.getItem('gym_user_email');
}

// Check if user is admin
function isAdmin() {
    const user = getCurrentUser();
    return user && user.role === 'Admin';
}

// Login function
function login(email, password) {
    const users = JSON.parse(localStorage.getItem('gym_users') || '[]');
    const user = users.find(u => u.email === email && u.password === simpleHash(password));
    
    if (user) {
        sessionStorage.setItem('gym_user_email', email);
        addAuditLog(email, 'LOGIN', 'Successful login', 'Success');
        return { success: true, user };
    } else {
        addAuditLog(email, 'LOGIN', 'Failed login attempt', 'Failed');
        return { success: false, error: 'Invalid credentials' };
    }
}

// Signup function
function signup(userData) {
    const users = JSON.parse(localStorage.getItem('gym_users') || '[]');
    
    // Check if email exists
    if (users.find(u => u.email === userData.email)) {
        return { success: false, error: 'Email already exists' };
    }
    
    const newUser = {
        id: Date.now(),
        fullName: userData.fullName,
        email: userData.email,
        password: simpleHash(userData.password),
        contact: simpleEncrypt(userData.contact),
        address: simpleEncrypt(userData.address),
        birthdate: userData.birthdate,
        securityQuestion: userData.securityQuestion,
        securityAnswer: simpleHash(userData.securityAnswer),
        role: 'User',
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem('gym_users', JSON.stringify(users));
    addAuditLog(userData.email, 'REGISTRATION', 'New user registered', 'Success');
    return { success: true, user: newUser };
}

// Logout function
function logout() {
    const email = sessionStorage.getItem('gym_user_email');
    if (email) {
        addAuditLog(email, 'LOGOUT', 'User logged out', 'Success');
    }
    sessionStorage.removeItem('gym_user_email');
}

// Update profile
function updateProfile(userData) {
    const users = JSON.parse(localStorage.getItem('gym_users') || '[]');
    const currentUser = getCurrentUser();
    
    if (!currentUser) return { success: false, error: 'Not logged in' };
    
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex === -1) return { success: false, error: 'User not found' };
    
    users[userIndex] = {
        ...users[userIndex],
        fullName: userData.fullName,
        email: userData.email,
        contact: simpleEncrypt(userData.contact),
        address: simpleEncrypt(userData.address),
        birthdate: userData.birthdate,
        securityQuestion: userData.securityQuestion,
        securityAnswer: simpleHash(userData.securityAnswer),
        updatedAt: new Date().toISOString()
    };
    
    localStorage.setItem('gym_users', JSON.stringify(users));
    addAuditLog(currentUser.email, 'PROFILE_UPDATE', 'Profile updated', 'Success');
    return { success: true };
}

// Delete account
function deleteAccount(password) {
    const currentUser = getCurrentUser();
    if (!currentUser) return { success: false, error: 'Not logged in' };
    
    if (currentUser.password !== simpleHash(password)) {
        return { success: false, error: 'Invalid password' };
    }
    
    let users = JSON.parse(localStorage.getItem('gym_users') || '[]');
    users = users.filter(u => u.id !== currentUser.id);
    localStorage.setItem('gym_users', JSON.stringify(users));
    
    addAuditLog(currentUser.email, 'ACCOUNT_DELETION', 'Account deleted', 'Success');
    logout();
    return { success: true };
}

// Guard function for protected pages
function requireAuth(allowedRoles = ['User', 'Admin']) {
    if (!isLoggedIn()) {
        window.location.href = 'index.html';
        return false;
    }
    
    const user = getCurrentUser();
    if (!allowedRoles.includes(user.role)) {
        alert('Access denied!');
        window.location.href = 'dashboard.html';
        return false;
    }
    return true;
}

// Update navbar with user info
function updateNavbar() {
    const user = getCurrentUser();
    const userInfo = document.getElementById('user-info');
    const navLinks = document.getElementById('nav-links');
    
    if (user) {
        if (userInfo) {
            userInfo.textContent = `${user.fullName} (${user.role})`;
        }
        if (navLinks) {
            navLinks.style.display = 'flex';
        }
    } else {
        if (navLinks) {
            navLinks.style.display = 'none';
        }
    }
}

// Initialize auth system
function initAuth() {
    initDefaultAccounts();
    updateNavbar();
    
    // Auto-logout after 30 minutes
    setTimeout(() => {
        if (isLoggedIn()) {
            logout();
            window.location.href = 'index.html';
        }
    }, 30 * 60 * 1000);
}