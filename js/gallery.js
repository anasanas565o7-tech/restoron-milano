// Gallery Management
class GalleryManager {
    constructor() {
        this.images = [];
        this.currentCategory = 'all';
        this.imagesPerPage = 12;
        this.currentPage = 1;
        this.init();
    }

    init() {
        this.loadSampleImages();
        this.setupEventListeners();
        this.renderGallery();
        this.initLanguage();
    }

    initLanguage() {
        if (window.languageManager) {
            window.languageManager.init();
        }
    }

    loadSampleImages() {
        this.images = [
            // Restaurant Images
            {
                id: 1,
                src: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                title: 'المدخل الرئيسي',
                category: 'restaurant',
                description: 'مدخل المطعم الأنيق بتصميمه الإيطالي الأصيل'
            },
            {
                id: 2,
                src: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                title: 'قاعة الطعام',
                category: 'restaurant',
                description: 'قاعة طعام فسيحة بأجواء دافئة وترحيبية'
            },
            {
                id: 3,
                src: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                title: 'الديكور الداخلي',
                category: 'restaurant',
                description: 'لمسات إيطالية أصيلة في الديكور الداخلي'
            },
            {
                id: 4,
                src: 'https://images.unsplash.com/photo-1559329007-40df8a9345d8?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                title: 'المطبخ المفتوح',
                category: 'restaurant',
                description: 'مطبخ حديث يقدم أشهى الأطباق الإيطالية'
            },
            
            // Food Images
            {
                id: 5,
                src: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                title: 'بيتزا مارغريتا',
                category: 'food',
                description: 'بيتزا كلاسيكية بمكونات طازجة'
            },
            {
                id: 6,
                src: 'https://images.unsplash.com/photo-1473093226795-af9932fe5856?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                title: 'باستا كاربونارا',
                category: 'food',
                description: 'باستا كريمية مع صلصة الكاربونارا الشهية'
            },
            {
                id: 7,
                src: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                title: 'لازانيا بولونيز',
                category: 'food',
                description: 'لازانيا طبقات مع صلصة اللحم البولونيز'
            },
            {
                id: 8,
                src: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                title: 'ريزوتو فطر',
                category: 'food',
                description: 'ريزوتو كريمي مع أنواع الفطر الطازجة'
            },
            {
                id: 9,
                src: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                title: 'تيراميسو',
                category: 'food',
                description: 'حلوى إيطالية كلاسيكية بالقهوة والمسكاربوني'
            },
            {
                id: 10,
                src: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                title: 'سلطة كابريزي',
                category: 'food',
                description: 'سلطة طازجة بالطماطم والجبنة والريحان'
            },
            
            // Events Images
            {
                id: 11,
                src: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                title: 'حفلات عائلية',
                category: 'events',
                description: 'احتفالات خاصة في أجواء عائلية دافئة'
            },
            {
                id: 12,
                src: 'https://images.unsplash.com/photo-1464207687429-7505649dae38?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                title: 'مناسبات خاصة',
                category: 'events',
                description: 'تنظيم حفلات ومناسبات بأسلوب فريد'
            },
            {
                id: 13,
                src: 'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                title: 'حفلات أعياد الميلاد',
                category: 'events',
                description: 'احتفالات مميزة بأعياد الميلاد'
            },
            
            // Team Images
            {
                id: 14,
                src: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                title: 'الشيف ماركو',
                category: 'team',
                description: 'رئيس الطهاة بخبرة 20 عام في المطبخ الإيطالي'
            },
            {
                id: 15,
                src: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                title: 'فريق الخدمة',
                category: 'team',
                description: 'فريق محترف ملتزم بتقديم أفضل خدمة'
            },
            {
                id: 16,
                src: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                title: 'الطهاة المتخصصون',
                category: 'team',
                description: 'فريق من الطهاة المحترفين والمبدعين'
            }
        ];
    }

    setupEventListeners() {
        // Category filter buttons
        const categoryButtons = document.querySelectorAll('.category-btn');
        categoryButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                // Remove active class from all buttons
                categoryButtons.forEach(b => b.classList.remove('active'));
                // Add active class to clicked button
                btn.classList.add('active');
                // Filter images
                this.currentCategory = btn.dataset.category;
                this.currentPage = 1;
                this.renderGallery();
            });
        });

        // Load more button
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', () => {
                this.currentPage++;
                this.renderGallery(true);
            });
        }

        // Modal functionality
        const modal = document.getElementById('imageModal');
        const modalImg = document.getElementById('modalImage');
        const caption = document.getElementById('caption');
        const closeBtn = document.querySelector('.close');

        // Close modal when clicking the close button
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                modal.style.display = 'none';
            });
        }

        // Close modal when clicking outside the image
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });

        // Close modal with Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.style.display === 'block') {
                modal.style.display = 'none';
            }
        });
    }

    getFilteredImages() {
        if (this.currentCategory === 'all') {
            return this.images;
        }
        return this.images.filter(img => img.category === this.currentCategory);
    }

    renderGallery(append = false) {
        const galleryGrid = document.getElementById('galleryGrid');
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        
        if (!galleryGrid) return;

        const filteredImages = this.getFilteredImages();
        const startIndex = 0;
        const endIndex = this.currentPage * this.imagesPerPage;
        const imagesToShow = filteredImages.slice(startIndex, endIndex);

        if (!append) {
            galleryGrid.innerHTML = '';
        }

        imagesToShow.forEach(image => {
            const galleryItem = document.createElement('div');
            galleryItem.className = 'gallery-item';
            galleryItem.innerHTML = `
                <img src="${image.src}" alt="${image.title}" loading="lazy">
                <div class="gallery-overlay">
                    <h3 class="text-xl font-bold mb-2">${image.title}</h3>
                    <p class="text-sm opacity-90">${image.description}</p>
                </div>
            `;

            // Add click event to open modal
            galleryItem.addEventListener('click', () => {
                this.openModal(image);
            });

            galleryGrid.appendChild(galleryItem);
        });

        // Hide/show load more button
        if (loadMoreBtn) {
            if (endIndex >= filteredImages.length) {
                loadMoreBtn.style.display = 'none';
            } else {
                loadMoreBtn.style.display = 'inline-flex';
            }
        }

        // Show message if no images
        if (filteredImages.length === 0) {
            galleryGrid.innerHTML = `
                <div class="col-span-full text-center py-12">
                    <i class="fas fa-images text-6xl text-gray-300 mb-4"></i>
                    <p class="text-gray-500 text-lg">لا توجد صور في هذه الفئة</p>
                </div>
            `;
        }
    }

    openModal(image) {
        const modal = document.getElementById('imageModal');
        const modalImg = document.getElementById('modalImage');
        const caption = document.getElementById('caption');

        modal.style.display = 'block';
        modalImg.src = image.src;
        caption.innerHTML = `
            <h3 class="text-2xl font-bold mb-2">${image.title}</h3>
            <p class="text-gray-300">${image.description}</p>
        `;

        // Prevent body scroll when modal is open
        document.body.style.overflow = 'hidden';
    }

    closeModal() {
        const modal = document.getElementById('imageModal');
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    // Public method to add new images
    addImage(image) {
        image.id = this.images.length + 1;
        this.images.push(image);
        this.renderGallery();
    }

    // Public method to remove an image
    removeImage(imageId) {
        this.images = this.images.filter(img => img.id !== imageId);
        this.renderGallery();
    }

    // Public method to get images by category
    getImagesByCategory(category) {
        return this.images.filter(img => img.category === category);
    }
}

// Initialize gallery when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.galleryManager = new GalleryManager();
});

// Make galleryManager globally accessible
window.galleryManager = galleryManager;
