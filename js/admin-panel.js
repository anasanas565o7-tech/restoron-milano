// Admin Panel for Milano Restaurant
class AdminPanel {
    constructor() {
        this.currentPage = 'dashboard';
        this.menuItems = [];
        this.orders = [];
        this.customers = [];
        this.staff = [];
        this.inventory = [];
        this.init();
    }

    init() {
        this.loadInitialData();
        this.setupEventListeners();
        this.startRealTimeUpdates();
        this.closeAllModals(); // Ensure all modals are closed on init
        this.switchPage('dashboard');
    }

    setupEventListeners() {
        // Handle form submissions
        document.getElementById('addItemForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addMenuItem();
        });

        // Handle keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });
    }

    loadInitialData() {
        // Load data from localStorage or use mock data
        this.loadMenuItems();
        this.loadOrders();
        this.loadCustomers();
        this.loadMockData();
    }

    loadMenuItems() {
        const savedItems = localStorage.getItem('milanoMenuItems');
        if (savedItems) {
            this.menuItems = JSON.parse(savedItems);
        } else {
            this.menuItems = [
                {
                    id: 1,
                    name: 'بيتزا ميلانو',
                    category: 'pizza',
                    categoryName: 'بيتزا',
                    price: 65,
                    description: 'صلصة الطماطم، جبنة الموزاريلا، زيتون',
                    status: 'available',
                    statusTitle: 'متوفر',
                    image: 'https://picsum.photos/seed/pizza-milano/400/300.jpg'
                },
                {
                    id: 2,
                    name: 'باستا كاربونارا',
                    category: 'pasta',
                    categoryName: 'باستا',
                    price: 55,
                    description: 'صلصة الكريمة، البيكون، جبنة البارميزان',
                    status: 'available',
                    statusTitle: 'متوفر',
                    image: 'https://picsum.photos/seed/pasta-carbonara/400/300.jpg'
                },
                {
                    id: 3,
                    name: 'سلطة قيصر',
                    category: 'salads',
                    categoryName: 'سلطات',
                    price: 35,
                    description: 'خس، دجاج، بارميزان، صلصة قيصر',
                    status: 'available',
                    statusTitle: 'متوفر',
                    image: 'https://picsum.photos/seed/caesar-salad/400/300.jpg'
                },
                {
                    id: 4,
                    name: 'عصير برتقال',
                    category: 'drinks',
                    categoryName: 'مشروبات',
                    price: 15,
                    description: 'عصير برتقال طازج',
                    status: 'available',
                    statusTitle: 'متوفر',
                    image: 'https://picsum.photos/seed/orange-juice/400/300.jpg'
                }
            ];
            this.saveMenuItems();
        }
    }

    loadOrders() {
        const savedOrders = localStorage.getItem('milanoOrders');
        if (savedOrders) {
            this.orders = JSON.parse(savedOrders);
        } else {
            this.orders = [
                {
                    id: 1234,
                    customerName: 'أحمد محمد',
                    items: ['بيتزا ميلانو', 'عصير برتقال'],
                    total: 80,
                    status: 'completed',
                    statusTitle: 'مكتمل',
                    time: '10:30',
                    date: '2024-01-15'
                },
                {
                    id: 1235,
                    customerName: 'فاطمة علي',
                    items: ['باستا كاربونارا'],
                    total: 55,
                    status: 'preparing',
                    statusTitle: 'قيد التجهيز',
                    time: '10:45',
                    date: '2024-01-15'
                },
                {
                    id: 1236,
                    customerName: 'خالد عمر',
                    items: ['سلطة قيصر', 'بيتزا ميلانو'],
                    total: 100,
                    status: 'delivering',
                    statusTitle: 'قيد التوصيل',
                    time: '11:00',
                    date: '2024-01-15'
                }
            ];
            this.saveOrders();
        }
    }

    loadCustomers() {
        const savedCustomers = localStorage.getItem('milanoCustomers');
        if (savedCustomers) {
            this.customers = JSON.parse(savedCustomers);
        } else {
            this.customers = [
                {
                    id: 1,
                    name: 'أحمد محمد',
                    email: 'ahmed@email.com',
                    phone: '+212 6 12 34 56 78',
                    totalOrders: 15,
                    totalSpent: 1250,
                    status: 'active'
                },
                {
                    id: 2,
                    name: 'فاطمة علي',
                    email: 'fatima@email.com',
                    phone: '+212 6 23 45 67 89',
                    totalOrders: 8,
                    totalSpent: 650,
                    status: 'active'
                }
            ];
            this.saveCustomers();
        }
    }

    loadMockData() {
        // Additional mock data for dashboard
        this.stats = {
            todayOrders: 245,
            todayRevenue: 12450,
            activeCustomers: 89,
            averageRating: 4.8
        };
    }

    // Page Management
    switchPage(pageId) {
        // Hide all pages
        document.querySelectorAll('.content-page').forEach(page => {
            page.classList.remove('active');
        });

        // Remove active class from all nav links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });

        // Show selected page
        const selectedPage = document.getElementById(pageId);
        if (selectedPage) {
            selectedPage.classList.add('active');
        }

        // Add active class to selected nav link
        document.querySelectorAll(`.nav-link[onclick*="${pageId}"]`).forEach(link => {
            link.classList.add('active');
        });

        this.currentPage = pageId;

        // Update page content
        this.updatePageContent(pageId);
    }

    updatePageContent(pageId) {
        switch (pageId) {
            case 'dashboard':
                this.updateDashboard();
                break;
            case 'menu':
                this.updateMenuPage();
                break;
            case 'orders':
                this.updateOrdersPage();
                break;
            case 'customers':
                this.updateCustomersPage();
                break;
            case 'staff':
                this.updateStaffPage();
                break;
            case 'inventory':
                this.updateInventoryPage();
                break;
            case 'reports':
                this.updateReportsPage();
                break;
            case 'settings':
                this.updateSettingsPage();
                break;
        }
    }

    updateDashboard() {
        // Update recent orders
        const recentOrdersTable = document.getElementById('recentOrders');
        if (recentOrdersTable) {
            const recentOrders = this.orders.slice(0, 5);
            recentOrdersTable.innerHTML = recentOrders.map(order => `
                <tr>
                    <td>#${order.id}</td>
                    <td>${order.customerName}</td>
                    <td>${order.total} درهم</td>
                    <td><span class="badge badge-${this.getStatusClass(order.status)}">${order.statusTitle}</span></td>
                    <td>${order.time}</td>
                </tr>
            `).join('');
        }

        // Update stats
        this.updateStats();
    }

    updateMenuPage() {
        const menuContainer = document.getElementById('menuItems');
        if (menuContainer) {
            menuContainer.innerHTML = this.menuItems.map(item => `
                <div class="border rounded-lg p-4 hover:shadow-lg transition-shadow">
                    ${item.image ? `
                        <img src="${item.image}" alt="${item.name}" class="w-full h-40 object-cover rounded-lg mb-3">
                    ` : ''}
                    <h3 class="font-bold mb-2">${item.name}</h3>
                    <p class="text-gray-600 mb-2 text-sm">${item.description || 'لا يوجد وصف'}</p>
                    <div class="flex justify-between items-center mb-2">
                        <span class="text-sm text-gray-500">${item.categoryName}</span>
                        <span class="badge badge-${item.status === 'available' ? 'success' : 'danger'} text-xs">
                            ${item.statusTitle}
                        </span>
                    </div>
                    <div class="flex justify-between items-center">
                        <span class="font-bold text-red-600 text-lg">${item.price} درهم</span>
                        <div>
                            <button class="text-blue-600 hover:text-blue-900 ml-2 text-sm" onclick="adminPanel.editItem(${item.id})">
                                <i class="fas fa-edit"></i> تعديل
                            </button>
                            <button class="text-red-600 hover:text-red-900 text-sm" onclick="adminPanel.deleteItem(${item.id})">
                                <i class="fas fa-trash"></i> حذف
                            </button>
                        </div>
                    </div>
                </div>
            `).join('');
        }
    }

    updateOrdersPage() {
        const ordersTable = document.getElementById('allOrders');
        if (ordersTable) {
            ordersTable.innerHTML = this.orders.map(order => `
                <tr>
                    <td>#${order.id}</td>
                    <td>${order.customerName}</td>
                    <td>${order.items.join(' + ')}</td>
                    <td>${order.total} درهم</td>
                    <td><span class="badge badge-${this.getStatusClass(order.status)}">${order.statusTitle}</span></td>
                    <td>
                        <button class="btn btn-secondary" onclick="adminPanel.viewOrder(${order.id})">
                            <i class="fas fa-eye"></i>
                        </button>
                    </td>
                </tr>
            `).join('');
        }
    }

    updateCustomersPage() {
        // Implementation for customers page
        console.log('Updating customers page...');
    }

    updateStaffPage() {
        // Implementation for staff page
        console.log('Updating staff page...');
    }

    updateInventoryPage() {
        // Implementation for inventory page
        console.log('Updating inventory page...');
    }

    updateReportsPage() {
        // Implementation for reports page
        console.log('Updating reports page...');
    }

    updateSettingsPage() {
        // Implementation for settings page
        console.log('Updating settings page...');
    }

    updateStats() {
        // Update dashboard statistics
        const statValues = document.querySelectorAll('.stat-value');
        if (statValues.length >= 4) {
            statValues[0].textContent = this.stats.todayOrders;
            statValues[1].textContent = this.stats.todayRevenue.toLocaleString();
            statValues[2].textContent = this.stats.activeCustomers;
            statValues[3].textContent = this.stats.averageRating;
        }
    }

    // Menu Management
    showAddItemModal() {
        document.getElementById('addItemModal').classList.remove('hidden');
        document.getElementById('addItemForm').reset();
    }

    addMenuItem() {
        const imageFile = document.getElementById('itemImage').files[0];
        let imageUrl = '';
        
        if (imageFile) {
            // Validate file size (5MB max)
            if (imageFile.size > 5 * 1024 * 1024) {
                this.showNotification('حجم الصورة كبير جداً. الحد الأقصى هو 5MB', 'error');
                return;
            }
            
            // Validate file type
            if (!imageFile.type.match('image.*')) {
                this.showNotification('يرجى اختيار ملف صورة صالح', 'error');
                return;
            }
            
            // Convert image to base64
            const reader = new FileReader();
            reader.onload = (e) => {
                imageUrl = e.target.result;
                this.saveMenuItemWithImage(imageUrl);
            };
            reader.readAsDataURL(imageFile);
        } else {
            // Use default image if no image uploaded
            imageUrl = `https://picsum.photos/seed/${Date.now()}/400/300.jpg`;
            this.saveMenuItemWithImage(imageUrl);
        }
    }
    
    saveMenuItemWithImage(imageUrl) {
        const newItem = {
            id: Date.now(),
            name: document.getElementById('itemName').value,
            category: document.getElementById('itemCategory').value,
            categoryName: this.getCategoryName(document.getElementById('itemCategory').value),
            price: parseFloat(document.getElementById('itemPrice').value),
            description: document.getElementById('itemDescription').value,
            status: document.getElementById('itemStatus').value,
            statusTitle: document.getElementById('itemStatus').value === 'available' ? 'متوفر' : 'غير متوفر',
            image: imageUrl
        };

        this.menuItems.push(newItem);
        this.saveMenuItems();
        this.updateMenuPage();
        this.closeModal('addItemModal');
        this.showNotification('تم إضافة الصنف بنجاح', 'success');
    }
    
    previewImage(event) {
        const file = event.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                this.showNotification('حجم الصورة كبير جداً. الحد الأقصى هو 5MB', 'error');
                event.target.value = '';
                return;
            }
            
            if (!file.type.match('image.*')) {
                this.showNotification('يرجى اختيار ملف صورة صالح', 'error');
                event.target.value = '';
                return;
            }
            
            const reader = new FileReader();
            reader.onload = (e) => {
                document.getElementById('previewImg').src = e.target.result;
                document.getElementById('imagePreview').classList.remove('hidden');
            };
            reader.readAsDataURL(file);
        }
    }
    
    removeImage() {
        document.getElementById('itemImage').value = '';
        document.getElementById('imagePreview').classList.add('hidden');
        document.getElementById('previewImg').src = '';
    }

    editItem(itemId) {
        const item = this.menuItems.find(i => i.id === itemId);
        if (item) {
            // Populate form with item data
            document.getElementById('itemName').value = item.name;
            document.getElementById('itemCategory').value = item.category;
            document.getElementById('itemPrice').value = item.price;
            document.getElementById('itemDescription').value = item.description;
            document.getElementById('itemStatus').value = item.status;
            
            // Show modal
            document.getElementById('addItemModal').classList.remove('hidden');
            
            // Change form submission to update instead of add
            const form = document.getElementById('addItemForm');
            form.onsubmit = (e) => {
                e.preventDefault();
                this.updateMenuItem(itemId);
            };
        }
    }

    updateMenuItem(itemId) {
        const itemIndex = this.menuItems.findIndex(i => i.id === itemId);
        if (itemIndex !== -1) {
            this.menuItems[itemIndex] = {
                id: itemId,
                name: document.getElementById('itemName').value,
                category: document.getElementById('itemCategory').value,
                categoryName: this.getCategoryName(document.getElementById('itemCategory').value),
                price: parseFloat(document.getElementById('itemPrice').value),
                description: document.getElementById('itemDescription').value,
                status: document.getElementById('itemStatus').value,
                statusTitle: document.getElementById('itemStatus').value === 'available' ? 'متوفر' : 'غير متوفر'
            };
            
            this.saveMenuItems();
            this.updateMenuPage();
            this.closeModal('addItemModal');
            this.showNotification('تم تحديث الصنف بنجاح', 'success');
            
            // Reset form submission to add mode
            document.getElementById('addItemForm').onsubmit = (e) => {
                e.preventDefault();
                this.addMenuItem();
            };
        }
    }

    deleteItem(itemId) {
        if (confirm('هل أنت متأكد من حذف هذا الصنف؟')) {
            this.menuItems = this.menuItems.filter(i => i.id !== itemId);
            this.saveMenuItems();
            this.updateMenuPage();
            this.showNotification('تم حذف الصنف بنجاح', 'success');
        }
    }

    // Order Management
    viewOrder(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        if (order) {
            this.showNotification(`تفاصيل الطلب #${order.id}: ${order.items.join(' + ')} - ${order.total} درهم`, 'info');
        }
    }

    refreshOrders() {
        this.loadOrders();
        this.updateOrdersPage();
        this.showNotification('تم تحديث الطلبات', 'success');
    }

    // Utility Functions
    getCategoryName(category) {
        const categories = {
            'appetizers': 'مقبلات',
            'pizza': 'بيتزا',
            'pasta': 'باستا',
            'salads': 'سلطات',
            'drinks': 'مشروبات',
            'desserts': 'حلويات'
        };
        return categories[category] || category;
    }

    getStatusClass(status) {
        const classes = {
            'completed': 'success',
            'preparing': 'warning',
            'delivering': 'warning',
            'pending': 'warning',
            'cancelled': 'danger'
        };
        return classes[status] || 'warning';
    }

    // Data Persistence
    saveMenuItems() {
        localStorage.setItem('milanoMenuItems', JSON.stringify(this.menuItems));
    }

    saveOrders() {
        localStorage.setItem('milanoOrders', JSON.stringify(this.orders));
    }

    saveCustomers() {
        localStorage.setItem('milanoCustomers', JSON.stringify(this.customers));
    }

    // Modal Management
    openModal(modalId) {
        document.getElementById(modalId).classList.remove('hidden');
        // Reset form when opening modal
        if (modalId === 'addItemModal') {
            document.getElementById('addItemForm').reset();
            document.getElementById('imagePreview').classList.add('hidden');
            document.getElementById('previewImg').src = '';
        }
    }

    closeModal(modalId) {
        document.getElementById(modalId).classList.add('hidden');
    }

    closeAllModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.add('hidden');
        });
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

        // Simulate new orders every 45 seconds
        setInterval(() => {
            this.simulateNewOrder();
        }, 45000);

        // Simulate order status updates every 20 seconds
        setInterval(() => {
            this.simulateOrderUpdate();
        }, 20000);
    }

    simulateNewOrder() {
        const newOrder = {
            id: Date.now(),
            customerName: 'عميل جديد',
            items: ['بيتزا ميلانو'],
            total: 65,
            status: 'preparing',
            statusTitle: 'قيد التجهيز',
            time: new Date().toLocaleTimeString('ar-MA', { hour: '2-digit', minute: '2-digit' }),
            date: new Date().toISOString().split('T')[0]
        };

        this.orders.unshift(newOrder);
        this.saveOrders();
        this.updateOrdersPage();
        this.updateDashboard();
        this.showNotification(`طلب جديد: #${newOrder.id}`, 'success');
    }

    simulateOrderUpdate() {
        const preparingOrders = this.orders.filter(order => order.status === 'preparing');
        if (preparingOrders.length > 0) {
            const randomOrder = preparingOrders[Math.floor(Math.random() * preparingOrders.length)];
            randomOrder.status = 'completed';
            randomOrder.statusTitle = 'مكتمل';
            
            this.saveOrders();
            this.updateOrdersPage();
            this.updateDashboard();
            this.showNotification(`تم إكمال الطلب #${randomOrder.id}`, 'success');
        }
    }

    // Export/Import Functions
    exportData() {
        const data = {
            menuItems: this.menuItems,
            orders: this.orders,
            customers: this.customers,
            exportDate: new Date().toISOString()
        };
        
        const dataStr = JSON.stringify(data, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = `milano-restaurant-data-${new Date().toISOString().split('T')[0]}.json`;
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
        
        this.showNotification('تم تصدير البيانات بنجاح', 'success');
    }

    importData(event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    
                    if (data.menuItems) {
                        this.menuItems = data.menuItems;
                        this.saveMenuItems();
                    }
                    
                    if (data.orders) {
                        this.orders = data.orders;
                        this.saveOrders();
                    }
                    
                    if (data.customers) {
                        this.customers = data.customers;
                        this.saveCustomers();
                    }
                    
                    this.updatePageContent(this.currentPage);
                    this.showNotification('تم استيراد البيانات بنجاح', 'success');
                } catch (error) {
                    this.showNotification('خطأ في استيراد البيانات', 'error');
                }
            };
            reader.readAsText(file);
        }
    }

    // Reset Functions
    resetData() {
        if (confirm('هل أنت متأكد من حذف جميع البيانات؟ هذا الإجراء لا يمكن التراجع عنه.')) {
            localStorage.clear();
            this.loadInitialData();
            this.updatePageContent(this.currentPage);
            this.showNotification('تم إعادة تعيين جميع البيانات', 'warning');
        }
    }
}

// Initialize admin panel when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.adminPanel = new AdminPanel();
});

// Make adminPanel globally accessible
window.adminPanel = adminPanel;
