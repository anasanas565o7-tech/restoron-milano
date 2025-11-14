// Customer Mobile App System
class CustomerMobileApp {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.wsUrl = options.wsUrl || 'ws://localhost:3005/customer';
        this.currentPage = 'homePage';
        this.cart = [];
        this.orders = [];
        this.menu = [];
        this.user = null;
        this.wsConnection = null;
        this.init();
    }

    init() {
        this.loadInitialData();
        this.setupEventListeners();
        this.connectWebSocket();
        this.loadUserFromStorage();
        this.loadCartFromStorage();
    }

    async loadInitialData() {
        try {
            const response = await fetch(`${this.apiUrl}/customer-app`);
            const result = await response.json();
            
            if (result.success) {
                this.menu = result.data.menu;
                this.orders = result.data.orders;
                this.user = result.data.user;
                this.renderMenu();
                this.renderOrders();
            } else {
                this.generateMockData();
            }
        } catch (error) {
            console.error('Failed to load customer app data:', error);
            this.generateMockData();
        }
    }

    generateMockData() {
        // Generate mock menu data
        this.menu = [
            {
                id: 1,
                name: 'بيتزا مارغريتا',
                description: 'صلصة الطماطم الطازجة، جبن الموزاريلا، ريحان',
                price: 45,
                category: 'pizza',
                image: 'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?w=400',
                rating: 4.5,
                prepTime: '20-25 دقيقة',
                popular: true
            },
            {
                id: 2,
                name: 'بيتزا بيبروني',
                description: 'صلصة الطماطم، جبن الموزاريلا، بيبروني',
                price: 55,
                category: 'pizza',
                image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400',
                rating: 4.7,
                prepTime: '20-25 دقيقة',
                popular: true
            },
            {
                id: 3,
                name: 'باستا ألبفريدو',
                description: 'كريمة، جبن البارميزان، زبدة، فلفل أسود',
                price: 42,
                category: 'pasta',
                image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400',
                rating: 4.6,
                prepTime: '15-20 دقيقة'
            },
            {
                id: 4,
                name: 'لازانيا',
                description: 'صلصة البشاميل، اللحم المفروم، جبن الموزاريلا',
                price: 48,
                category: 'pasta',
                image: 'https://images.unsplash.com/photo-1574894709920-11c28a8294e2?w=400',
                rating: 4.8,
                prepTime: '25-30 دقيقة'
            },
            {
                id: 5,
                name: 'سلطة قيصر',
                description: 'خس، كرنب، بارميزان، خبز محمص، صلصة قيصر',
                price: 28,
                category: 'salads',
                image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400',
                rating: 4.3,
                prepTime: '10-15 دقيقة'
            },
            {
                id: 6,
                name: 'سلطة يونانية',
                description: 'خيار، طماطم، بصل، فلفل، جبن الفيتا، زيتون',
                price: 32,
                category: 'salads',
                image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400',
                rating: 4.4,
                prepTime: '10-15 دقيقة'
            },
            {
                id: 7,
                name: 'تشيز كيك',
                description: 'جبن كريمي، قشرة البسكويت، توت طازج',
                price: 25,
                category: 'desserts',
                image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400',
                rating: 4.9,
                prepTime: '5-10 دقيقة'
            },
            {
                id: 8,
                name: 'تيروميسو',
                description: 'مascarpon، قهوة، كاكاو، بسكوتي',
                price: 28,
                category: 'desserts',
                image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400',
                rating: 4.7,
                prepTime: '5-10 دقيقة'
            },
            {
                id: 9,
                name: 'قهوة إسبريسو',
                description: 'قهوة مركزة ومحمصة',
                price: 12,
                category: 'drinks',
                image: 'https://images.unsplash.com/photo-1511920183351-4e5e9e4e1d9e?w=400',
                rating: 4.5,
                prepTime: '5 دقائق'
            },
            {
                id: 10,
                name: 'عصير برتقال طازج',
                description: 'عصير برتقال طازج 100%',
                price: 15,
                category: 'drinks',
                image: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?w=400',
                rating: 4.6,
                prepTime: '5 دقائق'
            }
        ];

        // Generate mock orders data
        this.orders = [
            {
                id: 12345,
                date: '2024-01-15',
                status: 'delivered',
                total: 125,
                items: [
                    { name: 'بيتزا مارغريتا', quantity: 1, price: 45 },
                    { name: 'باستا ألبفريدو', quantity: 1, price: 42 },
                    { name: 'قهوة إسبريسو', quantity: 2, price: 24 }
                ]
            },
            {
                id: 12344,
                date: '2024-01-14',
                status: 'preparing',
                total: 98,
                items: [
                    { name: 'بيتزا بيبروني', quantity: 1, price: 55 },
                    { name: 'سلطة قيصر', quantity: 1, price: 28 },
                    { name: 'عصير برتقال طازج', quantity: 1, price: 15 }
                ]
            },
            {
                id: 12343,
                date: '2024-01-13',
                status: 'ready',
                total: 73,
                items: [
                    { name: 'لازانيا', quantity: 1, price: 48 },
                    { name: 'تشيز كيك', quantity: 1, price: 25 }
                ]
            }
        ];

        // Generate mock user data
        this.user = {
            id: 1,
            name: 'أحمد محمد',
            email: 'ahmed.mohammed@email.com',
            phone: '+966501234567',
            loyaltyPoints: 2450,
            tier: 'gold',
            totalOrders: 47,
            memberDiscount: 15,
            addresses: [
                { id: 1, address: 'الرياض، حي النخيل، شارع الملك فهد 123', default: true },
                { id: 2, address: 'الرياض، حي الشمال، شارع العليا 456', default: false },
                { id: 3, address: 'الرياض، حي الجنوب، شارع الأمير محمد 789', default: false }
            ],
            paymentMethods: [
                { id: 1, type: 'card', last4: '1234', brand: 'visa', default: true }
            ]
        };

        this.renderMenu();
        this.renderOrders();
    }

    // Page Navigation
    showPage(pageId) {
        // Hide all pages
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });
        
        // Show selected page
        document.getElementById(pageId).classList.add('active');
        
        // Update navigation
        document.querySelectorAll('.nav-item').forEach(nav => {
            nav.classList.remove('active');
        });
        event.currentTarget.classList.add('active');
        
        this.currentPage = pageId;
        
        // Update cart badge
        this.updateCartBadge();
    }

    // Menu Methods
    showCategory(category) {
        this.showPage('menuPage');
        this.filterMenu(category);
    }

    filterMenu(category) {
        // Update filter tabs
        document.querySelectorAll('.filter-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        event.currentTarget.classList.add('active');
        
        // Filter menu items
        const filteredMenu = category === 'all' ? 
            this.menu : 
            this.menu.filter(item => item.category === category);
        
        this.renderMenuItems(filteredMenu);
    }

    searchMenu(query) {
        const filteredMenu = this.menu.filter(item => 
            item.name.toLowerCase().includes(query.toLowerCase()) ||
            item.description.toLowerCase().includes(query.toLowerCase())
        );
        this.renderMenuItems(filteredMenu);
    }

    renderMenu() {
        this.renderMenuItems(this.menu);
    }

    renderMenuItems(items) {
        const container = document.getElementById('menuItems');
        
        if (items.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-search"></i>
                    <h3>لا توجد نتائج</h3>
                    <p>جرب البحث عن شيء آخر</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = items.map(item => {
            const cartItem = this.cart.find(cartItem => cartItem.id === item.id);
            const quantity = cartItem ? cartItem.quantity : 0;
            
            return `
                <div class="menu-item">
                    <img src="${item.image}" alt="${item.name}" class="menu-item-image">
                    <div class="menu-item-header">
                        <h3 class="menu-item-title">${item.name}</h3>
                        <span class="menu-item-price">${item.price} ر.س</span>
                    </div>
                    <p class="menu-item-description">${item.description}</p>
                    <div class="menu-item-details">
                        <span class="text-sm text-gray-600">
                            <i class="fas fa-star text-yellow-500 ml-1"></i>
                            ${item.rating}
                        </span>
                        <span class="text-sm text-gray-600">
                            <i class="fas fa-clock ml-1"></i>
                            ${item.prepTime}
                        </span>
                        ${item.popular ? '<span class="text-sm text-red-600"><i class="fas fa-fire ml-1"></i>شائع</span>' : ''}
                    </div>
                    <div class="menu-item-actions">
                        <div class="quantity-controls">
                            <button class="quantity-btn" onclick="mobileApp.decreaseQuantity(${item.id})" ${quantity === 0 ? 'disabled' : ''}>
                                <i class="fas fa-minus"></i>
                            </button>
                            <span class="quantity-display">${quantity}</span>
                            <button class="quantity-btn" onclick="mobileApp.increaseQuantity(${item.id})">
                                <i class="fas fa-plus"></i>
                            </button>
                        </div>
                        <button class="add-to-cart-btn" onclick="mobileApp.addToCart(${item.id})">
                            ${quantity > 0 ? 'تحديث' : 'أضف للسلة'}
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Cart Methods
    addToCart(itemId) {
        const item = this.menu.find(m => m.id === itemId);
        const cartItem = this.cart.find(c => c.id === itemId);
        
        if (cartItem) {
            cartItem.quantity = parseInt(document.querySelector(`#menuItems .menu-item:has([onclick="mobileApp.addToCart(${itemId})"]) .quantity-display`).textContent);
        } else {
            this.cart.push({
                ...item,
                quantity: 1
            });
        }
        
        this.saveCartToStorage();
        this.updateCartBadge();
        this.showNotification('تمت إضافة المنتج للسلة', 'success');
    }

    increaseQuantity(itemId) {
        const menuItems = document.querySelectorAll('#menuItems .menu-item');
        menuItems.forEach(item => {
            const button = item.querySelector(`[onclick="mobileApp.addToCart(${itemId})"]`);
            if (button) {
                const quantityDisplay = item.querySelector('.quantity-display');
                const currentQuantity = parseInt(quantityDisplay.textContent);
                quantityDisplay.textContent = currentQuantity + 1;
                
                const decreaseBtn = item.querySelector('.quantity-btn');
                decreaseBtn.disabled = false;
            }
        });
    }

    decreaseQuantity(itemId) {
        const menuItems = document.querySelectorAll('#menuItems .menu-item');
        menuItems.forEach(item => {
            const button = item.querySelector(`[onclick="mobileApp.addToCart(${itemId})"]`);
            if (button) {
                const quantityDisplay = item.querySelector('.quantity-display');
                const currentQuantity = parseInt(quantityDisplay.textContent);
                const newQuantity = Math.max(0, currentQuantity - 1);
                quantityDisplay.textContent = newQuantity;
                
                const decreaseBtn = item.querySelector('.quantity-btn');
                decreaseBtn.disabled = newQuantity === 0;
            }
        });
    }

    updateCartBadge() {
        const badge = document.getElementById('cartBadge');
        const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        
        if (totalItems > 0) {
            badge.textContent = totalItems;
            badge.style.display = 'flex';
        } else {
            badge.style.display = 'none';
        }
    }

    renderCart() {
        const container = document.getElementById('cartItems');
        const emptyState = document.getElementById('cartEmpty');
        const summary = document.getElementById('cartSummary');
        
        if (this.cart.length === 0) {
            container.innerHTML = '';
            emptyState.style.display = 'block';
            summary.style.display = 'none';
            return;
        }
        
        emptyState.style.display = 'none';
        summary.style.display = 'block';
        
        container.innerHTML = this.cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-header">
                    <span class="cart-item-title">${item.name}</span>
                    <i class="fas fa-trash cart-item-remove" onclick="mobileApp.removeFromCart(${item.id})"></i>
                </div>
                <div class="cart-item-details">
                    <span>${item.quantity} × ${item.price} ر.س</span>
                    <span>${item.quantity * item.price} ر.س</span>
                </div>
            </div>
        `).join('');
        
        this.updateCartSummary();
    }

    removeFromCart(itemId) {
        this.cart = this.cart.filter(item => item.id !== itemId);
        this.saveCartToStorage();
        this.renderCart();
        this.updateCartBadge();
        this.showNotification('تم حذف المنتج من السلة', 'info');
    }

    updateCartSummary() {
        const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const delivery = 15;
        const tax = Math.round(subtotal * 0.15);
        const total = subtotal + delivery + tax;
        
        document.getElementById('subtotal').textContent = `${subtotal} ر.س`;
        document.getElementById('delivery').textContent = `${delivery} ر.س`;
        document.getElementById('tax').textContent = `${tax} ر.س`;
        document.getElementById('total').textContent = `${total} ر.س`;
    }

    // Checkout Methods
    showCheckout() {
        if (this.cart.length === 0) {
            this.showNotification('السلة فارغة', 'warning');
            return;
        }
        
        document.getElementById('checkoutModal').classList.remove('hidden');
    }

    async processCheckout(event) {
        event.preventDefault();
        
        const formData = new FormData(event.target);
        const orderData = {
            items: this.cart,
            address: formData.get('address'),
            paymentMethod: formData.get('paymentMethod'),
            notes: formData.get('notes'),
            discountCode: formData.get('discountCode'),
            total: this.calculateTotal()
        };
        
        try {
            const response = await fetch(`${this.apiUrl}/orders`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(orderData)
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.closeModal('checkoutModal');
                this.showOrderSuccess(result.orderId);
                this.cart = [];
                this.saveCartToStorage();
                this.updateCartBadge();
                this.loadOrders();
            } else {
                this.showNotification('فشل إتمام الطلب', 'error');
            }
        } catch (error) {
            console.error('Checkout error:', error);
            this.showNotification('حدث خطأ أثناء إتمام الطلب', 'error');
        }
    }

    calculateTotal() {
        const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const delivery = 15;
        const tax = Math.round(subtotal * 0.15);
        return subtotal + delivery + tax;
    }

    showOrderSuccess(orderId) {
        document.getElementById('orderSuccessModal').classList.remove('hidden');
    }

    trackOrder() {
        this.closeModal('orderSuccessModal');
        this.showPage('ordersPage');
    }

    // Orders Methods
    async loadOrders() {
        try {
            const response = await fetch(`${this.apiUrl}/orders`);
            const result = await response.json();
            
            if (result.success) {
                this.orders = result.data.orders;
                this.renderOrders();
            }
        } catch (error) {
            console.error('Failed to load orders:', error);
        }
    }

    renderOrders() {
        const container = document.getElementById('ordersList');
        const emptyState = document.getElementById('ordersEmpty');
        
        if (this.orders.length === 0) {
            container.innerHTML = '';
            emptyState.style.display = 'block';
            return;
        }
        
        emptyState.style.display = 'none';
        
        container.innerHTML = this.orders.map(order => `
            <div class="order-card">
                <div class="order-header">
                    <span class="order-number">طلب #${order.id}</span>
                    <span class="order-status ${order.status}">${this.getStatusText(order.status)}</span>
                </div>
                <div class="order-details">
                    <div>${order.items.length} أصناف</div>
                    <div>${new Date(order.date).toLocaleDateString('ar-SA')}</div>
                </div>
                <div class="order-total">الإجمالي: ${order.total} ر.س</div>
                <div class="order-actions">
                    <button class="order-action-btn" onclick="mobileApp.viewOrderDetails(${order.id})">
                        التفاصيل
                    </button>
                    ${order.status === 'delivered' ? 
                        `<button class="order-action-btn primary" onclick="mobileApp.reorder(${order.id})">
                            إعادة الطلب
                        </button>` : 
                        `<button class="order-action-btn primary" onclick="mobileApp.trackOrderStatus(${order.id})">
                            تتبع
                        </button>`
                    }
                </div>
            </div>
        `).join('');
    }

    getStatusText(status) {
        const statuses = {
            'pending': 'في الانتظار',
            'preparing': 'قيد التحضير',
            'ready': 'جاهز',
            'delivered': 'تم التوصيل',
            'cancelled': 'ملغي'
        };
        return statuses[status] || status;
    }

    viewOrderDetails(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        // Show order details modal
        this.showNotification(`تفاصيل الطلب #${orderId}`, 'info');
    }

    trackOrderStatus(orderId) {
        // Show order tracking
        this.showNotification(`تتبع الطلب #${orderId}`, 'info');
    }

    reorder(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        // Add order items to cart
        order.items.forEach(item => {
            const menuItem = this.menu.find(m => m.name === item.name);
            if (menuItem) {
                this.cart.push({
                    ...menuItem,
                    quantity: item.quantity
                });
            }
        });
        
        this.saveCartToStorage();
        this.updateCartBadge();
        this.showPage('cartPage');
        this.showNotification('تمت إضافة الطلب للسلة', 'success');
    }

    // Profile Methods
    showProfileDetails() {
        this.showNotification('المعلومات الشخصية', 'info');
    }

    showAddresses() {
        this.showNotification('عناوين التوصيل', 'info');
    }

    showPaymentMethods() {
        this.showNotification('طرق الدفع', 'info');
    }

    showNotifications() {
        this.showNotification('الإشعارات', 'info');
    }

    showHelp() {
        this.showNotification('المساعدة والدعم', 'info');
    }

    logout() {
        if (confirm('هل أنت متأكد من تسجيل الخروج؟')) {
            localStorage.removeItem('user');
            localStorage.removeItem('cart');
            this.user = null;
            this.cart = [];
            this.showNotification('تم تسجيل الخروج', 'success');
            // Redirect to login page
            setTimeout(() => {
                window.location.reload();
            }, 1500);
        }
    }

    // Storage Methods
    loadUserFromStorage() {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            this.user = JSON.parse(storedUser);
        }
    }

    loadCartFromStorage() {
        const storedCart = localStorage.getItem('cart');
        if (storedCart) {
            this.cart = JSON.parse(storedCart);
        }
    }

    saveCartToStorage() {
        localStorage.setItem('cart', JSON.stringify(this.cart));
    }

    // Modal Methods
    closeModal(modalId) {
        document.getElementById(modalId).classList.add('hidden');
    }

    // Notification Methods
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

    // Event Listeners
    setupEventListeners() {
        // Checkout form
        const checkoutForm = document.getElementById('checkoutForm');
        if (checkoutForm) {
            checkoutForm.addEventListener('submit', (e) => {
                this.processCheckout(e);
            });
        }
        
        // Cart page render when opened
        document.querySelector('.nav-item:has(.fa-shopping-cart)').addEventListener('click', () => {
            this.renderCart();
        });
        
        // Orders page render when opened
        document.querySelector('.nav-item:has(.fa-receipt)').addEventListener('click', () => {
            this.renderOrders();
        });
        
        // Handle back button
        window.addEventListener('popstate', (e) => {
            // Handle mobile back button
        });
        
        // Handle pull to refresh
        let startY = 0;
        let isPulling = false;
        
        document.addEventListener('touchstart', (e) => {
            if (window.scrollY === 0) {
                startY = e.touches[0].pageY;
                isPulling = true;
            }
        });
        
        document.addEventListener('touchmove', (e) => {
            if (!isPulling) return;
            
            const currentY = e.touches[0].pageY;
            const diff = currentY - startY;
            
            if (diff > 100) {
                // Trigger refresh
                this.refreshData();
                isPulling = false;
            }
        });
        
        document.addEventListener('touchend', () => {
            isPulling = false;
        });
    }

    // WebSocket methods
    connectWebSocket() {
        try {
            this.wsConnection = new WebSocket(this.wsUrl);
            
            this.wsConnection.onopen = () => {
                console.log('Customer app WebSocket connected');
            };
            
            this.wsConnection.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleWebSocketMessage(data);
            };
            
            this.wsConnection.onerror = (error) => {
                console.error('Customer app WebSocket error:', error);
            };
            
            this.wsConnection.onclose = () => {
                console.log('Customer app WebSocket disconnected');
                setTimeout(() => this.connectWebSocket(), 5000);
            };
        } catch (error) {
            console.error('Failed to connect customer app WebSocket:', error);
        }
    }

    handleWebSocketMessage(data) {
        switch (data.type) {
            case 'order_status_update':
                this.handleOrderStatusUpdate(data.order);
                break;
            case 'new_promotion':
                this.handleNewPromotion(data.promotion);
                break;
            case 'loyalty_points_update':
                this.handleLoyaltyPointsUpdate(data.points);
                break;
        }
    }

    handleOrderStatusUpdate(order) {
        const index = this.orders.findIndex(o => o.id === order.id);
        if (index !== -1) {
            this.orders[index] = { ...this.orders[index], ...order };
            if (this.currentPage === 'ordersPage') {
                this.renderOrders();
            }
            this.showNotification(`تحديث حالة الطلب #${order.id}: ${this.getStatusText(order.status)}`, 'info');
        }
    }

    handleNewPromotion(promotion) {
        this.showNotification(`عرض جديد: ${promotion.title}`, 'info');
    }

    handleLoyaltyPointsUpdate(points) {
        if (this.user) {
            this.user.loyaltyPoints = points;
            if (this.currentPage === 'profilePage') {
                // Update loyalty display
                document.querySelector('.loyalty-points').textContent = points;
            }
            this.showNotification(`تم تحديث نقاط الولاء: ${points} نقطة`, 'success');
        }
    }

    // Utility Methods
    async refreshData() {
        this.showNotification('جاري تحديث البيانات...', 'info');
        
        try {
            await this.loadInitialData();
            await this.loadOrders();
            this.showNotification('تم تحديث البيانات', 'success');
        } catch (error) {
            console.error('Refresh error:', error);
            this.showNotification('فشل تحديث البيانات', 'error');
        }
    }

    formatPrice(price) {
        return `${price.toLocaleString('ar-SA')} ر.س`;
    }

    formatDate(date) {
        return new Date(date).toLocaleDateString('ar-SA');
    }

    formatTime(time) {
        return new Date(time).toLocaleTimeString('ar-SA', {
            hour: '2-digit',
            minute: '2-digit'
        });
    }
}

// Initialize mobile app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.mobileApp = new CustomerMobileApp();
});

// Make mobileApp globally accessible
window.mobileApp = mobileApp;
