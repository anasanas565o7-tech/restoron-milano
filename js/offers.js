// Offers and Promotions Management
class OffersManager {
    constructor() {
        this.offers = [];
        this.userLoyaltyPoints = 0;
        this.userTier = 'bronze';
        this.init();
    }

    init() {
        this.loadOffers();
        this.loadUserData();
        this.setupEventListeners();
        this.initLanguage();
        this.startCountdownTimers();
    }

    initLanguage() {
        if (window.languageManager) {
            window.languageManager.init();
        }
    }

    loadOffers() {
        // Load offers from API or use sample data
        this.offers = [
            {
                id: 1,
                title: 'يوم البيتزا المزدوج',
                description: 'اطلب بيتزا واحصل على الثانية مجاناً كل يوم ثلاثاء',
                discount: 30,
                originalPrice: 80,
                salePrice: 40,
                image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
                category: 'pizza',
                couponCode: 'PIZZA2024',
                validUntil: '2024-12-31',
                type: 'buy-one-get-one',
                days: ['tuesday']
            },
            {
                id: 2,
                title: 'باقة العائلة السعيدة',
                description: 'وجبة كاملة لـ 4 أشخاص بسعر مميز',
                discount: 33,
                originalPrice: 300,
                salePrice: 199,
                image: 'https://images.unsplash.com/photo-1473093226795-af9932fe5856?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
                category: 'family',
                couponCode: 'FAMILY2024',
                validUntil: '2024-12-25',
                type: 'package',
                minPeople: 4,
                includes: ['pasta', 'pizza', 'drinks', 'salad', 'dessert']
            },
            {
                id: 3,
                title: 'سفرة رمضان كريمة',
                description: 'وجبات سحور متنوعة للعائلة والضيوف',
                discount: 40,
                originalPrice: 150,
                salePrice: 89,
                image: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
                category: 'ramadan',
                couponCode: 'SAHOOR2024',
                validUntil: '2024-04-09',
                type: 'seasonal',
                timeOfDay: 'suhoor'
            }
        ];
    }

    loadUserData() {
        // Load user data from localStorage
        const userData = localStorage.getItem('userLoyaltyData');
        if (userData) {
            const data = JSON.parse(userData);
            this.userLoyaltyPoints = data.points || 0;
            this.userTier = data.tier || 'bronze';
        }
    }

    setupEventListeners() {
        // Newsletter subscription
        const newsletterForm = document.querySelector('form');
        if (newsletterForm) {
            newsletterForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.subscribeToNewsletter(e.target.querySelector('input[type="email"]').value);
            });
        }

        // Offer buttons
        document.querySelectorAll('button').forEach(button => {
            if (button.textContent.includes('استخدم العرض') || 
                button.textContent.includes('اطلب الباقة') || 
                button.textContent.includes('احجز السحور')) {
                button.addEventListener('click', () => {
                    this.useOffer(button);
                });
            }
        });
    }

    subscribeToNewsletter(email) {
        if (!email) {
            this.showToast('يرجى إدخال البريد الإلكتروني', 'error');
            return;
        }

        // Simulate API call
        setTimeout(() => {
            this.showToast('تم الاشتراك بنجاح! ستصلك أحدث العروض قريباً', 'success');
            document.querySelector('input[type="email"]').value = '';
            
            // Add loyalty points for newsletter subscription
            this.addLoyaltyPoints(10);
        }, 1000);
    }

    useOffer(button) {
        const offerCard = button.closest('.offer-card');
        const couponCode = offerCard.querySelector('.coupon-code')?.textContent;
        
        if (couponCode) {
            // Copy coupon code to clipboard
            navigator.clipboard.writeText(couponCode).then(() => {
                this.showToast(`تم نسخ الكود: ${couponCode}`, 'success');
                
                // Add loyalty points for using offer
                this.addLoyaltyPoints(5);
                
                // Redirect to menu page after a delay
                setTimeout(() => {
                    window.location.href = 'menu.html';
                }, 2000);
            }).catch(() => {
                this.showToast('فشل نسخ الكود، يرجى النسخ يدوياً', 'error');
            });
        } else {
            // Redirect to menu for package offers
            window.location.href = 'menu.html';
        }
    }

    addLoyaltyPoints(points) {
        this.userLoyaltyPoints += points;
        this.updateUserTier();
        this.saveUserData();
        this.updateLoyaltyDisplay();
    }

    updateUserTier() {
        if (this.userLoyaltyPoints >= 100) {
            this.userTier = 'gold';
        } else if (this.userLoyaltyPoints >= 50) {
            this.userTier = 'silver';
        } else {
            this.userTier = 'bronze';
        }
    }

    saveUserData() {
        const userData = {
            points: this.userLoyaltyPoints,
            tier: this.userTier
        };
        localStorage.setItem('userLoyaltyData', JSON.stringify(userData));
    }

    updateLoyaltyDisplay() {
        // Update loyalty tier display if it exists
        const tierDisplay = document.querySelector('[data-user-tier]');
        if (tierDisplay) {
            tierDisplay.textContent = this.userTier;
            tierDisplay.className = `tier-${this.userTier}`;
        }
    }

    startCountdownTimers() {
        // Start countdown for offers with expiration
        this.offers.forEach(offer => {
            if (offer.validUntil) {
                this.startCountdown(offer.id, offer.validUntil);
            }
        });
    }

    startCountdown(offerId, validUntil) {
        const updateCountdown = () => {
            const now = new Date().getTime();
            const endDate = new Date(validUntil).getTime();
            const distance = endDate - now;

            if (distance < 0) {
                // Offer expired
                const offerCard = document.querySelector(`[data-offer-id="${offerId}"]`);
                if (offerCard) {
                    offerCard.style.opacity = '0.5';
                    const badge = offerCard.querySelector('.countdown-badge');
                    if (badge) {
                        badge.textContent = 'منتهي';
                        badge.className = 'bg-gray-500 text-white px-3 py-1 rounded-full text-sm font-bold';
                    }
                }
                return;
            }

            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));

            const countdownElement = document.querySelector(`[data-countdown="${offerId}"]`);
            if (countdownElement) {
                countdownElement.textContent = `${days}ي ${hours}س ${minutes}د`;
            }
        };

        updateCountdown();
        setInterval(updateCountdown, 60000); // Update every minute
    }

    getDiscountForUser(originalPrice) {
        let discount = 0;
        
        switch (this.userTier) {
            case 'bronze':
                discount = 0.05;
                break;
            case 'silver':
                discount = 0.10;
                break;
            case 'gold':
                discount = 0.15;
                break;
        }
        
        return originalPrice * discount;
    }

    applyLoyaltyDiscount(price) {
        const discount = this.getDiscountForUser(price);
        return price - discount;
    }

    showToast(message, type = 'info') {
        // Create toast notification
        const toast = document.createElement('div');
        toast.className = `fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg text-white ${
            type === 'success' ? 'bg-green-500' :
            type === 'error' ? 'bg-red-500' :
            'bg-blue-500'
        }`;
        toast.innerHTML = `
            <div class="flex items-center">
                <i class="fas ${
                    type === 'success' ? 'fa-check-circle' :
                    type === 'error' ? 'fa-exclamation-circle' :
                    'fa-info-circle'
                } ml-2"></i>
                <span>${message}</span>
            </div>
        `;
        
        document.body.appendChild(toast);
        
        // Animate in
        setTimeout(() => {
            toast.style.transform = 'translateX(0)';
        }, 100);
        
        // Remove after 3 seconds
        setTimeout(() => {
            toast.style.transform = 'translateX(100%)';
            setTimeout(() => {
                document.body.removeChild(toast);
            }, 300);
        }, 3000);
    }

    // Public method to get available offers
    getAvailableOffers() {
        const now = new Date();
        return this.offers.filter(offer => {
            const endDate = new Date(offer.validUntil);
            return endDate > now;
        });
    }

    // Public method to get offers by category
    getOffersByCategory(category) {
        return this.offers.filter(offer => offer.category === category);
    }

    // Public method to validate coupon code
    validateCoupon(code) {
        const offer = this.offers.find(o => o.couponCode === code);
        if (!offer) {
            return { valid: false, message: 'كود الخصم غير صحيح' };
        }
        
        const endDate = new Date(offer.validUntil);
        if (endDate < new Date()) {
            return { valid: false, message: 'كود الخصم منتهي الصلاحية' };
        }
        
        return { valid: true, offer: offer };
    }
}

// Initialize offers manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.offersManager = new OffersManager();
});

// Make offersManager globally accessible
window.offersManager = offersManager;
