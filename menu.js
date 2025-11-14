// JavaScript for Menu Page
class MenuPage {
    constructor() {
        this.menuManager = new MenuManager();
        this.languageManager = new LanguageManager();
        this.allMenuItems = [];
        this.filteredItems = [];
        this.currentCategory = 'all';
        this.currentSort = 'name-asc';
        this.init();
    }

    init() {
        // Initialize language system
        this.languageManager.init();
        
        // Setup category tabs
        this.setupCategoryTabs();
        
        // Setup search and filters
        this.setupSearchAndFilters();
        
        // Load menu items
        this.loadMenuItems();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Apply language
        this.languageManager.applyLanguage();
    }

    async loadMenuItems() {
        try {
            // Try to load from localStorage first (admin panel data)
            const savedItems = localStorage.getItem('milanoMenuItems');
            if (savedItems) {
                this.allMenuItems = JSON.parse(savedItems);
                this.filteredItems = [...this.allMenuItems];
                this.renderMenuItems();
                this.updateResultsCounter();
                return;
            }
            
            // Fallback to API or mock data
            const response = await fetch('http://localhost:3002/api/menu');
            const result = await response.json();
            if (result.success) {
                this.allMenuItems = result.data;
                this.filteredItems = [...this.allMenuItems];
                this.renderMenuItems();
                this.updateResultsCounter();
            } else {
                // Load mock data if API fails
                this.loadMockMenuData();
            }
        } catch (error) {
            console.error('Error loading menu items:', error);
            // Load mock data as fallback
            this.loadMockMenuData();
        }
    }

    loadMockMenuData() {
        this.allMenuItems = [
            {
                id: 1,
                name: 'بيتزا ميلانو',
                category: 'pizza',
                price: 65,
                description: 'صلصة الطماطم، جبنة الموزاريلا، زيتون',
                image: 'https://via.placeholder.com/300x200/dc2626/ffffff?text=بيتزا+ميلانو',
                available: true
            },
            {
                id: 2,
                name: 'بيتزا ببروني',
                category: 'pizza',
                price: 75,
                description: 'صلصة الطماطم، جبنة، ببروني، فلفل',
                image: 'https://via.placeholder.com/300x200/dc2626/ffffff?text=بيتزا+ببروني',
                available: true
            },
            {
                id: 3,
                name: 'باستا كاربونارا',
                category: 'pasta',
                price: 55,
                description: 'صلصة الكريمة، البيكون، جبنة البارميزان',
                image: 'https://via.placeholder.com/300x200/10b981/ffffff?text=باستا+كاربونارا',
                available: true
            },
            {
                id: 4,
                name: 'باستا بولونيز',
                category: 'pasta',
                price: 60,
                description: 'صلصة اللحم المفروم، الطماطم، الأعشاب',
                image: 'https://via.placeholder.com/300x200/10b981/ffffff?text=باستا+بولونيز',
                available: true
            },
            {
                id: 5,
                name: 'سلطة قيصر',
                category: 'appetizers',
                price: 35,
                description: 'خس، دجاج، جبنة بارميزان، صلصة قيصر',
                image: 'https://via.placeholder.com/300x200/f59e0b/ffffff?text=سلطة+قيصر',
                available: true
            },
            {
                id: 6,
                name: 'مقبلات إيطالية',
                category: 'appetizers',
                price: 40,
                description: 'بروسكيتو، زيتون، جبنة موزاريلا',
                image: 'https://via.placeholder.com/300x200/f59e0b/ffffff?text=مقبلات+إيطالية',
                available: true
            },
            {
                id: 7,
                name: 'دجاج مشوي',
                category: 'mains',
                price: 85,
                description: 'دجاج إيطالي مشوي مع توابل خاصة',
                image: 'https://via.placeholder.com/300x200/ef4444/ffffff?text=دجاج+مشوي',
                available: true
            },
            {
                id: 8,
                name: 'سمك مشوي',
                category: 'mains',
                price: 95,
                description: 'سمك البحر الأبيض المتوسطي مشوي',
                image: 'https://via.placeholder.com/300x200/ef4444/ffffff?text=سمك+مشوي',
                available: true
            },
            {
                id: 9,
                name: 'تيراميسو',
                category: 'desserts',
                price: 30,
                description: 'حلوى إيطالية كلاسيكية بالكاكاو والقهوة',
                image: 'https://via.placeholder.com/300x200/8b5cf6/ffffff?text=تيراميسو',
                available: true
            },
            {
                id: 10,
                name: 'جيلاتو',
                category: 'desserts',
                price: 25,
                description: 'آيس كريم إيطالي بنكهات متعددة',
                image: 'https://via.placeholder.com/300x200/8b5cf6/ffffff?text=جيلاتو',
                available: true
            },
            {
                id: 11,
                name: 'عصير برتقال',
                category: 'drinks',
                price: 15,
                description: 'عصير برتقال طازج',
                image: 'https://via.placeholder.com/300x200/3b82f6/ffffff?text=عصير+برتقال',
                available: true
            },
            {
                id: 12,
                name: 'مشروب غازي',
                category: 'drinks',
                price: 12,
                description: 'مشروب غازي 330مل',
                image: 'https://via.placeholder.com/300x200/3b82f6/ffffff?text=مشروب+غازي',
                available: true
            }
        ];
        
        this.filteredItems = [...this.allMenuItems];
        this.renderMenuItems();
        this.updateResultsCounter();
    }

    setupSearchAndFilters() {
        // Search input
        document.getElementById('searchInput').addEventListener('input', () => {
            this.applyFilters();
        });

        // Price range inputs
        document.getElementById('minPrice').addEventListener('input', () => {
            this.applyFilters();
        });

        document.getElementById('maxPrice').addEventListener('input', () => {
            this.applyFilters();
        });

        // Sort select
        document.getElementById('sortSelect').addEventListener('change', () => {
            this.currentSort = document.getElementById('sortSelect').value;
            this.applyFilters();
        });

        // Clear filters button
        document.getElementById('clearFilters').addEventListener('click', () => {
            this.clearFilters();
        });
    }

    applyFilters() {
        const searchTerm = document.getElementById('searchInput').value.toLowerCase();
        const minPrice = parseFloat(document.getElementById('minPrice').value) || 0;
        const maxPrice = parseFloat(document.getElementById('maxPrice').value) || Infinity;

        // Start with all items
        this.filteredItems = this.allMenuItems.filter(item => {
            // Category filter
            if (this.currentCategory !== 'all' && item.category !== this.currentCategory) {
                return false;
            }

            // Search filter
            if (searchTerm && !item.name.toLowerCase().includes(searchTerm) && 
                !item.description.toLowerCase().includes(searchTerm)) {
                return false;
            }

            // Price filter
            if (item.price < minPrice || item.price > maxPrice) {
                return false;
            }

            return true;
        });

        // Apply sorting
        this.sortItems();

        // Render results
        this.renderMenuItems();
        this.updateResultsCounter();
    }

    sortItems() {
        const [sortBy, order] = this.currentSort.split('-');

        this.filteredItems.sort((a, b) => {
            let comparison = 0;

            if (sortBy === 'name') {
                comparison = a.name.localeCompare(b.name, 'ar');
            } else if (sortBy === 'price') {
                comparison = a.price - b.price;
            }

            return order === 'desc' ? -comparison : comparison;
        });
    }

    clearFilters() {
        document.getElementById('searchInput').value = '';
        document.getElementById('minPrice').value = '';
        document.getElementById('maxPrice').value = '';
        document.getElementById('sortSelect').value = 'name-asc';
        this.currentSort = 'name-asc';
        
        // Reset to first category tab
        document.querySelectorAll('.category-tab').forEach(tab => {
            tab.classList.remove('active');
            if (tab.dataset.category === 'all') {
                tab.classList.add('active');
            }
        });
        
        this.currentCategory = 'all';
        this.filteredItems = [...this.allMenuItems];
        this.renderMenuItems();
        this.updateResultsCounter();
    }

    updateResultsCounter() {
        const counter = document.getElementById('resultsCounter');
        const noResults = document.getElementById('noResults');
        
        if (this.filteredItems.length === 0) {
            counter.textContent = '';
            noResults.classList.remove('hidden');
            document.getElementById('menuItems').classList.add('hidden');
        } else {
            counter.textContent = `تم العثور على ${this.filteredItems.length} طبق${this.filteredItems.length !== 1 ? 'ـات' : ''}`;
            noResults.classList.add('hidden');
            document.getElementById('menuItems').classList.remove('hidden');
        }
    }

    setupCategoryTabs() {
        const categoryTabs = document.querySelectorAll('.category-tab');
        categoryTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                // Remove active class from all tabs
                categoryTabs.forEach(t => t.classList.remove('active'));
                // Add active class to clicked tab
                tab.classList.add('active');
                
                // Update current category and apply filters
                this.currentCategory = tab.dataset.category;
                this.applyFilters();
            });
        });
    }

    renderMenuItems() {
        const menuItemsContainer = document.getElementById('menuItems');
        
        if (this.filteredItems.length === 0) {
            menuItemsContainer.innerHTML = '';
            return;
        }

        menuItemsContainer.innerHTML = this.filteredItems.map(item => `
            <div class="menu-item bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300">
                <div class="relative">
                    <img src="${item.image}" alt="${item.name}" class="w-full h-48 object-cover">
                    ${!item.available ? '<div class="absolute top-2 right-2 bg-red-600 text-white px-2 py-1 rounded text-sm">غير متوفر</div>' : ''}
                </div>
                <div class="p-6">
                    <div class="flex justify-between items-start mb-2">
                        <h3 class="text-xl font-bold text-gray-800">${item.name}</h3>
                        <span class="text-xl font-bold text-red-600">${item.price} درهم</span>
                    </div>
                    <p class="text-gray-600 mb-4">${item.description}</p>
                    <div class="flex justify-between items-center">
                        <span class="inline-block bg-red-100 text-red-800 text-sm px-3 py-1 rounded-full">
                            ${this.getCategoryName(item.category)}
                        </span>
                        <button class="add-to-cart-btn bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors duration-200 ${!item.available ? 'opacity-50 cursor-not-allowed' : ''}" 
                                data-item-id="${item.id}" 
                                data-item-name="${item.name}" 
                                data-item-price="${item.price}" 
                                data-item-image="${item.image}"
                                ${!item.available ? 'disabled' : ''}>
                            <i class="fas fa-shopping-cart ml-2"></i>
                            أضف للسلة
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    getCategoryName(category) {
        const categories = {
            'appetizers': 'مقبلات',
            'pizza': 'بيتزا',
            'pasta': 'باستا',
            'mains': 'أطباق رئيسية',
            'desserts': 'حلويات',
            'drinks': 'مشروبات'
        };
        return categories[category] || category;
    }

    setupEventListeners() {
        // ... (rest of the code remains the same)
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
    new MenuPage();
});
