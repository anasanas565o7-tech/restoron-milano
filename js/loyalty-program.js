// Advanced Loyalty Program and Rewards System
class LoyaltyProgramSystem {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.wsUrl = options.wsUrl || 'ws://localhost:3005/loyalty';
        this.currentUser = null;
        this.loyaltyData = null;
        this.rewards = [];
        this.activity = [];
        this.referrals = [];
        this.milestones = [];
        this.currentTab = 'tiers';
        this.wsConnection = null;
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
            const response = await fetch(`${this.apiUrl}/loyalty-program`);
            const result = await response.json();
            
            if (result.success) {
                this.loyaltyData = result.data.loyaltyData;
                this.rewards = result.data.rewards;
                this.activity = result.data.activity;
                this.referrals = result.data.referrals;
                this.milestones = result.data.milestones;
                this.currentUser = result.data.user;
            } else {
                this.generateMockData();
            }
            
            this.renderLoyaltyData();
            this.updateUI();
        } catch (error) {
            console.error('Failed to load loyalty data:', error);
            this.generateMockData();
            this.renderLoyaltyData();
            this.updateUI();
        }
    }

    generateMockData() {
        this.currentUser = {
            id: 1,
            name: 'محمد أحمد',
            email: 'mohammed@example.com',
            phone: '0501234567',
            memberSince: '2023-01-15',
            membershipNumber: 'ROMA-2023-0142'
        };

        this.loyaltyData = {
            currentPoints: 2450,
            tier: 'gold',
            tierProgress: 82,
            pointsToNextTier: 550,
            pointsExpiry: '2024-12-31',
            totalEarned: 3200,
            totalSpent: 750,
            monthlyOrders: 48,
            discountRate: 15,
            streak: 5
        };

        this.rewards = [
            {
                id: 1,
                name: 'بيتزا مجانية',
                description: 'احصل على بيتزا مارغريتا مجانية',
                category: 'food',
                pointsCost: 150,
                validity: 30,
                icon: 'pizza-slice',
                color: 'orange',
                available: true,
                claimed: false
            },
            {
                id: 2,
                name: 'وجبة رئيسية مجانية',
                description: 'اختر أي طبق رئيسي من القائمة',
                category: 'food',
                pointsCost: 200,
                validity: 30,
                icon: 'hamburger',
                color: 'red',
                available: true,
                claimed: false
            },
            {
                id: 3,
                name: 'مشروبات مجانية',
                description: '5 مشروبات مجانية من اختيارك',
                category: 'food',
                pointsCost: 50,
                validity: 60,
                icon: 'coffee',
                color: 'green',
                available: true,
                claimed: false
            },
            {
                id: 4,
                name: 'خصم 25%',
                description: 'خصم 25% على الطلب التالي',
                category: 'discount',
                pointsCost: 100,
                validity: 7,
                icon: 'percentage',
                color: 'purple',
                available: true,
                claimed: false
            },
            {
                id: 5,
                name: 'توصيل مجاني',
                description: 'توصيل مجاني لـ 5 طلبات',
                category: 'discount',
                pointsCost: 75,
                validity: 90,
                icon: 'truck',
                color: 'blue',
                available: true,
                claimed: false
            },
            {
                id: 6,
                name: 'حفلة عيد ميلاد',
                description: 'احتفل بعيد ميلادك معنا',
                category: 'experience',
                pointsCost: 300,
                validity: 365,
                icon: 'birthday-cake',
                color: 'yellow',
                available: true,
                claimed: false
            },
            {
                id: 7,
                name: 'عشاء رومانسي',
                description: 'عشاء خاص لشخصين',
                category: 'experience',
                pointsCost: 500,
                validity: 180,
                icon: 'heart',
                color: 'pink',
                available: true,
                claimed: false
            },
            {
                id: 8,
                name: 'طباخ خاص',
                description: 'طبخ خاص مع الشيف',
                category: 'experience',
                pointsCost: 800,
                validity: 90,
                icon: 'utensils',
                color: 'indigo',
                available: true,
                claimed: false
            },
            {
                id: 9,
                name: 'حجز خاص',
                description: 'حجز القاعة الخاصة لـ 20 شخص',
                category: 'experience',
                pointsCost: 1000,
                validity: 120,
                icon: 'crown',
                color: 'gray',
                available: true,
                claimed: false,
                requiredTier: 'platinum'
            }
        ];

        this.activity = [
            {
                id: 1,
                type: 'earned',
                points: 45,
                description: 'طلب #1234 - باستا ألبفريدو',
                date: '2024-01-15T20:30:00',
                category: 'order',
                icon: 'plus'
            },
            {
                id: 2,
                type: 'earned',
                points: 100,
                description: 'مكافأة عيد الميلاد',
                date: '2024-01-10T12:00:00',
                category: 'bonus',
                icon: 'birthday-cake'
            },
            {
                id: 3,
                type: 'earned',
                points: 50,
                description: 'إحالة صديق',
                date: '2024-01-08T15:15:00',
                category: 'referral',
                icon: 'user-plus'
            },
            {
                id: 4,
                type: 'spent',
                points: -150,
                description: 'بيتزا مجانية',
                date: '2024-01-05T19:45:00',
                category: 'reward',
                icon: 'minus'
            },
            {
                id: 5,
                type: 'spent',
                points: -100,
                description: 'خصم 25% على الطلب',
                date: '2024-01-03T13:20:00',
                category: 'reward',
                icon: 'percentage'
            },
            {
                id: 6,
                type: 'expired',
                points: -25,
                description: 'نقاط من يناير 2023',
                date: '2024-01-01T00:00:00',
                category: 'expiry',
                icon: 'clock'
            }
        ];

        this.referrals = [
            {
                id: 1,
                name: 'أحمد محمد',
                email: 'ahmed@example.com',
                status: 'joined',
                invitedDate: '2024-01-05',
                joinedDate: '2024-01-07',
                pointsEarned: 50
            },
            {
                id: 2,
                name: 'فهد سعود',
                email: 'fahd@example.com',
                status: 'pending',
                invitedDate: '2024-01-02',
                joinedDate: null,
                pointsEarned: 0
            }
        ];

        this.milestones = [
            {
                id: 1,
                name: 'أول زيارة',
                description: 'أكملت أول طلب',
                points: 10,
                category: 'visit',
                progress: 100,
                target: 1,
                current: 1,
                completed: true,
                icon: 'check'
            },
            {
                id: 2,
                name: 'محبي الباستا',
                description: 'طلبت 10 أطباق باستا',
                points: 25,
                category: 'food',
                progress: 100,
                target: 10,
                current: 10,
                completed: true,
                icon: 'utensils'
            },
            {
                id: 3,
                name: 'زائر منتظم',
                description: 'زرت 5 مرات في شهر',
                points: 50,
                category: 'visit',
                progress: 100,
                target: 5,
                current: 5,
                completed: true,
                icon: 'calendar-check'
            },
            {
                id: 4,
                name: 'أسبوع حار',
                description: '7 طلبات متتالية',
                points: 30,
                category: 'streak',
                progress: 71,
                target: 7,
                current: 5,
                completed: false,
                icon: 'fire'
            },
            {
                id: 5,
                name: 'نجم المطعم',
                description: '100 نقطة ولاء',
                points: 100,
                category: 'points',
                progress: 75,
                target: 100,
                current: 75,
                completed: false,
                icon: 'star'
            },
            {
                id: 6,
                name: 'أسطورة الولاء',
                description: '1000 نقطة ولاء',
                points: 500,
                category: 'points',
                progress: 24,
                target: 1000,
                current: 245,
                completed: false,
                icon: 'crown'
            }
        ];
    }

    renderLoyaltyData() {
        // Update loyalty card
        this.updateLoyaltyCard();
        
        // Update stats
        this.updateStats();
        
        // Render rewards
        this.renderRewards();
        
        // Render activity
        this.renderActivity();
        
        // Render referrals
        this.renderReferrals();
        
        // Render milestones
        this.renderMilestones();
    }

    updateLoyaltyCard() {
        // Update user info
        const userName = document.querySelector('.loyalty-card h2');
        if (userName) userName.textContent = this.currentUser.name;
        
        // Update points
        const pointsDisplay = document.querySelector('.loyalty-card .text-4xl');
        if (pointsDisplay) pointsDisplay.textContent = this.loyaltyData.currentPoints.toLocaleString();
        
        // Update tier info
        const tierInfo = document.querySelector('.loyalty-card .text-purple-200');
        if (tierInfo) {
            const tierText = this.getTierText(this.loyaltyData.tier);
            tierInfo.textContent = `عضو ${tierText} منذ ${new Date(this.currentUser.memberSince).toLocaleDateString('ar-SA', { month: 'long', year: 'numeric' })}`;
        }
        
        // Update progress
        const progressBar = document.querySelector('.points-progress-fill');
        if (progressBar) progressBar.style.width = `${this.loyaltyData.tierProgress}%`;
        
        // Update membership number
        const membershipNumber = document.querySelector('.loyalty-card .font-bold');
        if (membershipNumber && membershipNumber.textContent.includes('ROMA')) {
            membershipNumber.textContent = this.currentUser.membershipNumber;
        }
        
        // Update expiry date
        const expiryDate = document.querySelector('.loyalty-card .text-purple-200:last-of-type');
        if (expiryDate) {
            expiryDate.textContent = new Date(this.loyaltyData.pointsExpiry).toLocaleDateString('ar-SA');
        }
    }

    updateStats() {
        const statsValues = document.querySelectorAll('.stats-value');
        if (statsValues.length >= 4) {
            statsValues[0].textContent = this.loyaltyData.currentPoints.toLocaleString();
            statsValues[1].textContent = this.getAvailableRewardsCount();
            statsValues[2].textContent = this.loyaltyData.monthlyOrders;
            statsValues[3].textContent = `${this.loyaltyData.discountRate}%`;
        }
    }

    getTierText(tier) {
        const tiers = {
            'bronze': 'برونزي',
            'silver': 'فضي',
            'gold': 'ذهبي',
            'platinum': 'بلاتيني',
            'diamond': 'ألماس'
        };
        return tiers[tier] || tier;
    }

    getAvailableRewardsCount() {
        return this.rewards.filter(r => r.available && !r.locked).length;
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
    }

    // Rewards Management
    renderRewards(filter = 'all') {
        const container = document.getElementById('rewardsList');
        if (!container) return;
        
        let filteredRewards = this.rewards;
        
        if (filter !== 'all') {
            filteredRewards = this.rewards.filter(reward => reward.category === filter);
        }
        
        container.innerHTML = filteredRewards.map(reward => this.createRewardCard(reward)).join('');
    }

    createRewardCard(reward) {
        const isLocked = reward.requiredTier && !this.canAccessReward(reward);
        const isClaimed = reward.claimed;
        
        const statusClass = isClaimed ? 'claimed' : isLocked ? 'locked' : '';
        const badgeClass = isClaimed ? 'badge-spent' : isLocked ? 'badge-expired' : 'badge-earned';
        const buttonText = isClaimed ? 'تم الاستبدال' : isLocked ? 'مقفل' : 'استبدال';
        const buttonDisabled = isClaimed || isLocked;
        
        return `
            <div class="reward-card ${statusClass}" onclick="loyaltySystem.showRewardDetails(${reward.id})">
                <div class="flex justify-between items-start mb-3">
                    <div class="bg-${reward.color}-100 text-${reward.color}-600 p-2 rounded-lg">
                        <i class="fas fa-${reward.icon} text-xl"></i>
                    </div>
                    <span class="badge ${badgeClass}">${reward.pointsCost} نقطة</span>
                </div>
                <h4 class="font-bold mb-2">${reward.name}</h4>
                <p class="text-sm text-gray-600 mb-3">${reward.description}</p>
                <div class="flex justify-between items-center">
                    <span class="text-xs text-gray-500">صالح لمدة ${reward.validity} يوم</span>
                    <button class="action-btn text-sm" ${buttonDisabled ? 'disabled' : ''} onclick="event.stopPropagation(); loyaltySystem.claimReward(${reward.id})">
                        ${buttonText}
                    </button>
                </div>
            </div>
        `;
    }

    canAccessReward(reward) {
        if (!reward.requiredTier) return true;
        
        const tierHierarchy = {
            'bronze': 1,
            'silver': 2,
            'gold': 3,
            'platinum': 4,
            'diamond': 5
        };
        
        return tierHierarchy[this.loyaltyData.tier] >= tierHierarchy[reward.requiredTier];
    }

    filterRewards(category) {
        this.renderRewards(category);
    }

    showRewardDetails(rewardId) {
        const reward = this.rewards.find(r => r.id === rewardId);
        if (!reward) return;
        
        const modal = document.getElementById('rewardDetailsModal');
        const content = document.getElementById('rewardDetailsContent');
        
        const isLocked = reward.requiredTier && !this.canAccessReward(reward);
        
        content.innerHTML = `
            <div class="text-center mb-4">
                <div class="bg-${reward.color}-100 text-${reward.color}-600 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-3">
                    <i class="fas fa-${reward.icon} text-3xl"></i>
                </div>
                <h4 class="text-xl font-bold mb-2">${reward.name}</h4>
                <p class="text-gray-600">${reward.description}</p>
            </div>
            
            <div class="bg-gray-50 rounded-lg p-4 mb-4">
                <div class="flex justify-between mb-2">
                    <span>النقاط المطلوبة:</span>
                    <span class="font-bold">${reward.pointsCost} نقطة</span>
                </div>
                <div class="flex justify-between mb-2">
                    <span>صلاحية الاستخدام:</span>
                    <span class="font-bold">${reward.validity} يوم</span>
                </div>
                <div class="flex justify-between">
                    <span>الفئة:</span>
                    <span class="font-bold">${this.getCategoryText(reward.category)}</span>
                </div>
            </div>
            
            ${isLocked ? `
                <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                    <div class="flex items-center text-yellow-800">
                        <i class="fas fa-lock ml-2"></i>
                        <span>يتطلب مستوى ${this.getTierText(reward.requiredTier)}</span>
                    </div>
                </div>
            ` : ''}
            
            <div class="flex gap-3">
                <button onclick="loyaltySystem.closeModal('rewardDetailsModal')" class="flex-1 secondary-btn">
                    إغلاق
                </button>
                <button onclick="loyaltySystem.claimReward(${reward.id})" class="flex-1 action-btn" ${isLocked ? 'disabled' : ''}>
                    استبدال المكافأة
                </button>
            </div>
        `;
        
        modal.classList.remove('hidden');
    }

    getCategoryText(category) {
        const categories = {
            'food': 'أطعمة ومشروبات',
            'discount': 'خصومات',
            'experience': 'تجارب خاصة'
        };
        return categories[category] || category;
    }

    async claimReward(rewardId) {
        const reward = this.rewards.find(r => r.id === rewardId);
        if (!reward) return;
        
        if (reward.claimed) {
            this.showNotification('لقد قمت باستبدال هذه المكافأة بالفعل', 'warning');
            return;
        }
        
        if (reward.requiredTier && !this.canAccessReward(reward)) {
            this.showNotification('هذه المكافأة تتطلب مستوى أعلى', 'warning');
            return;
        }
        
        if (this.loyaltyData.currentPoints < reward.pointsCost) {
            this.showNotification('رصيد النقاط غير كافي', 'error');
            return;
        }
        
        // Show confirmation modal
        this.showClaimConfirmation(reward);
    }

    showClaimConfirmation(reward) {
        const modal = document.getElementById('claimRewardModal');
        const content = document.getElementById('claimRewardContent');
        
        content.innerHTML = `
            <div class="text-center mb-4">
                <div class="bg-${reward.color}-100 text-${reward.color}-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                    <i class="fas fa-${reward.icon} text-2xl"></i>
                </div>
                <h4 class="text-lg font-bold mb-2">تأكيد استبدال المكافأة</h4>
                <p class="text-gray-600">هل أنت متأكد من استبدال "${reward.name}"؟</p>
            </div>
            
            <div class="bg-gray-50 rounded-lg p-4 mb-4">
                <div class="flex justify-between mb-2">
                    <span>النقاط التي سي خصمها:</span>
                    <span class="font-bold text-red-600">-${reward.pointsCost} نقطة</span>
                </div>
                <div class="flex justify-between">
                    <span>النقاط المتبقية:</span>
                    <span class="font-bold text-green-600">${(this.loyaltyData.currentPoints - reward.pointsCost).toLocaleString()} نقطة</span>
                </div>
            </div>
            
            <div class="flex gap-3">
                <button onclick="loyaltySystem.closeModal('claimRewardModal')" class="flex-1 secondary-btn">
                    إلغاء
                </button>
                <button onclick="loyaltySystem.confirmClaimReward(${reward.id})" class="flex-1 success-btn">
                    تأكيد الاستبدال
                </button>
            </div>
        `;
        
        modal.classList.remove('hidden');
    }

    async confirmClaimReward(rewardId) {
        try {
            const reward = this.rewards.find(r => r.id === rewardId);
            if (!reward) return;
            
            // API call to claim reward
            const response = await fetch(`${this.apiUrl}/loyalty-rewards/claim`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    rewardId: rewardId,
                    userId: this.currentUser.id
                })
            });
            
            const result = await response.json();
            
            if (result.success) {
                // Update local data
                this.loyaltyData.currentPoints -= reward.pointsCost;
                reward.claimed = true;
                
                // Add to activity
                this.activity.unshift({
                    id: Date.now(),
                    type: 'spent',
                    points: -reward.pointsCost,
                    description: reward.name,
                    date: new Date().toISOString(),
                    category: 'reward',
                    icon: 'gift'
                });
                
                // Update UI
                this.updateLoyaltyCard();
                this.updateStats();
                this.renderRewards();
                this.renderActivity();
                
                this.closeModal('claimRewardModal');
                this.showNotification('تم استبدال المكافأة بنجاح!', 'success');
                
                // Show reward details if applicable
                if (reward.category === 'food' || reward.category === 'discount') {
                    this.showRewardClaimedNotification(reward);
                }
            } else {
                this.showNotification('فشل استبدال المكافأة', 'error');
            }
        } catch (error) {
            console.error('Claim reward error:', error);
            this.showNotification('حدث خطأ أثناء استبدال المكافأة', 'error');
        }
    }

    showRewardClaimedNotification(reward) {
        // This would show a detailed notification about how to use the reward
        this.showNotification(`تمت إضافة "${reward.name}" إلى حسابك. يمكنك استخدامها في طلبك التالي!`, 'success');
    }

    // Activity Management
    renderActivity() {
        const container = document.getElementById('activityList');
        if (!container) return;
        
        container.innerHTML = this.activity.map(item => this.createActivityItem(item)).join('');
    }

    createActivityItem(item) {
        const typeClass = item.type;
        const badgeClass = `badge-${item.type}`;
        const iconClass = item.type === 'earned' ? 'text-green-600' : 
                         item.type === 'spent' ? 'text-red-600' : 'text-yellow-600';
        
        return `
            <div class="activity-item ${typeClass}">
                <div class="flex justify-between items-start">
                    <div class="flex items-start">
                        <div class="bg-${item.type === 'earned' ? 'green' : item.type === 'spent' ? 'red' : 'yellow'}-100 ${iconClass} p-2 rounded-lg ml-3">
                            <i class="fas fa-${item.icon}"></i>
                        </div>
                        <div>
                            <h4 class="font-bold">${item.type === 'earned' ? 'اكسبت' : item.type === 'spent' ? 'استبدلت' : 'انتهت صلاحية'} ${Math.abs(item.points)} نقطة</h4>
                            <p class="text-sm text-gray-600">${item.description}</p>
                            <p class="text-xs text-gray-500">${this.formatDate(item.date)}</p>
                        </div>
                    </div>
                    <span class="badge ${badgeClass}">${item.points > 0 ? '+' : ''}${item.points}</span>
                </div>
            </div>
        `;
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('ar-SA', { 
            day: 'numeric', 
            month: 'long', 
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    loadMoreActivity() {
        // Mock loading more activity
        this.showNotification('تحميل المزيد من النشاط...', 'info');
        
        setTimeout(() => {
            // Add more mock activity items
            const moreActivity = [
                {
                    id: Date.now() + 1,
                    type: 'earned',
                    points: 30,
                    description: 'طلب #1235 - بيتزا بيبروني',
                    date: '2024-01-01T19:00:00',
                    category: 'order',
                    icon: 'plus'
                },
                {
                    id: Date.now() + 2,
                    type: 'earned',
                    points: 20,
                    description: 'مكافأة التقييم',
                    date: '2023-12-28T14:30:00',
                    category: 'bonus',
                    icon: 'star'
                }
            ];
            
            this.activity.push(...moreActivity);
            this.renderActivity();
            this.showNotification('تم تحميل المزيد', 'success');
        }, 1000);
    }

    exportActivity() {
        // Create CSV export
        const csvContent = this.generateActivityCSV();
        this.downloadCSV(csvContent, 'loyalty-activity.csv');
        this.showNotification('تم تصدير سجل النشاط', 'success');
    }

    generateActivityCSV() {
        const headers = ['التاريخ', 'النوع', 'النقاط', 'الوصف'];
        const rows = this.activity.map(item => [
            this.formatDate(item.date),
            item.type === 'earned' ? 'مكتسب' : item.type === 'spent' ? 'منفق' : 'منتهي الصلاحية',
            item.points,
            item.description
        ]);
        
        return [headers, ...rows].map(row => row.join(',')).join('\n');
    }

    downloadCSV(content, filename) {
        const blob = new Blob(['\ufeff' + content], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        link.click();
    }

    // Referral Management
    renderReferrals() {
        // Update referral stats
        const totalInvited = this.referrals.length;
        const totalJoined = this.referrals.filter(r => r.status === 'joined').length;
        const totalPoints = this.referrals.reduce((sum, r) => sum + r.pointsEarned, 0);
        
        const statsElements = document.querySelectorAll('#referralsTab .text-2xl');
        if (statsElements.length >= 3) {
            statsElements[0].textContent = totalInvited;
            statsElements[1].textContent = totalJoined;
            statsElements[2].textContent = totalPoints;
        }
        
        // Render referral list would be done in the HTML template
    }

    copyReferralCode() {
        const code = 'ROMA2024FRIEND';
        navigator.clipboard.writeText(code).then(() => {
            this.showNotification('تم نسخ رمز الإحالة', 'success');
        }).catch(() => {
            this.showNotification('فشل نسخ الرمز', 'error');
        });
    }

    shareReferral() {
        const code = 'ROMA2024FRIEND';
        const text = `انضم إلى مطعم روما الإيطالي واحصل على خصم 20% على أول طلب باستخدام رمزي: ${code}`;
        
        if (navigator.share) {
            navigator.share({
                title: 'دعوة إلى مطعم روما الإيطالي',
                text: text,
                url: window.location.href
            });
        } else {
            // Fallback - copy to clipboard
            navigator.clipboard.writeText(text).then(() => {
                this.showNotification('تم نسخ رابط الدعوة', 'success');
            });
        }
    }

    // Milestones Management
    renderMilestones() {
        // Milestones are rendered in the HTML template
        // This method could update progress bars dynamically
    }

    // Utility Methods
    updateUI() {
        // Update any dynamic UI elements
        this.updateNotificationBadge();
    }

    updateNotificationBadge() {
        const badge = document.querySelector('.fa-bell').nextElementSibling;
        if (badge) {
            const unreadCount = this.getUnreadNotificationsCount();
            badge.textContent = unreadCount;
            badge.style.display = unreadCount > 0 ? 'flex' : 'none';
        }
    }

    getUnreadNotificationsCount() {
        // Mock unread notifications
        return 3;
    }

    showNotifications() {
        this.showNotification('عرض الإشعارات', 'info');
        // Implementation would show notifications modal
    }

    showSettings() {
        this.showNotification('عرض الإعدادات', 'info');
        // Implementation would show settings modal
    }

    showProfile() {
        this.showNotification('عرض الملف الشخصي', 'info');
        // Implementation would show profile modal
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

    setupEventListeners() {
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });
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
                console.log('Loyalty WebSocket connected');
            };
            
            this.wsConnection.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleWebSocketMessage(data);
            };
            
            this.wsConnection.onerror = (error) => {
                console.error('Loyalty WebSocket error:', error);
            };
            
            this.wsConnection.onclose = () => {
                console.log('Loyalty WebSocket disconnected');
                setTimeout(() => this.connectWebSocket(), 5000);
            };
        } catch (error) {
            console.error('Failed to connect loyalty WebSocket:', error);
        }
    }

    handleWebSocketMessage(data) {
        switch (data.type) {
            case 'points_updated':
                this.handlePointsUpdate(data.points);
                break;
            case 'tier_updated':
                this.handleTierUpdate(data.tier);
                break;
            case 'reward_earned':
                this.handleRewardEarned(data.reward);
                break;
            case 'milestone_completed':
                this.handleMilestoneCompleted(data.milestone);
                break;
        }
    }

    handlePointsUpdate(pointsData) {
        this.loyaltyData.currentPoints = pointsData.current;
        this.updateLoyaltyCard();
        this.updateStats();
        
        this.showNotification(`تم تحديث رصيد النقاط: ${pointsData.current} نقطة`, 'info');
    }

    handleTierUpdate(tierData) {
        this.loyaltyData.tier = tierData.newTier;
        this.loyaltyData.tierProgress = tierData.progress;
        
        this.updateLoyaltyCard();
        this.showNotification(`مبروك! ترقيت إلى المستوى ${this.getTierText(tierData.newTier)}`, 'success');
        
        // Show celebration animation
        this.showTierUpgradeCelebration(tierData.newTier);
    }

    handleRewardEarned(rewardData) {
        const reward = this.rewards.find(r => r.id === rewardData.rewardId);
        if (reward) {
            reward.available = true;
            this.renderRewards();
            this.showNotification(`مكافأة جديدة متاحة: ${reward.name}`, 'success');
        }
    }

    handleMilestoneCompleted(milestoneData) {
        const milestone = this.milestones.find(m => m.id === milestoneData.milestoneId);
        if (milestone) {
            milestone.completed = true;
            milestone.progress = 100;
            this.renderMilestones();
            this.showNotification(`إنجاز جديد: ${milestone.name}`, 'success');
        }
    }

    showTierUpgradeCelebration(newTier) {
        // Implementation would show a celebration animation
        const celebration = document.createElement('div');
        celebration.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50';
        celebration.innerHTML = `
            <div class="bg-white rounded-lg p-8 text-center animate-bounce">
                <i class="fas fa-crown text-6xl text-yellow-500 mb-4"></i>
                <h2 class="text-2xl font-bold mb-2">مبروك!</h2>
                <p class="text-lg">لقد ترقيت إلى المستوى ${this.getTierText(newTier)}</p>
            </div>
        `;
        
        document.body.appendChild(celebration);
        
        setTimeout(() => {
            if (document.body.contains(celebration)) {
                document.body.removeChild(celebration);
            }
        }, 3000);
    }

    initializeCharts() {
        // Initialize any charts for analytics
        // This would use Chart.js for visualizations
    }
}

// Initialize loyalty system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.loyaltySystem = new LoyaltyProgramSystem();
});

// Make loyaltySystem globally accessible
window.loyaltySystem = loyaltySystem;
