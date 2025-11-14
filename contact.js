// JavaScript for Contact Page
class ContactPage {
    constructor() {
        this.languageManager = new LanguageManager();
        this.init();
    }

    init() {
        // Initialize language system
        this.languageManager.init();
        
        // Initialize restaurant hours
        this.restaurantHours = new RestaurantHours();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Apply language
        this.languageManager.applyLanguage();
        
        // Setup FAQ toggles
        this.setupFaqToggles();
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

        // Contact form
        const contactForm = document.getElementById('contactForm');
        if (contactForm) {
            contactForm.addEventListener('submit', this.handleContactForm.bind(this));
        }
    }

    setupFaqToggles() {
        const faqToggles = document.querySelectorAll('.faq-toggle');
        faqToggles.forEach(toggle => {
            toggle.addEventListener('click', () => {
                const content = toggle.nextElementSibling;
                const icon = toggle.querySelector('i');
                
                // Toggle content visibility
                content.classList.toggle('hidden');
                
                // Rotate icon
                icon.classList.toggle('rotate-180');
            });
        });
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

    handleContactForm(e) {
        e.preventDefault();
        
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const phone = document.getElementById('phone').value;
        const subject = document.getElementById('subject').value;
        const message = document.getElementById('message').value;

        // Simple form validation
        if (!name || !email || !message) {
            this.showToast(this.languageManager.t('admin.fillAllFields'), 'error');
            return;
        }

        // In production, send to server
        console.log('Contact form submitted:', { name, email, phone, subject, message });
        
        this.showToast(this.languageManager.t('admin.contactSuccess'), 'success');
        
        // Reset form
        document.getElementById('contactForm').reset();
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
    new ContactPage();
});
