// Advanced Business Intelligence Dashboard System
class BIDashboardSystem {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.wsUrl = options.wsUrl || 'ws://localhost:3005/bi';
        this.currentSection = 'overview';
        this.currentDateRange = 'week';
        this.revenueView = 'daily';
        this.dashboardData = {};
        this.charts = {};
        this.insights = [];
        this.reports = [];
        this.refreshInterval = null;
        this.init();
    }

    init() {
        this.loadDashboardData();
        this.initializeCharts();
        this.setupEventListeners();
        this.startRealTimeUpdates();
        this.generateAIInsights();
        this.loadAvailableReports();
    }

    async loadDashboardData() {
        try {
            const response = await fetch(`${this.apiUrl}/bi-dashboard`);
            const result = await response.json();
            
            if (result.success) {
                this.dashboardData = result.data;
            } else {
                this.generateMockData();
            }
            
            this.updateKPIs();
            this.renderCharts();
            this.renderHeatMap();
        } catch (error) {
            console.error('Failed to load dashboard data:', error);
            this.generateMockData();
            this.updateKPIs();
            this.renderCharts();
            this.renderHeatMap();
        }
    }

    generateMockData() {
        // Generate comprehensive mock data for all dashboard sections
        this.dashboardData = {
            overview: {
                totalRevenue: 285000,
                totalOrders: 1247,
                newCustomers: 89,
                avgOrderValue: 228.5,
                revenueGrowth: 15.3,
                orderGrowth: 8.7,
                customerGrowth: 2.1,
                orderValueGrowth: -3.2,
                monthlyRevenue: [220000, 235000, 248000, 265000, 272000, 285000],
                dailyRevenue: Array.from({length: 30}, () => Math.floor(Math.random() * 15000) + 8000),
                weeklyRevenue: Array.from({length: 12}, () => Math.floor(Math.random() * 70000) + 50000),
                categoryRevenue: {
                    'مقبلات': 45000,
                    'أطباق رئيسية': 125000,
                    'حلويات': 35000,
                    'مشروبات': 55000,
                    'صلصات': 25000
                },
                topItems: [
                    { name: 'باستا ألبفريدو', revenue: 35000, orders: 145 },
                    { name: 'بيتزا مارغريتا', revenue: 28000, orders: 112 },
                    { name: 'لازانيا', revenue: 22000, orders: 88 },
                    { name: 'كيسياديا', revenue: 18000, orders: 75 },
                    { name: 'ريزوتو', revenue: 15000, orders: 62 }
                ],
                customerSegments: {
                    'جدد': 89,
                    'عائدون': 234,
                    'VIP': 45,
                    'خاملون': 67
                },
                retentionRate: 78.5,
                satisfactionScore: 4.6,
                heatMapData: this.generateHeatMapData()
            },
            sales: {
                salesTrend: Array.from({length: 12}, () => ({
                    month: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'][Math.floor(Math.random() * 12)],
                    revenue: Math.floor(Math.random() * 50000) + 200000,
                    orders: Math.floor(Math.random() * 200) + 1000,
                    customers: Math.floor(Math.random() * 100) + 300
                })),
                peakHours: [8, 12, 13, 19, 20, 21],
                salesByDay: {
                    'الأحد': 18000,
                    'الاثنين': 15000,
                    'الثلاثاء': 16000,
                    'الأربعاء': 17000,
                    'الخميس': 22000,
                    'الجمعة': 25000,
                    'السبت': 28000
                }
            },
            customers: {
                behavior: {
                    'الزيارات المتكررة': 45,
                    'العملاء الجدد': 25,
                    'العملاء النادرين': 20,
                    'العملاء المفقودين': 10
                },
                demographics: {
                    '18-25': 15,
                    '26-35': 35,
                    '36-45': 30,
                    '46-55': 15,
                    '55+': 5
                },
                preferences: {
                    'توصيل': 60,
                    'تناول في المطعم': 30,
                    'استلام': 10
                }
            },
            menu: {
                performance: [
                    { name: 'باستا ألبفريدو', popularity: 95, profit: 45 },
                    { name: 'بيتزا مارغريتا', popularity: 88, profit: 50 },
                    { name: 'لازانيا', popularity: 76, profit: 40 },
                    { name: 'كيسياديا', popularity: 65, profit: 55 },
                    { name: 'ريزوتو', popularity: 58, profit: 35 }
                ],
                categoryPerformance: {
                    'مقبلات': { popularity: 70, profit: 60 },
                    'أطباق رئيسية': { popularity: 85, profit: 45 },
                    'حلويات': { popularity: 60, profit: 70 },
                    'مشروبات': { popularity: 75, profit: 80 },
                    'صلصات': { popularity: 50, profit: 65 }
                }
            },
            staff: {
                performance: [
                    { name: 'أحمد محمد', productivity: 92, satisfaction: 4.8 },
                    { name: 'فاطمة عبدالله', productivity: 88, satisfaction: 4.6 },
                    { name: 'محمد سالم', productivity: 95, satisfaction: 4.9 },
                    { name: 'نورا أحمد', productivity: 85, satisfaction: 4.4 },
                    { name: 'خالد علي', productivity: 78, satisfaction: 4.2 }
                ],
                attendance: 94.5,
                turnover: 8.2
            },
            inventory: {
                turnover: {
                    'مكونات طازجة': 3.2,
                    'مكونات جافة': 1.8,
                    'مشروبات': 2.5,
                    'معدات': 0.8
                },
                waste: 12.5,
                stockValue: 45000
            },
            financial: {
                profitLoss: [
                    { month: 'يناير', revenue: 220000, costs: 180000, profit: 40000 },
                    { month: 'فبراير', revenue: 235000, costs: 190000, profit: 45000 },
                    { month: 'مارس', revenue: 248000, costs: 195000, profit: 53000 },
                    { month: 'أبريل', revenue: 265000, costs: 205000, profit: 60000 },
                    { month: 'مايو', revenue: 272000, costs: 210000, profit: 62000 },
                    { month: 'يونيو', revenue: 285000, costs: 215000, profit: 70000 }
                ],
                expenses: {
                    'المواد الخام': 45,
                    'الرواتب': 25,
                    'الإيجار': 15,
                    'المرافق': 5,
                    'التسويق': 5,
                    'أخرى': 5
                },
                profitMargin: 28.5
            },
            marketing: {
                roi: {
                    'وسائل التواصل الاجتماعي': 320,
                    'البريد الإلكتروني': 180,
                    'إعلانات مدفوعة': 150,
                    'العروض الترويجية': 280,
                    'برامج الولاء': 420
                },
                campaigns: [
                    { name: 'عيد الفطر', reach: 5000, engagement: 12.5, conversion: 3.2 },
                    { name: 'العودة للمدارس', reach: 3000, engagement: 8.7, conversion: 2.8 },
                    { name: 'عطلة نهاية الأسبوع', reach: 4000, engagement: 10.2, conversion: 3.5 }
                ]
            }
        };
    }

    generateHeatMapData() {
        const data = [];
        for (let week = 0; week < 5; week++) {
            for (let day = 0; day < 7; day++) {
                data.push({
                    value: Math.floor(Math.random() * 100),
                    week: week,
                    day: day,
                    date: new Date(Date.now() - (35 - (week * 7 + day)) * 24 * 60 * 60 * 1000)
                });
            }
        }
        return data;
    }

    updateKPIs() {
        const overview = this.dashboardData.overview;
        
        document.getElementById('totalRevenue').textContent = overview.totalRevenue.toLocaleString();
        document.getElementById('totalOrders').textContent = overview.totalOrders.toLocaleString();
        document.getElementById('newCustomers').textContent = overview.newCustomers.toLocaleString();
        document.getElementById('avgOrderValue').textContent = overview.avgOrderValue.toFixed(1);
    }

    initializeCharts() {
        this.initializeRevenueChart();
        this.initializeCategoryChart();
        this.initializeTopItemsChart();
        this.initializeCustomerSegmentChart();
        this.initializeRetentionChart();
        this.initializeSatisfactionChart();
    }

    initializeRevenueChart() {
        const ctx = document.getElementById('revenueChart');
        if (!ctx) return;
        
        const labels = this.revenueView === 'daily' ? 
            Array.from({length: 30}, (_, i) => `يوم ${i + 1}`) :
            this.revenueView === 'weekly' ?
            ['الأسبوع 1', 'الأسبوع 2', 'الأسبوع 3', 'الأسبوع 4'] :
            ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو'];
        
        const data = this.revenueView === 'daily' ?
            this.dashboardData.overview.dailyRevenue :
            this.revenueView === 'weekly' ?
            this.dashboardData.overview.weeklyRevenue :
            this.dashboardData.overview.monthlyRevenue;
        
        this.charts.revenue = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'الإيرادات',
                    data: data,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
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

    initializeCategoryChart() {
        const ctx = document.getElementById('categoryChart');
        if (!ctx) return;
        
        const categories = Object.keys(this.dashboardData.overview.categoryRevenue);
        const revenues = Object.values(this.dashboardData.overview.categoryRevenue);
        
        this.charts.category = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: categories,
                datasets: [{
                    data: revenues,
                    backgroundColor: [
                        '#dc2626',
                        '#2563eb',
                        '#10b981',
                        '#f59e0b',
                        '#7c3aed'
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

    initializeTopItemsChart() {
        const ctx = document.getElementById('topItemsChart');
        if (!ctx) return;
        
        const items = this.dashboardData.overview.topItems;
        
        this.charts.topItems = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: items.map(item => item.name),
                datasets: [{
                    label: 'الإيرادات',
                    data: items.map(item => item.revenue),
                    backgroundColor: '#7c3aed'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                indexAxis: 'y',
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        beginAtZero: true,
                        grid: {
                            display: false
                        }
                    },
                    y: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    }

    initializeCustomerSegmentChart() {
        const ctx = document.getElementById('customerSegmentChart');
        if (!ctx) return;
        
        const segments = Object.keys(this.dashboardData.overview.customerSegments);
        const counts = Object.values(this.dashboardData.overview.customerSegments);
        
        this.charts.customerSegment = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: segments,
                datasets: [{
                    data: counts,
                    backgroundColor: [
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
                    },
                    title: {
                        display: true,
                        text: 'شرائح العملاء'
                    }
                }
            }
        });
    }

    initializeRetentionChart() {
        const ctx = document.getElementById('retentionChart');
        if (!ctx) return;
        
        this.charts.retention = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو'],
                datasets: [{
                    label: 'معدل الاحتفاظ',
                    data: [72, 74, 76, 75, 77, 78.5],
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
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
                    },
                    title: {
                        display: true,
                        text: 'معدل الاحتفاظ (%)'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: false,
                        min: 60,
                        max: 100,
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

    initializeSatisfactionChart() {
        const ctx = document.getElementById('satisfactionChart');
        if (!ctx) return;
        
        this.charts.satisfaction = new Chart(ctx, {
            type: 'radar',
            data: {
                labels: ['الجودة', 'الخدمة', 'السرعة', 'النظافة', 'القيمة', 'التنوع'],
                datasets: [{
                    label: 'رضا العملاء',
                    data: [4.5, 4.7, 4.3, 4.8, 4.2, 4.6],
                    borderColor: '#f59e0b',
                    backgroundColor: 'rgba(245, 158, 11, 0.2)',
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    title: {
                        display: true,
                        text: 'مؤشرات الرضا'
                    }
                },
                scales: {
                    r: {
                        beginAtZero: true,
                        max: 5,
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    }

    renderCharts() {
        // Update all charts with current data
        Object.keys(this.charts).forEach(chartKey => {
            if (this.charts[chartKey]) {
                this.charts[chartKey].update();
            }
        });
    }

    renderHeatMap() {
        const container = document.getElementById('heatMap');
        if (!container) return;
        
        const data = this.dashboardData.overview.heatMapData;
        
        container.innerHTML = data.map(cell => {
            const intensity = cell.value / 100;
            const color = this.getHeatMapColor(intensity);
            return `
                <div class="heat-cell" 
                     style="background-color: ${color}"
                     title="${cell.date.toLocaleDateString('ar-SA')}: ${cell.value} نشاط"
                     onclick="biDashboard.showHeatMapDetails(${cell.value}, '${cell.date.toLocaleDateString('ar-SA')}')">
                </div>
            `;
        }).join('');
    }

    getHeatMapColor(intensity) {
        if (intensity < 0.2) return '#f3f4f6';
        if (intensity < 0.4) return '#dbeafe';
        if (intensity < 0.6) return '#60a5fa';
        if (intensity < 0.8) return '#2563eb';
        return '#1e40af';
    }

    generateAIInsights() {
        this.insights = [
            {
                id: 1,
                type: 'opportunity',
                title: 'فرصة لزيادة الإيرادات',
                description: 'زيادة الطلبات في عطلة نهاية الأسبوع بنسبة 25% مقارنة ببقية الأيام',
                recommendation: 'اقترح عروض خاصة للعطلات وزد ساعات العمل',
                impact: 'high',
                confidence: 0.85
            },
            {
                id: 2,
                type: 'warning',
                title: 'انخفاض في رضا العملاء',
                description: 'انخفاض مؤشر سرعة الخدمة بنسبة 8% هذا الشهر',
                recommendation: 'قم بتدريب الموظفين على تحسين سرعة تقديم الطلبات',
                impact: 'medium',
                confidence: 0.72
            },
            {
                id: 3,
                type: 'success',
                title: 'أداء ممتاز للمشروبات',
                description: 'زيادة مبيعات المشروبات بنسبة 32% بفضل الحملة التسويقية',
                recommendation: 'واصل التركيز على المشروبات وأضف أصناف جديدة',
                impact: 'medium',
                confidence: 0.91
            },
            {
                id: 4,
                type: 'cost',
                title: 'فرصة لتقليل التكاليف',
                description: 'هدر المواد الغذائية بنسبة 15% يمكن تقليله',
                recommendation: 'تحسين إدارة المخزون وتطبيق نظام الطلب المسبق',
                impact: 'high',
                confidence: 0.78
            },
            {
                id: 5,
                type: 'customer',
                title: 'احتفاظ بالعملاء VIP',
                description: 'فقدان 3 عملاء VIP هذا الشهر',
                recommendation: 'تواصل مع العملاء المفقودين وقدم عروضاً حصرية',
                impact: 'high',
                confidence: 0.83
            },
            {
                id: 6,
                type: 'marketing',
                title: 'نجاح حملة التواصل الاجتماعي',
                description: 'معدل التفاعل 12.5% أعلى من المتوسط بـ 45%',
                recommendation: 'استثمر أكثر في وسائل التواصل الاجتماعي',
                impact: 'medium',
                confidence: 0.89
            }
        ];
        
        this.renderInsights();
    }

    renderInsights() {
        const container = document.getElementById('insightsContainer');
        if (!container) return;
        
        container.innerHTML = this.insights.map(insight => this.createInsightCard(insight)).join('');
    }

    createInsightCard(insight) {
        const icon = insight.type === 'opportunity' ? 'fa-lightbulb' :
                    insight.type === 'warning' ? 'fa-exclamation-triangle' :
                    insight.type === 'success' ? 'fa-check-circle' :
                    insight.type === 'cost' ? 'fa-money-bill' :
                    insight.type === 'customer' ? 'fa-users' :
                    'fa-bullhorn';
        
        const color = insight.type === 'opportunity' ? 'text-blue-600' :
                     insight.type === 'warning' ? 'text-yellow-600' :
                     insight.type === 'success' ? 'text-green-600' :
                     insight.type === 'cost' ? 'text-red-600' :
                     insight.type === 'customer' ? 'text-purple-600' :
                     'text-indigo-600';
        
        return `
            <div class="insight-card fade-in">
                <div class="flex items-start mb-3">
                    <i class="fas ${icon} ${color} ml-3 mt-1"></i>
                    <div class="flex-1">
                        <h4 class="font-semibold">${insight.title}</h4>
                        <p class="text-sm text-gray-700 mt-1">${insight.description}</p>
                    </div>
                </div>
                <div class="mb-3">
                    <p class="text-sm font-medium text-gray-800">التوصية:</p>
                    <p class="text-sm text-gray-700">${insight.recommendation}</p>
                </div>
                <div class="flex justify-between items-center">
                    <span class="text-xs text-gray-500">
                        الثقة: ${Math.round(insight.confidence * 100)}%
                    </span>
                    <button onclick="biDashboard.applyInsight(${insight.id})" class="text-sm bg-yellow-600 text-white px-3 py-1 rounded hover:bg-yellow-700 transition">
                        تطبيق
                    </button>
                </div>
            </div>
        `;
    }

    loadAvailableReports() {
        this.reports = [
            {
                id: 1,
                name: 'تقرير المبيعات الشهري',
                description: 'تحليل شامل للمبيعات والإيرادات',
                type: 'sales',
                frequency: 'monthly',
                lastGenerated: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
                format: 'PDF',
                size: '2.3 MB'
            },
            {
                id: 2,
                name: 'تحليل العملاء',
                description: 'سلوك العملاء والشرائح والرضا',
                type: 'customers',
                frequency: 'weekly',
                lastGenerated: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
                format: 'Excel',
                size: '1.8 MB'
            },
            {
                id: 3,
                name: 'أداء القائمة',
                description: 'تحليل شعبية الأطباق والربحية',
                type: 'menu',
                frequency: 'monthly',
                lastGenerated: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
                format: 'PDF',
                size: '1.5 MB'
            },
            {
                id: 4,
                name: 'التقرير المالي',
                description: 'الأرباح والخسائر والتكاليف',
                type: 'financial',
                frequency: 'monthly',
                lastGenerated: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
                format: 'PDF',
                size: '2.1 MB'
            },
            {
                id: 5,
                name: 'كفاءة الموظفين',
                description: 'أداء وإنتاجية الموظفين',
                type: 'staff',
                frequency: 'weekly',
                lastGenerated: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
                format: 'Excel',
                size: '1.2 MB'
            },
            {
                id: 6,
                name: 'تحليل المخزون',
                description: 'دوران المخزون والهدر',
                type: 'inventory',
                frequency: 'weekly',
                lastGenerated: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
                format: 'PDF',
                size: '1.7 MB'
            }
        ];
        
        this.renderReports();
    }

    renderReports() {
        const container = document.getElementById('reportsContainer');
        if (!container) return;
        
        container.innerHTML = this.reports.map(report => this.createReportCard(report)).join('');
    }

    createReportCard(report) {
        const typeIcon = report.type === 'sales' ? 'fa-shopping-cart' :
                        report.type === 'customers' ? 'fa-users' :
                        report.type === 'menu' ? 'fa-utensils' :
                        report.type === 'financial' ? 'fa-dollar-sign' :
                        report.type === 'staff' ? 'fa-user-tie' :
                        'fa-box';
        
        const frequencyText = report.frequency === 'daily' ? 'يومي' :
                             report.frequency === 'weekly' ? 'أسبوعي' :
                             report.frequency === 'monthly' ? 'شهري' : 'سنوي';
        
        return `
            <div class="report-card slide-in" onclick="biDashboard.downloadReport(${report.id})">
                <div class="flex items-start mb-3">
                    <i class="fas ${typeIcon} text-purple-600 ml-3 mt-1"></i>
                    <div class="flex-1">
                        <h4 class="font-semibold">${report.name}</h4>
                        <p class="text-sm text-gray-600">${report.description}</p>
                    </div>
                </div>
                <div class="grid grid-cols-2 gap-2 text-sm mb-3">
                    <div>
                        <span class="text-gray-500">التكرار:</span>
                        <span class="font-bold">${frequencyText}</span>
                    </div>
                    <div>
                        <span class="text-gray-500">الحجم:</span>
                        <span class="font-bold">${report.size}</span>
                    </div>
                </div>
                <div class="flex justify-between items-center">
                    <span class="text-xs text-gray-500">
                        آخر تحديث: ${report.lastGenerated.toLocaleDateString('ar-SA')}
                    </span>
                    <div class="flex gap-2">
                        <button onclick="event.stopPropagation(); biDashboard.generateReport(${report.id})" class="text-sm bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 transition">
                            إنشاء
                        </button>
                        <button onclick="event.stopPropagation(); biDashboard.scheduleReport(${report.id})" class="text-sm bg-purple-600 text-white px-3 py-1 rounded hover:bg-purple-700 transition">
                            جدولة
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    // Action methods
    switchSection(section) {
        // Hide all sections
        document.querySelectorAll('[id$="Section"]').forEach(el => {
            el.classList.add('hidden');
        });
        
        // Show selected section
        const sectionElement = document.getElementById(section + 'Section');
        if (sectionElement) {
            sectionElement.classList.remove('hidden');
        }
        
        // Update navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        event.target.classList.add('active');
        
        this.currentSection = section;
        this.loadSectionData(section);
    }

    loadSectionData(section) {
        // Load section-specific data and charts
        switch(section) {
            case 'sales':
                this.initializeSalesCharts();
                break;
            case 'customers':
                this.initializeCustomerCharts();
                break;
            case 'menu':
                this.initializeMenuCharts();
                break;
            case 'staff':
                this.initializeStaffCharts();
                break;
            case 'inventory':
                this.initializeInventoryCharts();
                break;
            case 'financial':
                this.initializeFinancialCharts();
                break;
            case 'marketing':
                this.initializeMarketingCharts();
                break;
        }
    }

    initializeSalesCharts() {
        // Initialize sales-specific charts
        const ctx = document.getElementById('salesTrendChart');
        if (ctx && !this.charts.salesTrend) {
            const data = this.dashboardData.sales.salesTrend;
            this.charts.salesTrend = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: data.map(d => d.month),
                    datasets: [
                        {
                            label: 'الإيرادات',
                            data: data.map(d => d.revenue),
                            borderColor: '#10b981',
                            backgroundColor: 'rgba(16, 185, 129, 0.1)',
                            tension: 0.4
                        },
                        {
                            label: 'الطلبات',
                            data: data.map(d => d.orders),
                            borderColor: '#3b82f6',
                            backgroundColor: 'rgba(59, 130, 246, 0.1)',
                            tension: 0.4,
                            yAxisID: 'y1'
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            type: 'linear',
                            display: true,
                            position: 'left',
                            grid: {
                                display: false
                            }
                        },
                        y1: {
                            type: 'linear',
                            display: true,
                            position: 'right',
                            grid: {
                                drawOnChartArea: false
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
    }

    initializeCustomerCharts() {
        // Initialize customer-specific charts
        const ctx = document.getElementById('customerBehaviorChart');
        if (ctx && !this.charts.customerBehavior) {
            const behavior = this.dashboardData.customers.behavior;
            this.charts.customerBehavior = new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: Object.keys(behavior),
                    datasets: [{
                        data: Object.values(behavior),
                        backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444']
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
    }

    initializeMenuCharts() {
        // Initialize menu-specific charts
        const ctx = document.getElementById('menuPerformanceChart');
        if (ctx && !this.charts.menuPerformance) {
            const performance = this.dashboardData.menu.performance;
            this.charts.menuPerformance = new Chart(ctx, {
                type: 'scatter',
                data: {
                    datasets: [{
                        label: 'الأطباق',
                        data: performance.map(item => ({
                            x: item.popularity,
                            y: item.profit
                        })),
                        backgroundColor: '#7c3aed',
                        pointRadius: 8,
                        pointHoverRadius: 10
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        x: {
                            title: {
                                display: true,
                                text: 'الشعبية'
                            },
                            min: 0,
                            max: 100
                        },
                        y: {
                            title: {
                                display: true,
                                text: 'الربحية (%)'
                            },
                            min: 0,
                            max: 100
                        }
                    }
                }
            });
        }
    }

    initializeStaffCharts() {
        // Initialize staff-specific charts
        const ctx = document.getElementById('staffPerformanceChart');
        if (ctx && !this.charts.staffPerformance) {
            const performance = this.dashboardData.staff.performance;
            this.charts.staffPerformance = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: performance.map(staff => staff.name),
                    datasets: [
                        {
                            label: 'الإنتاجية',
                            data: performance.map(staff => staff.productivity),
                            backgroundColor: '#3b82f6'
                        },
                        {
                            label: 'الرضا',
                            data: performance.map(staff => staff.satisfaction * 20),
                            backgroundColor: '#10b981'
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: true,
                            max: 100,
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
    }

    initializeInventoryCharts() {
        // Initialize inventory-specific charts
        const ctx = document.getElementById('inventoryTurnoverChart');
        if (ctx && !this.charts.inventoryTurnover) {
            const turnover = this.dashboardData.inventory.turnover;
            this.charts.inventoryTurnover = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: Object.keys(turnover),
                    datasets: [{
                        label: 'معدل الدوران',
                        data: Object.values(turnover),
                        backgroundColor: '#ef4444'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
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
    }

    initializeFinancialCharts() {
        // Initialize financial-specific charts
        const ctx = document.getElementById('profitLossChart');
        if (ctx && !this.charts.profitLoss) {
            const profitLoss = this.dashboardData.financial.profitLoss;
            this.charts.profitLoss = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: profitLoss.map(pl => pl.month),
                    datasets: [
                        {
                            label: 'الإيرادات',
                            data: profitLoss.map(pl => pl.revenue),
                            backgroundColor: '#10b981'
                        },
                        {
                            label: 'التكاليف',
                            data: profitLoss.map(pl => pl.costs),
                            backgroundColor: '#ef4444'
                        },
                        {
                            label: 'الربح',
                            data: profitLoss.map(pl => pl.profit),
                            backgroundColor: '#3b82f6'
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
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
    }

    initializeMarketingCharts() {
        // Initialize marketing-specific charts
        const ctx = document.getElementById('marketingRoiChart');
        if (ctx && !this.charts.marketingRoi) {
            const roi = this.dashboardData.marketing.roi;
            this.charts.marketingRoi = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: Object.keys(roi),
                    datasets: [{
                        label: 'العائد على الاستثمار (%)',
                        data: Object.values(roi),
                        backgroundColor: '#7c3aed'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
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
    }

    setDateRange(range) {
        this.currentDateRange = range;
        
        // Update date range UI
        document.querySelectorAll('.date-range-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        event.target.classList.add('active');
        
        // Reload data with new date range
        this.loadDashboardData();
    }

    setRevenueView(view) {
        this.revenueView = view;
        
        // Update filter UI
        document.querySelectorAll('.filter-chip').forEach(chip => {
            chip.classList.remove('active');
        });
        event.target.classList.add('active');
        
        // Update revenue chart
        this.initializeRevenueChart();
    }

    refreshData() {
        this.showNotification('جاري تحديث البيانات...', 'info');
        this.loadDashboardData();
    }

    exportAllReports() {
        this.showNotification('جاري تصدير جميع التقارير...', 'info');
        // Implement export functionality
    }

    generateCustomReport() {
        this.showNotification('فتح منشئ التقرير المخصص...', 'info');
        // Implement custom report generator
    }

    applyInsight(insightId) {
        const insight = this.insights.find(i => i.id === insightId);
        if (insight) {
            this.showNotification(`تطبيق التوصية: ${insight.title}`, 'success');
            // Implement insight application logic
        }
    }

    downloadReport(reportId) {
        const report = this.reports.find(r => r.id === reportId);
        if (report) {
            this.showNotification(`جاري تحميل: ${report.name}`, 'info');
            // Implement report download logic
        }
    }

    generateReport(reportId) {
        const report = this.reports.find(r => r.id === reportId);
        if (report) {
            this.showNotification(`جاري إنشاء: ${report.name}`, 'info');
            // Implement report generation logic
        }
    }

    scheduleReport(reportId) {
        const report = this.reports.find(r => r.id === reportId);
        if (report) {
            this.showNotification(`جدولة: ${report.name}`, 'success');
            // Implement report scheduling logic
        }
    }

    showHeatMapDetails(value, date) {
        this.showNotification(`نشاط في ${date}: ${value} عملية`, 'info');
    }

    setupEventListeners() {
        // Add any additional event listeners
    }

    startRealTimeUpdates() {
        // Update dashboard data every 5 minutes
        this.refreshInterval = setInterval(() => {
            this.loadDashboardData();
        }, 300000);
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

    // Cleanup method
    destroy() {
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
        }
        
        // Destroy all charts
        Object.keys(this.charts).forEach(chartKey => {
            if (this.charts[chartKey]) {
                this.charts[chartKey].destroy();
            }
        });
    }
}

// Initialize BI Dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.biDashboard = new BIDashboardSystem();
});

// Make biDashboard globally accessible
window.biDashboard = biDashboard;
