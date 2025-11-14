// Authentication System for Milano Restaurant Admin Panel

class AuthSystem {
    constructor() {
        this.token = null;
        this.user = null;
        this.init();
    }

    init() {
        // Check for existing session
        this.checkExistingSession();
        
        // Setup auto-logout on token expiry
        this.setupAutoLogout();
        
        // Setup session monitoring
        this.setupSessionMonitoring();
    }

    checkExistingSession() {
        this.token = localStorage.getItem('milanoAdminToken');
        const userData = localStorage.getItem('milanoAdminUser');
        
        if (this.token && userData) {
            try {
                this.user = JSON.parse(userData);
                this.validateToken();
            } catch (error) {
                this.logout();
            }
        }
    }

    async validateToken() {
        // In a real application, this would validate the token with the server
        // For demo purposes, we'll check if the token exists and is not expired
        const tokenTimestamp = this.token?.split('-')?.[2];
        if (tokenTimestamp) {
            const tokenAge = Date.now() - parseInt(tokenTimestamp);
            const maxAge = 24 * 60 * 60 * 1000; // 24 hours
            
            if (tokenAge > maxAge) {
                this.logout();
                return false;
            }
        }
        
        return true;
    }

    async login(email, password) {
        try {
            // Simulate API call for authentication
            const response = await this.authenticateUser(email, password);
            
            if (response.success) {
                this.token = response.token;
                this.user = response.user;
                
                // Store session
                localStorage.setItem('milanoAdminToken', this.token);
                localStorage.setItem('milanoAdminUser', JSON.stringify(this.user));
                
                // Setup session tracking
                this.trackLogin();
                
                return { success: true, user: this.user };
            } else {
                return { success: false, message: response.message };
            }
        } catch (error) {
            console.error('Login error:', error);
            return { success: false, message: 'حدث خطأ أثناء تسجيل الدخول' };
        }
    }

    async authenticateUser(email, password) {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Demo credentials
        const validCredentials = [
            { email: 'admin@milanorestaurant.ma', password: 'admin123', role: 'admin', name: 'مدير النظام' },
            { email: 'manager@milanorestaurant.ma', password: 'manager123', role: 'manager', name: 'مدير المطعم' },
            { email: 'staff@milanorestaurant.ma', password: 'staff123', role: 'staff', name: 'الموظف' }
        ];
        
        const user = validCredentials.find(cred => cred.email === email && cred.password === password);
        
        if (user) {
            return {
                success: true,
                token: 'demo-token-' + Date.now(),
                user: {
                    email: user.email,
                    name: user.name,
                    role: user.role,
                    permissions: this.getPermissions(user.role)
                }
            };
        } else {
            return {
                success: false,
                message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة'
            };
        }
    }

    getPermissions(role) {
        const permissions = {
            admin: ['read', 'write', 'delete', 'manage_users', 'view_reports', 'manage_settings'],
            manager: ['read', 'write', 'view_reports', 'manage_orders', 'manage_menu'],
            staff: ['read', 'manage_orders', 'view_menu']
        };
        
        return permissions[role] || [];
    }

    logout() {
        // Clear session
        localStorage.removeItem('milanoAdminToken');
        localStorage.removeItem('milanoAdminUser');
        localStorage.removeItem('milanoLastActivity');
        
        this.token = null;
        this.user = null;
        
        // Track logout
        this.trackLogout();
        
        // Redirect to login
        window.location.href = 'login.html';
    }

    isAuthenticated() {
        return this.token !== null && this.user !== null;
    }

    hasPermission(permission) {
        if (!this.user || !this.user.permissions) {
            return false;
        }
        return this.user.permissions.includes(permission);
    }

    getUser() {
        return this.user;
    }

    getRole() {
        return this.user?.role || null;
    }

    setupAutoLogout() {
        // Check for inactivity every 5 minutes
        setInterval(() => {
            this.checkInactivity();
        }, 5 * 60 * 1000);
    }

    checkInactivity() {
        const lastActivity = localStorage.getItem('milanoLastActivity');
        const now = Date.now();
        const maxInactivity = 60 * 60 * 1000; // 1 hour
        
        if (lastActivity && (now - parseInt(lastActivity)) > maxInactivity) {
            this.logout();
        }
    }

    setupSessionMonitoring() {
        // Track user activity
        const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
        
        events.forEach(event => {
            document.addEventListener(event, () => {
                this.updateLastActivity();
            });
        });
    }

    updateLastActivity() {
        localStorage.setItem('milanoLastActivity', Date.now().toString());
    }

    trackLogin() {
        // In a real application, this would send analytics to the server
        console.log('User logged in:', this.user);
        
        // Emit login event
        if (window.eventBus) {
            window.eventBus.emit('auth:login', this.user);
        }
    }

    trackLogout() {
        // In a real application, this would send analytics to the server
        console.log('User logged out');
        
        // Emit logout event
        if (window.eventBus) {
            window.eventBus.emit('auth:logout', {});
        }
    }

    // Password reset functionality
    async requestPasswordReset(email) {
        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // In a real app, this would send an email
            console.log(`Password reset requested for: ${email}`);
            
            return { 
                success: true, 
                message: 'تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني' 
            };
        } catch (error) {
            return { 
                success: false, 
                message: 'حدث خطأ أثناء إرسال رابط إعادة التعيين' 
            };
        }
    }

    // Change password
    async changePassword(currentPassword, newPassword) {
        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // In a real app, this would validate current password and update it
            console.log('Password changed for user:', this.user.email);
            
            return { 
                success: true, 
                message: 'تم تغيير كلمة المرور بنجاح' 
            };
        } catch (error) {
            return { 
                success: false, 
                message: 'فشل تغيير كلمة المرور' 
            };
        }
    }

    // Update user profile
    async updateProfile(userData) {
        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Update local user data
            this.user = { ...this.user, ...userData };
            localStorage.setItem('milanoAdminUser', JSON.stringify(this.user));
            
            return { 
                success: true, 
                user: this.user,
                message: 'تم تحديث الملف الشخصي بنجاح' 
            };
        } catch (error) {
            return { 
                success: false, 
                message: 'فشل تحديث الملف الشخصي' 
            };
        }
    }
}

// Create global auth instance
let authSystem;

// Initialize auth system
document.addEventListener('DOMContentLoaded', function() {
    authSystem = new AuthSystem();
    window.authSystem = authSystem;
    
    // Make auth available globally
    window.auth = {
        login: (email, password) => authSystem.login(email, password),
        logout: () => authSystem.logout(),
        isAuthenticated: () => authSystem.isAuthenticated(),
        hasPermission: (permission) => authSystem.hasPermission(permission),
        getUser: () => authSystem.getUser(),
        getRole: () => authSystem.getRole(),
        changePassword: (current, newPass) => authSystem.changePassword(current, newPass),
        updateProfile: (data) => authSystem.updateProfile(data)
    };
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AuthSystem;
}
