// Advanced Real-time Inventory Management System
class InventoryManagementSystem {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.wsUrl = options.wsUrl || 'ws://localhost:3005/inventory';
        this.inventory = [];
        this.movements = {
            inbound: [],
            outbound: []
        };
        this.suppliers = [];
        this.alerts = [];
        this.stats = {
            totalItems: 0,
            lowStockItems: 0,
            totalValue: 0,
            todayUsage: 0
        };
        this.filters = {
            category: 'all',
            search: ''
        };
        this.websocket = null;
        this.chart = null;
        this.init();
    }

    init() {
        this.loadInventoryData();
        this.connectWebSocket();
        this.initializeChart();
        this.setupEventListeners();
        this.startRealTimeUpdates();
        this.calculateStats();
    }

    async loadInventoryData() {
        try {
            const response = await fetch(`${this.apiUrl}/inventory`);
            const result = await response.json();
            
            if (result.success) {
                this.inventory = result.data.inventory;
                this.movements = result.data.movements;
                this.suppliers = result.data.suppliers;
                this.alerts = result.data.alerts;
            } else {
                this.generateMockData();
            }
            
            this.renderInventory();
            this.renderMovements();
            this.renderSuppliers();
            this.renderAlerts();
            this.updateStats();
        } catch (error) {
            console.error('Failed to load inventory data:', error);
            this.generateMockData();
            this.renderInventory();
            this.renderMovements();
            this.renderSuppliers();
            this.renderAlerts();
            this.updateStats();
        }
    }

    generateMockData() {
        this.inventory = [
            {
                id: 1,
                name: 'جبنة موتزاريلا',
                category: 'dairy',
                currentStock: 15.5,
                unit: 'kg',
                minStock: 10,
                maxStock: 50,
                unitPrice: 25,
                supplier: 'الألبان الطازجة',
                lastUpdated: new Date(),
                expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                location: 'ثلاجة 1',
                usageRate: 2.5,
                trend: 'stable'
            },
            {
                id: 2,
                name: 'دجاج طازج',
                category: 'meat',
                currentStock: 8,
                unit: 'kg',
                minStock: 15,
                maxStock: 40,
                unitPrice: 18,
                supplier: 'اللحوم الممتازة',
                lastUpdated: new Date(),
                expiryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
                location: 'فريزر 2',
                usageRate: 5.2,
                trend: 'increasing'
            },
            {
                id: 3,
                name: 'طماطم',
                category: 'vegetables',
                currentStock: 25,
                unit: 'kg',
                minStock: 20,
                maxStock: 60,
                unitPrice: 4,
                supplier: 'الخضروات العضوية',
                lastUpdated: new Date(),
                expiryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
                location: 'مخزن خضروات',
                usageRate: 8.5,
                trend: 'stable'
            },
            {
                id: 4,
                name: 'دقيق',
                category: 'dry',
                currentStock: 45,
                unit: 'kg',
                minStock: 30,
                maxStock: 100,
                unitPrice: 3,
                supplier: 'المواد الغذائية الكبرى',
                lastUpdated: new Date(),
                expiryDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
                location: 'مخزن جاف',
                usageRate: 3.2,
                trend: 'decreasing'
            },
            {
                id: 5,
                name: 'زيت زيتون',
                category: 'dry',
                currentStock: 12,
                unit: 'liter',
                minStock: 8,
                maxStock: 30,
                unitPrice: 15,
                supplier: 'المنتجات الطبيعية',
                lastUpdated: new Date(),
                expiryDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
                location: 'مخزن جاف',
                usageRate: 1.8,
                trend: 'stable'
            },
            {
                id: 6,
                name: 'حليب',
                category: 'dairy',
                currentStock: 5,
                unit: 'liter',
                minStock: 10,
                maxStock: 25,
                unitPrice: 6,
                supplier: 'الألبان الطازجة',
                lastUpdated: new Date(),
                expiryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
                location: 'ثلاجة 2',
                usageRate: 4.5,
                trend: 'increasing'
            }
        ];

        this.movements = {
            inbound: [
                {
                    id: 1,
                    itemId: 1,
                    itemName: 'جبنة موتزاريلا',
                    quantity: 20,
                    unit: 'kg',
                    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
                    supplier: 'الألبان الطازجة',
                    reference: 'PO-2024-001',
                    cost: 500
                },
                {
                    id: 2,
                    itemId: 3,
                    itemName: 'طماطم',
                    quantity: 30,
                    unit: 'kg',
                    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
                    supplier: 'الخضروات العضوية',
                    reference: 'PO-2024-002',
                    cost: 120
                }
            ],
            outbound: [
                {
                    id: 1,
                    itemId: 2,
                    itemName: 'دجاج طازج',
                    quantity: 5,
                    unit: 'kg',
                    timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
                    reason: 'استخدام في المطبخ',
                    orderRef: 'ORD-123'
                },
                {
                    id: 2,
                    itemId: 1,
                    itemName: 'جبنة موتزاريلا',
                    quantity: 3,
                    unit: 'kg',
                    timestamp: new Date(Date.now() - 30 * 60 * 1000),
                    reason: 'استخدام في المطبخ',
                    orderRef: 'ORD-124'
                }
            ]
        };

        this.suppliers = [
            {
                id: 1,
                name: 'الألبان الطازجة',
                category: 'dairy',
                contact: '0123456789',
                email: 'dairy@fresh.com',
                rating: 4.5,
                deliveryTime: '24 ساعة',
                reliability: 95
            },
            {
                id: 2,
                name: 'اللحوم الممتازة',
                category: 'meat',
                contact: '0123456790',
                email: 'meat@premium.com',
                rating: 4.8,
                deliveryTime: '12 ساعة',
                reliability: 98
            },
            {
                id: 3,
                name: 'الخضروات العضوية',
                category: 'vegetables',
                contact: '0123456791',
                email: 'veg@organic.com',
                rating: 4.2,
                deliveryTime: '6 ساعة',
                reliability: 90
            }
        ];

        this.generateAlerts();
    }

    generateAlerts() {
        this.alerts = [];
        
        this.inventory.forEach(item => {
            const stockPercentage = (item.currentStock / item.minStock) * 100;
            
            if (stockPercentage <= 25) {
                this.alerts.push({
                    id: Date.now() + Math.random(),
                    type: 'critical',
                    itemId: item.id,
                    itemName: item.name,
                    message: `مخزون ${item.name} منخفض جداً (${item.currentStock} ${item.unit})`,
                    timestamp: new Date(),
                    action: 'order'
                });
            } else if (stockPercentage <= 50) {
                this.alerts.push({
                    id: Date.now() + Math.random(),
                    type: 'warning',
                    itemId: item.id,
                    itemName: item.name,
                    message: `مخزون ${item.name} منخفض (${item.currentStock} ${item.unit})`,
                    timestamp: new Date(),
                    action: 'monitor'
                });
            }
            
            // Check expiry dates
            const daysUntilExpiry = Math.floor((item.expiryDate - new Date()) / (1000 * 60 * 60 * 24));
            if (daysUntilExpiry <= 3) {
                this.alerts.push({
                    id: Date.now() + Math.random(),
                    type: 'expiry',
                    itemId: item.id,
                    itemName: item.name,
                    message: `${item.name} ستنتهي صلاحيته خلال ${daysUntilExpiry} أيام`,
                    timestamp: new Date(),
                    action: 'use'
                });
            }
        });
    }

    connectWebSocket() {
        try {
            this.websocket = new WebSocket(this.wsUrl);
            
            this.websocket.onopen = () => {
                console.log('Connected to inventory WebSocket');
            };
            
            this.websocket.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleWebSocketMessage(data);
            };
            
            this.websocket.onclose = () => {
                console.log('Disconnected from WebSocket');
                setTimeout(() => this.connectWebSocket(), 5000);
            };
        } catch (error) {
            console.error('Failed to connect to WebSocket:', error);
        }
    }

    handleWebSocketMessage(data) {
        switch (data.type) {
            case 'stock_update':
                this.handleStockUpdate(data.item);
                break;
            case 'movement':
                this.handleMovement(data.movement);
                break;
            case 'alert':
                this.handleNewAlert(data.alert);
                break;
        }
    }

    handleStockUpdate(itemData) {
        const item = this.inventory.find(i => i.id === itemData.id);
        if (item) {
            Object.assign(item, itemData);
            this.renderInventory();
            this.updateStats();
            this.checkAlerts();
        }
    }

    handleMovement(movementData) {
        if (movementData.type === 'inbound') {
            this.movements.inbound.unshift(movementData);
        } else {
            this.movements.outbound.unshift(movementData);
        }
        
        this.renderMovements();
        this.updateItemStock(movementData.itemId, movementData.quantity, movementData.type);
    }

    handleNewAlert(alertData) {
        this.alerts.unshift(alertData);
        this.renderAlerts();
        this.showNotification(alertData.message, alertData.type);
    }

    updateItemStock(itemId, quantity, type) {
        const item = this.inventory.find(i => i.id === itemId);
        if (item) {
            if (type === 'inbound') {
                item.currentStock += quantity;
            } else {
                item.currentStock -= quantity;
            }
            item.lastUpdated = new Date();
            
            this.renderInventory();
            this.updateStats();
            this.checkAlerts();
        }
    }

    renderInventory() {
        const container = document.getElementById('inventoryGrid');
        if (!container) return;
        
        let filteredItems = this.filterInventory();
        
        if (filteredItems.length === 0) {
            container.innerHTML = `
                <div class="col-span-2 text-center py-8 text-gray-500">
                    <i class="fas fa-box-open text-4xl mb-2"></i>
                    <p>لا توجد مواد مطابقة للبحث</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = filteredItems.map(item => this.createInventoryCard(item)).join('');
    }

    filterInventory() {
        let items = this.inventory;
        
        if (this.filters.category !== 'all') {
            items = items.filter(item => item.category === this.filters.category);
        }
        
        if (this.filters.search) {
            const query = this.filters.search.toLowerCase();
            items = items.filter(item => 
                item.name.toLowerCase().includes(query) ||
                item.supplier.toLowerCase().includes(query) ||
                item.location.toLowerCase().includes(query)
            );
        }
        
        return items;
    }

    createInventoryCard(item) {
        const stockPercentage = Math.min((item.currentStock / item.maxStock) * 100, 100);
        const stockLevel = this.getStockLevel(item);
        const stockClass = this.getStockClass(item);
        const categoryInfo = this.getCategoryInfo(item.category);
        const daysUntilExpiry = Math.floor((item.expiryDate - new Date()) / (1000 * 60 * 60 * 24));
        
        return `
            <div class="inventory-card ${stockLevel === 'critical' ? 'pulse-animation' : ''}">
                <div class="flex justify-between items-start mb-3">
                    <div>
                        <h3 class="font-bold text-lg">${item.name}</h3>
                        <span class="category-badge" style="background: ${categoryInfo.color}; color: white;">
                            ${categoryInfo.name}
                        </span>
                    </div>
                    <div class="text-left">
                        <p class="text-2xl font-bold ${stockClass.color}">${item.currentStock}</p>
                        <p class="text-sm text-gray-500">${item.unit}</p>
                    </div>
                </div>
                
                <div class="mb-3">
                    <div class="flex justify-between text-sm mb-1">
                        <span>مستوى المخزون</span>
                        <span class="${stockClass.color}">${Math.round(stockPercentage)}%</span>
                    </div>
                    <div class="stock-level">
                        <div class="stock-bar ${stockClass.class}" style="width: ${stockPercentage}%"></div>
                    </div>
                </div>
                
                <div class="grid grid-cols-2 gap-2 mb-3 text-sm">
                    <div>
                        <span class="text-gray-500">الحد الأدنى:</span>
                        <span class="font-bold">${item.minStock} ${item.unit}</span>
                    </div>
                    <div>
                        <span class="text-gray-500">الحد الأقصى:</span>
                        <span class="font-bold">${item.maxStock} ${item.unit}</span>
                    </div>
                </div>
                
                <div class="flex justify-between items-center mb-3">
                    <div class="text-sm">
                        <span class="text-gray-500">المورد:</span>
                        <span class="font-bold">${item.supplier}</span>
                    </div>
                    <div class="text-sm">
                        <span class="text-gray-500">الموقع:</span>
                        <span class="font-bold">${item.location}</span>
                    </div>
                </div>
                
                <div class="flex justify-between items-center mb-3">
                    <div class="text-sm">
                        <span class="text-gray-500">السعر:</span>
                        <span class="font-bold text-green-600">${item.unitPrice} ر.س/${item.unit}</span>
                    </div>
                    <div class="text-sm">
                        <span class="text-gray-500">القيمة:</span>
                        <span class="font-bold text-purple-600">${(item.currentStock * item.unitPrice).toFixed(2)} ر.س</span>
                    </div>
                </div>
                
                <div class="flex justify-between items-center mb-3">
                    <div class="text-sm">
                        <span class="text-gray-500">صلاحية:</span>
                        <span class="font-bold ${daysUntilExpiry <= 3 ? 'text-red-600' : 'text-gray-700'}">${daysUntilExpiry} يوم</span>
                    </div>
                    <div class="text-sm">
                        <span class="text-gray-500">استهلاك:</span>
                        <span class="font-bold">${item.usageRate} ${item.unit}/يوم</span>
                    </div>
                </div>
                
                <div class="flex gap-2">
                    <button onclick="inventorySystem.showItemDetails(${item.id})" class="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition text-sm">
                        <i class="fas fa-eye ml-1"></i>
                        تفاصيل
                    </button>
                    <button onclick="inventorySystem.addStock(${item.id})" class="flex-1 bg-green-600 text-white py-2 rounded hover:bg-green-700 transition text-sm">
                        <i class="fas fa-plus ml-1"></i>
                        إضافة
                    </button>
                    <button onclick="inventorySystem.removeStock(${item.id})" class="flex-1 bg-red-600 text-white py-2 rounded hover:bg-red-700 transition text-sm">
                        <i class="fas fa-minus ml-1"></i>
                        سحب
                    </button>
                </div>
            </div>
        `;
    }

    getStockLevel(item) {
        const percentage = (item.currentStock / item.minStock) * 100;
        if (percentage <= 25) return 'critical';
        if (percentage <= 50) return 'low';
        if (percentage <= 75) return 'medium';
        return 'high';
    }

    getStockClass(item) {
        const level = this.getStockLevel(item);
        const classes = {
            critical: { class: 'stock-critical', color: 'text-red-600' },
            low: { class: 'stock-low', color: 'text-orange-600' },
            medium: { class: 'stock-medium', color: 'text-yellow-600' },
            high: { class: 'stock-high', color: 'text-green-600' }
        };
        return classes[level];
    }

    getCategoryInfo(category) {
        const categories = {
            dairy: { name: 'ألبان', color: '#3b82f6' },
            meat: { name: 'لحوم', color: '#ef4444' },
            vegetables: { name: 'خضروات', color: '#10b981' },
            dry: { name: 'جافة', color: '#f59e0b' }
        };
        return categories[category] || { name: 'أخرى', color: '#6b7280' };
    }

    renderMovements() {
        this.renderInboundMovements();
        this.renderOutboundMovements();
    }

    renderInboundMovements() {
        const container = document.getElementById('recentInbound');
        if (!container) return;
        
        const recentMovements = this.movements.inbound.slice(0, 5);
        
        if (recentMovements.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-4">لا توجد حركات واردة</p>';
            return;
        }
        
        container.innerHTML = recentMovements.map(movement => `
            <div class="movement-row movement-in slide-in">
                <div class="flex items-center">
                    <i class="fas fa-arrow-down text-green-600 ml-3"></i>
                    <div>
                        <p class="font-semibold">${movement.itemName}</p>
                        <p class="text-sm text-gray-500">${movement.supplier}</p>
                    </div>
                </div>
                <div class="text-left">
                    <p class="font-bold text-green-600">+${movement.quantity} ${movement.unit}</p>
                    <p class="text-xs text-gray-500">${this.formatTime(movement.timestamp)}</p>
                </div>
            </div>
        `).join('');
    }

    renderOutboundMovements() {
        const container = document.getElementById('recentOutbound');
        if (!container) return;
        
        const recentMovements = this.movements.outbound.slice(0, 5);
        
        if (recentMovements.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-4">لا توجد حركات منصرفة</p>';
            return;
        }
        
        container.innerHTML = recentMovements.map(movement => `
            <div class="movement-row movement-out slide-in">
                <div class="flex items-center">
                    <i class="fas fa-arrow-up text-red-600 ml-3"></i>
                    <div>
                        <p class="font-semibold">${movement.itemName}</p>
                        <p class="text-sm text-gray-500">${movement.reason}</p>
                    </div>
                </div>
                <div class="text-left">
                    <p class="font-bold text-red-600">-${movement.quantity} ${movement.unit}</p>
                    <p class="text-xs text-gray-500">${this.formatTime(movement.timestamp)}</p>
                </div>
            </div>
        `).join('');
    }

    renderSuppliers() {
        const container = document.getElementById('suppliersContainer');
        if (!container) return;
        
        container.innerHTML = this.suppliers.map(supplier => `
            <div class="supplier-card">
                <div class="flex justify-between items-start mb-3">
                    <div>
                        <h4 class="font-bold text-lg">${supplier.name}</h4>
                        <span class="text-sm text-gray-500">${supplier.category}</span>
                    </div>
                    <div class="text-left">
                        <div class="flex items-center">
                            <i class="fas fa-star text-yellow-500 ml-1"></i>
                            <span class="font-bold">${supplier.rating}</span>
                        </div>
                        <span class="text-xs text-gray-500">تقييم</span>
                    </div>
                </div>
                
                <div class="space-y-2 text-sm">
                    <div class="flex justify-between">
                        <span class="text-gray-500">التواصل:</span>
                        <span>${supplier.contact}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-500">التوصيل:</span>
                        <span>${supplier.deliveryTime}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-500">الموثوقية:</span>
                        <span class="font-bold text-green-600">${supplier.reliability}%</span>
                    </div>
                </div>
                
                <div class="flex gap-2 mt-3">
                    <button onclick="inventorySystem.contactSupplier(${supplier.id})" class="flex-1 bg-blue-600 text-white py-1 rounded text-sm hover:bg-blue-700 transition">
                        <i class="fas fa-phone ml-1"></i>
                        تواصل
                    </button>
                    <button onclick="inventorySystem.orderFromSupplier(${supplier.id})" class="flex-1 bg-green-600 text-white py-1 rounded text-sm hover:bg-green-700 transition">
                        <i class="fas fa-shopping-cart ml-1"></i>
                        طلب
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderAlerts() {
        const container = document.getElementById('alertsContainer');
        const alertCount = document.getElementById('alertCount');
        
        if (!container) return;
        
        const criticalAlerts = this.alerts.filter(alert => alert.type === 'critical');
        const warningAlerts = this.alerts.filter(alert => alert.type === 'warning');
        
        if (this.alerts.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-4">لا توجد تنبيهات حالية</p>';
            alertCount.classList.add('hidden');
            return;
        }
        
        alertCount.textContent = this.alerts.length;
        alertCount.classList.remove('hidden');
        
        container.innerHTML = this.alerts.slice(0, 5).map(alert => `
            <div class="alert-card ${alert.type === 'critical' ? 'alert-critical' : ''}">
                <div class="flex justify-between items-start">
                    <div class="flex items-center">
                        <i class="fas ${
                            alert.type === 'critical' ? 'fa-exclamation-circle text-red-600' :
                            alert.type === 'warning' ? 'fa-exclamation-triangle text-yellow-600' :
                            'fa-info-circle text-blue-600'
                        } ml-3"></i>
                        <div>
                            <p class="font-semibold">${alert.message}</p>
                            <p class="text-sm opacity-75">${this.formatTime(alert.timestamp)}</p>
                        </div>
                    </div>
                    <button onclick="inventorySystem.handleAlertAction('${alert.action}', ${alert.itemId})" class="bg-white bg-opacity-20 px-3 py-1 rounded text-sm hover:bg-opacity-30 transition">
                        ${this.getActionLabel(alert.action)}
                    </button>
                </div>
            </div>
        `).join('');
    }

    getActionLabel(action) {
        const labels = {
            'order': 'طلب الآن',
            'monitor': 'مراقبة',
            'use': 'استخدام سريع'
        };
        return labels[action] || 'عرض';
    }

    initializeChart() {
        const ctx = document.getElementById('forecastChart');
        if (!ctx) return;
        
        this.chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['اليوم', 'غداً', 'بعد غد', '3 أيام', '4 أيام', '5 أيام', '6 أيام'],
                datasets: [{
                    label: 'التنبؤ بالاستهلاك',
                    data: [45, 42, 38, 35, 32, 30, 28],
                    borderColor: '#7c3aed',
                    backgroundColor: 'rgba(124, 58, 237, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            display: false
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    }

    updateChart(data) {
        if (this.chart) {
            this.chart.data.datasets[0].data = data;
            this.chart.update();
        }
    }

    calculateStats() {
        this.stats.totalItems = this.inventory.length;
        this.stats.lowStockItems = this.inventory.filter(item => 
            item.currentStock <= item.minStock
        ).length;
        this.stats.totalValue = this.inventory.reduce((sum, item) => 
            sum + (item.currentStock * item.unitPrice), 0
        );
        this.stats.todayUsage = this.movements.outbound
            .filter(m => this.isToday(m.timestamp))
            .reduce((sum, m) => sum + m.quantity, 0);
    }

    updateStats() {
        this.calculateStats();
        
        document.getElementById('totalItems').textContent = this.stats.totalItems;
        document.getElementById('lowStockItems').textContent = this.stats.lowStockItems;
        document.getElementById('totalValue').textContent = this.stats.totalValue.toFixed(2);
        document.getElementById('todayUsage').textContent = this.stats.todayUsage;
        
        // Update forecast stats
        const weeklyForecast = this.inventory.reduce((sum, item) => 
            sum + (item.usageRate * 7), 0
        );
        const costForecast = this.inventory.reduce((sum, item) => 
            sum + (item.usageRate * 7 * item.unitPrice), 0
        );
        const itemsToOrder = this.inventory.filter(item => 
            item.currentStock <= item.minStock
        ).length;
        
        document.getElementById('weeklyForecast').textContent = weeklyForecast.toFixed(1);
        document.getElementById('costForecast').textContent = costForecast.toFixed(2) + ' ر.س';
        document.getElementById('itemsToOrder').textContent = itemsToOrder;
    }

    checkAlerts() {
        this.generateAlerts();
        this.renderAlerts();
    }

    // Action methods
    handleSearch(query) {
        this.filters.search = query;
        this.renderInventory();
    }

    clearSearch() {
        this.filters.search = '';
        document.getElementById('searchInput').value = '';
        this.renderInventory();
    }

    filterByCategory(category) {
        this.filters.category = category;
        
        // Update filter UI
        document.querySelectorAll('.filter-chip').forEach(chip => {
            chip.classList.remove('active');
        });
        
        event.target.classList.add('active');
        
        this.renderInventory();
    }

    showAddItemModal() {
        const modal = document.getElementById('addItemModal');
        const supplierSelect = modal.querySelector('select[name="supplier"]');
        
        // Populate suppliers
        supplierSelect.innerHTML = '<option value="">اختر المورد</option>' +
            this.suppliers.map(supplier => 
                `<option value="${supplier.id}">${supplier.name}</option>`
            ).join('');
        
        modal.classList.remove('hidden');
    }

    closeAddItemModal() {
        document.getElementById('addItemModal').classList.add('hidden');
        document.getElementById('addItemForm').reset();
    }

    async addNewItem(formData) {
        try {
            const response = await fetch(`${this.apiUrl}/inventory/items`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.inventory.push(result.data);
                this.renderInventory();
                this.updateStats();
                this.closeAddItemModal();
                this.showNotification('تمت إضافة المادة بنجاح', 'success');
            } else {
                this.showNotification('فشل إضافة المادة', 'error');
            }
        } catch (error) {
            console.error('Add item error:', error);
            this.showNotification('حدث خطأ أثناء إضافة المادة', 'error');
        }
    }

    showItemDetails(itemId) {
        const item = this.inventory.find(i => i.id === itemId);
        if (!item) return;
        
        // Show item details modal (implementation needed)
        console.log('Item details:', item);
    }

    addStock(itemId) {
        // Show add stock modal (implementation needed)
        console.log('Add stock for item:', itemId);
    }

    removeStock(itemId) {
        // Show remove stock modal (implementation needed)
        console.log('Remove stock for item:', itemId);
    }

    contactSupplier(supplierId) {
        const supplier = this.suppliers.find(s => s.id === supplierId);
        if (!supplier) return;
        
        // Contact supplier implementation
        console.log('Contact supplier:', supplier);
    }

    orderFromSupplier(supplierId) {
        // Order from supplier implementation
        console.log('Order from supplier:', supplierId);
    }

    handleAlertAction(action, itemId) {
        switch (action) {
            case 'order':
                this.createPurchaseOrder(itemId);
                break;
            case 'monitor':
                this.setItemForMonitoring(itemId);
                break;
            case 'use':
                this.markForQuickUse(itemId);
                break;
        }
    }

    createPurchaseOrder(itemId) {
        const item = this.inventory.find(i => i.id === itemId);
        if (!item) return;
        
        const orderQuantity = item.maxStock - item.currentStock;
        console.log('Create purchase order:', item, orderQuantity);
    }

    setItemForMonitoring(itemId) {
        console.log('Set item for monitoring:', itemId);
    }

    markForQuickUse(itemId) {
        console.log('Mark for quick use:', itemId);
    }

    showNotifications() {
        // Show notifications modal
        console.log('Show all notifications');
    }

    exportReport() {
        // Export inventory report
        console.log('Export inventory report');
    }

    setupEventListeners() {
        // Add item form submission
        const form = document.getElementById('addItemForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const formData = new FormData(form);
                const data = Object.fromEntries(formData);
                this.addNewItem(data);
            });
        }
    }

    startRealTimeUpdates() {
        // Update stats every 30 seconds
        setInterval(() => {
            this.updateStats();
        }, 30000);
        
        // Refresh inventory every 5 minutes
        setInterval(() => {
            this.loadInventoryData();
        }, 300000);
    }

    // Utility methods
    formatTime(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);
        
        if (minutes < 1) return 'الآن';
        if (minutes < 60) return `منذ ${minutes} دقيقة`;
        if (hours < 24) return `منذ ${hours} ساعة`;
        if (days < 7) return `منذ ${days} يوم`;
        
        return date.toLocaleDateString('ar-SA');
    }

    isToday(timestamp) {
        const date = new Date(timestamp);
        const today = new Date();
        return date.toDateString() === today.toDateString();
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
}

// Initialize inventory system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.inventorySystem = new InventoryManagementSystem();
});

// Make inventorySystem globally accessible
window.inventorySystem = inventorySystem;
