// Kitchen Display System
class KitchenDisplaySystem {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.wsUrl = options.wsUrl || 'ws://localhost:3005/kitchen';
        this.currentFilter = 'all';
        this.orders = [];
        this.stations = [];
        this.notifications = [];
        this.metrics = {};
        this.wsConnection = null;
        this.timers = {};
        this.audioAlerts = true;
        this.init();
    }

    init() {
        this.loadInitialData();
        this.setupEventListeners();
        this.connectWebSocket();
        this.startRealTimeUpdates();
        this.initializeAudioAlerts();
    }

    async loadInitialData() {
        this.showLoading();
        
        try {
            const response = await fetch(`${this.apiUrl}/kitchen-display`);
            const result = await response.json();
            
            if (result.success) {
                this.orders = result.data.orders;
                this.stations = result.data.stations;
                this.metrics = result.data.metrics;
                this.processData();
                this.renderDashboard();
            } else {
                this.generateMockData();
            }
        } catch (error) {
            console.error('Failed to load kitchen display data:', error);
            this.generateMockData();
        }
        
        this.hideLoading();
    }

    generateMockData() {
        // Generate mock orders
        this.orders = [
            {
                id: 1001,
                orderNumber: 'ORD-1001',
                type: 'dine-in',
                tableNumber: 12,
                customerName: 'أحمد محمد',
                priority: 'urgent',
                status: 'preparing',
                items: [
                    {
                        id: 1,
                        name: 'بيتزا مارغريتا',
                        quantity: 2,
                        notes: 'بدون بصلة',
                        completed: false,
                        station: 'pizza'
                    },
                    {
                        id: 2,
                        name: 'باستا ألبفريدو',
                        quantity: 1,
                        notes: 'إضافة دجاج',
                        completed: false,
                        station: 'pasta'
                    }
                ],
                specialNotes: 'العميل يعاني من حساسية من المكسرات',
                orderTime: '2024-01-15T12:30:00',
                prepTime: 25,
                remainingTime: 15
            },
            {
                id: 1002,
                orderNumber: 'ORD-1002',
                type: 'takeaway',
                customerName: 'خالد عبدالله',
                priority: 'priority',
                status: 'preparing',
                items: [
                    {
                        id: 3,
                        name: 'بيتزا بيبروني',
                        quantity: 1,
                        notes: 'حارة',
                        completed: false,
                        station: 'pizza'
                    },
                    {
                        id: 4,
                        name: 'سلطة قيصر',
                        quantity: 1,
                        notes: 'بدون خبز محمص',
                        completed: false,
                        station: 'salad'
                    }
                ],
                specialNotes: 'العميل ينتظر في الاستقبال',
                orderTime: '2024-01-15T12:35:00',
                prepTime: 20,
                remainingTime: 10
            },
            {
                id: 1003,
                orderNumber: 'ORD-1003',
                type: 'delivery',
                customerName: 'سعود أحمد',
                priority: 'normal',
                status: 'ready',
                items: [
                    {
                        id: 5,
                        name: 'لازانيا',
                        quantity: 2,
                        notes: '',
                        completed: true,
                        station: 'pasta'
                    },
                    {
                        id: 6,
                        name: 'تشيز كيك',
                        quantity: 1,
                        notes: '',
                        completed: true,
                        station: 'dessert'
                    }
                ],
                specialNotes: '',
                orderTime: '2024-01-15T12:20:00',
                prepTime: 30,
                remainingTime: 0
            },
            {
                id: 1004,
                orderNumber: 'ORD-1004',
                type: 'dine-in',
                tableNumber: 8,
                customerName: 'محمد علي',
                priority: 'urgent',
                status: 'preparing',
                items: [
                    {
                        id: 7,
                        name: 'بيتزا مارغريتا',
                        quantity: 1,
                        notes: 'إضافة فطر',
                        completed: false,
                        station: 'pizza'
                    },
                    {
                        id: 8,
                        name: 'سلطة يونانية',
                        quantity: 1,
                        notes: 'إضافة زيتون',
                        completed: false,
                        station: 'salad'
                    },
                    {
                        id: 9,
                        name: 'قهوة إسبريسو',
                        quantity: 2,
                        notes: '',
                        completed: false,
                        station: 'beverage'
                    }
                ],
                specialNotes: 'العميل في اجتماع مهم',
                orderTime: '2024-01-15T12:40:00',
                prepTime: 20,
                remainingTime: 18
            },
            {
                id: 1005,
                orderNumber: 'ORD-1005',
                type: 'takeaway',
                customerName: 'عبدالرحمن خالد',
                priority: 'normal',
                status: 'preparing',
                items: [
                    {
                        id: 10,
                        name: 'تيروميسو',
                        quantity: 1,
                        notes: '',
                        completed: false,
                        station: 'dessert'
                    },
                    {
                        id: 11,
                        name: 'عصير برتقال طازج',
                        quantity: 1,
                        notes: '',
                        completed: false,
                        station: 'beverage'
                    }
                ],
                specialNotes: '',
                orderTime: '2024-01-15T12:45:00',
                prepTime: 10,
                remainingTime: 8
            }
        ];

        // Generate mock stations
        this.stations = [
            {
                id: 1,
                name: 'محطة البيتزا',
                status: 'busy',
                activeOrders: 3,
                staff: [
                    { id: 1, name: 'أحمد محمد', avatar: 'أ.م' },
                    { id: 2, name: 'خالد عبدالله', avatar: 'خ.ع' }
                ]
            },
            {
                id: 2,
                name: 'محطة الباستا',
                status: 'active',
                activeOrders: 2,
                staff: [
                    { id: 3, name: 'سعود أحمد', avatar: 'س.أ' }
                ]
            },
            {
                id: 3,
                name: 'محطة السلطات',
                status: 'active',
                activeOrders: 1,
                staff: [
                    { id: 4, name: 'محمد علي', avatar: 'م.ع' }
                ]
            },
            {
                id: 4,
                name: 'محطة الحلويات',
                status: 'active',
                activeOrders: 1,
                staff: [
                    { id: 5, name: 'عبدالرحمن خالد', avatar: 'ع.خ' }
                ]
            },
            {
                id: 5,
                name: 'محطة المشروبات',
                status: 'active',
                activeOrders: 2,
                staff: [
                    { id: 6, name: 'ياسر محمود', avatar: 'ي.م' }
                ]
            }
        ];

        // Generate mock metrics
        this.metrics = {
            totalOrders: 156,
            activeOrders: 8,
            completedOrders: 148,
            avgPrepTime: 18,
            efficiency: 94,
            ordersPerHour: 24,
            avgOrderTime: 16,
            qualityScore: 4.8
        };

        this.processData();
        this.renderDashboard();
    }

    processData() {
        // Process orders data
        this.processedData = {
            urgentOrders: this.orders.filter(o => o.priority === 'urgent'),
            priorityOrders: this.orders.filter(o => o.priority === 'priority'),
            normalOrders: this.orders.filter(o => o.priority === 'normal'),
            preparingOrders: this.orders.filter(o => o.status === 'preparing'),
            readyOrders: this.orders.filter(o => o.status === 'ready')
        };

        // Start timers for active orders
        this.startOrderTimers();
    }

    // Dashboard Rendering
    renderDashboard() {
        this.updateStats();
        this.updateMetrics();
        this.renderStations();
        this.renderOrders();
        this.updateNotifications();
    }

    updateStats() {
        document.getElementById('totalOrders').textContent = this.metrics.totalOrders;
        document.getElementById('activeOrders').textContent = this.metrics.activeOrders;
        document.getElementById('completedOrders').textContent = this.metrics.completedOrders;
        document.getElementById('avgPrepTime').textContent = this.metrics.avgPrepTime + ' د';
        document.getElementById('efficiency').textContent = this.metrics.efficiency + '%';
    }

    updateMetrics() {
        document.getElementById('ordersPerHour').textContent = this.metrics.ordersPerHour;
        document.getElementById('avgOrderTime').textContent = this.metrics.avgOrderTime + ' د';
        document.getElementById('kitchenEfficiency').textContent = this.metrics.efficiency + '%';
        document.getElementById('qualityScore').textContent = this.metrics.qualityScore;
    }

    renderStations() {
        const container = document.getElementById('kitchenStations');
        
        container.innerHTML = this.stations.map(station => `
            <div class="station-card">
                <div class="station-header">
                    <h3 class="station-name">${station.name}</h3>
                    <span class="station-status ${station.status}">
                        ${station.status === 'active' ? 'نشط' :
                          station.status === 'busy' ? 'مشغول' : 'غير متاح'}
                    </span>
                </div>
                <div class="station-orders">
                    <i class="fas fa-utensils ml-1"></i>
                    ${station.activeOrders} طلبات نشطة
                </div>
                <div class="station-staff">
                    ${station.staff.map(member => `
                        <div class="flex items-center gap-2 mb-2">
                            <div class="staff-avatar">${member.avatar}</div>
                            <span class="staff-name">${member.name}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `).join('');
    }

    renderOrders() {
        const container = document.getElementById('ordersGrid');
        const emptyState = document.getElementById('emptyState');
        
        let filteredOrders = this.getFilteredOrders();
        
        if (filteredOrders.length === 0) {
            container.innerHTML = '';
            emptyState.style.display = 'block';
            return;
        }
        
        emptyState.style.display = 'none';
        
        container.innerHTML = filteredOrders.map(order => `
            <div class="order-card ${order.priority} ${order.status === 'ready' ? 'pulse' : ''} slide-in">
                <div class="order-header">
                    <div>
                        <div class="order-number">${order.orderNumber}</div>
                        <div class="order-time">
                            <i class="fas fa-clock ml-1"></i>
                            ${this.formatTime(order.orderTime)}
                        </div>
                    </div>
                    <span class="order-priority ${order.priority}">
                        ${order.priority === 'urgent' ? 'عاجل' :
                          order.priority === 'priority' ? 'أولوية' : 'عادي'}
                    </span>
                </div>
                
                <div class="order-info">
                    <div class="order-type">
                        <i class="fas ${
                            order.type === 'dine-in' ? 'fa-utensils' :
                            order.type === 'takeaway' ? 'fa-shopping-bag' :
                            'fa-truck'
                        } ml-1"></i>
                        ${order.type === 'dine-in' ? 'في المطعم' :
                          order.type === 'takeaway' ? 'استلام' : 'توصيل'}
                    </div>
                    ${order.tableNumber ? 
                        `<div class="order-table">
                            <i class="fas fa-table ml-1"></i>
                            طاولة ${order.tableNumber}
                        </div>` : ''
                    }
                    <div class="order-customer">
                        <i class="fas fa-user ml-1"></i>
                        ${order.customerName}
                    </div>
                </div>
                
                <div class="order-timer">
                    <div class="timer-display">
                        <i class="fas fa-hourglass-half"></i>
                        <span id="timer-${order.id}">${order.remainingTime} د</span>
                    </div>
                    <div class="timer-bar">
                        <div class="timer-progress" id="progress-${order.id}" 
                             style="width: ${this.getTimerProgress(order)}%;"></div>
                    </div>
                </div>
                
                <div class="order-items">
                    <h4>الأصناف (${order.items.length})</h4>
                    <div class="item-list">
                        ${order.items.map(item => `
                            <div class="order-item ${item.completed ? 'completed' : ''}">
                                <div class="item-info">
                                    <div class="item-name">${item.name}</div>
                                    ${item.notes ? 
                                        `<div class="item-details">${item.notes}</div>` : ''
                                    }
                                </div>
                                <div class="item-quantity">×${item.quantity}</div>
                                <div class="item-status">
                                    <div class="item-checkbox ${item.completed ? 'checked' : ''}" 
                                         onclick="kitchenSystem.toggleItemComplete(${order.id}, ${item.id})">
                                        ${item.completed ? '<i class="fas fa-check"></i>' : ''}
                                    </div>
                                    <div class="item-actions">
                                        <button class="item-action-btn edit" 
                                                onclick="kitchenSystem.editItem(${order.id}, ${item.id})">
                                            <i class="fas fa-edit"></i>
                                        </button>
                                        <button class="item-action-btn cancel" 
                                                onclick="kitchenSystem.cancelItem(${order.id}, ${item.id})">
                                            <i class="fas fa-times"></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                ${order.specialNotes ? `
                    <div class="order-notes">
                        <h4><i class="fas fa-sticky-note ml-1"></i>ملاحظات خاصة</h4>
                        <p>${order.specialNotes}</p>
                    </div>
                ` : ''}
                
                <div class="order-actions">
                    ${order.status === 'preparing' ? 
                        `<button class="order-action-btn start" onclick="kitchenSystem.startOrder(${order.id})">
                            <i class="fas fa-play ml-1"></i>
                            بدء التحضير
                        </button>` : ''
                    }
                    ${order.status === 'preparing' ? 
                        `<button class="order-action-btn complete" onclick="kitchenSystem.completeOrder(${order.id})">
                            <i class="fas fa-check ml-1"></i>
                            إتمام الطلب
                        </button>` : ''
                    }
                    <button class="order-action-btn cancel" onclick="kitchenSystem.cancelOrder(${order.id})">
                        <i class="fas fa-times ml-1"></i>
                        إلغاء الطلب
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Order Management
    getFilteredOrders() {
        switch (this.currentFilter) {
            case 'urgent':
                return this.processedData.urgentOrders;
            case 'priority':
                return this.processedData.priorityOrders;
            case 'normal':
                return this.processedData.normalOrders;
            case 'preparing':
                return this.processedData.preparingOrders;
            case 'ready':
                return this.processedData.readyOrders;
            default:
                return this.orders;
        }
    }

    filterOrders(filter) {
        this.currentFilter = filter;
        
        // Update filter tabs
        document.querySelectorAll('.filter-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        event.target.classList.add('active');
        
        this.renderOrders();
    }

    toggleItemComplete(orderId, itemId) {
        const order = this.orders.find(o => o.id === orderId);
        if (order) {
            const item = order.items.find(i => i.id === itemId);
            if (item) {
                item.completed = !item.completed;
                this.renderOrders();
                this.playSound('item-complete');
                this.showNotification(`تم تحديث ${item.name}`, 'info');
            }
        }
    }

    editItem(orderId, itemId) {
        const order = this.orders.find(o => o.id === orderId);
        if (order) {
            const item = order.items.find(i => i.id === itemId);
            if (item) {
                const newNotes = prompt('أدخل الملاحظات الجديدة:', item.notes || '');
                if (newNotes !== null) {
                    item.notes = newNotes;
                    this.renderOrders();
                    this.showNotification(`تم تحديث ${item.name}`, 'success');
                }
            }
        }
    }

    cancelItem(orderId, itemId) {
        if (confirm('هل أنت متأكد من إلغاء هذا الصنف؟')) {
            const order = this.orders.find(o => o.id === orderId);
            if (order) {
                order.items = order.items.filter(i => i.id !== itemId);
                this.renderOrders();
                this.playSound('cancel');
                this.showNotification('تم إلغاء الصنف', 'warning');
            }
        }
    }

    startOrder(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        if (order) {
            order.status = 'preparing';
            order.orderTime = new Date().toISOString();
            this.renderOrders();
            this.playSound('start');
            this.showNotification(`تم بدء ${order.orderNumber}`, 'success');
        }
    }

    completeOrder(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        if (order) {
            order.status = 'ready';
            order.remainingTime = 0;
            this.renderOrders();
            this.playSound('complete');
            this.showNotification(`${order.orderNumber} جاهز للتقديم`, 'success');
            
            // Update metrics
            this.metrics.completedOrders++;
            this.metrics.activeOrders--;
            this.updateStats();
        }
    }

    cancelOrder(orderId) {
        if (confirm('هل أنت متأكد من إلغاء هذا الطلب؟')) {
            const order = this.orders.find(o => o.id === orderId);
            if (order) {
                this.orders = this.orders.filter(o => o.id !== orderId);
                this.renderOrders();
                this.playSound('cancel');
                this.showNotification(`تم إلغاء ${order.orderNumber}`, 'warning');
                
                // Update metrics
                this.metrics.activeOrders--;
                this.updateStats();
            }
        }
    }

    // Timer Management
    startOrderTimers() {
        this.orders.forEach(order => {
            if (order.status === 'preparing' && order.remainingTime > 0) {
                this.startTimer(order);
            }
        });
    }

    startTimer(order) {
        if (this.timers[order.id]) {
            clearInterval(this.timers[order.id]);
        }
        
        this.timers[order.id] = setInterval(() => {
            order.remainingTime--;
            
            const timerElement = document.getElementById(`timer-${order.id}`);
            const progressElement = document.getElementById(`progress-${order.id}`);
            
            if (timerElement) {
                timerElement.textContent = `${order.remainingTime} د`;
            }
            
            if (progressElement) {
                progressElement.style.width = `${this.getTimerProgress(order)}%`;
            }
            
            if (order.remainingTime <= 0) {
                clearInterval(this.timers[order.id]);
                delete this.timers[order.id];
                order.status = 'ready';
                this.renderOrders();
                this.playSound('alert');
                this.showNotification(`${order.orderNumber} تجاوز الوقت المحدد!`, 'urgent');
            } else if (order.remainingTime <= 5) {
                this.playSound('warning');
            }
        }, 60000); // Update every minute
    }

    getTimerProgress(order) {
        if (order.prepTime <= 0) return 0;
        return Math.max(0, Math.min(100, (order.remainingTime / order.prepTime) * 100));
    }

    // Notifications
    updateNotifications() {
        const notificationList = document.getElementById('notificationList');
        
        if (this.notifications.length === 0) {
            notificationList.innerHTML = '<p class="text-gray-500 text-center">لا توجد إشعارات</p>';
            return;
        }
        
        notificationList.innerHTML = this.notifications.slice(0, 5).map(notification => `
            <div class="notification-item" onclick="kitchenSystem.handleNotification(${notification.id})">
                <div class="notification-icon ${notification.type}">
                    <i class="fas ${
                        notification.type === 'urgent' ? 'fa-exclamation-triangle' :
                        notification.type === 'priority' ? 'fa-star' :
                        'fa-info-circle'
                    }"></i>
                </div>
                <div class="notification-content">
                    <div class="notification-message">${notification.message}</div>
                    <div class="notification-time">${this.formatTime(notification.time)}</div>
                </div>
            </div>
        `).join('');
    }

    showNotification(message, type = 'info') {
        const notification = {
            id: Date.now(),
            message: message,
            type: type,
            time: new Date().toISOString()
        };
        
        this.notifications.unshift(notification);
        
        // Keep only last 20 notifications
        this.notifications = this.notifications.slice(0, 20);
        
        this.updateNotifications();
        
        // Show notification panel if urgent
        if (type === 'urgent') {
            this.showNotifications();
        }
    }

    showNotifications() {
        document.getElementById('notificationPanel').style.display = 'block';
    }

    hideNotifications() {
        document.getElementById('notificationPanel').style.display = 'none';
    }

    handleNotification(notificationId) {
        const notification = this.notifications.find(n => n.id === notificationId);
        if (notification) {
            // Handle notification click
            this.showNotification(`تم معالجة الإشعار: ${notification.message}`, 'info');
        }
    }

    // Audio Alerts
    initializeAudioAlerts() {
        // Create audio context for sound effects
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }

    playSound(type) {
        if (!this.audioAlerts) return;
        
        // Simple sound generation using Web Audio API
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        switch (type) {
            case 'new-order':
                oscillator.frequency.value = 800;
                gainNode.gain.value = 0.1;
                break;
            case 'complete':
                oscillator.frequency.value = 600;
                gainNode.gain.value = 0.1;
                break;
            case 'cancel':
                oscillator.frequency.value = 400;
                gainNode.gain.value = 0.1;
                break;
            case 'alert':
                oscillator.frequency.value = 1000;
                gainNode.gain.value = 0.2;
                break;
            case 'warning':
                oscillator.frequency.value = 500;
                gainNode.gain.value = 0.1;
                break;
            case 'start':
                oscillator.frequency.value = 700;
                gainNode.gain.value = 0.1;
                break;
            case 'item-complete':
                oscillator.frequency.value = 650;
                gainNode.gain.value = 0.05;
                break;
        }
        
        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + 0.1);
    }

    toggleAudioAlerts() {
        this.audioAlerts = !this.audioAlerts;
        this.showNotification(
            this.audioAlerts ? 'تم تفعيل التنبيهات الصوتية' : 'تم إيقاف التنبيهات الصوتية',
            'info'
        );
    }

    // Utility Methods
    refreshOrders() {
        this.loadInitialData();
        this.showNotification('تم تحديث الطلبات', 'success');
    }

    formatTime(timeString) {
        const date = new Date(timeString);
        return date.toLocaleTimeString('ar-SA', {
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    formatDuration(minutes) {
        if (minutes < 60) {
            return `${minutes} دقيقة`;
        } else {
            const hours = Math.floor(minutes / 60);
            const mins = minutes % 60;
            return `${hours} ساعة ${mins} دقيقة`;
        }
    }

    showLoading() {
        document.getElementById('loadingOverlay').style.display = 'flex';
    }

    hideLoading() {
        document.getElementById('loadingOverlay').style.display = 'none';
    }

    // WebSocket methods
    connectWebSocket() {
        try {
            this.wsConnection = new WebSocket(this.wsUrl);
            
            this.wsConnection.onopen = () => {
                console.log('Kitchen display WebSocket connected');
                this.showNotification('تم الاتصال بنظام المطبخ', 'success');
            };
            
            this.wsConnection.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleWebSocketMessage(data);
            };
            
            this.wsConnection.onerror = (error) => {
                console.error('Kitchen display WebSocket error:', error);
            };
            
            this.wsConnection.onclose = () => {
                console.log('Kitchen display WebSocket disconnected');
                this.showNotification('انقطع الاتصال بنظام المطبخ', 'warning');
                setTimeout(() => this.connectWebSocket(), 5000);
            };
        } catch (error) {
            console.error('Failed to connect kitchen display WebSocket:', error);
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
            case 'station_update':
                this.handleStationUpdate(data.station);
                break;
            case 'kitchen_alert':
                this.handleKitchenAlert(data.alert);
                break;
        }
    }

    handleNewOrder(order) {
        this.orders.unshift(order);
        this.metrics.activeOrders++;
        this.processData();
        this.renderDashboard();
        this.playSound('new-order');
        this.showNotification(`طلب جديد: ${order.orderNumber}`, 'urgent');
        
        // Add animation
        setTimeout(() => {
            const orderCard = document.querySelector(`.order-card:has(.order-number:contains("${order.orderNumber}"))`);
            if (orderCard) {
                orderCard.classList.add('shake');
                setTimeout(() => orderCard.classList.remove('shake'), 500);
            }
        }, 100);
    }

    handleOrderUpdate(order) {
        const index = this.orders.findIndex(o => o.id === order.id);
        if (index !== -1) {
            this.orders[index] = { ...this.orders[index], ...order };
            this.renderOrders();
            this.showNotification(`تم تحديث ${order.orderNumber}`, 'info');
        }
    }

    handleStationUpdate(station) {
        const index = this.stations.findIndex(s => s.id === station.id);
        if (index !== -1) {
            this.stations[index] = { ...this.stations[index], ...station };
            this.renderStations();
        }
    }

    handleKitchenAlert(alert) {
        this.showNotification(alert.message, alert.type || 'info');
        this.playSound(alert.type === 'urgent' ? 'alert' : 'warning');
    }

    // Real-time updates
    startRealTimeUpdates() {
        // Update metrics every 30 seconds
        setInterval(() => {
            this.updateMetrics();
        }, 30000);
        
        // Update timers every minute
        setInterval(() => {
            this.updateAllTimers();
        }, 60000);
        
        // Check for overdue orders every 5 minutes
        setInterval(() => {
            this.checkOverdueOrders();
        }, 300000);
    }

    updateAllTimers() {
        this.orders.forEach(order => {
            if (order.status === 'preparing' && order.remainingTime > 0) {
                order.remainingTime--;
                
                const timerElement = document.getElementById(`timer-${order.id}`);
                const progressElement = document.getElementById(`progress-${order.id}`);
                
                if (timerElement) {
                    timerElement.textContent = `${order.remainingTime} د`;
                }
                
                if (progressElement) {
                    progressElement.style.width = `${this.getTimerProgress(order)}%`;
                }
                
                if (order.remainingTime <= 0) {
                    order.status = 'ready';
                    this.renderOrders();
                    this.playSound('alert');
                    this.showNotification(`${order.orderNumber} تجاوز الوقت المحدد!`, 'urgent');
                } else if (order.remainingTime <= 5) {
                    this.playSound('warning');
                }
            }
        });
    }

    checkOverdueOrders() {
        const overdueOrders = this.orders.filter(order => 
            order.status === 'preparing' && order.remainingTime <= 0
        );
        
        if (overdueOrders.length > 0) {
            this.showNotification(`${overdueOrders.length} طلبات متأخرة`, 'urgent');
        }
    }

    // Event Listeners
    setupEventListeners() {
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'r') {
                e.preventDefault();
                this.refreshOrders();
            }
            if (e.ctrlKey && e.key === 'n') {
                e.preventDefault();
                this.showNotifications();
            }
            if (e.ctrlKey && e.key === 's') {
                e.preventDefault();
                this.toggleAudioAlerts();
            }
            if (e.key === 'Escape') {
                this.hideNotifications();
            }
        });
        
        // Handle window resize
        window.addEventListener('resize', () => {
            // Adjust layout for different screen sizes
            this.adjustLayout();
        });
        
        // Handle visibility change
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                // Pause timers when tab is not visible
                this.pauseTimers();
            } else {
                // Resume timers when tab becomes visible
                this.resumeTimers();
            }
        });
    }

    pauseTimers() {
        Object.values(this.timers).forEach(timer => {
            clearInterval(timer);
        });
    }

    resumeTimers() {
        this.startOrderTimers();
    }

    adjustLayout() {
        // Adjust grid layout based on screen size
        const container = document.getElementById('ordersGrid');
        const width = window.innerWidth;
        
        if (width < 768) {
            container.style.gridTemplateColumns = '1fr';
        } else if (width < 1024) {
            container.style.gridTemplateColumns = 'repeat(2, 1fr)';
        } else if (width < 1440) {
            container.style.gridTemplateColumns = 'repeat(3, 1fr)';
        } else {
            container.style.gridTemplateColumns = 'repeat(4, 1fr)';
        }
    }
}

// Initialize kitchen display system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.kitchenSystem = new KitchenDisplaySystem();
});

// Make kitchenSystem globally accessible
window.kitchenSystem = kitchenSystem;
