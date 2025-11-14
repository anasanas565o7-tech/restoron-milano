// Advanced Analytics Manager
class AnalyticsManager {
    constructor() {
        this.currentSection = 'overview';
        this.dateRange = 'month';
        this.charts = {};
        this.data = {};
        this.refreshInterval = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadInitialData();
        this.initializeCharts();
        this.startAutoRefresh();
        this.setupRealTimeUpdates();
    }

    setupEventListeners() {
        // Date range selector
        const dateRange = document.getElementById('dateRange');
        if (dateRange) {
            dateRange.addEventListener('change', (e) => {
                this.dateRange = e.target.value;
                this.refreshData();
            });
        }

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch (e.key) {
                    case 'r':
                        e.preventDefault();
                        this.refreshData();
                        break;
                    case 'e':
                        e.preventDefault();
                        this.exportData();
                        break;
                }
            }
        });

        // Window resize for responsive charts
        window.addEventListener('resize', () => {
            this.resizeCharts();
        });
    }

    async loadInitialData() {
        this.showLoading(true);
        
        try {
            // Load all analytics data
            await Promise.all([
                this.loadOverviewData(),
                this.loadSalesData(),
                this.loadCustomerData(),
                this.loadMenuData(),
                this.loadMarketingData(),
                this.loadPerformanceData()
            ]);
            
            this.updateUI();
        } catch (error) {
            console.error('Failed to load initial data:', error);
            this.showError('فشل تحميل البيانات');
        } finally {
            this.showLoading(false);
        }
    }

    async loadOverviewData() {
        try {
            const response = await fetch(`/api/analytics/overview?range=${this.dateRange}`);
            const result = await response.json();
            
            if (result.success) {
                this.data.overview = result.data;
            }
        } catch (error) {
            console.error('Failed to load overview data:', error);
            // Generate mock data for demo
            this.data.overview = this.generateMockOverviewData();
        }
    }

    async loadSalesData() {
        try {
            const response = await fetch(`/api/analytics/sales?range=${this.dateRange}`);
            const result = await response.json();
            
            if (result.success) {
                this.data.sales = result.data;
            }
        } catch (error) {
            console.error('Failed to load sales data:', error);
            this.data.sales = this.generateMockSalesData();
        }
    }

    async loadCustomerData() {
        try {
            const response = await fetch(`/api/analytics/customers?range=${this.dateRange}`);
            const result = await response.json();
            
            if (result.success) {
                this.data.customers = result.data;
            }
        } catch (error) {
            console.error('Failed to load customer data:', error);
            this.data.customers = this.generateMockCustomerData();
        }
    }

    async loadMenuData() {
        try {
            const response = await fetch(`/api/analytics/menu?range=${this.dateRange}`);
            const result = await response.json();
            
            if (result.success) {
                this.data.menu = result.data;
            }
        } catch (error) {
            console.error('Failed to load menu data:', error);
            this.data.menu = this.generateMockMenuData();
        }
    }

    async loadMarketingData() {
        try {
            const response = await fetch(`/api/analytics/marketing?range=${this.dateRange}`);
            const result = await response.json();
            
            if (result.success) {
                this.data.marketing = result.data;
            }
        } catch (error) {
            console.error('Failed to load marketing data:', error);
            this.data.marketing = this.generateMockMarketingData();
        }
    }

    async loadPerformanceData() {
        try {
            const response = await fetch(`/api/analytics/performance?range=${this.dateRange}`);
            const result = await response.json();
            
            if (result.success) {
                this.data.performance = result.data;
            }
        } catch (error) {
            console.error('Failed to load performance data:', error);
            this.data.performance = this.generateMockPerformanceData();
        }
    }

    initializeCharts() {
        // Revenue Chart
        const revenueCtx = document.getElementById('revenueChart');
        if (revenueCtx) {
            this.charts.revenue = new Chart(revenueCtx, {
                type: 'line',
                data: {
                    labels: [],
                    datasets: [{
                        label: 'الإيرادات',
                        data: [],
                        borderColor: 'rgb(147, 51, 234)',
                        backgroundColor: 'rgba(147, 51, 234, 0.1)',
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
                            beginAtZero: true,
                            ticks: {
                                callback: function(value) {
                                    return value + ' ر.س';
                                }
                            }
                        }
                    }
                }
            });
        }

        // Orders Chart
        const ordersCtx = document.getElementById('ordersChart');
        if (ordersCtx) {
            this.charts.orders = new Chart(ordersCtx, {
                type: 'bar',
                data: {
                    labels: [],
                    datasets: [{
                        label: 'الطلبات',
                        data: [],
                        backgroundColor: 'rgba(59, 130, 246, 0.8)'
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

        // Category Chart
        const categoryCtx = document.getElementById('categoryChart');
        if (categoryCtx) {
            this.charts.category = new Chart(categoryCtx, {
                type: 'doughnut',
                data: {
                    labels: [],
                    datasets: [{
                        data: [],
                        backgroundColor: [
                            'rgba(147, 51, 234, 0.8)',
                            'rgba(59, 130, 246, 0.8)',
                            'rgba(16, 185, 129, 0.8)',
                            'rgba(251, 146, 60, 0.8)',
                            'rgba(244, 63, 94, 0.8)'
                        ]
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom'
                        }
                    }
                }
            });
        }

        // Payment Methods Chart
        const paymentCtx = document.getElementById('paymentChart');
        if (paymentCtx) {
            this.charts.payment = new Chart(paymentCtx, {
                type: 'pie',
                data: {
                    labels: [],
                    datasets: [{
                        data: [],
                        backgroundColor: [
                            'rgba(147, 51, 234, 0.8)',
                            'rgba(59, 130, 246, 0.8)',
                            'rgba(16, 185, 129, 0.8)',
                            'rgba(251, 146, 60, 0.8)'
                        ]
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom'
                        }
                    }
                }
            });
        }

        // Customer Growth Chart
        const customerGrowthCtx = document.getElementById('customerGrowthChart');
        if (customerGrowthCtx) {
            this.charts.customerGrowth = new Chart(customerGrowthCtx, {
                type: 'line',
                data: {
                    labels: [],
                    datasets: [{
                        label: 'العملاء الجدد',
                        data: [],
                        borderColor: 'rgb(16, 185, 129)',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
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
    }

    updateUI() {
        this.updateKPIs();
        this.updateCharts();
        this.updateTables();
        this.updateMetrics();
    }

    updateKPIs() {
        if (this.data.overview) {
            this.animateValue('totalRevenue', 0, this.data.overview.totalRevenue, 2000, ' ر.س');
            this.animateValue('totalOrders', 0, this.data.overview.totalOrders, 2000);
            this.animateValue('newCustomers', 0, this.data.overview.newCustomers, 2000);
            this.animateValue('conversionRate', 0, this.data.overview.conversionRate, 2000, '%');
        }
    }

    updateCharts() {
        // Update Revenue Chart
        if (this.charts.revenue && this.data.overview?.revenueData) {
            this.charts.revenue.data.labels = this.data.overview.revenueData.labels;
            this.charts.revenue.data.datasets[0].data = this.data.overview.revenueData.values;
            this.charts.revenue.update();
        }

        // Update Orders Chart
        if (this.charts.orders && this.data.overview?.ordersData) {
            this.charts.orders.data.labels = this.data.overview.ordersData.labels;
            this.charts.orders.data.datasets[0].data = this.data.overview.ordersData.values;
            this.charts.orders.update();
        }

        // Update Category Chart
        if (this.charts.category && this.data.overview?.categoryData) {
            this.charts.category.data.labels = this.data.overview.categoryData.labels;
            this.charts.category.data.datasets[0].data = this.data.overview.categoryData.values;
            this.charts.category.update();
        }

        // Update Payment Chart
        if (this.charts.payment && this.data.overview?.paymentData) {
            this.charts.payment.data.labels = this.data.overview.paymentData.labels;
            this.charts.payment.data.datasets[0].data = this.data.overview.paymentData.values;
            this.charts.payment.update();
        }

        // Update Customer Growth Chart
        if (this.charts.customerGrowth && this.data.customers?.growthData) {
            this.charts.customerGrowth.data.labels = this.data.customers.growthData.labels;
            this.charts.customerGrowth.data.datasets[0].data = this.data.customers.growthData.values;
            this.charts.customerGrowth.update();
        }
    }

    updateTables() {
        // Update top selling items
        if (this.data.sales?.topItems) {
            this.updateTopSellingItems(this.data.sales.topItems);
        }

        // Update menu items analysis
        if (this.data.menu?.items) {
            this.updateMenuItemsAnalysis(this.data.menu.items);
        }
    }

    updateMetrics() {
        // Update sales metrics
        if (this.data.sales) {
            document.getElementById('avgOrderValue').textContent = this.data.sales.avgOrderValue + ' ر.س';
            document.getElementById('topProduct').textContent = this.data.sales.topProduct;
            document.getElementById('peakTime').textContent = this.data.sales.peakTime;
        }

        // Update customer segments
        if (this.data.customers?.segments) {
            this.updateCustomerSegments(this.data.customers.segments);
        }

        // Update social media metrics
        if (this.data.marketing?.socialMedia) {
            this.updateSocialMediaMetrics(this.data.marketing.socialMedia);
        }

        // Update website metrics
        if (this.data.performance?.website) {
            this.updateWebsiteMetrics(this.data.performance.website);
        }

        // Update app metrics
        if (this.data.performance?.app) {
            this.updateAppMetrics(this.data.performance.app);
        }

        // Update reports list
        this.updateReportsList();
    }

    updateTopSellingItems(items) {
        const tbody = document.getElementById('topSellingItems');
        if (!tbody) return;

        tbody.innerHTML = items.map(item => `
            <tr class="border-b hover:bg-gray-50">
                <td class="py-3">${item.name}</td>
                <td class="py-3">${item.quantity}</td>
                <td class="py-3">${item.revenue} ر.س</td>
                <td class="py-3">
                    <div class="flex items-center">
                        <div class="w-20 bg-gray-200 rounded-full h-2 ml-2">
                            <div class="bg-purple-600 h-2 rounded-full" style="width: ${item.percentage}%"></div>
                        </div>
                        <span class="text-sm">${item.percentage}%</span>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    updateMenuItemsAnalysis(items) {
        const tbody = document.getElementById('menuItemsAnalysis');
        if (!tbody) return;

        tbody.innerHTML = items.map(item => `
            <tr class="border-b hover:bg-gray-50">
                <td class="py-3">${item.name}</td>
                <td class="py-3">${item.category}</td>
                <td class="py-3">${item.orders}</td>
                <td class="py-3">${item.revenue} ر.س</td>
                <td class="py-3">
                    <div class="flex items-center">
                        ${this.generateStarRating(item.rating)}
                        <span class="text-sm mr-2">${item.rating}</span>
                    </div>
                </td>
                <td class="py-3">
                    <span class="px-2 py-1 rounded text-xs ${
                        item.status === 'excellent' ? 'bg-green-100 text-green-800' :
                        item.status === 'good' ? 'bg-blue-100 text-blue-800' :
                        item.status === 'average' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                    }">
                        ${this.getStatusLabel(item.status)}
                    </span>
                </td>
            </tr>
        `).join('');
    }

    updateCustomerSegments(segments) {
        const container = document.getElementById('customerSegments');
        if (!container) return;

        container.innerHTML = segments.map(segment => `
            <div class="bg-gray-50 rounded-lg p-4">
                <div class="flex items-center justify-between mb-2">
                    <h4 class="font-semibold">${segment.name}</h4>
                    <span class="text-2xl font-bold text-purple-600">${segment.count}</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                    <div class="bg-purple-600 h-2 rounded-full" style="width: ${segment.percentage}%"></div>
                </div>
                <p class="text-sm text-gray-600 mt-2">${segment.description}</p>
            </div>
        `).join('');
    }

    updateSocialMediaMetrics(metrics) {
        const container = document.getElementById('socialMediaMetrics');
        if (!container) return;

        container.innerHTML = metrics.map(metric => `
            <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div class="flex items-center">
                    <i class="fab fa-${metric.platform} text-2xl mr-3" style="color: ${metric.color}"></i>
                    <div>
                        <p class="font-semibold">${metric.platform}</p>
                        <p class="text-sm text-gray-600">${metric.followers} متابع</p>
                    </div>
                </div>
                <div class="text-left">
                    <p class="text-sm text-green-600">+${metric.growth}%</p>
                    <p class="text-xs text-gray-500">هذا الشهر</p>
                </div>
            </div>
        `).join('');
    }

    updateWebsiteMetrics(metrics) {
        const container = document.getElementById('websiteMetrics');
        if (!container) return;

        container.innerHTML = `
            <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span>سرعة التحميل</span>
                <span class="font-semibold ${metrics.loadTime < 3 ? 'text-green-600' : 'text-red-600'}">${metrics.loadTime}s</span>
            </div>
            <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span>معدل الارتداد</span>
                <span class="font-semibold ${metrics.bounceRate < 50 ? 'text-green-600' : 'text-red-600'}">${metrics.bounceRate}%</span>
            </div>
            <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span>الزوار الفريدين</span>
                <span class="font-semibold">${metrics.uniqueVisitors}</span>
            </div>
            <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span>معدل التحويل</span>
                <span class="font-semibold text-purple-600">${metrics.conversionRate}%</span>
            </div>
        `;
    }

    updateAppMetrics(metrics) {
        const container = document.getElementById('appMetrics');
        if (!container) return;

        container.innerHTML = `
            <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span>التحميلات</span>
                <span class="font-semibold">${metrics.downloads}</span>
            </div>
            <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span>المستخدمون النشطون</span>
                <span class="font-semibold">${metrics.activeUsers}</span>
            </div>
            <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span>متوسط التقييم</span>
                <span class="font-semibold">${this.generateStarRating(metrics.rating)} ${metrics.rating}</span>
            </div>
            <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span>وقت الاستخدام</span>
                <span class="font-semibold">${metrics.avgSessionTime} دقيقة</span>
            </div>
        `;
    }

    updateReportsList() {
        const container = document.getElementById('reportsList');
        if (!container) return;

        const reports = [
            { name: 'تقرير المبيعات الشهري', icon: 'fa-chart-line', color: 'purple' },
            { name: 'تحليل العملاء', icon: 'fa-users', color: 'blue' },
            { name: 'أداء القائمة', icon: 'fa-utensils', color: 'green' },
            { name: 'تقرير التسويق', icon: 'fa-bullhorn', color: 'orange' },
            { name: 'مؤشرات الأداء', icon: 'fa-tachometer-alt', color: 'red' },
            { name: 'التقرير السنوي', icon: 'fa-calendar-alt', color: 'indigo' }
        ];

        container.innerHTML = reports.map(report => `
            <div class="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition cursor-pointer" onclick="analyticsManager.generateReport('${report.name}')">
                <div class="text-center">
                    <i class="fas ${report.icon} text-3xl text-${report.color}-600 mb-3"></i>
                    <h4 class="font-semibold">${report.name}</h4>
                    <button class="mt-3 bg-${report.color}-600 text-white px-4 py-2 rounded text-sm hover:bg-${report.color}-700 transition">
                        إنشاء التقرير
                    </button>
                </div>
            </div>
        `).join('');
    }

    showSection(section) {
        // Hide all sections
        document.querySelectorAll('.analytics-section').forEach(sec => {
            sec.classList.add('hidden');
        });

        // Show selected section
        const selectedSection = document.getElementById(section + 'Section');
        if (selectedSection) {
            selectedSection.classList.remove('hidden');
        }

        // Update sidebar
        document.querySelectorAll('.sidebar-item').forEach(item => {
            item.classList.remove('active');
        });
        
        event.target.closest('.sidebar-item').classList.add('active');

        this.currentSection = section;

        // Load section-specific data if needed
        this.loadSectionData(section);
    }

    async loadSectionData(section) {
        switch (section) {
            case 'sales':
                await this.loadSalesSectionData();
                break;
            case 'customers':
                await this.loadCustomersSectionData();
                break;
            case 'menu':
                await this.loadMenuSectionData();
                break;
            case 'marketing':
                await this.loadMarketingSectionData();
                break;
            case 'performance':
                await this.loadPerformanceSectionData();
                break;
        }
    }

    async loadSalesSectionData() {
        // Initialize sales-specific charts
        this.initializeSalesCharts();
        this.updateSalesCharts();
    }

    async loadCustomersSectionData() {
        // Initialize customer-specific charts
        this.initializeCustomerCharts();
        this.updateCustomerCharts();
    }

    async loadMenuSectionData() {
        // Initialize menu-specific charts
        this.initializeMenuCharts();
        this.updateMenuCharts();
    }

    async loadMarketingSectionData() {
        // Initialize marketing-specific charts
        this.initializeMarketingCharts();
        this.updateMarketingCharts();
    }

    async loadPerformanceSectionData() {
        // Initialize performance-specific charts
        this.initializePerformanceCharts();
        this.updatePerformanceCharts();
    }

    refreshData() {
        this.loadInitialData();
    }

    async exportData() {
        try {
            this.showLoading(true);
            
            const response = await fetch(`/api/analytics/export?range=${this.dateRange}&section=${this.currentSection}`);
            const blob = await response.blob();
            
            // Create download link
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `analytics-${this.currentSection}-${this.dateRange}-${new Date().toISOString().split('T')[0]}.xlsx`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            
            this.showToast('تم تصدير البيانات بنجاح', 'success');
        } catch (error) {
            console.error('Export failed:', error);
            this.showError('فشل تصدير البيانات');
        } finally {
            this.showLoading(false);
        }
    }

    generateReport(reportName) {
        this.showToast(`جاري إنشاء تقرير: ${reportName}`, 'info');
        
        // Simulate report generation
        setTimeout(() => {
            this.showToast(`تم إنشاء تقرير: ${reportName}`, 'success');
        }, 2000);
    }

    startAutoRefresh() {
        // Refresh data every 5 minutes
        this.refreshInterval = setInterval(() => {
            this.refreshData();
        }, 5 * 60 * 1000);
    }

    setupRealTimeUpdates() {
        // WebSocket for real-time updates
        if (typeof WebSocket !== 'undefined') {
            const ws = new WebSocket('ws://localhost:3005');
            
            ws.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleRealTimeUpdate(data);
            };
            
            ws.onerror = (error) => {
                console.error('WebSocket error:', error);
            };
        }
    }

    handleRealTimeUpdate(data) {
        switch (data.type) {
            case 'new_order':
                this.updateRealTimeOrder(data.order);
                break;
            case 'new_customer':
                this.updateRealTimeCustomer(data.customer);
                break;
            case 'new_review':
                this.updateRealTimeReview(data.review);
                break;
        }
    }

    updateRealTimeOrder(order) {
        // Update order count
        const ordersElement = document.getElementById('totalOrders');
        if (ordersElement) {
            const currentOrders = parseInt(ordersElement.textContent.replace(/,/g, ''));
            this.animateValue('totalOrders', currentOrders, currentOrders + 1, 500);
        }
        
        // Show notification
        this.showToast('طلب جديد!', 'info');
    }

    updateRealTimeCustomer(customer) {
        // Update customer count
        const customersElement = document.getElementById('newCustomers');
        if (customersElement) {
            const currentCustomers = parseInt(customersElement.textContent.replace(/,/g, ''));
            this.animateValue('newCustomers', currentCustomers, currentCustomers + 1, 500);
        }
    }

    updateRealTimeReview(review) {
        // Show notification
        this.showToast('تقييم جديد!', 'info');
    }

    resizeCharts() {
        Object.values(this.charts).forEach(chart => {
            if (chart) {
                chart.resize();
            }
        });
    }

    // Utility methods
    animateValue(id, start, end, duration, suffix = '') {
        const element = document.getElementById(id);
        if (!element) return;

        const range = end - start;
        const increment = range / (duration / 16);
        let current = start;

        const timer = setInterval(() => {
            current += increment;
            if (current >= end) {
                current = end;
                clearInterval(timer);
            }
            
            if (suffix === '%' || suffix === ' ر.س') {
                element.textContent = Math.round(current).toLocaleString() + suffix;
            } else {
                element.textContent = Math.round(current).toLocaleString();
            }
        }, 16);
    }

    generateStarRating(rating) {
        const fullStars = Math.floor(rating);
        const halfStar = rating % 1 >= 0.5 ? 1 : 0;
        const emptyStars = 5 - fullStars - halfStar;
        
        let stars = '';
        for (let i = 0; i < fullStars; i++) {
            stars += '<i class="fas fa-star text-yellow-400"></i>';
        }
        if (halfStar) {
            stars += '<i class="fas fa-star-half-alt text-yellow-400"></i>';
        }
        for (let i = 0; i < emptyStars; i++) {
            stars += '<i class="far fa-star text-yellow-400"></i>';
        }
        
        return stars;
    }

    getStatusLabel(status) {
        const labels = {
            'excellent': 'ممتاز',
            'good': 'جيد',
            'average': 'متوسط',
            'poor': 'ضعيف'
        };
        return labels[status] || status;
    }

    showLoading(show) {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.classList.toggle('hidden', !show);
        }
    }

    showError(message) {
        this.showToast(message, 'error');
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `fixed top-4 left-4 z-50 p-4 rounded-lg shadow-lg text-white ${
            type === 'success' ? 'bg-green-500' :
            type === 'error' ? 'bg-red-500' :
            type === 'warning' ? 'bg-yellow-500' :
            'bg-blue-500'
        }`;
        toast.innerHTML = `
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
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            if (document.body.contains(toast)) {
                document.body.removeChild(toast);
            }
        }, 3000);
    }

    // Mock data generators for demo purposes
    generateMockOverviewData() {
        const days = this.getDateRange();
        
        return {
            totalRevenue: 125000,
            totalOrders: 850,
            newCustomers: 120,
            conversionRate: 3.2,
            revenueData: {
                labels: days,
                values: days.map(() => Math.floor(Math.random() * 5000) + 2000)
            },
            ordersData: {
                labels: days,
                values: days.map(() => Math.floor(Math.random() * 50) + 20)
            },
            categoryData: {
                labels: ['مقبلات', 'أطباق رئيسية', 'حلويات', 'مشروبات', 'سلطات'],
                values: [15, 35, 20, 20, 10]
            },
            paymentData: {
                labels: ['بطاقة ائتمان', 'باي بال', 'نقدي', 'آبل باي'],
                values: [40, 25, 20, 15]
            }
        };
    }

    generateMockSalesData() {
        return {
            avgOrderValue: 147,
            topProduct: 'بيتزا مارغريتا',
            peakTime: '8:00 م',
            topItems: [
                { name: 'بيتزا مارغريتا', quantity: 145, revenue: 4350, percentage: 35 },
                { name: 'باستا كربونارا', quantity: 98, revenue: 2940, percentage: 24 },
                { name: 'لازانيا', quantity: 76, revenue: 2280, percentage: 18 },
                { name: 'سلطة قيصر', quantity: 65, revenue: 1300, percentage: 15 },
                { name: 'تيروميسو', quantity: 54, revenue: 1080, percentage: 8 }
            ]
        };
    }

    generateMockCustomerData() {
        return {
            growthData: {
                labels: this.getDateRange(),
                values: this.getDateRange().map(() => Math.floor(Math.random() * 15) + 5)
            },
            segments: [
                { name: 'عملاء جدد', count: 120, percentage: 25, description: 'العملاء الذين انضموا هذا الشهر' },
                { name: 'عملاء منتظمون', count: 280, percentage: 58, description: 'العملاء الذين يطلبون بانتظام' },
                { name: 'عملاء نادرين', count: 85, percentage: 17, description: 'العملاء الذين يطلبون نادراً' }
            ]
        };
    }

    generateMockMenuData() {
        return {
            items: [
                { name: 'بيتزا مارغريتا', category: 'بيتزا', orders: 145, revenue: 4350, rating: 4.5, status: 'excellent' },
                { name: 'باستا كربونارا', category: 'باستا', orders: 98, revenue: 2940, rating: 4.3, status: 'good' },
                { name: 'لازانيا', category: 'باستا', orders: 76, revenue: 2280, rating: 4.2, status: 'good' },
                { name: 'سلطة قيصر', category: 'سلطات', orders: 65, revenue: 1300, rating: 4.0, status: 'average' },
                { name: 'تيروميسو', category: 'حلويات', orders: 54, revenue: 1080, rating: 4.7, status: 'excellent' }
            ]
        };
    }

    generateMockMarketingData() {
        return {
            socialMedia: [
                { platform: 'facebook', followers: 12500, growth: 8.5, color: '#1877f2' },
                { platform: 'instagram', followers: 8900, growth: 12.3, color: '#e4405f' },
                { platform: 'twitter', followers: 5600, growth: 5.2, color: '#1da1f2' },
                { platform: 'whatsapp', followers: 3400, growth: 15.7, color: '#25d366' }
            ]
        };
    }

    generateMockPerformanceData() {
        return {
            website: {
                loadTime: 2.3,
                bounceRate: 42,
                uniqueVisitors: 12500,
                conversionRate: 3.2
            },
            app: {
                downloads: 3400,
                activeUsers: 2100,
                rating: 4.6,
                avgSessionTime: 12
            }
        };
    }

    getDateRange() {
        const days = [];
        const today = new Date();
        
        for (let i = 29; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            days.push(date.toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' }));
        }
        
        return days;
    }
}

// Initialize analytics manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.analyticsManager = new AnalyticsManager();
});

// Make analyticsManager globally accessible
window.analyticsManager = analyticsManager;
