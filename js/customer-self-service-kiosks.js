// Customer Self-Service Kiosks System
class CustomerSelfServiceKiosks {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.wsUrl = options.wsUrl || 'ws://localhost:3005/kiosks';
        this.kiosks = [];
        this.interfaceConfig = {};
        this.analytics = {};
        this.currentKiosk = null;
        this.wsConnection = null;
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
            const response = await fetch(`${this.apiUrl}/customer-self-service-kiosks`);
            const result = await response.json();
            
            if (result.success) {
                this.kiosks = result.data.kiosks;
                this.interfaceConfig = result.data.interfaceConfig;
                this.analytics = result.data.analytics;
                this.renderDashboard();
            } else {
                this.generateMockData();
            }
        } catch (error) {
            console.error('Failed to load kiosk data:', error);
            this.generateMockData();
        }
    }

    generateMockData() {
        // Generate mock kiosks
        this.kiosks = [
            {
                id: 'KSK_001',
                name: 'كشك المدخل الرئيسي',
                location: 'المدخل',
                type: 'indoor',
                typeTitle: 'داخلي',
                status: 'online',
                lastSeen: '2024-01-15T10:30:00',
                ipAddress: '192.168.1.101',
                screenSize: '32',
                menu: 'full',
                ordersToday: 89,
                totalOrders: 12543,
                uptime: 99.2,
                responseTime: 0.8,
                firmwareVersion: '3.2.1',
                hardwareVersion: 'v2.1',
                maintenanceMode: false,
                language: 'ar',
                theme: 'blue'
            },
            {
                id: 'KSK_002',
                name: 'كشك الطابق الأول',
                location: 'الطابق الأول',
                type: 'indoor',
                typeTitle: 'داخلي',
                status: 'online',
                lastSeen: '2024-01-15T10:29:00',
                ipAddress: '192.168.1.102',
                screenSize: '27',
                menu: 'limited',
                ordersToday: 67,
                totalOrders: 9834,
                uptime: 98.7,
                responseTime: 0.9,
                firmwareVersion: '3.2.1',
                hardwareVersion: 'v2.0',
                maintenanceMode: false,
                language: 'ar',
                theme: 'blue'
            },
            {
                id: 'KSK_003',
                name: 'كشك الحديقة',
                location: 'الحديقة',
                type: 'outdoor',
                typeTitle: 'خارجي',
                status: 'online',
                lastSeen: '2024-01-15T10:31:00',
                ipAddress: '192.168.1.103',
                screenSize: '32',
                menu: 'full',
                ordersToday: 45,
                totalOrders: 6789,
                uptime: 97.5,
                responseTime: 1.1,
                firmwareVersion: '3.1.8',
                hardwareVersion: 'v2.1',
                maintenanceMode: false,
                language: 'ar',
                theme: 'green'
            },
            {
                id: 'KSK_004',
                name: 'كشك خدمة السيارات',
                location: 'مدخل السيارات',
                type: 'drive_thru',
                typeTitle: 'خدمة السيارات',
                status: 'maintenance',
                lastSeen: '2024-01-15T09:15:00',
                ipAddress: '192.168.1.104',
                screenSize: '21',
                menu: 'limited',
                ordersToday: 34,
                totalOrders: 4567,
                uptime: 95.2,
                responseTime: 1.3,
                firmwareVersion: '3.1.5',
                hardwareVersion: 'v1.8',
                maintenanceMode: true,
                language: 'ar',
                theme: 'orange'
            },
            {
                id: 'KSK_005',
                name: 'كشك الطابق الثاني',
                location: 'الطابق الثاني',
                type: 'indoor',
                typeTitle: 'داخلي',
                status: 'online',
                lastSeen: '2024-01-15T10:30:00',
                ipAddress: '192.168.1.105',
                screenSize: '27',
                menu: 'full',
                ordersToday: 78,
                totalOrders: 11234,
                uptime: 99.5,
                responseTime: 0.7,
                firmwareVersion: '3.2.1',
                hardwareVersion: 'v2.1',
                maintenanceMode: false,
                language: 'ar',
                theme: 'blue'
            },
            {
                id: 'KSK_006',
                name: 'كشك الشرفة',
                location: 'الشرفة',
                type: 'outdoor',
                typeTitle: 'خارجي',
                status: 'offline',
                lastSeen: '2024-01-15T08:45:00',
                ipAddress: '192.168.1.106',
                screenSize: '24',
                menu: 'desserts',
                ordersToday: 0,
                totalOrders: 2345,
                uptime: 0,
                responseTime: 0,
                firmwareVersion: '3.0.9',
                hardwareVersion: 'v1.9',
                maintenanceMode: false,
                language: 'ar',
                theme: 'purple'
            }
        ];

        // Generate mock interface config
        this.interfaceConfig = {
            theme: 'blue',
            language: 'ar',
            fontSize: 'medium',
            showImages: true,
            showIngredients: true,
            showChef: false,
            paymentOptions: {
                creditCard: true,
                cash: true,
                digitalWallet: false
            },
            features: {
                smartRecommendations: true,
                calorieCounter: true,
                dietOptions: false
            },
            layout: {
                gridColumns: 2,
                buttonSize: 'large',
                showPrices: true,
                showDescriptions: true
            }
        };

        // Generate mock analytics
        this.analytics = {
            totalKiosks: 8,
            activeKiosks: 7,
            offlineKiosks: 1,
            totalOrders: 342,
            averageOrderValue: 45.6,
            completionRate: 94.5,
            customerSatisfaction: 89,
            popularItems: [
                { name: 'بيتزا مارغريتا', orders: 89 },
                { name: 'باستا كاربونارا', orders: 67 },
                { name: 'كيسار سلايد', orders: 45 }
            ],
            peakHours: [
                { hour: '12:00', orders: 67 },
                { hour: '13:00', orders: 89 },
                { hour: '19:00', orders: 78 }
            ],
            revenueToday: 15634.5,
            averageWaitTime: 2.3,
            errorRate: 1.2,
            supportRequests: 5
        };

        this.renderDashboard();
    }

    // Dashboard Rendering
    renderDashboard() {
        this.renderKiosks();
        this.renderAnalytics();
        this.updateInterfacePreview();
    }

    renderKiosks() {
        const container = document.getElementById('kiosksGrid');
        
        if (this.kiosks.length === 0) {
            container.innerHTML = `
                <div class="text-center text-gray-400 py-8">
                    <i class="fas fa-desktop fa-3x mb-4"></i>
                    <p>لا توجد أكشاك حالياً</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = this.kiosks.map(kiosk => `
            <div class="kiosk-item">
                <div class="kiosk-header">
                    <div class="kiosk-info">
                        <div class="kiosk-icon">
                            <i class="fas fa-desktop"></i>
                        </div>
                        <div class="kiosk-details">
                            <h4 class="kiosk-name">${kiosk.name}</h4>
                            <p class="kiosk-location">${kiosk.location}</p>
                        </div>
                    </div>
                    <div class="kiosk-status ${kiosk.status}">
                        ${kiosk.status === 'online' ? 'نشط' :
                          kiosk.status === 'offline' ? 'غير نشط' : 'صيانة'}
                    </div>
                </div>
                
                <div class="kiosk-stats">
                    <div class="kiosk-stat">
                        <i class="fas fa-shopping-cart"></i>
                        ${kiosk.ordersToday} طلب اليوم
                    </div>
                    <div class="kiosk-stat">
                        <i class="fas fa-chart-line"></i>
                        ${kiosk.uptime}% تشغيل
                    </div>
                    <div class="kiosk-stat">
                        <i class="fas fa-tachometer-alt"></i>
                        ${kiosk.responseTime}s استجابة
                    </div>
                    <div class="kiosk-stat">
                        <i class="fas fa-wifi"></i>
                        ${kiosk.ipAddress}
                    </div>
                </div>
                
                <div class="kiosk-actions">
                    <button class="kiosk-action-btn monitor" onclick="kioskSystem.monitorKiosk('${kiosk.id}')">
                        <i class="fas fa-eye"></i> مراقبة
                    </button>
                    <button class="kiosk-action-btn configure" onclick="kioskSystem.configureKiosk('${kiosk.id}')">
                        <i class="fas fa-cog"></i> إعدادات
                    </button>
                    <button class="kiosk-action-btn restart" onclick="kioskSystem.restartKiosk('${kiosk.id}')">
                        <i class="fas fa-redo"></i> إعادة تشغيل
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderAnalytics() {
        const container = document.getElementById('analyticsGrid');
        
        container.innerHTML = `
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-desktop"></i>
                </div>
                <div class="analytics-value">${this.analytics.totalKiosks}</div>
                <div class="analytics-label">إجمالي الأكشاك</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    1
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-shopping-cart"></i>
                </div>
                <div class="analytics-value">${this.analytics.totalOrders}</div>
                <div class="analytics-label">طلبات اليوم</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    12%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-dollar-sign"></i>
                </div>
                <div class="analytics-value">${this.analytics.averageOrderValue}</div>
                <div class="analytics-label">متوسط قيمة الطلب</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    5%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-percentage"></i>
                </div>
                <div class="analytics-value">${this.analytics.completionRate}%</div>
                <div class="analytics-label">معدل الإكمال</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    2%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-smile"></i>
                </div>
                <div class="analytics-value">${this.analytics.customerSatisfaction}%</div>
                <div class="analytics-label">رضا العملاء</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    3%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-clock"></i>
                </div>
                <div class="analytics-value">${this.analytics.averageWaitTime}s</div>
                <div class="analytics-label">متوسط وقت الانتظار</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-down ml-1"></i>
                    0.5s
                </div>
            </div>
        `;
    }

    updateInterfacePreview() {
        // Update interface preview based on current config
        const interfaceScreen = document.querySelector('.interface-screen');
        if (interfaceScreen) {
            // Apply theme colors
            const themeColors = {
                blue: '#06b6d4',
                green: '#10b981',
                red: '#ef4444',
                purple: '#8b5cf6',
                orange: '#f59e0b'
            };
            
            const header = interfaceScreen.querySelector('.interface-header');
            if (header) {
                header.style.background = `linear-gradient(135deg, ${themeColors[this.interfaceConfig.theme]}, ${themeColors[this.interfaceConfig.theme]}dd)`;
            }
            
            // Apply font size
            const fontSizes = {
                small: '0.875rem',
                medium: '1rem',
                large: '1.125rem',
                extra_large: '1.25rem'
            };
            
            interfaceScreen.style.fontSize = fontSizes[this.interfaceConfig.fontSize];
        }
    }

    // Kiosk Management
    addKiosk() {
        this.currentKiosk = null;
        this.showModal('kioskModal');
        this.setupKioskForm();
    }

    setupKioskForm() {
        const form = document.getElementById('kioskForm');
        
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveKiosk();
        });
    }

    saveKiosk() {
        const formData = {
            id: document.getElementById('kioskId').value || `KSK_${Date.now()}`,
            name: document.getElementById('kioskName').value,
            location: document.getElementById('kioskLocation').value,
            type: document.getElementById('kioskType').value,
            ipAddress: document.getElementById('kioskIP').value,
            screenSize: document.getElementById('kioskScreenSize').value,
            menu: document.getElementById('kioskMenu').value,
            notes: document.getElementById('kioskNotes').value
        };
        
        const typeTitles = {
            'indoor': 'داخلي',
            'outdoor': 'خارجي',
            'drive_thru': 'خدمة السيارات',
            'mobile': 'متنقل'
        };
        
        const newKiosk = {
            ...formData,
            typeTitle: typeTitles[formData.type] || formData.type,
            status: 'offline',
            lastSeen: null,
            ordersToday: 0,
            totalOrders: 0,
            uptime: 0,
            responseTime: 0,
            firmwareVersion: '3.2.1',
            hardwareVersion: 'v2.1',
            maintenanceMode: false,
            language: 'ar',
            theme: 'blue'
        };
        
        this.kiosks.push(newKiosk);
        this.renderKiosks();
        this.closeModal('kioskModal');
        this.showNotification('تم إضافة الكشك بنجاح', 'success');
        
        // Start monitoring the kiosk
        this.startKioskMonitoring(newKiosk.id);
    }

    monitorKiosk(kioskId) {
        const kiosk = this.kiosks.find(k => k.id === kioskId);
        if (kiosk) {
            this.showNotification(`جاري فتح شاشة المراقبة للكشك: ${kiosk.name}`, 'info');
        }
    }

    configureKiosk(kioskId) {
        const kiosk = this.kiosks.find(k => k.id === kioskId);
        if (kiosk) {
            this.currentKiosk = kiosk;
            this.showNotification(`جاري فتح إعدادات الكشك: ${kiosk.name}`, 'info');
        }
    }

    restartKiosk(kioskId) {
        const kiosk = this.kiosks.find(k => k.id === kioskId);
        if (kiosk) {
            kiosk.status = 'maintenance';
            this.renderKiosks();
            this.showNotification(`جاري إعادة تشغيل الكشك: ${kiosk.name}`, 'info');
            
            setTimeout(() => {
                kiosk.status = 'online';
                kiosk.lastSeen = new Date().toISOString();
                this.renderKiosks();
                this.showNotification(`تم إعادة تشغيل الكشك: ${kiosk.name}`, 'success');
            }, 5000);
        }
    }

    viewAllKiosks() {
        this.showNotification('جاري عرض جميع الأكشاك...', 'info');
    }

    refreshKiosks() {
        this.showNotification('جاري تحديث قائمة الأكشاك...', 'info');
        this.renderKiosks();
    }

    // Interface Management
    designInterface() {
        this.showInterfaceCustomization();
    }

    previewInterface() {
        this.showNotification('جاري عرض معاينة الواجهة...', 'info');
    }

    customizeInterface() {
        this.showInterfaceCustomization();
    }

    showInterfaceCustomization() {
        this.showModal('interfaceModal');
        this.setupInterfaceForm();
    }

    setupInterfaceForm() {
        const form = document.getElementById('interfaceForm');
        
        // Set current values
        document.getElementById('interfaceTheme').value = this.interfaceConfig.theme;
        document.getElementById('interfaceLanguage').value = this.interfaceConfig.language;
        document.getElementById('interfaceFontSize').value = this.interfaceConfig.fontSize;
        
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveInterfaceConfig();
        });
    }

    saveInterfaceConfig() {
        this.interfaceConfig = {
            theme: document.getElementById('interfaceTheme').value,
            language: document.getElementById('interfaceLanguage').value,
            fontSize: document.getElementById('interfaceFontSize').value,
            showImages: document.querySelector('input[value="images"]').checked,
            showIngredients: document.querySelector('input[value="ingredients"]').checked,
            showChef: document.querySelector('input[value="chef"]').checked,
            paymentOptions: {
                creditCard: document.querySelector('input[value="creditCard"]').checked,
                cash: document.querySelector('input[value="cash"]').checked,
                digitalWallet: document.querySelector('input[value="digitalWallet"]').checked
            },
            features: {
                smartRecommendations: document.querySelector('input[value="smartRecommendations"]').checked,
                calorieCounter: document.querySelector('input[value="calorieCounter"]').checked,
                dietOptions: document.querySelector('input[value="dietOptions"]').checked
            }
        };
        
        this.updateInterfacePreview();
        this.closeModal('interfaceModal');
        this.showNotification('تم حفظ تخصيصات الواجهة بنجاح', 'success');
    }

    resetInterface() {
        this.interfaceConfig = {
            theme: 'blue',
            language: 'ar',
            fontSize: 'medium',
            showImages: true,
            showIngredients: true,
            showChef: false,
            paymentOptions: {
                creditCard: true,
                cash: true,
                digitalWallet: false
            },
            features: {
                smartRecommendations: true,
                calorieCounter: true,
                dietOptions: false
            }
        };
        
        this.updateInterfacePreview();
        this.showNotification('تم إعادة تعيين الواجهة إلى الإعدادات الافتراضية', 'info');
    }

    // Analytics Management
    viewAnalytics() {
        this.showNotification('جاري عرض التحليلات التفصيلية...', 'info');
    }

    exportReport() {
        this.showNotification('جاري تصدير التقرير...', 'info');
        
        setTimeout(() => {
            const link = document.createElement('a');
            link.href = '#';
            link.download = 'kiosk-analytics-report.pdf';
            link.click();
            this.showNotification('تم تصدير التقرير بنجاح', 'success');
        }, 2000);
    }

    refreshAnalytics() {
        this.showNotification('جاري تحديث التحليلات...', 'info');
        this.renderAnalytics();
    }

    generateReport() {
        this.showNotification('جاري إنشاء تقرير الأداء...', 'info');
        
        setTimeout(() => {
            const link = document.createElement('a');
            link.href = '#';
            link.download = 'kiosk-performance-report.pdf';
            link.click();
            this.showNotification('تم إنشاء التقرير بنجاح', 'success');
        }, 3000);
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
            'bg-cyan-500'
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
                console.log('Kiosk WebSocket connected');
                this.showNotification('تم الاتصال بنظام الأكشاك', 'success');
            };
            
            this.wsConnection.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleWebSocketMessage(data);
            };
            
            this.wsConnection.onerror = (error) => {
                console.error('Kiosk WebSocket error:', error);
            };
            
            this.wsConnection.onclose = () => {
                console.log('Kiosk WebSocket disconnected');
                this.showNotification('انقطع الاتصال بنظام الأكشاك', 'warning');
                setTimeout(() => this.connectWebSocket(), 5000);
            };
        } catch (error) {
            console.error('Failed to connect kiosk WebSocket:', error);
        }
    }

    handleWebSocketMessage(data) {
        switch (data.type) {
            case 'kiosk_update':
                this.handleKioskUpdate(data.kiosk);
                break;
            case 'order_placed':
                this.handleOrderPlaced(data.order);
                break;
            case 'kiosk_error':
                this.handleKioskError(data.error);
                break;
            case 'analytics_update':
                this.handleAnalyticsUpdate(data.analytics);
                break;
        }
    }

    handleKioskUpdate(kiosk) {
        const index = this.kiosks.findIndex(k => k.id === kiosk.id);
        if (index !== -1) {
            this.kiosks[index] = { ...this.kiosks[index], ...kiosk };
            this.renderKiosks();
            this.showNotification(`تم تحديث الكشك: ${kiosk.name}`, 'info');
        } else {
            this.kiosks.unshift(kiosk);
            this.renderKiosks();
            this.showNotification(`كشك جديد: ${kiosk.name}`, 'info');
        }
    }

    handleOrderPlaced(order) {
        // Update analytics
        this.analytics.totalOrders++;
        this.analytics.revenueToday += order.total;
        
        // Update kiosk orders
        const kiosk = this.kiosks.find(k => k.id === order.kioskId);
        if (kiosk) {
            kiosk.ordersToday++;
            kiosk.totalOrders++;
            this.renderKiosks();
        }
        
        this.renderAnalytics();
        this.showNotification(`طلب جديد من الكشك: ${order.kioskName}`, 'success');
    }

    handleKioskError(error) {
        const kiosk = this.kiosks.find(k => k.id === error.kioskId);
        if (kiosk) {
            kiosk.status = 'maintenance';
            this.renderKiosks();
            this.showNotification(`خطأ في الكشك: ${kiosk.name} - ${error.message}`, 'error');
        }
    }

    handleAnalyticsUpdate(analytics) {
        this.analytics = { ...this.analytics, ...analytics };
        this.renderAnalytics();
    }

    // Real-time updates
    startRealTimeUpdates() {
        // Update analytics every 60 seconds
        setInterval(() => {
            this.updateAnalytics();
        }, 60000);
        
        // Check kiosk status every 30 seconds
        setInterval(() => {
            this.checkKioskStatus();
        }, 30000);
        
        // Simulate random orders
        setInterval(() => {
            this.simulateRandomOrder();
        }, 45000);
    }

    updateAnalytics() {
        // Simulate analytics update
        this.analytics.averageOrderValue += (Math.random() - 0.5) * 2;
        this.analytics.completionRate = Math.min(100, this.analytics.completionRate + Math.random() * 0.5);
        this.analytics.customerSatisfaction = Math.min(100, this.analytics.customerSatisfaction + Math.random() * 0.3);
        
        this.renderAnalytics();
    }

    checkKioskStatus() {
        // Randomly change kiosk status
        this.kiosks.forEach(kiosk => {
            if (Math.random() > 0.98) {
                const statuses = ['online', 'offline', 'maintenance'];
                const newStatus = statuses[Math.floor(Math.random() * statuses.length)];
                if (kiosk.status !== newStatus) {
                    kiosk.status = newStatus;
                    kiosk.lastSeen = new Date().toISOString();
                    this.renderKiosks();
                    this.showNotification(`تغير حالة الكشك: ${kiosk.name}`, 'info');
                }
            }
        });
    }

    simulateRandomOrder() {
        // Simulate random order from active kiosks
        const activeKiosks = this.kiosks.filter(k => k.status === 'online');
        if (activeKiosks.length > 0) {
            const kiosk = activeKiosks[Math.floor(Math.random() * activeKiosks.length)];
            const orderValue = Math.floor(Math.random() * 100) + 20;
            
            kiosk.ordersToday++;
            kiosk.totalOrders++;
            
            this.analytics.totalOrders++;
            this.analytics.revenueToday += orderValue;
            
            this.renderKiosks();
            this.renderAnalytics();
        }
    }

    startKioskMonitoring(kioskId) {
        // Start monitoring a specific kiosk
        const kiosk = this.kiosks.find(k => k.id === kioskId);
        if (kiosk) {
            kiosk.status = 'online';
            kiosk.lastSeen = new Date().toISOString();
            this.renderKiosks();
            this.showNotification(`بدء مراقبة الكشك: ${kiosk.name}`, 'success');
        }
    }

    // Event Listeners
    setupEventListeners() {
        // Handle keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'k') {
                e.preventDefault();
                this.addKiosk();
            }
            if (e.ctrlKey && e.key === 'i') {
                e.preventDefault();
                this.customizeInterface();
            }
            if (e.ctrlKey && e.key === 'a') {
                e.preventDefault();
                this.viewAnalytics();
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

// Initialize kiosk system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.kioskSystem = new CustomerSelfServiceKiosks();
});

// Make kioskSystem globally accessible
window.kioskSystem = kioskSystem;
