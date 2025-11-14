// Advanced Delivery Management System
class DeliveryManagementSystem {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.wsUrl = options.wsUrl || 'ws://localhost:3005/delivery';
        this.orders = [];
        this.drivers = [];
        this.currentTab = 'orders';
        this.selectedOrder = null;
        this.selectedDriver = null;
        this.wsConnection = null;
        this.currentFilter = 'all';
        this.priorityFilter = 'all';
        this.driverFilter = 'all';
        this.init();
    }

    init() {
        this.loadInitialData();
        this.setupEventListeners();
        this.connectWebSocket();
        this.initializeCharts();
        this.startRealTimeUpdates();
    }

    async loadInitialData() {
        try {
            const response = await fetch(`${this.apiUrl}/delivery-management`);
            const result = await response.json();
            
            if (result.success) {
                this.orders = result.data.orders;
                this.drivers = result.data.drivers;
                this.stats = result.data.stats;
            } else {
                this.generateMockData();
            }
            
            this.renderOrders();
            this.renderDrivers();
            this.updateStats();
        } catch (error) {
            console.error('Failed to load delivery data:', error);
            this.generateMockData();
            this.renderOrders();
            this.renderDrivers();
            this.updateStats();
        }
    }

    generateMockData() {
        this.orders = [
            {
                id: 1,
                orderNumber: '#1234',
                customerName: 'أحمد محمد',
                customerPhone: '0501234567',
                address: 'الرياض، حي النخيل، شارع الملك فهد 123',
                status: 'pending',
                priority: 'high',
                estimatedTime: '30-45 دقيقة',
                value: 125,
                items: [
                    { name: 'بيتزا مارغريتا', quantity: 1, price: 45 },
                    { name: 'باستا ألبفريدو', quantity: 1, price: 55 },
                    { name: 'سلطة قيصر', quantity: 1, price: 25 }
                ],
                createdAt: new Date(Date.now() - 5 * 60000),
                driverId: null,
                restaurantLocation: { lat: 24.7136, lng: 46.6753 },
                deliveryLocation: { lat: 24.7236, lng: 46.6853 }
            },
            {
                id: 2,
                orderNumber: '#1235',
                customerName: 'فهد سعود',
                customerPhone: '0509876543',
                address: 'الرياض، حي العليا، شارع طارق بن زياد 456',
                status: 'preparing',
                priority: 'medium',
                estimatedTime: '20-30 دقيقة',
                value: 85,
                items: [
                    { name: 'لازانيا', quantity: 1, price: 60 },
                    { name: 'عصير برتقال', quantity: 2, price: 12.5 }
                ],
                createdAt: new Date(Date.now() - 10 * 60000),
                startedPreparingAt: new Date(Date.now() - 10 * 60000),
                driverId: null,
                restaurantLocation: { lat: 24.7136, lng: 46.6753 },
                deliveryLocation: { lat: 24.7336, lng: 46.6953 }
            },
            {
                id: 3,
                orderNumber: '#1236',
                customerName: 'خالد العمر',
                customerPhone: '0505551234',
                address: 'الرياض، حي الروضة، شارع الأمير محمد 789',
                status: 'ready',
                priority: 'low',
                estimatedTime: '15-25 دقيقة',
                value: 200,
                items: [
                    { name: 'بيتزا سوبريم', quantity: 2, price: 75 },
                    { name: 'تشيز كيك', quantity: 1, price: 30 },
                    { name: 'قهوة', quantity: 2, price: 10 }
                ],
                createdAt: new Date(Date.now() - 15 * 60000),
                readyAt: new Date(Date.now() - 5 * 60000),
                driverId: null,
                restaurantLocation: { lat: 24.7136, lng: 46.6753 },
                deliveryLocation: { lat: 24.7436, lng: 46.7053 }
            },
            {
                id: 4,
                orderNumber: '#1237',
                customerName: 'ناصر أحمد',
                customerPhone: '0507778899',
                address: 'الرياض، حي الشفا، شارع العليا 321',
                status: 'delivering',
                priority: 'medium',
                estimatedTime: '10 دقائق',
                value: 150,
                items: [
                    { name: 'بيتزا بيبروني', quantity: 1, price: 65 },
                    { name: 'دجاج مشوي', quantity: 1, price: 85 }
                ],
                createdAt: new Date(Date.now() - 30 * 60000),
                startedDeliveryAt: new Date(Date.now() - 15 * 60000),
                driverId: 1,
                driverName: 'محمد عبدالله',
                estimatedDeliveryTime: new Date(Date.now() + 10 * 60000),
                restaurantLocation: { lat: 24.7136, lng: 46.6753 },
                deliveryLocation: { lat: 24.7536, lng: 46.7153 }
            }
        ];

        this.drivers = [
            {
                id: 1,
                name: 'محمد أحمد',
                phone: '0501234567',
                status: 'available',
                ordersToday: 12,
                averageDeliveryTime: 25,
                performance: 95,
                rating: 4.8,
                currentLocation: { lat: 24.7136, lng: 46.6753 },
                vehicle: 'دراجة نارية',
                licenseNumber: 'SA123456',
                joinedDate: '2023-01-15'
            },
            {
                id: 2,
                name: 'عبدالله سعود',
                phone: '0509876543',
                status: 'busy',
                ordersToday: 8,
                averageDeliveryTime: 30,
                performance: 88,
                rating: 4.2,
                currentLocation: { lat: 24.7236, lng: 46.6853 },
                vehicle: 'سيارة',
                licenseNumber: 'SA789012',
                joinedDate: '2023-03-20',
                currentOrderId: 4
            },
            {
                id: 3,
                name: 'خالد العمر',
                phone: '0505551234',
                status: 'offline',
                ordersToday: 0,
                averageDeliveryTime: 28,
                performance: 92,
                rating: 4.9,
                currentLocation: { lat: 24.7336, lng: 46.6953 },
                vehicle: 'دراجة نارية',
                licenseNumber: 'SA345678',
                joinedDate: '2022-11-10'
            }
        ];

        this.stats = {
            activeDrivers: 8,
            pendingOrders: 24,
            averageDeliveryTime: 28,
            onTimeDeliveryRate: 94
        };
    }

    // Tab Navigation
    switchTab(tabName) {
        this.currentTab = tabName;
        
        // Update tab buttons
        document.querySelectorAll('.tab-button').forEach(btn => {
            btn.classList.remove('active');
        });
        event.target.classList.add('active');
        
        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${tabName}Tab`).classList.add('active');
        
        // Initialize tab-specific content
        if (tabName === 'analytics') {
            this.updateAnalyticsCharts();
        } else if (tabName === 'map') {
            this.updateMap();
        }
    }

    // Orders Management
    renderOrders() {
        const container = document.getElementById('ordersList');
        if (!container) return;
        
        let filteredOrders = this.orders;
        
        // Apply status filter
        if (this.currentFilter !== 'all') {
            filteredOrders = filteredOrders.filter(order => order.status === this.currentFilter);
        }
        
        // Apply priority filter
        if (this.priorityFilter !== 'all') {
            filteredOrders = filteredOrders.filter(order => order.priority === this.priorityFilter);
        }
        
        container.innerHTML = filteredOrders.map(order => this.createOrderCard(order)).join('');
    }

    createOrderCard(order) {
        const statusClass = order.status;
        const statusBadge = `status-${order.status}`;
        const priorityIndicator = `priority-${order.priority}`;
        
        const timeInfo = this.getTimeInfo(order);
        
        return `
            <div class="delivery-card ${statusClass}" onclick="deliverySystem.showOrderDetails(${order.id})">
                <div class="flex justify-between items-start mb-3">
                    <div class="flex items-start">
                        <div class="ml-3">
                            <div class="flex items-center">
                                <h4 class="font-bold">طلب ${order.orderNumber}</h4>
                                <span class="priority-indicator ${priorityIndicator}"></span>
                            </div>
                            <p class="text-sm text-gray-600">${order.customerName}</p>
                            <p class="text-sm text-gray-500">${order.customerPhone}</p>
                        </div>
                    </div>
                    <span class="status-badge ${statusBadge}">${this.getStatusText(order.status)}</span>
                </div>
                
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                    <div>
                        <p class="text-sm text-gray-500">العنوان</p>
                        <p class="font-medium">${order.address}</p>
                    </div>
                    <div>
                        <p class="text-sm text-gray-500">الوقت المتوقع</p>
                        <p class="font-medium">${order.estimatedTime}</p>
                    </div>
                    <div>
                        <p class="text-sm text-gray-500">القيمة</p>
                        <p class="font-medium">${order.value} ر.س</p>
                    </div>
                </div>
                
                <div class="flex justify-between items-center">
                    <div class="text-sm text-gray-500">
                        <i class="fas ${timeInfo.icon} ml-1"></i>
                        ${timeInfo.text}
                    </div>
                    <div class="flex gap-2">
                        ${this.getOrderActions(order)}
                    </div>
                </div>
            </div>
        `;
    }

    getTimeInfo(order) {
        const now = new Date();
        
        switch (order.status) {
            case 'pending':
                return {
                    icon: 'fa-clock',
                    text: `تم الاستلام: ${this.formatTimeAgo(order.createdAt)}`
                };
            case 'preparing':
                return {
                    icon: 'fa-utensils',
                    text: `بدأ التحضير: ${this.formatTimeAgo(order.startedPreparingAt)}`
                };
            case 'ready':
                return {
                    icon: 'fa-check-circle',
                    text: `جاهز: ${this.formatTimeAgo(order.readyAt)}`
                };
            case 'delivering':
                const remainingTime = order.estimatedDeliveryTime ? 
                    Math.max(0, Math.floor((order.estimatedDeliveryTime - now) / 60000)) : 0;
                return {
                    icon: 'fa-motorcycle',
                    text: remainingTime > 0 ? `الوقت المتبقي: ${remainingTime} دقيقة` : 'قريب جداً'
                };
            case 'completed':
                return {
                    icon: 'fa-check-double',
                    text: `تم التوصيل: ${this.formatTimeAgo(order.completedAt)}`
                };
            case 'cancelled':
                return {
                    icon: 'fa-times-circle',
                    text: `تم الإلغاء: ${this.formatTimeAgo(order.cancelledAt)}`
                };
            default:
                return { icon: 'fa-clock', text: '' };
        }
    }

    getOrderActions(order) {
        switch (order.status) {
            case 'pending':
                return `
                    <button class="action-btn text-sm" onclick="event.stopPropagation(); deliverySystem.assignDriver(${order.id})">
                        تعيين سائق
                    </button>
                    <button class="secondary-btn text-sm" onclick="event.stopPropagation(); deliverySystem.viewOrder(${order.id})">
                        تفاصيل
                    </button>
                `;
            case 'preparing':
                return `
                    <button class="success-btn text-sm" onclick="event.stopPropagation(); deliverySystem.markAsReady(${order.id})">
                        جاهز للتوصيل
                    </button>
                    <button class="secondary-btn text-sm" onclick="event.stopPropagation(); deliverySystem.viewOrder(${order.id})">
                        تفاصيل
                    </button>
                `;
            case 'ready':
                return `
                    <button class="action-btn text-sm" onclick="event.stopPropagation(); deliverySystem.startDelivery(${order.id})">
                        بدء التوصيل
                    </button>
                    <button class="secondary-btn text-sm" onclick="event.stopPropagation(); deliverySystem.viewOrder(${order.id})">
                        تفاصيل
                    </button>
                `;
            case 'delivering':
                return `
                    <button class="success-btn text-sm" onclick="event.stopPropagation(); deliverySystem.completeDelivery(${order.id})">
                        تم التوصيل
                    </button>
                    <button class="secondary-btn text-sm" onclick="event.stopPropagation(); deliverySystem.trackDelivery(${order.id})">
                        تتبع
                    </button>
                `;
            default:
                return `
                    <button class="secondary-btn text-sm" onclick="event.stopPropagation(); deliverySystem.viewOrder(${order.id})">
                        تفاصيل
                    </button>
                `;
        }
    }

    getStatusText(status) {
        const statusTexts = {
            'pending': 'في الانتظار',
            'preparing': 'قيد التحضير',
            'ready': 'جاهز للتوصيل',
            'delivering': 'قيد التوصيل',
            'completed': 'تم التوصيل',
            'cancelled': 'ملغي'
        };
        return statusTexts[status] || status;
    }

    formatTimeAgo(date) {
        const now = new Date();
        const diff = Math.floor((now - new Date(date)) / 60000);
        
        if (diff < 1) return 'الآن';
        if (diff < 60) return `${diff} دقائق مضت`;
        if (diff < 1440) return `${Math.floor(diff / 60)} ساعات مضت`;
        return `${Math.floor(diff / 1440)} أيام مضت`;
    }

    searchOrders(query) {
        const filtered = this.orders.filter(order => 
            order.orderNumber.toLowerCase().includes(query.toLowerCase()) ||
            order.customerName.toLowerCase().includes(query.toLowerCase()) ||
            order.customerPhone.includes(query)
        );
        
        const container = document.getElementById('ordersList');
        container.innerHTML = filtered.map(order => this.createOrderCard(order)).join('');
    }

    filterOrders(status) {
        this.currentFilter = status;
        this.renderOrders();
    }

    setPriorityFilter(priority) {
        this.priorityFilter = priority;
        
        // Update filter chips
        document.querySelectorAll('.filter-chip').forEach(chip => {
            chip.classList.remove('active');
        });
        event.target.classList.add('active');
        
        this.renderOrders();
    }

    showOrderDetails(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        if (!order) return;
        
        this.selectedOrder = order;
        const modal = document.getElementById('orderDetailsModal');
        const content = document.getElementById('orderDetailsContent');
        
        content.innerHTML = `
            <div class="space-y-4">
                <div class="bg-gray-50 p-4 rounded-lg">
                    <div class="flex justify-between items-start mb-3">
                        <div>
                            <h4 class="font-bold text-lg">طلب ${order.orderNumber}</h4>
                            <p class="text-sm text-gray-600">${new Date(order.createdAt).toLocaleString('ar-SA')}</p>
                        </div>
                        <span class="status-badge status-${order.status}">${this.getStatusText(order.status)}</span>
                    </div>
                    
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <p class="text-sm text-gray-500">العميل</p>
                            <p class="font-medium">${order.customerName}</p>
                            <p class="text-sm text-gray-600">${order.customerPhone}</p>
                        </div>
                        <div>
                            <p class="text-sm text-gray-500">العنوان</p>
                            <p class="font-medium">${order.address}</p>
                        </div>
                        <div>
                            <p class="text-sm text-gray-500">القيمة</p>
                            <p class="font-medium">${order.value} ر.س</p>
                        </div>
                        <div>
                            <p class="text-sm text-gray-500">الوقت المتوقع</p>
                            <p class="font-medium">${order.estimatedTime}</p>
                        </div>
                    </div>
                </div>
                
                <div>
                    <h5 class="font-bold mb-2">الطلب</h5>
                    <div class="space-y-2">
                        ${order.items.map(item => `
                            <div class="flex justify-between items-center p-2 bg-gray-50 rounded">
                                <span>${item.name} × ${item.quantity}</span>
                                <span class="font-medium">${item.price * item.quantity} ر.س</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                ${order.driverId ? `
                    <div>
                        <h5 class="font-bold mb-2">السائق</h5>
                        <div class="flex items-center p-3 bg-gray-50 rounded-lg">
                            <div class="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center ml-3">
                                <i class="fas fa-user text-purple-600"></i>
                            </div>
                            <div>
                                <p class="font-medium">${order.driverName}</p>
                                <p class="text-sm text-gray-600">سائق #${order.driverId}</p>
                            </div>
                        </div>
                    </div>
                ` : ''}
                
                <div class="timeline">
                    <h5 class="font-bold mb-3">سجل الحالة</h5>
                    <div class="timeline-item completed">
                        <div>
                            <p class="font-medium">تم استلام الطلب</p>
                            <p class="text-sm text-gray-600">${new Date(order.createdAt).toLocaleString('ar-SA')}</p>
                        </div>
                    </div>
                    ${order.startedPreparingAt ? `
                        <div class="timeline-item completed">
                            <div>
                                <p class="font-medium">بدأ التحضير</p>
                                <p class="text-sm text-gray-600">${new Date(order.startedPreparingAt).toLocaleString('ar-SA')}</p>
                            </div>
                        </div>
                    ` : ''}
                    ${order.readyAt ? `
                        <div class="timeline-item completed">
                            <div>
                                <p class="font-medium">جاهز للتوصيل</p>
                                <p class="text-sm text-gray-600">${new Date(order.readyAt).toLocaleString('ar-SA')}</p>
                            </div>
                        </div>
                    ` : ''}
                    ${order.startedDeliveryAt ? `
                        <div class="timeline-item ${order.status === 'delivering' ? 'active' : 'completed'}">
                            <div>
                                <p class="font-medium">بدأ التوصيل</p>
                                <p class="text-sm text-gray-600">${new Date(order.startedDeliveryAt).toLocaleString('ar-SA')}</p>
                            </div>
                        </div>
                    ` : ''}
                    ${order.completedAt ? `
                        <div class="timeline-item completed">
                            <div>
                                <p class="font-medium">تم التوصيل</p>
                                <p class="text-sm text-gray-600">${new Date(order.completedAt).toLocaleString('ar-SA')}</p>
                            </div>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
        
        modal.classList.remove('hidden');
    }

    viewOrder(orderId) {
        this.showOrderDetails(orderId);
    }

    async assignDriver(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        if (!order) return;
        
        const availableDrivers = this.drivers.filter(d => d.status === 'available');
        
        if (availableDrivers.length === 0) {
            this.showNotification('لا يوجد سائقون متاحون حالياً', 'warning');
            return;
        }
        
        this.selectedOrder = order;
        const modal = document.getElementById('assignDriverModal');
        const content = document.getElementById('assignDriverContent');
        
        content.innerHTML = `
            <div class="mb-4">
                <h4 class="font-bold mb-2">اختر سائقاً لطلب ${order.orderNumber}</h4>
                <p class="text-sm text-gray-600">العميل: ${order.customerName} | العنوان: ${order.address}</p>
            </div>
            
            <div class="space-y-3 max-h-60 overflow-y-auto">
                ${availableDrivers.map(driver => `
                    <div class="driver-card ${this.selectedDriver?.id === driver.id ? 'selected' : ''}" 
                         onclick="deliverySystem.selectDriverForOrder(${driver.id})">
                        <div class="flex items-center justify-between">
                            <div class="flex items-center">
                                <div class="driver-avatar ml-3">${driver.name.substring(0, 2)}</div>
                                <div>
                                    <p class="font-medium">${driver.name}</p>
                                    <p class="text-sm text-gray-600">الطلبات اليوم: ${driver.ordersToday} | متوسط التوصيل: ${driver.averageDeliveryTime} دقيقة</p>
                                </div>
                            </div>
                            <div class="rating-stars text-sm">
                                <i class="fas fa-star"></i>
                                <span class="text-gray-600 mr-1">${driver.rating}</span>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
            
            <div class="flex gap-3 mt-6">
                <button class="flex-1 secondary-btn" onclick="deliverySystem.closeModal('assignDriverModal')">
                    إلغاء
                </button>
                <button class="flex-1 action-btn" onclick="deliverySystem.confirmAssignDriver()" ${!this.selectedDriver ? 'disabled' : ''}>
                    تعيين السائق
                </button>
            </div>
        `;
        
        modal.classList.remove('hidden');
    }

    selectDriverForOrder(driverId) {
        this.selectedDriver = this.drivers.find(d => d.id === driverId);
        
        // Update UI
        document.querySelectorAll('#assignDriverModal .driver-card').forEach(card => {
            card.classList.remove('selected');
        });
        event.currentTarget.classList.add('selected');
        
        // Enable confirm button
        document.querySelector('#assignDriverModal .action-btn').disabled = false;
    }

    async confirmAssignDriver() {
        if (!this.selectedOrder || !this.selectedDriver) return;
        
        try {
            // API call to assign driver
            const response = await fetch(`${this.apiUrl}/delivery-orders/${this.selectedOrder.id}/assign-driver`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    driverId: this.selectedDriver.id
                })
            });
            
            const result = await response.json();
            
            if (result.success) {
                // Update local data
                this.selectedOrder.driverId = this.selectedDriver.id;
                this.selectedOrder.driverName = this.selectedDriver.name;
                this.selectedDriver.status = 'busy';
                this.selectedDriver.currentOrderId = this.selectedOrder.id;
                
                // Update UI
                this.renderOrders();
                this.renderDrivers();
                this.closeModal('assignDriverModal');
                this.showNotification(`تم تعيين ${this.selectedDriver.name} للطلب ${this.selectedOrder.orderNumber}`, 'success');
                
                // Reset selection
                this.selectedOrder = null;
                this.selectedDriver = null;
            } else {
                this.showNotification('فشل تعيين السائق', 'error');
            }
        } catch (error) {
            console.error('Assign driver error:', error);
            this.showNotification('حدث خطأ أثناء تعيين السائق', 'error');
        }
    }

    async markAsReady(orderId) {
        try {
            const order = this.orders.find(o => o.id === orderId);
            if (!order) return;
            
            // API call
            const response = await fetch(`${this.apiUrl}/delivery-orders/${orderId}/mark-ready`, {
                method: 'POST'
            });
            
            const result = await response.json();
            
            if (result.success) {
                order.status = 'ready';
                order.readyAt = new Date();
                this.renderOrders();
                this.showNotification('تم تحديث حالة الطلب إلى جاهز للتوصيل', 'success');
            } else {
                this.showNotification('فشل تحديث حالة الطلب', 'error');
            }
        } catch (error) {
            console.error('Mark as ready error:', error);
            this.showNotification('حدث خطأ أثناء تحديث الحالة', 'error');
        }
    }

    async startDelivery(orderId) {
        try {
            const order = this.orders.find(o => o.id === orderId);
            if (!order) return;
            
            // API call
            const response = await fetch(`${this.apiUrl}/delivery-orders/${orderId}/start-delivery`, {
                method: 'POST'
            });
            
            const result = await response.json();
            
            if (result.success) {
                order.status = 'delivering';
                order.startedDeliveryAt = new Date();
                order.estimatedDeliveryTime = new Date(Date.now() + 30 * 60000);
                
                // Update driver status
                if (order.driverId) {
                    const driver = this.drivers.find(d => d.id === order.driverId);
                    if (driver) {
                        driver.status = 'busy';
                    }
                }
                
                this.renderOrders();
                this.renderDrivers();
                this.showNotification('تم بدء عملية التوصيل', 'success');
            } else {
                this.showNotification('فشل بدء التوصيل', 'error');
            }
        } catch (error) {
            console.error('Start delivery error:', error);
            this.showNotification('حدث خطأ أثناء بدء التوصيل', 'error');
        }
    }

    async completeDelivery(orderId) {
        try {
            const order = this.orders.find(o => o.id === orderId);
            if (!order) return;
            
            // API call
            const response = await fetch(`${this.apiUrl}/delivery-orders/${orderId}/complete`, {
                method: 'POST'
            });
            
            const result = await response.json();
            
            if (result.success) {
                order.status = 'completed';
                order.completedAt = new Date();
                
                // Update driver status
                if (order.driverId) {
                    const driver = this.drivers.find(d => d.id === order.driverId);
                    if (driver) {
                        driver.status = 'available';
                        driver.ordersToday++;
                        delete driver.currentOrderId;
                    }
                }
                
                this.renderOrders();
                this.renderDrivers();
                this.showNotification('تم إكمال التوصيل بنجاح', 'success');
            } else {
                this.showNotification('فشل إكمال التوصيل', 'error');
            }
        } catch (error) {
            console.error('Complete delivery error:', error);
            this.showNotification('حدث خطأ أثناء إكمال التوصيل', 'error');
        }
    }

    trackDelivery(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        if (!order) return;
        
        // Switch to map tab and focus on this delivery
        this.switchTab('map');
        
        // Update map to show this delivery route
        this.updateMapForDelivery(order);
        
        this.showNotification('عرض تتبع التوصيل على الخريطة', 'info');
    }

    // Drivers Management
    renderDrivers() {
        const container = document.getElementById('driversList');
        if (!container) return;
        
        let filteredDrivers = this.drivers;
        
        if (this.driverFilter !== 'all') {
            filteredDrivers = filteredDrivers.filter(driver => driver.status === this.driverFilter);
        }
        
        container.innerHTML = filteredDrivers.map(driver => this.createDriverCard(driver)).join('');
    }

    createDriverCard(driver) {
        const statusClass = driver.status;
        const statusBadge = `status-${driver.status}`;
        const isBusy = driver.status === 'busy';
        
        return `
            <div class="driver-card ${isBusy ? 'busy' : ''}" onclick="deliverySystem.selectDriver(${driver.id})">
                <div class="flex items-center mb-3">
                    <div class="driver-avatar ml-3 ${driver.status === 'offline' ? 'bg-gray-400' : ''}">${driver.name.substring(0, 2)}</div>
                    <div class="flex-1">
                        <h4 class="font-bold">${driver.name}</h4>
                        <p class="text-sm text-gray-600">سائق #${String(driver.id).padStart(3, '0')}</p>
                    </div>
                    <span class="status-badge ${statusBadge}">${this.getDriverStatusText(driver.status)}</span>
                </div>
                
                <div class="space-y-2">
                    <div class="flex justify-between text-sm">
                        <span class="text-gray-500">الهاتف:</span>
                        <span>${driver.phone}</span>
                    </div>
                    <div class="flex justify-between text-sm">
                        <span class="text-gray-500">الطلبات اليوم:</span>
                        <span>${driver.ordersToday}</span>
                    </div>
                    <div class="flex justify-between text-sm">
                        <span class="text-gray-500">متوسط التوصيل:</span>
                        <span>${driver.averageDeliveryTime} دقيقة</span>
                    </div>
                </div>
                
                <div class="mt-3">
                    <div class="flex justify-between text-sm mb-1">
                        <span class="text-gray-500">الأداء:</span>
                        <span>${driver.performance}%</span>
                    </div>
                    <div class="performance-indicator">
                        <div class="performance-fill" style="width: ${driver.performance}%"></div>
                    </div>
                </div>
                
                <div class="flex justify-between items-center mt-3">
                    <div class="rating-stars text-sm">
                        ${this.generateRatingStars(driver.rating)}
                        <span class="text-gray-600 mr-1">${driver.rating}</span>
                    </div>
                    <button class="action-btn text-sm" ${isBusy || driver.status === 'offline' ? 'disabled' : ''} 
                            onclick="event.stopPropagation(); deliverySystem.assignOrder(${driver.id})">
                        ${isBusy ? 'مشغول' : driver.status === 'offline' ? 'غير متصل' : 'تعيين طلب'}
                    </button>
                </div>
            </div>
        `;
    }

    getDriverStatusText(status) {
        const statusTexts = {
            'available': 'متاح',
            'busy': 'مشغول',
            'offline': 'غير متصل'
        };
        return statusTexts[status] || status;
    }

    generateRatingStars(rating) {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
        
        let stars = '';
        for (let i = 0; i < fullStars; i++) {
            stars += '<i class="fas fa-star"></i>';
        }
        if (hasHalfStar) {
            stars += '<i class="fas fa-star-half-alt"></i>';
        }
        for (let i = 0; i < emptyStars; i++) {
            stars += '<i class="far fa-star"></i>';
        }
        
        return stars;
    }

    filterDrivers(status) {
        this.driverFilter = status;
        this.renderDrivers();
    }

    selectDriver(driverId) {
        this.selectedDriver = this.drivers.find(d => d.id === driverId);
        this.showDriverDetails(driverId);
    }

    showDriverDetails(driverId) {
        const driver = this.drivers.find(d => d.id === driverId);
        if (!driver) return;
        
        // Implementation would show driver details modal
        this.showNotification(`عرض تفاصيل السائق: ${driver.name}`, 'info');
    }

    assignOrder(driverId) {
        // Implementation would show available orders to assign
        this.showNotification('تعيين طلب للسائق', 'info');
    }

    addDriver() {
        const modal = document.getElementById('addDriverModal');
        modal.classList.remove('hidden');
    }

    // Map Management
    updateMap() {
        // Implementation would update the map with current delivery locations
        console.log('Updating map with current deliveries...');
    }

    updateMapForDelivery(order) {
        // Implementation would focus map on specific delivery route
        console.log(`Updating map for delivery ${order.orderNumber}...`);
    }

    centerMap() {
        // Implementation would center map on restaurant location
        this.showNotification('توسيط الخريطة على المطعم', 'info');
    }

    toggleHeatmap() {
        // Implementation would toggle heatmap view
        this.showNotification('تبديل عرض خريطة الحرارة', 'info');
    }

    // Analytics
    initializeCharts() {
        // Initialize Chart.js charts for analytics
        this.setupPerformanceChart();
        this.setupDriverChart();
        this.setupDeliveryTimesChart();
        this.setupOrderDistributionChart();
    }

    setupPerformanceChart() {
        const ctx = document.getElementById('deliveryPerformanceChart');
        if (!ctx) return;
        
        // Implementation would setup delivery performance chart
        console.log('Setting up delivery performance chart...');
    }

    setupDriverChart() {
        const ctx = document.getElementById('driverPerformanceChart');
        if (!ctx) return;
        
        // Implementation would setup driver performance chart
        console.log('Setting up driver performance chart...');
    }

    setupDeliveryTimesChart() {
        const ctx = document.getElementById('deliveryTimesChart');
        if (!ctx) return;
        
        // Implementation would setup delivery times chart
        console.log('Setting up delivery times chart...');
    }

    setupOrderDistributionChart() {
        const ctx = document.getElementById('orderDistributionChart');
        if (!ctx) return;
        
        // Implementation would setup order distribution chart
        console.log('Setting up order distribution chart...');
    }

    updateAnalyticsCharts() {
        // Update all analytics charts with latest data
        console.log('Updating analytics charts...');
    }

    // Settings
    saveSettings() {
        // Implementation would save delivery settings
        this.showNotification('تم حفظ إعدادات التوصيل', 'success');
    }

    // Utility Methods
    updateStats() {
        const statsValues = document.querySelectorAll('.stats-value');
        if (statsValues.length >= 4) {
            statsValues[0].textContent = this.stats.activeDrivers;
            statsValues[1].textContent = this.stats.pendingOrders;
            statsValues[2].textContent = this.stats.averageDeliveryTime;
            statsValues[3].textContent = `${this.stats.onTimeDeliveryRate}%`;
        }
    }

    refreshData() {
        this.loadInitialData();
        this.showNotification('تم تحديث البيانات', 'success');
    }

    showNotifications() {
        this.showNotification('عرض الإشعارات', 'info');
    }

    showSettings() {
        this.switchTab('settings');
    }

    closeModal(modalId) {
        document.getElementById(modalId).classList.add('hidden');
        this.selectedOrder = null;
        this.selectedDriver = null;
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
        // Setup form submissions
        const addDriverForm = document.getElementById('addDriverForm');
        if (addDriverForm) {
            addDriverForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleAddDriver(e);
            });
        }
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
            if (e.ctrlKey && e.key === 'r') {
                e.preventDefault();
                this.refreshData();
            }
        });
    }

    async handleAddDriver(event) {
        const formData = new FormData(event.target);
        const driverData = Object.fromEntries(formData);
        
        try {
            const response = await fetch(`${this.apiUrl}/delivery-drivers`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(driverData)
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.drivers.push(result.data);
                this.renderDrivers();
                this.closeModal('addDriverModal');
                this.showNotification('تم إضافة السائق بنجاح', 'success');
                event.target.reset();
            } else {
                this.showNotification('فشل إضافة السائق', 'error');
            }
        } catch (error) {
            console.error('Add driver error:', error);
            this.showNotification('حدث خطأ أثناء إضافة السائق', 'error');
        }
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
                console.log('Delivery WebSocket connected');
            };
            
            this.wsConnection.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleWebSocketMessage(data);
            };
            
            this.wsConnection.onerror = (error) => {
                console.error('Delivery WebSocket error:', error);
            };
            
            this.wsConnection.onclose = () => {
                console.log('Delivery WebSocket disconnected');
                setTimeout(() => this.connectWebSocket(), 5000);
            };
        } catch (error) {
            console.error('Failed to connect delivery WebSocket:', error);
        }
    }

    handleWebSocketMessage(data) {
        switch (data.type) {
            case 'order_status_update':
                this.handleOrderStatusUpdate(data.order);
                break;
            case 'driver_location_update':
                this.handleDriverLocationUpdate(data.driver);
                break;
            case 'new_delivery_order':
                this.handleNewOrder(data.order);
                break;
            case 'driver_status_change':
                this.handleDriverStatusChange(data.driver);
                break;
        }
    }

    handleOrderStatusUpdate(orderData) {
        const order = this.orders.find(o => o.id === orderData.id);
        if (order) {
            Object.assign(order, orderData);
            this.renderOrders();
            
            if (this.selectedOrder?.id === order.id) {
                this.showOrderDetails(order.id);
            }
        }
    }

    handleDriverLocationUpdate(driverData) {
        const driver = this.drivers.find(d => d.id === driverData.id);
        if (driver) {
            driver.currentLocation = driverData.location;
            this.updateMap();
        }
    }

    handleNewOrder(orderData) {
        this.orders.unshift(orderData);
        this.renderOrders();
        this.updateStats();
        this.showNotification(`طلب جديد: ${orderData.orderNumber}`, 'info');
    }

    handleDriverStatusChange(driverData) {
        const driver = this.drivers.find(d => d.id === driverData.id);
        if (driver) {
            driver.status = driverData.status;
            this.renderDrivers();
        }
    }

    startRealTimeUpdates() {
        // Start updating delivery times and estimated arrivals
        setInterval(() => {
            this.updateDeliveryTimes();
        }, 30000); // Update every 30 seconds
    }

    updateDeliveryTimes() {
        const now = new Date();
        
        this.orders.forEach(order => {
            if (order.status === 'delivering' && order.estimatedDeliveryTime) {
                const remainingTime = Math.max(0, Math.floor((order.estimatedDeliveryTime - now) / 60000));
                order.estimatedTime = remainingTime <= 0 ? 'قريب جداً' : `${remainingTime} دقيقة`;
            }
        });
        
        if (this.currentTab === 'orders') {
            this.renderOrders();
        }
    }
}

// Initialize delivery system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.deliverySystem = new DeliveryManagementSystem();
});

// Make deliverySystem globally accessible
window.deliverySystem = deliverySystem;
