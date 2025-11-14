// Social Media Management System
class SocialMediaManagement {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.wsUrl = options.wsUrl || 'ws://localhost:3005/social';
        this.platforms = [];
        this.posts = [];
        this.analytics = {};
        this.calendar = {};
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
            const response = await fetch(`${this.apiUrl}/social-media-management`);
            const result = await response.json();
            
            if (result.success) {
                this.platforms = result.data.platforms;
                this.posts = result.data.posts;
                this.analytics = result.data.analytics;
                this.calendar = result.data.calendar;
                this.renderDashboard();
            } else {
                this.generateMockData();
            }
        } catch (error) {
            console.error('Failed to load social media data:', error);
            this.generateMockData();
        }
    }

    generateMockData() {
        // Generate mock social media platforms
        this.platforms = [
            {
                id: 1,
                type: 'facebook',
                name: 'فيسبوك',
                accountName: 'مطعم روما الإيطالي',
                username: '@roma_italian_restaurant',
                url: 'https://facebook.com/roma_italian_restaurant',
                followers: 15420,
                following: 892,
                posts: 342,
                engagement: 4.8,
                reach: 45600,
                status: 'connected',
                statusTitle: 'متصل',
                lastPost: '2024-01-15T10:30:00',
                apiKey: 'fb_api_key_123',
                accessToken: 'fb_access_token_456',
                notes: 'الحساب الرئيسي للمطعم',
                lastUpdated: '2024-01-15T10:30:00'
            },
            {
                id: 2,
                type: 'twitter',
                name: 'تويتر',
                accountName: 'روما الإيطالي',
                username: '@RomaItalianSA',
                url: 'https://twitter.com/RomaItalianSA',
                followers: 8930,
                following: 456,
                posts: 1256,
                engagement: 3.2,
                reach: 28900,
                status: 'connected',
                statusTitle: 'متصل',
                lastPost: '2024-01-15T09:15:00',
                apiKey: 'twitter_api_key_789',
                accessToken: 'twitter_access_token_012',
                notes: 'حساب تويتر الرسمي',
                lastUpdated: '2024-01-15T10:30:00'
            },
            {
                id: 3,
                type: 'instagram',
                name: 'انستغرام',
                accountName: 'روما الإيطالي',
                username: '@roma_italian_sa',
                url: 'https://instagram.com/roma_italian_sa',
                followers: 22650,
                following: 1234,
                posts: 567,
                engagement: 6.7,
                reach: 78900,
                status: 'connected',
                statusTitle: 'متصل',
                lastPost: '2024-01-15T11:45:00',
                apiKey: 'ig_api_key_345',
                accessToken: 'ig_access_token_678',
                notes: 'حساب انستغرام للصور والفيديو',
                lastUpdated: '2024-01-15T10:30:00'
            },
            {
                id: 4,
                type: 'youtube',
                name: 'يوتيوب',
                accountName: 'روما الإيطالي الرسمي',
                username: 'RomaItalianOfficial',
                url: 'https://youtube.com/RomaItalianOfficial',
                followers: 12450,
                following: 234,
                posts: 89,
                engagement: 5.4,
                reach: 156000,
                status: 'connected',
                statusTitle: 'متصل',
                lastPost: '2024-01-14T16:20:00',
                apiKey: 'yt_api_key_901',
                accessToken: 'yt_access_token_234',
                notes: 'قناة يوتيوب للفيديوهات',
                lastUpdated: '2024-01-15T10:30:00'
            },
            {
                id: 5,
                type: 'linkedin',
                name: 'لينكدإن',
                accountName: 'مطعم روما الإيطالي',
                username: 'roma-italian-restaurant',
                url: 'https://linkedin.com/company/roma-italian-restaurant',
                followers: 3450,
                following: 123,
                posts: 234,
                engagement: 2.8,
                reach: 23400,
                status: 'connected',
                statusTitle: 'متصل',
                lastPost: '2024-01-15T08:00:00',
                apiKey: 'li_api_key_567',
                accessToken: 'li_access_token_890',
                notes: 'حساب لينكدإن للتواصل المهني',
                lastUpdated: '2024-01-15T10:30:00'
            },
            {
                id: 6,
                type: 'tiktok',
                name: 'تيك توك',
                accountName: 'روما الإيطالي',
                username: '@roma_italian_tiktok',
                url: 'https://tiktok.com/@roma_italian_tiktok',
                followers: 18900,
                following: 567,
                posts: 123,
                engagement: 8.9,
                reach: 234500,
                status: 'connected',
                statusTitle: 'متصل',
                lastPost: '2024-01-15T12:30:00',
                apiKey: 'tt_api_key_234',
                accessToken: 'tt_access_token_567',
                notes: 'حساب تيك توك للفيديوهات القصيرة',
                lastUpdated: '2024-01-15T10:30:00'
            }
        ];

        // Generate mock posts
        this.posts = [
            {
                id: 1,
                platformId: 1,
                platformName: 'فيسبوك',
                type: 'image',
                title: 'عشاء رومانسي خاص',
                content: 'استمتعوا بعشاء رومانسي في مطعمنا مع أطباق إيطالية أصلية وأجواء هادئة. حجزوا طاولاتكم الآن!',
                media: 'https://example.com/romantic-dinner.jpg',
                hashtags: '#عشاء_رومانسي #مطعم_إيطالي #روما',
                scheduleDate: '2024-01-15T20:00:00',
                status: 'published',
                statusTitle: 'منشور',
                likes: 234,
                shares: 45,
                comments: 23,
                reach: 5670,
                engagement: 4.2,
                createdAt: '2024-01-15T10:30:00',
                lastUpdated: '2024-01-15T10:30:00'
            },
            {
                id: 2,
                platformId: 2,
                platformName: 'تويتر',
                type: 'text',
                title: 'عرض خاص اليوم',
                content: 'عرض خاص اليوم على البيتزا الإيطالية الأصلية! خصم 20% على جميع أنواع البيتزا. لا تفوتوا الفرصة! #عرض #خصم #بيتزا',
                media: '',
                hashtags: '#عرض #خصم #بيتزا #إيطالي',
                scheduleDate: '2024-01-15T14:30:00',
                status: 'published',
                statusTitle: 'منشور',
                likes: 89,
                shares: 12,
                comments: 8,
                reach: 2340,
                engagement: 3.1,
                createdAt: '2024-01-15T09:15:00',
                lastUpdated: '2024-01-15T09:15:00'
            },
            {
                id: 3,
                platformId: 3,
                platformName: 'انستغرام',
                type: 'video',
                title: 'طريقة تحضير الباستا',
                content: 'شاهدوا كيف نحضر أشهى أنواع الباستا الإيطالية في مطعمنا. سر النكهة الأصيلة! 🍝',
                media: 'https://example.com/pasta-making.mp4',
                hashtags: '#باستا #إيطالي #طعام #مطبخ',
                scheduleDate: '2024-01-15T18:00:00',
                status: 'scheduled',
                statusTitle: 'مجدول',
                likes: 0,
                shares: 0,
                comments: 0,
                reach: 0,
                engagement: 0,
                createdAt: '2024-01-15T11:45:00',
                lastUpdated: '2024-01-15T11:45:00'
            }
        ];

        // Generate mock analytics
        this.analytics = {
            totalFollowers: 81700,
            totalFollowing: 3506,
            totalPosts: 2611,
            averageEngagement: 5.3,
            totalReach: 578300,
            growthRate: 89,
            topPlatform: 'instagram',
            bestEngagement: 8.9,
            worstEngagement: 2.8,
            postsToday: 8,
            postsThisWeek: 24,
            postsThisMonth: 89,
            scheduledPosts: 24,
            draftPosts: 12,
            publishedPosts: 2575,
            averageLikes: 156,
            averageShares: 23,
            averageComments: 18
        };

        // Generate mock calendar
        this.calendar = this.generateCalendarData();

        this.renderDashboard();
    }

    generateCalendarData() {
        const calendar = {};
        const today = new Date();
        const currentMonth = today.getMonth();
        const currentYear = today.getFullYear();
        
        // Generate calendar for current month
        for (let day = 1; day <= 31; day++) {
            const date = new Date(currentYear, currentMonth, day);
            const dateKey = date.toISOString().split('T')[0];
            
            // Generate random posts for each day
            const postsCount = Math.floor(Math.random() * 4);
            const posts = [];
            
            for (let i = 0; i < postsCount; i++) {
                const platforms = ['فيسبوك', 'تويتر', 'انستغرام', 'يوتيوب'];
                const times = ['09:00', '12:00', '15:00', '18:00', '21:00'];
                
                posts.push({
                    platform: platforms[Math.floor(Math.random() * platforms.length)],
                    time: times[Math.floor(Math.random() * times.length)],
                    type: ['صورة', 'فيديو', 'نص'][Math.floor(Math.random() * 3)]
                });
            }
            
            calendar[dateKey] = posts;
        }
        
        return calendar;
    }

    // Dashboard Rendering
    renderDashboard() {
        this.renderPlatforms();
        this.renderCalendar();
        this.renderAnalytics();
    }

    renderPlatforms() {
        const container = document.getElementById('platformsGrid');
        
        container.innerHTML = this.platforms.map(platform => `
            <div class="platform-card">
                <div class="platform-header">
                    <div class="platform-icon ${platform.type}">
                        <i class="fab fa-${platform.type}"></i>
                    </div>
                    <div class="platform-info">
                        <h4 class="platform-name">${platform.name}</h4>
                        <p class="platform-status">${platform.statusTitle}</p>
                    </div>
                </div>
                
                <div class="platform-stats">
                    <div class="platform-stat">
                        <span class="platform-stat-value">${this.formatNumber(platform.followers)}</span>
                        متابع
                    </div>
                    <div class="platform-stat">
                        <span class="platform-stat-value">${platform.posts}</span>
                        منشور
                    </div>
                    <div class="platform-stat">
                        <span class="platform-stat-value">${platform.engagement}%</span>
                        تفاعل
                    </div>
                </div>
                
                <div class="platform-actions">
                    <button class="platform-action-btn connect" onclick="socialSystem.connectPlatform('${platform.id}')">
                        <i class="fas fa-link"></i> اتصال
                    </button>
                    <button class="platform-action-btn post" onclick="socialSystem.postToPlatform('${platform.id}')">
                        <i class="fas fa-paper-plane"></i> نشر
                    </button>
                    <button class="platform-action-btn analyze" onclick="socialSystem.analyzePlatform('${platform.id}')">
                        <i class="fas fa-chart-line"></i> تحليل
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderCalendar() {
        const container = document.getElementById('calendarGrid');
        const today = new Date();
        const currentMonth = today.getMonth();
        const currentYear = today.getFullYear();
        
        // Get the first day of the month
        const firstDay = new Date(currentYear, currentMonth, 1);
        const lastDay = new Date(currentYear, currentMonth + 1, 0);
        const daysInMonth = lastDay.getDate();
        
        // Arabic day names
        const dayNames = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
        
        // Create calendar header
        let calendarHTML = '';
        for (let i = 0; i < 7; i++) {
            calendarHTML += `
                <div class="calendar-day">
                    <div class="calendar-day-header">${dayNames[i]}</div>
                    <div class="calendar-day-content"></div>
                </div>
            `;
        }
        
        // Fill calendar days
        let dayIndex = firstDay.getDay();
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(currentYear, currentMonth, day);
            const dateKey = date.toISOString().split('T')[0];
            const posts = this.calendar[dateKey] || [];
            
            while (dayIndex >= 7) {
                dayIndex -= 7;
            }
            
            const dayElement = container.children[dayIndex];
            if (dayElement) {
                const contentHTML = posts.map(post => 
                    `<div class="calendar-item">${post.platform} - ${post.time}</div>`
                ).join('');
                
                dayElement.querySelector('.calendar-day-content').innerHTML = `
                    <div style="font-weight: bold; color: white; margin-bottom: 0.5rem;">${day}</div>
                    ${contentHTML}
                `;
            }
            
            dayIndex++;
        }
    }

    renderAnalytics() {
        const container = document.getElementById('analyticsGrid');
        
        container.innerHTML = `
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-users"></i>
                </div>
                <div class="analytics-value">${this.formatNumber(this.analytics.totalFollowers)}</div>
                <div class="analytics-label">إجمالي المتابعين</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    ${this.analytics.growthRate}%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-share-alt"></i>
                </div>
                <div class="analytics-value">${this.analytics.totalPosts}</div>
                <div class="analytics-label">إجمالي المنشورات</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    ${this.analytics.postsToday}
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-heart"></i>
                </div>
                <div class="analytics-value">${this.analytics.averageEngagement}%</div>
                <div class="analytics-label">متوسط التفاعل</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    1.2%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-eye"></i>
                </div>
                <div class="analytics-value">${this.formatNumber(this.analytics.totalReach)}</div>
                <div class="analytics-label">إجمالي الوصول</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    15%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-clock"></i>
                </div>
                <div class="analytics-value">${this.analytics.scheduledPosts}</div>
                <div class="analytics-label">منشورات مجدولة</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    3
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-trophy"></i>
                </div>
                <div class="analytics-value">${this.getPlatformName(this.analytics.topPlatform)}</div>
                <div class="analytics-label">أفضل منصة</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    ${this.analytics.bestEngagement}%
                </div>
            </div>
        `;
    }

    getPlatformName(platform) {
        const names = {
            'facebook': 'فيسبوك',
            'twitter': 'تويتر',
            'instagram': 'انستغرام',
            'youtube': 'يوتيوب',
            'linkedin': 'لينكدإن',
            'tiktok': 'تيك توك'
        };
        return names[platform] || platform;
    }

    formatNumber(num) {
        if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toString();
    }

    // Platform Management
    addPlatform() {
        this.showModal('platformModal');
        this.setupPlatformForm();
    }

    setupPlatformForm() {
        const form = document.getElementById('platformForm');
        
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.savePlatform();
        });
    }

    savePlatform() {
        const formData = {
            type: document.getElementById('platformType').value,
            name: this.getPlatformName(document.getElementById('platformType').value),
            accountName: document.getElementById('platformAccountName').value,
            username: document.getElementById('platformUsername').value,
            url: document.getElementById('platformUrl').value,
            apiKey: document.getElementById('platformApiKey').value,
            accessToken: document.getElementById('platformAccessToken').value,
            notes: document.getElementById('platformNotes').value,
            followers: 0,
            following: 0,
            posts: 0,
            engagement: 0,
            reach: 0,
            status: 'pending',
            statusTitle: 'بانتظار الاتصال',
            lastPost: null,
            lastUpdated: new Date().toISOString()
        };
        
        const newPlatform = {
            id: this.platforms.length + 1,
            ...formData
        };
        
        this.platforms.push(newPlatform);
        
        // Update analytics
        this.analytics.totalFollowing++;
        
        this.renderPlatforms();
        this.renderAnalytics();
        this.closeModal('platformModal');
        this.showNotification('تم إضافة المنصة بنجاح', 'success');
    }

    connectPlatform(platformId) {
        const platform = this.platforms.find(p => p.id == platformId);
        if (platform) {
            if (platform.status === 'connected') {
                this.showNotification(`المنصة ${platform.name} متصلة بالفعل`, 'info');
            } else {
                platform.status = 'connected';
                platform.statusTitle = 'متصل';
                platform.followers = Math.floor(Math.random() * 10000) + 1000;
                platform.posts = Math.floor(Math.random() * 100) + 10;
                platform.engagement = (Math.random() * 8 + 2).toFixed(1);
                platform.reach = Math.floor(Math.random() * 50000) + 5000;
                platform.lastUpdated = new Date().toISOString();
                
                this.renderPlatforms();
                this.showNotification(`تم الاتصال بمنصة ${platform.name} بنجاح`, 'success');
            }
        }
    }

    postToPlatform(platformId) {
        const platform = this.platforms.find(p => p.id == platformId);
        if (platform) {
            this.showNotification(`جاري فتح نشر على ${platform.name}...`, 'info');
            this.schedulePost(platformId);
        }
    }

    analyzePlatform(platformId) {
        const platform = this.platforms.find(p => p.id == platformId);
        if (platform) {
            this.showNotification(`جاري تحليل أداء ${platform.name}...`, 'info');
            
            setTimeout(() => {
                const link = document.createElement('a');
                link.href = '#';
                link.download = `${platform.name}-analytics.pdf`;
                link.click();
                this.showNotification('تم إنشاء تقرير التحليل بنجاح', 'success');
            }, 2000);
        }
    }

    managePlatforms() {
        this.showNotification('جاري عرض إدارة المنصات...', 'info');
    }

    refreshPlatforms() {
        this.showNotification('جاري تحديث قائمة المنصات...', 'info');
        this.renderPlatforms();
    }

    // Post Management
    schedulePost(platformId = null) {
        this.showModal('postModal');
        this.setupPostForm(platformId);
    }

    setupPostForm(platformId) {
        const form = document.getElementById('postForm');
        const platformSelect = document.getElementById('postPlatform');
        
        // Populate platform options
        platformSelect.innerHTML = '<option value="">اختر المنصة</option>' +
            this.platforms.filter(p => p.status === 'connected').map(platform => 
                `<option value="${platform.id}" ${platformId == platform.id ? 'selected' : ''}>${platform.name}</option>`
            ).join('');
        
        // Set default schedule date to tomorrow
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        document.getElementById('postScheduleDate').value = tomorrow.toISOString().slice(0, 16);
        
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.savePost();
        });
    }

    savePost() {
        const platformId = parseInt(document.getElementById('postPlatform').value);
        const platform = this.platforms.find(p => p.id === platformId);
        
        const formData = {
            platformId: platformId,
            platformName: platform ? platform.name : '',
            type: document.getElementById('postType').value,
            title: document.getElementById('postTitle').value,
            content: document.getElementById('postContent').value,
            media: document.getElementById('postMedia').value,
            hashtags: document.getElementById('postHashtags').value,
            scheduleDate: document.getElementById('postScheduleDate').value,
            status: document.getElementById('postStatus').value,
            statusTitle: this.getStatusTitle(document.getElementById('postStatus').value),
            likes: 0,
            shares: 0,
            comments: 0,
            reach: 0,
            engagement: 0,
            createdAt: new Date().toISOString(),
            lastUpdated: new Date().toISOString()
        };
        
        const newPost = {
            id: this.posts.length + 1,
            ...formData
        };
        
        this.posts.push(newPost);
        
        // Update calendar
        const dateKey = formData.scheduleDate.split('T')[0];
        if (!this.calendar[dateKey]) {
            this.calendar[dateKey] = [];
        }
        
        this.calendar[dateKey].push({
            platform: platform.name,
            time: new Date(formData.scheduleDate).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }),
            type: this.getPostTypeTitle(formData.type)
        });
        
        // Update analytics
        if (formData.status === 'scheduled') {
            this.analytics.scheduledPosts++;
        } else if (formData.status === 'draft') {
            this.analytics.draftPosts++;
        } else {
            this.analytics.publishedPosts++;
        }
        
        this.renderCalendar();
        this.renderAnalytics();
        this.closeModal('postModal');
        this.showNotification('تم جدولة المنشور بنجاح', 'success');
    }

    getStatusTitle(status) {
        const titles = {
            'scheduled': 'مجدول',
            'draft': 'مسودة',
            'published': 'منشور'
        };
        return titles[status] || status;
    }

    getPostTypeTitle(type) {
        const titles = {
            'text': 'نص',
            'image': 'صورة',
            'video': 'فيديو',
            'link': 'رابط',
            'story': 'قصة',
            'reel': 'ريلز'
        };
        return titles[type] || type;
    }

    viewCalendar() {
        this.showNotification('جاري عرض التقويم...', 'info');
    }

    refreshCalendar() {
        this.showNotification('جاري تحديث التقويم...', 'info');
        this.renderCalendar();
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
            link.download = 'social-media-performance-report.pdf';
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
            link.download = 'social-media-analytics.csv';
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
                console.log('Social media WebSocket connected');
                this.showNotification('تم الاتصال بنظام إدارة وسائل التواصل الاجتماعي', 'success');
            };
            
            this.wsConnection.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleWebSocketMessage(data);
            };
            
            this.wsConnection.onerror = (error) => {
                console.error('Social media WebSocket error:', error);
            };
            
            this.wsConnection.onclose = () => {
                console.log('Social media WebSocket disconnected');
                this.showNotification('انقطع الاتصال بنظام إدارة وسائل التواصل الاجتماعي', 'warning');
                setTimeout(() => this.connectWebSocket(), 5000);
            };
        } catch (error) {
            console.error('Failed to connect social media WebSocket:', error);
        }
    }

    handleWebSocketMessage(data) {
        switch (data.type) {
            case 'platform_update':
                this.handlePlatformUpdate(data.platform);
                break;
            case 'post_update':
                this.handlePostUpdate(data.post);
                break;
            case 'engagement_update':
                this.handleEngagementUpdate(data.engagement);
                break;
            case 'follower_update':
                this.handleFollowerUpdate(data.follower);
                break;
        }
    }

    handlePlatformUpdate(platform) {
        // Update platform data
        const index = this.platforms.findIndex(p => p.id === platform.id);
        if (index !== -1) {
            this.platforms[index] = { ...this.platforms[index], ...platform };
            this.renderPlatforms();
        }
        
        this.showNotification(`تحديث المنصة: ${platform.name}`, 'info');
    }

    handlePostUpdate(post) {
        // Update post data
        const index = this.posts.findIndex(p => p.id === post.id);
        if (index !== -1) {
            this.posts[index] = { ...this.posts[index], ...post };
            this.renderCalendar();
        }
        
        this.showNotification(`تحديث المنشور: ${post.title}`, 'info');
    }

    handleEngagementUpdate(engagement) {
        // Update engagement metrics
        const platform = this.platforms.find(p => p.id === engagement.platformId);
        if (platform) {
            platform.engagement = engagement.rate;
            platform.likes = engagement.likes;
            platform.shares = engagement.shares;
            platform.comments = engagement.comments;
            this.renderPlatforms();
        }
        
        this.showNotification('تم تحديث مؤشرات التفاعل', 'info');
    }

    handleFollowerUpdate(follower) {
        // Update follower count
        const platform = this.platforms.find(p => p.id === follower.platformId);
        if (platform) {
            platform.followers = follower.count;
            this.renderPlatforms();
        }
        
        this.analytics.totalFollowers = this.platforms.reduce((sum, p) => sum + p.followers, 0);
        this.renderAnalytics();
        this.showNotification(`تحديث المتابعين: ${follower.count}`, 'info');
    }

    // Real-time updates
    startRealTimeUpdates() {
        // Update analytics every 60 seconds
        setInterval(() => {
            this.updateAnalytics();
        }, 60000);
        
        // Simulate random engagement updates
        setInterval(() => {
            this.simulateEngagementUpdate();
        }, 45000);
        
        // Simulate random follower updates
        setInterval(() => {
            this.simulateFollowerUpdate();
        }, 30000);
    }

    updateAnalytics() {
        // Simulate analytics update
        this.analytics.totalFollowers += Math.floor(Math.random() * 50) + 10;
        this.analytics.totalPosts += Math.floor(Math.random() * 3) + 1;
        this.analytics.averageEngagement = Math.min(10, this.analytics.averageEngagement + Math.random() * 0.1);
        
        this.renderAnalytics();
    }

    simulateEngagementUpdate() {
        // Simulate random engagement update
        const connectedPlatforms = this.platforms.filter(p => p.status === 'connected');
        if (connectedPlatforms.length > 0) {
            const randomPlatform = connectedPlatforms[Math.floor(Math.random() * connectedPlatforms.length)];
            const likes = Math.floor(Math.random() * 50) + 10;
            const shares = Math.floor(Math.random() * 10) + 2;
            const comments = Math.floor(Math.random() * 15) + 3;
            
            randomPlatform.likes += likes;
            randomPlatform.shares += shares;
            randomPlatform.comments += comments;
            randomPlatform.engagement = Math.min(10, randomPlatform.engagement + Math.random() * 0.2);
            randomPlatform.lastUpdated = new Date().toISOString();
            
            this.renderPlatforms();
        }
    }

    simulateFollowerUpdate() {
        // Simulate random follower update
        const connectedPlatforms = this.platforms.filter(p => p.status === 'connected');
        if (connectedPlatforms.length > 0) {
            const randomPlatform = connectedPlatforms[Math.floor(Math.random() * connectedPlatforms.length)];
            const followers = Math.floor(Math.random() * 20) + 5;
            
            randomPlatform.followers += followers;
            randomPlatform.lastUpdated = new Date().toISOString();
            
            this.analytics.totalFollowers = this.platforms.reduce((sum, p) => sum + p.followers, 0);
            
            this.renderPlatforms();
            this.renderAnalytics();
        }
    }

    // Event Listeners
    setupEventListeners() {
        // Handle keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'p') {
                e.preventDefault();
                this.addPlatform();
            }
            if (e.ctrlKey && e.key === 's') {
                e.preventDefault();
                this.schedulePost();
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

// Initialize social media management system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.socialSystem = new SocialMediaManagement();
});

// Make socialSystem globally accessible
window.socialSystem = socialSystem;
