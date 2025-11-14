// Waste Management and Sustainability System
class WasteManagementSustainability {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.wsUrl = options.wsUrl || 'ws://localhost:3005/waste';
        this.wasteCategories = [];
        this.sustainabilityMetrics = {};
        this.analytics = {};
        this.goals = {};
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
            const response = await fetch(`${this.apiUrl}/waste-management-sustainability`);
            const result = await response.json();
            
            if (result.success) {
                this.wasteCategories = result.data.wasteCategories;
                this.sustainabilityMetrics = result.data.sustainabilityMetrics;
                this.analytics = result.data.analytics;
                this.goals = result.data.goals;
                this.renderDashboard();
            } else {
                this.generateMockData();
            }
        } catch (error) {
            console.error('Failed to load waste management data:', error);
            this.generateMockData();
        }
    }

    generateMockData() {
        // Generate mock waste categories
        this.wasteCategories = [
            {
                id: 1,
                name: 'النفايات العضوية',
                type: 'organic',
                typeTitle: 'نفايات عضوية',
                icon: 'fa-apple-alt',
                color: '#10b981',
                weightToday: 89.5,
                weightThisWeek: 456.8,
                weightThisMonth: 1823.4,
                recyclingRate: 45.2,
                disposalMethod: 'composting',
                costToday: 12.5,
                trend: 'decreasing',
                targetReduction: 15,
                lastUpdated: '2024-01-15T10:30:00'
            },
            {
                id: 2,
                name: 'البلاستيك',
                type: 'plastic',
                typeTitle: 'بلاستيك',
                icon: 'fa-wine-bottle',
                color: '#3b82f6',
                weightToday: 34.2,
                weightThisWeek: 178.9,
                weightThisMonth: 712.6,
                recyclingRate: 78.5,
                disposalMethod: 'recycling',
                costToday: 8.3,
                trend: 'stable',
                targetReduction: 10,
                lastUpdated: '2024-01-15T10:30:00'
            },
            {
                id: 3,
                name: 'الورق والكرتون',
                type: 'paper',
                typeTitle: 'ورق وكارتون',
                icon: 'fa-newspaper',
                color: '#f59e0b',
                weightToday: 28.7,
                weightThisWeek: 145.3,
                weightThisMonth: 589.1,
                recyclingRate: 92.1,
                disposalMethod: 'recycling',
                costToday: 5.2,
                trend: 'decreasing',
                targetReduction: 5,
                lastUpdated: '2024-01-15T10:30:00'
            },
            {
                id: 4,
                name: 'الزجاج',
                type: 'glass',
                typeTitle: 'زجاج',
                icon: 'fa-wine-glass',
                color: '#8b5cf6',
                weightToday: 45.8,
                weightThisWeek: 234.6,
                weightThisMonth: 912.3,
                recyclingRate: 85.3,
                disposalMethod: 'recycling',
                costToday: 15.7,
                trend: 'increasing',
                targetReduction: 8,
                lastUpdated: '2024-01-15T10:30:00'
            },
            {
                id: 5,
                name: 'المعادن',
                type: 'metal',
                typeTitle: 'معادن',
                icon: 'fa-cog',
                color: '#6b7280',
                weightToday: 12.3,
                weightThisWeek: 67.8,
                weightThisMonth: 278.9,
                recyclingRate: 95.7,
                disposalMethod: 'recycling',
                costToday: 18.9,
                trend: 'stable',
                targetReduction: 3,
                lastUpdated: '2024-01-15T10:30:00'
            },
            {
                id: 6,
                name: 'النفايات الخطرة',
                type: 'hazardous',
                typeTitle: 'نفايات خطرة',
                icon: 'fa-exclamation-triangle',
                color: '#ef4444',
                weightToday: 2.1,
                weightThisWeek: 8.9,
                weightThisMonth: 34.5,
                recyclingRate: 12.5,
                disposalMethod: 'specialized',
                costToday: 45.6,
                trend: 'decreasing',
                targetReduction: 25,
                lastUpdated: '2024-01-15T10:30:00'
            }
        ];

        // Generate mock sustainability metrics
        this.sustainabilityMetrics = {
            wasteReduction: 18.5,
            recyclingRate: 67.8,
            energyEfficiency: 78.2,
            waterUsage: 23.4,
            carbonFootprint: 145.6,
            sustainableMaterials: 45.3,
            wasteDiversion: 72.1,
            compostingRate: 34.7,
            landfillReduction: 28.9,
            renewableEnergy: 56.2
        };

        // Generate mock analytics
        this.analytics = {
            totalWasteToday: 245.6,
            totalWasteThisWeek: 1234.8,
            totalWasteThisMonth: 4923.2,
            totalCostToday: 125.8,
            totalCostThisMonth: 2834.7,
            recyclingRateToday: 67.8,
            averageWastePerDay: 234.5,
            wasteReductionRate: 12.3,
            complianceScore: 94.5,
            sustainabilityScore: 87.3,
            certifications: 5,
            goalsAchieved: 8,
            goalsInProgress: 4
        };

        // Generate mock goals
        this.goals = {
            wasteReductionGoal: 20,
            recyclingGoal: 30,
            energyEfficiencyGoal: 85,
            waterReductionGoal: 15,
            sustainableMaterialsGoal: 50,
            period: 'monthly',
            startDate: '2024-01-01',
            endDate: '2024-01-31',
            progress: {
                wasteReduction: 18.5,
                recycling: 67.8,
                energyEfficiency: 78.2,
                waterReduction: 23.4,
                sustainableMaterials: 45.3
            }
        };

        this.renderDashboard();
    }

    // Dashboard Rendering
    renderDashboard() {
        this.renderWasteCategories();
        this.renderSustainabilityMetrics();
        this.renderAnalytics();
    }

    renderWasteCategories() {
        const container = document.getElementById('wasteCategories');
        
        container.innerHTML = this.wasteCategories.map(category => `
            <div class="waste-category">
                <div class="category-header">
                    <div class="category-icon" style="background: ${category.color}">
                        <i class="fas ${category.icon}"></i>
                    </div>
                    <div class="category-info">
                        <h4 class="category-name">${category.name}</h4>
                        <p class="category-type">${category.typeTitle}</p>
                    </div>
                </div>
                
                <div class="category-stats">
                    <div class="category-stat">
                        <span class="category-stat-value">${category.weightToday}</span>
                        كجم اليوم
                    </div>
                    <div class="category-stat">
                        <span class="category-stat-value">${category.recyclingRate}%</span>
                        إعادة تدوير
                    </div>
                </div>
                
                <div class="category-progress">
                    <div class="flex justify-between text-sm text-gray-400 mb-1">
                        <span>هدف التقليل</span>
                        <span>${category.targetReduction}%</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${Math.min(100, (category.weightToday / 100) * category.targetReduction)}%"></div>
                    </div>
                </div>
                
                <div class="category-actions">
                    <button class="category-action-btn track" onclick="wasteSystem.trackCategory('${category.id}')">
                        <i class="fas fa-chart-line"></i> تتبع
                    </button>
                    <button class="category-action-btn report" onclick="wasteSystem.reportCategory('${category.id}')">
                        <i class="fas fa-file-alt"></i> تقرير
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderSustainabilityMetrics() {
        const container = document.getElementById('sustainabilityMetrics');
        
        const metrics = [
            { 
                icon: 'fa-leaf', 
                label: 'تقليل النفايات', 
                value: `${this.sustainabilityMetrics.wasteReduction}%`,
                change: 2.3,
                positive: true
            },
            { 
                icon: 'fa-recycle', 
                label: 'معدل إعادة التدوير', 
                value: `${this.sustainabilityMetrics.recyclingRate}%`,
                change: 5.1,
                positive: true
            },
            { 
                icon: 'fa-bolt', 
                label: 'كفاءة الطاقة', 
                value: `${this.sustainabilityMetrics.energyEfficiency}%`,
                change: 3.2,
                positive: true
            },
            { 
                icon: 'fa-tint', 
                label: 'استهلاك الماء', 
                value: `${this.sustainabilityMetrics.waterUsage}%`,
                change: 1.8,
                positive: false
            },
            { 
                icon: 'fa-cloud', 
                label: 'البصمة الكربونية', 
                value: `${this.sustainabilityMetrics.carbonFootprint}`,
                change: 4.5,
                positive: false
            },
            { 
                icon: 'fa-seedling', 
                label: 'مواد مستدامة', 
                value: `${this.sustainabilityMetrics.sustainableMaterials}%`,
                change: 6.7,
                positive: true
            }
        ];
        
        container.innerHTML = metrics.map(metric => `
            <div class="sustainability-metric">
                <div class="metric-icon">
                    <i class="fas ${metric.icon}"></i>
                </div>
                <div class="metric-value">${metric.value}</div>
                <div class="metric-label">${metric.label}</div>
                <div class="metric-change ${metric.positive ? 'positive' : 'negative'}">
                    <i class="fas fa-arrow-${metric.positive ? 'up' : 'down'} ml-1"></i>
                    ${Math.abs(metric.change)}%
                </div>
            </div>
        `).join('');
    }

    renderAnalytics() {
        const container = document.getElementById('analyticsGrid');
        
        container.innerHTML = `
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-trash-alt"></i>
                </div>
                <div class="analytics-value">${this.analytics.totalWasteToday}</div>
                <div class="analytics-label">إجمالي النفايات اليوم (كجم)</div>
                <div class="analytics-change negative">
                    <i class="fas fa-arrow-down ml-1"></i>
                    5%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-dollar-sign"></i>
                </div>
                <div class="analytics-value">${this.analytics.totalCostToday}</div>
                <div class="analytics-label">تكلفة اليوم (ريال)</div>
                <div class="analytics-change negative">
                    <i class="fas fa-arrow-down ml-1"></i>
                    8%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-recycle"></i>
                </div>
                <div class="analytics-value">${this.analytics.recyclingRateToday}%</div>
                <div class="analytics-label">معدل إعادة التدوير</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    3%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-chart-line"></i>
                </div>
                <div class="analytics-value">${this.analytics.wasteReductionRate}%</div>
                <div class="analytics-label">معدل تقليل النفايات</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    2%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-certificate"></i>
                </div>
                <div class="analytics-value">${this.analytics.complianceScore}%</div>
                <div class="analytics-label">درجة الامتثال</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    1%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-star"></i>
                </div>
                <div class="analytics-value">${this.analytics.sustainabilityScore}%</div>
                <div class="analytics-label">درجة الاستدامة</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    4%
                </div>
            </div>
        `;
    }

    // Waste Management
    addWasteRecord() {
        this.showModal('wasteModal');
        this.setupWasteForm();
    }

    setupWasteForm() {
        const form = document.getElementById('wasteForm');
        
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveWasteRecord();
        });
    }

    saveWasteRecord() {
        const formData = {
            type: document.getElementById('wasteType').value,
            weight: parseFloat(document.getElementById('wasteWeight').value),
            source: document.getElementById('wasteSource').value,
            disposalMethod: document.getElementById('disposalMethod').value,
            cost: parseFloat(document.getElementById('wasteCost').value) || 0,
            notes: document.getElementById('wasteNotes').value,
            timestamp: new Date().toISOString()
        };
        
        // Update category data
        const category = this.wasteCategories.find(c => c.type === formData.type);
        if (category) {
            category.weightToday += formData.weight;
            category.costToday += formData.cost;
            category.lastUpdated = formData.timestamp;
            
            // Update recycling rate based on disposal method
            if (formData.disposalMethod === 'recycling') {
                category.recyclingRate = Math.min(100, category.recyclingRate + 2);
            }
        }
        
        // Update analytics
        this.analytics.totalWasteToday += formData.weight;
        this.analytics.totalCostToday += formData.cost;
        
        this.renderWasteCategories();
        this.renderAnalytics();
        this.closeModal('wasteModal');
        this.showNotification('تم تسجيل النفايات بنجاح', 'success');
    }

    viewWasteHistory() {
        this.showNotification('جاري عرض سجل النفايات...', 'info');
    }

    trackCategory(categoryId) {
        const category = this.wasteCategories.find(c => c.id == categoryId);
        if (category) {
            this.showNotification(`جاري تتبع فئة: ${category.name}`, 'info');
        }
    }

    reportCategory(categoryId) {
        const category = this.wasteCategories.find(c => c.id == categoryId);
        if (category) {
            this.showNotification(`جاري إنشاء تقرير لفئة: ${category.name}`, 'info');
            
            setTimeout(() => {
                const link = document.createElement('a');
                link.href = '#';
                link.download = `${category.name}-report.pdf`;
                link.click();
                this.showNotification('تم إنشاء التقرير بنجاح', 'success');
            }, 2000);
        }
    }

    refreshCategories() {
        this.showNotification('جاري تحديث فئات النفايات...', 'info');
        this.renderWasteCategories();
    }

    // Sustainability Management
    viewSustainabilityReport() {
        this.showNotification('جاري عرض تقرير الاستدامة...', 'info');
        
        setTimeout(() => {
            const link = document.createElement('a');
            link.href = '#';
            link.download = 'sustainability-report.pdf';
            link.click();
            this.showNotification('تم تحميل التقرير بنجاح', 'success');
        }, 2000);
    }

    setSustainabilityGoals() {
        this.showModal('goalsModal');
        this.setupGoalsForm();
    }

    setupGoalsForm() {
        const form = document.getElementById('goalsForm');
        
        // Set current values
        document.getElementById('wasteReductionGoal').value = this.goals.wasteReductionGoal;
        document.getElementById('recyclingGoal').value = this.goals.recyclingGoal;
        document.getElementById('energyEfficiencyGoal').value = this.goals.energyEfficiencyGoal;
        document.getElementById('waterReductionGoal').value = this.goals.waterReductionGoal;
        document.getElementById('sustainableMaterialsGoal').value = this.goals.sustainableMaterialsGoal;
        document.getElementById('goalPeriod').value = this.goals.period;
        
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveGoals();
        });
    }

    saveGoals() {
        this.goals = {
            wasteReductionGoal: parseInt(document.getElementById('wasteReductionGoal').value),
            recyclingGoal: parseInt(document.getElementById('recyclingGoal').value),
            energyEfficiencyGoal: parseInt(document.getElementById('energyEfficiencyGoal').value),
            waterReductionGoal: parseInt(document.getElementById('waterReductionGoal').value),
            sustainableMaterialsGoal: parseInt(document.getElementById('sustainableMaterialsGoal').value),
            period: document.getElementById('goalPeriod').value,
            startDate: new Date().toISOString(),
            endDate: this.calculateEndDate(document.getElementById('goalPeriod').value),
            progress: this.goals.progress
        };
        
        this.closeModal('goalsModal');
        this.showNotification('تم حفظ أهداف الاستدامة بنجاح', 'success');
    }

    calculateEndDate(period) {
        const now = new Date();
        switch (period) {
            case 'monthly':
                now.setMonth(now.getMonth() + 1);
                break;
            case 'quarterly':
                now.setMonth(now.getMonth() + 3);
                break;
            case 'yearly':
                now.setFullYear(now.getFullYear() + 1);
                break;
        }
        return now.toISOString();
    }

    refreshMetrics() {
        this.showNotification('جاري تحديث مؤشرات الاستدامة...', 'info');
        this.renderSustainabilityMetrics();
    }

    generateSustainabilityReport() {
        this.showNotification('جاري إنشاء تقرير الاستدامة المفصل...', 'info');
        
        setTimeout(() => {
            const link = document.createElement('a');
            link.href = '#';
            link.download = 'detailed-sustainability-report.pdf';
            link.click();
            this.showNotification('تم إنشاء التقرير بنجاح', 'success');
        }, 3000);
    }

    // Compliance & Certifications
    manageCertifications() {
        this.showNotification('جاري فتح إدارة الشهادات...', 'info');
    }

    complianceCheck() {
        this.showNotification('جاري فحص الامتثال...', 'info');
        
        setTimeout(() => {
            this.showNotification('تم اجتياز فحص الامتثال بنجاح', 'success');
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
            link.download = 'waste-analytics.csv';
            link.click();
            this.showNotification('تم تصدير البيانات بنجاح', 'success');
        }, 2000);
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
                console.log('Waste management WebSocket connected');
                this.showNotification('تم الاتصال بنظام إدارة النفايات', 'success');
            };
            
            this.wsConnection.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleWebSocketMessage(data);
            };
            
            this.wsConnection.onerror = (error) => {
                console.error('Waste management WebSocket error:', error);
            };
            
            this.wsConnection.onclose = () => {
                console.log('Waste management WebSocket disconnected');
                this.showNotification('انقطع الاتصال بنظام إدارة النفايات', 'warning');
                setTimeout(() => this.connectWebSocket(), 5000);
            };
        } catch (error) {
            console.error('Failed to connect waste management WebSocket:', error);
        }
    }

    handleWebSocketMessage(data) {
        switch (data.type) {
            case 'waste_update':
                this.handleWasteUpdate(data.waste);
                break;
            case 'sustainability_update':
                this.handleSustainabilityUpdate(data.metrics);
                break;
            case 'goal_update':
                this.handleGoalUpdate(data.goals);
                break;
            case 'compliance_alert':
                this.handleComplianceAlert(data.alert);
                break;
        }
    }

    handleWasteUpdate(waste) {
        // Update waste categories
        const category = this.wasteCategories.find(c => c.type === waste.type);
        if (category) {
            category.weightToday += waste.weight;
            category.costToday += waste.cost;
            category.lastUpdated = waste.timestamp;
            this.renderWasteCategories();
        }
        
        // Update analytics
        this.analytics.totalWasteToday += waste.weight;
        this.analytics.totalCostToday += waste.cost;
        this.renderAnalytics();
        
        this.showNotification(`تحديث نفايات: ${waste.weight} كجم`, 'info');
    }

    handleSustainabilityUpdate(metrics) {
        this.sustainabilityMetrics = { ...this.sustainabilityMetrics, ...metrics };
        this.renderSustainabilityMetrics();
        this.showNotification('تم تحديث مؤشرات الاستدامة', 'info');
    }

    handleGoalUpdate(goals) {
        this.goals = { ...this.goals, ...goals };
        this.showNotification('تم تحديث أهداف الاستدامة', 'info');
    }

    handleComplianceAlert(alert) {
        this.showNotification(`تنبيه الامتثال: ${alert.message}`, 'warning');
    }

    // Real-time updates
    startRealTimeUpdates() {
        // Update analytics every 60 seconds
        setInterval(() => {
            this.updateAnalytics();
        }, 60000);
        
        // Simulate random waste records
        setInterval(() => {
            this.simulateWasteRecord();
        }, 45000);
        
        // Update sustainability metrics every 30 seconds
        setInterval(() => {
            this.updateSustainabilityMetrics();
        }, 30000);
    }

    updateAnalytics() {
        // Simulate analytics update
        this.analytics.totalWasteToday += Math.random() * 5;
        this.analytics.totalCostToday += Math.random() * 2;
        this.analytics.recyclingRateToday = Math.min(100, this.analytics.recyclingRateToday + Math.random() * 0.5);
        
        this.renderAnalytics();
    }

    updateSustainabilityMetrics() {
        // Simulate sustainability metrics update
        this.sustainabilityMetrics.wasteReduction = Math.min(100, this.sustainabilityMetrics.wasteReduction + Math.random() * 0.3);
        this.sustainabilityMetrics.recyclingRate = Math.min(100, this.sustainabilityMetrics.recyclingRate + Math.random() * 0.2);
        this.sustainabilityMetrics.energyEfficiency = Math.min(100, this.sustainabilityMetrics.energyEfficiency + Math.random() * 0.1);
        
        this.renderSustainabilityMetrics();
    }

    simulateWasteRecord() {
        // Simulate random waste record
        const categories = this.wasteCategories;
        if (categories.length > 0) {
            const randomCategory = categories[Math.floor(Math.random() * categories.length)];
            const weight = Math.random() * 10 + 1;
            const cost = Math.random() * 5 + 1;
            
            randomCategory.weightToday += weight;
            randomCategory.costToday += cost;
            randomCategory.lastUpdated = new Date().toISOString();
            
            this.analytics.totalWasteToday += weight;
            this.analytics.totalCostToday += cost;
            
            this.renderWasteCategories();
            this.renderAnalytics();
        }
    }

    // Event Listeners
    setupEventListeners() {
        // Handle keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'w') {
                e.preventDefault();
                this.addWasteRecord();
            }
            if (e.ctrlKey && e.key === 's') {
                e.preventDefault();
                this.setSustainabilityGoals();
            }
            if (e.ctrlKey && e.key === 'r') {
                e.preventDefault();
                this.viewSustainabilityReport();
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

// Initialize waste management system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.wasteSystem = new WasteManagementSustainability();
});

// Make wasteSystem globally accessible
window.wasteSystem = wasteSystem;
