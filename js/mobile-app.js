// Mobile App for Milano Restaurant
class MobileApp {
    constructor() {
        this.currentTab = 'dashboard';
        this.cart = [];
        this.orders = [];
        this.user = {
            name: 'أحمد محمد',
            email: 'ahmed@email.com',
            phone: '+212 6 12 34 56 78',
            points: 450,
            membership: 'VIP'
        };
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadInitialData();
        this.startRealTimeUpdates();
    }

    setupEventListeners() {
        // Handle tab switching
        document.addEventListener('DOMContentLoaded', () => {
            this.switchTab('dashboard');
        });

        // Handle keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });

        // Handle form submissions
        document.querySelectorAll('form').forEach(form => {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleFormSubmit(form);
            });
        });
    }

    loadInitialData() {
        // Load mock data for demonstration
        this.loadMockOrders();
        this.loadMockMenu();
        this.updateCartCount();
    }

    loadMockOrders() {
        this.orders = [
            {
                id: '#1234',
                status: 'preparing',
                statusTitle: 'قيد التحضير',
                items: ['بيتزا ميلانو', 'مشروب'],
                total: 85,
                estimatedTime: 15,
                type: 'delivery'
            },
            {
                id: '#1235',
                status: 'delivering',
                statusTitle: 'قيد التوصيل',
                items: ['باستا كاربونارا', 'سلطة'],
                total: 75,
                estimatedTime: 10,
                type: 'delivery'
            },
            {
                id: '#1236',
                status: 'ready',
                statusTitle: 'جاهز',
                items: ['لازانيا عائلية'],
                total: 95,
                estimatedTime: 0,
                type: 'pickup'
            },
            {
                id: '#1230',
                status: 'completed',
                statusTitle: 'مكتمل',
                items: ['بيتزا عائلية'],
                total: 85,
                estimatedTime: 0,
                type: 'delivery'
            },
            {
                id: '#1231',
                status: 'completed',
                statusTitle: 'مكتمل',
                items: ['باستا', 'مشروبات'],
                total: 65,
                estimatedTime: 0,
                type: 'pickup'
            }
        ];
    }

    loadMockMenu() {
        this.menu = {
            pizza: [
                { id: 1, name: 'بيتزا ميلانو', price: 65, description: 'صلصة الطماطم، جبنة الموزاريلا، زيتون' },
                { id: 2, name: 'بيتزا ببروني', price: 75, description: 'صلصة الطماطم، جبنة، ببروني، فلفل' },
                { id: 3, name: 'بيتزا خضروات', price: 60, description: 'صلصة الطماطم، خضروات مشكلة، جبنة' },
                { id: 4, name: 'بيتزا دجاج', price: 70, description: 'صلصة الطماطم، دجاج، فلفل، جبنة' }
            ],
            pasta: [
                { id: 5, name: 'باستا كاربونارا', price: 55, description: 'صلصة الكريمة، البيكون، جبنة البارميزان' },
                { id: 6, name: 'باستا بولونيز', price: 60, description: 'صلصة اللحم المفروم، الطماطم، الأعشاب' },
                { id: 7, name: 'باستا ألفريدو', price: 58, description: 'صلصة الكريمة، الدجاج، الفطر' },
                { id: 8, name: 'باستا بستو', price: 52, description: 'صلصة البستو، الطماطم الكرزية، الجبنة' }
            ],
            salads: [
                { id: 9, name: 'سلطة قيصر', price: 35, description: 'خس، دجاج، جبنة بارميزان، صلصة قيصر' },
                { id: 10, name: 'سلطة إيطالية', price: 30, description: 'خضروات مشكلة، زيتون، جبنة، زيت زيتون' }
            ],
            drinks: [
                { id: 11, name: 'عصير برتقال', price: 15, description: 'عصير برتقال طازج' },
                { id: 12, name: 'عصير تفاح', price: 15, description: 'عصير تفاح طازج' },
                { id: 13, name: 'مياه معدنية', price: 10, description: 'مياه معدنية 500مل' },
                { id: 14, name: 'مشروب غازي', price: 12, description: 'مشروب غازي 330مل' }
            ]
        };
    }

    // Tab Management
    switchTab(tabName) {
        // Hide all sections
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
        });

        // Remove active class from all tabs
        document.querySelectorAll('.nav-tab, .footer-btn').forEach(tab => {
            tab.classList.remove('active');
        });

        // Show selected section
        const selectedSection = document.getElementById(tabName);
        if (selectedSection) {
            selectedSection.classList.add('active');
        }

        // Add active class to selected tabs
        document.querySelectorAll(`.nav-tab[onclick*="${tabName}"], .footer-btn[onclick*="${tabName}"]`).forEach(tab => {
            tab.classList.add('active');
        });

        this.currentTab = tabName;

        // Update content based on tab
        this.updateTabContent(tabName);
    }

    updateTabContent(tabName) {
        switch (tabName) {
            case 'dashboard':
                this.updateDashboard();
                break;
            case 'orders':
                this.updateOrders();
                break;
            case 'menu':
                this.updateMenu();
                break;
            case 'profile':
                this.updateProfile();
                break;
        }
    }

    updateDashboard() {
        // Update dashboard with real-time data
        const todayOrders = this.orders.filter(order => 
            order.status !== 'completed' && order.status !== 'cancelled'
        ).length;

        const todayRevenue = this.orders
            .filter(order => order.status !== 'completed' && order.status !== 'cancelled')
            .reduce((sum, order) => sum + order.total, 0);

        // Update dashboard stats
        const statsElements = document.querySelectorAll('.stat-value');
        if (statsElements.length >= 4) {
            statsElements[0].textContent = todayOrders;
            statsElements[1].textContent = todayRevenue.toLocaleString();
            statsElements[2].textContent = '4.8';
            statsElements[3].textContent = '89%';
        }
    }

    updateOrders() {
        // Update orders list
        const currentOrders = this.orders.filter(order => 
            order.status !== 'completed' && order.status !== 'cancelled'
        );

        const completedOrders = this.orders.filter(order => 
            order.status === 'completed'
        );

        // Update current orders section
        const currentOrdersList = document.querySelector('#orders .mobile-list');
        if (currentOrdersList) {
            currentOrdersList.innerHTML = currentOrders.map(order => `
                <li class="mobile-list-item">
                    <div class="list-item-header">
                        <span class="list-item-title">${order.id}</span>
                        <span class="list-item-status status-${order.status}">${order.statusTitle}</span>
                    </div>
                    <div class="list-item-content">${order.items.join(' + ')} - ${order.estimatedTime > 0 ? order.estimatedTime + ' دقيقة' : 'جاهز'}</div>
                </li>
            `).join('');
        }

        // Update completed orders section
        const completedOrdersList = document.querySelectorAll('#orders .mobile-list')[1];
        if (completedOrdersList) {
            completedOrdersList.innerHTML = completedOrders.slice(-5).map(order => `
                <li class="mobile-list-item">
                    <div class="list-item-header">
                        <span class="list-item-title">${order.id}</span>
                        <span class="list-item-status status-active">${order.statusTitle}</span>
                    </div>
                    <div class="list-item-content">${order.items.join(' + ')} - ${order.total} درهم</div>
                </li>
            `).join('');
        }
    }

    updateMenu() {
        // Menu is already rendered in HTML, but could be updated dynamically
        this.updateCartCount();
    }

    updateProfile() {
        // Update profile information
        const profileContent = document.querySelector('#profile .card-content');
        if (profileContent) {
            profileContent.innerHTML = `
                <p><strong>الاسم:</strong> ${this.user.name}</p>
                <p><strong>البريد:</strong> ${this.user.email}</p>
                <p><strong>الهاتف:</strong> ${this.user.phone}</p>
                <p><strong>النقاط:</strong> ${this.user.points} نقطة</p>
                <p><strong>العضوية:</strong> ${this.user.membership}</p>
            `;
        }
    }

    // Cart Management
    addToCart(productName, price) {
        this.currentProduct = { name: productName, price: price };
        document.getElementById('cartProductName').value = productName;
        document.getElementById('cartQuantity').value = 1;
        document.getElementById('cartNotes').value = '';
        this.showModal('cartModal');
    }

    confirmAddToCart() {
        const quantity = parseInt(document.getElementById('cartQuantity').value);
        const notes = document.getElementById('cartNotes').value;

        const cartItem = {
            ...this.currentProduct,
            quantity: quantity,
            notes: notes,
            subtotal: this.currentProduct.price * quantity
        };

        this.cart.push(cartItem);
        this.updateCartCount();
        this.closeModal('cartModal');
        this.showNotification(`تم إضافة ${cartItem.name} إلى السلة`, 'success');
    }

    updateCartCount() {
        const cartCount = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        const cartButtons = document.querySelectorAll('.mobile-btn.primary');
        cartButtons.forEach(btn => {
            if (btn.textContent.includes('عرض السلة')) {
                btn.innerHTML = `<i class="fas fa-shopping-cart ml-2"></i>عرض السلة (${cartCount})`;
            }
        });
    }

    viewCart() {
        if (this.cart.length === 0) {
            this.showNotification('السلة فارغة', 'info');
            return;
        }

        const cartTotal = this.cart.reduce((sum, item) => sum + item.subtotal, 0);
        const cartItems = this.cart.map(item => 
            `${item.name} (${item.quantity}x) - ${item.subtotal} درهم`
        ).join('\n');

        this.showNotification(`السلة:\n${cartItems}\n\nالإجمالي: ${cartTotal} درهم`, 'info');
    }

    // Order Management
    quickOrder() {
        this.switchTab('menu');
        this.showNotification('اختر منتجاً للطلب السريع', 'info');
    }

    newOrder() {
        this.switchTab('menu');
        this.showNotification('اختر منتجاً لبدء طلب جديد', 'info');
    }

    viewAllOrders() {
        this.showNotification('عرض جميع الطلبات...', 'info');
    }

    // Analytics
    viewAnalytics() {
        this.showNotification('جاري تحميل التحليلات...', 'info');
        
        setTimeout(() => {
            const analytics = `
                تحليلات اليوم:
                - إجمالي الطلبات: 245
                - الإيرادات: 12,450 درهم
                - متوسط الطلب: 50.8 درهم
                - أعلى منتج: بيتزا ميلانو (45 طلب)
            `;
            this.showNotification(analytics, 'info');
        }, 1500);
    }

    viewFullMenu() {
        this.showNotification('جاري تحميل القائمة الكاملة...', 'info');
    }

    // Profile Management
    editProfile() {
        this.showNotification('جاري فتح تعديل الملف الشخصي...', 'info');
    }

    notificationSettings() {
        this.showNotification('جاري فتح إعدادات الإشعارات...', 'info');
    }

    paymentMethods() {
        this.showNotification('جاري فتح طرق الدفع...', 'info');
    }

    orderHistory() {
        const history = this.orders.filter(order => order.status === 'completed')
            .slice(-5)
            .map(order => `${order.id} - ${order.total} درهم`)
            .join('\n');
        
        this.showNotification(`سجل الطلبات:\n${history}`, 'info');
    }

    logout() {
        this.showNotification('جاري تسجيل الخروج...', 'warning');
        setTimeout(() => {
            this.showNotification('تم تسجيل الخروج بنجاح', 'success');
        }, 1000);
    }

    // Modal Management
    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('hidden');
        }
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('hidden');
        }
    }

    closeAllModals() {
        document.querySelectorAll('.mobile-modal').forEach(modal => {
            modal.classList.add('hidden');
        });
    }

    // Form Handling
    handleFormSubmit(form) {
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        
        // Handle form submission based on form ID or class
        this.showNotification('تم إرسال النموذج بنجاح', 'success');
    }

    // Notifications
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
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
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 3000);
    }

    // Real-time Updates
    startRealTimeUpdates() {
        // Update dashboard every 30 seconds
        setInterval(() => {
            this.updateDashboard();
        }, 30000);

        // Simulate order updates every 20 seconds
        setInterval(() => {
            this.simulateOrderUpdate();
        }, 20000);

        // Simulate new orders every 45 seconds
        setInterval(() => {
            this.simulateNewOrder();
        }, 45000);
    }

    simulateOrderUpdate() {
        const activeOrders = this.orders.filter(order => 
            order.status !== 'completed' && order.status !== 'cancelled'
        );

        if (activeOrders.length > 0) {
            const randomOrder = activeOrders[Math.floor(Math.random() * activeOrders.length)];
            
            // Update order status
            if (randomOrder.status === 'preparing' && randomOrder.estimatedTime > 5) {
                randomOrder.estimatedTime -= 5;
                this.showNotification(`تحديث الطلب ${randomOrder.id}: ${randomOrder.estimatedTime} دقيقة متبقية`, 'info');
            } else if (randomOrder.status === 'preparing') {
                randomOrder.status = 'ready';
                randomOrder.statusTitle = 'جاهز';
                randomOrder.estimatedTime = 0;
                this.showNotification(`الطلب ${randomOrder.id} جاهز الآن!`, 'success');
            }

            this.updateOrders();
        }
    }

    simulateNewOrder() {
        const newOrder = {
            id: `#${1237 + this.orders.length}`,
            status: 'preparing',
            statusTitle: 'قيد التحضير',
            items: ['بيتزا ميلانو'],
            total: 65,
            estimatedTime: 15,
            type: 'delivery'
        };

        this.orders.unshift(newOrder);
        this.updateOrders();
        this.updateDashboard();
        this.showNotification(`طلب جديد: ${newOrder.id}`, 'success');
    }

    // Utility Functions
    formatCurrency(amount) {
        return `${amount.toLocaleString()} درهم`;
    }

    formatTime(minutes) {
        if (minutes === 0) return 'جاهز';
        return `${minutes} دقيقة`;
    }

    getStatusClass(status) {
        const classes = {
            'preparing': 'status-pending',
            'delivering': 'status-pending',
            'ready': 'status-active',
            'completed': 'status-active',
            'cancelled': 'status-inactive'
        };
        return classes[status] || 'status-inactive';
    }

    // Mobile-specific optimizations
    optimizeForMobile() {
        // Add touch-friendly interactions
        document.querySelectorAll('.mobile-list-item, .mobile-card').forEach(element => {
            element.addEventListener('touchstart', function() {
                this.style.transform = 'scale(0.98)';
            });
            
            element.addEventListener('touchend', function() {
                this.style.transform = 'scale(1)';
            });
        });

        // Optimize scrolling
        document.querySelectorAll('.mobile-content').forEach(element => {
            element.style.webkitOverflowScrolling = 'touch';
        });

        // Prevent zoom on input focus
        document.querySelectorAll('input, textarea, select').forEach(element => {
            element.addEventListener('focus', function() {
                document.querySelector('meta[name="viewport"]').setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=0');
            });
            
            element.addEventListener('blur', function() {
                document.querySelector('meta[name="viewport"]').setAttribute('content', 'width=device-width, initial-scale=1.0');
            });
        });
    }
}

// Initialize mobile app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.mobileApp = new MobileApp();
    window.mobileApp.optimizeForMobile();
});

// Make mobileApp globally accessible
window.mobileApp = mobileApp;
