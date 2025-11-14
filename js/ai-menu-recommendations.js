// AI Menu Recommendations System
class AIMenuRecommendations {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.wsUrl = options.wsUrl || 'ws://localhost:3005/ai-recommendations';
        this.recommendations = [];
        this.models = [];
        this.analytics = {};
        this.customers = [];
        this.menuItems = [];
        this.wsConnection = null;
        this.currentRecommendation = null;
        this.currentModel = null;
        this.init();
    }

    init() {
        this.loadInitialData();
        this.setupEventListeners();
        this.connectWebSocket();
        this.startRealTimeAnalysis();
    }

    async loadInitialData() {
        try {
            const response = await fetch(`${this.apiUrl}/ai-menu-recommendations`);
            const result = await response.json();
            
            if (result.success) {
                this.recommendations = result.data.recommendations;
                this.models = result.data.models;
                this.analytics = result.data.analytics;
                this.customers = result.data.customers;
                this.menuItems = result.data.menuItems;
                this.renderDashboard();
            } else {
                this.generateMockData();
            }
        } catch (error) {
            console.error('Failed to load AI recommendations data:', error);
            this.generateMockData();
        }
    }

    generateMockData() {
        // Generate mock recommendations
        this.recommendations = [
            {
                id: 1,
                type: 'personal',
                title: 'بيتزا مارغريتا للعملاء الجدد',
                description: 'توصية شخصية للعملاء الجدد الذين يفضلون الأطباق الإيطالية الكلاسيكية',
                confidence: 92,
                reason: 'بناءً على تفضيلات العملاء الجدد وتاريخ الطلبات',
                targetAudience: 'العملاء الجدد',
                expectedImpact: 'زيادة المبيعات بنسبة 15%',
                status: 'active',
                createdAt: '2024-01-15T10:30:00',
                menuItems: ['بيتزا مارغريتا', 'سلطة قيصر']
            },
            {
                id: 2,
                type: 'popular',
                title: 'باستا ألبفريدو في وقت الغداء',
                description: 'ترويج الباستا ألبفريدو خلال أوقات الغداء بناءً على شعبيتها',
                confidence: 88,
                reason: 'أكثر الأطباق طلباً خلال وقت الغداء',
                targetAudience: 'جميع العملاء',
                expectedImpact: 'زيادة المبيعات بنسبة 12%',
                status: 'active',
                createdAt: '2024-01-15T11:00:00',
                menuItems: ['باستا ألبفريدو', 'مشروبات غازية']
            },
            {
                id: 3,
                type: 'seasonal',
                title: 'مشروبات الصيف المنعشة',
                description: 'توصية بالمشروبات الباردة والمنعشة لفصل الصيف',
                confidence: 85,
                reason: 'زيادة الطلب على المشروبات الباردة في الصيف',
                targetAudience: 'العملاء في فصل الصيف',
                expectedImpact: 'زيادة المبيعات بنسبة 20%',
                status: 'pending',
                createdAt: '2024-01-15T12:15:00',
                menuItems: ['عصير برتقال طازج', 'ليمونادة', 'شاي مثلج']
            },
            {
                id: 4,
                type: 'personal',
                title: 'ديكور الحلويات للعملاء الدائمين',
                description: 'عرض خاص على الحلويات للعملاء الدائمين',
                confidence: 90,
                reason: 'العملاء الدائمون يطلبون الحلويات بانتظام',
                targetAudience: 'العملاء الدائمون',
                expectedImpact: 'زيادة الولاء بنسبة 18%',
                status: 'active',
                createdAt: '2024-01-15T13:45:00',
                menuItems: [' tiramisu', 'بانا كوتا', 'جيلاتو']
            },
            {
                id: 5,
                type: 'popular',
                title: 'عروض العائلة في عطلة نهاية الأسبوع',
                description: 'عروض خاصة للعائلات خلال عطلة نهاية الأسبوع',
                confidence: 87,
                reason: 'زيادة عدد العائلات في عطلة نهاية الأسبوع',
                targetAudience: 'العائلات',
                expectedImpact: 'زيادة المبيعات بنسبة 25%',
                status: 'pending',
                createdAt: '2024-01-15T14:20:00',
                menuItems: ['بيتزا عائلية', 'باستا عائلية', 'مشروبات عائلية']
            },
            {
                id: 6,
                type: 'seasonal',
                title: 'أطباق الشتاء الدافئة',
                description: 'توصية بالأطباق الساخنة والدافئة لفصل الشتاء',
                confidence: 83,
                reason: 'زيادة الطلب على الأطباق الساخنة في الشتاء',
                targetAudience: 'العملاء في فصل الشتاء',
                expectedImpact: 'زيادة المبيعات بنسبة 16%',
                status: 'inactive',
                createdAt: '2024-01-15T15:00:00',
                menuItems: ['شوربة الطماطم', 'لازانيا ساخنة', 'شوكولاتة ساخنة']
            }
        ];

        // Generate mock AI models
        this.models = [
            {
                id: 1,
                name: 'نموذج التصفية التعاونية',
                type: 'collaborative',
                status: 'active',
                accuracy: 94,
                trainingProgress: 100,
                lastTrained: '2024-01-15T08:00:00',
                dataPoints: 15420,
                predictions: 1247,
                performance: 92
            },
            {
                id: 2,
                name: 'نموذج المحتوى',
                type: 'content',
                status: 'active',
                accuracy: 89,
                trainingProgress: 100,
                lastTrained: '2024-01-15T09:30:00',
                dataPoints: 12350,
                predictions: 987,
                performance: 87
            },
            {
                id: 3,
                name: 'النموذج الهجين',
                type: 'hybrid',
                status: 'training',
                accuracy: 0,
                trainingProgress: 75,
                lastTrained: null,
                dataPoints: 8900,
                predictions: 0,
                performance: 0
            },
            {
                id: 4,
                name: 'نموذج التعلم العميق',
                type: 'deep',
                status: 'inactive',
                accuracy: 0,
                trainingProgress: 0,
                lastTrained: null,
                dataPoints: 0,
                predictions: 0,
                performance: 0
            }
        ];

        // Generate mock analytics
        this.analytics = {
            totalRecommendations: 1247,
            acceptanceRate: 89,
            accuracyRate: 94,
            customerSatisfaction: 4.6,
            revenueIncrease: 23,
            activeCustomers: 456,
            popularItems: [
                { name: 'بيتزا مارغريتا', recommendations: 245, acceptance: 91 },
                { name: 'باستا ألبفريدو', recommendations: 198, acceptance: 87 },
                { name: 'سلطة قيصر', recommendations: 156, acceptance: 85 }
            ],
            customerSegments: [
                { name: 'العملاء الجدد', count: 89, recommendations: 234 },
                { name: 'العملاء الدائمون', count: 156, recommendations: 567 },
                { name: 'العملاء العائليون', count: 78, recommendations: 189 },
                { name: 'العملاء الفرديون', count: 133, recommendations: 257 }
            ],
            timeAnalysis: {
                peakHours: '12:00-14:00',
                peakDays: 'الجمعة والسبت',
                seasonalTrends: 'زيادة في الصيف'
            }
        };

        // Generate mock customers
        this.customers = [
            {
                id: 1,
                name: 'أحمد محمد',
                segment: 'regular',
                preferences: ['Italian', 'Pasta', 'Pizza'],
                lastOrder: '2024-01-15T13:30:00',
                totalOrders: 45,
                averageRating: 4.7,
                recommendations: 23,
                acceptanceRate: 91
            },
            {
                id: 2,
                name: 'فاطمة أحمد',
                segment: 'new',
                preferences: ['Salads', 'Healthy'],
                lastOrder: '2024-01-15T12:45:00',
                totalOrders: 3,
                averageRating: 4.5,
                recommendations: 5,
                acceptanceRate: 80
            },
            {
                id: 3,
                name: 'محمد عبدالله',
                segment: 'family',
                preferences: ['Pizza', 'Family Meals'],
                lastOrder: '2024-01-15T19:20:00',
                totalOrders: 28,
                averageRating: 4.8,
                recommendations: 15,
                acceptanceRate: 93
            }
        ];

        // Generate mock menu items
        this.menuItems = [
            {
                id: 1,
                name: 'بيتزا مارغريتا',
                category: 'Pizza',
                price: 45,
                popularity: 95,
                recommendations: 245,
                acceptanceRate: 91,
                seasonal: false,
                trending: true
            },
            {
                id: 2,
                name: 'باستا ألبفريدو',
                category: 'Pasta',
                price: 52,
                popularity: 88,
                recommendations: 198,
                acceptanceRate: 87,
                seasonal: false,
                trending: true
            },
            {
                id: 3,
                name: 'سلطة قيصر',
                category: 'Salads',
                price: 25,
                popularity: 76,
                recommendations: 156,
                acceptanceRate: 85,
                seasonal: false,
                trending: false
            }
        ];

        this.renderDashboard();
    }

    // Dashboard Rendering
    renderDashboard() {
        this.renderRecommendations();
        this.renderModels();
        this.renderAnalytics();
    }

    renderRecommendations() {
        const container = document.getElementById('recommendationsGrid');
        
        container.innerHTML = this.recommendations.map(rec => `
            <div class="recommendation-card">
                <div class="recommendation-header">
                    <div class="recommendation-type ${rec.type}">
                        ${rec.type === 'personal' ? 'شخصي' :
                          rec.type === 'popular' ? 'شائع' : 'موسمي'}
                    </div>
                    <div class="recommendation-confidence">
                        <i class="fas fa-chart-line ml-1"></i>
                        ${rec.confidence}%
                    </div>
                </div>
                
                <div class="recommendation-content">
                    <h4 class="recommendation-title">${rec.title}</h4>
                    <p class="recommendation-description">${rec.description}</p>
                    
                    <div class="recommendation-reason">
                        <div class="reason-title">سبب التوصية</div>
                        <div class="reason-text">${rec.reason}</div>
                    </div>
                </div>
                
                <div class="text-sm text-gray-400 mb-2">
                    <i class="fas fa-users ml-1"></i>
                    ${rec.targetAudience}
                </div>
                
                <div class="text-sm text-gray-400 mb-2">
                    <i class="fas fa-chart-line ml-1"></i>
                    ${rec.expectedImpact}
                </div>
                
                <div class="recommendation-actions">
                    <button class="recommendation-btn accept" onclick="aiSystem.acceptRecommendation(${rec.id})">
                        <i class="fas fa-check"></i> قبول
                    </button>
                    <button class="recommendation-btn reject" onclick="aiSystem.rejectRecommendation(${rec.id})">
                        <i class="fas fa-times"></i> رفض
                    </button>
                    <button class="recommendation-btn details" onclick="aiSystem.viewRecommendationDetails(${rec.id})">
                        <i class="fas fa-info"></i> تفاصيل
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderModels() {
        const container = document.getElementById('modelsGrid');
        
        container.innerHTML = this.models.map(model => `
            <div class="model-card">
                <div class="model-header">
                    <h4 class="model-name">${model.name}</h4>
                    <div class="model-status ${model.status}">
                        ${model.status === 'active' ? 'نشط' :
                          model.status === 'training' ? 'تدريب' : 'غير نشط'}
                    </div>
                </div>
                
                <div class="model-stats">
                    <div class="model-stat">
                        <div class="model-stat-value">${model.accuracy}%</div>
                        <div class="model-stat-label">الدقة</div>
                    </div>
                    <div class="model-stat">
                        <div class="model-stat-value">${model.predictions}</div>
                        <div class="model-stat-label">التنبؤات</div>
                    </div>
                    <div class="model-stat">
                        <div class="model-stat-value">${model.dataPoints}</div>
                        <div class="model-stat-label">نقاط البيانات</div>
                    </div>
                    <div class="model-stat">
                        <div class="model-stat-value">${model.performance}%</div>
                        <div class="model-stat-label">الأداء</div>
                    </div>
                </div>
                
                <div class="model-progress">
                    <div class="progress-label">
                        <span class="progress-title">التدريب</span>
                        <span class="progress-value">${model.trainingProgress}%</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${model.trainingProgress}%"></div>
                    </div>
                </div>
                
                <div class="text-sm text-gray-400 mb-2">
                    <i class="fas fa-clock ml-1"></i>
                    ${model.lastTrained ? this.formatDateTime(model.lastTrained) : 'لم يتم التدريب بعد'}
                </div>
                
                <div class="model-actions">
                    <button class="model-btn train" onclick="aiSystem.trainModel(${model.id})">
                        <i class="fas fa-graduation-cap"></i> تدريب
                    </button>
                    <button class="model-btn test" onclick="aiSystem.testModel(${model.id})">
                        <i class="fas fa-vial"></i> اختبار
                    </button>
                    <button class="model-btn configure" onclick="aiSystem.configureModel(${model.id})">
                        <i class="fas fa-cog"></i> إعداد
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
                    <i class="fas fa-lightbulb"></i>
                </div>
                <div class="analytics-value">${this.analytics.totalRecommendations}</div>
                <div class="analytics-label">إجمالي التوصيات</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    18%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-thumbs-up"></i>
                </div>
                <div class="analytics-value">${this.analytics.acceptanceRate}%</div>
                <div class="analytics-label">معدل القبول</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    5%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-bullseye"></i>
                </div>
                <div class="analytics-value">${this.analytics.accuracyRate}%</div>
                <div class="analytics-label">معدل الدقة</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    3%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-smile"></i>
                </div>
                <div class="analytics-value">${this.analytics.customerSatisfaction}</div>
                <div class="analytics-label">رضا العملاء</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    0.2
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-dollar-sign"></i>
                </div>
                <div class="analytics-value">${this.analytics.revenueIncrease}%</div>
                <div class="analytics-label">زيادة الإيرادات</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    8%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-users"></i>
                </div>
                <div class="analytics-value">${this.analytics.activeCustomers}</div>
                <div class="analytics-label">العملاء النشطون</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    12%
                </div>
            </div>
        `;
    }

    // Recommendation Management
    generateRecommendations() {
        this.showNotification('جاري إنشاء توصيات جديدة...', 'info');
        
        setTimeout(() => {
            const newRecommendation = {
                id: this.recommendations.length + 1,
                type: 'personal',
                title: 'عرض خاص حسب الذكاء الاصطناعي',
                description: 'توصية جديدة تم إنشاؤها بواسطة نظام الذكاء الاصطناعي',
                confidence: Math.floor(Math.random() * 20) + 80,
                reason: 'تحليل سلوك العملاء الحالي',
                targetAudience: 'العملاء النشطون',
                expectedImpact: `زيادة المبيعات بنسبة ${Math.floor(Math.random() * 15) + 10}%`,
                status: 'pending',
                createdAt: new Date().toISOString(),
                menuItems: ['بيتزا خاصة', 'مشروب مميز']
            };
            
            this.recommendations.unshift(newRecommendation);
            this.renderRecommendations();
            this.showNotification('تم إنشاء توصية جديدة بنجاح', 'success');
        }, 2000);
    }

    refreshRecommendations() {
        this.showNotification('جاري تحديث التوصيات...', 'info');
        this.renderRecommendations();
    }

    acceptRecommendation(recId) {
        const recommendation = this.recommendations.find(r => r.id === recId);
        if (recommendation) {
            recommendation.status = 'active';
            this.renderRecommendations();
            this.showNotification('تم قبول التوصية بنجاح', 'success');
        }
    }

    rejectRecommendation(recId) {
        if (confirm('هل أنت متأكد من رفض هذه التوصية؟')) {
            this.recommendations = this.recommendations.filter(r => r.id !== recId);
            this.renderRecommendations();
            this.showNotification('تم رفض التوصية', 'info');
        }
    }

    viewRecommendationDetails(recId) {
        const recommendation = this.recommendations.find(r => r.id === recId);
        if (recommendation) {
            this.currentRecommendation = recommendation;
            const container = document.getElementById('recommendationDetails');
            
            container.innerHTML = `
                <div class="space-y-4">
                    <div>
                        <h4 class="text-lg font-bold text-white mb-2">${recommendation.title}</h4>
                        <p class="text-gray-400">${recommendation.description}</p>
                    </div>
                    
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <div class="text-sm text-gray-400 mb-1">نوع التوصية</div>
                            <div class="text-white font-bold">
                                ${recommendation.type === 'personal' ? 'شخصي' :
                                  recommendation.type === 'popular' ? 'شائع' : 'موسمي'}
                            </div>
                        </div>
                        <div>
                            <div class="text-sm text-gray-400 mb-1">الثقة</div>
                            <div class="text-white font-bold">${recommendation.confidence}%</div>
                        </div>
                        <div>
                            <div class="text-sm text-gray-400 mb-1">الجمهور المستهدف</div>
                            <div class="text-white font-bold">${recommendation.targetAudience}</div>
                        </div>
                        <div>
                            <div class="text-sm text-gray-400 mb-1">الأثر المتوقع</div>
                            <div class="text-white font-bold">${recommendation.expectedImpact}</div>
                        </div>
                    </div>
                    
                    <div>
                        <div class="text-sm text-gray-400 mb-2">الأصناف المقترحة</div>
                        <div class="space-y-2">
                            ${recommendation.menuItems.map(item => `
                                <div class="flex items-center justify-between bg-gray-800 p-2 rounded">
                                    <span class="text-white">${item}</span>
                                    <span class="text-purple-400 text-sm">موصى به</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div>
                        <div class="text-sm text-gray-400 mb-1">سبب التوصية</div>
                        <div class="bg-gray-800 p-3 rounded text-gray-300">
                            ${recommendation.reason}
                        </div>
                    </div>
                    
                    <div>
                        <div class="text-sm text-gray-400 mb-1">تم الإنشاء</div>
                        <div class="text-gray-300">${this.formatDateTime(recommendation.createdAt)}</div>
                    </div>
                </div>
            `;
            
            this.showModal('recommendationModal');
        }
    }

    implementRecommendation() {
        if (this.currentRecommendation) {
            this.showNotification('جاري تطبيق التوصية...', 'info');
            
            setTimeout(() => {
                this.showNotification('تم تطبيق التوصية بنجاح', 'success');
                this.closeModal('recommendationModal');
            }, 2000);
        }
    }

    // Model Management
    addModel() {
        this.showModal('modelModal');
    }

    saveModel() {
        const modelData = {
            name: document.getElementById('modelName').value,
            type: document.getElementById('modelType').value,
            criteria: document.getElementById('modelCriteria').value
        };
        
        const newModel = {
            id: this.models.length + 1,
            name: modelData.name,
            type: modelData.type,
            status: 'inactive',
            accuracy: 0,
            trainingProgress: 0,
            lastTrained: null,
            dataPoints: 0,
            predictions: 0,
            performance: 0
        };
        
        this.models.push(newModel);
        this.renderModels();
        this.closeModal('modelModal');
        this.showNotification('تم إضافة النموذج بنجاح', 'success');
    }

    trainModel(modelId) {
        const model = this.models.find(m => m.id === modelId);
        if (model) {
            model.status = 'training';
            model.trainingProgress = 0;
            this.renderModels();
            this.showNotification('جاري تدريب النموذج...', 'info');
            
            // Simulate training progress
            const interval = setInterval(() => {
                model.trainingProgress += 10;
                this.renderModels();
                
                if (model.trainingProgress >= 100) {
                    clearInterval(interval);
                    model.status = 'active';
                    model.accuracy = Math.floor(Math.random() * 15) + 85;
                    model.lastTrained = new Date().toISOString();
                    model.performance = model.accuracy - 5;
                    this.renderModels();
                    this.showNotification('اكتمل تدريب النموذج بنجاح', 'success');
                }
            }, 500);
        }
    }

    testModel(modelId) {
        const model = this.models.find(m => m.id === modelId);
        if (model) {
            this.showNotification('جاري اختبار النموذج...', 'info');
            
            setTimeout(() => {
                const testResults = {
                    accuracy: Math.floor(Math.random() * 10) + 85,
                    precision: Math.floor(Math.random() * 10) + 80,
                    recall: Math.floor(Math.random() * 10) + 75,
                    f1Score: Math.floor(Math.random() * 10) + 82
                };
                
                this.showNotification(`نتائج الاختبار: الدقة ${testResults.accuracy}%`, 'success');
            }, 3000);
        }
    }

    configureModel(modelId) {
        const model = this.models.find(m => m.id === modelId);
        if (model) {
            this.currentModel = model;
            document.getElementById('modelName').value = model.name;
            document.getElementById('modelType').value = model.type;
            this.showModal('modelModal');
        }
    }

    refreshModels() {
        this.showNotification('جاري تحديث النماذج...', 'info');
        this.renderModels();
    }

    // Analytics
    analyzeCustomers() {
        this.showNotification('جاري تحليل العملاء...', 'info');
        
        setTimeout(() => {
            this.showNotification('اكتمل تحليل العملاء بنجاح', 'success');
        }, 2000);
    }

    exportAnalytics() {
        this.showNotification('جاري تصدير التحليلات...', 'info');
        
        setTimeout(() => {
            const link = document.createElement('a');
            link.href = '#';
            link.download = 'ai-recommendations-analytics.csv';
            link.click();
            this.showNotification('تم تصدير التحليلات بنجاح', 'success');
        }, 2000);
    }

    optimizeMenu() {
        this.showNotification('جاري تحسين القائمة...', 'info');
        
        setTimeout(() => {
            this.showNotification('تم تحسين القائمة بناءً على توصيات الذكاء الاصطناعي', 'success');
        }, 3000);
    }

    abTest() {
        this.showNotification('جاري إعداد اختبار A/B...', 'info');
        
        setTimeout(() => {
            this.showNotification('تم إعداد اختبار A/B بنجاح', 'success');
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
            link.download = 'ai-recommendations-report.pdf';
            link.click();
            this.showNotification('تم إنشاء التقرير بنجاح', 'success');
        }, 3000);
    }

    // Utility Methods
    formatDateTime(timestamp) {
        return new Date(timestamp).toLocaleString('ar-SA');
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
                console.log('AI recommendations WebSocket connected');
                this.showNotification('تم الاتصال بنظام توصيات الذكاء الاصطناعي', 'success');
            };
            
            this.wsConnection.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleWebSocketMessage(data);
            };
            
            this.wsConnection.onerror = (error) => {
                console.error('AI recommendations WebSocket error:', error);
            };
            
            this.wsConnection.onclose = () => {
                console.log('AI recommendations WebSocket disconnected');
                this.showNotification('انقطع الاتصال بنظام توصيات الذكاء الاصطناعي', 'warning');
                setTimeout(() => this.connectWebSocket(), 5000);
            };
        } catch (error) {
            console.error('Failed to connect AI recommendations WebSocket:', error);
        }
    }

    handleWebSocketMessage(data) {
        switch (data.type) {
            case 'new_recommendation':
                this.handleNewRecommendation(data.recommendation);
                break;
            case 'model_update':
                this.handleModelUpdate(data.model);
                break;
            case 'analytics_update':
                this.handleAnalyticsUpdate(data.analytics);
                break;
            case 'customer_insight':
                this.handleCustomerInsight(data.insight);
                break;
        }
    }

    handleNewRecommendation(recommendation) {
        this.recommendations.unshift(recommendation);
        this.renderRecommendations();
        this.showNotification('توصية جديدة متاحة', 'info');
    }

    handleModelUpdate(model) {
        const index = this.models.findIndex(m => m.id === model.id);
        if (index !== -1) {
            this.models[index] = { ...this.models[index], ...model };
            this.renderModels();
            this.showNotification(`تم تحديث النموذج: ${model.name}`, 'info');
        }
    }

    handleAnalyticsUpdate(analytics) {
        this.analytics = { ...this.analytics, ...analytics };
        this.renderAnalytics();
    }

    handleCustomerInsight(insight) {
        this.showNotification(`رؤية جديدة عن العملاء: ${insight.title}`, 'info');
    }

    // Real-time analysis
    startRealTimeAnalysis() {
        // Update analytics every 60 seconds
        setInterval(() => {
            this.updateAnalytics();
        }, 60000);
        
        // Generate new recommendations every 5 minutes
        setInterval(() => {
            this.generateNewRecommendation();
        }, 300000);
        
        // Monitor model performance
        setInterval(() => {
            this.monitorModelPerformance();
        }, 45000);
    }

    updateAnalytics() {
        // Simulate analytics update
        this.analytics.totalRecommendations += Math.floor(Math.random() * 10);
        this.analytics.acceptanceRate = Math.min(100, this.analytics.acceptanceRate + Math.random() * 2);
        this.analytics.accuracyRate = Math.min(100, this.analytics.accuracyRate + Math.random() * 1);
        this.renderAnalytics();
    }

    generateNewRecommendation() {
        const types = ['personal', 'popular', 'seasonal'];
        const randomType = types[Math.floor(Math.random() * types.length)];
        
        const newRecommendation = {
            id: this.recommendations.length + 1,
            type: randomType,
            title: `توصية جديدة بالذكاء الاصطناعي`,
            description: 'توصية تم إنشاؤها تلقائياً بناءً على تحليلات حديثة',
            confidence: Math.floor(Math.random() * 20) + 80,
            reason: 'تحليل البيانات في الوقت الفعلي',
            targetAudience: 'العملاء النشطون',
            expectedImpact: `زيادة المبيعات بنسبة ${Math.floor(Math.random() * 15) + 10}%`,
            status: 'pending',
            createdAt: new Date().toISOString(),
            menuItems: ['صنف جديد', 'مشروب مميز']
        };
        
        this.handleNewRecommendation(newRecommendation);
    }

    monitorModelPerformance() {
        this.models.forEach(model => {
            if (model.status === 'active') {
                // Simulate performance fluctuation
                model.performance = Math.max(70, Math.min(100, model.performance + (Math.random() - 0.5) * 5));
            }
        });
        
        this.renderModels();
    }

    // Event Listeners
    setupEventListeners() {
        // Handle keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'r') {
                e.preventDefault();
                this.generateRecommendations();
            }
            if (e.ctrlKey && e.key === 't') {
                e.preventDefault();
                this.trainModel();
            }
            if (e.ctrlKey && e.key === 'a') {
                e.preventDefault();
                this.analyzeCustomers();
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

// Initialize AI recommendations system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.aiSystem = new AIMenuRecommendations();
});

// Make aiSystem globally accessible
window.aiSystem = aiSystem;
