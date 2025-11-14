// JavaScript for Opinions Page
class OpinionsPage {
    constructor() {
        this.languageManager = new LanguageManager();
        this.reviews = [];
        this.currentFilter = 'all';
        this.selectedRating = 0;
        this.init();
    }

    init() {
        // Initialize language system
        this.languageManager.init();
        
        // Load sample reviews
        this.loadSampleReviews();
        
        // Initialize star rating component
        this.initializeStarRating();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Apply language
        this.languageManager.applyLanguage();
        
        // Render reviews
        this.renderReviews();
    }

    initializeStarRating() {
        const ratingContainer = document.getElementById('ratingStars');
        if (ratingContainer) {
            this.starRating = new StarRating(ratingContainer, {
                rating: 0,
                maxStars: 5,
                size: 'text-3xl',
                color: 'text-yellow-400',
                onRatingChange: (rating) => {
                    this.selectedRating = rating;
                    document.getElementById('reviewRating').value = rating;
                }
            });
        }
    }

    loadSampleReviews() {
        // Sample reviews data
        this.reviews = [
            {
                id: 1,
                name: "أحمد محمد",
                rating: 5,
                date: "2024-01-15",
                comment: "تجربة رائعة! الطعام لذيذ جداً والخدمة ممتازة. أنصح الجميع بزيارة المطعم.",
                avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80"
            },
            {
                id: 2,
                name: "فاطمة العلي",
                rating: 5,
                date: "2024-01-10",
                comment: "أفضل مطعم إيطالي في الرياض! البيتزا رائعة والباستا لذيذة. سأعود مرة أخرى بالتأكيد.",
                avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80"
            },
            {
                id: 3,
                name: "عبدالله سالم",
                rating: 4,
                date: "2024-01-05",
                comment: "الطعام جيد جداً والأسعار معقولة. الخدمة كانت سريعة وممتازة.",
                avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80"
            },
            {
                id: 4,
                name: "نورة أحمد",
                rating: 5,
                date: "2023-12-28",
                comment: "ديكور جميل وأجواء مريحة. الطعام طازج وشهي. التيراميسو كان ممتاز!",
                avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80"
            },
            {
                id: 5,
                name: "خالد العتيبي",
                rating: 4,
                date: "2023-12-20",
                comment: "مطعم رائع بكل معنى الكلمة. أنصح بتجرية البيتزا الخاصة بالمطعم.",
                avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80"
            },
            {
                id: 6,
                name: "مريم سعيد",
                rating: 5,
                date: "2023-12-15",
                comment: "خدمة عملاء ممتازة والطعام لذيذ. المكان نظيف ومرتب. سأزورهم مرة أخرى قريباً.",
                avatar: "https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80"
            }
        ];
    }

    setupEventListeners() {
        // Admin login modal
        const adminBtn = document.getElementById('adminBtn');
        const adminModal = document.getElementById('adminModal');
        const closeAdminModal = document.getElementById('closeAdminModal');
        const adminLoginForm = document.getElementById('adminLoginForm');

        if (adminBtn) {
            adminBtn.addEventListener('click', () => {
                adminModal.classList.remove('hidden');
            });
        }

        if (closeAdminModal) {
            closeAdminModal.addEventListener('click', () => {
                adminModal.classList.add('hidden');
            });
        }

        if (adminLoginForm) {
            adminLoginForm.addEventListener('submit', this.handleAdminLogin.bind(this));
        }

        // Close modal when clicking outside
        if (adminModal) {
            adminModal.addEventListener('click', (e) => {
                if (e.target === adminModal) {
                    adminModal.classList.add('hidden');
                }
            });
        }

        // Filter tabs
        const filterTabs = document.querySelectorAll('.filter-tab');
        filterTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                // Remove active class from all tabs
                filterTabs.forEach(t => t.classList.remove('active'));
                // Add active class to clicked tab
                tab.classList.add('active');
                
                // Filter reviews
                const filter = tab.getAttribute('data-filter');
                this.currentFilter = filter;
                this.renderReviews();
            });
        });

        // Rating stars
        const ratingStars = document.querySelectorAll('#ratingStars i');
        ratingStars.forEach(star => {
            star.addEventListener('click', () => {
                const rating = parseInt(star.getAttribute('data-rating'));
                this.selectedRating = rating;
                this.updateRatingStars(rating);
            });

            star.addEventListener('mouseenter', () => {
                const rating = parseInt(star.getAttribute('data-rating'));
                this.updateRatingStars(rating);
            });
        });

        document.getElementById('ratingStars').addEventListener('mouseleave', () => {
            this.updateRatingStars(this.selectedRating);
        });

        // Review form
        const reviewForm = document.getElementById('reviewForm');
        if (reviewForm) {
            reviewForm.addEventListener('submit', this.handleReviewSubmit.bind(this));
        }

        // Load more button
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', () => {
                this.loadMoreReviews();
            });
        }
    }

    updateRatingStars(rating) {
        const stars = document.querySelectorAll('#ratingStars i');
        stars.forEach((star, index) => {
            if (index < rating) {
                star.classList.remove('text-gray-300');
                star.classList.add('text-yellow-400');
            } else {
                star.classList.remove('text-yellow-400');
                star.classList.add('text-gray-300');
            }
        });
    }

    renderReviews() {
        const container = document.getElementById('reviewsContainer');
        let filteredReviews = this.reviews;

        if (this.currentFilter !== 'all') {
            filteredReviews = this.reviews.filter(review => review.rating === parseInt(this.currentFilter));
        }

        container.innerHTML = filteredReviews.map(review => `
            <div class="review-card bg-white rounded-lg shadow-lg p-6">
                <div class="flex items-center mb-4">
                    <img src="${review.avatar}" alt="${review.name}" class="w-12 h-12 rounded-full ml-3">
                    <div>
                        <h4 class="font-bold text-gray-800">${review.name}</h4>
                        <div class="flex items-center">
                            ${StarRating.createDisplay(review.rating, 5, 'text-sm', 'text-yellow-400')}
                            <span class="text-gray-500 text-sm mr-2">${this.formatDate(review.date)}</span>
                        </div>
                    </div>
                </div>
                <p class="text-gray-600">${review.comment}</p>
            </div>
        `).join('');
    }

    generateStars(rating) {
        let stars = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= rating) {
                stars += '<i class="fas fa-star"></i>';
            } else {
                stars += '<i class="far fa-star"></i>';
            }
        }
        return stars;
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('ar-SA');
    }

    handleReviewSubmit(e) {
        e.preventDefault();
        
        const name = document.getElementById('reviewerName').value;
        const email = document.getElementById('reviewerEmail').value;
        const comment = document.getElementById('reviewComment').value;

        if (this.selectedRating === 0) {
            this.showToast(this.languageManager.t('opinions.addReview.ratingError'), 'error');
            return;
        }

        // Create new review
        const newReview = {
            id: this.reviews.length + 1,
            name: name,
            rating: this.selectedRating,
            date: new Date().toISOString().split('T')[0],
            comment: comment,
            avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=dc2626&color=fff`
        };

        // Add to reviews array
        this.reviews.unshift(newReview);

        // Reset form
        document.getElementById('reviewForm').reset();
        this.selectedRating = 0;
        this.updateRatingStars(0);

        // Re-render reviews
        this.renderReviews();

        // Show success message
        this.showToast(this.languageManager.t('opinions.addReview.success'), 'success');
    }

    loadMoreReviews() {
        // In a real application, this would load more reviews from a server
        this.showToast(this.languageManager.t('opinions.noMoreReviews'), 'info');
    }

    handleAdminLogin(e) {
        e.preventDefault();
        
        const username = document.getElementById('adminUsername').value;
        const password = document.getElementById('adminPassword').value;
        
        if (username === 'admin' && password === 'admin123') {
            sessionStorage.setItem('adminLoggedIn', 'true');
            window.location.href = 'admin.html';
        } else {
            this.showToast(this.languageManager.t('admin.loginError'), 'error');
        }
    }

    showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `fixed top-4 right-4 px-6 py-3 rounded-lg shadow-lg z-50 transform transition-all duration-300 ${
            type === 'success' ? 'bg-green-500 text-white' : 
            type === 'error' ? 'bg-red-500 text-white' : 
            'bg-blue-500 text-white'
        }`;
        toast.textContent = message;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.classList.add('translate-x-0');
        }, 100);
        
        setTimeout(() => {
            toast.classList.add('translate-x-full');
            setTimeout(() => {
                document.body.removeChild(toast);
            }, 300);
        }, 3000);
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    new OpinionsPage();
});
