// Integration Manager for Milano Restaurant - Balanced Service Integration

class IntegrationManager {
    constructor() {
        this.services = {
            menu: null,
            cart: null,
            orders: null,
            admin: null,
            mobile: null,
            payments: null,
            notifications: null,
            analytics: null
        };
        this.eventListeners = new Map();
        this.dataSync = new Map();
        this.init();
    }

    init() {
        console.log('Initializing Integration Manager...');
        this.setupServiceConnections();
        this.setupEventSystem();
        this.setupDataSynchronization();
        this.startHealthMonitoring();
    }

    setupServiceConnections() {
        // Connect to Menu Service
        this.services.menu = {
            instance: window.menuManager || null,
            status: 'disconnected',
            lastSync: null,
            endpoints: {
                loadItems: 'loadMenuItems',
                saveItems: 'saveMenuItems',
                filterItems: 'filterMenuItems'
            }
        };

        // Connect to Cart Service
        this.services.cart = {
            instance: window.cart || null,
            status: 'disconnected',
            lastSync: null,
            endpoints: {
                addItem: 'addToCart',
                removeItem: 'removeFromCart',
                updateQuantity: 'updateQuantity',
                getItems: 'getCartItems'
            }
        };

        // Connect to Orders Service
        this.services.orders = {
            instance: window.orderManager || null,
            status: 'disconnected',
            lastSync: null,
            endpoints: {
                createOrder: 'createOrder',
                updateOrder: 'updateOrderStatus',
                getOrderHistory: 'getOrderHistory'
            }
        };

        // Connect to Admin Service
        this.services.admin = {
            instance: window.adminPanel || null,
            status: 'disconnected',
            lastSync: null,
            endpoints: {
                login: 'checkAuth',
                manageItems: 'manageMenuItems',
                viewOrders: 'viewOrders'
            }
        };

        // Connect to Mobile Service
        this.services.mobile = {
            instance: window.mobileApp || null,
            status: 'disconnected',
            lastSync: null,
            endpoints: {
                renderMenu: 'renderMenuItems',
                updateCart: 'updateCartBadge',
                showNotifications: 'showToast'
            }
        };

        // Initialize connections
        this.initializeConnections();
    }

    initializeConnections() {
        Object.keys(this.services).forEach(serviceName => {
            const service = this.services[serviceName];
            if (service.instance) {
                service.status = 'connected';
                this.logServiceStatus(serviceName, 'connected');
            } else {
                // Try to find service instance in global scope
                const globalInstance = this.findGlobalService(serviceName);
                if (globalInstance) {
                    service.instance = globalInstance;
                    service.status = 'connected';
                    this.logServiceStatus(serviceName, 'connected');
                } else {
                    this.logServiceStatus(serviceName, 'not found');
                }
            }
        });
    }

    findGlobalService(serviceName) {
        const possibleNames = [
            serviceName,
            serviceName + 'Manager',
            serviceName + 'App',
            serviceName.charAt(0).toUpperCase() + serviceName.slice(1)
        ];

        for (const name of possibleNames) {
            if (window[name]) {
                return window[name];
            }
        }

        return null;
    }

    setupEventSystem() {
        // Central event bus for service communication
        this.eventBus = {
            emit: (event, data) => {
                this.emitEvent(event, data);
            },
            on: (event, callback) => {
                this.addEventListener(event, callback);
            },
            off: (event, callback) => {
                this.removeEventListener(event, callback);
            }
        };

        // Make event bus globally available
        window.eventBus = this.eventBus;

        // Setup service-specific event handlers
        this.setupServiceEvents();
    }

    setupServiceEvents() {
        // Menu service events
        this.addEventListener('menu:itemsLoaded', (data) => {
            this.syncMenuData(data);
            this.notifyService('mobile', 'menuItemsUpdated', data);
        });

        // Cart service events
        this.addEventListener('cart:itemAdded', (data) => {
            this.syncCartData();
            this.notifyService('mobile', 'cartUpdated', data);
            this.notifyService('admin', 'cartActivity', data);
        });

        // Order service events
        this.addEventListener('order:created', (data) => {
            this.syncOrderData(data);
            this.notifyService('admin', 'newOrder', data);
            this.notifyService('mobile', 'orderConfirmed', data);
        });

        // Admin service events
        this.addEventListener('admin:itemUpdated', (data) => {
            this.syncMenuData(data);
            this.notifyService('menu', 'refreshItems', data);
            this.notifyService('mobile', 'menuItemsUpdated', data);
        });
    }

    setupDataSynchronization() {
        // Setup periodic sync for critical data
        this.syncIntervals = {
            menu: setInterval(() => this.syncMenuData(), 30000), // 30 seconds
            cart: setInterval(() => this.syncCartData(), 10000), // 10 seconds
            orders: setInterval(() => this.syncOrderData(), 15000) // 15 seconds
        };

        // Setup localStorage monitoring
        this.setupLocalStorageSync();
    }

    setupLocalStorageSync() {
        // Monitor localStorage changes across tabs
        window.addEventListener('storage', (e) => {
            if (e.key === 'milanoMenuItems') {
                this.handleMenuDataChange(e.newValue);
            } else if (e.key === 'milanoCart') {
                this.handleCartDataChange(e.newValue);
            }
        });
    }

    handleMenuDataChange(newData) {
        try {
            const parsedData = JSON.parse(newData);
            this.emitEvent('menu:dataChanged', parsedData);
            this.notifyService('menu', 'refreshItems', parsedData);
            this.notifyService('mobile', 'menuItemsUpdated', parsedData);
        } catch (error) {
            console.error('Error handling menu data change:', error);
        }
    }

    handleCartDataChange(newData) {
        try {
            const parsedData = JSON.parse(newData || '[]');
            this.emitEvent('cart:dataChanged', parsedData);
            this.notifyService('mobile', 'cartUpdated', parsedData);
            this.notifyService('menu', 'cartUpdated', parsedData);
        } catch (error) {
            console.error('Error handling cart data change:', error);
        }
    }

    syncMenuData(data) {
        if (!data) {
            const savedData = localStorage.getItem('milanoMenuItems');
            data = savedData ? JSON.parse(savedData) : [];
        }

        this.dataSync.set('menu', {
            data: data,
            timestamp: Date.now(),
            status: 'synced'
        });

        // Update connected services
        this.notifyService('menu', 'dataSynced', data);
        this.notifyService('mobile', 'menuItemsUpdated', data);
    }

    syncCartData() {
        const savedData = localStorage.getItem('milanoCart');
        const data = savedData ? JSON.parse(savedData) : [];

        this.dataSync.set('cart', {
            data: data,
            timestamp: Date.now(),
            status: 'synced'
        });

        // Update connected services
        this.notifyService('cart', 'dataSynced', data);
        this.notifyService('mobile', 'cartUpdated', data);
    }

    syncOrderData(data) {
        if (!data) {
            const savedData = localStorage.getItem('milanoOrders');
            data = savedData ? JSON.parse(savedData) : [];
        }

        this.dataSync.set('orders', {
            data: data,
            timestamp: Date.now(),
            status: 'synced'
        });

        // Update connected services
        this.notifyService('orders', 'dataSynced', data);
        this.notifyService('admin', 'ordersUpdated', data);
    }

    notifyService(serviceName, method, data) {
        const service = this.services[serviceName];
        if (service && service.instance && service.instance[method]) {
            try {
                service.instance[method](data);
                service.lastSync = Date.now();
            } catch (error) {
                console.error(`Error notifying ${serviceName} service:`, error);
            }
        }
    }

    emitEvent(event, data) {
        const listeners = this.eventListeners.get(event) || [];
        listeners.forEach(callback => {
            try {
                callback(data);
            } catch (error) {
                console.error(`Error in event listener for ${event}:`, error);
            }
        });

        // Log important events
        if (this.isImportantEvent(event)) {
            console.log(`🔔 Event: ${event}`, data);
        }
    }

    addEventListener(event, callback) {
        if (!this.eventListeners.has(event)) {
            this.eventListeners.set(event, []);
        }
        this.eventListeners.get(event).push(callback);
    }

    removeEventListener(event, callback) {
        const listeners = this.eventListeners.get(event);
        if (listeners) {
            const index = listeners.indexOf(callback);
            if (index > -1) {
                listeners.splice(index, 1);
            }
        }
    }

    isImportantEvent(event) {
        const importantEvents = [
            'menu:itemsLoaded',
            'cart:itemAdded',
            'order:created',
            'admin:itemUpdated',
            'user:login',
            'user:logout'
        ];
        return importantEvents.includes(event);
    }

    startHealthMonitoring() {
        // Monitor service health every 30 seconds
        setInterval(() => {
            this.checkServiceHealth();
        }, 30000);

        // Initial health check
        this.checkServiceHealth();
    }

    checkServiceHealth() {
        Object.keys(this.services).forEach(serviceName => {
            const service = this.services[serviceName];
            const isHealthy = this.checkServiceHealthStatus(service);
            
            if (service.status !== (isHealthy ? 'connected' : 'disconnected')) {
                service.status = isHealthy ? 'connected' : 'disconnected';
                this.logServiceStatus(serviceName, service.status);
                
                if (!isHealthy) {
                    this.attemptServiceRecovery(serviceName);
                }
            }
        });
    }

    checkServiceHealthStatus(service) {
        if (!service.instance) return false;
        
        // Check if service has required methods
        const requiredMethods = Object.values(service.endpoints);
        return requiredMethods.some(method => service.instance[method]);
    }

    attemptServiceRecovery(serviceName) {
        console.log(`🔄 Attempting to recover ${serviceName} service...`);
        
        // Try to find service instance again
        const globalInstance = this.findGlobalService(serviceName);
        if (globalInstance) {
            this.services[serviceName].instance = globalInstance;
            this.services[serviceName].status = 'connected';
            this.logServiceStatus(serviceName, 'recovered');
            
            // Emit recovery event
            this.emitEvent('service:recovered', { service: serviceName });
        }
    }

    logServiceStatus(serviceName, status) {
        const statusIcons = {
            'connected': '🟢',
            'disconnected': '🔴',
            'recovered': '🟡',
            'not found': '⚪'
        };
        
        console.log(`${statusIcons[status] || '⚪'} ${serviceName}: ${status}`);
    }

    // Public API methods
    getServiceStatus(serviceName) {
        return this.services[serviceName]?.status || 'not found';
    }

    getAllServiceStatus() {
        const status = {};
        Object.keys(this.services).forEach(serviceName => {
            status[serviceName] = this.getServiceStatus(serviceName);
        });
        return status;
    }

    forceSync(serviceName) {
        switch (serviceName) {
            case 'menu':
                this.syncMenuData();
                break;
            case 'cart':
                this.syncCartData();
                break;
            case 'orders':
                this.syncOrderData();
                break;
            default:
                console.warn(`Unknown service: ${serviceName}`);
        }
    }

    broadcastMessage(message, data) {
        this.emitEvent(message, data);
    }

    // Cleanup method
    destroy() {
        // Clear intervals
        Object.values(this.syncIntervals).forEach(interval => {
            clearInterval(interval);
        });

        // Clear event listeners
        this.eventListeners.clear();

        console.log('🧹 Integration Manager cleaned up');
    }
}

// Initialize and make globally available
let integrationManager;

document.addEventListener('DOMContentLoaded', () => {
    integrationManager = new IntegrationManager();
    window.integrationManager = integrationManager;
    
    console.log('🚀 Integration Manager initialized successfully');
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = IntegrationManager;
}
