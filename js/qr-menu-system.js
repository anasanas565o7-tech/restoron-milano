// QR Menu System
class QRMenuSystem {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.wsUrl = options.wsUrl || 'ws://localhost:3005/qr-menu';
        this.tables = [];
        this.menus = [];
        this.analytics = {};
        this.wsConnection = null;
        this.currentTable = null;
        this.init();
    }

    init() {
        this.loadInitialData();
        this.setupEventListeners();
        this.connectWebSocket();
        this.startRealTimeUpdates();
    }

    async loadInitialData() {
        try {
            const response = await fetch(`${this.apiUrl}/qr-menu-system`);
            const result = await response.json();
            
            if (result.success) {
                this.tables = result.data.tables;
                this.menus = result.data.menus;
                this.analytics = result.data.analytics;
                this.renderDashboard();
            } else {
                this.generateMockData();
            }
        } catch (error) {
            console.error('Failed to load QR menu system data:', error);
            this.generateMockData();
        }
    }

    generateMockData() {
        // Generate mock tables
        this.tables = [
            {
                id: 1,
                number: 1,
                capacity: 4,
                status: 'active',
                menuType: 'full',
                qrCode: 'https://restaurant.example.com/menu/table/1',
                scans: 45,
                lastScan: '2024-01-15T14:30:00',
                notes: 'قرب النافذة'
            },
            {
                id: 2,
                number: 2,
                capacity: 4,
                status: 'active',
                menuType: 'full',
                qrCode: 'https://restaurant.example.com/menu/table/2',
                scans: 38,
                lastScan: '2024-01-15T14:25:00',
                notes: 'قرب المدخل'
            },
            {
                id: 3,
                number: 3,
                capacity: 2,
                status: 'active',
                menuType: 'dinner',
                qrCode: 'https://restaurant.example.com/menu/table/3',
                scans: 22,
                lastScan: '2024-01-15T14:20:00',
                notes: 'زاوية هادئة'
            },
            {
                id: 4,
                number: 4,
                capacity: 6,
                status: 'maintenance',
                menuType: 'full',
                qrCode: 'https://restaurant.example.com/menu/table/4',
                scans: 0,
                lastScan: null,
                notes: 'تحت الصيانة'
            },
            {
                id: 5,
                number: 5,
                capacity: 8,
                status: 'active',
                menuType: 'lunch',
                qrCode: 'https://restaurant.example.com/menu/table/5',
                scans: 67,
                lastScan: '2024-01-15T14:35:00',
                notes: 'طاولة عائلية'
            },
            {
                id: 6,
                number: 6,
                capacity: 4,
                status: 'active',
                menuType: 'drinks',
                qrCode: 'https://restaurant.example.com/menu/table/6',
                scans: 31,
                lastScan: '2024-01-15T14:15:00',
                notes: 'منطقة البار'
            },
            {
                id: 7,
                number: 7,
                capacity: 4,
                status: 'active',
                menuType: 'full',
                qrCode: 'https://restaurant.example.com/menu/table/7',
                scans: 52,
                lastScan: '2024-01-15T14:40:00',
                notes: 'وسط المطعم'
            },
            {
                id: 8,
                number: 8,
                capacity: 2,
                status: 'inactive',
                menuType: 'full',
                qrCode: 'https://restaurant.example.com/menu/table/8',
                scans: 0,
                lastScan: null,
                notes: 'غير مستخدمة حالياً'
            }
        ];

        // Generate mock menus
        this.menus = [
            {
                id: 1,
                name: 'القائمة الكاملة',
                type: 'full',
                categories: [
                    {
                        name: 'المقبلات',
                        items: [
                            { name: 'سلطة قيصر', description: 'خس، بارميزان، خبز محمص', price: 25 },
                            { name: 'بروسكيتو', description: 'طماطم، بازلاء، ريحان', price: 22 },
                            { name: 'كروستيني', description: 'خبز محمص، طماطم، ثوم', price: 20 }
                        ]
                    },
                    {
                        name: 'البيتزا',
                        items: [
                            { name: 'بيتزا مارغريتا', description: 'صلصة، جبنة موزاريلا، ريحان', price: 45 },
                            { name: 'بيتزا بيبروني', description: 'بيبروني، جبنة موزاريلا', price: 55 },
                            { name: 'بيتزا نباتية', description: 'خضروات متنوعة، جبنة', price: 48 }
                        ]
                    },
                    {
                        name: 'الباستا',
                        items: [
                            { name: 'باستا ألبفريدو', description: 'كريمة، جبنة، دجاج', price: 52 },
                            { name: 'باستا بولونيز', description: 'صلصة طماطم، لحم بقري', price: 48 },
                            { name: 'لازانيا', description: 'صلصة، جبنة، لحم', price: 58 }
                        ]
                    }
                ]
            },
            {
                id: 2,
                name: 'قائمة المشروبات',
                type: 'drinks',
                categories: [
                    {
                        name: 'العصائر الطازجة',
                        items: [
                            { name: 'عصير برتقال', description: 'برتقال طازج', price: 15 },
                            { name: 'عصير تفاح', description: 'تفاح طازج', price: 15 },
                            { name: 'عصير جزر', description: 'جزر مع زنجبيل', price: 18 }
                        ]
                    },
                    {
                        name: 'المشروبات الساخنة',
                        items: [
                            { name: 'قهوة إسبريسو', description: 'إسبريسو قوية', price: 12 },
                            { name: 'كابتشينو', description: 'إسبريسو مع حليب', price: 18 },
                            { name: 'شاي أعشاب', description: 'مزيج من الأعشاب', price: 15 }
                        ]
                    }
                ]
            }
        ];

        // Generate mock analytics
        this.analytics = {
            totalScans: 156,
            activeTables: 6,
            averageScansPerTable: 26,
            engagementRate: 89,
            topMenu: 'full',
            peakHours: '12:00-14:00',
            deviceTypes: {
                mobile: 75,
                tablet: 20,
                desktop: 5
            },
            popularItems: [
                { name: 'بيتزا مارغريتا', orders: 45 },
                { name: 'باستا ألبفريدو', orders: 38 },
                { name: 'سلطة قيصر', orders: 32 }
            ]
        };

        this.renderDashboard();
    }

    // Dashboard Rendering
    renderDashboard() {
        this.renderTables();
        this.renderMenuPreviews();
        this.renderAnalytics();
    }

    renderTables() {
        const container = document.getElementById('tablesGrid');
        
        container.innerHTML = this.tables.map(table => `
            <div class="table-card">
                <div class="table-number">طاولة ${table.number}</div>
                <div class="table-qr">
                    <i class="fas fa-qrcode fa-4x text-gray-400"></i>
                </div>
                <div class="table-status ${table.status}">
                    ${table.status === 'active' ? 'نشطة' :
                      table.status === 'inactive' ? 'غير نشطة' : 'تحت الصيانة'}
                </div>
                <div class="text-sm text-gray-400 mb-2">
                    <i class="fas fa-users ml-1"></i>
                    ${table.capacity} أشخاص
                </div>
                <div class="text-sm text-gray-400 mb-2">
                    <i class="fas fa-utensils ml-1"></i>
                    ${this.getMenuTypeName(table.menuType)}
                </div>
                <div class="text-sm text-gray-400 mb-2">
                    <i class="fas fa-qrcode ml-1"></i>
                    ${table.scans} مسح
                </div>
                <div class="table-actions">
                    <button class="table-action-btn edit" onclick="qrSystem.editTable(${table.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="table-action-btn download" onclick="qrSystem.downloadTableQR(${table.id})">
                        <i class="fas fa-download"></i>
                    </button>
                    <button class="table-action-btn delete" onclick="qrSystem.deleteTable(${table.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderMenuPreviews() {
        const container = document.getElementById('previewContainer');
        
        container.innerHTML = this.menus.map(menu => `
            <div class="preview-card">
                <div class="preview-header">
                    <h4 class="preview-title">${menu.name}</h4>
                    <p class="preview-subtitle">${this.getMenuTypeDescription(menu.type)}</p>
                </div>
                <div class="preview-content">
                    ${menu.categories.map(category => `
                        <div class="menu-category">
                            <h5 class="category-title">${category.name}</h5>
                            ${category.items.map(item => `
                                <div class="menu-item">
                                    <div class="item-info">
                                        <div class="item-name">${item.name}</div>
                                        <div class="item-description">${item.description}</div>
                                    </div>
                                    <div class="item-price">${item.price} ريال</div>
                                </div>
                            `).join('')}
                        </div>
                    `).join('')}
                </div>
            </div>
        `).join('');
    }

    renderAnalytics() {
        const container = document.getElementById('analyticsGrid');
        
        container.innerHTML = `
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-qrcode"></i>
                </div>
                <div class="analytics-value">${this.analytics.totalScans}</div>
                <div class="analytics-label">إجمالي المسحات</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    12%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-table"></i>
                </div>
                <div class="analytics-value">${this.analytics.activeTables}</div>
                <div class="analytics-label">طاولات نشطة</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    5%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-chart-line"></i>
                </div>
                <div class="analytics-value">${this.analytics.averageScansPerTable}</div>
                <div class="analytics-label">متوسط المسحات للطاولة</div>
                <div class="analytics-change negative">
                    <i class="fas fa-arrow-down ml-1"></i>
                    3%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-users"></i>
                </div>
                <div class="analytics-value">${this.analytics.engagementRate}%</div>
                <div class="analytics-label">معدل التفاعل</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    8%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-mobile-alt"></i>
                </div>
                <div class="analytics-value">${this.analytics.deviceTypes.mobile}%</div>
                <div class="analytics-label">استخدام الموبايل</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    15%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-clock"></i>
                </div>
                <div class="analytics-value">${this.analytics.peakHours}</div>
                <div class="analytics-label">أوقات الذروة</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    2%
                </div>
            </div>
        `;
    }

    // QR Code Management
    generateQRCode() {
        this.showModal('addTableModal');
    }

    batchGenerate() {
        this.showNotification('جاري إنشاء QR Codes دفعة...', 'info');
        
        setTimeout(() => {
            this.showNotification('تم إنشاء 8 QR Codes بنجاح', 'success');
            this.downloadBatchQR();
        }, 2000);
    }

    addTable() {
        this.showModal('addTableModal');
    }

    saveTable() {
        const tableData = {
            number: document.getElementById('tableNumber').value,
            capacity: document.getElementById('tableCapacity').value,
            menuType: document.getElementById('menuType').value,
            notes: document.getElementById('tableNotes').value
        };
        
        const newTable = {
            id: this.tables.length + 1,
            ...tableData,
            status: 'active',
            qrCode: `https://restaurant.example.com/menu/table/${tableData.number}`,
            scans: 0,
            lastScan: null
        };
        
        this.tables.push(newTable);
        this.renderTables();
        this.closeModal('addTableModal');
        this.showNotification('تم إضافة الطاولة بنجاح', 'success');
    }

    editTable(tableId) {
        const table = this.tables.find(t => t.id === tableId);
        if (table) {
            this.currentTable = table;
            document.getElementById('tableNumber').value = table.number;
            document.getElementById('tableCapacity').value = table.capacity;
            document.getElementById('menuType').value = table.menuType;
            document.getElementById('tableNotes').value = table.notes || '';
            this.showModal('addTableModal');
        }
    }

    deleteTable(tableId) {
        if (confirm('هل أنت متأكد من حذف هذه الطاولة؟')) {
            this.tables = this.tables.filter(t => t.id !== tableId);
            this.renderTables();
            this.showNotification('تم حذف الطاولة بنجاح', 'success');
        }
    }

    downloadTableQR(tableId) {
        const table = this.tables.find(t => t.id === tableId);
        if (table) {
            this.currentTable = table;
            this.generateQRCodePreview(table.qrCode);
            this.showModal('qrPreviewModal');
        }
    }

    downloadBatchQR() {
        // Simulate batch download
        const link = document.createElement('a');
        link.href = '#';
        link.download = 'qr-codes-batch.zip';
        link.click();
    }

    generateQRCodePreview(url) {
        const container = document.getElementById('qrCodeDisplay');
        container.innerHTML = `
            <div class="text-center">
                <i class="fas fa-qrcode fa-6x text-gray-800"></i>
                <p class="text-sm text-gray-600 mt-2">QR Code للطاولة ${this.currentTable.number}</p>
            </div>
        `;
        document.getElementById('menuUrl').value = url;
    }

    copyLink() {
        const url = document.getElementById('menuUrl').value;
        navigator.clipboard.writeText(url).then(() => {
            this.showNotification('تم نسخ الرابط بنجاح', 'success');
        });
    }

    downloadQR() {
        // Simulate QR download
        const link = document.createElement('a');
        link.href = '#';
        link.download = `qr-table-${this.currentTable.number}.png`;
        link.click();
        this.showNotification('تم تحميل QR Code بنجاح', 'success');
    }

    // Menu Management
    manageMenus() {
        this.showNotification('جاري فتح إدارة القوائم...', 'info');
    }

    previewMenu() {
        this.showNotification('جاري تحميل المعاينة...', 'info');
    }

    customizeMenu() {
        this.showNotification('جاري فتح التخصيص...', 'info');
    }

    testMenu() {
        // Open mobile preview
        const mobileUrl = window.location.href.replace('qr-menu-system.html', 'mobile-menu-preview.html');
        window.open(mobileUrl, '_blank');
    }

    // Analytics
    viewAnalytics() {
        this.showNotification('جاري تحميل التحليلات...', 'info');
    }

    exportData() {
        this.showNotification('جاري تصدير البيانات...', 'info');
        
        setTimeout(() => {
            const link = document.createElement('a');
            link.href = '#';
            link.download = 'qr-menu-analytics.csv';
            link.click();
            this.showNotification('تم تصدير البيانات بنجاح', 'success');
        }, 2000);
    }

    refreshAnalytics() {
        this.showNotification('جاري تحديث التحليلات...', 'info');
        this.renderAnalytics();
    }

    generateReport() {
        this.showNotification('جاري إنشاء التقرير...', 'info');
        
        setTimeout(() => {
            const link = document.createElement('a');
            link.href = '#';
            link.download = 'qr-menu-report.pdf';
            link.click();
            this.showNotification('تم إنشاء التقرير بنجاح', 'success');
        }, 3000);
    }

    // Utility Methods
    refreshTables() {
        this.showNotification('جاري تحديث الطاولات...', 'info');
        this.renderTables();
    }

    getMenuTypeName(type) {
        const types = {
            'full': 'القائمة الكاملة',
            'breakfast': 'الإفطار',
            'lunch': 'الغداء',
            'dinner': 'العشاء',
            'drinks': 'المشروبات',
            'desserts': 'الحلويات'
        };
        return types[type] || type;
    }

    getMenuTypeDescription(type) {
        const descriptions = {
            'full': 'جميع الأصناف المتاحة',
            'breakfast': 'وجبات الإفطار والمشروبات',
            'lunch': 'وجبات الغداء الخفيفة',
            'dinner': 'وجبات العشاء المتكاملة',
            'drinks': 'المشروبات والعصائر',
            'desserts': 'الحلويات والتحلية'
        };
        return descriptions[type] || 'قائمة مخصصة';
    }

    // Modal Management
    showModal(modalId) {
        document.getElementById(modalId).classList.remove('hidden');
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

    // WebSocket methods
    connectWebSocket() {
        try {
            this.wsConnection = new WebSocket(this.wsUrl);
            
            this.wsConnection.onopen = () => {
                console.log('QR menu system WebSocket connected');
                this.showNotification('تم الاتصال بنظام القائمة الرقمية', 'success');
            };
            
            this.wsConnection.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleWebSocketMessage(data);
            };
            
            this.wsConnection.onerror = (error) => {
                console.error('QR menu system WebSocket error:', error);
            };
            
            this.wsConnection.onclose = () => {
                console.log('QR menu system WebSocket disconnected');
                this.showNotification('انقطع الاتصال بنظام القائمة الرقمية', 'warning');
                setTimeout(() => this.connectWebSocket(), 5000);
            };
        } catch (error) {
            console.error('Failed to connect QR menu system WebSocket:', error);
        }
    }

    handleWebSocketMessage(data) {
        switch (data.type) {
            case 'qr_scan':
                this.handleQRScan(data.scan);
                break;
            case 'menu_update':
                this.handleMenuUpdate(data.menu);
                break;
            case 'table_status_change':
                this.handleTableStatusChange(data.table);
                break;
            case 'analytics_update':
                this.handleAnalyticsUpdate(data.analytics);
                break;
        }
    }

    handleQRScan(scan) {
        const table = this.tables.find(t => t.id === scan.tableId);
        if (table) {
            table.scans++;
            table.lastScan = scan.timestamp;
            this.renderTables();
            this.showNotification(`تم مسح QR Code للطاولة ${table.number}`, 'info');
        }
    }

    handleMenuUpdate(menu) {
        const index = this.menus.findIndex(m => m.id === menu.id);
        if (index !== -1) {
            this.menus[index] = { ...this.menus[index], ...menu };
            this.renderMenuPreviews();
            this.showNotification('تم تحديث القائمة', 'success');
        }
    }

    handleTableStatusChange(table) {
        const index = this.tables.findIndex(t => t.id === table.id);
        if (index !== -1) {
            this.tables[index] = { ...this.tables[index], ...table };
            this.renderTables();
            this.showNotification(`تم تحديث حالة الطاولة ${table.number}`, 'info');
        }
    }

    handleAnalyticsUpdate(analytics) {
        this.analytics = { ...this.analytics, ...analytics };
        this.renderAnalytics();
    }

    // Real-time updates
    startRealTimeUpdates() {
        // Update analytics every 30 seconds
        setInterval(() => {
            this.updateAnalytics();
        }, 30000);
        
        // Simulate random QR scans
        setInterval(() => {
            this.simulateQRScan();
        }, 45000);
    }

    updateAnalytics() {
        // Simulate analytics update
        this.analytics.totalScans += Math.floor(Math.random() * 5);
        this.analytics.engagementRate = Math.min(100, this.analytics.engagementRate + Math.random() * 2);
        this.renderAnalytics();
    }

    simulateQRScan() {
        const activeTables = this.tables.filter(t => t.status === 'active');
        if (activeTables.length > 0) {
            const randomTable = activeTables[Math.floor(Math.random() * activeTables.length)];
            this.handleQRScan({
                tableId: randomTable.id,
                timestamp: new Date().toISOString()
            });
        }
    }

    // Event Listeners
    setupEventListeners() {
        // Handle keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'n') {
                e.preventDefault();
                this.addTable();
            }
            if (e.ctrlKey && e.key === 'g') {
                e.preventDefault();
                this.generateQRCode();
            }
            if (e.ctrlKey && e.key === 'r') {
                e.preventDefault();
                this.refreshTables();
            }
            if (e.key === 'Escape') {
                // Close any open modals
                document.querySelectorAll('.modal:not(.hidden)').forEach(modal => {
                    modal.classList.add('hidden');
                });
            }
        });
        
        // Handle form submissions
        document.querySelectorAll('form').forEach(form => {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const submitBtn = form.querySelector('button[type="submit"]');
                if (submitBtn) {
                    submitBtn.click();
                }
            });
        });
        
        // Handle modal close buttons
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', () => {
                const modal = btn.closest('.modal');
                if (modal) {
                    modal.classList.add('hidden');
                }
            });
        });
        
        // Handle modal background clicks
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.add('hidden');
                }
            });
        });
    }
}

// Initialize QR menu system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.qrSystem = new QRMenuSystem();
});

// Make qrSystem globally accessible
window.qrSystem = qrSystem;
