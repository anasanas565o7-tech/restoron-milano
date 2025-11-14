// Franchise Management System
class FranchiseManagementSystem {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.wsUrl = options.wsUrl || 'ws://localhost:3005/franchise';
        this.locations = [];
        this.agreements = [];
        this.analytics = {};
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
            const response = await fetch(`${this.apiUrl}/franchise-management-system`);
            const result = await response.json();
            
            if (result.success) {
                this.locations = result.data.locations;
                this.agreements = result.data.agreements;
                this.analytics = result.data.analytics;
                this.renderDashboard();
            } else {
                this.generateMockData();
            }
        } catch (error) {
            console.error('Failed to load franchise management data:', error);
            this.generateMockData();
        }
    }

    generateMockData() {
        // Generate mock franchise locations
        this.locations = [
            {
                id: 1,
                name: 'فرع الدار البيضاء - حي المعاريف',
                address: 'شارع الحسن الثاني، حي المعاريف',
                city: 'الدار البيضاء',
                phone: '+212 5 22 123 456',
                email: 'casablanca@milano-restaurant.ma',
                manager: 'أحمد محمد',
                area: 450,
                employees: 25,
                openingDate: '2023-01-15',
                status: 'active',
                statusTitle: 'نشط',
                revenue: 1250000,
                orders: 3420,
                rating: 4.8,
                performance: 92,
                lastUpdated: '2024-01-15T10:30:00'
            },
            {
                id: 2,
                name: 'فرع الرباط - حي أكدال',
                address: 'شارع محمد الخامس، حي أكدال',
                city: 'الرباط',
                phone: '+212 5 37 234 567',
                email: 'rabat@milano-restaurant.ma',
                manager: 'خالد العلي',
                area: 380,
                employees: 20,
                openingDate: '2023-03-20',
                status: 'active',
                statusTitle: 'نشط',
                revenue: 980000,
                orders: 2890,
                rating: 4.6,
                performance: 88,
                lastUpdated: '2024-01-15T10:30:00'
            },
            {
                id: 3,
                name: 'فرع مراكش - حي جليز',
                address: 'شارع محمد السادس، حي جليز',
                city: 'مراكش',
                phone: '+212 5 24 345 678',
                email: 'marrakech@milano-restaurant.ma',
                manager: 'سعد Abdullah',
                area: 320,
                employees: 18,
                openingDate: '2023-06-10',
                status: 'active',
                statusTitle: 'نشط',
                revenue: 760000,
                orders: 2150,
                rating: 4.7,
                performance: 85,
                lastUpdated: '2024-01-15T10:30:00'
            },
            {
                id: 4,
                name: 'فرع طنجة - المدينة القديمة',
                address: 'شارع إسبانيا، المدينة القديمة',
                city: 'طنجة',
                phone: '+212 5 39 456 789',
                email: 'tangier@milano-restaurant.ma',
                manager: 'عبدالرحمن سالم',
                area: 280,
                employees: 15,
                openingDate: '2023-08-25',
                status: 'pending',
                statusTitle: 'قيد الإنشاء',
                revenue: 0,
                orders: 0,
                rating: 0,
                performance: 0,
                lastUpdated: '2024-01-15T10:30:00'
            },
            {
                id: 5,
                name: 'فرع فاس - حي البلاط',
                address: 'شارع الحسن الثاني، حي البلاط',
                city: 'فاس',
                phone: '+212 5 35 567 890',
                email: 'fes@milano-restaurant.ma',
                manager: 'محمد إبراهيم',
                area: 400,
                employees: 22,
                openingDate: '2023-11-05',
                status: 'active',
                statusTitle: 'نشط',
                revenue: 890000,
                orders: 2670,
                rating: 4.9,
                performance: 90,
                lastUpdated: '2024-01-15T10:30:00'
            },
            {
                id: 6,
                name: 'فرع أكادير - حي تالبرجت',
                address: 'شارع محمد الخامس، حي تالبرجت',
                city: 'أكادير',
                phone: '+212 5 28 678 901',
                email: 'agadir@milano-restaurant.ma',
                manager: 'يوسف أحمد',
                area: 250,
                employees: 12,
                openingDate: '2024-02-15',
                status: 'pending',
                statusTitle: 'قيد الإنشاء',
                revenue: 0,
                orders: 0,
                rating: 0,
                performance: 0,
                lastUpdated: '2024-01-15T10:30:00'
            }
        ];

        // Generate mock franchise agreements
        this.agreements = [
            {
                id: 1,
                number: 'FR-2023-001',
                partner: 'شركة الأفق للتجارة',
                locationId: 1,
                locationName: 'فرع الرياض - حي النخيل',
                type: 'standard',
                typeTitle: 'اتفاقية قياسية',
                startDate: '2023-01-01',
                endDate: '2025-12-31',
                fee: 500000,
                revenueShare: 8,
                minRevenue: 100000,
                status: 'active',
                statusTitle: 'نشطة',
                terms: 'اتفاقية امتياز تجاري قياسية لمدة 3 سنوات',
                lastUpdated: '2024-01-15T10:30:00'
            },
            {
                id: 2,
                number: 'FR-2023-002',
                partner: 'مجموعة النخيل الاستثمارية',
                locationId: 2,
                locationName: 'فرع جدة - البحر الأحمر',
                type: 'premium',
                typeTitle: 'اتفاقية متميزة',
                startDate: '2023-03-15',
                endDate: '2026-03-14',
                fee: 750000,
                revenueShare: 6,
                minRevenue: 150000,
                status: 'active',
                statusTitle: 'نشطة',
                terms: 'اتفاقية امتياز تجاري متميزة مع دعم تسويقي',
                lastUpdated: '2024-01-15T10:30:00'
            },
            {
                id: 3,
                number: 'FR-2023-003',
                partner: 'شركة الشرق للتنمية',
                locationId: 3,
                locationName: 'فرع الدمام - الشاطئ الشرقي',
                type: 'regional',
                typeTitle: 'اتفاقية إقليمية',
                startDate: '2023-06-01',
                endDate: '2025-05-31',
                fee: 600000,
                revenueShare: 7,
                minRevenue: 120000,
                status: 'active',
                statusTitle: 'نشطة',
                terms: 'اتفاقية امتياز إقليمية للمنطقة الشرقية',
                lastUpdated: '2024-01-15T10:30:00'
            },
            {
                id: 4,
                number: 'FR-2023-004',
                partner: 'شركة المستقبل الاستثمارية',
                locationId: 4,
                locationName: 'فرع الخبر - اليرموك',
                type: 'standard',
                typeTitle: 'اتفاقية قياسية',
                startDate: '2023-08-01',
                endDate: '2025-07-31',
                fee: 450000,
                revenueShare: 8,
                minRevenue: 90000,
                status: 'expiring',
                statusTitle: 'تنتهي قريباً',
                terms: 'اتفاقية امتياز تجاري قياسية',
                lastUpdated: '2024-01-15T10:30:00'
            },
            {
                id: 5,
                number: 'FR-2023-005',
                partner: 'شركة الحرمين للتجارة',
                locationId: 5,
                locationName: 'فرع المدينة المنورة - المركز',
                type: 'premium',
                typeTitle: 'اتفاقية متميزة',
                startDate: '2023-11-01',
                endDate: '2026-10-31',
                fee: 800000,
                revenueShare: 5,
                minRevenue: 180000,
                status: 'active',
                statusTitle: 'نشطة',
                terms: 'اتفاقية امتياز تجاري متميزة مع امتيازات خاصة',
                lastUpdated: '2024-01-15T10:30:00'
            }
        ];

        // Generate mock analytics
        this.analytics = {
            totalLocations: 24,
            activeLocations: 18,
            pendingLocations: 3,
            suspendedLocations: 3,
            totalAgreements: 18,
            activeAgreements: 15,
            expiringAgreements: 2,
            expiredAgreements: 1,
            totalRevenue: 388000,
            averageRevenue: 21555,
            growthRate: 92,
            averageRating: 4.8,
            totalEmployees: 112,
            totalArea: 2080,
            franchiseValue: 12500000,
            projectedRevenue: 450000,
            marketShare: 12.5
        };

        this.renderDashboard();
    }

    // Dashboard Rendering
    renderDashboard() {
        this.renderLocations();
        this.renderAgreements();
        this.renderAnalytics();
    }

    renderLocations() {
        const container = document.getElementById('locationsGrid');
        
        container.innerHTML = this.locations.map(location => `
            <div class="location-card">
                <div class="location-header">
                    <div class="location-icon">
                        <i class="fas fa-store"></i>
                    </div>
                    <div class="location-info">
                        <h4 class="location-name">${location.name}</h4>
                        <p class="location-address">${location.address}</p>
                    </div>
                </div>
                
                <div class="location-stats">
                    <div class="location-stat">
                        <span class="location-stat-value">${location.orders}</span>
                        طلبات
                    </div>
                    <div class="location-stat">
                        <span class="location-stat-value">${location.revenue.toLocaleString()}</span>
                        درهم
                    </div>
                    <div class="location-stat">
                        <span class="location-stat-value">${location.rating}</span>
                        تقييم
                    </div>
                </div>
                
                <div class="location-status ${location.status}">
                    <i class="fas fa-circle ml-1"></i>
                    ${location.statusTitle}
                </div>
                
                <div class="location-actions">
                    <button class="location-action-btn view" onclick="franchiseSystem.viewLocation('${location.id}')">
                        <i class="fas fa-eye"></i> عرض
                    </button>
                    <button class="location-action-btn edit" onclick="franchiseSystem.editLocation('${location.id}')">
                        <i class="fas fa-edit"></i> تعديل
                    </button>
                    <button class="location-action-btn report" onclick="franchiseSystem.locationReport('${location.id}')">
                        <i class="fas fa-file-alt"></i> تقرير
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderAgreements() {
        const tbody = document.querySelector('#agreementsTable tbody');
        
        tbody.innerHTML = this.agreements.map(agreement => `
            <tr>
                <td>${agreement.number}</td>
                <td>${agreement.partner}</td>
                <td>${agreement.locationName}</td>
                <td>${this.formatDate(agreement.startDate)}</td>
                <td>${this.formatDate(agreement.endDate)}</td>
                <td>
                    <span class="agreement-status ${agreement.status}">
                        ${agreement.statusTitle}
                    </span>
                </td>
                <td>
                    <div class="flex gap-2">
                        <button class="text-blue-400 hover:text-blue-300" onclick="franchiseSystem.viewAgreement('${agreement.id}')">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="text-green-400 hover:text-green-300" onclick="franchiseSystem.editAgreement('${agreement.id}')">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="text-yellow-400 hover:text-yellow-300" onclick="franchiseSystem.renewAgreement('${agreement.id}')">
                            <i class="fas fa-sync"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    renderAnalytics() {
        const container = document.getElementById('analyticsGrid');
        
        container.innerHTML = `
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-store"></i>
                </div>
                <div class="analytics-value">${this.analytics.totalLocations}</div>
                <div class="analytics-label">إجمالي الفروع</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    3
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-dollar-sign"></i>
                </div>
                <div class="analytics-value">${this.analytics.totalRevenue.toLocaleString()}</div>
                <div class="analytics-label">إجمالي الإيرادات (درهم)</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    15%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-chart-line"></i>
                </div>
                <div class="analytics-value">${this.analytics.growthRate}%</div>
                <div class="analytics-label">معدل النمو</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    8%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-star"></i>
                </div>
                <div class="analytics-value">${this.analytics.averageRating}</div>
                <div class="analytics-label">متوسط التقييم</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    0.2
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-users"></i>
                </div>
                <div class="analytics-value">${this.analytics.totalEmployees}</div>
                <div class="analytics-label">إجمالي الموظفين</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    12
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-chart-pie"></i>
                </div>
                <div class="analytics-value">${this.analytics.marketShare}%</div>
                <div class="analytics-label">حصة السوق</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    2%
                </div>
            </div>
        `;
    }

    // Location Management
    addLocation() {
        this.showModal('locationModal');
        this.setupLocationForm();
    }

    setupLocationForm() {
        const form = document.getElementById('locationForm');
        
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveLocation();
        });
    }

    saveLocation() {
        const formData = {
            name: document.getElementById('locationName').value,
            address: document.getElementById('locationAddress').value,
            city: document.getElementById('locationCity').value,
            phone: document.getElementById('locationPhone').value,
            email: document.getElementById('locationEmail').value,
            manager: document.getElementById('locationManager').value,
            area: parseInt(document.getElementById('locationArea').value),
            employees: parseInt(document.getElementById('locationEmployees').value),
            openingDate: document.getElementById('locationOpeningDate').value,
            notes: document.getElementById('locationNotes').value,
            status: 'pending',
            statusTitle: 'قيد الإنشاء',
            revenue: 0,
            orders: 0,
            rating: 0,
            performance: 0,
            lastUpdated: new Date().toISOString()
        };
        
        const newLocation = {
            id: this.locations.length + 1,
            ...formData
        };
        
        this.locations.push(newLocation);
        
        // Update analytics
        this.analytics.totalLocations++;
        this.analytics.pendingLocations++;
        this.analytics.totalEmployees += formData.employees;
        this.analytics.totalArea += formData.area;
        
        this.renderLocations();
        this.renderAnalytics();
        this.closeModal('locationModal');
        this.showNotification('تم إضافة الفرع بنجاح', 'success');
    }

    viewLocation(locationId) {
        const location = this.locations.find(l => l.id == locationId);
        if (location) {
            this.showNotification(`جاري عرض تفاصيل الفرع: ${location.name}`, 'info');
        }
    }

    editLocation(locationId) {
        const location = this.locations.find(l => l.id == locationId);
        if (location) {
            this.showNotification(`جاري تعديل الفرع: ${location.name}`, 'info');
        }
    }

    locationReport(locationId) {
        const location = this.locations.find(l => l.id == locationId);
        if (location) {
            this.showNotification(`جاري إنشاء تقرير للفرع: ${location.name}`, 'info');
            
            setTimeout(() => {
                const link = document.createElement('a');
                link.href = '#';
                link.download = `${location.name}-report.pdf`;
                link.click();
                this.showNotification('تم إنشاء التقرير بنجاح', 'success');
            }, 2000);
        }
    }

    viewAllLocations() {
        this.showNotification('جاري عرض جميع الفروع...', 'info');
    }

    refreshLocations() {
        this.showNotification('جاري تحديث قائمة الفروع...', 'info');
        this.renderLocations();
    }

    // Agreement Management
    createAgreement() {
        this.showModal('agreementModal');
        this.setupAgreementForm();
    }

    setupAgreementForm() {
        const form = document.getElementById('agreementForm');
        const locationSelect = document.getElementById('agreementLocation');
        
        // Populate location options
        locationSelect.innerHTML = '<option value="">اختر الفرع</option>' +
            this.locations.map(location => 
                `<option value="${location.id}">${location.name}</option>`
            ).join('');
        
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveAgreement();
        });
    }

    saveAgreement() {
        const locationId = parseInt(document.getElementById('agreementLocation').value);
        const location = this.locations.find(l => l.id === locationId);
        
        const formData = {
            number: document.getElementById('agreementNumber').value,
            partner: document.getElementById('agreementPartner').value,
            locationId: locationId,
            locationName: location ? location.name : '',
            type: document.getElementById('agreementType').value,
            typeTitle: this.getAgreementTypeTitle(document.getElementById('agreementType').value),
            startDate: document.getElementById('agreementStartDate').value,
            endDate: document.getElementById('agreementEndDate').value,
            fee: parseFloat(document.getElementById('agreementFee').value),
            revenueShare: parseFloat(document.getElementById('agreementRevenueShare').value),
            minRevenue: parseFloat(document.getElementById('agreementMinRevenue').value) || 0,
            terms: document.getElementById('agreementTerms').value,
            status: 'active',
            statusTitle: 'نشطة',
            lastUpdated: new Date().toISOString()
        };
        
        const newAgreement = {
            id: this.agreements.length + 1,
            ...formData
        };
        
        this.agreements.push(newAgreement);
        
        // Update analytics
        this.analytics.totalAgreements++;
        this.analytics.activeAgreements++;
        
        this.renderAgreements();
        this.renderAnalytics();
        this.closeModal('agreementModal');
        this.showNotification('تم إنشاء الاتفاقية بنجاح', 'success');
    }

    getAgreementTypeTitle(type) {
        const titles = {
            'standard': 'اتفاقية قياسية',
            'premium': 'اتفاقية متميزة',
            'regional': 'اتفاقية إقليمية',
            'master': 'اتفاقية رئيسية'
        };
        return titles[type] || type;
    }

    viewAgreement(agreementId) {
        const agreement = this.agreements.find(a => a.id == agreementId);
        if (agreement) {
            this.showNotification(`جاري عرض الاتفاقية: ${agreement.number}`, 'info');
        }
    }

    editAgreement(agreementId) {
        const agreement = this.agreements.find(a => a.id == agreementId);
        if (agreement) {
            this.showNotification(`جاري تعديل الاتفاقية: ${agreement.number}`, 'info');
        }
    }

    renewAgreement(agreementId) {
        const agreement = this.agreements.find(a => a.id == agreementId);
        if (agreement) {
            this.showNotification(`جاري تجديد الاتفاقية: ${agreement.number}`, 'info');
        }
    }

    manageAgreements() {
        this.showNotification('جاري عرض إدارة الاتفاقيات...', 'info');
    }

    refreshAgreements() {
        this.showNotification('جاري تحديث قائمة الاتفاقيات...', 'info');
        this.renderAgreements();
    }

    // Performance Management
    viewPerformance() {
        this.showNotification('جاري عرض أداء الامتياز...', 'info');
    }

    generateReport() {
        this.showNotification('جاري إنشاء تقرير الأداء...', 'info');
        
        setTimeout(() => {
            const link = document.createElement('a');
            link.href = '#';
            link.download = 'franchise-performance-report.pdf';
            link.click();
            this.showNotification('تم إنشاء التقرير بنجاح', 'success');
        }, 3000);
    }

    // Analytics Management
    refreshAnalytics() {
        this.showNotification('جاري تحديث التحليلات...', 'info');
        this.renderAnalytics();
    }

    exportAnalytics() {
        this.showNotification('جاري تصدير البيانات...', 'info');
        
        setTimeout(() => {
            const link = document.createElement('a');
            link.href = '#';
            link.download = 'franchise-analytics.csv';
            link.click();
            this.showNotification('تم تصدير البيانات بنجاح', 'success');
        }, 2000);
    }

    // Utility Methods
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('ar-SA');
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
            'bg-emerald-500'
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
                console.log('Franchise WebSocket connected');
                this.showNotification('تم الاتصال بنظام إدارة الامتياز', 'success');
            };
            
            this.wsConnection.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleWebSocketMessage(data);
            };
            
            this.wsConnection.onerror = (error) => {
                console.error('Franchise WebSocket error:', error);
            };
            
            this.wsConnection.onclose = () => {
                console.log('Franchise WebSocket disconnected');
                this.showNotification('انقطع الاتصال بنظام إدارة الامتياز', 'warning');
                setTimeout(() => this.connectWebSocket(), 5000);
            };
        } catch (error) {
            console.error('Failed to connect franchise WebSocket:', error);
        }
    }

    handleWebSocketMessage(data) {
        switch (data.type) {
            case 'location_update':
                this.handleLocationUpdate(data.location);
                break;
            case 'agreement_update':
                this.handleAgreementUpdate(data.agreement);
                break;
            case 'performance_update':
                this.handlePerformanceUpdate(data.performance);
                break;
            case 'revenue_update':
                this.handleRevenueUpdate(data.revenue);
                break;
        }
    }

    handleLocationUpdate(location) {
        // Update location data
        const index = this.locations.findIndex(l => l.id === location.id);
        if (index !== -1) {
            this.locations[index] = { ...this.locations[index], ...location };
            this.renderLocations();
        }
        
        this.showNotification(`تحديث الفرع: ${location.name}`, 'info');
    }

    handleAgreementUpdate(agreement) {
        // Update agreement data
        const index = this.agreements.findIndex(a => a.id === agreement.id);
        if (index !== -1) {
            this.agreements[index] = { ...this.agreements[index], ...agreement };
            this.renderAgreements();
        }
        
        this.showNotification(`تحديث الاتفاقية: ${agreement.number}`, 'info');
    }

    handlePerformanceUpdate(performance) {
        // Update performance metrics
        this.analytics = { ...this.analytics, ...performance };
        this.renderAnalytics();
        this.showNotification('تم تحديث مؤشرات الأداء', 'info');
    }

    handleRevenueUpdate(revenue) {
        // Update revenue data
        const location = this.locations.find(l => l.id === revenue.locationId);
        if (location) {
            location.revenue += revenue.amount;
            location.orders += revenue.orders;
            this.renderLocations();
        }
        
        this.analytics.totalRevenue += revenue.amount;
        this.renderAnalytics();
        this.showNotification(`تحديث الإيرادات: ${revenue.amount} درهم`, 'info');
    }

    // Real-time updates
    startRealTimeUpdates() {
        // Update analytics every 60 seconds
        setInterval(() => {
            this.updateAnalytics();
        }, 60000);
        
        // Simulate random location updates
        setInterval(() => {
            this.simulateLocationUpdate();
        }, 45000);
        
        // Simulate random revenue updates
        setInterval(() => {
            this.simulateRevenueUpdate();
        }, 30000);
    }

    updateAnalytics() {
        // Simulate analytics update
        this.analytics.totalRevenue += Math.random() * 1000;
        this.analytics.growthRate = Math.min(100, this.analytics.growthRate + Math.random() * 0.5);
        this.analytics.averageRating = Math.min(5, this.analytics.averageRating + Math.random() * 0.01);
        
        this.renderAnalytics();
    }

    simulateLocationUpdate() {
        // Simulate random location update
        const activeLocations = this.locations.filter(l => l.status === 'active');
        if (activeLocations.length > 0) {
            const randomLocation = activeLocations[Math.floor(Math.random() * activeLocations.length)];
            const orders = Math.floor(Math.random() * 10) + 1;
            const revenue = Math.random() * 500 + 100;
            
            randomLocation.orders += orders;
            randomLocation.revenue += revenue;
            randomLocation.lastUpdated = new Date().toISOString();
            
            this.renderLocations();
        }
    }

    simulateRevenueUpdate() {
        // Simulate random revenue update
        const activeLocations = this.locations.filter(l => l.status === 'active');
        if (activeLocations.length > 0) {
            const randomLocation = activeLocations[Math.floor(Math.random() * activeLocations.length)];
            const revenue = Math.random() * 200 + 50;
            const orders = Math.floor(Math.random() * 5) + 1;
            
            randomLocation.revenue += revenue;
            randomLocation.orders += orders;
            
            this.analytics.totalRevenue += revenue;
            
            this.renderLocations();
            this.renderAnalytics();
        }
    }

    // Event Listeners
    setupEventListeners() {
        // Handle keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'l') {
                e.preventDefault();
                this.addLocation();
            }
            if (e.ctrlKey && e.key === 'a') {
                e.preventDefault();
                this.createAgreement();
            }
            if (e.ctrlKey && e.key === 'r') {
                e.preventDefault();
                this.generateReport();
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

// Initialize franchise management system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.franchiseSystem = new FranchiseManagementSystem();
});

// Make franchiseSystem globally accessible
window.franchiseSystem = franchiseSystem;
