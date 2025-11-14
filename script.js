// Main JavaScript for Restaurant Website
class MenuManager {
    constructor() {
        this.menuItems = [];
        this.currentCategory = 'all';
        this.loadMenuItems();
    }

    // Load menu items from local storage
    loadMenuItems() {
        const stored = localStorage.getItem('restaurantMenu');
        if (stored) {
            this.menuItems = JSON.parse(stored);
        } else {
            // Default menu items
            this.menuItems = [
                {
                    id: 1,
                    name: "Bruschetta Classica",
                    description: "Toast with tomatoes, garlic, and basil",
                    price: 25,
                    category: "appetizers",
                    image: "https://images.unsplash.com/photo-1572695157368-4eaae5736cf3?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
                },
                {
                    id: 2,
                    name: "Caprese Salad",
                    description: "Fresh mozzarella, tomatoes, and basil",
                    price: 30,
                    category: "appetizers",
                    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
                },
                {
                    id: 3,
                    name: "Spaghetti Carbonara",
                    description: "Pasta with eggs, bacon, and parmesan",
                    price: 45,
                    category: "pasta",
                    image: "https://images.unsplash.com/photo-1612874742237-65262208888d?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
                },
                {
                    id: 4,
                    name: "Margherita Pizza",
                    description: "Classic pizza with tomato, mozzarella, and basil",
                    price: 40,
                    category: "pizza",
                    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
                },
                {
                    id: 5,
                    name: "Chicken Parmesan",
                    description: "Breaded chicken with marinara and cheese",
                    price: 65,
                    category: "mains",
                    image: "https://images.unsplash.com/photo-1621996346565-e3dbc353d2e5?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
                },
                {
                    id: 6,
                    name: "Tiramisu",
                    description: "Coffee-flavored Italian dessert",
                    price: 25,
                    category: "desserts",
                    image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
                }
            ];
            this.saveMenuItems();
        }
    }

    // Save menu items to local storage
    saveMenuItems() {
        localStorage.setItem('restaurantMenu', JSON.stringify(this.menuItems));
    }

    // Get filtered menu items
    getFilteredItems() {
        if (this.currentCategory === 'all') {
            return this.menuItems;
        }
        return this.menuItems.filter(item => item.category === this.currentCategory);
    }

    // Set current category
    setCategory(category) {
        this.currentCategory = category;
    }
}

// Initialize language manager and menu manager
let languageManager;
let menuManager;

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize language manager
    languageManager = new LanguageManager();
    languageManager.init();
    
    // Initialize menu manager
    menuManager = new MenuManager();
    
    // Setup event listeners
    setupEventListeners();
    
    // Apply language to all elements
    languageManager.applyLanguage();
});

// Setup event listeners
function setupEventListeners() {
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
        adminLoginForm.addEventListener('submit', handleAdminLogin);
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

// Handle admin login
function handleAdminLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('adminUsername').value;
    const password = document.getElementById('adminPassword').value;
    
    // Simple authentication (in production, use proper authentication)
    if (username === 'admin' && password === 'admin123') {
        // Store admin session
        sessionStorage.setItem('adminLoggedIn', 'true');
        
        // Redirect to admin panel
        window.location.href = 'admin.html';
    } else {
        showToast(languageManager.t('admin.loginError'), 'error');
    }
}

// Show toast notification
function showToast(message, type = 'success') {
    // Create toast element
    const toast = document.createElement('div');
    toast.className = `fixed top-4 right-4 px-6 py-3 rounded-lg shadow-lg z-50 transform transition-all duration-300 ${
        type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
    }`;
    toast.textContent = message;
    
    // Add to page
    document.body.appendChild(toast);
    
    // Animate in
    setTimeout(() => {
        toast.classList.add('translate-x-0');
    }, 100);
    
    // Remove after 3 seconds
    setTimeout(() => {
        toast.classList.add('translate-x-full');
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 3000);
}

// Check if admin is logged in
function isAdminLoggedIn() {
    return sessionStorage.getItem('adminLoggedIn') === 'true';
}

// Handle language change
window.addEventListener('languageChanged', function(e) {
    // Re-apply any dynamic content that needs translation
    console.log('Language changed to:', e.detail.lang);
});
