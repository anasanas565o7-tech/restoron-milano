// Social Media Integration and Sharing
class SocialSharing {
    constructor(options = {}) {
        this.appUrl = options.appUrl || window.location.origin;
        this.appName = options.appName || 'مطعم روما الإيطالي';
        this.socialLinks = {
            facebook: 'https://www.facebook.com/sharer/sharer.php',
            twitter: 'https://twitter.com/intent/tweet',
            whatsapp: 'https://wa.me/',
            instagram: 'https://www.instagram.com/',
            telegram: 'https://t.me/share/url'
        };
        this.init();
    }

    init() {
        this.setupShareButtons();
        this.setupSocialLogin();
        this.setupInstagramFeed();
        this.initSocialWidgets();
    }

    setupShareButtons() {
        // Add share buttons to menu items
        document.addEventListener('DOMContentLoaded', () => {
            this.addShareButtonsToMenu();
            this.addShareButtonsToOffers();
            this.addShareButtonsToReviews();
        });
    }

    addShareButtonsToMenu() {
        const menuItems = document.querySelectorAll('.menu-card');
        menuItems.forEach(item => {
            const shareButton = document.createElement('button');
            shareButton.className = 'share-button bg-blue-500 text-white p-2 rounded-full hover:bg-blue-600 transition ml-2';
            shareButton.innerHTML = '<i class="fas fa-share-alt"></i>';
            shareButton.title = 'شارك هذا الصنف';
            
            shareButton.addEventListener('click', () => {
                const itemName = item.querySelector('h3')?.textContent || 'طبق لذيذ';
                const itemDescription = item.querySelector('p')?.textContent || '';
                this.shareMenuItem(itemName, itemDescription);
            });
            
            const cardActions = item.querySelector('.card-actions') || item.querySelector('.flex.justify-between');
            if (cardActions) {
                cardActions.appendChild(shareButton);
            }
        });
    }

    addShareButtonsToOffers() {
        const offerCards = document.querySelectorAll('.offer-card');
        offerCards.forEach(card => {
            const shareButton = document.createElement('button');
            shareButton.className = 'share-offer bg-green-500 text-white p-2 rounded-full hover:bg-green-600 transition ml-2';
            shareButton.innerHTML = '<i class="fas fa-share"></i>';
            shareButton.title = 'شارك هذا العرض';
            
            shareButton.addEventListener('click', () => {
                const offerTitle = card.querySelector('h4')?.textContent || 'عرض مميز';
                const offerDescription = card.querySelector('p')?.textContent || '';
                this.shareOffer(offerTitle, offerDescription);
            });
            
            const cardFooter = card.querySelector('.p-6');
            if (cardFooter) {
                cardFooter.appendChild(shareButton);
            }
        });
    }

    addShareButtonsToReviews() {
        const reviewCards = document.querySelectorAll('.review-card');
        reviewCards.forEach(card => {
            const shareButton = document.createElement('button');
            shareButton.className = 'share-review bg-purple-500 text-white p-2 rounded-full hover:bg-purple-600 transition ml-2';
            shareButton.innerHTML = '<i class="fas fa-share"></i>';
            shareButton.title = 'شارك هذه المراجعة';
            
            shareButton.addEventListener('click', () => {
                const reviewText = card.querySelector('p')?.textContent || '';
                const reviewerName = card.querySelector('h4')?.textContent || 'عميل سعيد';
                this.shareReview(reviewerName, reviewText);
            });
            
            const cardHeader = card.querySelector('.flex.items-center.mb-4');
            if (cardHeader) {
                cardHeader.appendChild(shareButton);
            }
        });
    }

    shareMenuItem(itemName, description) {
        const text = `جربت ${itemName} من مطعم روما الإيطالي! ${description}`;
        const url = `${this.appUrl}/menu.html`;
        
        this.showShareModal(text, url, 'menu');
    }

    shareOffer(offerTitle, description) {
        const text = `عرض مميز من مطعم روما الإيطالي: ${offerTitle}! ${description}`;
        const url = `${this.appUrl}/offers.html`;
        
        this.showShareModal(text, url, 'offer');
    }

    shareReview(reviewerName, reviewText) {
        const text = `"${reviewText}" - ${reviewerName} عن مطعم روما الإيطالي`;
        const url = `${this.appUrl}/opinions.html`;
        
        this.showShareModal(text, url, 'review');
    }

    showShareModal(text, url, type) {
        // Create modal if it doesn't exist
        let modal = document.getElementById('shareModal');
        if (!modal) {
            modal = this.createShareModal();
            document.body.appendChild(modal);
        }

        // Update modal content
        const modalText = modal.querySelector('#shareText');
        const modalUrl = modal.querySelector('#shareUrl');
        
        if (modalText) modalText.value = text;
        if (modalUrl) modalUrl.value = url;

        // Setup share buttons
        this.setupModalShareButtons(text, url, type);

        // Show modal
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }

    createShareModal() {
        const modal = document.createElement('div');
        modal.id = 'shareModal';
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4';
        modal.innerHTML = `
            <div class="bg-white rounded-lg max-w-md w-full p-6 relative">
                <button class="absolute top-4 left-4 text-gray-500 hover:text-gray-700" onclick="socialSharing.closeShareModal()">
                    <i class="fas fa-times text-xl"></i>
                </button>
                
                <h3 class="text-xl font-bold mb-4 text-center">مشاركة على وسائل التواصل</h3>
                
                <div class="mb-4">
                    <label class="block text-gray-700 text-sm font-bold mb-2">النص</label>
                    <textarea id="shareText" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500" rows="3" readonly></textarea>
                </div>
                
                <div class="mb-4">
                    <label class="block text-gray-700 text-sm font-bold mb-2">الرابط</label>
                    <div class="flex gap-2">
                        <input type="text" id="shareUrl" class="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500" readonly>
                        <button onclick="socialSharing.copyToClipboard()" class="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition">
                            <i class="fas fa-copy"></i>
                        </button>
                    </div>
                </div>
                
                <div class="grid grid-cols-3 gap-3 mb-4">
                    <button onclick="socialSharing.shareOnFacebook()" class="bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 transition">
                        <i class="fab fa-facebook-f"></i>
                    </button>
                    <button onclick="socialSharing.shareOnTwitter()" class="bg-blue-400 text-white p-3 rounded-lg hover:bg-blue-500 transition">
                        <i class="fab fa-twitter"></i>
                    </button>
                    <button onclick="socialSharing.shareOnWhatsApp()" class="bg-green-600 text-white p-3 rounded-lg hover:bg-green-700 transition">
                        <i class="fab fa-whatsapp"></i>
                    </button>
                    <button onclick="socialSharing.shareOnTelegram()" class="bg-blue-500 text-white p-3 rounded-lg hover:bg-blue-600 transition">
                        <i class="fab fa-telegram"></i>
                    </button>
                    <button onclick="socialSharing.shareOnInstagram()" class="bg-pink-600 text-white p-3 rounded-lg hover:bg-pink-700 transition">
                        <i class="fab fa-instagram"></i>
                    </button>
                    <button onclick="socialSharing.shareNative()" class="bg-gray-600 text-white p-3 rounded-lg hover:bg-gray-700 transition">
                        <i class="fas fa-share-alt"></i>
                    </button>
                </div>
                
                <div class="text-center">
                    <button onclick="socialSharing.closeShareModal()" class="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-400 transition">
                        إغلاق
                    </button>
                </div>
            </div>
        `;
        
        return modal;
    }

    setupModalShareButtons(text, url, type) {
        this.currentShareData = { text, url, type };
    }

    shareOnFacebook() {
        const { text, url } = this.currentShareData;
        const shareUrl = `${this.socialLinks.facebook}?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(text)}`;
        this.openShareWindow(shareUrl);
    }

    shareOnTwitter() {
        const { text, url } = this.currentShareData;
        const shareUrl = `${this.socialLinks.twitter}?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
        this.openShareWindow(shareUrl);
    }

    shareOnWhatsApp() {
        const { text, url } = this.currentShareData;
        const shareText = `${text}\n${url}`;
        const shareUrl = `${this.socialLinks.telegram}?text=${encodeURIComponent(shareText)}`;
        window.open(shareUrl, '_blank');
    }

    shareOnTelegram() {
        const { text, url } = this.currentShareData;
        const shareText = `${text}\n${url}`;
        const shareUrl = `${this.socialLinks.telegram}?text=${encodeURIComponent(shareText)}`;
        window.open(shareUrl, '_blank');
    }

    shareOnInstagram() {
        // Instagram doesn't support direct sharing via URL
        // We'll copy the text and open Instagram
        const { text, url } = this.currentShareData;
        const shareText = `${text}\n${url}`;
        
        this.copyToClipboard();
        this.showToast('تم نسخ النص! يمكنك لصقه في انستغرام', 'info');
        
        setTimeout(() => {
            window.open(this.socialLinks.instagram, '_blank');
        }, 1000);
    }

    shareNative() {
        const { text, url } = this.currentShareData;
        
        if (navigator.share) {
            navigator.share({
                title: this.appName,
                text: text,
                url: url
            }).catch(err => console.log('Error sharing:', err));
        } else {
            this.copyToClipboard();
            this.showToast('تم نسخ الرابط والمحتوى', 'success');
        }
    }

    copyToClipboard() {
        const shareText = document.getElementById('shareText');
        const shareUrl = document.getElementById('shareUrl');
        
        const textToCopy = `${shareText.value}\n${shareUrl.value}`;
        
        navigator.clipboard.writeText(textToCopy).then(() => {
            this.showToast('تم النسخ إلى الحافظة', 'success');
        }).catch(err => {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = textToCopy;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            this.showToast('تم النسخ إلى الحافظة', 'success');
        });
    }

    openShareWindow(url) {
        const width = 600;
        const height = 400;
        const left = (window.innerWidth - width) / 2;
        const top = (window.innerHeight - height) / 2;
        
        window.open(url, 'share', `width=${width},height=${height},left=${left},top=${top},resizable=yes`);
    }

    closeShareModal() {
        const modal = document.getElementById('shareModal');
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    }

    setupSocialLogin() {
        // Add social login buttons to auth modal
        const authModal = document.querySelector('#authModal');
        if (authModal) {
            this.addSocialLoginButtons(authModal);
        }
    }

    addSocialLoginButtons(modal) {
        const loginForm = modal.querySelector('form');
        if (loginForm) {
            const socialButtons = document.createElement('div');
            socialButtons.className = 'mt-6 pt-6 border-t border-gray-200';
            socialButtons.innerHTML = `
                <p class="text-center text-gray-600 mb-4">أو سجل الدخول باستخدام</p>
                <div class="flex justify-center space-x-reverse space-x-3">
                    <button onclick="socialSharing.loginWithGoogle()" class="bg-red-500 text-white p-3 rounded-lg hover:bg-red-600 transition">
                        <i class="fab fa-google"></i>
                    </button>
                    <button onclick="socialSharing.loginWithFacebook()" class="bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 transition">
                        <i class="fab fa-facebook-f"></i>
                    </button>
                    <button onclick="socialSharing.loginWithTwitter()" class="bg-blue-400 text-white p-3 rounded-lg hover:bg-blue-500 transition">
                        <i class="fab fa-twitter"></i>
                    </button>
                </div>
            `;
            
            loginForm.appendChild(socialButtons);
        }
    }

    loginWithGoogle() {
        // Simulate Google login
        this.showToast('جاري تسجيل الدخول بحساب جوجل...', 'info');
        setTimeout(() => {
            this.simulateSocialLogin('Google');
        }, 1500);
    }

    loginWithFacebook() {
        // Simulate Facebook login
        this.showToast('جاري تسجيل الدخول بحساب فيسبوك...', 'info');
        setTimeout(() => {
            this.simulateSocialLogin('Facebook');
        }, 1500);
    }

    loginWithTwitter() {
        // Simulate Twitter login
        this.showToast('جاري تسجيل الدخول بحساب تويتر...', 'info');
        setTimeout(() => {
            this.simulateSocialLogin('Twitter');
        }, 1500);
    }

    simulateSocialLogin(provider) {
        // Simulate successful social login
        const userData = {
            name: `مستخدم ${provider}`,
            email: `user@${provider.toLowerCase()}.com`,
            provider: provider,
            avatar: `https://ui-avatars.com/api/?name=${provider}&background=random`
        };
        
        localStorage.setItem('currentUser', JSON.stringify(userData));
        this.showToast(`تم تسجيل الدخول بنجاح عبر ${provider}`, 'success');
        
        // Close auth modal
        const authModal = document.querySelector('#authModal');
        if (authModal) {
            authModal.style.display = 'none';
        }
        
        // Update UI
        this.updateUserUI(userData);
        
        // Reload page to update user state
        setTimeout(() => {
            window.location.reload();
        }, 1000);
    }

    updateUserUI(userData) {
        // Update user info in navigation
        const userInfo = document.querySelector('[data-user-info]');
        if (userInfo) {
            userInfo.innerHTML = `
                <div class="flex items-center space-x-reverse space-x-2">
                    <img src="${userData.avatar}" alt="${userData.name}" class="w-8 h-8 rounded-full">
                    <span class="text-white">${userData.name}</span>
                    <button onclick="socialSharing.logout()" class="text-white hover:text-red-200">
                        <i class="fas fa-sign-out-alt"></i>
                    </button>
                </div>
            `;
        }
    }

    logout() {
        localStorage.removeItem('currentUser');
        this.showToast('تم تسجيل الخروج', 'info');
        setTimeout(() => {
            window.location.reload();
        }, 1000);
    }

    setupInstagramFeed() {
        // Add Instagram feed to gallery or home page
        const instagramSection = document.querySelector('[data-instagram-feed]');
        if (instagramSection) {
            this.loadInstagramFeed(instagramSection);
        }
    }

    loadInstagramFeed(container) {
        // Simulate Instagram feed
        const instagramPosts = [
            { id: 1, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38', likes: 234 },
            { id: 2, image: 'https://images.unsplash.com/photo-1473093226795-af9932fe5856', likes: 189 },
            { id: 3, image: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141', likes: 156 },
            { id: 4, image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4', likes: 201 }
        ];

        const feedHTML = `
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                ${instagramPosts.map(post => `
                    <div class="relative group cursor-pointer">
                        <img src="${post.image}" alt="Instagram post" class="w-full h-48 object-cover rounded-lg">
                        <div class="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition rounded-lg">
                            <div class="text-white text-center">
                                <i class="fab fa-instagram text-2xl mb-2"></i>
                                <p class="text-sm">${post.likes} إعجاب</p>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;

        container.innerHTML = feedHTML;
    }

    initSocialWidgets() {
        // Initialize social media widgets
        this.initFacebookSDK();
        this.initTwitterWidgets();
    }

    initFacebookSDK() {
        // Initialize Facebook SDK (if needed)
        // This would require actual Facebook App ID
    }

    initTwitterWidgets() {
        // Initialize Twitter widgets (if needed)
        // This would require actual Twitter widgets script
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
                if (document.body.contains(toast)) {
                    document.body.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }
}

// Initialize social sharing when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.socialSharing = new SocialSharing();
});

// Make socialSharing globally accessible
window.socialSharing = socialSharing;
