// Advanced QR Code Menu Ordering System
class QRMenuSystem {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.tableId = options.tableId || this.getTableFromURL();
        this.restaurantId = options.restaurantId || 'roma-restaurant';
        this.currentCategory = 'all';
        this.searchQuery = '';
        this.activeFilters = [];
        this.cart = [];
        this.menuData = {
            categories: [],
            items: []
        };
        this.isLoading = false;
        this.init();
    }

    init() {
        this.loadMenuData();
        this.setupEventListeners();
        this.loadCartFromStorage();
        this.initializeRealTimeUpdates();
        this.trackUserSession();
    }

    getTableFromURL() {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('table') || '5';
    }

    async loadMenuData() {
        this.setLoading(true);
        
        try {
            const response = await fetch(`${this.apiUrl}/menu/restaurant/${this.restaurantId}`);
            const result = await response.json();
            
            if (result.success) {
                this.menuData = result.data;
                this.renderCategories();
                this.renderMenuItems();
            } else {
                this.generateMockData();
                this.renderCategories();
                this.renderMenuItems();
            }
        } catch (error) {
            console.error('Failed to load menu data:', error);
            this.generateMockData();
            this.renderCategories();
            this.renderMenuItems();
        }
        
        this.setLoading(false);
    }

    generateMockData() {
        this.menuData = {
            categories: [
                { id: 'all', name: 'الكل', icon: 'fa-th', color: '#7c3aed' },
                { id: 'appetizers', name: 'المقبلات', icon: 'fa-cheese', color: '#f59e0b' },
                { id: 'mains', name: 'الأطباق الرئيسية', icon: 'fa-utensils', color: '#ef4444' },
                { id: 'pasta', name: 'الباستا', icon: 'fa-bowl-food', color: '#10b981' },
                { id: 'pizza', name: 'البيتزا', icon: 'fa-pizza-slice', color: '#f97316' },
                { id: 'salads', name: 'السلطات', icon: 'fa-leaf', color: '#84cc16' },
                { id: 'desserts', name: 'الحلويات', icon: 'fa-ice-cream', color: '#ec4899' },
                { id: 'beverages', name: 'المشروبات', icon: 'fa-mug-hot', color: '#06b6d4' }
            ],
            items: [
                {
                    id: 1,
                    name: 'بيتزا مارغريتا',
                    description: 'بيتزا كلاسيكية بصوص الطماطم الطازجة وجبنة الموتزاريلا وأوراق الريحان',
                    price: 45,
                    category: 'pizza',
                    image: 'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?w=400',
                    ingredients: ['طماطم', 'موتزاريلا', 'ريحان', 'زيت زيتون'],
                    allergens: ['جلوتين', 'منتجات الألبان'],
                    dietary: ['vegetarian'],
                    spiceLevel: 'mild',
                    prepTime: 25,
                    calories: 280,
                    isPopular: true,
                    isRecommended: true,
                    customization: {
                        size: ['صغيرة', 'متوسطة', 'كبيرة'],
                        crust: ['عادية', 'سميكة', 'رقيقة'],
                        extraCheese: true,
                        extraToppings: ['فطر', 'زيتون', 'فلفل']
                    }
                },
                {
                    id: 2,
                    name: 'باستا كربونارا',
                    description: 'باستا بكريمة البيض والجبن ولحم الخنزير المقدد',
                    price: 38,
                    category: 'pasta',
                    image: 'https://images.unsplash.com/photo-1612874742237-652622088e37?w=400',
                    ingredients: ['باستا', 'بيض', 'جبن بارميزان', 'لحم مقدد'],
                    allergens: ['جلوتين', 'منتجات الألبان', 'بيض'],
                    dietary: [],
                    spiceLevel: 'mild',
                    prepTime: 20,
                    calories: 420,
                    isPopular: true,
                    customization: {
                        pastaType: ['سباجيتي', 'فيتوتشيني', 'بيني'],
                        sauce: ['كلاسيكية', 'خفيفة', 'كريمية'],
                        extraBacon: true
                    }
                },
                {
                    id: 3,
                    name: 'سلطة قيصر',
                    description: 'سلطة خضراء بالدجاج المشوي وصلصة القيصر وخبز الكروتون',
                    price: 28,
                    category: 'salads',
                    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400',
                    ingredients: ['خس', 'دجاج', 'كروتون', 'بارميزان', 'صلصة قيصر'],
                    allergens: ['منتجات الألبان', 'بيض', 'غلوتين'],
                    dietary: ['gluten-free'],
                    spiceLevel: 'mild',
                    prepTime: 15,
                    calories: 220,
                    customization: {
                        protein: ['دجاج', 'روبيان', 'لا'],
                        dressing: ['قيصر', 'بلسميك', 'زيت زيتون'],
                        extraCroutons: true
                    }
                },
                {
                    id: 4,
                    name: 'تيروميسو',
                    description: 'حلوى إيطالية كلاسيكية بالكاكاو والجبن والقهوة',
                    price: 22,
                    category: 'desserts',
                    image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400',
                    ingredients: ['جبن mascarpone', 'بسكويت', 'قهوة', 'كاكاو'],
                    allergens: ['منتجات الألبان', 'جلوتين', 'بيض'],
                    dietary: ['vegetarian'],
                    spiceLevel: 'mild',
                    prepTime: 10,
                    calories: 340,
                    isRecommended: true,
                    customization: {
                        size: ['صغيرة', 'متوسطة'],
                        extraCocoa: true
                    }
                },
                {
                    id: 5,
                    name: 'لازانيا',
                    description: 'لازانيا باللحم البقري والصلصة والجبن المخبوزة',
                    price: 42,
                    category: 'mains',
                    image: 'https://images.unsplash.com/photo-1574894709920-11b28e7367e3?w=400',
                    ingredients: ['لازانيا', 'لحم بقري', 'صلصة طماطم', 'جبن', 'بصل'],
                    allergens: ['جلوتين', 'منتجات الألبان'],
                    dietary: [],
                    spiceLevel: 'mild',
                    prepTime: 30,
                    calories: 380,
                    isPopular: true,
                    customization: {
                        meat: ['بقري', 'دجاج', 'نباتي'],
                        cheeseLevel: ['عادي', 'إضافي', 'قليل'],
                        spicy: true
                    }
                },
                {
                    id: 6,
                    name: 'كابتشينو',
                    description: 'قهوة إسبريسو مع الحليب المخفوق ورشة الكاكاو',
                    price: 18,
                    category: 'beverages',
                    image: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=400',
                    ingredients: ['إسبريسو', 'حليب', 'كاكاو'],
                    allergens: ['منتجات الألبان'],
                    dietary: ['vegetarian'],
                    spiceLevel: 'mild',
                    prepTime: 5,
                    calories: 120,
                    customization: {
                        size: ['صغير', 'متوسط', 'كبير'],
                        milkType: ['عادي', 'خالي الدسم', 'صويا', 'لوز'],
                        extraShot: true,
                        flavor: ['فانيليا', 'كراميل', 'هيل', 'لا']
                    }
                }
            ]
        };
    }

    renderCategories() {
        const container = document.getElementById('categoriesContainer');
        if (!container) return;
        
        container.innerHTML = this.menuData.categories.map(category => `
            <button 
                class="category-tab flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium flex items-center space-x-reverse space-x-2 ${
                    category.id === this.currentCategory ? 'active' : ''
                }"
                onclick="qrMenu.selectCategory('${category.id}')"
                style="border-color: ${category.id === this.currentCategory ? category.color : 'transparent'}"
            >
                <i class="fas ${category.icon}"></i>
                <span>${category.name}</span>
            </button>
        `).join('');
    }

    renderMenuItems() {
        const container = document.getElementById('menuItemsContainer');
        if (!container) return;
        
        let filteredItems = this.filterMenuItems();
        
        if (filteredItems.length === 0) {
            this.showEmptyState();
            return;
        }
        
        this.hideEmptyState();
        
        container.innerHTML = filteredItems.map(item => this.createMenuItemCard(item)).join('');
    }

    filterMenuItems() {
        let items = this.menuData.items;
        
        // Filter by category
        if (this.currentCategory !== 'all') {
            items = items.filter(item => item.category === this.currentCategory);
        }
        
        // Filter by search query
        if (this.searchQuery) {
            const query = this.searchQuery.toLowerCase();
            items = items.filter(item => 
                item.name.toLowerCase().includes(query) ||
                item.description.toLowerCase().includes(query) ||
                item.ingredients.some(ing => ing.toLowerCase().includes(query))
            );
        }
        
        // Filter by active filters
        this.activeFilters.forEach(filter => {
            switch (filter) {
                case 'vegetarian':
                    items = items.filter(item => item.dietary.includes('vegetarian'));
                    break;
                case 'spicy':
                    items = items.filter(item => item.spiceLevel === 'hot' || item.spiceLevel === 'very-hot');
                    break;
                case 'gluten-free':
                    items = items.filter(item => item.dietary.includes('gluten-free'));
                    break;
                case 'popular':
                    items = items.filter(item => item.isPopular);
                    break;
            }
        });
        
        // Sort items (popular first, then recommended)
        items.sort((a, b) => {
            if (a.isPopular && !b.isPopular) return -1;
            if (!a.isPopular && b.isPopular) return 1;
            if (a.isRecommended && !b.isRecommended) return -1;
            if (!a.isRecommended && b.isRecommended) return 1;
            return 0;
        });
        
        return items;
    }

    createMenuItemCard(item) {
        const isInCart = this.cart.find(cartItem => cartItem.id === item.id);
        
        return `
            <div class="menu-item-card" onclick="qrMenu.showItemDetail(${item.id})">
                <div class="relative overflow-hidden">
                    <img src="${item.image}" alt="${item.name}" class="menu-item-image">
                    ${item.isPopular ? `
                        <div class="absolute top-2 right-2 bg-yellow-500 text-white px-2 py-1 rounded-full text-xs flex items-center">
                            <i class="fas fa-star ml-1"></i>
                            شائع
                        </div>
                    ` : ''}
                    ${item.isRecommended ? `
                        <div class="absolute top-2 left-2 bg-purple-600 text-white px-2 py-1 rounded-full text-xs flex items-center">
                            <i class="fas fa-thumbs-up ml-1"></i>
                            موصى به
                        </div>
                    ` : ''}
                    ${item.spiceLevel === 'hot' ? `
                        <div class="absolute bottom-2 right-2 bg-red-500 text-white p-2 rounded-full">
                            <i class="fas fa-pepper-hot"></i>
                        </div>
                    ` : ''}
                </div>
                <div class="p-4">
                    <div class="flex justify-between items-start mb-2">
                        <h3 class="text-lg font-semibold">${item.name}</h3>
                        <span class="text-lg font-bold text-purple-600">${item.price} ر.س</span>
                    </div>
                    <p class="text-gray-600 text-sm mb-3 line-clamp-2">${item.description}</p>
                    
                    <div class="flex items-center justify-between mb-3">
                        <div class="flex items-center text-xs text-gray-500">
                            <i class="fas fa-clock ml-1"></i>
                            <span>${item.prepTime} دقيقة</span>
                        </div>
                        <div class="flex items-center text-xs text-gray-500">
                            <i class="fas fa-fire ml-1"></i>
                            <span>${item.calories} سعر</span>
                        </div>
                    </div>
                    
                    <div class="flex flex-wrap gap-1 mb-3">
                        ${item.dietary.map(diet => `
                            <span class="bg-green-100 text-green-700 px-2 py-1 rounded text-xs">
                                ${this.getDietaryLabel(diet)}
                            </span>
                        `).join('')}
                    </div>
                    
                    ${isInCart ? `
                        <div class="quantity-selector">
                            <button class="quantity-btn" onclick="event.stopPropagation(); qrMenu.updateQuantity(${item.id}, -1)">
                                <i class="fas fa-minus"></i>
                            </button>
                            <div class="quantity-display">${isInCart.quantity}</div>
                            <button class="quantity-btn" onclick="event.stopPropagation(); qrMenu.updateQuantity(${item.id}, 1)">
                                <i class="fas fa-plus"></i>
                            </button>
                        </div>
                    ` : `
                        <button class="add-to-cart-btn w-full text-white py-2 rounded-lg flex items-center justify-center" onclick="event.stopPropagation(); qrMenu.addToCart(${item.id})">
                            <i class="fas fa-plus ml-2"></i>
                            أضف للسلة
                        </button>
                    `}
                </div>
            </div>
        `;
    }

    getDietaryLabel(diet) {
        const labels = {
            'vegetarian': 'نباتي',
            'vegan': 'نباتي كامل',
            'gluten-free': 'خالي من الجلوتين',
            'dairy-free': 'خالي من الألبان'
        };
        return labels[diet] || diet;
    }

    selectCategory(categoryId) {
        this.currentCategory = categoryId;
        this.renderCategories();
        this.renderMenuItems();
    }

    handleSearch(query) {
        this.searchQuery = query;
        this.renderMenuItems();
    }

    clearSearch() {
        this.searchQuery = '';
        document.getElementById('searchInput').value = '';
        this.renderMenuItems();
    }

    toggleFilter(filter) {
        const index = this.activeFilters.indexOf(filter);
        if (index > -1) {
            this.activeFilters.splice(index, 1);
        } else {
            this.activeFilters.push(filter);
        }
        
        // Update filter UI
        document.querySelectorAll('.filter-chip').forEach(chip => {
            chip.classList.remove('active');
        });
        
        this.activeFilters.forEach(filter => {
            document.querySelectorAll('.filter-chip').forEach(chip => {
                if (chip.textContent.includes(this.getFilterLabel(filter))) {
                    chip.classList.add('active');
                }
            });
        });
        
        this.renderMenuItems();
    }

    getFilterLabel(filter) {
        const labels = {
            'vegetarian': 'نباتي',
            'spicy': 'حار',
            'gluten-free': 'خالي من الجلوتين',
            'popular': 'شائع'
        };
        return labels[filter] || filter;
    }

    showItemDetail(itemId) {
        const item = this.menuData.items.find(i => i.id === itemId);
        if (!item) return;
        
        const modal = document.getElementById('itemDetailModal');
        const content = document.getElementById('itemDetailContent');
        
        content.innerHTML = `
            <div class="relative">
                <img src="${item.image}" alt="${item.name}" class="w-full h-64 object-cover">
                <button onclick="qrMenu.closeItemDetail()" class="absolute top-4 right-4 bg-white bg-opacity-90 text-gray-700 p-2 rounded-full">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            
            <div class="p-6">
                <div class="flex justify-between items-start mb-4">
                    <div>
                        <h2 class="text-2xl font-bold mb-2">${item.name}</h2>
                        <p class="text-gray-600">${item.description}</p>
                    </div>
                    <span class="text-2xl font-bold text-purple-600">${item.price} ر.س</span>
                </div>
                
                <div class="grid grid-cols-3 gap-4 mb-6">
                    <div class="text-center">
                        <i class="fas fa-clock text-purple-600 text-xl mb-2"></i>
                        <p class="text-sm text-gray-600">${item.prepTime} دقيقة</p>
                    </div>
                    <div class="text-center">
                        <i class="fas fa-fire text-orange-600 text-xl mb-2"></i>
                        <p class="text-sm text-gray-600">${item.calories} سعر</p>
                    </div>
                    <div class="text-center">
                        <i class="fas fa-pepper-hot text-red-600 text-xl mb-2"></i>
                        <p class="text-sm text-gray-600">${this.getSpiceLevelLabel(item.spiceLevel)}</p>
                    </div>
                </div>
                
                ${item.customization ? this.renderCustomizationOptions(item) : ''}
                
                <div class="mt-6">
                    <h3 class="font-semibold mb-3">المكونات</h3>
                    <div class="flex flex-wrap gap-2">
                        ${item.ingredients.map(ingredient => `
                            <span class="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm">
                                ${ingredient}
                            </span>
                        `).join('')}
                    </div>
                </div>
                
                ${item.allergens && item.allergens.length > 0 ? `
                    <div class="mt-4">
                        <h3 class="font-semibold mb-3 text-orange-600">مسببات الحساسية</h3>
                        <div class="flex flex-wrap gap-2">
                            ${item.allergens.map(allergen => `
                                <span class="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm">
                                    ${allergen}
                                </span>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
                
                <div class="mt-6 space-y-3">
                    <button onclick="qrMenu.addToCartWithCustomization(${item.id})" class="w-full bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 transition">
                        <i class="fas fa-shopping-cart ml-2"></i>
                        أضف للسلة
                    </button>
                    <button onclick="qrMenu.addToFavorites(${item.id})" class="w-full bg-gray-100 text-gray-700 py-3 rounded-lg hover:bg-gray-200 transition">
                        <i class="fas fa-heart ml-2"></i>
                        أضف للمفضلة
                    </button>
                </div>
            </div>
        `;
        
        modal.classList.remove('hidden');
    }

    getSpiceLevelLabel(level) {
        const labels = {
            'mild': 'معتدل',
            'medium': 'متوسط',
            'hot': 'حار',
            'very-hot': 'حار جداً'
        };
        return labels[level] || 'معتدل';
    }

    renderCustomizationOptions(item) {
        let html = '<div class="item-customization">';
        
        if (item.customization.size) {
            html += `
                <h4 class="font-semibold mb-3">الحجم</h4>
                <div class="grid grid-cols-3 gap-2 mb-4">
                    ${item.customization.size.map((size, index) => `
                        <button class="customization-option ${index === 0 ? 'selected' : ''}" data-customization="size" data-value="${size}">
                            ${size}
                        </button>
                    `).join('')}
                </div>
            `;
        }
        
        if (item.customization.crust) {
            html += `
                <h4 class="font-semibold mb-3">نوع العجينة</h4>
                <div class="grid grid-cols-3 gap-2 mb-4">
                    ${item.customization.crust.map((crust, index) => `
                        <button class="customization-option ${index === 0 ? 'selected' : ''}" data-customization="crust" data-value="${crust}">
                            ${crust}
                        </button>
                    `).join('')}
                </div>
            `;
        }
        
        if (item.customization.extraCheese) {
            html += `
                <label class="flex items-center mb-3">
                    <input type="checkbox" class="ml-2" data-customization="extraCheese">
                    <span>جبن إضافي (+5 ر.س)</span>
                </label>
            `;
        }
        
        html += '</div>';
        return html;
    }

    closeItemDetail() {
        document.getElementById('itemDetailModal').classList.add('hidden');
    }

    addToCart(itemId) {
        const item = this.menuData.items.find(i => i.id === itemId);
        if (!item) return;
        
        const existingItem = this.cart.find(cartItem => cartItem.id === itemId);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.cart.push({
                ...item,
                quantity: 1,
                customization: {}
            });
        }
        
        this.saveCartToStorage();
        this.updateCartUI();
        this.showItemAddedAnimation(item);
        this.trackAddToCart(item);
    }

    addToCartWithCustomization(itemId) {
        const item = this.menuData.items.find(i => i.id === itemId);
        if (!item) return;
        
        // Get customization options
        const customization = {};
        document.querySelectorAll('[data-customization]').forEach(element => {
            const key = element.dataset.customization;
            if (element.type === 'checkbox') {
                customization[key] = element.checked;
            } else if (element.classList.contains('selected')) {
                customization[key] = element.dataset.value;
            }
        });
        
        const existingItem = this.cart.find(cartItem => 
            cartItem.id === itemId && JSON.stringify(cartItem.customization) === JSON.stringify(customization)
        );
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.cart.push({
                ...item,
                quantity: 1,
                customization: customization
            });
        }
        
        this.saveCartToStorage();
        this.updateCartUI();
        this.closeItemDetail();
        this.showItemAddedAnimation(item);
        this.trackAddToCart(item, customization);
    }

    updateQuantity(itemId, change) {
        const item = this.cart.find(cartItem => cartItem.id === itemId);
        if (!item) return;
        
        item.quantity += change;
        
        if (item.quantity <= 0) {
            const index = this.cart.findIndex(cartItem => cartItem.id === itemId);
            this.cart.splice(index, 1);
        }
        
        this.saveCartToStorage();
        this.updateCartUI();
        this.renderMenuItems();
    }

    showCart() {
        const modal = document.getElementById('cartModal');
        const container = document.getElementById('cartItems');
        
        if (this.cart.length === 0) {
            container.innerHTML = `
                <div class="text-center py-8">
                    <i class="fas fa-shopping-cart text-6xl text-gray-300 mb-4"></i>
                    <h3 class="text-lg font-semibold text-gray-600 mb-2">السلة فارغة</h3>
                    <p class="text-gray-500">أضف بعض العناصر لبدء الطلب</p>
                </div>
            `;
        } else {
            container.innerHTML = this.cart.map(item => this.createCartItemHTML(item)).join('');
        }
        
        this.updateCartTotal();
        modal.classList.add('open');
    }

    createCartItemHTML(item) {
        const customizationText = this.getCustomizationText(item.customization);
        
        return `
            <div class="bg-gray-50 rounded-lg p-4">
                <div class="flex justify-between items-start mb-2">
                    <div class="flex-1">
                        <h4 class="font-semibold">${item.name}</h4>
                        ${customizationText ? `<p class="text-sm text-gray-600">${customizationText}</p>` : ''}
                    </div>
                    <button onclick="qrMenu.removeFromCart(${item.id})" class="text-red-500 hover:text-red-700">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
                <div class="flex justify-between items-center">
                    <div class="quantity-selector">
                        <button class="quantity-btn" onclick="qrMenu.updateQuantity(${item.id}, -1)">
                            <i class="fas fa-minus"></i>
                        </button>
                        <div class="quantity-display">${item.quantity}</div>
                        <button class="quantity-btn" onclick="qrMenu.updateQuantity(${item.id}, 1)">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                    <span class="font-bold text-purple-600">${item.price * item.quantity} ر.س</span>
                </div>
            </div>
        `;
    }

    getCustomizationText(customization) {
        const texts = [];
        
        if (customization.size) texts.push(`الحجم: ${customization.size}`);
        if (customization.crust) texts.push(`العجينة: ${customization.crust}`);
        if (customization.extraCheese) texts.push('جبن إضافي');
        if (customization.spicy) texts.push('حار');
        
        return texts.join(', ');
    }

    hideCart() {
        document.getElementById('cartModal').classList.remove('open');
    }

    removeFromCart(itemId) {
        const index = this.cart.findIndex(item => item.id === itemId);
        if (index > -1) {
            this.cart.splice(index, 1);
            this.saveCartToStorage();
            this.updateCartUI();
            this.showCart();
            this.renderMenuItems();
        }
    }

    updateCartTotal() {
        const total = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        document.getElementById('cartTotal').textContent = `${total} ر.س`;
    }

    updateCartUI() {
        const badge = document.getElementById('cartBadge');
        const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        
        if (totalItems > 0) {
            badge.textContent = totalItems;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    }

    saveCartToStorage() {
        localStorage.setItem(`qrMenu_cart_${this.tableId}`, JSON.stringify(this.cart));
    }

    loadCartFromStorage() {
        const saved = localStorage.getItem(`qrMenu_cart_${this.tableId}`);
        if (saved) {
            this.cart = JSON.parse(saved);
            this.updateCartUI();
        }
    }

    showItemAddedAnimation(item) {
        const animation = document.createElement('div');
        animation.className = 'fixed top-20 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 slide-up';
        animation.innerHTML = `
            <div class="flex items-center">
                <i class="fas fa-check-circle ml-2"></i>
                <span>تمت إضافة ${item.name} للسلة</span>
            </div>
        `;
        
        document.body.appendChild(animation);
        
        setTimeout(() => {
            if (document.body.contains(animation)) {
                document.body.removeChild(animation);
            }
        }, 2000);
    }

    addSpecialInstructions() {
        document.getElementById('instructionsModal').classList.remove('hidden');
    }

    closeInstructionsModal() {
        document.getElementById('instructionsModal').classList.add('hidden');
    }

    saveInstructions() {
        const instructions = document.getElementById('specialInstructions').value;
        localStorage.setItem(`qrMenu_instructions_${this.tableId}`, instructions);
        this.closeInstructionsModal();
        this.showToast('تم حفظ التعليمات الخاصة', 'success');
    }

    proceedToCheckout() {
        if (this.cart.length === 0) {
            this.showToast('السلة فارغة', 'error');
            return;
        }
        
        // Save cart and proceed to checkout
        const orderData = {
            tableId: this.tableId,
            restaurantId: this.restaurantId,
            items: this.cart,
            instructions: localStorage.getItem(`qrMenu_instructions_${this.tableId}`) || '',
            total: this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
            timestamp: Date.now()
        };
        
        localStorage.setItem(`qrMenu_order_${this.tableId}`, JSON.stringify(orderData));
        
        // Redirect to checkout or submit order
        this.submitOrder(orderData);
    }

    async submitOrder(orderData) {
        try {
            this.setLoading(true);
            
            const response = await fetch(`${this.apiUrl}/orders/qr`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(orderData)
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.showToast('تم إرسال الطلب بنجاح!', 'success');
                this.clearCart();
                this.showOrderConfirmation(result.data);
            } else {
                this.showToast(result.message || 'فشل إرسال الطلب', 'error');
            }
        } catch (error) {
            console.error('Submit order error:', error);
            this.showToast('حدث خطأ أثناء إرسال الطلب', 'error');
        } finally {
            this.setLoading(false);
        }
    }

    clearCart() {
        this.cart = [];
        this.saveCartToStorage();
        this.updateCartUI();
        this.hideCart();
        this.renderMenuItems();
    }

    showOrderConfirmation(orderData) {
        // Show order confirmation modal
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4';
        modal.innerHTML = `
            <div class="bg-white rounded-lg p-6 max-w-md w-full text-center">
                <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i class="fas fa-check text-green-600 text-2xl"></i>
                </div>
                <h3 class="text-xl font-bold mb-2">تم استلام طلبك!</h3>
                <p class="text-gray-600 mb-4">رقم الطلب: #${orderData.orderNumber}</p>
                <p class="text-sm text-gray-500 mb-6">سيتم إعداد طلبك وتقديمه في أقرب وقت</p>
                <button onclick="qrMenu.closeOrderConfirmation()" class="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition">
                    حسناً
                </button>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    closeOrderConfirmation() {
        const modal = document.querySelector('.fixed.inset-0');
        if (modal) {
            document.body.removeChild(modal);
        }
    }

    showTableInfo() {
        this.showToast(`أنت في الطاولة ${this.tableId}`, 'info');
    }

    showLanguageSelector() {
        // Show language selection modal
        this.showToast('جاري تحديد اللغة...', 'info');
    }

    setupEventListeners() {
        // Handle customization option clicks
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('customization-option')) {
                const customization = e.target.dataset.customization;
                const options = document.querySelectorAll(`[data-customization="${customization}"]`);
                
                options.forEach(option => option.classList.remove('selected'));
                e.target.classList.add('selected');
            }
        });
        
        // Handle offline/online status
        window.addEventListener('online', () => {
            this.showToast('تم استعادة الاتصال بالإنترنت', 'success');
            this.syncOfflineData();
        });
        
        window.addEventListener('offline', () => {
            this.showToast('انقطع الاتصال بالإنترنت', 'warning');
        });
    }

    initializeRealTimeUpdates() {
        // Connect to WebSocket for real-time updates
        if (window.WebSocket) {
            const ws = new WebSocket(`ws://localhost:3005/qr-menu/${this.tableId}`);
            
            ws.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleRealTimeUpdate(data);
            };
            
            ws.onerror = (error) => {
                console.error('WebSocket error:', error);
            };
        }
    }

    handleRealTimeUpdate(data) {
        switch (data.type) {
            case 'menu_update':
                this.loadMenuData();
                break;
            case 'order_status':
                this.showOrderStatusUpdate(data.order);
                break;
            case 'special_offer':
                this.showSpecialOffer(data.offer);
                break;
        }
    }

    showOrderStatusUpdate(order) {
        this.showToast(`تحديث الطلب: ${order.status}`, 'info');
    }

    showSpecialOffer(offer) {
        this.showToast(`عرض خاص: ${offer.title}`, 'info');
    }

    trackUserSession() {
        // Track user interactions for analytics
        const sessionData = {
            tableId: this.tableId,
            restaurantId: this.restaurantId,
            startTime: Date.now(),
            userAgent: navigator.userAgent,
            language: navigator.language
        };
        
        localStorage.setItem(`qrMenu_session_${this.tableId}`, JSON.stringify(sessionData));
    }

    trackAddToCart(item, customization = {}) {
        // Track add to cart event for analytics
        const trackingData = {
            itemId: item.id,
            itemName: item.name,
            price: item.price,
            category: item.category,
            customization: customization,
            timestamp: Date.now(),
            tableId: this.tableId
        };
        
        // Send to analytics endpoint
        fetch(`${this.apiUrl}/analytics/qr-add-to-cart`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(trackingData)
        }).catch(error => console.error('Analytics tracking error:', error));
    }

    addToFavorites(itemId) {
        // Add item to favorites
        const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
        if (!favorites.includes(itemId)) {
            favorites.push(itemId);
            localStorage.setItem('favorites', JSON.stringify(favorites));
            this.showToast('تمت الإضافة للمفضلة', 'success');
        } else {
            this.showToast('العنصر موجود بالفعل في المفضلة', 'info');
        }
    }

    async syncOfflineData() {
        // Sync any offline data when connection is restored
        const offlineOrder = localStorage.getItem(`qrMenu_order_${this.tableId}`);
        if (offlineOrder) {
            try {
                const orderData = JSON.parse(offlineOrder);
                await this.submitOrder(orderData);
                localStorage.removeItem(`qrMenu_order_${this.tableId}`);
            } catch (error) {
                console.error('Sync failed:', error);
            }
        }
    }

    setLoading(isLoading) {
        this.isLoading = isLoading;
        const loadingState = document.getElementById('loadingState');
        const menuContainer = document.getElementById('menuItemsContainer');
        
        if (isLoading) {
            loadingState.classList.remove('hidden');
            menuContainer.classList.add('hidden');
        } else {
            loadingState.classList.add('hidden');
            menuContainer.classList.remove('hidden');
        }
    }

    showEmptyState() {
        document.getElementById('emptyState').classList.remove('hidden');
        document.getElementById('menuItemsContainer').classList.add('hidden');
    }

    hideEmptyState() {
        document.getElementById('emptyState').classList.add('hidden');
        document.getElementById('menuItemsContainer').classList.remove('hidden');
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `fixed top-4 left-1/2 transform -translate-x-1/2 z-50 p-4 rounded-lg shadow-lg text-white ${
            type === 'success' ? 'bg-green-500' :
            type === 'error' ? 'bg-red-500' :
            type === 'warning' ? 'bg-yellow-500' :
            'bg-blue-500'
        }`;
        toast.innerHTML = `
            <div class="flex items-center">
                <i class="fas ${
                    type === 'success' ? 'fa-check-circle' :
                    type === 'error' ? 'fa-exclamation-circle' :
                    type === 'warning' ? 'fa-exclamation-triangle' :
                    'fa-info-circle'
                } ml-2"></i>
                <span>${message}</span>
            </div>
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            if (document.body.contains(toast)) {
                document.body.removeChild(toast);
            }
        }, 3000);
    }
}

// Initialize QR menu system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.qrMenu = new QRMenuSystem();
});

// Make qrMenu globally accessible
window.qrMenu = qrMenu;
