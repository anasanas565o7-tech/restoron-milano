// Star Rating Component
class StarRating {
    constructor(container, options = {}) {
        this.container = container;
        this.rating = options.rating || 0;
        this.maxStars = options.maxStars || 5;
        this.readOnly = options.readOnly || false;
        this.onRatingChange = options.onRatingChange || (() => {});
        this.size = options.size || 'text-2xl';
        this.color = options.color || 'text-yellow-400';
        this.init();
    }

    init() {
        this.render();
        this.attachEvents();
    }

    render() {
        const stars = Array.from({ length: this.maxStars }, (_, i) => {
            const starValue = i + 1;
            const isFilled = starValue <= this.rating;
            const starClass = isFilled ? 'fas' : 'far';
            
            return `
                <button type="button" 
                        class="star-btn ${this.size} ${this.color} hover:scale-110 transition-transform ${this.readOnly ? 'cursor-default' : 'cursor-pointer hover:text-yellow-500'}"
                        data-rating="${starValue}"
                        ${this.readOnly ? 'disabled' : ''}>
                    <i class="${starClass} fa-star"></i>
                </button>
            `;
        }).join('');

        this.container.innerHTML = `
            <div class="flex items-center space-x-reverse space-x-1" dir="ltr">
                ${stars}
                ${!this.readOnly ? `
                    <span class="mr-2 text-gray-600 text-sm">
                        (${this.rating}/${this.maxStars})
                    </span>
                ` : ''}
            </div>
        `;
    }

    attachEvents() {
        if (this.readOnly) return;

        const starButtons = this.container.querySelectorAll('.star-btn');
        
        starButtons.forEach((button, index) => {
            button.addEventListener('mouseenter', () => {
                this.highlightStars(index + 1);
            });

            button.addEventListener('mouseleave', () => {
                this.highlightStars(this.rating);
            });

            button.addEventListener('click', () => {
                const newRating = parseInt(button.dataset.rating);
                this.setRating(newRating);
            });
        });
    }

    highlightStars(rating) {
        const starButtons = this.container.querySelectorAll('.star-btn');
        
        starButtons.forEach((button, index) => {
            const starValue = index + 1;
            const icon = button.querySelector('i');
            
            if (starValue <= rating) {
                icon.classList.remove('far');
                icon.classList.add('fas');
            } else {
                icon.classList.remove('fas');
                icon.classList.add('far');
            }
        });
    }

    setRating(rating) {
        this.rating = rating;
        this.highlightStars(rating);
        this.onRatingChange(rating);
        
        // Update rating display
        const ratingDisplay = this.container.querySelector('.text-gray-600');
        if (ratingDisplay) {
            ratingDisplay.textContent = `(${rating}/${this.maxStars})`;
        }
    }

    getRating() {
        return this.rating;
    }

    // Static method to create star display (read-only)
    static createDisplay(rating, maxStars = 5, size = 'text-sm', color = 'text-yellow-400') {
        const stars = Array.from({ length: maxStars }, (_, i) => {
            const starValue = i + 1;
            const isFilled = starValue <= rating;
            const starClass = isFilled ? 'fas' : 'far';
            
            return `<i class="${starClass} fa-star ${size} ${color}"></i>`;
        }).join('');

        return `<div class="flex items-center space-x-reverse space-x-1" dir="ltr">${stars}</div>`;
    }

    // Static method to create star rating with reviews count
    static createWithReviews(rating, reviewCount, maxStars = 5) {
        const averageRating = Math.round(rating * 2) / 2; // Round to nearest 0.5
        const stars = Array.from({ length: maxStars }, (_, i) => {
            const starValue = i + 1;
            let iconClass = 'far';
            
            if (starValue <= averageRating) {
                iconClass = 'fas';
            } else if (starValue - 0.5 <= averageRating) {
                iconClass = 'fas fa-star-half-alt';
            }
            
            return `<i class="${iconClass} fa-star text-yellow-400"></i>`;
        }).join('');

        return `
            <div class="flex items-center space-x-reverse space-x-2">
                <div class="flex items-center space-x-reverse space-x-1" dir="ltr">${stars}</div>
                <span class="text-gray-600 text-sm">
                    ${rating.toFixed(1)} (${reviewCount} تقييم${reviewCount !== 1 ? 'ـات' : ''})
                </span>
            </div>
        `;
    }
}

// Export for use in other modules
window.StarRating = StarRating;
