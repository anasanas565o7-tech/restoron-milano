// Advanced Customer Segmentation System
class CustomerSegmentationSystem {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.segments = [];
        this.customers = [];
        this.campaigns = [];
        this.insights = [];
        this.behaviorData = {};
        this.predictions = {};
        this.filters = {
            segment: 'all'
        };
        this.charts = {};
        this.init();
    }

    init() {
        this.loadSegmentationData();
        this.initializeCharts();
        this.setupEventListeners();
        this.startRealTimeUpdates();
        this.generatePredictions();
    }

    async loadSegmentationData() {
        try {
            const response = await fetch(`${this.apiUrl}/customer-segmentation`);
            const result = await response.json();
            
            if (result.success) {
                this.segments = result.data.segments;
                this.customers = result.data.customers;
                this.campaigns = result.data.campaigns;
                this.insights = result.data.insights;
                this.behaviorData = result.data.behaviorData;
            } else {
                this.generateMockData();
            }
            
            this.renderSegments();
            this.renderCustomerProfiles();
            this.renderCampaigns();
            this.renderInsights();
            this.renderHeatMap();
            this.updateStats();
        } catch (error) {
            console.error('Failed to load segmentation data:', error);
            this.generateMockData();
            this.renderSegments();
            this.renderCustomerProfiles();
            this.renderCampaigns();
            this.renderInsights();
            this.renderHeatMap();
            this.updateStats();
        }
    }

    generateMockData() {
        this.segments = [
            {
                id: 'vip',
                name: 'عملاء VIP',
                description: 'عملاء ذوو قيمة عالية وتكرار زيارة عالي',
                count: 45,
                percentage: 12.5,
                avgOrderValue: 280,
                avgVisitsPerMonth: 8,
                totalRevenue: 12600,
                characteristics: ['قيمة شراء عالية', 'ولاء قوي', 'يطلبون أطباق مميزة'],
                recommendations: ['عروض حصرية', 'خدمة متميزة', 'دعوات خاصة'],
                trends: { direction: 'up', change: 15 },
                color: '#f59e0b'
            },
            {
                id: 'loyal',
                name: 'عملاء أوفياء',
                description: 'عملاء منتظمون مع ولاء متوسط',
                count: 128,
                percentage: 35.6,
                avgOrderValue: 120,
                avgVisitsPerMonth: 4,
                totalRevenue: 15360,
                characteristics: ['زيارات منتظمة', 'يطلبون نفس الأطباق', 'متفاعلون مع العروض'],
                recommendations: ['برنامج ولاء', 'عروض شهرية', 'توصيات مخصصة'],
                trends: { direction: 'stable', change: 5 },
                color: '#10b981'
            },
            {
                id: 'regular',
                name: 'عملاء عاديون',
                description: 'عملاء بزيارات غير منتظمة',
                count: 156,
                percentage: 43.3,
                avgOrderValue: 85,
                avgVisitsPerMonth: 2,
                totalRevenue: 13260,
                characteristics: ['زيارات متفرقة', 'قيمة شراء متوسطة', 'حساسية للأسعار'],
                recommendations: ['عروض تنافسية', 'برنامج مكافآت', 'تذكيرات دورية'],
                trends: { direction: 'down', change: -8 },
                color: '#3b82f6'
            },
            {
                id: 'new',
                name: 'عملاء جدد',
                description: 'عملاء انضموا مؤخراً',
                count: 25,
                percentage: 6.9,
                avgOrderValue: 95,
                avgVisitsPerMonth: 1,
                totalRevenue: 2375,
                characteristics: ['تجربة أولى', 'فضوليون', 'يبحثون عن عروض'],
                recommendations: ['عروض ترحيبية', 'توجيه للقائمة', 'تقييم سريع'],
                trends: { direction: 'up', change: 25 },
                color: '#8b5cf6'
            },
            {
                id: 'at-risk',
                name: 'عملاء في خطر',
                description: 'عملاء لم يعودوا منذ فترة',
                count: 6,
                percentage: 1.7,
                avgOrderValue: 75,
                avgVisitsPerMonth: 0.5,
                totalRevenue: 450,
                characteristics: ['انقطاع عن الزيارة', 'توقف عن الطلب', 'قد يكونوا منافسين'],
                recommendations: ['عروض استرجاع', 'تواصل شخصي', 'استبيان رضا'],
                trends: { direction: 'down', change: -30 },
                color: '#ef4444'
            }
        ];

        this.customers = [
            {
                id: 1,
                name: 'أحمد محمد',
                email: 'ahmed@email.com',
                phone: '0501234567',
                segment: 'vip',
                joinDate: new Date('2023-01-15'),
                lastVisit: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
                totalOrders: 45,
                totalSpent: 12600,
                avgOrderValue: 280,
                favoriteItems: ['بيتزا مارغريتا', 'لازانيا', 'تيروميسو'],
                preferences: ['مقعد بالقرب من النافذة', 'بدون بصلة', 'مشروبات ساخنة'],
                loyaltyPoints: 2500,
                tier: 'platinum',
                visitFrequency: 'weekly',
                satisfactionScore: 4.8,
                prediction: {
                    returnProbability: 92,
                    nextVisitDays: 5,
                    expectedValue: 320,
                    churnRisk: 8
                }
            },
            {
                id: 2,
                name: 'فاطمة عبدالله',
                email: 'fatima@email.com',
                phone: '0501234568',
                segment: 'loyal',
                joinDate: new Date('2023-03-20'),
                lastVisit: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
                totalOrders: 28,
                totalSpent: 3360,
                avgOrderValue: 120,
                favoriteItems: ['باستا كربونارا', 'سلطة قيصر'],
                preferences: ['وجبات خفيفة', 'مشروبات باردة'],
                loyaltyPoints: 1200,
                tier: 'gold',
                visitFrequency: 'bi-weekly',
                satisfactionScore: 4.5,
                prediction: {
                    returnProbability: 85,
                    nextVisitDays: 8,
                    expectedValue: 150,
                    churnRisk: 15
                }
            },
            {
                id: 3,
                name: 'محمد سالم',
                email: 'mohammed@email.com',
                phone: '0501234569',
                segment: 'at-risk',
                joinDate: new Date('2023-06-10'),
                lastVisit: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
                totalOrders: 8,
                totalSpent: 600,
                avgOrderValue: 75,
                favoriteItems: ['بيتزا ببرجر'],
                preferences: ['توصيل سريع'],
                loyaltyPoints: 200,
                tier: 'bronze',
                visitFrequency: 'monthly',
                satisfactionScore: 3.2,
                prediction: {
                    returnProbability: 35,
                    nextVisitDays: 30,
                    expectedValue: 80,
                    churnRisk: 65
                }
            }
        ];

        this.campaigns = [
            {
                id: 1,
                name: 'عروض VIP الصيفية',
                targetSegment: 'vip',
                type: 'exclusive',
                status: 'active',
                startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
                endDate: new Date(Date.now() + 23 * 24 * 60 * 60 * 1000),
                budget: 5000,
                targetCustomers: 45,
                engagedCustomers: 32,
                conversionRate: 71,
                revenue: 8960,
                roi: 79
            },
            {
                id: 2,
                name: 'استرجاع العملاء المفقودين',
                targetSegment: 'at-risk',
                type: 'retention',
                status: 'active',
                startDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
                endDate: new Date(Date.now() + 27 * 24 * 60 * 60 * 1000),
                budget: 2000,
                targetCustomers: 6,
                engagedCustomers: 4,
                conversionRate: 67,
                revenue: 320,
                roi: -84
            },
            {
                id: 3,
                name: 'عروض الترحيب للعملاء الجدد',
                targetSegment: 'new',
                type: 'acquisition',
                status: 'planned',
                startDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
                endDate: new Date(Date.now() + 31 * 24 * 60 * 60 * 1000),
                budget: 3000,
                targetCustomers: 30,
                engagedCustomers: 0,
                conversionRate: 0,
                revenue: 0,
                roi: 0
            }
        ];

        this.insights = [
            {
                id: 1,
                type: 'opportunity',
                title: 'فرصة زيادة الإيرادات',
                description: 'عملاء VIP يمثلون 12.5% من العملاء ولكنهم يساهمون بـ 30% من الإيرادات',
                impact: 'high',
                confidence: 85,
                recommendation: 'استثمر في خدمة VIP متميزة وزيادة العروض الحصرية',
                potentialRevenue: 15000
            },
            {
                id: 2,
                type: 'warning',
                title: 'انخفاض ولاء العملاء العاديين',
                description: 'انخفضت زيارات العملاء العاديين بنسبة 8% في الشهر الماضي',
                impact: 'medium',
                confidence: 72,
                recommendation: 'قم بإطلاق برنامج مكافآت جذاب وعروض تنافسية',
                potentialRevenue: -8000
            },
            {
                id: 3,
                type: 'trend',
                title: 'زيادة العملاء الجدد',
                description: 'زيادة 25% في عدد العملاء الجدد بفضل حملات التسويق الرقمي',
                impact: 'medium',
                confidence: 90,
                recommendation: 'حافظ على استراتيجيات التسويق الناجحة واستثمر في تحويلهم لعملاء أوفياء',
                potentialRevenue: 5000
            }
        ];

        this.behaviorData = {
            dailyActivity: [45, 52, 38, 65, 48, 72, 58],
            weeklyTrends: [320, 380, 350, 420, 390, 450, 410],
            monthlyGrowth: [12, 15, 8, 22, 18, 25, 20, 28],
            segmentDistribution: [12.5, 35.6, 43.3, 6.9, 1.7]
        };
    }

    renderSegments() {
        const container = document.getElementById('segmentsGrid');
        if (!container) return;
        
        container.innerHTML = this.segments.map(segment => this.createSegmentCard(segment)).join('');
    }

    createSegmentCard(segment) {
        const trendIcon = segment.trends.direction === 'up' ? 'fa-arrow-up text-green-600' :
                         segment.trends.direction === 'down' ? 'fa-arrow-down text-red-600' :
                         'fa-minus text-gray-600';
        
        return `
            <div class="segment-card fade-in">
                <div class="flex justify-between items-start mb-4">
                    <div>
                        <h3 class="text-lg font-bold">${segment.name}</h3>
                        <span class="segment-badge ${segment.id}-segment">${segment.count} عميل</span>
                    </div>
                    <div class="text-left">
                        <p class="text-2xl font-bold" style="color: ${segment.color}">${segment.percentage}%</p>
                        <div class="flex items-center">
                            <i class="fas ${trendIcon} ml-1"></i>
                            <span class="text-sm">${Math.abs(segment.trends.change)}%</span>
                        </div>
                    </div>
                </div>
                
                <p class="text-gray-600 text-sm mb-4">${segment.description}</p>
                
                <div class="grid grid-cols-2 gap-3 mb-4">
                    <div class="text-center p-2 bg-gray-50 rounded">
                        <p class="text-xs text-gray-500">متوسط الطلب</p>
                        <p class="font-bold text-purple-600">${segment.avgOrderValue} ر.س</p>
                    </div>
                    <div class="text-center p-2 bg-gray-50 rounded">
                        <p class="text-xs text-gray-500">زيارات/شهر</p>
                        <p class="font-bold text-blue-600">${segment.avgVisitsPerMonth}</p>
                    </div>
                </div>
                
                <div class="mb-4">
                    <p class="text-sm font-semibold text-gray-700 mb-2">الخصائص:</p>
                    <div class="flex flex-wrap gap-1">
                        ${segment.characteristics.map(char => `
                            <span class="bg-purple-100 text-purple-700 px-2 py-1 rounded text-xs">${char}</span>
                        `).join('')}
                    </div>
                </div>
                
                <div class="mb-4">
                    <p class="text-sm font-semibold text-gray-700 mb-2">التوصيات:</p>
                    <ul class="text-xs text-gray-600 space-y-1">
                        ${segment.recommendations.map(rec => `
                            <li class="flex items-center">
                                <i class="fas fa-check text-green-500 ml-1"></i>
                                ${rec}
                            </li>
                        `).join('')}
                    </ul>
                </div>
                
                <div class="flex gap-2">
                    <button onclick="segmentSystem.viewSegmentCustomers('${segment.id}')" class="flex-1 action-btn">
                        <i class="fas fa-users ml-1"></i>
                        عرض العملاء
                    </button>
                    <button onclick="segmentSystem.createCampaign('${segment.id}')" class="flex-1 action-btn">
                        <i class="fas fa-bullhorn ml-1"></i>
                        حملة جديدة
                    </button>
                </div>
            </div>
        `;
    }

    renderCustomerProfiles() {
        const container = document.getElementById('customerProfiles');
        if (!container) return;
        
        let filteredCustomers = this.filterCustomers();
        
        if (filteredCustomers.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">لا توجد ملفات عملاء مطابقة</p>';
            return;
        }
        
        container.innerHTML = filteredCustomers.map(customer => this.createCustomerProfile(customer)).join('');
    }

    filterCustomers() {
        if (this.filters.segment === 'all') {
            return this.customers;
        }
        return this.customers.filter(customer => customer.segment === this.filters.segment);
    }

    createCustomerProfile(customer) {
        const segmentInfo = this.segments.find(s => s.id === customer.segment);
        const segmentClass = `${customer.segment}-segment`;
        const riskLevel = customer.prediction.churnRisk > 50 ? 'text-red-600' :
                         customer.prediction.churnRisk > 25 ? 'text-yellow-600' :
                         'text-green-600';
        
        return `
            <div class="customer-profile fade-in">
                <div class="flex justify-between items-start mb-3">
                    <div>
                        <h4 class="font-bold text-lg">${customer.name}</h4>
                        <span class="segment-badge ${segmentClass}">${segmentInfo.name}</span>
                    </div>
                    <div class="text-left">
                        <div class="flex items-center">
                            <i class="fas fa-star text-yellow-500 ml-1"></i>
                            <span class="font-bold">${customer.satisfactionScore}</span>
                        </div>
                        <span class="text-xs text-gray-500">رضا</span>
                    </div>
                </div>
                
                <div class="grid grid-cols-2 gap-2 mb-3 text-sm">
                    <div>
                        <span class="text-gray-500">الطلبات:</span>
                        <span class="font-bold">${customer.totalOrders}</span>
                    </div>
                    <div>
                        <span class="text-gray-500">إجمالي:</span>
                        <span class="font-bold">${customer.totalSpent} ر.س</span>
                    </div>
                    <div>
                        <span class="text-gray-500">متوسط:</span>
                        <span class="font-bold">${customer.avgOrderValue} ر.س</span>
                    </div>
                    <div>
                        <span class="text-gray-500">نقاط:</span>
                        <span class="font-bold">${customer.loyaltyPoints}</span>
                    </div>
                </div>
                
                <div class="mb-3">
                    <p class="text-xs text-gray-500 mb-1">المفضلة:</p>
                    <div class="flex flex-wrap gap-1">
                        ${customer.favoriteItems.slice(0, 3).map(item => `
                            <span class="bg-purple-100 text-purple-700 px-2 py-1 rounded text-xs">${item}</span>
                        `).join('')}
                    </div>
                </div>
                
                <div class="mb-3">
                    <div class="flex justify-between items-center mb-1">
                        <span class="text-xs text-gray-500">مخاطر الانصراف</span>
                        <span class="text-xs font-bold ${riskLevel}">${customer.prediction.churnRisk}%</span>
                    </div>
                    <div class="w-full bg-gray-200 rounded-full h-1.5">
                        <div class="bg-gradient-to-r from-green-400 to-red-500 h-1.5 rounded-full" 
                             style="width: ${customer.prediction.churnRisk}%"></div>
                    </div>
                </div>
                
                <div class="flex gap-2">
                    <button onclick="segmentSystem.showCustomerDetail(${customer.id})" class="flex-1 bg-blue-600 text-white py-1 rounded text-sm hover:bg-blue-700 transition">
                        <i class="fas fa-eye ml-1"></i>
                        تفاصيل
                    </button>
                    <button onclick="segmentSystem.contactCustomer(${customer.id})" class="flex-1 bg-green-600 text-white py-1 rounded text-sm hover:bg-green-700 transition">
                        <i class="fas fa-envelope ml-1"></i>
                        تواصل
                    </button>
                </div>
            </div>
        `;
    }

    renderCampaigns() {
        const container = document.getElementById('campaignsContainer');
        if (!container) return;
        
        if (this.campaigns.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-4">لا توجد حملات حالية</p>';
            return;
        }
        
        container.innerHTML = this.campaigns.map(campaign => this.createCampaignCard(campaign)).join('');
    }

    createCampaignCard(campaign) {
        const statusColor = campaign.status === 'active' ? 'text-green-600' :
                           campaign.status === 'planned' ? 'text-blue-600' :
                           'text-gray-600';
        
        const roiColor = campaign.roi > 0 ? 'text-green-600' : 'text-red-600';
        
        return `
            <div class="campaign-card slide-in">
                <div class="flex justify-between items-start mb-3">
                    <div>
                        <h4 class="font-bold">${campaign.name}</h4>
                        <span class="text-sm ${statusColor}">${campaign.status}</span>
                    </div>
                    <div class="text-left">
                        <p class="font-bold ${roiColor}">${campaign.roi > 0 ? '+' : ''}${campaign.roi}%</p>
                        <span class="text-xs text-gray-500">ROI</span>
                    </div>
                </div>
                
                <div class="grid grid-cols-2 gap-2 mb-3 text-sm">
                    <div>
                        <span class="text-gray-500">المستهدفون:</span>
                        <span class="font-bold">${campaign.targetCustomers}</span>
                    </div>
                    <div>
                        <span class="text-gray-500">المتفاعلون:</span>
                        <span class="font-bold">${campaign.engagedCustomers}</span>
                    </div>
                    <div>
                        <span class="text-gray-500">التحويل:</span>
                        <span class="font-bold">${campaign.conversionRate}%</span>
                    </div>
                    <div>
                        <span class="text-gray-500">الإيرادات:</span>
                        <span class="font-bold">${campaign.revenue} ر.س</span>
                    </div>
                </div>
                
                <div class="flex gap-2">
                    <button onclick="segmentSystem.viewCampaignDetails(${campaign.id})" class="flex-1 bg-purple-600 text-white py-1 rounded text-sm hover:bg-purple-700 transition">
                        <i class="fas fa-chart-line ml-1"></i>
                        تحليل
                    </button>
                    <button onclick="segmentSystem.optimizeCampaign(${campaign.id})" class="flex-1 bg-orange-600 text-white py-1 rounded text-sm hover:bg-orange-700 transition">
                        <i class="fas fa-cog ml-1"></i>
                        تحسين
                    </button>
                </div>
            </div>
        `;
    }

    renderInsights() {
        const container = document.getElementById('insightsContainer');
        if (!container) return;
        
        if (this.insights.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-4">لا توجد رؤى حالية</p>';
            return;
        }
        
        container.innerHTML = this.insights.map(insight => this.createInsightCard(insight)).join('');
    }

    createInsightCard(insight) {
        const typeIcon = insight.type === 'opportunity' ? 'fa-lightbulb text-yellow-600' :
                        insight.type === 'warning' ? 'fa-exclamation-triangle text-red-600' :
                        'fa-chart-line text-blue-600';
        
        const impactColor = insight.impact === 'high' ? 'text-red-600' :
                           insight.impact === 'medium' ? 'text-yellow-600' :
                           'text-green-600';
        
        return `
            <div class="insight-card fade-in">
                <div class="flex items-start mb-3">
                    <i class="fas ${typeIcon} ml-3 mt-1"></i>
                    <div class="flex-1">
                        <h4 class="font-bold">${insight.title}</h4>
                        <p class="text-sm text-gray-700 mt-1">${insight.description}</p>
                    </div>
                </div>
                
                <div class="flex justify-between items-center mb-3 text-sm">
                    <div>
                        <span class="text-gray-500">الثقة:</span>
                        <span class="font-bold">${insight.confidence}%</span>
                    </div>
                    <div>
                        <span class="text-gray-500">الأثر:</span>
                        <span class="font-bold ${impactColor}">${insight.impact}</span>
                    </div>
                    <div>
                        <span class="text-gray-500">الإيرادات:</span>
                        <span class="font-bold ${insight.potentialRevenue > 0 ? 'text-green-600' : 'text-red-600'}">
                            ${insight.potentialRevenue > 0 ? '+' : ''}${insight.potentialRevenue} ر.س
                        </span>
                    </div>
                </div>
                
                <div class="mb-3">
                    <p class="text-sm font-semibold text-gray-700 mb-1">التوصية:</p>
                    <p class="text-xs text-gray-600">${insight.recommendation}</p>
                </div>
                
                <button onclick="segmentSystem.implementInsight(${insight.id})" class="w-full bg-yellow-600 text-white py-1 rounded text-sm hover:bg-yellow-700 transition">
                    <i class="fas fa-play ml-1"></i>
                    تطبيق التوصية
                </button>
            </div>
        `;
    }

    renderHeatMap() {
        const container = document.getElementById('heatMap');
        if (!container) return;
        
        // Generate heat map data for last 7 days
        const days = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
        const hours = Array.from({length: 24}, (_, i) => i);
        
        let html = '';
        
        // Add day labels
        days.forEach(day => {
            html += `<div class="text-xs text-gray-600 text-center">${day}</div>`;
        });
        
        // Add heat cells
        hours.forEach(hour => {
            days.forEach(() => {
                const intensity = Math.random();
                const color = intensity > 0.8 ? 'bg-blue-800' :
                             intensity > 0.6 ? 'bg-blue-600' :
                             intensity > 0.4 ? 'bg-blue-400' :
                             intensity > 0.2 ? 'bg-blue-200' :
                             'bg-gray-200';
                
                html += `<div class="heat-cell ${color}" title="الساعة ${hour}:00"></div>`;
            });
        });
        
        container.innerHTML = html;
    }

    initializeCharts() {
        this.initializeBehaviorChart();
    }

    initializeBehaviorChart() {
        const ctx = document.getElementById('behaviorChart');
        if (!ctx) return;
        
        this.charts.behavior = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
                datasets: [
                    {
                        label: 'عملاء VIP',
                        data: [12, 15, 10, 18, 14, 22, 16],
                        borderColor: '#f59e0b',
                        backgroundColor: 'rgba(245, 158, 11, 0.1)',
                        tension: 0.4
                    },
                    {
                        label: 'عملاء أوفياء',
                        data: [25, 28, 22, 32, 26, 35, 30],
                        borderColor: '#10b981',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        tension: 0.4
                    },
                    {
                        label: 'عملاء عاديون',
                        data: [8, 9, 6, 15, 8, 15, 12],
                        borderColor: '#3b82f6',
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                        tension: 0.4
                    }
                ]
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

    updateStats() {
        const totalCustomers = this.customers.length;
        const totalSegments = this.segments.length;
        const segmentationAccuracy = 87; // Mock accuracy
        const targetedCampaigns = this.campaigns.filter(c => c.status === 'active').length;
        
        document.getElementById('totalCustomers').textContent = totalCustomers;
        document.getElementById('totalSegments').textContent = totalSegments;
        document.getElementById('segmentationAccuracy').textContent = segmentationAccuracy + '%';
        document.getElementById('targetedCampaigns').textContent = targetedCampaigns;
        
        // Update additional stats
        const avgOrderValue = this.customers.reduce((sum, c) => sum + c.avgOrderValue, 0) / this.customers.length;
        const repeatRate = (this.customers.filter(c => c.totalOrders > 1).length / this.customers.length) * 100;
        
        document.getElementById('avgOrderValue').textContent = avgOrderValue.toFixed(0) + ' ر.س';
        document.getElementById('repeatRate').textContent = repeatRate.toFixed(0) + '%';
    }

    generatePredictions() {
        // Generate AI-powered predictions for each customer
        this.customers.forEach(customer => {
            customer.prediction = this.generateCustomerPrediction(customer);
        });
    }

    generateCustomerPrediction(customer) {
        // Mock AI prediction algorithm
        const baseReturnProbability = customer.segment === 'vip' ? 90 :
                                     customer.segment === 'loyal' ? 80 :
                                     customer.segment === 'regular' ? 60 :
                                     customer.segment === 'new' ? 70 : 30;
        
        const daysSinceLastVisit = Math.floor((Date.now() - customer.lastVisit) / (1000 * 60 * 60 * 24));
        const visitFrequencyPenalty = Math.min(daysSinceLastVisit * 2, 30);
        
        const returnProbability = Math.max(10, baseReturnProbability - visitFrequencyPenalty);
        const nextVisitDays = customer.segment === 'vip' ? 7 :
                             customer.segment === 'loyal' ? 14 :
                             customer.segment === 'regular' ? 21 : 30;
        
        const expectedValue = customer.avgOrderValue * (1 + (returnProbability / 100));
        const churnRisk = Math.max(5, 100 - returnProbability);
        
        return {
            returnProbability: Math.round(returnProbability),
            nextVisitDays: Math.round(nextVisitDays * (1 + daysSinceLastVisit / 30)),
            expectedValue: Math.round(expectedValue),
            churnRisk: Math.round(churnRisk)
        };
    }

    // Action methods
    async runSegmentation() {
        try {
            this.showNotification('جاري إعادة تقسيم العملاء...', 'info');
            
            const response = await fetch(`${this.apiUrl}/customer-segmentation/run`, {
                method: 'POST'
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.segments = result.data.segments;
                this.customers = result.data.customers;
                this.renderSegments();
                this.renderCustomerProfiles();
                this.updateStats();
                this.showNotification('تم إعادة تقسيم العملاء بنجاح', 'success');
            } else {
                this.showNotification('فشل إعادة التقسيم', 'error');
            }
        } catch (error) {
            console.error('Run segmentation error:', error);
            this.showNotification('حدث خطأ أثناء إعادة التقسيم', 'error');
        }
    }

    viewSegmentCustomers(segmentId) {
        this.filters.segment = segmentId;
        this.renderCustomerProfiles();
        
        // Update filter UI
        document.querySelectorAll('.filter-chip').forEach(chip => {
            chip.classList.remove('active');
        });
        
        const segmentName = this.segments.find(s => s.id === segmentId).name;
        this.showNotification(`عرض عملاء شريحة: ${segmentName}`, 'info');
    }

    createCampaign(segmentId) {
        const segment = this.segments.find(s => s.id === segmentId);
        console.log('Create campaign for segment:', segment);
        this.showNotification(`إنشاء حملة جديدة لشريحة: ${segment.name}`, 'info');
    }

    showCustomerDetail(customerId) {
        const customer = this.customers.find(c => c.id === customerId);
        if (!customer) return;
        
        const modal = document.getElementById('customerDetailModal');
        const content = document.getElementById('customerDetailContent');
        
        content.innerHTML = `
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <h4 class="font-bold text-lg mb-3">المعلومات الأساسية</h4>
                    <div class="space-y-2 text-sm">
                        <div class="flex justify-between">
                            <span class="text-gray-600">الاسم:</span>
                            <span class="font-bold">${customer.name}</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-gray-600">البريد:</span>
                            <span>${customer.email}</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-gray-600">الهاتف:</span>
                            <span>${customer.phone}</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-gray-600">تاريخ الانضمام:</span>
                            <span>${customer.joinDate.toLocaleDateString('ar-SA')}</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-gray-600">آخر زيارة:</span>
                            <span>${customer.lastVisit.toLocaleDateString('ar-SA')}</span>
                        </div>
                    </div>
                </div>
                
                <div>
                    <h4 class="font-bold text-lg mb-3">الإحصائيات</h4>
                    <div class="space-y-2 text-sm">
                        <div class="flex justify-between">
                            <span class="text-gray-600">إجمالي الطلبات:</span>
                            <span class="font-bold">${customer.totalOrders}</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-gray-600">إجمالي الإنفاق:</span>
                            <span class="font-bold">${customer.totalSpent} ر.س</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-gray-600">متوسط الطلب:</span>
                            <span class="font-bold">${customer.avgOrderValue} ر.س</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-gray-600">نقاط الولاء:</span>
                            <span class="font-bold">${customer.loyaltyPoints}</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-gray-600">درجة الرضا:</span>
                            <span class="font-bold">${customer.satisfactionScore}/5</span>
                        </div>
                    </div>
                </div>
                
                <div>
                    <h4 class="font-bold text-lg mb-3">التفضيلات</h4>
                    <div class="space-y-2">
                        <div>
                            <span class="text-sm text-gray-600">الأطباق المفضلة:</span>
                            <div class="flex flex-wrap gap-1 mt-1">
                                ${customer.favoriteItems.map(item => `
                                    <span class="bg-purple-100 text-purple-700 px-2 py-1 rounded text-xs">${item}</span>
                                `).join('')}
                            </div>
                        </div>
                        <div>
                            <span class="text-sm text-gray-600">التفضيلات الأخرى:</span>
                            <div class="flex flex-wrap gap-1 mt-1">
                                ${customer.preferences.map(pref => `
                                    <span class="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs">${pref}</span>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                </div>
                
                <div>
                    <h4 class="font-bold text-lg mb-3">التنبؤات</h4>
                    <div class="space-y-3">
                        <div>
                            <div class="flex justify-between items-center mb-1">
                                <span class="text-sm text-gray-600">احتمالية العودة</span>
                                <span class="text-sm font-bold text-green-600">${customer.prediction.returnProbability}%</span>
                            </div>
                            <div class="w-full bg-gray-200 rounded-full h-2">
                                <div class="bg-green-600 h-2 rounded-full" style="width: ${customer.prediction.returnProbability}%"></div>
                            </div>
                        </div>
                        <div>
                            <div class="flex justify-between items-center mb-1">
                                <span class="text-sm text-gray-600">القيمة المتوقعة</span>
                                <span class="text-sm font-bold text-blue-600">${customer.prediction.expectedValue} ر.س</span>
                            </div>
                            <div class="w-full bg-gray-200 rounded-full h-2">
                                <div class="bg-blue-600 h-2 rounded-full" style="width: 70%"></div>
                            </div>
                        </div>
                        <div>
                            <div class="flex justify-between items-center mb-1">
                                <span class="text-sm text-gray-600">مخاطر الانصراف</span>
                                <span class="text-sm font-bold text-red-600">${customer.prediction.churnRisk}%</span>
                            </div>
                            <div class="w-full bg-gray-200 rounded-full h-2">
                                <div class="bg-red-600 h-2 rounded-full" style="width: ${customer.prediction.churnRisk}%"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        modal.classList.remove('hidden');
    }

    closeCustomerDetail() {
        document.getElementById('customerDetailModal').classList.add('hidden');
    }

    contactCustomer(customerId) {
        const customer = this.customers.find(c => c.id === customerId);
        if (!customer) return;
        
        console.log('Contact customer:', customer);
        this.showNotification(`جاري التواصل مع ${customer.name}`, 'info');
    }

    viewCampaignDetails(campaignId) {
        const campaign = this.campaigns.find(c => c.id === campaignId);
        if (!campaign) return;
        
        console.log('View campaign details:', campaign);
        this.showNotification(`عرض تفاصيل الحملة: ${campaign.name}`, 'info');
    }

    optimizeCampaign(campaignId) {
        const campaign = this.campaigns.find(c => c.id === campaignId);
        if (!campaign) return;
        
        console.log('Optimize campaign:', campaign);
        this.showNotification(`جاري تحسين الحملة: ${campaign.name}`, 'info');
    }

    implementInsight(insightId) {
        const insight = this.insights.find(i => i.id === insightId);
        if (!insight) return;
        
        console.log('Implement insight:', insight);
        this.showNotification(`جاري تطبيق التوصية: ${insight.title}`, 'info');
    }

    filterProfiles(segment) {
        this.filters.segment = segment;
        this.renderCustomerProfiles();
        
        // Update filter UI
        document.querySelectorAll('.filter-chip').forEach(chip => {
            chip.classList.remove('active');
        });
        event.target.classList.add('active');
    }

    exportSegmentReport() {
        console.log('Export segment report');
        this.showNotification('جاري تصدير تقرير الشرائح...', 'info');
    }

    setupEventListeners() {
        // Setup any additional event listeners
    }

    startRealTimeUpdates() {
        // Update predictions every hour
        setInterval(() => {
            this.generatePredictions();
            this.renderCustomerProfiles();
        }, 3600000);
        
        // Refresh data every 30 minutes
        setInterval(() => {
            this.loadSegmentationData();
        }, 1800000);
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

// Initialize customer segmentation system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.segmentSystem = new CustomerSegmentationSystem();
});

// Make segmentSystem globally accessible
window.segmentSystem = segmentSystem;
