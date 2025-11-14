// Advanced Online Ordering and Payment System
class OnlineOrderingSystem {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.wsUrl = options.wsUrl || 'ws://localhost:3005/orders';
        this.cart = [];
        this.menu = [];
        this.currentCategory = 'appetizers';
        this.currentOrderType = null;
        this.currentCheckoutStep = 1;
        this.selectedItem = null;
        this.selectedQuantity = 1;
        this.selectedPaymentMethod = null;
        this.selectedDeliveryTime = 'asap';
        this.deliveryAddress = null;
        this.promoCode = null;
        this.orderHistory = [];
        this.userProfile = null;
        this.charts = {};
        this.wsConnection = null;
        this.init();
    }

    init() {
        this.loadInitialData();
        this.setupEventListeners();
        this.connectWebSocket();
        this.loadUserProfile();
        this.initializePaymentGateways();
    }

    async loadInitialData() {
        try {
            const response = await fetch(`${this.apiUrl}/online-ordering`);
            const result = await response.json();
            
            if (result.success) {
                this.menu = result.data.menu;
                this.orderHistory = result.data.orderHistory || [];
            } else {
                this.generateMockMenu();
            }
            
            this.renderMenu();
            this.updateCart();
        } catch (error) {
            console.error('Failed to load initial data:', error);
            this.generateMockMenu();
            this.renderMenu();
            this.updateCart();
        }
    }

    generateMockMenu() {
        this.menu = [
            {
                id: 1,
                name: 'سلطة كيزر',
                category: 'appetizers',
                price: 28,
                description: 'خس، دجاج، بارميزان، خبز كروتون',
                image: 'https://images.unsplash.com/photo-1528670483862-6f356e8db272?w=400',
                rating: 4.5,
                tags: ['special', 'vegetarian'],
                nutrition: { calories: 220, protein: 18, carbs: 12, fat: 8 },
                allergens: ['gluten'],
                preparationTime: 10,
                available: true
            },
            {
                id: 2,
                name: 'حساء الطماطم',
                category: 'appetizers',
                price: 18,
                description: 'طماطم طازجة، كريمة، أعشاب إيطالية',
                image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400',
                rating: 4.0,
                tags: ['vegetarian'],
                nutrition: { calories: 150, protein: 6, carbs: 20, fat: 5 },
                allergens: ['dairy'],
                preparationTime: 8,
                available: true
            },
            {
                id: 3,
                name: 'باستا ألبفريدو',
                category: 'pasta',
                price: 45,
                originalPrice: 55,
                discount: 20,
                description: 'معكرونة، كريمة، دجاج، بارميزان',
                image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400',
                rating: 5.0,
                tags: ['bestseller'],
                nutrition: { calories: 480, protein: 32, carbs: 45, fat: 18 },
                allergens: ['gluten', 'dairy'],
                preparationTime: 20,
                available: true,
                customization: {
                    pasta: ['spaghetti', 'penne', 'fettuccine'],
                    protein: ['chicken', 'shrimp', 'none'],
                    extras: ['extra_cheese', 'extra_chicken', 'mushrooms']
                }
            },
            {
                id: 4,
                name: 'لازانيا',
                category: 'pasta',
                price: 52,
                description: 'صلصة البولونيز، جبنة الموزاريلا',
                image: 'https://images.unsplash.com/photo-1595295416056-06726ca6ec0b?w=400',
                rating: 4.7,
                tags: ['spicy'],
                nutrition: { calories: 520, protein: 28, carbs: 48, fat: 22 },
                allergens: ['gluten', 'dairy'],
                preparationTime: 25,
                available: true
            },
            {
                id: 5,
                name: 'بيتزا مارغريتا',
                category: 'pizza',
                price: 38,
                description: 'صلصة الطماطم، جبنة الموزاريلا، ريحان',
                image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400',
                rating: 4.2,
                tags: ['vegetarian'],
                nutrition: { calories: 280, protein: 12, carbs: 35, fat: 10 },
                allergens: ['gluten', 'dairy'],
                preparationTime: 15,
                available: true,
                customization: {
                    size: ['small', 'medium', 'large'],
                    crust: ['thin', 'thick', 'stuffed'],
                    extras: ['extra_cheese', 'extra_tomato', 'garlic']
                }
            },
            {
                id: 6,
                name: 'بيتزا بيبروني',
                category: 'pizza',
                price: 48,
                description: 'بيبروني، فلفل، زيتون، جبنة',
                image: 'https://images.unsplash.com/photo-1595295416056-06726ca6ec0b?w=400',
                rating: 4.8,
                tags: ['spicy'],
                nutrition: { calories: 320, protein: 16, carbs: 38, fat: 14 },
                allergens: ['gluten', 'dairy'],
                preparationTime: 18,
                available: true
            },
            {
                id: 7,
                name: 'دجاج المشوي',
                category: 'mains',
                price: 68,
                description: 'دجاج مشوي مع خضار وبطاطس',
                image: 'https://images.unsplash.com/photo-1546833998-b9fdd1e80671?w=400',
                rating: 4.9,
                tags: ['special'],
                nutrition: { calories: 420, protein: 45, carbs: 25, fat: 12 },
                allergens: [],
                preparationTime: 30,
                available: true
            },
            {
                id: 8,
                name: 'سمك السلمون',
                category: 'mains',
                price: 88,
                description: 'سلمون مشوي مع ليمون وأعشاب',
                image: 'https://images.unsplash.com/photo-1546833998-b9fdd1e80671?w=400',
                rating: 4.6,
                tags: ['bestseller'],
                nutrition: { calories: 380, protein: 42, carbs: 15, fat: 18 },
                allergens: ['fish'],
                preparationTime: 25,
                available: true
            },
            {
                id: 9,
                name: 'تيشيز كيك',
                category: 'desserts',
                price: 25,
                description: 'جبنة كريمية مع قشطة',
                image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400',
                rating: 5.0,
                tags: ['special'],
                nutrition: { calories: 320, protein: 6, carbs: 28, fat: 20 },
                allergens: ['dairy', 'eggs'],
                preparationTime: 5,
                available: true
            },
            {
                id: 10,
                name: 'تيراميسو',
                category: 'desserts',
                price: 28,
                description: 'كاكاو، قهوة، جبنة ماسكاربوني',
                image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400',
                rating: 4.4,
                tags: ['vegetarian'],
                nutrition: { calories: 280, protein: 5, carbs: 32, fat: 14 },
                allergens: ['dairy', 'eggs', 'caffeine'],
                preparationTime: 5,
                available: true
            },
            {
                id: 11,
                name: 'عصير برتقال طازج',
                category: 'beverages',
                price: 12,
                description: 'برتقال طازج مع ثلج',
                image: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400',
                rating: 4.1,
                tags: ['vegetarian', 'vegan'],
                nutrition: { calories: 110, protein: 2, carbs: 26, fat: 0 },
                allergens: [],
                preparationTime: 3,
                available: true
            },
            {
                id: 12,
                name: 'إسبريسو',
                category: 'beverages',
                price: 8,
                description: 'قهوة إيطالية أصيلة',
                image: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?w=400',
                rating: 4.6,
                tags: ['special'],
                nutrition: { calories: 5, protein: 0, carbs: 1, fat: 0 },
                allergens: ['caffeine'],
                preparationTime: 2,
                available: true
            }
        ];
    }

    renderMenu() {
        const categories = ['appetizers', 'pasta', 'pizza', 'mains', 'desserts', 'beverages'];
        
        categories.forEach(category => {
            const container = document.getElementById(`${category}Category`);
            if (!container) return;
            
            const categoryItems = this.menu.filter(item => item.category === category);
            
            if (categoryItems.length === 0) {
                container.innerHTML = '<div class="text-center py-8 text-gray-500">لا توجد أصناف في هذه الفئة</div>';
                return;
            }
            
            container.innerHTML = `
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    ${categoryItems.map(item => this.createMenuItemCard(item)).join('')}
                </div>
            `;
        });
    }

    createMenuItemCard(item) {
        const priceDisplay = item.originalPrice ? 
            `<span class="price-tag">${item.price} ر.س</span>
             <span class="original-price">${item.originalPrice} ر.س</span>
             <span class="discount-badge">-${item.discount}%</span>` :
            `<span class="price-tag">${item.price} ر.س</span>`;
        
        const tags = item.tags.map(tag => {
            const tagClasses = {
                'special': 'special-tag',
                'bestseller': 'special-tag',
                'vegetarian': 'vegetarian-tag',
                'vegan': 'vegetarian-tag',
                'spicy': 'spicy-tag'
            };
            const tagTexts = {
                'special': 'خاص',
                'bestseller': 'الأكثر مبيعاً',
                'vegetarian': 'نباتي',
                'vegan': 'نباتي صارم',
                'spicy': 'حار'
            };
            return `<span class="${tagClasses[tag] || 'tag'}">${tagTexts[tag] || tag}</span>`;
        }).join('');
        
        const stars = this.generateStars(item.rating);
        
        return `
            <div class="menu-item-card" onclick="orderingSystem.showItemDetails(${item.id})">
                <img src="${item.image}" alt="${item.name}" class="w-full h-48 object-cover">
                <div class="p-4">
                    <div class="flex justify-between items-start mb-2">
                        <h3 class="font-bold">${item.name}</h3>
                        <div class="text-left">
                            ${priceDisplay}
                        </div>
                    </div>
                    <p class="text-gray-600 text-sm mb-2">${item.description}</p>
                    <div class="flex items-center justify-between">
                        <div class="flex gap-1">
                            ${tags}
                        </div>
                        <div class="rating-stars">
                            ${stars}
                            <span class="text-sm text-gray-600 mr-1">${item.rating}</span>
                        </div>
                    </div>
                    <div class="mt-2 text-sm text-gray-600">
                        <i class="fas fa-clock ml-1"></i>
                        ${item.preparationTime} دقيقة
                    </div>
                </div>
            </div>
        `;
    }

    // Order Type Selection
    selectOrderType(type) {
        this.currentOrderType = type;
        
        // Update UI
        document.querySelectorAll('.order-type-card').forEach(card => {
            card.classList.remove('selected');
        });
        event.currentTarget.classList.add('selected');
        
        // Update delivery fee based on order type
        this.updateDeliveryFee();
        
        // Show appropriate sections
        if (type === 'delivery') {
            this.showDeliveryOptions();
        } else if (type === 'pickup') {
            this.showPickupOptions();
        } else if (type === 'dinein') {
            this.showDineInOptions();
        }
    }

    showDeliveryOptions() {
        // Implementation for delivery options
        this.showNotification('تم اختيار التوصيل', 'success');
    }

    showPickupOptions() {
        // Implementation for pickup options
        this.showNotification('تم اختيار الاستلام من المطعم', 'success');
    }

    showDineInOptions() {
        // Implementation for dine-in options
        this.showNotification('تم اختيار التناول في المطعم', 'success');
    }

    // Category Navigation
    switchCategory(category) {
        this.currentCategory = category;
        
        // Update tabs
        document.querySelectorAll('.category-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        event.target.classList.add('active');
        
        // Update content
        document.querySelectorAll('.category-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${category}Category`).classList.add('active');
    }

    // Search
    searchMenu(term) {
        if (!term) {
            this.renderMenu();
            return;
        }
        
        const filteredMenu = this.menu.filter(item => 
            item.name.toLowerCase().includes(term.toLowerCase()) ||
            item.description.toLowerCase().includes(term.toLowerCase())
        );
        
        // Update current category with filtered results
        const container = document.getElementById(`${this.currentCategory}Category`);
        if (container) {
            if (filteredMenu.length === 0) {
                container.innerHTML = '<div class="text-center py-8 text-gray-500">لا توجد نتائج للبحث</div>';
            } else {
                container.innerHTML = `
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        ${filteredMenu.map(item => this.createMenuItemCard(item)).join('')}
                    </div>
                `;
            }
        }
    }

    // Item Details Modal
    showItemDetails(itemId) {
        const item = this.menu.find(i => i.id === itemId);
        if (!item) return;
        
        this.selectedItem = item;
        this.selectedQuantity = 1;
        
        const modal = document.getElementById('itemDetailsModal');
        
        // Update modal content
        document.getElementById('modalItemName').textContent = item.name;
        document.getElementById('modalItemImage').src = item.image;
        document.getElementById('modalItemDescription').textContent = item.description;
        document.getElementById('modalItemPrice').textContent = item.price + ' ر.س';
        document.getElementById('modalItemRating').innerHTML = this.generateStars(item.rating) + 
            `<span class="text-sm text-gray-600 mr-1">${item.rating}</span>`;
        
        // Update quantity display
        document.getElementById('quantityDisplay').textContent = this.selectedQuantity;
        document.getElementById('decreaseBtn').disabled = this.selectedQuantity <= 1;
        
        // Show customization options if available
        this.renderCustomizationOptions(item);
        
        // Clear special instructions
        document.getElementById('specialInstructions').value = '';
        
        modal.classList.remove('hidden');
    }

    renderCustomizationOptions(item) {
        const container = document.getElementById('customizationOptions');
        
        if (!item.customization) {
            container.innerHTML = '';
            return;
        }
        
        let html = '<div class="space-y-3">';
        
        Object.entries(item.customization).forEach(([key, options]) => {
            const labels = {
                'pasta': 'نوع المعكرونة',
                'protein': 'البروتين',
                'extras': 'إضافات',
                'size': 'الحجم',
                'crust': 'القشرة'
            };
            
            html += `
                <div class="form-group">
                    <label class="form-label">${labels[key] || key}</label>
                    <select class="form-select" id="custom_${key}">
                        ${options.map(option => 
                            `<option value="${option}">${this.getOptionLabel(option)}</option>`
                        ).join('')}
                    </select>
                </div>
            `;
        });
        
        html += '</div>';
        container.innerHTML = html;
    }

    getOptionLabel(option) {
        const labels = {
            'spaghetti': 'سباجيتي',
            'penne': 'بيني',
            'fettuccine': 'فيتوتشيني',
            'chicken': 'دجاج',
            'shrimp': 'روبيان',
            'none': 'بدون',
            'extra_cheese': 'جبنة إضافية',
            'extra_chicken': 'دجاج إضافي',
            'mushrooms': 'فطر',
            'small': 'صغير',
            'medium': 'متوسط',
            'large': 'كبير',
            'thin': 'رقيقة',
            'thick': 'سميكة',
            'stuffed': 'محشوة',
            'extra_tomato': 'طماطم إضافية',
            'garlic': 'ثوم'
        };
        return labels[option] || option;
    }

    // Quantity Controls
    increaseQuantity() {
        this.selectedQuantity++;
        document.getElementById('quantityDisplay').textContent = this.selectedQuantity;
        document.getElementById('decreaseBtn').disabled = false;
    }

    decreaseQuantity() {
        if (this.selectedQuantity > 1) {
            this.selectedQuantity--;
            document.getElementById('quantityDisplay').textContent = this.selectedQuantity;
            if (this.selectedQuantity <= 1) {
                document.getElementById('decreaseBtn').disabled = true;
            }
        }
    }

    // Cart Management
    addToCart() {
        if (!this.selectedItem) return;
        
        const specialInstructions = document.getElementById('specialInstructions').value;
        
        // Get customization options
        let customization = {};
        if (this.selectedItem.customization) {
            Object.keys(this.selectedItem.customization).forEach(key => {
                const select = document.getElementById(`custom_${key}`);
                if (select) {
                    customization[key] = select.value;
                }
            });
        }
        
        const cartItem = {
            id: Date.now(),
            item: this.selectedItem,
            quantity: this.selectedQuantity,
            specialInstructions,
            customization,
            addedAt: new Date()
        };
        
        this.cart.push(cartItem);
        this.updateCart();
        this.closeModal('itemDetailsModal');
        this.showNotification('تمت إضافة الصنف إلى السلة', 'success');
    }

    removeFromCart(cartItemId) {
        this.cart = this.cart.filter(item => item.id !== cartItemId);
        this.updateCart();
        this.showNotification('تم حذف الصنف من السلة', 'info');
    }

    updateCartQuantity(cartItemId, newQuantity) {
        const cartItem = this.cart.find(item => item.id === cartItemId);
        if (cartItem) {
            if (newQuantity <= 0) {
                this.removeFromCart(cartItemId);
            } else {
                cartItem.quantity = newQuantity;
                this.updateCart();
            }
        }
    }

    updateCart() {
        const cartItemsContainer = document.getElementById('cartItems');
        const cartCount = document.getElementById('cartCount');
        const floatingCartCount = document.getElementById('floatingCartCount');
        const checkoutBtn = document.getElementById('checkoutBtn');
        
        if (this.cart.length === 0) {
            cartItemsContainer.innerHTML = `
                <div class="text-center py-8 text-gray-500">
                    <i class="fas fa-shopping-cart text-4xl mb-2"></i>
                    <p>السلة فارغة</p>
                </div>
            `;
            checkoutBtn.disabled = true;
        } else {
            cartItemsContainer.innerHTML = this.cart.map(cartItem => this.createCartItem(cartItem)).join('');
            checkoutBtn.disabled = !this.currentOrderType || this.getSubtotal() < 30;
        }
        
        // Update cart count
        const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;
        floatingCartCount.textContent = totalItems;
        
        // Update totals
        this.updateTotals();
    }

    createCartItem(cartItem) {
        const item = cartItem.item;
        const customizationText = this.getCustomizationText(cartItem.customization);
        
        return `
            <div class="cart-item">
                <div class="flex justify-between items-start mb-2">
                    <div class="flex-1">
                        <h4 class="font-bold">${item.name}</h4>
                        ${customizationText ? `<p class="text-sm text-gray-600">${customizationText}</p>` : ''}
                        ${cartItem.specialInstructions ? `<p class="text-sm text-gray-500">${cartItem.specialInstructions}</p>` : ''}
                    </div>
                    <button onclick="orderingSystem.removeFromCart(${cartItem.id})" class="text-red-500 hover:text-red-700">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
                
                <div class="flex justify-between items-center">
                    <div class="quantity-control">
                        <button class="quantity-btn" onclick="orderingSystem.updateCartQuantity(${cartItem.id}, ${cartItem.quantity - 1})">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span class="quantity-display">${cartItem.quantity}</span>
                        <button class="quantity-btn" onclick="orderingSystem.updateCartQuantity(${cartItem.id}, ${cartItem.quantity + 1})">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                    <span class="font-bold">${(item.price * cartItem.quantity).toFixed(2)} ر.س</span>
                </div>
            </div>
        `;
    }

    getCustomizationText(customization) {
        if (!customization || Object.keys(customization).length === 0) return '';
        
        const parts = Object.entries(customization).map(([key, value]) => {
            return this.getOptionLabel(value);
        });
        
        return parts.join(', ');
    }

    updateTotals() {
        const subtotal = this.getSubtotal();
        const deliveryFee = this.getDeliveryFee();
        const discount = this.getDiscount();
        const total = subtotal + deliveryFee - discount;
        
        document.getElementById('subtotal').textContent = subtotal.toFixed(2) + ' ر.س';
        document.getElementById('deliveryFee').textContent = deliveryFee.toFixed(2) + ' ر.س';
        document.getElementById('discount').textContent = '-' + discount.toFixed(2) + ' ر.س';
        document.getElementById('total').textContent = total.toFixed(2) + ' ر.س';
    }

    getSubtotal() {
        return this.cart.reduce((sum, cartItem) => 
            sum + (cartItem.item.price * cartItem.quantity), 0
        );
    }

    getDeliveryFee() {
        if (!this.currentOrderType) return 0;
        
        const fees = {
            'delivery': 15,
            'pickup': 0,
            'dinein': 0
        };
        
        return fees[this.currentOrderType] || 0;
    }

    getDiscount() {
        if (!this.promoCode) return 0;
        
        // Mock promo code logic
        const promoCodes = {
            'SAVE10': 0.1,
            'SAVE20': 0.2,
            'WELCOME': 0.15
        };
        
        const discountRate = promoCodes[this.promoCode.toUpperCase()] || 0;
        return this.getSubtotal() * discountRate;
    }

    updateDeliveryFee() {
        this.updateTotals();
    }

    // Promo Code
    applyPromoCode() {
        const input = document.getElementById('promoCodeInput');
        const code = input.value.trim().toUpperCase();
        
        if (!code) {
            this.showNotification('يرجى إدخال كود الخصم', 'error');
            return;
        }
        
        // Mock validation
        const validCodes = ['SAVE10', 'SAVE20', 'WELCOME'];
        
        if (validCodes.includes(code)) {
            this.promoCode = code;
            this.updateTotals();
            this.showNotification('تم تطبيق كود الخصم بنجاح', 'success');
            input.disabled = true;
            input.nextElementSibling.disabled = true;
        } else {
            this.showNotification('كود الخصم غير صالح', 'error');
        }
    }

    // Checkout Process
    startCheckout() {
        if (this.cart.length === 0) {
            this.showNotification('السلة فارغة', 'error');
            return;
        }
        
        if (!this.currentOrderType) {
            this.showNotification('يرجى اختيار نوع الطلب', 'error');
            return;
        }
        
        if (this.getSubtotal() < 30) {
            this.showNotification('الحد الأدنى للطلب 30 ر.س', 'error');
            return;
        }
        
        this.currentCheckoutStep = 1;
        this.showCheckoutModal();
        this.loadSavedAddresses();
    }

    showCheckoutModal() {
        const modal = document.getElementById('checkoutModal');
        modal.classList.remove('hidden');
        
        // Show first step
        this.showCheckoutStep(1);
    }

    showCheckoutStep(step) {
        // Hide all steps
        document.querySelectorAll('.checkout-step').forEach(stepEl => {
            stepEl.classList.remove('active');
        });
        
        // Show current step
        document.getElementById(`checkoutStep${step}`).classList.add('active');
        
        // Update step indicators
        for (let i = 1; i <= 3; i++) {
            const indicator = document.getElementById(`step${i}Indicator`);
            const text = indicator.nextElementSibling;
            
            if (i < step) {
                indicator.className = 'w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center font-bold';
                indicator.innerHTML = '<i class="fas fa-check"></i>';
                text.classList.remove('text-gray-600');
            } else if (i === step) {
                indicator.className = 'w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold';
                indicator.textContent = i;
                text.classList.remove('text-gray-600');
            } else {
                indicator.className = 'w-8 h-8 rounded-full bg-gray-300 text-gray-600 flex items-center justify-center font-bold';
                indicator.textContent = i;
                text.classList.add('text-gray-600');
            }
        }
    }

    loadSavedAddresses() {
        const container = document.getElementById('savedAddresses');
        
        // Mock saved addresses
        const addresses = [
            {
                id: 1,
                type: 'home',
                area: 'الرياض',
                district: 'النخيل',
                street: 'شارع الملك فهد',
                building: '123',
                landmark: 'بجانب المسجد'
            },
            {
                id: 2,
                type: 'work',
                area: 'الرياض',
                district: 'العليا',
                street: 'شارع طارق بن زياد',
                building: '456',
                landmark: 'برج الأعمال'
            }
        ];
        
        container.innerHTML = addresses.map(address => `
            <div class="delivery-address" onclick="orderingSystem.selectAddress(${address.id})">
                <div class="flex items-center justify-between">
                    <div class="flex items-center">
                        <i class="fas fa-${address.type === 'home' ? 'home' : 'briefcase'} text-purple-600 ml-2"></i>
                        <div>
                            <div class="font-bold">${address.type === 'home' ? 'المنزل' : 'العمل'}</div>
                            <div class="text-sm text-gray-600">
                                ${address.area} - ${address.district} - ${address.street} - ${address.building}
                                ${address.landmark ? ` (${address.landmark})` : ''}
                            </div>
                        </div>
                    </div>
                    <i class="fas fa-check-circle text-purple-600 hidden"></i>
                </div>
            </div>
        `).join('');
    }

    selectAddress(addressId) {
        // Remove previous selection
        document.querySelectorAll('.delivery-address').forEach(addr => {
            addr.classList.remove('selected');
            addr.querySelector('.fa-check-circle').classList.add('hidden');
        });
        
        // Add new selection
        event.currentTarget.classList.add('selected');
        event.currentTarget.querySelector('.fa-check-circle').classList.remove('hidden');
        
        this.deliveryAddress = addressId;
    }

    showNewAddressForm() {
        const form = document.getElementById('newAddressForm');
        form.classList.toggle('hidden');
    }

    selectDeliveryTime(type) {
        this.selectedDeliveryTime = type;
        
        // Update UI
        document.querySelectorAll('.time-slot').forEach(slot => {
            slot.classList.remove('selected');
        });
        event.currentTarget.classList.add('selected');
        
        // Show/hide scheduled time options
        const scheduledOptions = document.getElementById('scheduledTimeOptions');
        if (type === 'scheduled') {
            scheduledOptions.classList.remove('hidden');
            this.generateTimeSlots();
        } else {
            scheduledOptions.classList.add('hidden');
        }
    }

    generateTimeSlots() {
        const container = document.getElementById('scheduledTimeOptions').querySelector('.grid');
        const now = new Date();
        const slots = [];
        
        // Generate time slots for the next 3 hours
        for (let i = 0; i < 12; i++) {
            const time = new Date(now.getTime() + (i * 15) * 60000);
            const timeStr = time.toLocaleTimeString('ar-SA', { 
                hour: '2-digit', 
                minute: '2-digit' 
            });
            
            const isAvailable = Math.random() > 0.3; // Mock availability
            
            slots.push(`
                <button class="time-slot ${!isAvailable ? 'disabled' : ''}" 
                        ${!isAvailable ? 'disabled' : `onclick="orderingSystem.selectTimeSlot('${timeStr}')"`}>
                    <div class="font-bold">${timeStr}</div>
                    ${!isAvailable ? '<div class="text-sm text-red-600">محجوز</div>' : ''}
                </button>
            `);
        }
        
        container.innerHTML = slots.join('');
    }

    selectTimeSlot(time) {
        // Update UI
        document.querySelectorAll('#scheduledTimeOptions .time-slot').forEach(slot => {
            slot.classList.remove('selected');
        });
        event.currentTarget.classList.add('selected');
        
        this.selectedScheduledTime = time;
    }

    // Checkout Navigation
    goToStep1() {
        this.currentCheckoutStep = 1;
        this.showCheckoutStep(1);
    }

    goToStep2() {
        // Validate step 1
        if (!this.validateStep1()) {
            return;
        }
        
        this.currentCheckoutStep = 2;
        this.showCheckoutStep(2);
    }

    goToStep3() {
        // Validate step 2
        if (!this.validateStep2()) {
            return;
        }
        
        this.generateOrderSummary();
        this.currentCheckoutStep = 3;
        this.showCheckoutStep(3);
    }

    validateStep1() {
        const name = document.getElementById('customerName').value.trim();
        const phone = document.getElementById('customerPhone').value.trim();
        
        if (!name) {
            this.showNotification('يرجى إدخال الاسم الكامل', 'error');
            return false;
        }
        
        if (!phone) {
            this.showNotification('يرجى إدخال رقم الهاتف', 'error');
            return false;
        }
        
        if (this.currentOrderType === 'delivery' && !this.deliveryAddress) {
            this.showNotification('يرجى اختيار عنوان التوصيل', 'error');
            return false;
        }
        
        return true;
    }

    validateStep2() {
        if (!this.selectedPaymentMethod) {
            this.showNotification('يرجى اختيار طريقة الدفع', 'error');
            return false;
        }
        
        return true;
    }

    // Payment Method Selection
    selectPaymentMethod(method) {
        this.selectedPaymentMethod = method;
        
        // Update UI
        document.querySelectorAll('.payment-method').forEach(paymentMethod => {
            paymentMethod.classList.remove('selected');
            paymentMethod.querySelector('.fa-check-circle').classList.add('hidden');
        });
        event.currentTarget.classList.add('selected');
        event.currentTarget.querySelector('.fa-check-circle').classList.remove('hidden');
        
        // Enable next button
        document.getElementById('step2NextBtn').disabled = false;
    }

    generateOrderSummary() {
        const container = document.getElementById('orderSummaryItems');
        const deliveryInfo = document.getElementById('deliveryInfoSummary');
        const paymentInfo = document.getElementById('paymentInfoSummary');
        const finalTotal = document.getElementById('finalTotal');
        
        // Order items
        container.innerHTML = this.cart.map(cartItem => `
            <div class="flex justify-between">
                <span>${cartItem.item.name} × ${cartItem.quantity}</span>
                <span>${(cartItem.item.price * cartItem.quantity).toFixed(2)} ر.س</span>
            </div>
        `).join('');
        
        // Delivery info
        const name = document.getElementById('customerName').value;
        const phone = document.getElementById('customerPhone').value;
        deliveryInfo.innerHTML = `
            <div class="text-sm">
                <div><strong>الاسم:</strong> ${name}</div>
                <div><strong>الهاتف:</strong> ${phone}</div>
                <div><strong>نوع الطلب:</strong> ${this.getOrderTypeText(this.currentOrderType)}</div>
                <div><strong>وقت التوصيل:</strong> ${this.getDeliveryTimeText()}</div>
            </div>
        `;
        
        // Payment info
        paymentInfo.innerHTML = `
            <div class="text-sm">
                <div><strong>طريقة الدفع:</strong> ${this.getPaymentMethodText(this.selectedPaymentMethod)}</div>
            </div>
        `;
        
        // Final total
        const subtotal = this.getSubtotal();
        const deliveryFee = this.getDeliveryFee();
        const discount = this.getDiscount();
        const total = subtotal + deliveryFee - discount;
        finalTotal.textContent = total.toFixed(2) + ' ر.س';
    }

    getOrderTypeText(type) {
        const types = {
            'delivery': 'توصيل',
            'pickup': 'استلام من المطعم',
            'dinein': 'تناول في المطعم'
        };
        return types[type] || type;
    }

    getDeliveryTimeText() {
        if (this.selectedDeliveryTime === 'asap') {
            return 'أسرع وقت ممكن (30-45 دقيقة)';
        } else {
            return this.selectedScheduledTime || 'وقت محدد';
        }
    }

    getPaymentMethodText(method) {
        const methods = {
            'card': 'بطاقة ائتمان',
            'stcpay': 'STC Pay',
            'applepay': 'Apple Pay',
            'cash': 'دفع عند الاستلام'
        };
        return methods[method] || method;
    }

    // Place Order
    async placeOrder() {
        try {
            const orderData = {
                id: Date.now(),
                items: this.cart,
                customer: {
                    name: document.getElementById('customerName').value,
                    phone: document.getElementById('customerPhone').value
                },
                orderType: this.currentOrderType,
                deliveryAddress: this.deliveryAddress,
                deliveryTime: this.selectedDeliveryTime,
                scheduledTime: this.selectedScheduledTime,
                paymentMethod: this.selectedPaymentMethod,
                subtotal: this.getSubtotal(),
                deliveryFee: this.getDeliveryFee(),
                discount: this.getDiscount(),
                total: this.getSubtotal() + this.getDeliveryFee() - this.getDiscount(),
                promoCode: this.promoCode,
                status: 'pending',
                createdAt: new Date()
            };
            
            // Process payment
            if (this.selectedPaymentMethod !== 'cash') {
                const paymentResult = await this.processPayment(orderData);
                if (!paymentResult.success) {
                    this.showNotification('فشلت عملية الدفع: ' + paymentResult.message, 'error');
                    return;
                }
                orderData.paymentId = paymentResult.paymentId;
            }
            
            // Submit order
            const response = await fetch(`${this.apiUrl}/orders`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(orderData)
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.orderHistory.push(orderData);
                this.cart = [];
                this.promoCode = null;
                this.currentOrderType = null;
                this.updateCart();
                this.closeModal('checkoutModal');
                this.showOrderConfirmation(orderData);
                this.showNotification('تم إرسال الطلب بنجاح', 'success');
            } else {
                this.showNotification('فشل إرسال الطلب', 'error');
            }
        } catch (error) {
            console.error('Place order error:', error);
            this.showNotification('حدث خطأ أثناء إرسال الطلب', 'error');
        }
    }

    async processPayment(orderData) {
        // Mock payment processing
        return new Promise((resolve) => {
            setTimeout(() => {
                if (Math.random() > 0.1) { // 90% success rate
                    resolve({
                        success: true,
                        paymentId: 'pay_' + Date.now()
                    });
                } else {
                    resolve({
                        success: false,
                        message: 'بيانات الدفع غير صحيحة'
                    });
                }
            }, 2000);
        });
    }

    showOrderConfirmation(order) {
        // Show order tracking modal
        this.showOrderTracking(order);
    }

    showOrderTracking(order) {
        const modal = document.getElementById('orderTrackingModal');
        modal.classList.remove('hidden');
        
        // Start real-time tracking
        this.startOrderTracking(order);
    }

    startOrderTracking(order) {
        // Mock tracking updates
        const trackingSteps = [
            { status: 'preparing', time: 5, message: 'جاري التحضير' },
            { status: 'ready', time: 15, message: 'جاهز للتوصيل' },
            { status: 'delivering', time: 20, message: 'في الطريق إليك' },
            { status: 'delivered', time: 30, message: 'تم التوصيل' }
        ];
        
        let currentStep = 0;
        const estimatedTimeElement = document.getElementById('estimatedTime');
        
        const updateTracking = () => {
            if (currentStep < trackingSteps.length) {
                const step = trackingSteps[currentStep];
                
                // Update estimated time
                const remainingTime = Math.max(0, 30 - (currentStep * 10));
                estimatedTimeElement.textContent = remainingTime;
                
                // Update tracking UI
                this.updateTrackingUI(currentStep);
                
                currentStep++;
                
                if (currentStep < trackingSteps.length) {
                    setTimeout(updateTracking, step.time * 1000);
                }
            }
        };
        
        setTimeout(updateTracking, 2000);
    }

    updateTrackingUI(currentStep) {
        const steps = document.querySelectorAll('.tracking-step');
        
        steps.forEach((step, index) => {
            const icon = step.querySelector('.tracking-icon');
            const time = step.querySelector('.tracking-time');
            
            if (index < currentStep) {
                icon.className = 'tracking-icon completed';
                icon.innerHTML = '<i class="fas fa-check"></i>';
                time.textContent = new Date().toLocaleTimeString('ar-SA', { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                });
            } else if (index === currentStep) {
                icon.className = 'tracking-icon active';
                time.textContent = new Date().toLocaleTimeString('ar-SA', { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                });
            } else {
                icon.className = 'tracking-icon pending';
                time.textContent = '--';
            }
        });
    }

    // Order History
    showOrderHistory() {
        this.showNotification('عرض سجل الطلبات', 'info');
        // Implementation would show order history modal
    }

    // User Profile
    showUserProfile() {
        this.showNotification('عرض الملف الشخصي', 'info');
        // Implementation would show user profile modal
    }

    loadUserProfile() {
        // Mock user profile
        this.userProfile = {
            name: 'محمد أحمد',
            email: 'mohammed@example.com',
            phone: '0501234567',
            addresses: [
                {
                    id: 1,
                    type: 'home',
                    area: 'الرياض',
                    district: 'النخيل',
                    street: 'شارع الملك فهد',
                    building: '123'
                }
            ],
            loyaltyPoints: 250,
            memberSince: '2023-01-15'
        };
    }

    // Cart Toggle (Mobile)
    toggleCart() {
        // Implementation would slide in cart from side
        this.showNotification('فتح السلة', 'info');
    }

    // Payment Gateway Initialization
    initializePaymentGateways() {
        // Initialize payment gateways
        this.paymentGateways = {
            stripe: {
                publishableKey: 'pk_test_1234567890'
            },
            stcpay: {
                merchantId: 'merchant_123456'
            },
            applepay: {
                merchantId: 'merchant.apple.pay'
            }
        };
    }

    // Utility Methods
    generateStars(rating) {
        let stars = '';
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 !== 0;
        
        for (let i = 0; i < fullStars; i++) {
            stars += '<i class="fas fa-star"></i>';
        }
        
        if (hasHalfStar) {
            stars += '<i class="fas fa-star-half-alt"></i>';
        }
        
        const emptyStars = 5 - Math.ceil(rating);
        for (let i = 0; i < emptyStars; i++) {
            stars += '<i class="far fa-star"></i>';
        }
        
        return stars;
    }

    closeModal(modalId) {
        document.getElementById(modalId).classList.add('hidden');
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `fixed top-4 left-1/2 transform -translate-x-1/2 z-50 p-4 rounded-lg shadow-lg text-white ${
            type === 'success' ? 'bg-green-500' :
            type === 'error' ? 'bg-red-500' :
            type === 'warning' ? 'bg-yellow-500' :
            'bg-blue-500'
        }`;
        notification.innerHTML = `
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
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 3000);
    }

    setupEventListeners() {
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
            if (e.ctrlKey && e.key === 'b') {
                e.preventDefault();
                this.toggleCart();
            }
        });
    }

    closeAllModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.add('hidden');
        });
    }

    // WebSocket methods
    connectWebSocket() {
        try {
            this.wsConnection = new WebSocket(this.wsUrl);
            
            this.wsConnection.onopen = () => {
                console.log('Ordering WebSocket connected');
            };
            
            this.wsConnection.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleWebSocketMessage(data);
            };
            
            this.wsConnection.onerror = (error) => {
                console.error('Ordering WebSocket error:', error);
            };
            
            this.wsConnection.onclose = () => {
                console.log('Ordering WebSocket disconnected');
                setTimeout(() => this.connectWebSocket(), 5000);
            };
        } catch (error) {
            console.error('Failed to connect ordering WebSocket:', error);
        }
    }

    handleWebSocketMessage(data) {
        switch (data.type) {
            case 'order_status_update':
                this.handleOrderStatusUpdate(data.order);
                break;
            case 'delivery_update':
                this.handleDeliveryUpdate(data.update);
                break;
        }
    }

    handleOrderStatusUpdate(order) {
        const existingOrder = this.orderHistory.find(o => o.id === order.id);
        if (existingOrder) {
            Object.assign(existingOrder, order);
            this.updateTrackingUI(order.status);
        }
    }

    handleDeliveryUpdate(update) {
        // Update delivery tracking
        console.log('Delivery update:', update);
    }
}

// Initialize ordering system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.orderingSystem = new OnlineOrderingSystem();
});

// Make orderingSystem globally accessible
window.orderingSystem = orderingSystem;
