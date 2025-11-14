// CRM System
class CRMSystem {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.wsUrl = options.wsUrl || 'ws://localhost:3005/crm';
        this.customers = [];
        this.campaigns = [];
        this.analytics = {};
        this.segments = {};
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
            const response = await fetch(`${this.apiUrl}/crm-system`);
            const result = await response.json();
            
            if (result.success) {
                this.customers = result.data.customers;
                this.campaigns = result.data.campaigns;
                this.analytics = result.data.analytics;
                this.segments = result.data.segments;
                this.renderDashboard();
            } else {
                this.generateMockData();
            }
        } catch (error) {
            console.error('Failed to load CRM data:', error);
            this.generateMockData();
        }
    }

    generateMockData() {
        // Generate mock customers
        this.customers = [
            {
                id: 1,
                name: 'أحمد محمد العلي',
                email: 'ahmed.ali@email.com',
                phone: '+212 6 12 34 56 78',
                birthdate: '1990-05-15',
                nationality: 'moroccan',
                nationalityTitle: 'مغربي',
                segment: 'vip',
                segmentTitle: 'VIP',
                address: 'الدار البيضاء، حي المعاريف، شارع الحسن الثاني',
                notes: 'عميل VIP، يحجز بشكل منتظم',
                totalOrders: 45,
                totalSpent: 12500,
                averageOrderValue: 278,
                lastOrderDate: '2024-01-14T19:30:00',
                registrationDate: '2023-01-15T10:00:00',
                loyaltyPoints: 1250,
                preferences: ['بيتزا', 'باستا', 'مشروبات'],
                status: 'active',
                statusTitle: 'نشط',
                rating: 4.9,
                visits: 45,
                lastUpdated: '2024-01-15T10:30:00'
            },
            {
                id: 2,
                name: 'فاطمة عبدالله السعيد',
                email: 'fatima.saeed@email.com',
                phone: '+212 6 23 45 67 89',
                birthdate: '1985-08-22',
                nationality: 'moroccan',
                nationalityTitle: 'مغربية',
                segment: 'regular',
                segmentTitle: 'عادي',
                address: 'الرباط، حي أكدال، شارع محمد الخامس',
                notes: 'تحب الأطباق النباتية',
                totalOrders: 23,
                totalSpent: 3450,
                averageOrderValue: 150,
                lastOrderDate: '2024-01-13T20:15:00',
                registrationDate: '2023-03-20T14:30:00',
                loyaltyPoints: 345,
                preferences: ['سلطات', 'أطباق نباتية', 'عصائر'],
                status: 'active',
                statusTitle: 'نشطة',
                rating: 4.6,
                visits: 23,
                lastUpdated: '2024-01-15T10:30:00'
            },
            {
                id: 3,
                name: 'خالد عمر المحمود',
                email: 'khaled.mahmoud@email.com',
                phone: '+212 6 34 56 78 90',
                birthdate: '1992-12-10',
                nationality: 'moroccan',
                nationalityTitle: 'مغربي',
                segment: 'new',
                segmentTitle: 'جديد',
                address: 'مراكش، حي جليز، شارع محمد السادس',
                notes: 'عميل جديد، أول زيارة',
                totalOrders: 2,
                totalSpent: 280,
                averageOrderValue: 140,
                lastOrderDate: '2024-01-15T12:45:00',
                registrationDate: '2024-01-10T09:00:00',
                loyaltyPoints: 28,
                preferences: ['بيتزا', 'برجر'],
                status: 'active',
                statusTitle: 'نشط',
                rating: 4.2,
                visits: 2,
                lastUpdated: '2024-01-15T10:30:00'
            },
            {
                id: 4,
                name: 'نورة سالم الحربي',
                email: 'nora.harbi@email.com',
                phone: '+212 6 45 67 89 01',
                birthdate: '1988-03-18',
                nationality: 'moroccan',
                nationalityTitle: 'مغربية',
                segment: 'vip',
                segmentTitle: 'VIP',
                address: 'طنجة، المدينة القديمة، شارع إسبانيا',
                notes: 'تحتفل بالمناسبات الخاصة في المطعم',
                totalOrders: 67,
                totalSpent: 18900,
                averageOrderValue: 282,
                lastOrderDate: '2024-01-14T21:00:00',
                registrationDate: '2022-11-05T16:00:00',
                loyaltyPoints: 1890,
                preferences: ['أطباق رئيسية', 'حلويات', 'مشروبات'],
                status: 'active',
                statusTitle: 'نشطة',
                rating: 4.8,
                visits: 67,
                lastUpdated: '2024-01-15T10:30:00'
            },
            {
                id: 5,
                name: 'محمد إبراهيم الشمري',
                email: 'mohammed.shammeri@email.com',
                phone: '+212 6 56 78 90 12',
                birthdate: '1995-07-25',
                nationality: 'moroccan',
                nationalityTitle: 'مغربي',
                segment: 'regular',
                segmentTitle: 'عادي',
                address: 'فاس، حي البلاط، شارع الحسن الثاني',
                notes: 'يطلب التوصيل بشكل منتظم',
                totalOrders: 34,
                totalSpent: 4560,
                averageOrderValue: 134,
                lastOrderDate: '2024-01-12T18:30:00',
                registrationDate: '2023-06-15T11:00:00',
                loyaltyPoints: 456,
                preferences: ['بيتزا', 'ساندويتشات'],
                status: 'active',
                statusTitle: 'نشط',
                rating: 4.5,
                visits: 34,
                lastUpdated: '2024-01-15T10:30:00'
            },
            {
                id: 6,
                name: 'سارة يوسف الأنصاري',
                email: 'sara.ansari@email.com',
                phone: '+212 6 67 89 01 23',
                birthdate: '1991-11-30',
                nationality: 'moroccan',
                nationalityTitle: 'مغربية',
                segment: 'inactive',
                segmentTitle: 'غير نشط',
                address: 'أكادير، حي تالبرجت، شارع محمد الخامس',
                notes: 'لم تزر المطعم منذ 3 أشهر',
                totalOrders: 12,
                totalSpent: 1680,
                averageOrderValue: 140,
                lastOrderDate: '2023-10-15T19:45:00',
                registrationDate: '2023-02-20T13:00:00',
                loyaltyPoints: 168,
                preferences: ['أطباق خفيفة', 'مشروبات'],
                status: 'inactive',
                statusTitle: 'غير نشطة',
                rating: 4.3,
                visits: 12,
                lastUpdated: '2024-01-15T10:30:00'
            }
        ];

        // Generate mock campaigns
        this.campaigns = [
            {
                id: 1,
                name: 'عرض عيد الحب',
                type: 'email',
                typeTitle: 'بريد إلكتروني',
                audience: 'vip',
                audienceTitle: 'عملاء VIP',
                subject: 'عشاء رومانسي خاص بمناسبة عيد الحب',
                content: 'احتفلوا بعيد الحب في مطعم روما مع عشاء رومانسي خاص وخصم 20% على جميع الأطباق',
                startDate: '2024-02-10T09:00:00',
                endDate: '2024-02-14T23:59:00',
                budget: 5000,
                status: 'active',
                statusTitle: 'نشطة',
                sentCount: 156,
                openedCount: 134,
                clickedCount: 89,
                conversionRate: 67,
                createdAt: '2024-01-15T10:30:00',
                lastUpdated: '2024-01-15T10:30:00'
            },
            {
                id: 2,
                name: 'خصم الصيف',
                type: 'sms',
                typeTitle: 'رسالة نصية',
                audience: 'all',
                audienceTitle: 'جميع العملاء',
                subject: 'خصم 30% على جميع المشروبات',
                content: 'استمتعوا بخصم 30% على جميع المشروبات الباردة خلال فصل الصيف',
                startDate: '2024-06-01T08:00:00',
                endDate: '2024-08-31T23:59:00',
                budget: 3000,
                status: 'scheduled',
                statusTitle: 'مجدولة',
                sentCount: 0,
                openedCount: 0,
                clickedCount: 0,
                conversionRate: 0,
                createdAt: '2024-01-15T10:30:00',
                lastUpdated: '2024-01-15T10:30:00'
            },
            {
                id: 3,
                name: 'عودة العملاء',
                type: 'push',
                typeTitle: 'إشعار دفع',
                audience: 'inactive',
                audienceTitle: 'العملاء غير النشطين',
                subject: 'اشتقنا لك! خصم خاص لك',
                content: 'نقدم لك خصم 25% على طلبك القادم لنعيدك إلينا',
                startDate: '2024-01-20T10:00:00',
                endDate: '2024-01-31T23:59:00',
                budget: 1500,
                status: 'draft',
                statusTitle: 'مسودة',
                sentCount: 0,
                openedCount: 0,
                clickedCount: 0,
                conversionRate: 0,
                createdAt: '2024-01-15T10:30:00',
                lastUpdated: '2024-01-15T10:30:00'
            },
            {
                id: 4,
                name: 'إطلاق قائمة جديدة',
                type: 'social',
                typeTitle: 'وسائل التواصل الاجتماعي',
                audience: 'regular',
                audienceTitle: 'العملاء العاديين',
                subject: 'قائمة جديدة ومثيرة',
                content: 'اطلعوا على قائمتنا الجديدة من الأطباق الإيطالية الأصلية',
                startDate: '2024-02-01T12:00:00',
                endDate: '2024-02-15T23:59:00',
                budget: 4000,
                status: 'active',
                statusTitle: 'نشطة',
                sentCount: 892,
                openedCount: 456,
                clickedCount: 234,
                conversionRate: 51,
                createdAt: '2024-01-15T10:30:00',
                lastUpdated: '2024-01-15T10:30:00'
            }
        ];

        // Generate mock analytics
        this.analytics = {
            totalCustomers: 2847,
            newCustomers: 156,
            activeCustomers: 2345,
            inactiveCustomers: 502,
            vipCustomers: 234,
            regularCustomers: 1890,
            totalCampaigns: 12,
            activeCampaigns: 8,
            scheduledCampaigns: 2,
            draftCampaigns: 2,
            averageCustomerValue: 156,
            customerRetentionRate: 78,
            customerSatisfactionRate: 94,
            averageRating: 4.8,
            totalRevenue: 456780,
            campaignConversionRate: 67,
            emailOpenRate: 45,
            smsResponseRate: 23,
            pushNotificationRate: 34,
            socialEngagementRate: 56
        };

        // Generate mock segments
        this.segments = {
            vip: {
                name: 'VIP',
                count: 234,
                averageOrderValue: 289,
                totalRevenue: 189000,
                characteristics: ['قيمة عالية', 'زيارات منتظمة', 'معدل إنفاق عالي']
            },
            regular: {
                name: 'عادي',
                count: 1890,
                averageOrderValue: 145,
                totalRevenue: 234000,
                characteristics: ['زيارات متوسطة', 'إنفاق معتدل', 'ولاء جيد']
            },
            new: {
                name: 'جديد',
                count: 156,
                averageOrderValue: 98,
                totalRevenue: 15600,
                characteristics: ['عملاء جدد', 'قيمة منخفضة', 'إمكانية نمو']
            },
            inactive: {
                name: 'غير نشط',
                count: 502,
                averageOrderValue: 0,
                totalRevenue: 0,
                characteristics: ['لم يزوروا مؤخراً', 'إمكانية إعادة', 'يحتاجون تحفيز']
            }
        };

        this.renderDashboard();
    }

    // Dashboard Rendering
    renderDashboard() {
        this.renderCustomers();
        this.renderCampaigns();
        this.renderAnalytics();
    }

    renderCustomers() {
        const container = document.getElementById('customersGrid');
        
        container.innerHTML = this.customers.map(customer => `
            <div class="customer-card">
                <div class="customer-header">
                    <div class="customer-avatar">
                        ${customer.name.charAt(0)}
                    </div>
                    <div class="customer-info">
                        <h4 class="customer-name">${customer.name}</h4>
                        <p class="customer-email">${customer.email}</p>
                    </div>
                </div>
                
                <div class="customer-segment segment-${customer.segment}">
                    ${customer.segmentTitle}
                </div>
                
                <div class="customer-stats">
                    <div class="customer-stat">
                        <span class="customer-stat-value">${customer.totalOrders}</span>
                        طلبات
                    </div>
                    <div class="customer-stat">
                        <span class="customer-stat-value">${customer.totalSpent.toLocaleString()}</span>
                        درهم
                    </div>
                    <div class="customer-stat">
                        <span class="customer-stat-value">${customer.rating}</span>
                        تقييم
                    </div>
                </div>
                
                <div class="customer-actions">
                    <button class="customer-action-btn view" onclick="crmSystem.viewCustomer('${customer.id}')">
                        <i class="fas fa-eye"></i> عرض
                    </button>
                    <button class="customer-action-btn contact" onclick="crmSystem.contactCustomer('${customer.id}')">
                        <i class="fas fa-envelope"></i> تواصل
                    </button>
                    <button class="customer-action-btn segment" onclick="crmSystem.segmentCustomer('${customer.id}')">
                        <i class="fas fa-tags"></i> تجزئة
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderCampaigns() {
        const container = document.getElementById('campaignsGrid');
        
        container.innerHTML = this.campaigns.map(campaign => `
            <div class="campaign-card">
                <div class="campaign-header">
                    <div class="campaign-icon ${campaign.type}">
                        <i class="fas fa-${this.getCampaignIcon(campaign.type)}"></i>
                    </div>
                    <div class="campaign-info">
                        <h4 class="campaign-name">${campaign.name}</h4>
                        <p class="campaign-status">${campaign.statusTitle}</p>
                    </div>
                </div>
                
                <div class="campaign-stats">
                    <div class="campaign-stat">
                        <span class="campaign-stat-value">${campaign.sentCount}</span>
                        مرسل
                    </div>
                    <div class="campaign-stat">
                        <span class="campaign-stat-value">${campaign.conversionRate}%</span>
                        تحويل
                    </div>
                </div>
                
                <div class="campaign-actions">
                    <button class="campaign-action-btn edit" onclick="crmSystem.editCampaign('${campaign.id}')">
                        <i class="fas fa-edit"></i> تعديل
                    </button>
                    <button class="campaign-action-btn launch" onclick="crmSystem.launchCampaign('${campaign.id}')">
                        <i class="fas fa-rocket"></i> إطلاق
                    </button>
                    <button class="campaign-action-btn analyze" onclick="crmSystem.analyzeCampaign('${campaign.id}')">
                        <i class="fas fa-chart-line"></i> تحليل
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
                    <i class="fas fa-users"></i>
                </div>
                <div class="analytics-value">${this.formatNumber(this.analytics.totalCustomers)}</div>
                <div class="analytics-label">إجمالي العملاء</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    ${this.analytics.newCustomers}
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-dollar-sign"></i>
                </div>
                <div class="analytics-value">${this.formatNumber(this.analytics.totalRevenue)}</div>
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
                <div class="analytics-value">${this.analytics.customerSatisfactionRate}%</div>
                <div class="analytics-label">رضا العملاء</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    3%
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
                    <i class="fas fa-bullhorn"></i>
                </div>
                <div class="analytics-value">${this.analytics.campaignConversionRate}%</div>
                <div class="analytics-label">معدل تحويل الحملات</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    5%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-heart"></i>
                </div>
                <div class="analytics-value">${this.analytics.customerRetentionRate}%</div>
                <div class="analytics-label">معدل الاحتفاظ بالعملاء</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    2%
                </div>
            </div>
        `;
    }

    getCampaignIcon(type) {
        const icons = {
            'email': 'envelope',
            'sms': 'sms',
            'push': 'bell',
            'social': 'share-alt'
        };
        return icons[type] || 'bullhorn';
    }

    formatNumber(num) {
        if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toString();
    }

    // Customer Management
    addCustomer() {
        this.showModal('customerModal');
        this.setupCustomerForm();
    }

    setupCustomerForm() {
        const form = document.getElementById('customerForm');
        
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveCustomer();
        });
    }

    saveCustomer() {
        const formData = {
            name: document.getElementById('customerName').value,
            email: document.getElementById('customerEmail').value,
            phone: document.getElementById('customerPhone').value,
            birthdate: document.getElementById('customerBirthdate').value,
            nationality: document.getElementById('customerNationality').value,
            nationalityTitle: this.getNationalityTitle(document.getElementById('customerNationality').value),
            segment: document.getElementById('customerSegment').value,
            segmentTitle: this.getSegmentTitle(document.getElementById('customerSegment').value),
            address: document.getElementById('customerAddress').value,
            notes: document.getElementById('customerNotes').value,
            totalOrders: 0,
            totalSpent: 0,
            averageOrderValue: 0,
            lastOrderDate: null,
            registrationDate: new Date().toISOString(),
            loyaltyPoints: 0,
            preferences: [],
            status: 'active',
            statusTitle: 'نشط',
            rating: 0,
            visits: 0,
            lastUpdated: new Date().toISOString()
        };
        
        const newCustomer = {
            id: this.customers.length + 1,
            ...formData
        };
        
        this.customers.push(newCustomer);
        
        // Update analytics
        this.analytics.totalCustomers++;
        this.analytics.newCustomers++;
        this.analytics.activeCustomers++;
        
        // Update segments
        if (this.segments[newCustomer.segment]) {
            this.segments[newCustomer.segment].count++;
        }
        
        this.renderCustomers();
        this.renderAnalytics();
        this.closeModal('customerModal');
        this.showNotification('تم إضافة العميل بنجاح', 'success');
    }

    getNationalityTitle(nationality) {
        const titles = {
            'moroccan': 'مغربي',
            'expat': 'مقيم',
            'tourist': 'سائح'
        };
        return titles[nationality] || nationality;
    }

    getSegmentTitle(segment) {
        const titles = {
            'vip': 'VIP',
            'regular': 'عادي',
            'new': 'جديد',
            'inactive': 'غير نشط'
        };
        return titles[segment] || segment;
    }

    viewCustomer(customerId) {
        const customer = this.customers.find(c => c.id == customerId);
        if (customer) {
            this.showNotification(`جاري عرض تفاصيل العميل: ${customer.name}`, 'info');
        }
    }

    contactCustomer(customerId) {
        const customer = this.customers.find(c => c.id == customerId);
        if (customer) {
            this.showNotification(`جاري فتح التواصل مع ${customer.name}...`, 'info');
        }
    }

    segmentCustomer(customerId) {
        const customer = this.customers.find(c => c.id == customerId);
        if (customer) {
            this.showNotification(`جاري تجزئة العميل: ${customer.name}`, 'info');
        }
    }

    manageCustomers() {
        this.showNotification('جاري عرض إدارة العملاء...', 'info');
    }

    refreshCustomers() {
        this.showNotification('جاري تحديث قائمة العملاء...', 'info');
        this.renderCustomers();
    }

    // Campaign Management
    createCampaign() {
        this.showModal('campaignModal');
        this.setupCampaignForm();
    }

    setupCampaignForm() {
        const form = document.getElementById('campaignForm');
        
        // Set default dates
        const now = new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const nextWeek = new Date(now);
        nextWeek.setDate(nextWeek.getDate() + 7);
        
        document.getElementById('campaignStartDate').value = tomorrow.toISOString().slice(0, 16);
        document.getElementById('campaignEndDate').value = nextWeek.toISOString().slice(0, 16);
        
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveCampaign();
        });
    }

    saveCampaign() {
        const formData = {
            name: document.getElementById('campaignName').value,
            type: document.getElementById('campaignType').value,
            typeTitle: this.getCampaignTypeTitle(document.getElementById('campaignType').value),
            audience: document.getElementById('campaignAudience').value,
            audienceTitle: this.getAudienceTitle(document.getElementById('campaignAudience').value),
            subject: document.getElementById('campaignSubject').value,
            content: document.getElementById('campaignContent').value,
            startDate: document.getElementById('campaignStartDate').value,
            endDate: document.getElementById('campaignEndDate').value,
            budget: parseFloat(document.getElementById('campaignBudget').value) || 0,
            status: 'draft',
            statusTitle: 'مسودة',
            sentCount: 0,
            openedCount: 0,
            clickedCount: 0,
            conversionRate: 0,
            createdAt: new Date().toISOString(),
            lastUpdated: new Date().toISOString()
        };
        
        const newCampaign = {
            id: this.campaigns.length + 1,
            ...formData
        };
        
        this.campaigns.push(newCampaign);
        
        // Update analytics
        this.analytics.totalCampaigns++;
        this.analytics.draftCampaigns++;
        
        this.renderCampaigns();
        this.renderAnalytics();
        this.closeModal('campaignModal');
        this.showNotification('تم إنشاء الحملة بنجاح', 'success');
    }

    getCampaignTypeTitle(type) {
        const titles = {
            'email': 'بريد إلكتروني',
            'sms': 'رسالة نصية',
            'push': 'إشعار دفع',
            'social': 'وسائل التواصل الاجتماعي'
        };
        return titles[type] || type;
    }

    getAudienceTitle(audience) {
        const titles = {
            'all': 'جميع العملاء',
            'vip': 'عملاء VIP',
            'regular': 'العملاء العاديين',
            'new': 'العملاء الجدد',
            'inactive': 'العملاء غير النشطين'
        };
        return titles[audience] || audience;
    }

    editCampaign(campaignId) {
        const campaign = this.campaigns.find(c => c.id == campaignId);
        if (campaign) {
            this.showNotification(`جاري تعديل الحملة: ${campaign.name}`, 'info');
        }
    }

    launchCampaign(campaignId) {
        const campaign = this.campaigns.find(c => c.id == campaignId);
        if (campaign) {
            if (campaign.status === 'active') {
                this.showNotification(`الحملة ${campaign.name} نشطة بالفعل`, 'info');
            } else {
                campaign.status = 'active';
                campaign.statusTitle = 'نشطة';
                
                // Simulate campaign launch
                const targetAudience = this.getTargetAudienceCount(campaign.audience);
                campaign.sentCount = targetAudience;
                campaign.openedCount = Math.floor(targetAudience * 0.45);
                campaign.clickedCount = Math.floor(targetAudience * 0.23);
                campaign.conversionRate = Math.floor(Math.random() * 30) + 40;
                
                // Update analytics
                this.analytics.activeCampaigns++;
                if (campaign.status === 'draft') {
                    this.analytics.draftCampaigns--;
                }
                
                this.renderCampaigns();
                this.renderAnalytics();
                this.showNotification(`تم إطلاق الحملة: ${campaign.name}`, 'success');
            }
        }
    }

    getTargetAudienceCount(audience) {
        switch (audience) {
            case 'all': return this.analytics.totalCustomers;
            case 'vip': return this.analytics.vipCustomers;
            case 'regular': return this.analytics.regularCustomers;
            case 'new': return this.analytics.newCustomers;
            case 'inactive': return this.analytics.inactiveCustomers;
            default: return 100;
        }
    }

    analyzeCampaign(campaignId) {
        const campaign = this.campaigns.find(c => c.id == campaignId);
        if (campaign) {
            this.showNotification(`جاري تحليل الحملة: ${campaign.name}...`, 'info');
            
            setTimeout(() => {
                const link = document.createElement('a');
                link.href = '#';
                link.download = `${campaign.name}-analytics.pdf`;
                link.click();
                this.showNotification('تم إنشاء تقرير التحليل بنجاح', 'success');
            }, 2000);
        }
    }

    manageCampaigns() {
        this.showNotification('جاري عرض إدارة الحملات...', 'info');
    }

    refreshCampaigns() {
        this.showNotification('جاري تحديث قائمة الحملات...', 'info');
        this.renderCampaigns();
    }

    // Analytics Management
    viewAnalytics() {
        this.showNotification('جاري عرض التحليلات...', 'info');
    }

    generateReport() {
        this.showNotification('جاري إنشاء تقرير الأداء...', 'info');
        
        setTimeout(() => {
            const link = document.createElement('a');
            link.href = '#';
            link.download = 'crm-performance-report.pdf';
            link.click();
            this.showNotification('تم إنشاء التقرير بنجاح', 'success');
        }, 3000);
    }

    refreshAnalytics() {
        this.showNotification('جاري تحديث التحليلات...', 'info');
        this.renderAnalytics();
    }

    exportAnalytics() {
        this.showNotification('جاري تصدير البيانات...', 'info');
        
        setTimeout(() => {
            const link = document.createElement('a');
            link.href = '#';
            link.download = 'crm-analytics.csv';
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
                console.log('CRM WebSocket connected');
                this.showNotification('تم الاتصال بنظام إدارة علاقات العملاء', 'success');
            };
            
            this.wsConnection.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleWebSocketMessage(data);
            };
            
            this.wsConnection.onerror = (error) => {
                console.error('CRM WebSocket error:', error);
            };
            
            this.wsConnection.onclose = () => {
                console.log('CRM WebSocket disconnected');
                this.showNotification('انقطع الاتصال بنظام إدارة علاقات العملاء', 'warning');
                setTimeout(() => this.connectWebSocket(), 5000);
            };
        } catch (error) {
            console.error('Failed to connect CRM WebSocket:', error);
        }
    }

    handleWebSocketMessage(data) {
        switch (data.type) {
            case 'customer_update':
                this.handleCustomerUpdate(data.customer);
                break;
            case 'campaign_update':
                this.handleCampaignUpdate(data.campaign);
                break;
            case 'analytics_update':
                this.handleAnalyticsUpdate(data.analytics);
                break;
            case 'new_customer':
                this.handleNewCustomer(data.customer);
                break;
        }
    }

    handleCustomerUpdate(customer) {
        // Update customer data
        const index = this.customers.findIndex(c => c.id === customer.id);
        if (index !== -1) {
            this.customers[index] = { ...this.customers[index], ...customer };
            this.renderCustomers();
        }
        
        this.showNotification(`تحديث العميل: ${customer.name}`, 'info');
    }

    handleCampaignUpdate(campaign) {
        // Update campaign data
        const index = this.campaigns.findIndex(c => c.id === campaign.id);
        if (index !== -1) {
            this.campaigns[index] = { ...this.campaigns[index], ...campaign };
            this.renderCampaigns();
        }
        
        this.showNotification(`تحديث الحملة: ${campaign.name}`, 'info');
    }

    handleAnalyticsUpdate(analytics) {
        // Update analytics data
        this.analytics = { ...this.analytics, ...analytics };
        this.renderAnalytics();
        this.showNotification('تم تحليلات النظام', 'info');
    }

    handleNewCustomer(customer) {
        // Add new customer
        const newCustomer = {
            id: this.customers.length + 1,
            ...customer
        };
        
        this.customers.push(newCustomer);
        
        // Update analytics
        this.analytics.totalCustomers++;
        this.analytics.newCustomers++;
        
        this.renderCustomers();
        this.renderAnalytics();
        this.showNotification(`عميل جديد: ${customer.name}`, 'success');
    }

    // Real-time updates
    startRealTimeUpdates() {
        // Update analytics every 60 seconds
        setInterval(() => {
            this.updateAnalytics();
        }, 60000);
        
        // Simulate random customer updates
        setInterval(() => {
            this.simulateCustomerUpdate();
        }, 45000);
        
        // Simulate random campaign updates
        setInterval(() => {
            this.simulateCampaignUpdate();
        }, 30000);
    }

    updateAnalytics() {
        // Simulate analytics update
        this.analytics.totalRevenue += Math.random() * 1000;
        this.analytics.customerSatisfactionRate = Math.min(100, this.analytics.customerSatisfactionRate + Math.random() * 0.5);
        this.analytics.averageRating = Math.min(5, this.analytics.averageRating + Math.random() * 0.01);
        
        this.renderAnalytics();
    }

    simulateCustomerUpdate() {
        // Simulate random customer order
        const activeCustomers = this.customers.filter(c => c.status === 'active');
        if (activeCustomers.length > 0) {
            const randomCustomer = activeCustomers[Math.floor(Math.random() * activeCustomers.length)];
            const orderValue = Math.random() * 200 + 50;
            
            randomCustomer.totalOrders += 1;
            randomCustomer.totalSpent += orderValue;
            randomCustomer.averageOrderValue = randomCustomer.totalSpent / randomCustomer.totalOrders;
            randomCustomer.lastOrderDate = new Date().toISOString();
            randomCustomer.visits += 1;
            randomCustomer.lastUpdated = new Date().toISOString();
            
            this.renderCustomers();
        }
    }

    simulateCampaignUpdate() {
        // Simulate random campaign performance
        const activeCampaigns = this.campaigns.filter(c => c.status === 'active');
        if (activeCampaigns.length > 0) {
            const randomCampaign = activeCampaigns[Math.floor(Math.random() * activeCampaigns.length)];
            const newOpens = Math.floor(Math.random() * 10) + 1;
            const newClicks = Math.floor(Math.random() * 5) + 1;
            
            randomCampaign.openedCount += newOpens;
            randomCampaign.clickedCount += newClicks;
            randomCampaign.conversionRate = Math.floor((randomCampaign.clickedCount / randomCampaign.sentCount) * 100);
            
            this.renderCampaigns();
        }
    }

    // Event Listeners
    setupEventListeners() {
        // Handle keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'c') {
                e.preventDefault();
                this.addCustomer();
            }
            if (e.ctrlKey && e.key === 'm') {
                e.preventDefault();
                this.createCampaign();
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

// Initialize CRM system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.crmSystem = new CRMSystem();
});

// Make crmSystem globally accessible
window.crmSystem = crmSystem;
