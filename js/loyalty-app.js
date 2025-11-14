// Advanced Customer Loyalty Mobile App
class LoyaltyApp {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.currentUser = null;
        this.loyaltyData = {
            points: 0,
            tier: 'bronze',
            memberNumber: '',
            memberSince: null,
            stamps: 0,
            rewards: [],
            achievements: [],
            history: [],
            notifications: []
        };
        this.tiers = {
            bronze: { name: 'برونزي', minPoints: 0, maxPoints: 499, color: '#92400e', benefits: ['نقطة واحدة لكل 10 ريال', 'عروض حصرية'] },
            silver: { name: 'فضي', minPoints: 500, maxPoints: 1499, color: '#6b7280', benefits: ['نقطتان لكل 10 ريال', 'خصم 10%', 'وجبة عيد ميلاد مجانية'] },
            gold: { name: 'ذهبي', minPoints: 1500, maxPoints: 2999, color: '#f59e0b', benefits: ['3 نقاط لكل 10 ريال', 'خصم 15%', 'توصيل مجاني', 'خدمة مميزة'] },
            platinum: { name: 'بلاتيني', minPoints: 3000, maxPoints: Infinity, color: '#7c3aed', benefits: ['5 نقاط لكل 10 ريال', 'خصم 20%', 'توصيل مجاني دائماً', 'خدمة VIP', 'هدايا حصرية'] }
        };
        this.init();
    }

    init() {
        this.loadUserData();
        this.setupEventListeners();
        this.initializePushNotifications();
        this.startRealTimeUpdates();
        this.generateMockData();
        this.updateUI();
    }

    async loadUserData() {
        try {
            // Get current user from localStorage
            const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
            this.currentUser = user;

            if (user.id) {
                // Load loyalty data from API
                const response = await fetch(`${this.apiUrl}/loyalty/${user.id}`);
                const result = await response.json();
                
                if (result.success) {
                    this.loyaltyData = result.data;
                } else {
                    // Generate mock data for demo
                    this.generateMockData();
                }
            } else {
                // Redirect to login or show guest view
                this.showGuestView();
            }
        } catch (error) {
            console.error('Failed to load user data:', error);
            this.generateMockData();
        }
    }

    generateMockData() {
        const now = new Date();
        const memberSince = new Date(now.getTime() - (Math.random() * 365 * 24 * 60 * 60 * 1000));
        
        this.loyaltyData = {
            points: Math.floor(Math.random() * 2500),
            tier: this.getRandomTier(),
            memberNumber: 'ROMA-' + Math.random().toString(36).substr(2, 6).toUpperCase(),
            memberSince: memberSince,
            stamps: Math.floor(Math.random() * 10),
            rewards: this.generateMockRewards(),
            achievements: this.generateMockAchievements(),
            history: this.generateMockHistory(),
            notifications: this.generateMockNotifications()
        };
    }

    getRandomTier() {
        const tiers = ['bronze', 'silver', 'gold', 'platinum'];
        return tiers[Math.floor(Math.random() * tiers.length)];
    }

    generateMockRewards() {
        const allRewards = [
            { id: 1, name: 'خصم 10% على الطلب التالي', points: 100, description: 'احصل على خصم 10% على طلبك القادم', category: 'discount', available: true },
            { id: 2, name: 'وجبة مجانية', points: 500, description: 'وجبة رئيسية مجانية من القائمة', category: 'free', available: true },
            { id: 3, name: 'حلوى مجانية', points: 200, description: 'اختر حلوى مجانية من القائمة', category: 'free', available: true },
            { id: 4, name: 'توصيل مجاني', points: 150, description: 'توصيل مجاني لطلبك القادم', category: 'delivery', available: true },
            { id: 5, name: 'ترقية المشروب', points: 50, description: 'ترقية مشروبك إلى حجم أكبر', category: 'upgrade', available: true },
            { id: 6, name: 'وجبة عيد ميلاد', points: 800, description: 'وجبة مجانية في عيد ميلادك', category: 'special', available: false }
        ];
        
        return allRewards;
    }

    generateMockAchievements() {
        const allAchievements = [
            { id: 1, name: 'أول زيارة', description: 'أول طلب في المطعم', icon: 'fa-flag-checkered', unlocked: true, date: new Date() },
            { id: 2, name: 'عميل منتظم', description: '10 طلبات', icon: 'fa-utensils', unlocked: true, date: new Date() },
            { id: 3, name: 'عاشق البيتزا', description: '20 بيتزا', icon: 'fa-pizza-slice', unlocked: true, date: new Date() },
            { id: 4, name: 'صديق البيتزا', description: 'دعوة 5 أصدقاء', icon: 'fa-user-friends', unlocked: false, progress: 3, total: 5 },
            { id: 5, name: 'مستكشف الطعام', description: 'تجربة كل الأطباق', icon: 'fa-compass', unlocked: false, progress: 15, total: 25 },
            { id: 6, name: 'VIP', description: 'الوصول لمستوى البلاتيني', icon: 'fa-crown', unlocked: false }
        ];
        
        return allAchievements;
    }

    generateMockHistory() {
        const history = [];
        const now = new Date();
        
        for (let i = 0; i < 10; i++) {
            const date = new Date(now.getTime() - (i * 24 * 60 * 60 * 1000));
            const types = ['earned', 'redeemed', 'bonus', 'expired'];
            const type = types[Math.floor(Math.random() * types.length)];
            
            let entry = {
                id: i + 1,
                date: date,
                type: type
            };
            
            switch (type) {
                case 'earned':
                    entry.description = 'كسبت نقاط من طلب';
                    entry.points = Math.floor(Math.random() * 50) + 10;
                    entry.orderId = 'ORD-' + Math.random().toString(36).substr(2, 6).toUpperCase();
                    break;
                case 'redeemed':
                    entry.description = 'استبدلت مكافأة';
                    entry.points = -(Math.floor(Math.random() * 200) + 50);
                    entry.reward = 'خصم 10%';
                    break;
                case 'bonus':
                    entry.description = 'مكافأة خاصة';
                    entry.points = Math.floor(Math.random() * 100) + 25;
                    entry.reason = 'عيد ميلاد';
                    break;
                case 'expired':
                    entry.description = 'انتهت صلاحية النقاط';
                    entry.points = -(Math.floor(Math.random() * 30) + 10);
                    break;
            }
            
            history.push(entry);
        }
        
        return history;
    }

    generateMockNotifications() {
        const notifications = [
            { id: 1, title: 'مكافأة جديدة متاحة!', message: 'لقد فتحت مكافأة جديدة. تحقق من قسم المكافآت', date: new Date(), read: false, type: 'reward' },
            { id: 2, title: 'نقاط على وشك الانتهاء', message: '50 نقطة ستنتهي صلاحيتها في 7 أيام', date: new Date(Date.now() - 24 * 60 * 60 * 1000), read: false, type: 'warning' },
            { id: 3, title: 'عرض خاص للأعضاء', message: 'خصم 20% على البيتزا هذا الأسبوع', date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), read: true, type: 'offer' },
            { id: 4, title: 'تهانينا!', message: 'لقد وصلت إلى مستوى جديد', date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), read: true, type: 'achievement' }
        ];
        
        return notifications;
    }

    setupEventListeners() {
        // Listen for online/offline status
        window.addEventListener('online', () => {
            this.syncData();
        });

        // Listen for app visibility changes
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
                this.refreshData();
            }
        });

        // Listen for push notifications
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.addEventListener('message', (event) => {
                if (event.data.type === 'PUSH_NOTIFICATION') {
                    this.handlePushNotification(event.data.payload);
                }
            });
        }
    }

    updateUI() {
        this.updateLoyaltyCard();
        this.updateRewardsList();
        this.updateAchievementsList();
        this.updateRecentActivity();
        this.updateNotifications();
        this.updateStampsCard();
    }

    updateLoyaltyCard() {
        const currentTier = this.tiers[this.loyaltyData.tier];
        const nextTier = this.getNextTier();
        
        // Update points
        document.getElementById('currentPoints').textContent = this.loyaltyData.points.toLocaleString();
        
        // Update tier
        document.getElementById('currentTier').textContent = currentTier.name;
        
        // Update member number
        document.getElementById('memberNumber').textContent = this.loyaltyData.memberNumber;
        
        // Update member since
        if (this.loyaltyData.memberSince) {
            document.getElementById('memberSince').textContent = this.loyaltyData.memberSince.toLocaleDateString('ar-SA', { month: 'long', year: 'numeric' });
        }
        
        // Update progress
        if (nextTier) {
            const progress = ((this.loyaltyData.points - currentTier.minPoints) / (nextTier.minPoints - currentTier.minPoints)) * 100;
            document.getElementById('tierProgress').style.width = `${Math.min(progress, 100)}%`;
            document.getElementById('nextTierPoints').textContent = `${nextTier.minPoints - this.loyaltyData.points} نقطة للمستوى التالي`;
        } else {
            document.getElementById('tierProgress').style.width = '100%';
            document.getElementById('nextTierPoints').textContent = 'أعلى مستوى!';
        }
    }

    getNextTier() {
        const currentTierName = this.loyaltyData.tier;
        const tierNames = Object.keys(this.tiers);
        const currentIndex = tierNames.indexOf(currentTierName);
        
        if (currentIndex < tierNames.length - 1) {
            return this.tiers[tierNames[currentIndex + 1]];
        }
        
        return null;
    }

    updateRewardsList() {
        const container = document.getElementById('rewardsList');
        if (!container) return;
        
        const availableRewards = this.loyaltyData.rewards.filter(reward => reward.available);
        
        container.innerHTML = availableRewards.map(reward => {
            const canRedeem = this.loyaltyData.points >= reward.points;
            const isLocked = !canRedeem;
            
            return `
                <div class="reward-card ${isLocked ? 'locked' : ''}" onclick="loyaltyApp.redeemReward(${reward.id})">
                    <div class="flex justify-between items-start mb-2">
                        <div class="flex items-center">
                            <div class="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center ml-3">
                                <i class="fas ${this.getRewardIcon(reward.category)} text-purple-600"></i>
                            </div>
                            <div>
                                <h4 class="font-semibold">${reward.name}</h4>
                                <p class="text-sm text-gray-600">${reward.description}</p>
                            </div>
                        </div>
                        <div class="text-left">
                            <p class="text-lg font-bold ${canRedeem ? 'text-purple-600' : 'text-gray-400'}">${reward.points}</p>
                            <p class="text-xs text-gray-500">نقطة</p>
                        </div>
                    </div>
                    ${isLocked ? `
                        <div class="text-sm text-orange-600">
                            <i class="fas fa-lock ml-1"></i>
                            تحتاج ${reward.points - this.loyaltyData.points} نقطة إضافية
                        </div>
                    ` : `
                        <div class="text-sm text-green-600">
                            <i class="fas fa-check-circle ml-1"></i>
                            متاح للاستبدال
                        </div>
                    `}
                </div>
            `;
        }).join('');
    }

    getRewardIcon(category) {
        const icons = {
            'discount': 'fa-percentage',
            'free': 'fa-gift',
            'delivery': 'fa-truck',
            'upgrade': 'fa-arrow-up',
            'special': 'fa-star'
        };
        return icons[category] || 'fa-gift';
    }

    updateAchievementsList() {
        const container = document.getElementById('achievementsList');
        if (!container) return;
        
        container.innerHTML = this.loyaltyData.achievements.map(achievement => {
            const isUnlocked = achievement.unlocked;
            
            return `
                <div class="achievement-badge ${isUnlocked ? '' : 'opacity-50'}">
                    <i class="fas ${achievement.icon} text-2xl mb-2"></i>
                    <p class="text-sm font-semibold">${achievement.name}</p>
                    <p class="text-xs opacity-90">${achievement.description}</p>
                    ${!isUnlocked && achievement.progress ? `
                        <div class="mt-2">
                            <div class="w-full bg-white bg-opacity-20 rounded-full h-1">
                                <div class="bg-white h-1 rounded-full" style="width: ${(achievement.progress / achievement.total) * 100}%"></div>
                            </div>
                            <p class="text-xs mt-1">${achievement.progress}/${achievement.total}</p>
                        </div>
                    ` : ''}
                </div>
            `;
        }).join('');
    }

    updateRecentActivity() {
        const container = document.getElementById('recentActivity');
        if (!container) return;
        
        const recentHistory = this.loyaltyData.history.slice(0, 5);
        
        container.innerHTML = recentHistory.map(activity => {
            const icon = this.getActivityIcon(activity.type);
            const color = this.getActivityColor(activity.type);
            
            return `
                <div class="bg-white p-3 rounded-lg flex items-center justify-between">
                    <div class="flex items-center">
                        <div class="w-10 h-10 bg-${color}-100 rounded-full flex items-center justify-center ml-3">
                            <i class="fas ${icon} text-${color}-600"></i>
                        </div>
                        <div>
                            <p class="font-semibold text-sm">${activity.description}</p>
                            <p class="text-xs text-gray-500">${activity.date.toLocaleDateString('ar-SA')}</p>
                        </div>
                    </div>
                    <div class="text-left">
                        <p class="font-bold ${activity.points > 0 ? 'text-green-600' : 'text-red-600'}">
                            ${activity.points > 0 ? '+' : ''}${activity.points}
                        </p>
                        <p class="text-xs text-gray-500">نقطة</p>
                    </div>
                </div>
            `;
        }).join('');
    }

    getActivityIcon(type) {
        const icons = {
            'earned': 'fa-plus-circle',
            'redeemed': 'fa-gift',
            'bonus': 'fa-star',
            'expired': 'fa-clock'
        };
        return icons[type] || 'fa-circle';
    }

    getActivityColor(type) {
        const colors = {
            'earned': 'green',
            'redeemed': 'purple',
            'bonus': 'yellow',
            'expired': 'red'
        };
        return colors[type] || 'gray';
    }

    updateStampsCard() {
        document.getElementById('stampsCount').textContent = this.loyaltyData.stamps;
        
        // Update stamp slots
        for (let i = 1; i <= 10; i++) {
            const slot = document.querySelector(`[data-stamp="${i}"]`);
            if (slot) {
                if (i <= this.loyaltyData.stamps) {
                    slot.classList.add('filled');
                    slot.innerHTML = '<i class="fas fa-check"></i>';
                } else {
                    slot.classList.remove('filled');
                    slot.innerHTML = '';
                }
            }
        }
    }

    updateNotifications() {
        const unreadCount = this.loyaltyData.notifications.filter(n => !n.read).length;
        const dot = document.getElementById('notificationDot');
        
        if (unreadCount > 0) {
            dot.classList.remove('hidden');
        } else {
            dot.classList.add('hidden');
        }
    }

    // Action methods
    async redeemReward(rewardId) {
        const reward = this.loyaltyData.rewards.find(r => r.id === rewardId);
        if (!reward) return;
        
        if (this.loyaltyData.points < reward.points) {
            this.showToast('ليس لديك نقاط كافية لاستبدال هذه المكافأة', 'error');
            return;
        }
        
        try {
            const response = await fetch(`${this.apiUrl}/loyalty/redeem`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    userId: this.currentUser.id,
                    rewardId: rewardId
                })
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.loyaltyData.points -= reward.points;
                
                // Add to history
                this.loyaltyData.history.unshift({
                    id: Date.now(),
                    date: new Date(),
                    type: 'redeemed',
                    description: 'استبدلت مكافأة',
                    points: -reward.points,
                    reward: reward.name
                });
                
                this.updateUI();
                this.showToast(`تم استبدال ${reward.name} بنجاح!`, 'success');
            } else {
                this.showToast(result.message || 'فشل استبدال المكافأة', 'error');
            }
        } catch (error) {
            console.error('Redeem reward error:', error);
            this.showToast('حدث خطأ أثناء استبدال المكافأة', 'error');
        }
    }

    showQRCode() {
        const modal = document.getElementById('qrModal');
        const qrContainer = document.getElementById('qrCode');
        
        // Generate QR code
        const qrData = {
            memberNumber: this.loyaltyData.memberNumber,
            userId: this.currentUser.id,
            timestamp: Date.now()
        };
        
        // Simple QR code placeholder (in real app, use QR code library)
        qrContainer.innerHTML = `
            <div class="w-48 h-48 bg-gray-200 mx-auto rounded-lg flex items-center justify-center">
                <div class="text-center">
                    <i class="fas fa-qrcode text-6xl text-gray-400 mb-2"></i>
                    <p class="text-sm text-gray-600">${this.loyaltyData.memberNumber}</p>
                </div>
            </div>
        `;
        
        modal.classList.remove('hidden');
    }

    closeQRModal() {
        document.getElementById('qrModal').classList.add('hidden');
    }

    showNotifications() {
        const modal = document.getElementById('notificationModal');
        const container = document.getElementById('notificationsList');
        
        container.innerHTML = this.loyaltyData.notifications.map(notification => `
            <div class="p-3 bg-gray-50 rounded-lg ${notification.read ? 'opacity-60' : ''}">
                <div class="flex items-start justify-between mb-2">
                    <div class="flex items-center">
                        <i class="fas ${this.getNotificationIcon(notification.type)} text-${this.getNotificationColor(notification.type)}-600 ml-2"></i>
                        <h4 class="font-semibold text-sm">${notification.title}</h4>
                    </div>
                    <span class="text-xs text-gray-500">${this.formatDate(notification.date)}</span>
                </div>
                <p class="text-sm text-gray-600">${notification.message}</p>
                ${!notification.read ? `
                    <button onclick="loyaltyApp.markNotificationRead(${notification.id})" class="text-xs text-purple-600 hover:text-purple-700 mt-2">
                        تعيين كمقروء
                    </button>
                ` : ''}
            </div>
        `).join('');
        
        modal.classList.remove('hidden');
    }

    getNotificationIcon(type) {
        const icons = {
            'reward': 'fa-gift',
            'warning': 'fa-exclamation-triangle',
            'offer': 'fa-tag',
            'achievement': 'fa-trophy'
        };
        return icons[type] || 'fa-bell';
    }

    getNotificationColor(type) {
        const colors = {
            'reward': 'purple',
            'warning': 'yellow',
            'offer': 'green',
            'achievement': 'blue'
        };
        return colors[type] || 'gray';
    }

    formatDate(date) {
        const now = new Date();
        const diff = now - date;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);
        
        if (minutes < 1) return 'الآن';
        if (minutes < 60) return `منذ ${minutes} دقيقة`;
        if (hours < 24) return `منذ ${hours} ساعة`;
        if (days < 7) return `منذ ${days} يوم`;
        
        return date.toLocaleDateString('ar-SA');
    }

    closeNotificationModal() {
        document.getElementById('notificationModal').classList.add('hidden');
    }

    async markNotificationRead(notificationId) {
        try {
            const response = await fetch(`${this.apiUrl}/loyalty/notifications/read`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    userId: this.currentUser.id,
                    notificationId: notificationId
                })
            });
            
            const result = await response.json();
            
            if (result.success) {
                const notification = this.loyaltyData.notifications.find(n => n.id === notificationId);
                if (notification) {
                    notification.read = true;
                    this.updateNotifications();
                    this.showNotifications(); // Refresh the modal
                }
            }
        } catch (error) {
            console.error('Mark notification read error:', error);
        }
    }

    showQRScanner() {
        this.showToast('جاري فتح الماسح الضوئي...', 'info');
        // In real app, implement QR code scanning
    }

    showPointsHistory() {
        this.showTab('history');
    }

    showOffers() {
        this.showTab('rewards');
    }

    showFriends() {
        this.showToast('جاري تحميل الأصدقاء...', 'info');
        // In real app, show friends/referral page
    }

    showProfile() {
        this.showTab('profile');
    }

    showTab(tabName) {
        // Update navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        event.target.closest('.nav-item').classList.add('active');
        
        // Show appropriate content
        switch (tabName) {
            case 'home':
                window.location.reload();
                break;
            case 'rewards':
                this.showRewardsPage();
                break;
            case 'history':
                this.showHistoryPage();
                break;
            case 'profile':
                this.showProfilePage();
                break;
        }
    }

    showRewardsPage() {
        // In real app, navigate to rewards page
        this.showToast('صفحة المكافآت', 'info');
    }

    showHistoryPage() {
        // In real app, navigate to history page
        this.showToast('صفحة السجل', 'info');
    }

    showProfilePage() {
        // In real app, navigate to profile page
        this.showToast('صفحة الملف الشخصي', 'info');
    }

    showGuestView() {
        // Show login/register prompt
        const mainContent = document.querySelector('main');
        mainContent.innerHTML = `
            <div class="flex items-center justify-center min-h-[60vh] p-4">
                <div class="text-center">
                    <i class="fas fa-user-circle text-6xl text-gray-400 mb-4"></i>
                    <h2 class="text-2xl font-bold mb-2">مرحباً!</h2>
                    <p class="text-gray-600 mb-6">سجل دخولك أو انضم إلينا للاستمتاع بمزايا برنامج الولاء</p>
                    <div class="space-y-3">
                        <button onclick="loyaltyApp.login()" class="w-full bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 transition">
                            تسجيل الدخول
                        </button>
                        <button onclick="loyaltyApp.register()" class="w-full bg-white border border-purple-600 text-purple-600 py-3 rounded-lg hover:bg-purple-50 transition">
                            إنشاء حساب جديد
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    login() {
        // Redirect to login page
        window.location.href = '/login.html';
    }

    register() {
        // Redirect to register page
        window.location.href = '/register.html';
    }

    initializePushNotifications() {
        if ('Notification' in window && 'serviceWorker' in navigator) {
            // Request permission
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    console.log('Push notifications granted');
                }
            });
        }
    }

    startRealTimeUpdates() {
        // Update points every 30 seconds
        setInterval(() => {
            this.refreshData();
        }, 30000);
    }

    async refreshData() {
        try {
            const response = await fetch(`${this.apiUrl}/loyalty/${this.currentUser.id}`);
            const result = await response.json();
            
            if (result.success) {
                const oldPoints = this.loyaltyData.points;
                this.loyaltyData = result.data;
                
                // Check for points change
                if (oldPoints !== this.loyaltyData.points) {
                    this.showPointsChangeAnimation(this.loyaltyData.points - oldPoints);
                }
                
                this.updateUI();
            }
        } catch (error) {
            console.error('Failed to refresh data:', error);
        }
    }

    showPointsChangeAnimation(pointsChange) {
        const pointsElement = document.getElementById('currentPoints');
        
        // Create animation element
        const animation = document.createElement('div');
        animation.className = `fixed top-20 left-1/2 transform -translate-x-1/2 text-2xl font-bold z-50 ${
            pointsChange > 0 ? 'text-green-600' : 'text-red-600'
        }`;
        animation.textContent = `${pointsChange > 0 ? '+' : ''}${pointsChange} نقطة`;
        animation.style.animation = 'slideUp 2s ease-out';
        
        document.body.appendChild(animation);
        
        setTimeout(() => {
            if (document.body.contains(animation)) {
                document.body.removeChild(animation);
            }
        }, 2000);
    }

    handlePushNotification(payload) {
        // Handle incoming push notification
        this.showToast(payload.title, 'info');
        
        // Add to notifications list
        this.loyaltyData.notifications.unshift({
            id: Date.now(),
            title: payload.title,
            message: payload.body,
            date: new Date(),
            read: false,
            type: payload.type || 'info'
        });
        
        this.updateNotifications();
    }

    async syncData() {
        if (!navigator.onLine) return;
        
        try {
            // Sync offline data
            const offlineData = JSON.parse(localStorage.getItem('offlineLoyaltyData') || '[]');
            
            for (const data of offlineData) {
                await this.syncOfflineAction(data);
            }
            
            // Clear offline data
            localStorage.removeItem('offlineLoyaltyData');
            
            // Refresh from server
            await this.refreshData();
        } catch (error) {
            console.error('Sync failed:', error);
        }
    }

    async syncOfflineAction(data) {
        try {
            const response = await fetch(`${this.apiUrl}/loyalty/sync`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            
            return await response.json();
        } catch (error) {
            console.error('Sync action failed:', error);
        }
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `fixed top-4 left-1/2 transform -translate-x-1/2 z-50 p-4 rounded-lg shadow-lg text-white ${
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
}

// Initialize loyalty app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.loyaltyApp = new LoyaltyApp();
});

// Make loyaltyApp globally accessible
window.loyaltyApp = loyaltyApp;
