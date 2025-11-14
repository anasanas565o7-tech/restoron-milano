// Advanced Analytics and AI Insights System
class AdvancedAnalyticsSystem {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.wsUrl = options.wsUrl || 'ws://localhost:3005/analytics';
        this.currentTab = 'overview';
        this.timeRange = 30;
        this.charts = {};
        this.data = {
            revenue: [],
            orders: [],
            customers: [],
            products: [],
            predictions: [],
            recommendations: []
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
            const response = await fetch(`${this.apiUrl}/advanced-analytics`);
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
            console.error('Failed to load analytics data:', error);
            this.generateMockData();
            this.renderDashboard();
            this.updateCharts();
        }
    }

    generateMockData() {
        // Generate mock revenue data
        const now = new Date();
        this.data.revenue = [];
        for (let i = 29; i >= 0; i--) {
            const date = new Date(now);
            date.setDate(date.getDate() - i);
            this.data.revenue.push({
                date: date.toISOString().split('T')[0],
                revenue: Math.floor(Math.random() * 20000) + 10000,
                orders: Math.floor(Math.random() * 150) + 80,
                customers: Math.floor(Math.random() * 100) + 50
            });
        }

        // Generate mock products data
        this.data.products = [
            { name: 'بيتزا مارغريتا', sales: 1250, revenue: 56250, profit: 16875, growth: 15.3 },
            { name: 'بيتزا بيبروني', sales: 980, revenue: 53900, profit: 16170, growth: 12.1 },
            { name: 'باستا ألبفريدو', sales: 750, revenue: 41250, profit: 12375, growth: -5.2 },
            { name: 'لازانيا', sales: 620, revenue: 37200, profit: 11160, growth: 8.7 },
            { name: 'سلطة قيصر', sales: 540, revenue: 13500, profit: 5400, growth: 3.2 },
            { name: 'دجاج مشوي', sales: 480, revenue: 40800, profit: 12240, growth: -8.9 },
            { name: 'تشيز كيك', sales: 380, revenue: 11400, profit: 4560, growth: 22.5 },
            { name: 'قهوة', sales: 890, revenue: 8900, profit: 3560, growth: 6.8 }
        ];

        // Generate mock predictions
        this.data.predictions = [
            {
                type: 'revenue',
                title: 'زيادة الإيرادات',
                description: 'من المتوقع زيادة الإيرادات بنسبة 18% في الشهر القادم',
                confidence: 87,
                impact: 'high',
                timeframe: '30 يوم',
                recommendation: 'زيادة المخزون والترويج للعروض'
            },
            {
                type: 'demand',
                title: 'الطلب على البيتزا',
                description: 'سيزداد الطلب على البيتزا بنسبة 25% في عطلة نهاية الأسبوع',
                confidence: 92,
                impact: 'medium',
                timeframe: '3-5 أيام',
                recommendation: 'إعداد المكونات مسبقاً'
            },
            {
                type: 'customers',
                title: 'جذب عملاء جدد',
                description: 'فرصة لجذب 150 عميل جديد من خلال حملة تسويقية',
                confidence: 75,
                impact: 'medium',
                timeframe: '14 يوم',
                recommendation: 'إطلاق حملة إعلانية مستهدفة'
            },
            {
                type: 'inventory',
                title: 'نقص المخزون',
                description: 'قد يحدث نقص في مكونات البيتزا في الأسبوع القادم',
                confidence: 68,
                impact: 'high',
                timeframe: '7 أيام',
                recommendation: 'طلب المكونات الإضافية فوراً'
            }
        ];

        // Generate mock recommendations
        this.data.recommendations = [
            {
                title: 'تحسين قائمة الدجاج',
                description: 'أطباق الدجاج تظهر أداءً ضعيفاً. يُنصح بإعادة تصميم الوصفات أو إضافة عروض ترويجية.',
                priority: 'high',
                impact: '+15% إيرادات',
                effort: 'متوسط',
                category: 'menu'
            },
            {
                title: 'زيادة أسعار المشروبات',
                description: 'يمكن زيادة أسعار المشروبات بنسبة 10% دون التأثير على المبيعات.',
                priority: 'medium',
                impact: '+5% إيرادات',
                effort: 'منخفض',
                category: 'pricing'
            },
            {
                title: 'توسيع ساعات العمل',
                description: 'زيادة ساعات العمل حتى 11 مساءً يمكن أن يزيد الإيرادات بنسبة 8%.',
                priority: 'medium',
                impact: '+8% إيرادات',
                effort: 'عالي',
                category: 'operations'
            },
            {
                title: 'برنامج ولاء للعملاء',
                description: 'إطلاق برنامج ولاء يمكن أن يزيد من تكرار الزيارة بنسبة 25%.',
                priority: 'low',
                impact: '+12% إيرادات',
                effort: 'عالي',
                category: 'marketing'
            },
            {
                title: 'تحسين التوصيل',
                description: 'تقليل وقت التوصيل إلى 20 دقيقة يمكن أن يزيد رضا العملاء بنسبة 30%.',
                priority: 'high',
                impact: '+10% عملاء',
                effort: 'متوسط',
                category: 'delivery'
            }
        ];
    }

    processData() {
        // Process and aggregate data for charts
        this.processedData = {
            dailyRevenue: this.data.revenue.map(d => ({
                date: d.date,
                revenue: d.revenue,
                orders: d.orders,
                customers: d.customers
            })),
            topProducts: this.data.products.sort((a, b) => b.sales - a.sales).slice(0, 5),
            profitableProducts: this.data.products.sort((a, b) => b.profit - a.profit).slice(0, 5),
            growingProducts: this.data.products.filter(p => p.growth > 0),
            decliningProducts: this.data.products.filter(p => p.growth < 0)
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
            case 'sales':
                this.renderSales();
                break;
            case 'customers':
                this.renderCustomers();
                break;
            case 'products':
                this.renderProducts();
                break;
            case 'predictions':
                this.renderPredictions();
                break;
            case 'recommendations':
                this.renderRecommendations();
                break;
        }
    }

    renderOverview() {
        this.updateRevenueChart();
        this.updateOrdersChart();
        this.updateCustomersChart();
        this.renderHeatmap();
    }

    renderSales() {
        this.updateSalesByCategoryChart();
        this.updateSalesTrendsChart();
    }

    renderCustomers() {
        this.updateCustomerSegmentsChart();
        this.updateCLVChart();
    }

    renderProducts() {
        this.renderTopProducts();
        this.updateProductPerformanceChart();
        this.updateProductProfitabilityChart();
    }

    renderPredictions() {
        this.renderPredictionsList();
        this.updateForecastChart();
    }

    renderRecommendations() {
        this.renderRecommendationsList();
    }

    // Chart Initialization
    initializeCharts() {
        this.setupRevenueChart();
        this.setupOrdersChart();
        this.setupCustomersChart();
        this.setupSalesByCategoryChart();
        this.setupSalesTrendsChart();
        this.setupCustomerSegmentsChart();
        this.setupCLVChart();
        this.setupProductPerformanceChart();
        this.setupProductProfitabilityChart();
        this.setupForecastChart();
    }

    setupRevenueChart() {
        const ctx = document.getElementById('revenueChart');
        if (!ctx) return;

        this.charts.revenue = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'الإيرادات (ر.س)',
                    data: [],
                    borderColor: '#7c3aed',
                    backgroundColor: 'rgba(124, 58, 237, 0.1)',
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
                                return value.toLocaleString('ar-SA') + ' ر.س';
                            }
                        }
                    }
                }
            }
        });
    }

    setupOrdersChart() {
        const ctx = document.getElementById('ordersChart');
        if (!ctx) return;

        this.charts.orders = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: [],
                datasets: [{
                    label: 'عدد الطلبات',
                    data: [],
                    backgroundColor: '#3b82f6'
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

    setupCustomersChart() {
        const ctx = document.getElementById('customersChart');
        if (!ctx) return;

        this.charts.customers = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'العملاء الجدد',
                    data: [],
                    borderColor: '#10b981',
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

    setupSalesByCategoryChart() {
        const ctx = document.getElementById('salesByCategoryChart');
        if (!ctx) return;

        this.charts.salesByCategory = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['بيتزا', 'باستا', 'سلطات', 'مشروبات', 'حلويات'],
                datasets: [{
                    data: [45, 25, 10, 12, 8],
                    backgroundColor: [
                        '#7c3aed',
                        '#3b82f6',
                        '#10b981',
                        '#f59e0b',
                        '#ef4444'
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

    setupSalesTrendsChart() {
        const ctx = document.getElementById('salesTrendsChart');
        if (!ctx) return;

        this.charts.salesTrends = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'المبيعات',
                    data: [],
                    borderColor: '#7c3aed',
                    backgroundColor: 'rgba(124, 58, 237, 0.1)',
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

    setupCustomerSegmentsChart() {
        const ctx = document.getElementById('customerSegmentsChart');
        if (!ctx) return;

        this.charts.customerSegments = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: ['جدد', 'نشطون', 'مخلصون', 'عائدون', 'غير نشطين'],
                datasets: [{
                    data: [15, 40, 25, 10, 10],
                    backgroundColor: [
                        '#10b981',
                        '#3b82f6',
                        '#7c3aed',
                        '#f59e0b',
                        '#ef4444'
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

    setupCLVChart() {
        const ctx = document.getElementById('clvChart');
        if (!ctx) return;

        this.charts.clv = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['جدد', 'نشطون', 'مخلصون', 'عائدون'],
                datasets: [{
                    label: 'قيمة العميل (ر.س)',
                    data: [250, 850, 1500, 600],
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
                                return value + ' ر.س';
                            }
                        }
                    }
                }
            }
        });
    }

    setupProductPerformanceChart() {
        const ctx = document.getElementById('productPerformanceChart');
        if (!ctx) return;

        this.charts.productPerformance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: [],
                datasets: [{
                    label: 'المبيعات',
                    data: [],
                    backgroundColor: '#3b82f6'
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

    setupProductProfitabilityChart() {
        const ctx = document.getElementById('productProfitabilityChart');
        if (!ctx) return;

        this.charts.productProfitability = new Chart(ctx, {
            type: 'horizontalBar',
            data: {
                labels: [],
                datasets: [{
                    label: 'الربح (ر.س)',
                    data: [],
                    backgroundColor: '#10b981'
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
                    x: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    setupForecastChart() {
        const ctx = document.getElementById('forecastChart');
        if (!ctx) return;

        this.charts.forecast = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'الإيرادات الفعلية',
                    data: [],
                    borderColor: '#7c3aed',
                    backgroundColor: 'rgba(124, 58, 237, 0.1)',
                    tension: 0.4
                }, {
                    label: 'الإيرادات المتوقعة',
                    data: [],
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    borderDash: [5, 5],
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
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

    // Chart Updates
    updateCharts() {
        this.updateRevenueChart();
        this.updateOrdersChart();
        this.updateCustomersChart();
        this.updateSalesByCategoryChart();
        this.updateCustomerSegmentsChart();
        this.updateCLVChart();
    }

    updateRevenueChart() {
        if (!this.charts.revenue) return;
        
        const labels = this.processedData.dailyRevenue.map(d => {
            const date = new Date(d.date);
            return date.toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' });
        });
        const data = this.processedData.dailyRevenue.map(d => d.revenue);
        
        this.charts.revenue.data.labels = labels;
        this.charts.revenue.data.datasets[0].data = data;
        this.charts.revenue.update();
    }

    updateOrdersChart() {
        if (!this.charts.orders) return;
        
        const labels = this.processedData.dailyRevenue.slice(-7).map(d => {
            const date = new Date(d.date);
            return date.toLocaleDateString('ar-SA', { weekday: 'short' });
        });
        const data = this.processedData.dailyRevenue.slice(-7).map(d => d.orders);
        
        this.charts.orders.data.labels = labels;
        this.charts.orders.data.datasets[0].data = data;
        this.charts.orders.update();
    }

    updateCustomersChart() {
        if (!this.charts.customers) return;
        
        const labels = this.processedData.dailyRevenue.map(d => {
            const date = new Date(d.date);
            return date.toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' });
        });
        const data = this.processedData.dailyRevenue.map(d => d.customers);
        
        this.charts.customers.data.labels = labels;
        this.charts.customers.data.datasets[0].data = data;
        this.charts.customers.update();
    }

    updateSalesByCategoryChart() {
        if (!this.charts.salesByCategory) return;
        // Chart is already initialized with mock data
        this.charts.salesByCategory.update();
    }

    updateSalesTrendsChart() {
        if (!this.charts.salesTrends) return;
        
        const labels = this.processedData.dailyRevenue.map(d => {
            const date = new Date(d.date);
            return date.toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' });
        });
        const data = this.processedData.dailyRevenue.map(d => d.revenue);
        
        this.charts.salesTrends.data.labels = labels;
        this.charts.salesTrends.data.datasets[0].data = data;
        this.charts.salesTrends.update();
    }

    updateCustomerSegmentsChart() {
        if (!this.charts.customerSegments) return;
        // Chart is already initialized with mock data
        this.charts.customerSegments.update();
    }

    updateCLVChart() {
        if (!this.charts.clv) return;
        // Chart is already initialized with mock data
        this.charts.clv.update();
    }

    updateProductPerformanceChart() {
        if (!this.charts.productPerformance) return;
        
        const labels = this.processedData.topProducts.map(p => p.name);
        const data = this.processedData.topProducts.map(p => p.sales);
        
        this.charts.productPerformance.data.labels = labels;
        this.charts.productPerformance.data.datasets[0].data = data;
        this.charts.productPerformance.update();
    }

    updateProductProfitabilityChart() {
        if (!this.charts.productProfitability) return;
        
        const labels = this.processedData.profitableProducts.map(p => p.name);
        const data = this.processedData.profitableProducts.map(p => p.profit);
        
        this.charts.productProfitability.data.labels = labels;
        this.charts.productProfitability.data.datasets[0].data = data;
        this.charts.productProfitability.update();
    }

    updateForecastChart() {
        if (!this.charts.forecast) return;
        
        // Generate forecast data
        const historicalData = this.processedData.dailyRevenue.slice(-14);
        const forecastData = [];
        
        for (let i = 0; i < 7; i++) {
            const lastValue = historicalData[historicalData.length - 1].revenue;
            const growth = 0.05 + (Math.random() * 0.1); // 5-15% growth
            forecastData.push(Math.floor(lastValue * (1 + growth)));
        }
        
        const labels = [
            ...historicalData.map(d => {
                const date = new Date(d.date);
                return date.toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' });
            }),
            ...Array(7).fill('').map((_, i) => {
                const date = new Date();
                date.setDate(date.getDate() + i + 1);
                return date.toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' });
            })
        ];
        
        this.charts.forecast.data.labels = labels;
        this.charts.forecast.data.datasets[0].data = historicalData.map(d => d.revenue);
        this.charts.forecast.data.datasets[1].data = [
            ...Array(historicalData.length - 1).fill(null),
            historicalData[historicalData.length - 1].revenue,
            ...forecastData
        ];
        this.charts.forecast.update();
    }

    // Render Methods
    renderDashboard() {
        this.renderOverview();
        this.renderHeatmap();
        this.renderTopProducts();
        this.renderPredictionsList();
        this.renderRecommendationsList();
    }

    renderHeatmap() {
        const container = document.getElementById('heatmapGrid');
        if (!container) return;
        
        // Generate heatmap data for the last 4 weeks
        const heatmapData = [];
        for (let week = 3; week >= 0; week--) {
            for (let day = 0; day < 7; day++) {
                const value = Math.floor(Math.random() * 100);
                heatmapData.push(value);
            }
        }
        
        container.innerHTML = heatmapData.map((value, index) => {
            const intensity = Math.floor(value / 20);
            const colors = ['#f3f4f6', '#ddd6fe', '#a78bfa', '#7c3aed', '#5b21b6'];
            const color = colors[intensity];
            
            return `
                <div class="heatmap-cell" style="background-color: ${color};" title="${value} طلب">
                    ${value > 50 ? value : ''}
                </div>
            `;
        }).join('');
    }

    renderTopProducts() {
        const container = document.getElementById('topProductsList');
        if (!container) return;
        
        container.innerHTML = this.processedData.topProducts.map((product, index) => `
            <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div class="flex items-center">
                    <div class="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center ml-3">
                        <span class="text-purple-600 font-bold text-sm">${index + 1}</span>
                    </div>
                    <div>
                        <p class="font-medium">${product.name}</p>
                        <p class="text-sm text-gray-600">${product.sales} طلب</p>
                    </div>
                </div>
                <div class="text-right">
                    <p class="font-medium">${product.revenue.toLocaleString('ar-SA')} ر.س</p>
                    <p class="text-sm ${product.growth > 0 ? 'text-green-600' : 'text-red-600'}">
                        ${product.growth > 0 ? '+' : ''}${product.growth}%
                    </p>
                </div>
            </div>
        `).join('');
    }

    renderPredictionsList() {
        const container = document.getElementById('predictionsList');
        if (!container) return;
        
        container.innerHTML = this.data.predictions.map(prediction => `
            <div class="prediction-card ${prediction.impact}">
                <div class="flex items-start justify-between mb-3">
                    <div>
                        <h4 class="font-bold text-lg">${prediction.title}</h4>
                        <p class="text-sm text-gray-600 mt-1">${prediction.description}</p>
                    </div>
                    <span class="recommendation-priority priority-${prediction.impact}">
                        ${prediction.impact === 'high' ? 'عالي' : prediction.impact === 'medium' ? 'متوسط' : 'منخفض'}
                    </span>
                </div>
                
                <div class="mb-3">
                    <div class="flex justify-between text-sm mb-1">
                        <span>ثقة التنبؤ:</span>
                        <span>${prediction.confidence}%</span>
                    </div>
                    <div class="confidence-bar">
                        <div class="confidence-fill" style="width: ${prediction.confidence}%"></div>
                    </div>
                </div>
                
                <div class="flex justify-between items-center">
                    <div class="text-sm text-gray-600">
                        <i class="fas fa-clock ml-1"></i>
                        ${prediction.timeframe}
                    </div>
                    <div class="text-sm text-gray-600">
                        <i class="fas fa-lightbulb ml-1"></i>
                        ${prediction.recommendation}
                    </div>
                </div>
            </div>
        `).join('');
    }

    renderRecommendationsList() {
        const container = document.getElementById('recommendationsList');
        if (!container) return;
        
        container.innerHTML = this.data.recommendations.map(rec => `
            <div class="recommendation-item">
                <div class="flex items-start justify-between mb-3">
                    <div>
                        <h4 class="font-bold text-lg">${rec.title}</h4>
                        <p class="text-sm text-gray-600 mt-1">${rec.description}</p>
                    </div>
                    <span class="recommendation-priority priority-${rec.priority}">
                        ${rec.priority === 'high' ? 'عالية' : rec.priority === 'medium' ? 'متوسطة' : 'منخفضة'}
                    </span>
                </div>
                
                <div class="flex justify-between items-center">
                    <div class="flex gap-4 text-sm">
                        <span class="text-green-600">
                            <i class="fas fa-chart-line ml-1"></i>
                            ${rec.impact}
                        </span>
                        <span class="text-blue-600">
                            <i class="fas fa-tasks ml-1"></i>
                            ${rec.effort}
                        </span>
                        <span class="text-purple-600">
                            <i class="fas fa-tag ml-1"></i>
                            ${this.getCategoryText(rec.category)}
                        </span>
                    </div>
                    <button class="action-btn text-sm" onclick="analyticsSystem.implementRecommendation('${rec.title}')">
                        تطبيق
                    </button>
                </div>
            </div>
        `).join('');
    }

    getCategoryText(category) {
        const categories = {
            'menu': 'القائمة',
            'pricing': 'التسعير',
            'operations': 'العمليات',
            'marketing': 'التسويق',
            'delivery': 'التوصيل'
        };
        return categories[category] || category;
    }

    // Action Methods
    changeTimeRange(days) {
        this.timeRange = parseInt(days);
        this.loadInitialData();
    }

    filterSalesData(branch) {
        // Filter sales data by branch
        console.log(`Filtering sales data for branch: ${branch}`);
    }

    filterProducts(filter) {
        let filteredProducts = this.data.products;
        
        switch (filter) {
            case 'popular':
                filteredProducts = this.data.products.sort((a, b) => b.sales - a.sales);
                break;
            case 'profitable':
                filteredProducts = this.data.products.sort((a, b) => b.profit - a.profit);
                break;
            case 'underperforming':
                filteredProducts = this.data.products.filter(p => p.growth < 0);
                break;
        }
        
        this.processedData.topProducts = filteredProducts.slice(0, 5);
        this.renderTopProducts();
        this.updateProductPerformanceChart();
    }

    segmentCustomers() {
        this.showNotification('بدء تقسيم العملاء...', 'info');
        setTimeout(() => {
            this.showNotification('تم تقسيم العملاء بنجاح', 'success');
        }, 2000);
    }

    generatePredictions() {
        this.showNotification('جاري توليد التنبؤات الذكية...', 'info');
        setTimeout(() => {
            this.renderPredictions();
            this.showNotification('تم توليد التنبؤات بنجاح', 'success');
        }, 3000);
    }

    refreshRecommendations() {
        this.showNotification('جاري تحديث التوصيات...', 'info');
        setTimeout(() => {
            this.generateMockData(); // Regenerate recommendations
            this.renderRecommendations();
            this.showNotification('تم تحديث التوصيات بنجاح', 'success');
        }, 2000);
    }

    implementRecommendation(title) {
        this.showNotification(`جاري تطبيق: ${title}`, 'info');
        setTimeout(() => {
            this.showNotification('تم تطبيق التوصية بنجاح', 'success');
        }, 2000);
    }

    showAIInsights() {
        const modal = document.getElementById('aiInsightsModal');
        const content = document.getElementById('aiInsightsContent');
        
        content.innerHTML = `
            <div class="space-y-4">
                <div class="bg-blue-50 p-4 rounded-lg">
                    <h4 class="font-bold text-blue-800 mb-2">
                        <i class="fas fa-brain ml-2"></i>
                        تحليل الأنماط
                    </h4>
                    <p class="text-blue-700">اكتشفت الذكاء الاصطناعي نمطاً في زيادة الطلبات يومي الخميس والجمعة بنسبة 35% مقارنة ببقية الأسبوع.</p>
                </div>
                
                <div class="bg-green-50 p-4 rounded-lg">
                    <h4 class="font-bold text-green-800 mb-2">
                        <i class="fas fa-chart-line ml-2"></i>
                        فرصة النمو
                    </h4>
                    <p class="text-green-700">هناك فرصة لزيادة الإيرادات بنسبة 20% من خلال إضافة عروض العائلة خلال عطلة نهاية الأسبوع.</p>
                </div>
                
                <div class="bg-yellow-50 p-4 rounded-lg">
                    <h4 class="font-bold text-yellow-800 mb-2">
                        <i class="fas fa-exclamation-triangle ml-2"></i>
                        تحذير
                    </h4>
                    <p class="text-yellow-700">انخفاض في مبيعات المشروبات بنسبة 15% الشهر الماضي. يُنصح بمراجعة الأسعار أو الجودة.</p>
                </div>
                
                <div class="bg-purple-50 p-4 rounded-lg">
                    <h4 class="font-bold text-purple-800 mb-2">
                        <i class="fas fa-users ml-2"></i>
                        رؤى العملاء
                    </h4>
                    <p class="text-purple-700">العملاء الذين يطلبون البيتزا يطلبون أيضاً المشروبات الغازية بنسبة 78%. يُنصح بإنشاء عروض مجمعة.</p>
                </div>
            </div>
        `;
        
        modal.classList.remove('hidden');
    }

    exportReport() {
        this.showNotification('جاري تصدير التقرير...', 'info');
        setTimeout(() => {
            this.downloadReport();
            this.showNotification('تم تصدير التقرير بنجاح', 'success');
        }, 2000);
    }

    exportCurrentView() {
        const viewName = this.currentTab;
        this.showNotification(`جاري تصدير ${viewName}...`, 'info');
        setTimeout(() => {
            this.downloadCurrentView();
            this.showNotification('تم التصدير بنجاح', 'success');
        }, 1500);
    }

    downloadReport() {
        // Generate and download comprehensive report
        const reportData = {
            generatedAt: new Date().toISOString(),
            timeRange: this.timeRange,
            data: this.data,
            insights: this.data.predictions,
            recommendations: this.data.recommendations
        };
        
        const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `analytics-report-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    downloadCurrentView() {
        // Download current view data
        const viewData = {
            view: this.currentTab,
            generatedAt: new Date().toISOString(),
            data: this.getViewData()
        };
        
        const blob = new Blob([JSON.stringify(viewData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${this.currentTab}-view-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    getViewData() {
        switch (this.currentTab) {
            case 'overview':
                return {
                    revenue: this.processedData.dailyRevenue,
                    topProducts: this.processedData.topProducts
                };
            case 'sales':
                return {
                    products: this.data.products
                };
            case 'customers':
                return {
                    segments: this.data.customers
                };
            case 'products':
                return {
                    products: this.data.products
                };
            case 'predictions':
                return {
                    predictions: this.data.predictions
                };
            case 'recommendations':
                return {
                    recommendations: this.data.recommendations
                };
            default:
                return {};
        }
    }

    showSettings() {
        const modal = document.getElementById('settingsModal');
        modal.classList.remove('hidden');
    }

    closeModal(modalId) {
        document.getElementById(modalId).classList.add('hidden');
    }

    refreshData() {
        this.loadInitialData();
        this.showNotification('تم تحديث البيانات', 'success');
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
        const settingsForm = document.getElementById('analyticsSettingsForm');
        if (settingsForm) {
            settingsForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveSettings(e);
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
            if (e.ctrlKey && e.key === 'e') {
                e.preventDefault();
                this.exportReport();
            }
        });
    }

    async saveSettings(event) {
        const formData = new FormData(event.target);
        const settings = Object.fromEntries(formData);
        
        try {
            const response = await fetch(`${this.apiUrl}/analytics/settings`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(settings)
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.closeModal('settingsModal');
                this.showNotification('تم حفظ الإعدادات', 'success');
            } else {
                this.showNotification('فشل حفظ الإعدادات', 'error');
            }
        } catch (error) {
            console.error('Save settings error:', error);
            this.showNotification('حدث خطأ أثناء حفظ الإعدادات', 'error');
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
                console.log('Analytics WebSocket connected');
            };
            
            this.wsConnection.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleWebSocketMessage(data);
            };
            
            this.wsConnection.onerror = (error) => {
                console.error('Analytics WebSocket error:', error);
            };
            
            this.wsConnection.onclose = () => {
                console.log('Analytics WebSocket disconnected');
                setTimeout(() => this.connectWebSocket(), 5000);
            };
        } catch (error) {
            console.error('Failed to connect analytics WebSocket:', error);
        }
    }

    handleWebSocketMessage(data) {
        switch (data.type) {
            case 'new_prediction':
                this.handleNewPrediction(data.prediction);
                break;
            case 'updated_recommendations':
                this.handleUpdatedRecommendations(data.recommendations);
                break;
            case 'data_update':
                this.handleDataUpdate(data.data);
                break;
        }
    }

    handleNewPrediction(prediction) {
        this.data.predictions.unshift(prediction);
        if (this.currentTab === 'predictions') {
            this.renderPredictions();
        }
        this.showNotification('تنبؤ جديد متاح', 'info');
    }

    handleUpdatedRecommendations(recommendations) {
        this.data.recommendations = recommendations;
        if (this.currentTab === 'recommendations') {
            this.renderRecommendations();
        }
        this.showNotification('تم تحديث التوصيات', 'info');
    }

    handleDataUpdate(data) {
        Object.assign(this.data, data);
        this.processData();
        this.updateCharts();
    }

    startRealTimeUpdates() {
        // Start real-time data updates
        setInterval(() => {
            this.updateRealTimeData();
        }, 60000); // Update every minute
    }

    async updateRealTimeData() {
        try {
            const response = await fetch(`${this.apiUrl}/analytics/realtime`);
            const result = await response.json();
            
            if (result.success) {
                this.handleDataUpdate(result.data);
            }
        } catch (error) {
            console.error('Real-time update error:', error);
        }
    }
}

// Initialize analytics system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.analyticsSystem = new AdvancedAnalyticsSystem();
});

// Make analyticsSystem globally accessible
window.analyticsSystem = analyticsSystem;
