// JavaScript for About Page
class AboutPage {
    constructor() {
        this.languageManager = new LanguageManager();
        this.init();
    }

    init() {
        // Initialize language system
        this.languageManager.init();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Apply language
        this.languageManager.applyLanguage();
        
        // Setup animations
        this.setupAnimations();
    }

    setupEventListeners() {
        // Admin login modal
        const adminBtn = document.getElementById('adminBtn');
        const adminModal = document.getElementById('adminModal');
        const closeAdminModal = document.getElementById('closeAdminModal');
        const adminLoginForm = document.getElementById('adminLoginForm');

        if (adminBtn) {
            adminBtn.addEventListener('click', () => {
                adminModal.classList.remove('hidden');
            });
        }

        if (closeAdminModal) {
            closeAdminModal.addEventListener('click', () => {
                adminModal.classList.add('hidden');
            });
        }

        if (adminLoginForm) {
            adminLoginForm.addEventListener('submit', this.handleAdminLogin.bind(this));
        }

        // Close modal when clicking outside
        if (adminModal) {
            adminModal.addEventListener('click', (e) => {
                if (e.target === adminModal) {
                    adminModal.classList.add('hidden');
                }
            });
        }
    }

    handleAdminLogin(e) {
        e.preventDefault();
        
        const username = document.getElementById('adminUsername').value;
        const password = document.getElementById('adminPassword').value;
        
        if (username === 'admin' && password === 'admin123') {
            sessionStorage.setItem('adminLoggedIn', 'true');
            window.location.href = 'admin.html';
        } else {
            this.showToast(this.languageManager.t('admin.loginError'), 'error');
        }
    }

    setupAnimations() {
        // Animate stats on scroll
        const observerOptions = {
            threshold: 0.5,
            rootMargin: '0px 0px -100px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                }
            });
        }, observerOptions);

        // Observe stat elements
        document.querySelectorAll('.text-5xl').forEach(el => {
            observer.observe(el);
        });
    }

    showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `fixed top-4 right-4 px-6 py-3 rounded-lg shadow-lg z-50 transform transition-all duration-300 ${
            type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
        }`;
        toast.textContent = message;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.classList.add('translate-x-0');
        }, 100);
        
        setTimeout(() => {
            toast.classList.add('translate-x-full');
            setTimeout(() => {
                document.body.removeChild(toast);
            }, 300);
        }, 3000);
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    new AboutPage();
});
