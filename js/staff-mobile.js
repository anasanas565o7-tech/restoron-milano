// Staff Mobile Application System
class StaffMobileApp {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.wsUrl = options.wsUrl || 'ws://localhost:3005/staff-mobile';
        this.currentSection = 'orders';
        this.currentFilter = 'all';
        this.orders = [];
        this.tables = [];
        this.menuItems = [];
        this.user = {
            id: 1,
            name: 'أحمد محمد',
            role: 'نادل',
            floor: 'الطابق الأول',
            shift: 'صباحي',
            avatar: null
        };
        this.notifications = [];
        this.wsConnection = null;
        this.init();
    }

    init() {
        this.loadInitialData();
        this.setupEventListeners();
        this.connectWebSocket();
        this.startRealTimeUpdates();
        this.updateClock();
        this.checkPermissions();
    }

    async loadInitialData() {
        try {
            const response = await fetch(`${this.apiUrl}/staff-mobile/data`);
            const result = await response.json();
            
            if (result.success) {
                this.orders = result.data.orders;
                this.tables = result.data.tables;
                this.menuItems = result.data.menuItems;
                this.user = result.data.user;
            } else {
                this.generateMockData();
            }
            
            this.renderOrders();
            this.renderTables();
            this.renderMenu();
            this.updateUserInfo();
        } catch (error) {
            console.error('Failed to load initial data:', error);
            this.generateMockData();
            this.renderOrders();
            this.renderTables();
            this.renderMenu();
            this.updateUserInfo();
        }
    }

    generateMockData() {
        // Generate mock orders
        this.orders = [
            {
                id: 1,
                orderNumber: 'ORD-001',
                tableId: 1,
                tableName: 'طاولة 1',
                status: 'pending',
                priority: 'normal',
                items: [
                    { name: 'باستا ألبفريدو', quantity: 2, price: 45, notes: 'بدون بصل' },
                    { name: 'بيتزا مارغريتا', quantity: 1, price: 38, notes: '' },
                    { name: 'سلطة كيزر', quantity: 1, price: 22, notes: 'بدون صلصة' }
                ],
                totalAmount: 150,
                orderTime: new Date(Date.now() - 15 * 60 * 1000),
                estimatedTime: 25,
                customerName: 'محمد أحمد',
                specialRequests: 'تقديم سريع',
                createdBy: this.user.name
            },
            {
                id: 2,
                orderNumber: 'ORD-002',
                tableId: 3,
                tableName: 'طاولة 3',
                status: 'preparing',
                priority: 'high',
                items: [
                    { name: 'لازانيا', quantity: 2, price: 42, notes: 'إضافي جبن' },
                    { name: 'كيسياديا', quantity: 1, price: 35, notes: 'حارة' }
                ],
                totalAmount: 119,
                orderTime: new Date(Date.now() - 30 * 60 * 1000),
                estimatedTime: 15,
                customerName: 'فاطمة علي',
                specialRequests: '',
                createdBy: 'سارة محمود'
            },
            {
                id: 3,
                orderNumber: 'ORD-003',
                tableId: 5,
                tableName: 'طاولة 5',
                status: 'ready',
                priority: 'urgent',
                items: [
                    { name: 'ريزوتو', quantity: 1, price: 48, notes: 'نباتي' },
                    { name: 'تيشيز كيك', quantity: 2, price: 18, notes: '' }
                ],
                totalAmount: 84,
                orderTime: new Date(Date.now() - 45 * 60 * 1000),
                estimatedTime: 0,
                customerName: 'عبدالله سالم',
                specialRequests: 'عميل VIP',
                createdBy: this.user.name
            },
            {
                id: 4,
                orderNumber: 'ORD-004',
                tableId: 2,
                tableName: 'طاولة 2',
                status: 'delivered',
                priority: 'normal',
                items: [
                    { name: 'بيتزا الدجاج', quantity: 1, price: 40, notes: '' },
                    { name: 'مشروب غازي', quantity: 2, price: 8, notes: '' }
                ],
                totalAmount: 56,
                orderTime: new Date(Date.now() - 60 * 60 * 1000),
                estimatedTime: 0,
                customerName: 'نورا أحمد',
                specialRequests: '',
                createdBy: 'خالد عمر'
            },
            {
                id: 5,
                orderNumber: 'ORD-005',
                tableId: 4,
                tableName: 'طاولة 4',
                status: 'pending',
                priority: 'normal',
                items: [
                    { name: 'شرائح اللحم', quantity: 2, price: 65, notes: 'متوسط النضج' },
                    { name: 'بطاطس مقلية', quantity: 1, price: 15, notes: '' }
                ],
                totalAmount: 145,
                orderTime: new Date(Date.now() - 5 * 60 * 1000),
                estimatedTime: 30,
                customerName: 'مريم خالد',
                specialRequests: 'بدون بهارات',
                createdBy: this.user.name
            }
        ];

        // Generate mock tables
        this.tables = [
            { id: 1, number: 1, status: 'occupied', capacity: 4, currentOccupancy: 3, orderId: 1, waiter: this.user.name },
            { id: 2, number: 2, status: 'available', capacity: 2, currentOccupancy: 0, orderId: null, waiter: null },
            { id: 3, number: 3, status: 'occupied', capacity: 4, currentOccupancy: 4, orderId: 2, waiter: 'سارة محمود' },
            { id: 4, number: 4, status: 'occupied', capacity: 6, currentOccupancy: 2, orderId: 5, waiter: this.user.name },
            { id: 5, number: 5, status: 'reserved', capacity: 4, currentOccupancy: 0, orderId: 3, waiter: null, reservationTime: '8:00 م' },
            { id: 6, number: 6, status: 'available', capacity: 2, currentOccupancy: 0, orderId: null, waiter: null }
        ];

        // Generate mock menu items
        this.menuItems = [
            { id: 1, name: 'باستا ألبفريدو', category: 'mains', price: 45, image: 'pasta.jpg', available: true, popular: true },
            { id: 2, name: 'بيتزا مارغريتا', category: 'mains', price: 38, image: 'pizza.jpg', available: true, popular: true },
            { id: 3, name: 'لازانيا', category: 'mains', price: 42, image: 'lasagna.jpg', available: true, popular: false },
            { id: 4, name: 'كيسياديا', category: 'mains', price: 35, image: 'quesadilla.jpg', available: true, popular: false },
            { id: 5, name: 'ريزوتو', category: 'mains', price: 48, image: 'risotto.jpg', available: true, popular: false },
            { id: 6, name: 'شرائح اللحم', category: 'mains', price: 65, image: 'steak.jpg', available: true, popular: true },
            { id: 7, name: 'سلطة كيزر', category: 'appetizers', price: 22, image: 'salad.jpg', available: true, popular: false },
            { id: 8, name: 'حساء الطماطم', category: 'appetizers', price: 18, image: 'soup.jpg', available: true, popular: false },
            { id: 9, name: 'تيشيز كيك', category: 'desserts', price: 18, image: 'cheesecake.jpg', available: true, popular: true },
            { id: 10, name: 'آيس كريم', category: 'desserts', price: 12, image: 'icecream.jpg', available: true, popular: false },
            { id: 11, name: 'مشروب غازي', category: 'drinks', price: 8, image: 'soda.jpg', available: true, popular: false },
            { id: 12, name: 'عصير برتقال', category: 'drinks', price: 10, image: 'juice.jpg', available: true, popular: false }
        ];

        // Update user stats
        this.user.todayOrders = this.orders.filter(o => o.createdBy === this.user.name).length;
        this.user.todayRevenue = this.orders
            .filter(o => o.createdBy === this.user.name)
            .reduce((sum, o) => sum + o.totalAmount, 0);
        this.user.rating = 4.8;
    }

    renderOrders() {
        const container = document.getElementById('ordersList');
        if (!container) return;
        
        const activeOrders = this.orders.filter(order => 
            order.status !== 'delivered' && order.status !== 'cancelled'
        );
        
        if (activeOrders.length === 0) {
            container.innerHTML = `
                <div class="text-center py-8">
                    <i class="fas fa-clipboard-list text-4xl text-gray-300 mb-4"></i>
                    <p class="text-gray-500">لا توجد طلبات نشطة</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = activeOrders.map(order => this.createOrderCard(order)).join('');
    }

    createOrderCard(order) {
        const statusClass = `status-${order.status}`;
        const priorityIcon = order.priority === 'urgent' ? 'fa-exclamation-circle text-red-500' :
                            order.priority === 'high' ? 'fa-exclamation-triangle text-yellow-500' :
                            'fa-clock text-blue-500';
        
        return `
            <div class="order-card ${order.priority === 'urgent' ? 'shake' : ''}" onclick="staffMobile.showOrderDetails(${order.id})">
                <div class="order-header">
                    <div>
                        <span class="order-number">${order.orderNumber}</span>
                        <span class="text-sm text-gray-600 mr-2">${order.tableName}</span>
                    </div>
                    <div class="flex items-center gap-2">
                        <i class="fas ${priorityIcon}"></i>
                        <span class="order-status ${statusClass}">${this.getStatusText(order.status)}</span>
                    </div>
                </div>
                
                <div class="order-items">
                    ${order.items.slice(0, 2).map(item => `
                        <div class="order-item">
                            <span class="item-name">${item.name}</span>
                            <span class="item-quantity">×${item.quantity}</span>
                        </div>
                    `).join('')}
                    ${order.items.length > 2 ? `
                        <div class="order-item">
                            <span class="item-name text-gray-500">+${order.items.length - 2} عناصر أخرى</span>
                        </div>
                    ` : ''}
                </div>
                
                <div class="flex justify-between items-center mb-3">
                    <span class="text-sm text-gray-600">
                        <i class="fas fa-clock ml-1"></i>
                        ${this.formatRelativeTime(order.orderTime)}
                    </span>
                    <span class="font-bold text-purple-600">${order.totalAmount} ر.س</span>
                </div>
                
                <div class="order-actions">
                    ${order.status === 'pending' ? `
                        <button onclick="event.stopPropagation(); staffMobile.acceptOrder(${order.id})" class="action-btn btn-primary">
                            <i class="fas fa-check ml-1"></i>
                            قبول
                        </button>
                    ` : ''}
                    ${order.status === 'preparing' ? `
                        <button onclick="event.stopPropagation(); staffMobile.markReady(${order.id})" class="action-btn btn-success">
                            <i class="fas fa-check-double ml-1"></i>
                            جاهز
                        </button>
                    ` : ''}
                    ${order.status === 'ready' ? `
                        <button onclick="event.stopPropagation(); staffMobile.deliverOrder(${order.id})" class="action-btn btn-success">
                            <i class="fas fa-truck ml-1"></i>
                            تسليم
                        </button>
                    ` : ''}
                    <button onclick="event.stopPropagation(); staffMobile.viewOrderDetails(${order.id})" class="action-btn btn-warning">
                        <i class="fas fa-eye ml-1"></i>
                        تفاصيل
                    </button>
                </div>
            </div>
        `;
    }

    renderTables() {
        const container = document.getElementById('tablesGrid');
        if (!container) return;
        
        container.innerHTML = this.tables.map(table => this.createTableItem(table)).join('');
    }

    createTableItem(table) {
        const statusClass = table.status;
        const statusText = this.getTableStatusText(table.status);
        const hasBadge = table.orderId || table.reservationTime;
        
        return `
            <div class="table-item ${statusClass}" onclick="staffMobile.selectTable(${table.id})">
                ${hasBadge ? `
                    <div class="table-badge">
                        ${table.orderId ? '📋' : '🕐'}
                    </div>
                ` : ''}
                <div class="table-number">${table.number}</div>
                <div class="table-status">${statusText}</div>
                ${table.currentOccupancy > 0 ? `
                    <div class="text-xs text-gray-600 mt-1">
                        ${table.currentOccupancy}/${table.capacity}
                    </div>
                ` : ''}
            </div>
        `;
    }

    renderMenu() {
        const container = document.getElementById('menuGrid');
        if (!container) return;
        
        let filteredItems = this.menuItems;
        if (this.currentFilter !== 'all') {
            filteredItems = this.menuItems.filter(item => item.category === this.currentFilter);
        }
        
        if (filteredItems.length === 0) {
            container.innerHTML = `
                <div class="col-span-2 text-center py-8">
                    <i class="fas fa-utensils text-4xl text-gray-300 mb-4"></i>
                    <p class="text-gray-500">لا توجد عناصر في هذه الفئة</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = filteredItems.map(item => this.createMenuItem(item)).join('');
    }

    createMenuItem(item) {
        const popularBadge = item.popular ? `
            <span class="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded">
                <i class="fas fa-star ml-1"></i>
                شائع
            </span>
        ` : '';
        
        const availabilityBadge = !item.available ? `
            <div class="absolute inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center rounded-lg">
                <span class="text-white font-bold">غير متوفر</span>
            </div>
        ` : '';
        
        return `
            <div class="menu-item relative" onclick="staffMobile.selectMenuItem(${item.id})">
                ${popularBadge}
                <div class="menu-image">
                    <i class="fas fa-utensils text-4xl text-gray-400 flex items-center justify-center h-full"></i>
                </div>
                ${availabilityBadge}
                <div class="menu-info">
                    <div class="menu-name">${item.name}</div>
                    <div class="menu-price">${item.price} ر.س</div>
                </div>
            </div>
        `;
    }

    updateUserInfo() {
        // Update user info in header
        const userNameElements = document.querySelectorAll('.user-info h2');
        userNameElements.forEach(el => {
            el.textContent = this.user.name;
        });
        
        const userRoleElements = document.querySelectorAll('.user-info p');
        userRoleElements.forEach(el => {
            el.textContent = `${this.user.role} - ${this.user.floor}`;
        });
        
        // Update stats
        document.querySelector('.stat-card:nth-child(1) .stat-value').textContent = this.user.todayOrders;
        document.querySelector('.stat-card:nth-child(2) .stat-value').textContent = this.user.todayRevenue.toLocaleString();
        document.querySelector('.stat-card:nth-child(3) .stat-value').textContent = this.user.rating;
    }

    // Navigation methods
    switchSection(section) {
        // Hide all sections
        document.querySelectorAll('.section').forEach(el => {
            el.classList.remove('active');
        });
        
        // Show selected section
        const sectionElement = document.getElementById(section + 'Section');
        if (sectionElement) {
            sectionElement.classList.add('active');
        }
        
        // Update navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        event.target.closest('.nav-item').classList.add('active');
        
        this.currentSection = section;
        
        // Add haptic feedback if available
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }
    }

    // Order management methods
    async acceptOrder(orderId) {
        try {
            const response = await fetch(`${this.apiUrl}/orders/${orderId}/accept`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ staffId: this.user.id })
            });
            
            const result = await response.json();
            
            if (result.success) {
                const order = this.orders.find(o => o.id === orderId);
                if (order) {
                    order.status = 'preparing';
                    order.acceptedBy = this.user.name;
                    order.acceptedTime = new Date();
                }
                this.renderOrders();
                this.showNotification('تم قبول الطلب بنجاح', 'success');
            } else {
                this.showNotification('فشل قبول الطلب', 'error');
            }
        } catch (error) {
            console.error('Accept order error:', error);
            this.showNotification('حدث خطأ أثناء قبول الطلب', 'error');
        }
    }

    async markReady(orderId) {
        try {
            const response = await fetch(`${this.apiUrl}/orders/${orderId}/ready`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            
            const result = await response.json();
            
            if (result.success) {
                const order = this.orders.find(o => o.id === orderId);
                if (order) {
                    order.status = 'ready';
                    order.readyTime = new Date();
                }
                this.renderOrders();
                this.showNotification('الطلب جاهز للتسليم', 'success');
            } else {
                this.showNotification('فشل تحديث حالة الطلب', 'error');
            }
        } catch (error) {
            console.error('Mark ready error:', error);
            this.showNotification('حدث خطأ أثناء تحديث الحالة', 'error');
        }
    }

    async deliverOrder(orderId) {
        try {
            const response = await fetch(`${this.apiUrl}/orders/${orderId}/deliver`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ staffId: this.user.id })
            });
            
            const result = await response.json();
            
            if (result.success) {
                const order = this.orders.find(o => o.id === orderId);
                if (order) {
                    order.status = 'delivered';
                    order.deliveredBy = this.user.name;
                    order.deliveredTime = new Date();
                }
                this.renderOrders();
                this.showNotification('تم تسليم الطلب بنجاح', 'success');
            } else {
                this.showNotification('فشل تسليم الطلب', 'error');
            }
        } catch (error) {
            console.error('Deliver order error:', error);
            this.showNotification('حدث خطأ أثناء تسليم الطلب', 'error');
        }
    }

    showOrderDetails(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        if (!order) return;
        
        const modal = document.getElementById('orderDetailsModal');
        const content = document.getElementById('orderDetailsContent');
        
        content.innerHTML = `
            <div class="space-y-4">
                <div class="bg-gray-50 p-4 rounded-lg">
                    <div class="flex justify-between items-center mb-2">
                        <span class="font-bold">${order.orderNumber}</span>
                        <span class="order-status status-${order.status}">${this.getStatusText(order.status)}</span>
                    </div>
                    <div class="text-sm text-gray-600">
                        <p>الطاولة: ${order.tableName}</p>
                        <p>العميل: ${order.customerName}</p>
                        <p>وقت الطلب: ${order.orderTime.toLocaleTimeString('ar-SA')}</p>
                    </div>
                </div>
                
                <div>
                    <h4 class="font-bold mb-2">العناصر:</h4>
                    <div class="space-y-2">
                        ${order.items.map(item => `
                            <div class="flex justify-between items-center p-2 bg-gray-50 rounded">
                                <div>
                                    <span class="font-medium">${item.name}</span>
                                    ${item.notes ? `<p class="text-xs text-gray-500">${item.notes}</p>` : ''}
                                </div>
                                <div class="text-left">
                                    <span class="text-sm">×${item.quantity}</span>
                                    <span class="font-bold mr-2">${item.price * item.quantity} ر.س</span>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                ${order.specialRequests ? `
                    <div>
                        <h4 class="font-bold mb-2">طلبات خاصة:</h4>
                        <p class="text-sm text-gray-600">${order.specialRequests}</p>
                    </div>
                ` : ''}
                
                <div class="border-t pt-4">
                    <div class="flex justify-between items-center">
                        <span class="font-bold text-lg">الإجمالي:</span>
                        <span class="font-bold text-lg text-purple-600">${order.totalAmount} ر.س</span>
                    </div>
                </div>
                
                <div class="flex gap-3">
                    ${order.status === 'pending' ? `
                        <button onclick="staffMobile.acceptOrder(${order.id}); staffMobile.closeModal('orderDetailsModal')" class="flex-1 bg-purple-600 text-white py-3 rounded-lg font-bold">
                            قبول الطلب
                        </button>
                    ` : ''}
                    ${order.status === 'preparing' ? `
                        <button onclick="staffMobile.markReady(${order.id}); staffMobile.closeModal('orderDetailsModal')" class="flex-1 bg-green-600 text-white py-3 rounded-lg font-bold">
                           标记 جاهز
                        </button>
                    ` : ''}
                    ${order.status === 'ready' ? `
                        <button onclick="staffMobile.deliverOrder(${order.id}); staffMobile.closeModal('orderDetailsModal')" class="flex-1 bg-green-600 text-white py-3 rounded-lg font-bold">
                            تسليم
                        </button>
                    ` : ''}
                    <button onclick="staffMobile.closeModal('orderDetailsModal')" class="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-bold">
                        إغلاق
                    </button>
                </div>
            </div>
        `;
        
        modal.classList.remove('hidden');
    }

    // Table management methods
    selectTable(tableId) {
        const table = this.tables.find(t => t.id === tableId);
        if (!table) return;
        
        if (table.status === 'available') {
            this.showNotification(`الطاولة ${table.number} متاحة`, 'info');
        } else if (table.status === 'occupied') {
            if (table.orderId) {
                const order = this.orders.find(o => o.id === table.orderId);
                if (order) {
                    this.showOrderDetails(order.id);
                }
            } else {
                this.showNotification(`الطاولة ${table.number} محجوزة`, 'info');
            }
        } else if (table.status === 'reserved') {
            this.showNotification(`الطاولة ${table.number} محجوزة لـ ${table.reservationTime}`, 'info');
        }
    }

    // Menu management methods
    filterMenu(category) {
        this.currentFilter = category;
        
        // Update filter UI
        document.querySelectorAll('.filter-chip').forEach(chip => {
            chip.classList.remove('active');
        });
        event.target.classList.add('active');
        
        this.renderMenu();
    }

    selectMenuItem(itemId) {
        const item = this.menuItems.find(i => i.id === itemId);
        if (!item) return;
        
        if (!item.available) {
            this.showNotification('هذا العنصر غير متوفر حالياً', 'warning');
            return;
        }
        
        // Add to current order or show item details
        this.showNotification(`تم اختيار: ${item.name}`, 'info');
    }

    // Modal methods
    showNewOrderModal() {
        const modal = document.getElementById('newOrderModal');
        const tableSelect = modal.querySelector('select[name="tableId"]');
        
        // Populate available tables
        const availableTables = this.tables.filter(t => t.status === 'available');
        tableSelect.innerHTML = '<option value="">اختر الطاولة</option>' +
            availableTables.map(table => 
                `<option value="${table.id}">طاولة ${table.number} (${table.capacity} أشخاص)</option>`
            ).join('');
        
        modal.classList.remove('hidden');
    }

    closeModal(modalId) {
        document.getElementById(modalId).classList.add('hidden');
    }

    // Utility methods
    getStatusText(status) {
        const statuses = {
            'pending': 'معلق',
            'confirmed': 'مؤكد',
            'preparing': 'قيد التحضير',
            'ready': 'جاهز',
            'delivered': 'تم التسليم',
            'cancelled': 'ملغي'
        };
        return statuses[status] || status;
    }

    getTableStatusText(status) {
        const statuses = {
            'available': 'متاحة',
            'occupied': 'محجوزة',
            'reserved': 'محجوزة',
            'cleaning': 'تنظيف'
        };
        return statuses[status] || status;
    }

    formatRelativeTime(date) {
        const now = new Date();
        const diff = now - date;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        
        if (minutes < 60) {
            return `منذ ${minutes} دقيقة`;
        } else if (hours < 24) {
            return `منذ ${hours} ساعة`;
        } else {
            return date.toLocaleDateString('ar-SA');
        }
    }

    updateClock() {
        const updateTime = () => {
            const now = new Date();
            const timeString = now.toLocaleTimeString('ar-SA', { 
                hour: '2-digit', 
                minute: '2-digit',
                hour12: false 
            });
            const timeElement = document.getElementById('currentTime');
            if (timeElement) {
                timeElement.textContent = timeString;
            }
        };
        
        updateTime();
        setInterval(updateTime, 60000); // Update every minute
    }

    connectWebSocket() {
        try {
            this.wsConnection = new WebSocket(this.wsUrl);
            
            this.wsConnection.onopen = () => {
                console.log('WebSocket connected');
                this.sendHeartbeat();
            };
            
            this.wsConnection.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleWebSocketMessage(data);
            };
            
            this.wsConnection.onerror = (error) => {
                console.error('WebSocket error:', error);
            };
            
            this.wsConnection.onclose = () => {
                console.log('WebSocket disconnected');
                // Attempt to reconnect after 5 seconds
                setTimeout(() => this.connectWebSocket(), 5000);
            };
        } catch (error) {
            console.error('Failed to connect WebSocket:', error);
        }
    }

    sendHeartbeat() {
        if (this.wsConnection && this.wsConnection.readyState === WebSocket.OPEN) {
            this.wsConnection.send(JSON.stringify({
                type: 'heartbeat',
                userId: this.user.id,
                timestamp: new Date().toISOString()
            }));
        }
    }

    handleWebSocketMessage(data) {
        switch (data.type) {
            case 'new_order':
                this.handleNewOrder(data.order);
                break;
            case 'order_update':
                this.handleOrderUpdate(data.order);
                break;
            case 'table_update':
                this.handleTableUpdate(data.table);
                break;
            case 'notification':
                this.handleNotification(data.notification);
                break;
        }
    }

    handleNewOrder(order) {
        this.orders.unshift(order);
        this.renderOrders();
        this.showNotification(`طلب جديد: ${order.orderNumber}`, 'info');
        
        // Play notification sound if available
        this.playNotificationSound();
        
        // Vibrate if available
        if (navigator.vibrate) {
            navigator.vibrate([200, 100, 200]);
        }
    }

    handleOrderUpdate(order) {
        const index = this.orders.findIndex(o => o.id === order.id);
        if (index !== -1) {
            this.orders[index] = { ...this.orders[index], ...order };
            this.renderOrders();
        }
    }

    handleTableUpdate(table) {
        const index = this.tables.findIndex(t => t.id === table.id);
        if (index !== -1) {
            this.tables[index] = { ...this.tables[index], ...table };
            this.renderTables();
        }
    }

    handleNotification(notification) {
        this.notifications.unshift(notification);
        this.showNotification(notification.message, notification.type);
    }

    playNotificationSound() {
        try {
            const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmFgU7k9n1unEiBC13yO/eizEIHWq+8+OWT');
            audio.play().catch(() => {
                // Ignore audio play errors
            });
        } catch (error) {
            // Ignore audio errors
        }
    }

    startRealTimeUpdates() {
        // Update orders every 30 seconds
        setInterval(() => {
            this.loadOrders();
        }, 30000);
        
        // Update tables every minute
        setInterval(() => {
            this.loadTables();
        }, 60000);
        
        // Send heartbeat every 30 seconds
        setInterval(() => {
            this.sendHeartbeat();
        }, 30000);
    }

    async loadOrders() {
        try {
            const response = await fetch(`${this.apiUrl}/staff-mobile/orders`);
            const result = await response.json();
            
            if (result.success) {
                this.orders = result.data.orders;
                this.renderOrders();
            }
        } catch (error) {
            console.error('Failed to load orders:', error);
        }
    }

    async loadTables() {
        try {
            const response = await fetch(`${this.apiUrl}/staff-mobile/tables`);
            const result = await response.json();
            
            if (result.success) {
                this.tables = result.data.tables;
                this.renderTables();
            }
        } catch (error) {
            console.error('Failed to load tables:', error);
        }
    }

    checkPermissions() {
        // Check camera permissions for QR code scanning
        if ('permissions' in navigator) {
            navigator.permissions.query({ name: 'camera' }).then(result => {
                if (result.state === 'granted') {
                    console.log('Camera permission granted');
                }
            });
        }
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `fixed top-20 left-4 right-4 z-50 p-4 rounded-lg shadow-lg text-white transform transition-all duration-300 translate-y-full ${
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
        
        // Animate in
        setTimeout(() => {
            notification.classList.remove('translate-y-full');
            notification.classList.add('translate-y-0');
        }, 100);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.classList.add('translate-y-full');
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
        
        // Vibrate if available
        if (navigator.vibrate) {
            navigator.vibrate(200);
        }
    }

    setupEventListeners() {
        // Handle form submissions
        const newOrderForm = document.getElementById('newOrderForm');
        if (newOrderForm) {
            newOrderForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.submitNewOrder(new FormData(newOrderForm));
            });
        }
        
        // Handle back button
        window.addEventListener('popstate', (e) => {
            e.preventDefault();
            this.handleBackButton();
        });
        
        // Handle online/offline status
        window.addEventListener('online', () => {
            this.showNotification('تم استعادة الاتصال', 'success');
        });
        
        window.addEventListener('offline', () => {
            this.showNotification('انقطع الاتصال بالإنترنت', 'warning');
        });
    }

    async submitNewOrder(formData) {
        try {
            const data = Object.fromEntries(formData);
            data.staffId = this.user.id;
            data.items = []; // Add selected items here
            
            const response = await fetch(`${this.apiUrl}/orders`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.orders.unshift(result.data);
                this.renderOrders();
                this.closeModal('newOrderModal');
                this.showNotification('تم إنشاء الطلب بنجاح', 'success');
            } else {
                this.showNotification('فشل إنشاء الطلب', 'error');
            }
        } catch (error) {
            console.error('Submit order error:', error);
            this.showNotification('حدث خطأ أثناء إنشاء الطلب', 'error');
        }
    }

    handleBackButton() {
        // Handle Android back button
        if (this.currentSection !== 'orders') {
            this.switchSection('orders');
        } else {
            // Exit app or show confirmation
            if (confirm('هل تريد الخروج من التطبيق؟')) {
                // Close app or redirect
                window.close();
            }
        }
    }

    // Cleanup method
    destroy() {
        if (this.wsConnection) {
            this.wsConnection.close();
        }
    }
}

// Initialize staff mobile app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.staffMobile = new StaffMobileApp();
});

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // App is hidden, pause updates
        if (window.staffMobile) {
            window.staffMobile.destroy();
        }
    } else {
        // App is visible, resume updates
        if (window.staffMobile) {
            window.staffMobile.connectWebSocket();
            window.staffMobile.startRealTimeUpdates();
        }
    }
});

// Make staffMobile globally accessible
window.staffMobile = staffMobile;
