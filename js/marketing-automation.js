// Advanced Marketing Automation and Campaign System
class MarketingAutomationSystem {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.wsUrl = options.wsUrl || 'ws://localhost:3005/marketing';
        this.campaigns = [];
        this.automationRules = [];
        this.templates = [];
        this.currentFilter = 'all';
        this.currentSort = 'date';
        this.searchTerm = '';
        this.charts = {};
        this.wsConnection = null;
        this.selectedAudience = null;
        this.selectedTemplate = null;
        this.init();
    }

    init() {
        this.loadInitialData();
        this.setupEventListeners();
        this.connectWebSocket();
        this.initializeCharts();
    }

    async loadInitialData() {
        try {
            const response = await fetch(`${this.apiUrl}/marketing-automation`);
            const result = await response.json();
            
            if (result.success) {
                this.campaigns = result.data.campaigns;
                this.automationRules = result.data.automationRules;
                this.templates = result.data.templates;
            } else {
                this.generateMockData();
            }
            
            this.renderCampaigns();
            this.renderAutomationRules();
            this.updateStats();
            this.updateCharts();
        } catch (error) {
            console.error('Failed to load initial data:', error);
            this.generateMockData();
            this.renderCampaigns();
            this.renderAutomationRules();
            this.updateStats();
            this.updateCharts();
        }
    }

    generateMockData() {
        // Generate mock campaigns
        this.campaigns = [
            {
                id: 1,
                name: 'عرض عيد الفصح',
                type: 'email',
                status: 'active',
                startDate: new Date('2024-01-10'),
                endDate: new Date('2024-01-20'),
                audience: 'all',
                audienceSize: 1234,
                content: 'احتفل معنا بعيد الفصح واحصل على خصم 20% على جميع الأطباق الرئيسية',
                budget: 5000,
                spent: 2300,
                metrics: {
                    sent: 1234,
                    delivered: 1198,
                    opened: 456,
                    clicked: 89,
                    converted: 23,
                    revenue: 1840
                },
                performance: {
                    openRate: 38.1,
                    clickRate: 7.2,
                    conversionRate: 1.9,
                    roi: 28.6
                },
                createdAt: new Date('2024-01-08')
            },
            {
                id: 2,
                name: 'عيد ميلاد سعيد',
                type: 'sms',
                status: 'active',
                startDate: new Date('2024-01-05'),
                endDate: new Date('2024-01-31'),
                audience: 'vip',
                audienceSize: 234,
                content: 'عيد ميلاد سعيد! هدية خاصة منا لك: وجبة مجانية في زيارتك القادمة',
                budget: 2000,
                spent: 1200,
                metrics: {
                    sent: 234,
                    delivered: 232,
                    opened: 198,
                    clicked: 67,
                    converted: 45,
                    revenue: 2250
                },
                performance: {
                    openRate: 84.6,
                    clickRate: 28.6,
                    conversionRate: 19.2,
                    roi: 87.5
                },
                createdAt: new Date('2024-01-03')
            },
            {
                id: 3,
                name: 'عودة العملاء',
                type: 'email',
                status: 'scheduled',
                startDate: new Date('2024-01-25'),
                endDate: new Date('2024-02-05'),
                audience: 'inactive',
                audienceSize: 456,
                content: 'افتقدناك! خصم 30% في انتظارك عند عودتك',
                budget: 3000,
                spent: 0,
                metrics: {
                    sent: 0,
                    delivered: 0,
                    opened: 0,
                    clicked: 0,
                    converted: 0,
                    revenue: 0
                },
                performance: {
                    openRate: 0,
                    clickRate: 0,
                    conversionRate: 0,
                    roi: 0
                },
                createdAt: new Date('2024-01-15')
            },
            {
                id: 4,
                name: 'إطلاق القائمة الجديدة',
                type: 'social',
                status: 'completed',
                startDate: new Date('2023-12-01'),
                endDate: new Date('2023-12-15'),
                audience: 'all',
                audienceSize: 5000,
                content: 'قائمتنا الجديدة وصلت! جرب الأطباق الإيطالية الأصيلة',
                budget: 8000,
                spent: 7800,
                metrics: {
                    sent: 5000,
                    delivered: 4850,
                    opened: 2100,
                    clicked: 420,
                    converted: 156,
                    revenue: 7800
                },
                performance: {
                    openRate: 42.0,
                    clickRate: 8.4,
                    conversionRate: 3.1,
                    roi: 0
                },
                createdAt: new Date('2023-11-28')
            },
            {
                id: 5,
                name: 'تذكير السلة المتروكة',
                type: 'push',
                status: 'active',
                startDate: new Date('2024-01-01'),
                endDate: new Date('2024-12-31'),
                audience: 'cart_abandoned',
                audienceSize: 0,
                content: 'هل نسيت شيئاً؟ أكمل طلبك واحصل على خصم 10%',
                budget: 1500,
                spent: 450,
                metrics: {
                    sent: 89,
                    delivered: 87,
                    opened: 45,
                    clicked: 23,
                    converted: 12,
                    revenue: 540
                },
                performance: {
                    openRate: 50.6,
                    clickRate: 25.8,
                    conversionRate: 13.5,
                    roi: 20.0
                },
                createdAt: new Date('2023-12-28')
            },
            {
                id: 6,
                name: 'نشرة إخبارية شهرية',
                type: 'email',
                status: 'paused',
                startDate: new Date('2024-01-01'),
                endDate: new Date('2024-01-31'),
                audience: 'subscribers',
                audienceSize: 3456,
                content: 'آخر الأخبار والعروض من مطعم روما الإيطالي',
                budget: 2500,
                spent: 800,
                metrics: {
                    sent: 1200,
                    delivered: 1156,
                    opened: 445,
                    clicked: 78,
                    converted: 15,
                    revenue: 600
                },
                performance: {
                    openRate: 37.1,
                    clickRate: 6.5,
                    conversionRate: 1.3,
                    roi: -25.0
                },
                createdAt: new Date('2023-12-30')
            }
        ];

        // Generate mock automation rules
        this.automationRules = [
            {
                id: 1,
                name: 'ترحيب بالعملاء الجدد',
                trigger: 'new_customer',
                action: 'send_email',
                delay: 5,
                active: true,
                description: 'إرسال رسالة ترحيب للعملاء الجدد بعد 5 دقائق من التسجيل',
                executions: 156,
                successRate: 98.7,
                lastExecution: new Date('2024-01-14')
            },
            {
                id: 2,
                name: 'تهنئة عيد الميلاد',
                trigger: 'birthday',
                action: 'send_coupon',
                delay: 0,
                active: true,
                description: 'إرسال كوبون خصم 20% في عيد ميلاد العميل',
                executions: 89,
                successRate: 95.5,
                lastExecution: new Date('2024-01-15')
            },
            {
                id: 3,
                name: 'تذكير السلة المتروكة',
                trigger: 'abandoned_cart',
                action: 'send_email',
                delay: 60,
                active: true,
                description: 'إرسال تذكير بعد ساعة من ترك السلة',
                executions: 234,
                successRate: 87.2,
                lastExecution: new Date('2024-01-15')
            },
            {
                id: 4,
                name: 'إعادة تنشيط العملاء',
                trigger: 'inactive_customer',
                action: 'send_sms',
                delay: 0,
                active: false,
                description: 'إرسال رسالة نصية للعملاء الذين لم يزوروا منذ 30 يوم',
                executions: 45,
                successRate: 82.2,
                lastExecution: new Date('2024-01-10')
            },
            {
                id: 5,
                name: 'مكافأة الولاء',
                trigger: 'first_order',
                action: 'add_points',
                delay: 0,
                active: true,
                description: 'إضافة 100 نقطة ولاء بعد أول طلب',
                executions: 178,
                successRate: 100.0,
                lastExecution: new Date('2024-01-15')
            }
        ];
    }

    renderCampaigns() {
        const container = document.getElementById('campaignsList');
        if (!container) return;
        
        let filteredCampaigns = this.getFilteredCampaigns();
        
        if (filteredCampaigns.length === 0) {
            container.innerHTML = '<div class="col-span-full text-center py-8 text-gray-500">لا توجد حملات مطابقة</div>';
            return;
        }
        
        container.innerHTML = filteredCampaigns.map(campaign => this.createCampaignCard(campaign)).join('');
    }

    createCampaignCard(campaign) {
        const statusClass = campaign.status;
        const statusText = this.getCampaignStatusText(campaign.status);
        const typeIcon = this.getCampaignTypeIcon(campaign.type);
        const typeText = this.getCampaignTypeText(campaign.type);
        
        const budgetProgress = campaign.budget > 0 ? (campaign.spent / campaign.budget * 100) : 0;
        
        return `
            <div class="campaign-card" onclick="marketingSystem.showCampaignDetails(${campaign.id})">
                <div class="flex justify-between items-start mb-3">
                    <div>
                        <h4 class="font-bold text-lg">${campaign.name}</h4>
                        <div class="flex items-center gap-2 text-sm text-gray-600">
                            <i class="fas ${typeIcon}"></i>
                            <span>${typeText}</span>
                        </div>
                    </div>
                    <span class="campaign-status ${statusClass}">${statusText}</span>
                </div>
                
                <p class="text-gray-600 text-sm mb-3">${campaign.content}</p>
                
                <div class="grid grid-cols-2 gap-2 mb-3">
                    <div class="text-sm">
                        <span class="text-gray-600">الجمهور:</span>
                        <span class="font-bold">${campaign.audienceSize.toLocaleString()}</span>
                    </div>
                    <div class="text-sm">
                        <span class="text-gray-600">الميزانية:</span>
                        <span class="font-bold">${campaign.spent}/${campaign.budget} ر.س</span>
                    </div>
                </div>
                
                <div class="mb-3">
                    <div class="flex justify-between text-sm mb-1">
                        <span>استهلاك الميزانية</span>
                        <span>${budgetProgress.toFixed(1)}%</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${Math.min(budgetProgress, 100)}%"></div>
                    </div>
                </div>
                
                <div class="grid grid-cols-3 gap-2 mb-3">
                    <div class="metric-card">
                        <div class="metric-value">${campaign.performance.openRate}%</div>
                        <div class="metric-label">معدل الفتح</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-value">${campaign.performance.clickRate}%</div>
                        <div class="metric-label">معدل النقر</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-value">${campaign.performance.conversionRate}%</div>
                        <div class="metric-label">معدل التحويل</div>
                    </div>
                </div>
                
                <div class="flex gap-2">
                    ${campaign.status === 'active' ? `
                        <button onclick="event.stopPropagation(); marketingSystem.pauseCampaign(${campaign.id})" class="flex-1 secondary-btn text-sm">
                            <i class="fas fa-pause ml-1"></i>
                            إيقاف
                        </button>
                        <button onclick="event.stopPropagation(); marketingSystem.duplicateCampaign(${campaign.id})" class="flex-1 secondary-btn text-sm">
                            <i class="fas fa-copy ml-1"></i>
                            نسخ
                        </button>
                    ` : campaign.status === 'scheduled' ? `
                        <button onclick="event.stopPropagation(); marketingSystem.startCampaign(${campaign.id})" class="flex-1 action-btn text-sm">
                            <i class="fas fa-play ml-1"></i>
                            بدء
                        </button>
                        <button onclick="event.stopPropagation(); marketingSystem.editCampaign(${campaign.id})" class="flex-1 secondary-btn text-sm">
                            <i class="fas fa-edit ml-1"></i>
                            تعديل
                        </button>
                    ` : campaign.status === 'paused' ? `
                        <button onclick="event.stopPropagation(); marketingSystem.resumeCampaign(${campaign.id})" class="flex-1 action-btn text-sm">
                            <i class="fas fa-play ml-1"></i>
                            استئناف
                        </button>
                        <button onclick="event.stopPropagation(); marketingSystem.editCampaign(${campaign.id})" class="flex-1 secondary-btn text-sm">
                            <i class="fas fa-edit ml-1"></i>
                            تعديل
                        </button>
                    ` : `
                        <button onclick="event.stopPropagation(); marketingSystem.viewResults(${campaign.id})" class="flex-1 action-btn text-sm">
                            <i class="fas fa-chart-bar ml-1"></i>
                            النتائج
                        </button>
                        <button onclick="event.stopPropagation(); marketingSystem.duplicateCampaign(${campaign.id})" class="flex-1 secondary-btn text-sm">
                            <i class="fas fa-copy ml-1"></i>
                            نسخ
                        </button>
                    `}
                    <button onclick="event.stopPropagation(); marketingSystem.deleteCampaign(${campaign.id})" class="danger-btn text-sm">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }

    renderAutomationRules() {
        const container = document.getElementById('automationRulesList');
        if (!container) return;
        
        if (this.automationRules.length === 0) {
            container.innerHTML = '<div class="text-center py-8 text-gray-500">لا توجد قواعد أتمتة</div>';
            return;
        }
        
        container.innerHTML = this.automationRules.map(rule => this.createAutomationRule(rule)).join('');
    }

    createAutomationRule(rule) {
        const triggerText = this.getTriggerText(rule.trigger);
        const actionText = this.getActionText(rule.action);
        
        return `
            <div class="automation-rule">
                <div class="flex justify-between items-start mb-3">
                    <div>
                        <h4 class="font-bold">${rule.name}</h4>
                        <p class="text-sm text-gray-600">${rule.description}</p>
                    </div>
                    <div class="flex items-center gap-2">
                        <span class="tag ${rule.active ? 'green' : 'red'}">
                            ${rule.active ? 'نشط' : 'معطل'}
                        </span>
                        <button onclick="marketingSystem.toggleRule(${rule.id})" class="text-sm bg-purple-600 text-white px-2 py-1 rounded">
                            ${rule.active ? 'تعطيل' : 'تفعيل'}
                        </button>
                    </div>
                </div>
                
                <div class="flex items-center gap-4 mb-3">
                    <div class="rule-trigger">
                        <i class="fas fa-bolt text-yellow-500 ml-2"></i>
                        <span class="text-sm">${triggerText}</span>
                    </div>
                    <i class="fas fa-arrow-left text-gray-400"></i>
                    <div class="rule-action">
                        <i class="fas fa-cog text-purple-600 ml-2"></i>
                        <span class="text-sm">${actionText}</span>
                    </div>
                    ${rule.delay > 0 ? `
                        <span class="tag blue">بعد ${rule.delay} دقيقة</span>
                    ` : ''}
                </div>
                
                <div class="grid grid-cols-3 gap-4 text-sm">
                    <div>
                        <span class="text-gray-600">التنفيذات:</span>
                        <span class="font-bold">${rule.executions}</span>
                    </div>
                    <div>
                        <span class="text-gray-600">معدل النجاح:</span>
                        <span class="font-bold">${rule.successRate}%</span>
                    </div>
                    <div>
                        <span class="text-gray-600">آخر تنفيذ:</span>
                        <span class="font-bold">${this.formatDate(rule.lastExecution)}</span>
                    </div>
                </div>
                
                <div class="flex gap-2 mt-3">
                    <button onclick="marketingSystem.editRule(${rule.id})" class="flex-1 secondary-btn text-sm">
                        <i class="fas fa-edit ml-1"></i>
                        تعديل
                    </button>
                    <button onclick="marketingSystem.duplicateRule(${rule.id})" class="flex-1 secondary-btn text-sm">
                        <i class="fas fa-copy ml-1"></i>
                        نسخ
                    </button>
                    <button onclick="marketingSystem.deleteRule(${rule.id})" class="danger-btn text-sm">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }

    updateStats() {
        const stats = {
            total: this.campaigns.length,
            active: this.campaigns.filter(c => c.status === 'active').length,
            reach: this.campaigns.reduce((sum, c) => sum + c.audienceSize, 0),
            avgConversion: this.campaigns.reduce((sum, c) => sum + c.performance.conversionRate, 0) / this.campaigns.length,
            roi: this.campaigns.reduce((sum, c) => sum + c.performance.roi, 0) / this.campaigns.length
        };
        
        document.getElementById('totalCampaigns').textContent = stats.total;
        document.getElementById('activeCampaigns').textContent = stats.active;
        document.getElementById('totalReach').textContent = stats.reach.toLocaleString();
        document.getElementById('avgConversion').textContent = stats.avgConversion.toFixed(1) + '%';
        document.getElementById('roi').textContent = stats.roi.toFixed(1) + '%';
    }

    initializeCharts() {
        this.initializeCampaignPerformanceChart();
        this.initializeConversionByChannelChart();
        this.initializeMonthlyReachChart();
        this.initializeRoiChart();
    }

    initializeCampaignPerformanceChart() {
        const ctx = document.getElementById('campaignPerformanceChart');
        if (!ctx) return;
        
        const performanceData = this.calculateCampaignPerformance();
        
        this.charts.campaignPerformance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: performanceData.labels,
                datasets: [{
                    label: 'معدل الفتح',
                    data: performanceData.openRates,
                    borderColor: '#3b82f6',
                    backgroundColor: '#3b82f620',
                    tension: 0.4
                }, {
                    label: 'معدل النقر',
                    data: performanceData.clickRates,
                    borderColor: '#10b981',
                    backgroundColor: '#10b98120',
                    tension: 0.4
                }, {
                    label: 'معدل التحويل',
                    data: performanceData.conversionRates,
                    borderColor: '#f59e0b',
                    backgroundColor: '#f59e0b20',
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
                        beginAtZero: true
                    }
                }
            }
        });
    }

    initializeConversionByChannelChart() {
        const ctx = document.getElementById('conversionByChannelChart');
        if (!ctx) return;
        
        const channelData = this.calculateConversionByChannel();
        
        this.charts.conversionByChannel = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(channelData),
                datasets: [{
                    data: Object.values(channelData),
                    backgroundColor: [
                        '#7c3aed',
                        '#3b82f6',
                        '#10b981',
                        '#f59e0b'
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

    initializeMonthlyReachChart() {
        const ctx = document.getElementById('monthlyReachChart');
        if (!ctx) return;
        
        const reachData = this.calculateMonthlyReach();
        
        this.charts.monthlyReach = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: reachData.labels,
                datasets: [{
                    label: 'الوصول',
                    data: reachData.reach,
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
                        beginAtZero: true
                    }
                }
            }
        });
    }

    initializeRoiChart() {
        const ctx = document.getElementById('roiChart');
        if (!ctx) return;
        
        const roiData = this.calculateRoiByCampaign();
        
        this.charts.roi = new Chart(ctx, {
            type: 'horizontalBar',
            data: {
                labels: roiData.labels,
                datasets: [{
                    label: 'عائد الاستثمار (%)',
                    data: roiData.roi,
                    backgroundColor: roiData.roi.map(r => 
                        r >= 50 ? '#10b981' :
                        r >= 20 ? '#3b82f6' :
                        r >= 0 ? '#f59e0b' : '#ef4444'
                    )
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
                        beginAtZero: true
                    }
                }
            }
        });
    }

    updateCharts() {
        Object.keys(this.charts).forEach(chartKey => {
            if (this.charts[chartKey]) {
                this.charts[chartKey].update();
            }
        });
    }

    // Filter and search methods
    getFilteredCampaigns() {
        let filtered = this.campaigns;
        
        if (this.currentFilter !== 'all') {
            filtered = filtered.filter(campaign => campaign.status === this.currentFilter);
        }
        
        if (this.searchTerm) {
            filtered = filtered.filter(campaign => 
                campaign.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                campaign.content.toLowerCase().includes(this.searchTerm.toLowerCase())
            );
        }
        
        return this.sortCampaigns(filtered);
    }

    sortCampaigns(campaigns) {
        switch (this.currentSort) {
            case 'date':
                return campaigns.sort((a, b) => b.createdAt - a.createdAt);
            case 'name':
                return campaigns.sort((a, b) => a.name.localeCompare(b.name));
            case 'performance':
                return campaigns.sort((a, b) => b.performance.conversionRate - a.performance.conversionRate);
            default:
                return campaigns;
        }
    }

    filterCampaigns(status) {
        this.currentFilter = status;
        
        // Update filter UI
        document.querySelectorAll('.filter-chip').forEach(chip => {
            chip.classList.remove('active');
        });
        event.target.classList.add('active');
        
        this.renderCampaigns();
    }

    searchCampaigns(term) {
        this.searchTerm = term;
        this.renderCampaigns();
    }

    sortCampaigns(sortBy) {
        this.currentSort = sortBy;
        this.renderCampaigns();
    }

    // Tab management
    switchTab(tabName) {
        // Hide all tabs
        document.querySelectorAll('.tab-content').forEach(tab => {
            tab.classList.remove('active');
        });
        
        // Show selected tab
        document.getElementById(tabName + 'Tab').classList.add('active');
        
        // Update tab buttons
        document.querySelectorAll('.tab-button').forEach(btn => {
            btn.classList.remove('active');
        });
        event.target.classList.add('active');
    }

    // Modal methods
    showCreateCampaignModal() {
        document.getElementById('createCampaignModal').classList.remove('hidden');
    }

    showAutomationRulesModal() {
        document.getElementById('automationRulesModal').classList.remove('hidden');
    }

    closeModal(modalId) {
        document.getElementById(modalId).classList.add('hidden');
    }

    // Audience selection
    selectAudience(element, audience) {
        // Remove previous selection
        document.querySelectorAll('.audience-segment').forEach(seg => {
            seg.classList.remove('selected');
            seg.querySelector('.fa-check').classList.add('hidden');
        });
        
        // Add new selection
        element.classList.add('selected');
        element.querySelector('.fa-check').classList.remove('hidden');
        
        this.selectedAudience = audience;
    }

    // Template selection
    selectTemplate(element, template) {
        // Remove previous selection
        document.querySelectorAll('.email-template').forEach(temp => {
            temp.classList.remove('selected');
        });
        
        // Add new selection
        element.classList.add('selected');
        this.selectedTemplate = template;
        
        this.showNotification(`تم اختيار قالب: ${this.getTemplateName(template)}`, 'success');
    }

    // Action methods
    async pauseCampaign(campaignId) {
        const campaign = this.campaigns.find(c => c.id === campaignId);
        if (!campaign) return;
        
        campaign.status = 'paused';
        this.renderCampaigns();
        this.updateStats();
        this.showNotification('تم إيقاف الحملة بنجاح', 'success');
    }

    async startCampaign(campaignId) {
        const campaign = this.campaigns.find(c => c.id === campaignId);
        if (!campaign) return;
        
        campaign.status = 'active';
        this.renderCampaigns();
        this.updateStats();
        this.showNotification('تم بدء الحملة بنجاح', 'success');
    }

    async resumeCampaign(campaignId) {
        const campaign = this.campaigns.find(c => c.id === campaignId);
        if (!campaign) return;
        
        campaign.status = 'active';
        this.renderCampaigns();
        this.updateStats();
        this.showNotification('تم استئناف الحملة بنجاح', 'success');
    }

    async editCampaign(campaignId) {
        this.showNotification('فتح تعديل الحملة', 'info');
    }

    async duplicateCampaign(campaignId) {
        const campaign = this.campaigns.find(c => c.id === campaignId);
        if (!campaign) return;
        
        const newCampaign = {
            ...campaign,
            id: this.campaigns.length + 1,
            name: campaign.name + ' (نسخة)',
            status: 'draft',
            metrics: {
                sent: 0,
                delivered: 0,
                opened: 0,
                clicked: 0,
                converted: 0,
                revenue: 0
            },
            performance: {
                openRate: 0,
                clickRate: 0,
                conversionRate: 0,
                roi: 0
            },
            spent: 0,
            createdAt: new Date()
        };
        
        this.campaigns.push(newCampaign);
        this.renderCampaigns();
        this.updateStats();
        this.showNotification('تم نسخ الحملة بنجاح', 'success');
    }

    async viewResults(campaignId) {
        this.showNotification('عرض نتائج الحملة', 'info');
    }

    async deleteCampaign(campaignId) {
        if (!confirm('هل أنت متأكد من حذف هذه الحملة؟')) return;
        
        this.campaigns = this.campaigns.filter(c => c.id !== campaignId);
        this.renderCampaigns();
        this.updateStats();
        this.showNotification('تم حذف الحملة بنجاح', 'success');
    }

    async toggleRule(ruleId) {
        const rule = this.automationRules.find(r => r.id === ruleId);
        if (!rule) return;
        
        rule.active = !rule.active;
        this.renderAutomationRules();
        this.showNotification(`تم ${rule.active ? 'تفعيل' : 'تعطيل'} القاعدة بنجاح`, 'success');
    }

    async editRule(ruleId) {
        this.showNotification('فتح تعديل القاعدة', 'info');
    }

    async duplicateRule(ruleId) {
        const rule = this.automationRules.find(r => r.id === ruleId);
        if (!rule) return;
        
        const newRule = {
            ...rule,
            id: this.automationRules.length + 1,
            name: rule.name + ' (نسخة)',
            executions: 0,
            successRate: 0,
            lastExecution: null
        };
        
        this.automationRules.push(newRule);
        this.renderAutomationRules();
        this.showNotification('تم نسخ القاعدة بنجاح', 'success');
    }

    async deleteRule(ruleId) {
        if (!confirm('هل أنت متأكد من حذف هذه القاعدة؟')) return;
        
        this.automationRules = this.automationRules.filter(r => r.id !== ruleId);
        this.renderAutomationRules();
        this.showNotification('تم حذف القاعدة بنجاح', 'success');
    }

    showCreateTemplateModal() {
        this.showNotification('فتح إنشاء قالب جديد', 'info');
    }

    exportReports() {
        this.showNotification('جاري تصدير التقارير...', 'info');
        // Implementation would export to Excel/CSV
    }

    refreshData() {
        this.loadInitialData();
        this.showNotification('تم تحديث البيانات', 'success');
    }

    // Utility methods
    getCampaignStatusText(status) {
        const statuses = {
            'active': 'نشطة',
            'scheduled': 'مجدولة',
            'completed': 'مكتملة',
            'paused': 'متوقفة'
        };
        return statuses[status] || status;
    }

    getCampaignTypeIcon(type) {
        const icons = {
            'email': 'fa-envelope',
            'sms': 'fa-sms',
            'social': 'fa-share-alt',
            'push': 'fa-bell'
        };
        return icons[type] || 'fa-bullhorn';
    }

    getCampaignTypeText(type) {
        const types = {
            'email': 'بريد إلكتروني',
            'sms': 'رسالة نصية',
            'social': 'وسائل التواصل',
            'push': 'إشعارات التطبيق'
        };
        return types[type] || type;
    }

    getTriggerText(trigger) {
        const triggers = {
            'new_customer': 'عميل جديد',
            'first_order': 'أول طلب',
            'birthday': 'عيد ميلاد',
            'abandoned_cart': 'سلة متروكة',
            'inactive_customer': 'عميل غير نشط',
            'low_balance': 'رصيد منخفض'
        };
        return triggers[trigger] || trigger;
    }

    getActionText(action) {
        const actions = {
            'send_email': 'إرسال بريد إلكتروني',
            'send_sms': 'إرسال رسالة نصية',
            'add_points': 'إضافة نقاط',
            'send_coupon': 'إرسال كوبون',
            'create_task': 'إنشاء مهمة'
        };
        return actions[action] || action;
    }

    getTemplateName(template) {
        const templates = {
            'welcome': 'رسالة ترحيب',
            'promotion': 'عرض ترويجي',
            'birthday': 'تهنئة عيد ميلاد',
            'abandoned': 'سلة متروكة',
            'feedback': 'طلب رأي',
            'newsletter': 'نشرة إخبارية'
        };
        return templates[template] || template;
    }

    formatDate(date) {
        return new Intl.DateTimeFormat('ar-SA', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        }).format(date);
    }

    // Chart data calculation methods
    calculateCampaignPerformance() {
        const last6Campaigns = this.campaigns.slice(-6);
        
        return {
            labels: last6Campaigns.map(c => c.name),
            openRates: last6Campaigns.map(c => c.performance.openRate),
            clickRates: last6Campaigns.map(c => c.performance.clickRate),
            conversionRates: last6Campaigns.map(c => c.performance.conversionRate)
        };
    }

    calculateConversionByChannel() {
        const channelConversions = {};
        
        this.campaigns.forEach(campaign => {
            if (!channelConversions[campaign.type]) {
                channelConversions[campaign.type] = 0;
            }
            channelConversions[campaign.type] += campaign.metrics.converted;
        });
        
        return channelConversions;
    }

    calculateMonthlyReach() {
        const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو'];
        const reach = months.map(() => Math.floor(Math.random() * 10000) + 5000);
        
        return { labels: months, reach };
    }

    calculateRoiByCampaign() {
        const activeCampaigns = this.campaigns.filter(c => c.status === 'active' || c.status === 'completed');
        
        return {
            labels: activeCampaigns.map(c => c.name),
            roi: activeCampaigns.map(c => c.performance.roi)
        };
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
        // Create campaign form submission
        const createCampaignForm = document.getElementById('createCampaignForm');
        if (createCampaignForm) {
            createCampaignForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.createNewCampaign(new FormData(createCampaignForm));
            });
        }
        
        // Automation rule form submission
        const automationRuleForm = document.getElementById('automationRuleForm');
        if (automationRuleForm) {
            automationRuleForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.createNewAutomationRule(new FormData(automationRuleForm));
            });
        }
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
            if (e.ctrlKey && e.key === 'n') {
                e.preventDefault();
                this.showCreateCampaignModal();
            }
        });
    }

    closeAllModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.add('hidden');
        });
    }

    async createNewCampaign(formData) {
        try {
            const data = Object.fromEntries(formData);
            
            if (!this.selectedAudience) {
                this.showNotification('يرجى اختيار الجمهور المستهدف', 'error');
                return;
            }
            
            const audienceSizes = {
                'all': 1234,
                'active': 856,
                'vip': 234,
                'new': 145,
                'inactive': 456,
                'cart_abandoned': 0,
                'subscribers': 3456
            };
            
            const newCampaign = {
                id: this.campaigns.length + 1,
                name: data.name,
                type: data.type,
                status: 'scheduled',
                startDate: new Date(data.startDate),
                endDate: new Date(data.endDate),
                audience: this.selectedAudience,
                audienceSize: audienceSizes[this.selectedAudience] || 0,
                content: data.content,
                budget: parseFloat(data.budget) || 0,
                spent: 0,
                metrics: {
                    sent: 0,
                    delivered: 0,
                    opened: 0,
                    clicked: 0,
                    converted: 0,
                    revenue: 0
                },
                performance: {
                    openRate: 0,
                    clickRate: 0,
                    conversionRate: 0,
                    roi: 0
                },
                createdAt: new Date()
            };
            
            this.campaigns.push(newCampaign);
            this.renderCampaigns();
            this.updateStats();
            this.closeModal('createCampaignModal');
            this.showNotification('تم إنشاء الحملة بنجاح', 'success');
            
            // Reset selection
            this.selectedAudience = null;
            document.querySelectorAll('.audience-segment').forEach(seg => {
                seg.classList.remove('selected');
                seg.querySelector('.fa-check').classList.add('hidden');
            });
        } catch (error) {
            console.error('Create campaign error:', error);
            this.showNotification('حدث خطأ أثناء إنشاء الحملة', 'error');
        }
    }

    async createNewAutomationRule(formData) {
        try {
            const data = Object.fromEntries(formData);
            
            const newRule = {
                id: this.automationRules.length + 1,
                name: data.name,
                trigger: data.trigger,
                action: data.action,
                delay: parseInt(data.delay) || 0,
                active: data.active === 'on',
                description: `${this.getTriggerText(data.trigger)} → ${this.getActionText(data.action)}`,
                executions: 0,
                successRate: 0,
                lastExecution: null
            };
            
            this.automationRules.push(newRule);
            this.renderAutomationRules();
            this.closeModal('automationRulesModal');
            this.showNotification('تم إضافة قاعدة الأتمتة بنجاح', 'success');
        } catch (error) {
            console.error('Create automation rule error:', error);
            this.showNotification('حدث خطأ أثناء إضافة القاعدة', 'error');
        }
    }

    // WebSocket methods
    connectWebSocket() {
        try {
            this.wsConnection = new WebSocket(this.wsUrl);
            
            this.wsConnection.onopen = () => {
                console.log('Marketing WebSocket connected');
            };
            
            this.wsConnection.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleWebSocketMessage(data);
            };
            
            this.wsConnection.onerror = (error) => {
                console.error('Marketing WebSocket error:', error);
            };
            
            this.wsConnection.onclose = () => {
                console.log('Marketing WebSocket disconnected');
                setTimeout(() => this.connectWebSocket(), 5000);
            };
        } catch (error) {
            console.error('Failed to connect marketing WebSocket:', error);
        }
    }

    handleWebSocketMessage(data) {
        switch (data.type) {
            case 'campaign_update':
                this.handleCampaignUpdate(data.campaign);
                break;
            case 'automation_execution':
                this.handleAutomationExecution(data.execution);
                break;
        }
    }

    handleCampaignUpdate(campaign) {
        const index = this.campaigns.findIndex(c => c.id === campaign.id);
        if (index !== -1) {
            this.campaigns[index] = { ...this.campaigns[index], ...campaign };
            this.renderCampaigns();
            this.updateStats();
            this.updateCharts();
        }
    }

    handleAutomationExecution(execution) {
        const rule = this.automationRules.find(r => r.id === execution.ruleId);
        if (rule) {
            rule.executions++;
            rule.lastExecution = new Date();
            this.renderAutomationRules();
        }
    }
}

// Initialize marketing automation system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.marketingSystem = new MarketingAutomationSystem();
});

// Make marketingSystem globally accessible
window.marketingSystem = marketingSystem;
