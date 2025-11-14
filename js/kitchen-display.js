// Real-time Kitchen Display System
class KitchenDisplaySystem {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.wsUrl = options.wsUrl || 'ws://localhost:3005/kitchen';
        this.orders = {
            new: [],
            preparing: [],
            ready: []
        };
        this.stats = {
            totalOrdersToday: 0,
            avgPrepTime: 0,
            urgentOrders: 0,
            kitchenEfficiency: 0
        };
        this.soundEnabled = true;
        this.isOnline = true;
        this.websocket = null;
        this.audioContext = null;
        this.timers = new Map();
        this.init();
    }

    init() {
        this.initializeAudio();
        this.connectWebSocket();
        this.loadOrders();
        this.startClock();
        this.setupKeyboardShortcuts();
        this.startPeriodicUpdates();
        this.initializeFullscreen();
        this.trackKitchenSession();
    }

    initializeAudio() {
        // Initialize audio context for notification sounds
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        
        // Create notification sounds
        this.sounds = {
            newOrder: this.createBeepSound(800, 0.3),
            orderReady: this.createBeepSound(600, 0.5),
            orderUrgent: this.createBeepSound(1000, 0.7),
            orderComplete: this.createBeepSound(400, 0.4)
        };
    }

    createBeepSound(frequency, duration) {
        return () => {
            if (!this.soundEnabled || !this.audioContext) return;
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.value = frequency;
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + duration);
        };
    }

    connectWebSocket() {
        try {
            this.websocket = new WebSocket(this.wsUrl);
            
            this.websocket.onopen = () => {
                console.log('Connected to kitchen display WebSocket');
                this.updateConnectionStatus(true);
            };
            
            this.websocket.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleWebSocketMessage(data);
            };
            
            this.websocket.onclose = () => {
                console.log('Disconnected from WebSocket');
                this.updateConnectionStatus(false);
                // Attempt to reconnect after 5 seconds
                setTimeout(() => this.connectWebSocket(), 5000);
            };
            
            this.websocket.onerror = (error) => {
                console.error('WebSocket error:', error);
                this.updateConnectionStatus(false);
            };
        } catch (error) {
            console.error('Failed to connect to WebSocket:', error);
            this.updateConnectionStatus(false);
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
            case 'order_cancelled':
                this.handleOrderCancelled(data.orderId);
                break;
            case 'priority_update':
                this.handlePriorityUpdate(data.orderId, data.priority);
                break;
            case 'kitchen_stats':
                this.updateStats(data.stats);
                break;
        }
    }

    async loadOrders() {
        try {
            const response = await fetch(`${this.apiUrl}/kitchen/orders`);
            const result = await response.json();
            
            if (result.success) {
                this.orders = result.data;
                this.renderAllOrders();
                this.updateOrderCounts();
            } else {
                this.generateMockOrders();
                this.renderAllOrders();
                this.updateOrderCounts();
            }
        } catch (error) {
            console.error('Failed to load orders:', error);
            this.generateMockOrders();
            this.renderAllOrders();
            this.updateOrderCounts();
        }
    }

    generateMockOrders() {
        const now = Date.now();
        
        this.orders = {
            new: [
                {
                    id: 'ORD-001',
                    orderNumber: 1,
                    tableNumber: 5,
                    type: 'dine-in',
                    status: 'new',
                    priority: 'normal',
                    items: [
                        { name: 'بيتزا مارغريتا', quantity: 2, notes: 'بدون جبن إضافي' },
                        { name: 'باستا كربونارا', quantity: 1, notes: 'حارة' }
                    ],
                    customerNotes: 'العميل يريد سرعة في التقديم',
                    orderTime: now - 5 * 60 * 1000,
                    estimatedTime: 25,
                    actualPrepTime: null
                },
                {
                    id: 'ORD-002',
                    orderNumber: 2,
                    tableNumber: 12,
                    type: 'dine-in',
                    status: 'new',
                    priority: 'urgent',
                    items: [
                        { name: 'لازانيا', quantity: 1, notes: '' },
                        { name: 'سلطة قيصر', quantity: 2, notes: 'بدون كروتون' }
                    ],
                    customerNotes: 'طلب مستعجل - عميل مهم',
                    orderTime: now - 2 * 60 * 1000,
                    estimatedTime: 20,
                    actualPrepTime: null
                }
            ],
            preparing: [
                {
                    id: 'ORD-003',
                    orderNumber: 3,
                    tableNumber: 8,
                    type: 'takeaway',
                    status: 'preparing',
                    priority: 'normal',
                    items: [
                        { name: 'بيتزا ببرجر', quantity: 1, notes: 'بدون بصل' },
                        { name: 'كابتشينو', quantity: 2, notes: 'حار جداً' }
                    ],
                    customerNotes: '',
                    orderTime: now - 15 * 60 * 1000,
                    startTime: now - 10 * 60 * 1000,
                    estimatedTime: 20,
                    actualPrepTime: null
                }
            ],
            ready: [
                {
                    id: 'ORD-004',
                    orderNumber: 4,
                    tableNumber: 3,
                    type: 'dine-in',
                    status: 'ready',
                    priority: 'normal',
                    items: [
                        { name: 'تيروميسو', quantity: 3, notes: '' }
                    ],
                    customerNotes: '',
                    orderTime: now - 30 * 60 * 1000,
                    startTime: now - 25 * 60 * 1000,
                    completedTime: now - 5 * 60 * 1000,
                    estimatedTime: 25,
                    actualPrepTime: 25
                }
            ]
        };
    }

    renderAllOrders() {
        this.renderOrders('new', 'newOrdersContainer');
        this.renderOrders('preparing', 'preparingOrdersContainer');
        this.renderOrders('ready', 'readyOrdersContainer');
    }

    renderOrders(status, containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const orders = this.orders[status];
        
        if (orders.length === 0) {
            container.innerHTML = `
                <div class="text-center py-8 text-gray-500">
                    <i class="fas fa-inbox text-4xl mb-2"></i>
                    <p>لا توجد طلبات</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = orders.map(order => this.createOrderCard(order)).join('');
        
        // Start timers for new and preparing orders
        orders.forEach(order => {
            if (status === 'new' || status === 'preparing') {
                this.startOrderTimer(order);
            }
        });
    }

    createOrderCard(order) {
        const elapsed = this.getElapsedTime(order);
        const timerClass = this.getTimerClass(order, elapsed);
        const typeClass = this.getTypeClass(order.type);
        
        return `
            <div class="order-card ${order.priority === 'urgent' ? 'priority' : ''} ${typeClass}" 
                 onclick="kitchenDisplay.showOrderDetails('${order.id}')"
                 data-order-id="${order.id}">
                ${order.priority === 'urgent' ? '<div class="priority-badge">مستعجل</div>' : ''}
                
                <div class="order-header">
                    <div class="order-number">#${order.orderNumber}</div>
                    <div class="order-time">${this.formatTime(order.orderTime)}</div>
                </div>
                
                <div class="order-meta">
                    <div class="table-info">
                        <i class="fas fa-table text-gray-400"></i>
                        <span>الطاولة ${order.tableNumber}</span>
                    </div>
                    <div class="order-type ${typeClass}">
                        ${this.getTypeLabel(order.type)}
                    </div>
                </div>
                
                <div class="order-items">
                    ${order.items.map(item => `
                        <div class="order-item">
                            <div class="item-name">${item.name}</div>
                            <div class="item-quantity">×${item.quantity}</div>
                        </div>
                        ${item.notes ? `<div class="item-notes">• ${item.notes}</div>` : ''}
                    `).join('')}
                </div>
                
                ${order.customerNotes ? `
                    <div class="order-notes">
                        <i class="fas fa-comment ml-1"></i>
                        ${order.customerNotes}
                    </div>
                ` : ''}
                
                <div class="order-timer ${timerClass}">
                    <i class="fas fa-clock ml-2"></i>
                    <span id="timer-${order.id}">${this.formatElapsedTime(elapsed)}</span>
                </div>
                
                <div class="order-actions">
                    ${order.status === 'new' ? `
                        <button class="action-btn btn-start" onclick="event.stopPropagation(); kitchenDisplay.startOrder('${order.id}')">
                            <i class="fas fa-play ml-1"></i>
                            بدء التحضير
                        </button>
                        <button class="action-btn btn-urgent" onclick="event.stopPropagation(); kitchenDisplay.markUrgent('${order.id}')">
                            <i class="fas fa-exclamation ml-1"></i>
                            مستعجل
                        </button>
                    ` : ''}
                    
                    ${order.status === 'preparing' ? `
                        <button class="action-btn btn-complete" onclick="event.stopPropagation(); kitchenDisplay.completeOrder('${order.id}')">
                            <i class="fas fa-check ml-1"></i>
                            إتمام
                        </button>
                        <button class="action-btn btn-urgent" onclick="event.stopPropagation(); kitchenDisplay.markUrgent('${order.id}')">
                            <i class="fas fa-exclamation ml-1"></i>
                            مستعجل
                        </button>
                    ` : ''}
                    
                    ${order.status === 'ready' ? `
                        <button class="action-btn btn-start" onclick="event.stopPropagation(); kitchenDisplay.deliverOrder('${order.id}')">
                            <i class="fas fa-truck ml-1"></i>
                            تسليم
                        </button>
                    ` : ''}
                </div>
            </div>
        `;
    }

    getElapsedTime(order) {
        const now = Date.now();
        let startTime;
        
        if (order.status === 'new') {
            startTime = order.orderTime;
        } else if (order.status === 'preparing') {
            startTime = order.startTime || order.orderTime;
        } else {
            startTime = order.completedTime || order.orderTime;
        }
        
        return Math.floor((now - startTime) / 1000);
    }

    getTimerClass(order, elapsed) {
        const minutes = Math.floor(elapsed / 60);
        
        if (order.priority === 'urgent') {
            return 'timer-urgent';
        }
        
        if (order.status === 'new' && minutes > 10) {
            return 'timer-urgent';
        }
        
        if (order.status === 'preparing') {
            const estimatedMinutes = order.estimatedTime || 20;
            if (minutes > estimatedMinutes) {
                return 'timer-urgent';
            } else if (minutes > estimatedMinutes - 5) {
                return 'timer-warning';
            }
        }
        
        return 'timer-normal';
    }

    getTypeClass(type) {
        const classes = {
            'dine-in': 'dine-in',
            'takeaway': 'takeaway',
            'delivery': 'delivery'
        };
        return classes[type] || 'dine-in';
    }

    getTypeLabel(type) {
        const labels = {
            'dine-in': 'في المطعم',
            'takeaway': 'توصيل',
            'delivery': 'توصيل منزل'
        };
        return labels[type] || 'في المطعم';
    }

    formatTime(timestamp) {
        const date = new Date(timestamp);
        return date.toLocaleTimeString('ar-SA', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
    }

    formatElapsedTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        
        if (minutes > 0) {
            return `${minutes}:${secs.toString().padStart(2, '0')}`;
        }
        return `0:${secs.toString().padStart(2, '0')}`;
    }

    startOrderTimer(order) {
        if (this.timers.has(order.id)) {
            clearInterval(this.timers.get(order.id));
        }
        
        const timer = setInterval(() => {
            const elapsed = this.getElapsedTime(order);
            const timerElement = document.getElementById(`timer-${order.id}`);
            
            if (timerElement) {
                timerElement.textContent = this.formatElapsedTime(elapsed);
                
                // Update timer class based on urgency
                const orderCard = timerElement.closest('.order-card');
                const timerContainer = timerElement.closest('.order-timer');
                const newTimerClass = this.getTimerClass(order, elapsed);
                
                timerContainer.className = `order-timer ${newTimerClass}`;
                
                // Play urgent sound if needed
                if (newTimerClass === 'timer-urgent' && elapsed % 60 === 0) {
                    this.sounds.orderUrgent();
                }
            }
        }, 1000);
        
        this.timers.set(order.id, timer);
    }

    stopOrderTimer(orderId) {
        if (this.timers.has(orderId)) {
            clearInterval(this.timers.get(orderId));
            this.timers.delete(orderId);
        }
    }

    async startOrder(orderId) {
        try {
            const response = await fetch(`${this.apiUrl}/kitchen/orders/${orderId}/start`, {
                method: 'POST'
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.moveOrder(orderId, 'new', 'preparing');
                this.sounds.orderReady();
                this.showNotification('تم بدء تحضير الطلب', 'success');
            } else {
                this.showNotification('فشل بدء تحضير الطلب', 'error');
            }
        } catch (error) {
            console.error('Start order error:', error);
            this.showNotification('حدث خطأ أثناء بدء تحضير الطلب', 'error');
        }
    }

    async completeOrder(orderId) {
        try {
            const response = await fetch(`${this.apiUrl}/kitchen/orders/${orderId}/complete`, {
                method: 'POST'
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.moveOrder(orderId, 'preparing', 'ready');
                this.sounds.orderComplete();
                this.showNotification('تم إتمام الطلب', 'success');
            } else {
                this.showNotification('فشل إتمام الطلب', 'error');
            }
        } catch (error) {
            console.error('Complete order error:', error);
            this.showNotification('حدث خطأ أثناء إتمام الطلب', 'error');
        }
    }

    async deliverOrder(orderId) {
        try {
            const response = await fetch(`${this.apiUrl}/kitchen/orders/${orderId}/deliver`, {
                method: 'POST'
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.removeOrder(orderId, 'ready');
                this.sounds.orderComplete();
                this.showNotification('تم تسليم الطلب', 'success');
            } else {
                this.showNotification('فشل تسليم الطلب', 'error');
            }
        } catch (error) {
            console.error('Deliver order error:', error);
            this.showNotification('حدث خطأ أثناء تسليم الطلب', 'error');
        }
    }

    async markUrgent(orderId) {
        try {
            const response = await fetch(`${this.apiUrl}/kitchen/orders/${orderId}/urgent`, {
                method: 'POST'
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.updateOrderPriority(orderId, 'urgent');
                this.sounds.orderUrgent();
                this.showNotification('تم تعيين الطلب كمستعجل', 'warning');
            } else {
                this.showNotification('فشل تعيين الطلب كمستعجل', 'error');
            }
        } catch (error) {
            console.error('Mark urgent error:', error);
            this.showNotification('حدث خطأ أثناء تعيين الطلب كمستعجل', 'error');
        }
    }

    moveOrder(orderId, fromStatus, toStatus) {
        const orderIndex = this.orders[fromStatus].findIndex(o => o.id === orderId);
        if (orderIndex === -1) return;
        
        const order = this.orders[fromStatus].splice(orderIndex, 1)[0];
        order.status = toStatus;
        
        if (toStatus === 'preparing') {
            order.startTime = Date.now();
        } else if (toStatus === 'ready') {
            order.completedTime = Date.now();
            order.actualPrepTime = Math.floor((order.completedTime - order.startTime) / 60000);
        }
        
        this.orders[toStatus].unshift(order);
        
        this.stopOrderTimer(orderId);
        this.renderOrders(fromStatus, `${fromStatus}OrdersContainer`);
        this.renderOrders(toStatus, `${toStatus}OrdersContainer`);
        this.updateOrderCounts();
        this.updateStats();
    }

    removeOrder(orderId, status) {
        const orderIndex = this.orders[status].findIndex(o => o.id === orderId);
        if (orderIndex === -1) return;
        
        this.orders[status].splice(orderIndex, 1);
        this.stopOrderTimer(orderId);
        this.renderOrders(status, `${status}OrdersContainer`);
        this.updateOrderCounts();
        this.updateStats();
    }

    updateOrderPriority(orderId, priority) {
        ['new', 'preparing', 'ready'].forEach(status => {
            const order = this.orders[status].find(o => o.id === orderId);
            if (order) {
                order.priority = priority;
                this.renderOrders(status, `${status}OrdersContainer`);
            }
        });
    }

    handleNewOrder(order) {
        this.orders.new.unshift(order);
        this.renderOrders('new', 'newOrdersContainer');
        this.updateOrderCounts();
        this.sounds.newOrder();
        this.showNotification(`طلب جديد #${order.orderNumber}`, 'info');
    }

    handleOrderUpdate(order) {
        ['new', 'preparing', 'ready'].forEach(status => {
            const orderIndex = this.orders[status].findIndex(o => o.id === order.id);
            if (orderIndex !== -1) {
                this.orders[status][orderIndex] = order;
                this.renderOrders(status, `${status}OrdersContainer`);
                return;
            }
        });
    }

    handleOrderCancelled(orderId) {
        ['new', 'preparing', 'ready'].forEach(status => {
            const orderIndex = this.orders[status].findIndex(o => o.id === orderId);
            if (orderIndex !== -1) {
                this.orders[status].splice(orderIndex, 1);
                this.stopOrderTimer(orderId);
                this.renderOrders(status, `${status}OrdersContainer`);
                this.updateOrderCounts();
                this.showNotification(`تم إلغاء الطلب #${orderId}`, 'warning');
                return;
            }
        });
    }

    handlePriorityUpdate(orderId, priority) {
        this.updateOrderPriority(orderId, priority);
    }

    updateOrderCounts() {
        document.getElementById('newOrdersCount').textContent = this.orders.new.length;
        document.getElementById('preparingOrdersCount').textContent = this.orders.preparing.length;
        document.getElementById('readyOrdersCount').textContent = this.orders.ready.length;
    }

    updateStats(stats = null) {
        if (stats) {
            this.stats = stats;
        } else {
            this.calculateStats();
        }
        
        document.getElementById('totalOrdersToday').textContent = this.stats.totalOrdersToday;
        document.getElementById('avgPrepTime').textContent = `${this.stats.avgPrepTime} دقيقة`;
        document.getElementById('urgentOrders').textContent = this.stats.urgentOrders;
        document.getElementById('kitchenEfficiency').textContent = `${this.stats.kitchenEfficiency}%`;
    }

    calculateStats() {
        const allOrders = [...this.orders.new, ...this.orders.preparing, ...this.orders.ready];
        
        this.stats.totalOrdersToday = allOrders.length;
        
        const completedOrders = allOrders.filter(o => o.actualPrepTime);
        this.stats.avgPrepTime = completedOrders.length > 0 
            ? Math.round(completedOrders.reduce((sum, o) => sum + o.actualPrepTime, 0) / completedOrders.length)
            : 0;
        
        this.stats.urgentOrders = allOrders.filter(o => o.priority === 'urgent').length;
        
        const onTimeOrders = completedOrders.filter(o => o.actualPrepTime <= o.estimatedTime);
        this.stats.kitchenEfficiency = completedOrders.length > 0
            ? Math.round((onTimeOrders.length / completedOrders.length) * 100)
            : 0;
    }

    showOrderDetails(orderId) {
        const order = [...this.orders.new, ...this.orders.preparing, ...this.orders.ready]
            .find(o => o.id === orderId);
        
        if (!order) return;
        
        // Show order details modal (could be implemented)
        console.log('Order details:', order);
    }

    showNotification(message, type = 'info') {
        const container = document.getElementById('notificationContainer');
        
        const notification = document.createElement('div');
        notification.className = 'notification-toast';
        notification.innerHTML = `
            <div class="flex items-center">
                <i class="fas ${
                    type === 'success' ? 'fa-check-circle text-green-500' :
                    type === 'error' ? 'fa-exclamation-circle text-red-500' :
                    type === 'warning' ? 'fa-exclamation-triangle text-yellow-500' :
                    'fa-info-circle text-blue-500'
                } ml-2"></i>
                <span>${message}</span>
            </div>
        `;
        
        container.appendChild(notification);
        
        setTimeout(() => {
            if (container.contains(notification)) {
                container.removeChild(notification);
            }
        }, 3000);
    }

    updateConnectionStatus(isOnline) {
        this.isOnline = isOnline;
        const statusDot = document.getElementById('statusDot');
        const statusText = document.getElementById('statusText');
        
        if (isOnline) {
            statusDot.className = 'status-dot status-online';
            statusText.textContent = 'متصل';
        } else {
            statusDot.className = 'status-dot status-offline';
            statusText.textContent = 'غير متصل';
        }
    }

    toggleSound() {
        this.soundEnabled = !this.soundEnabled;
        
        const soundIcon = document.getElementById('soundIcon');
        const soundText = document.getElementById('soundText');
        const soundStatusIcon = document.getElementById('soundStatusIcon');
        const soundStatusText = document.getElementById('soundStatusText');
        
        if (this.soundEnabled) {
            soundIcon.className = 'fas fa-volume-up ml-1';
            soundText.textContent = 'صوت';
            soundStatusIcon.className = 'fas fa-volume-up text-green-500';
            soundStatusText.textContent = 'الصوت مفعل';
        } else {
            soundIcon.className = 'fas fa-volume-mute ml-1';
            soundText.textContent = 'صامت';
            soundStatusIcon.className = 'fas fa-volume-mute text-red-500';
            soundStatusText.textContent = 'الصوت معطل';
        }
    }

    refreshOrders() {
        this.loadOrders();
        this.showNotification('تم تحديث الطلبات', 'success');
    }

    startClock() {
        const updateTime = () => {
            const now = new Date();
            
            document.getElementById('currentTime').textContent = now.toLocaleTimeString('ar-SA', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            });
            
            document.getElementById('currentDate').textContent = now.toLocaleDateString('ar-SA', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        };
        
        updateTime();
        setInterval(updateTime, 1000);
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // F11: Toggle fullscreen
            if (e.key === 'F11') {
                e.preventDefault();
                this.toggleFullscreen();
            }
            
            // F5: Refresh orders
            if (e.key === 'F5') {
                e.preventDefault();
                this.refreshOrders();
            }
            
            // Space: Toggle sound
            if (e.key === ' ' && e.target === document.body) {
                e.preventDefault();
                this.toggleSound();
            }
            
            // Escape: Close any open modals
            if (e.key === 'Escape') {
                // Close modals if any
            }
        });
    }

    initializeFullscreen() {
        // Auto-enter fullscreen on load
        setTimeout(() => {
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen().catch(err => {
                    console.log('Fullscreen request failed:', err);
                });
            }
        }, 1000);
    }

    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
        } else {
            document.exitFullscreen();
        }
    }

    startPeriodicUpdates() {
        // Update stats every 30 seconds
        setInterval(() => {
            this.updateStats();
        }, 30000);
        
        // Refresh orders every 2 minutes
        setInterval(() => {
            if (this.isOnline) {
                this.loadOrders();
            }
        }, 120000);
    }

    trackKitchenSession() {
        const sessionData = {
            startTime: Date.now(),
            kitchenId: 'roma-kitchen-main',
            screenResolution: `${screen.width}x${screen.height}`,
            userAgent: navigator.userAgent
        };
        
        // Send session data to analytics
        fetch(`${this.apiUrl}/analytics/kitchen-session`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(sessionData)
        }).catch(error => console.error('Session tracking error:', error));
    }
}

// Initialize kitchen display system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.kitchenDisplay = new KitchenDisplaySystem();
});

// Make kitchenDisplay globally accessible
window.kitchenDisplay = kitchenDisplay;
