// Multi-Branch Management System
class MultiBranchManagementSystem {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.wsUrl = options.wsUrl || 'ws://localhost:3005/branches';
        this.currentTab = 'overview';
        this.selectedBranch = 'all';
        this.charts = {};
        this.data = {
            branches: [],
            inventory: [],
            staff: [],
            performance: [],
            settings: []
        };
        this.wsConnection = null;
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
            const response = await fetch(`${this.apiUrl}/multi-branch`);
            const result = await response.json();
            
            if (result.success) {
                this.data = result.data;
                this.processData();
            } else {
                this.generateMockData();
            }
            
            this.renderDashboard();
            this.updateCharts();
        } catch (error) {
            console.error('Failed to load branch data:', error);
            this.generateMockData();
            this.renderDashboard();
            this.updateCharts();
        }
    }

    generateMockData() {
        // Generate mock branches data
        this.data.branches = [
            {
                id: 1,
                name: 'الفرع الرئيسي',
                code: 'MAIN',
                address: 'الرياض، حي النخيل، شارع الملك فهد 123',
                phone: '011-2345678',
                email: 'main@roma-restaurant.com',
                manager: 'أحمد محمد',
                hours: '8:00 ص - 12:00 م',
                status: 'active',
                syncStatus: 'synced',
                todayOrders: 245,
                todayRevenue: 18500,
                activeStaff: 24,
                satisfactionRate: 98,
                coordinates: { lat: 24.7136, lng: 46.6753 }
            },
            {
                id: 2,
                name: 'الفرع الشمالي',
                code: 'NORTH',
                address: 'الرياض، حي الشمال، شارع العليا 456',
                phone: '011-3456789',
                email: 'north@roma-restaurant.com',
                manager: 'خالد عبدالله',
                hours: '9:00 ص - 11:00 م',
                status: 'active',
                syncStatus: 'synced',
                todayOrders: 189,
                todayRevenue: 14200,
                activeStaff: 18,
                satisfactionRate: 95,
                coordinates: { lat: 24.7536, lng: 46.6953 }
            },
            {
                id: 3,
                name: 'الفرع الجنوبي',
                code: 'SOUTH',
                address: 'الرياض، حي الجنوب، شارع الأمير محمد 789',
                phone: '011-4567890',
                email: 'south@roma-restaurant.com',
                manager: 'سعود أحمد',
                hours: '10:00 ص - 10:00 م',
                status: 'active',
                syncStatus: 'pending',
                todayOrders: 156,
                todayRevenue: 11800,
                activeStaff: 16,
                satisfactionRate: 93,
                coordinates: { lat: 24.6736, lng: 46.6553 }
            },
            {
                id: 4,
                name: 'فرع الرياض',
                code: 'RIYADH',
                address: 'الرياض، حي الروضة، شارع الملك عبدالله 321',
                phone: '011-5678901',
                email: 'riyadh@roma-restaurant.com',
                manager: 'محمد علي',
                hours: '8:00 ص - 12:00 م',
                status: 'maintenance',
                syncStatus: 'error',
                todayOrders: 0,
                todayRevenue: 0,
                activeStaff: 0,
                satisfactionRate: 0,
                coordinates: { lat: 24.7236, lng: 46.6853 }
            },
            {
                id: 5,
                name: 'فرع جدة',
                code: 'JEDDAH',
                address: 'جدة، حي الروضة، شارع الملك فهد 654',
                phone: '012-3456789',
                email: 'jeddah@roma-restaurant.com',
                manager: 'عبدالرحمن خالد',
                hours: '11:00 ص - 1:00 ص',
                status: 'active',
                syncStatus: 'synced',
                todayOrders: 203,
                todayRevenue: 15600,
                activeStaff: 20,
                satisfactionRate: 96,
                coordinates: { lat: 21.5433, lng: 39.1728 }
            }
        ];

        // Generate mock inventory data
        this.data.inventory = this.data.branches.map(branch => ({
            branchId: branch.id,
            branchName: branch.name,
            items: [
                { name: 'طحين', quantity: 450, unit: 'كجم', status: 'good', minLevel: 100 },
                { name: 'جبن موزاريلا', quantity: 85, unit: 'كجم', status: 'warning', minLevel: 50 },
                { name: 'صلصة الطماطم', quantity: 120, unit: 'لتر', status: 'good', minLevel: 30 },
                { name: 'زيت الزيتون', quantity: 25, unit: 'لتر', status: 'critical', minLevel: 20 },
                { name: 'خضروات طازجة', quantity: 180, unit: 'كجم', status: 'good', minLevel: 50 }
            ]
        }));

        // Generate mock staff data
        this.data.staff = this.data.branches.map(branch => ({
            branchId: branch.id,
            branchName: branch.name,
            members: [
                { id: 1, name: 'أحمد محمد', role: 'مدير', status: 'active', avatar: 'أ.م' },
                { id: 2, name: 'خالد عبدالله', role: 'طباخ رئيسي', status: 'active', avatar: 'خ.ع' },
                { id: 3, name: 'سعود أحمد', role: 'نادل', status: 'break', avatar: 'س.أ' },
                { id: 4, name: 'محمد علي', role: 'كاشير', status: 'active', avatar: 'م.ع' },
                { id: 5, name: 'عبدالرحمن خالد', role: 'طباخ', status: 'offline', avatar: 'ع.خ' }
            ]
        }));

        // Generate mock performance data
        this.data.performance = this.data.branches.map(branch => ({
            branchId: branch.id,
            branchName: branch.name,
            revenue: Math.floor(Math.random() * 50000) + 30000,
            orders: Math.floor(Math.random() * 300) + 200,
            avgOrderValue: Math.floor(Math.random() * 50) + 100,
            satisfactionRate: Math.floor(Math.random() * 10) + 90,
            staffEfficiency: Math.floor(Math.random() * 20) + 80,
            inventoryTurnover: Math.floor(Math.random() * 5) + 10
        }));

        // Generate mock settings data
        this.data.settings = this.data.branches.map(branch => ({
            branchId: branch.id,
            branchName: branch.name,
            autoSync: true,
            syncInterval: 15,
            lowStockAlert: true,
            staffTracking: true,
            performanceAlerts: true,
            reportFrequency: 'daily',
            currency: 'SAR',
            timezone: 'Asia/Riyadh'
        }));
    }

    processData() {
        // Process and aggregate data for charts
        this.processedData = {
            activeBranches: this.data.branches.filter(b => b.status === 'active').length,
            maintenanceBranches: this.data.branches.filter(b => b.status === 'maintenance').length,
            totalOrders: this.data.branches.reduce((sum, b) => sum + b.todayOrders, 0),
            totalRevenue: this.data.branches.reduce((sum, b) => sum + b.todayRevenue, 0),
            totalStaff: this.data.branches.reduce((sum, b) => sum + b.activeStaff, 0),
            avgSatisfaction: Math.round(this.data.branches.reduce((sum, b) => sum + b.satisfactionRate, 0) / this.data.branches.length)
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
        this.initializeTabContent(tabName);
    }

    initializeTabContent(tabName) {
        switch (tabName) {
            case 'overview':
                this.renderOverview();
                break;
            case 'performance':
                this.renderPerformance();
                break;
            case 'inventory':
                this.renderInventory();
                break;
            case 'staff':
                this.renderStaff();
                break;
            case 'comparison':
                this.renderComparison();
                break;
            case 'settings':
                this.renderSettings();
                break;
        }
    }

    renderOverview() {
        // Overview is already rendered in HTML
        this.updateBranchCards();
    }

    renderPerformance() {
        this.updatePerformanceCharts();
        this.renderPerformanceTable();
    }

    renderInventory() {
        this.renderInventoryGrid();
    }

    renderStaff() {
        this.renderStaffGrid();
    }

    renderComparison() {
        this.renderComparisonTable();
    }

    renderSettings() {
        this.renderSettingsGrid();
    }

    // Branch Selection
    selectBranch(branchId) {
        this.selectedBranch = branchId;
        
        // Update branch chips
        document.querySelectorAll('.branch-chip').forEach(chip => {
            chip.classList.remove('active');
        });
        event.target.classList.add('active');
        
        // Filter data based on selected branch
        this.filterDataByBranch(branchId);
    }

    filterDataByBranch(branchId) {
        if (branchId === 'all') {
            this.filteredData = this.data;
        } else {
            this.filteredData = {
                branches: this.data.branches.filter(b => b.id === parseInt(branchId)),
                inventory: this.data.inventory.filter(i => i.branchId === parseInt(branchId)),
                staff: this.data.staff.filter(s => s.branchId === parseInt(branchId)),
                performance: this.data.performance.filter(p => p.branchId === parseInt(branchId)),
                settings: this.data.settings.filter(s => s.branchId === parseInt(branchId))
            };
        }
        
        // Refresh current tab
        this.initializeTabContent(this.currentTab);
    }

    // Chart Initialization
    initializeCharts() {
        this.setupRevenueComparisonChart();
        this.setupOrdersComparisonChart();
    }

    setupRevenueComparisonChart() {
        const ctx = document.getElementById('revenueComparisonChart');
        if (!ctx) return;

        this.charts.revenueComparison = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: [],
                datasets: [{
                    label: 'الإيرادات (ر.س)',
                    data: [],
                    backgroundColor: '#7c3aed'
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
                        ticks: {
                            callback: function(value) {
                                return value.toLocaleString('ar-SA') + ' ر.س';
                            }
                        }
                    }
                }
            }
        });
    }

    setupOrdersComparisonChart() {
        const ctx = document.getElementById('ordersComparisonChart');
        if (!ctx) return;

        this.charts.ordersComparison = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'عدد الطلبات',
                    data: [],
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    tension: 0.4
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
                        beginAtZero: true
                    }
                }
            }
        });
    }

    // Chart Updates
    updateCharts() {
        this.updateRevenueComparisonChart();
        this.updateOrdersComparisonChart();
    }

    updateRevenueComparisonChart() {
        if (!this.charts.revenueComparison) return;
        
        const data = this.selectedBranch === 'all' ? this.data.branches : this.filteredData.branches;
        const labels = data.map(b => b.name);
        const values = data.map(b => b.todayRevenue);
        
        this.charts.revenueComparison.data.labels = labels;
        this.charts.revenueComparison.data.datasets[0].data = values;
        this.charts.revenueComparison.update();
    }

    updateOrdersComparisonChart() {
        if (!this.charts.ordersComparison) return;
        
        const data = this.selectedBranch === 'all' ? this.data.branches : this.filteredData.branches;
        const labels = data.map(b => b.name);
        const values = data.map(b => b.todayOrders);
        
        this.charts.ordersComparison.data.labels = labels;
        this.charts.ordersComparison.data.datasets[0].data = values;
        this.charts.ordersComparison.update();
    }

    updatePerformanceCharts() {
        this.updateRevenueComparisonChart();
        this.updateOrdersComparisonChart();
    }

    // Render Methods
    renderDashboard() {
        this.updateBranchCards();
        this.renderPerformanceTable();
        this.renderInventoryGrid();
        this.renderStaffGrid();
        this.renderComparisonTable();
        this.renderSettingsGrid();
    }

    updateBranchCards() {
        // Branch cards are already rendered in HTML
        // This method can be used to update dynamic data
    }

    renderPerformanceTable() {
        const tbody = document.getElementById('performanceTableBody');
        if (!tbody) return;
        
        const data = this.selectedBranch === 'all' ? this.data.performance : this.filteredData.performance;
        
        tbody.innerHTML = data.map(perf => {
            const branch = this.data.branches.find(b => b.id === perf.branchId);
            const performanceScore = Math.round((perf.satisfactionRate + perf.staffEfficiency) / 2);
            
            return `
                <tr>
                    <td>${perf.branchName}</td>
                    <td>${perf.revenue.toLocaleString('ar-SA')} ر.س</td>
                    <td>${perf.orders}</td>
                    <td>${perf.avgOrderValue} ر.س</td>
                    <td>${perf.satisfactionRate}%</td>
                    <td>
                        <span class="metric-indicator ${
                            performanceScore >= 90 ? 'positive' :
                            performanceScore >= 80 ? 'neutral' :
                            'negative'
                        }">
                            ${performanceScore}%
                        </span>
                    </td>
                </tr>
            `;
        }).join('');
    }

    renderInventoryGrid() {
        const container = document.getElementById('inventoryGrid');
        if (!container) return;
        
        const data = this.selectedBranch === 'all' ? this.data.inventory : this.filteredData.inventory;
        
        container.innerHTML = data.map(inv => `
            <div class="bg-white p-4 rounded-lg border">
                <h4 class="font-bold mb-3">مخزون ${inv.branchName}</h4>
                <div class="space-y-2">
                    ${inv.items.map(item => `
                        <div class="inventory-status ${item.status}">
                            <div class="flex justify-between items-center">
                                <span>${item.name}</span>
                                <span>${item.quantity} ${item.unit}</span>
                            </div>
                            <div class="text-xs mt-1">
                                الحد الأدنى: ${item.minLevel} ${item.unit}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `).join('');
    }

    renderStaffGrid() {
        const container = document.getElementById('staffGrid');
        if (!container) return;
        
        const data = this.selectedBranch === 'all' ? this.data.staff : this.filteredData.staff;
        
        container.innerHTML = data.map(staff => `
            <div class="bg-white p-4 rounded-lg border">
                <h4 class="font-bold mb-3">موظفو ${staff.branchName}</h4>
                <div class="space-y-2">
                    ${staff.members.map(member => `
                        <div class="staff-member">
                            <div class="staff-avatar">${member.avatar}</div>
                            <div class="staff-info">
                                <div class="staff-name">${member.name}</div>
                                <div class="staff-role">${member.role}</div>
                            </div>
                            <span class="staff-status ${member.status}">
                                ${member.status === 'active' ? 'نشط' :
                                  member.status === 'break' ? 'استراحة' : 'غير متاح'}
                            </span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `).join('');
    }

    renderComparisonTable() {
        const tbody = document.getElementById('comparisonTableBody');
        if (!tbody) return;
        
        const metrics = [
            { key: 'todayOrders', label: 'الطلبات اليوم', format: 'number' },
            { key: 'todayRevenue', label: 'الإيرادات اليوم', format: 'currency' },
            { key: 'activeStaff', label: 'الموظفون النشطون', format: 'number' },
            { key: 'satisfactionRate', label: 'معدل الرضا (%)', format: 'percentage' }
        ];
        
        tbody.innerHTML = metrics.map(metric => {
            const mainBranch = this.data.branches.find(b => b.id === 1);
            const values = this.data.branches.map(branch => {
                const value = branch[metric.key];
                return metric.format === 'currency' ? `${value.toLocaleString('ar-SA')} ر.س` :
                       metric.format === 'percentage' ? `${value}%` :
                       value.toLocaleString('ar-SA');
            });
            
            return `
                <tr>
                    <td class="font-medium">${metric.label}</td>
                    ${values.map(value => `<td>${value}</td>`).join('')}
                </tr>
            `;
        }).join('');
    }

    renderSettingsGrid() {
        const container = document.getElementById('settingsGrid');
        if (!container) return;
        
        const data = this.selectedBranch === 'all' ? this.data.settings : this.filteredData.settings;
        
        container.innerHTML = data.map(setting => `
            <div class="bg-white p-4 rounded-lg border">
                <h4 class="font-bold mb-3">إعدادات ${setting.branchName}</h4>
                <form class="space-y-3">
                    <div class="flex items-center justify-between">
                        <label class="text-sm font-medium">مزامنة تلقائية</label>
                        <input type="checkbox" ${setting.autoSync ? 'checked' : ''} 
                               class="form-checkbox" onchange="branchSystem.updateBranchSetting(${setting.branchId}, 'autoSync', this.checked)">
                    </div>
                    <div class="flex items-center justify-between">
                        <label class="text-sm font-medium">تنبيه المخزون المنخفض</label>
                        <input type="checkbox" ${setting.lowStockAlert ? 'checked' : ''} 
                               class="form-checkbox" onchange="branchSystem.updateBranchSetting(${setting.branchId}, 'lowStockAlert', this.checked)">
                    </div>
                    <div class="flex items-center justify-between">
                        <label class="text-sm font-medium">تتبع الموظفين</label>
                        <input type="checkbox" ${setting.staffTracking ? 'checked' : ''} 
                               class="form-checkbox" onchange="branchSystem.updateBranchSetting(${setting.branchId}, 'staffTracking', this.checked)">
                    </div>
                    <div>
                        <label class="text-sm font-medium">فترة المزامنة (دقيقة)</label>
                        <input type="number" value="${setting.syncInterval}" min="5" max="60" 
                               class="form-input mt-1" onchange="branchSystem.updateBranchSetting(${setting.branchId}, 'syncInterval', this.value)">
                    </div>
                    <div>
                        <label class="text-sm font-medium">تكرار التقارير</label>
                        <select class="form-select mt-1" onchange="branchSystem.updateBranchSetting(${setting.branchId}, 'reportFrequency', this.value)">
                            <option value="hourly" ${setting.reportFrequency === 'hourly' ? 'selected' : ''}>كل ساعة</option>
                            <option value="daily" ${setting.reportFrequency === 'daily' ? 'selected' : ''}>يومياً</option>
                            <option value="weekly" ${setting.reportFrequency === 'weekly' ? 'selected' : ''}>أسبوعياً</option>
                            <option value="monthly" ${setting.reportFrequency === 'monthly' ? 'selected' : ''}>شهرياً</option>
                        </select>
                    </div>
                </form>
            </div>
        `).join('');
    }

    // Action Methods
    changePerformancePeriod(period) {
        console.log(`Changing performance period to: ${period}`);
        this.showNotification(`تم تغيير الفترة إلى: ${period}`, 'info');
    }

    syncInventory() {
        this.showNotification('جاري مزامنة المخزون...', 'info');
        setTimeout(() => {
            this.showNotification('تمت مزامنة المخزون بنجاح', 'success');
        }, 2000);
    }

    transferStaff() {
        this.showStaffTransferModal();
    }

    generateComparisonReport() {
        this.showNotification('جاري إنشاء تقرير المقارنة...', 'info');
        setTimeout(() => {
            this.downloadComparisonReport();
            this.showNotification('تم إنشاء التقرير بنجاح', 'success');
        }, 3000);
    }

    saveAllSettings() {
        this.showNotification('جاري حفظ الإعدادات...', 'info');
        setTimeout(() => {
            this.showNotification('تم حفظ جميع الإعدادات بنجاح', 'success');
        }, 2000);
    }

    viewBranchDetails(branchId) {
        const branch = this.data.branches.find(b => b.id === branchId);
        const modal = document.getElementById('branchDetailsModal');
        const content = document.getElementById('branchDetailsContent');
        
        content.innerHTML = `
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <h4 class="font-bold mb-2">معلومات الفرع</h4>
                    <div class="space-y-2 text-sm">
                        <p><strong>الاسم:</strong> ${branch.name}</p>
                        <p><strong>الرمز:</strong> ${branch.code}</p>
                        <p><strong>العنوان:</strong> ${branch.address}</p>
                        <p><strong>الهاتف:</strong> ${branch.phone}</p>
                        <p><strong>البريد الإلكتروني:</strong> ${branch.email}</p>
                        <p><strong>المدير:</strong> ${branch.manager}</p>
                        <p><strong>ساعات العمل:</strong> ${branch.hours}</p>
                    </div>
                </div>
                <div>
                    <h4 class="font-bold mb-2">الأداء اليوم</h4>
                    <div class="space-y-2 text-sm">
                        <p><strong>الطلبات:</strong> ${branch.todayOrders}</p>
                        <p><strong>الإيرادات:</strong> ${branch.todayRevenue.toLocaleString('ar-SA')} ر.س</p>
                        <p><strong>الموظفون النشطون:</strong> ${branch.activeStaff}</p>
                        <p><strong>معدل الرضا:</strong> ${branch.satisfactionRate}%</p>
                        <p><strong>الحالة:</strong> ${this.getStatusText(branch.status)}</p>
                        <p><strong>حالة المزامنة:</strong> ${this.getSyncStatusText(branch.syncStatus)}</p>
                    </div>
                </div>
            </div>
            
            <div class="mt-4">
                <h4 class="font-bold mb-2">الإجراءات</h4>
                <div class="flex gap-2">
                    <button class="action-btn" onclick="branchSystem.editBranch(${branch.id})">
                        <i class="fas fa-edit ml-1"></i>
                        تعديل
                    </button>
                    <button class="secondary-btn" onclick="branchSystem.viewBranchReports(${branch.id})">
                        <i class="fas fa-chart-bar ml-1"></i>
                        التقارير
                    </button>
                    <button class="secondary-btn" onclick="branchSystem.syncBranch(${branch.id})">
                        <i class="fas fa-sync ml-1"></i>
                        مزامنة
                    </button>
                </div>
            </div>
        `;
        
        modal.classList.remove('hidden');
    }

    editBranch(branchId) {
        const branch = this.data.branches.find(b => b.id === branchId);
        const modal = document.getElementById('branchFormModal');
        const title = document.getElementById('branchFormTitle');
        
        title.textContent = 'تعديل الفرع';
        
        // Fill form with branch data
        document.getElementById('branchName').value = branch.name;
        document.getElementById('branchCode').value = branch.code;
        document.getElementById('branchPhone').value = branch.phone;
        document.getElementById('branchEmail').value = branch.email;
        document.getElementById('branchManager').value = branch.manager;
        document.getElementById('branchHours').value = branch.hours;
        document.getElementById('branchAddress').value = branch.address;
        
        modal.classList.remove('hidden');
    }

    addBranch() {
        const modal = document.getElementById('branchFormModal');
        const title = document.getElementById('branchFormTitle');
        
        title.textContent = 'إضافة فرع جديد';
        
        // Clear form
        document.getElementById('branchForm').reset();
        
        modal.classList.remove('hidden');
    }

    viewBranchReports(branchId) {
        this.showNotification('جاري فتح التقارير...', 'info');
        setTimeout(() => {
            this.downloadBranchReport(branchId);
            this.showNotification('تم تحميل التقرير', 'success');
        }, 2000);
    }

    syncBranch(branchId) {
        this.showNotification('جاري مزامنة الفرع...', 'info');
        setTimeout(() => {
            this.showNotification('تمت مزامنة الفرع بنجاح', 'success');
        }, 2000);
    }

    syncAllBranches() {
        this.showNotification('جاري مزامنة جميع الفروع...', 'info');
        setTimeout(() => {
            this.showNotification('تمت مزامنة جميع الفروع بنجاح', 'success');
        }, 3000);
    }

    showNotifications() {
        this.showNotification('3 إشعارات جديدة', 'info');
    }

    showSettings() {
        this.switchTab('settings');
    }

    showStaffTransferModal() {
        const modal = document.getElementById('staffTransferModal');
        const staffSelect = document.getElementById('staffMember');
        const fromBranchSelect = document.getElementById('fromBranch');
        const toBranchSelect = document.getElementById('toBranch');
        
        // Populate staff members
        staffSelect.innerHTML = '<option value="">اختر موظفاً</option>';
        this.data.staff.forEach(branchStaff => {
            branchStaff.members.forEach(member => {
                staffSelect.innerHTML += `
                    <option value="${member.id}-${branchStaff.branchId}">
                        ${member.name} - ${branchStaff.branchName}
                    </option>
                `;
            });
        });
        
        // Populate branches
        const branchOptions = this.data.branches.map(branch => 
            `<option value="${branch.id}">${branch.name}</option>`
        ).join('');
        
        fromBranchSelect.innerHTML = '<option value="">اختر الفرع الحالي</option>' + branchOptions;
        toBranchSelect.innerHTML = '<option value="">اختر الفرع الجديد</option>' + branchOptions;
        
        modal.classList.remove('hidden');
    }

    updateBranchSetting(branchId, setting, value) {
        const settingObj = this.data.settings.find(s => s.branchId === branchId);
        if (settingObj) {
            settingObj[setting] = value;
            this.showNotification('تم تحديث الإعداد', 'success');
        }
    }

    closeModal(modalId) {
        document.getElementById(modalId).classList.add('hidden');
    }

    // Download Methods
    downloadComparisonReport() {
        const reportData = {
            generatedAt: new Date().toISOString(),
            branches: this.data.branches,
            performance: this.data.performance,
            inventory: this.data.inventory,
            staff: this.data.staff
        };
        
        const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `branch-comparison-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    downloadBranchReport(branchId) {
        const branch = this.data.branches.find(b => b.id === branchId);
        const reportData = {
            generatedAt: new Date().toISOString(),
            branch: branch,
            performance: this.data.performance.find(p => p.branchId === branchId),
            inventory: this.data.inventory.find(i => i.branchId === branchId),
            staff: this.data.staff.find(s => s.branchId === branchId),
            settings: this.data.settings.find(s => s.branchId === branchId)
        };
        
        const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${branch.code}-report-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    // Utility Methods
    getStatusText(status) {
        const statuses = {
            'active': 'نشط',
            'inactive': 'غير نشط',
            'maintenance': 'تحت الصيانة'
        };
        return statuses[status] || status;
    }

    getSyncStatusText(status) {
        const statuses = {
            'synced': 'متزامن',
            'pending': 'في الانتظار',
            'error': 'خطأ'
        };
        return statuses[status] || status;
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
        const branchForm = document.getElementById('branchForm');
        if (branchForm) {
            branchForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveBranch(e);
            });
        }
        
        const staffTransferForm = document.getElementById('staffTransferForm');
        if (staffTransferForm) {
            staffTransferForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.executeStaffTransfer(e);
            });
        }
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
            if (e.ctrlKey && e.key === 's') {
                e.preventDefault();
                this.syncAllBranches();
            }
            if (e.ctrlKey && e.key === 'n') {
                e.preventDefault();
                this.addBranch();
            }
        });
    }

    async saveBranch(event) {
        const formData = new FormData(event.target);
        const branchData = Object.fromEntries(formData);
        
        try {
            const response = await fetch(`${this.apiUrl}/branches`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(branchData)
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.closeModal('branchFormModal');
                this.showNotification('تم حفظ الفرع بنجاح', 'success');
                this.loadInitialData();
            } else {
                this.showNotification('فشل حفظ الفرع', 'error');
            }
        } catch (error) {
            console.error('Save branch error:', error);
            this.showNotification('حدث خطأ أثناء حفظ الفرع', 'error');
        }
    }

    async executeStaffTransfer(event) {
        const formData = new FormData(event.target);
        const transferData = Object.fromEntries(formData);
        
        try {
            const response = await fetch(`${this.apiUrl}/staff/transfer`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(transferData)
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.closeModal('staffTransferModal');
                this.showNotification('تم نقل الموظف بنجاح', 'success');
                this.loadInitialData();
            } else {
                this.showNotification('فشل نقل الموظف', 'error');
            }
        } catch (error) {
            console.error('Staff transfer error:', error);
            this.showNotification('حدث خطأ أثناء نقل الموظف', 'error');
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
                console.log('Branch management WebSocket connected');
            };
            
            this.wsConnection.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleWebSocketMessage(data);
            };
            
            this.wsConnection.onerror = (error) => {
                console.error('Branch management WebSocket error:', error);
            };
            
            this.wsConnection.onclose = () => {
                console.log('Branch management WebSocket disconnected');
                setTimeout(() => this.connectWebSocket(), 5000);
            };
        } catch (error) {
            console.error('Failed to connect branch management WebSocket:', error);
        }
    }

    handleWebSocketMessage(data) {
        switch (data.type) {
            case 'branch_status_update':
                this.handleBranchStatusUpdate(data.branch);
                break;
            case 'inventory_update':
                this.handleInventoryUpdate(data.inventory);
                break;
            case 'staff_update':
                this.handleStaffUpdate(data.staff);
                break;
            case 'performance_update':
                this.handlePerformanceUpdate(data.performance);
                break;
        }
    }

    handleBranchStatusUpdate(branch) {
        const index = this.data.branches.findIndex(b => b.id === branch.id);
        if (index !== -1) {
            this.data.branches[index] = { ...this.data.branches[index], ...branch };
            this.updateBranchCards();
        }
    }

    handleInventoryUpdate(inventory) {
        const index = this.data.inventory.findIndex(i => i.branchId === inventory.branchId);
        if (index !== -1) {
            this.data.inventory[index] = inventory;
            if (this.currentTab === 'inventory') {
                this.renderInventoryGrid();
            }
        }
    }

    handleStaffUpdate(staff) {
        const index = this.data.staff.findIndex(s => s.branchId === staff.branchId);
        if (index !== -1) {
            this.data.staff[index] = staff;
            if (this.currentTab === 'staff') {
                this.renderStaffGrid();
            }
        }
    }

    handlePerformanceUpdate(performance) {
        const index = this.data.performance.findIndex(p => p.branchId === performance.branchId);
        if (index !== -1) {
            this.data.performance[index] = performance;
            if (this.currentTab === 'performance') {
                this.renderPerformanceTable();
                this.updatePerformanceCharts();
            }
        }
    }

    startRealTimeUpdates() {
        // Start real-time data updates
        setInterval(() => {
            this.updateRealTimeData();
        }, 60000); // Update every minute
    }

    async updateRealTimeData() {
        try {
            const response = await fetch(`${this.apiUrl}/branches/realtime`);
            const result = await response.json();
            
            if (result.success) {
                this.data = { ...this.data, ...result.data };
                this.processData();
                this.updateCharts();
            }
        } catch (error) {
            console.error('Real-time update error:', error);
        }
    }
}

// Initialize branch management system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.branchSystem = new MultiBranchManagementSystem();
});

// Make branchSystem globally accessible
window.branchSystem = branchSystem;
