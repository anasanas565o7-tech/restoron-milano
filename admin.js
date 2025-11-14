// Admin Panel JavaScript

class AdminPanel {
    constructor() {
        this.menuManager = new MenuManager();
        this.languageManager = new LanguageManager();
        this.menuItems = [];
        this.orders = [];
        this.editingItem = null;
        this.deleteItemId = null;
        this.searchTerm = '';
        this.currentFilter = 'all';
        this.init();
    }

    async init() {
        console.log('Initializing AdminPanel...');
        
        // Check authentication
        if (!this.checkAuth()) {
            console.log('Not authenticated, redirecting...');
            window.location.href = 'index.html';
            return;
        }

        console.log('Authenticated, proceeding...');

        // Initialize language system
        this.languageManager.init();
        
        // Load menu data from API
        await this.loadMenuItems();
        
        // Load orders data from API
        await this.loadOrders();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Load and display menu items
        this.renderMenuTable();
        
        // Update statistics
        this.updateStats();
        
        // Apply language
        this.languageManager.applyLanguage();
        
        this.displayUserInfo();
        
        console.log('AdminPanel initialized successfully');
    }

    // Check if admin is authenticated
    checkAuth() {
        return sessionStorage.getItem('adminLoggedIn') === 'true';
    }

    // Load menu items from API
    async loadMenuItems() {
        console.log('Loading menu items...');
        try {
            const response = await fetch('http://localhost:3002/api/menu');
            console.log('API Response status:', response.status);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            console.log('API Response data:', result);
            
            if (result.success) {
                this.menuItems = result.data;
                console.log('Menu items loaded:', this.menuItems.length);
                return result.data;
            } else {
                console.error('Failed to load menu items:', result.message);
                // Fallback to localStorage
                const saved = localStorage.getItem('milanoMenuItems');
                const fallback = saved ? JSON.parse(saved) : [];
                this.menuItems = fallback;
                return fallback;
            }
        } catch (error) {
            console.error('Error loading menu items:', error);
            // Fallback to localStorage if API is not available
            const saved = localStorage.getItem('milanoMenuItems');
            const fallback = saved ? JSON.parse(saved) : [];
            this.menuItems = fallback;
            console.log('Using fallback data:', fallback.length);
            return fallback;
        }
    }

    // Save menu items to localStorage
    saveMenuItems() {
        localStorage.setItem('milanoMenuItems', JSON.stringify(this.menuItems));
    }

    // Load orders from API
    async loadOrders() {
        console.log('Loading orders...');
        try {
            const response = await fetch('http://localhost:3002/api/orders');
            console.log('Orders API Response status:', response.status);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            console.log('Orders API Response data:', result);
            
            if (result.success) {
                this.orders = result.data;
                console.log('Orders loaded:', this.orders.length);
                this.renderOrdersTable();
                this.updateOrderStats();
                return result.data;
            } else {
                console.error('Failed to load orders:', result.message);
                this.orders = [];
                return [];
            }
        } catch (error) {
            console.error('Error loading orders:', error);
            this.orders = [];
            return [];
        }
    }

    // Render orders table
    renderOrdersTable() {
        const ordersTableBody = document.getElementById('ordersTableBody');
        const ordersEmptyState = document.getElementById('ordersEmptyState');
        
        if (!ordersTableBody) return;

        if (this.orders.length === 0) {
            ordersTableBody.innerHTML = '';
            if (ordersEmptyState) ordersEmptyState.classList.remove('hidden');
            return;
        }

        if (ordersEmptyState) ordersEmptyState.classList.add('hidden');

        ordersTableBody.innerHTML = this.orders.map(order => `
            <tr class="border-b hover:bg-gray-50">
                <td class="px-6 py-4">#${order.id}</td>
                <td class="px-6 py-4 font-semibold">${order.customerName}</td>
                <td class="px-6 py-4">${order.customerPhone}</td>
                <td class="px-6 py-4 font-bold text-red-600">${order.totalAmount} درهم</td>
                <td class="px-6 py-4">
                    ${this.getStatusBadge(order.status)}
                </td>
                <td class="px-6 py-4 text-sm text-gray-600">
                    ${new Date(order.createdAt).toLocaleString('ar-SA')}
                </td>
                <td class="px-6 py-4">
                    <div class="flex space-x-reverse space-x-2">
                        <button onclick="adminPanel.viewOrderDetails(${order.id})" 
                                class="text-blue-600 hover:text-blue-800 transition">
                            <i class="fas fa-eye"></i>
                        </button>
                        ${order.status !== 'delivered' && order.status !== 'cancelled' ? `
                            <button onclick="adminPanel.updateOrderStatus(${order.id}, 'delivered')" 
                                    class="text-green-600 hover:text-green-800 transition">
                                <i class="fas fa-check"></i>
                            </button>
                            <button onclick="adminPanel.updateOrderStatus(${order.id}, 'cancelled')" 
                                    class="text-red-600 hover:text-red-800 transition">
                                <i class="fas fa-times"></i>
                            </button>
                        ` : ''}
                    </div>
                </td>
            </tr>
        `).join('');
    }

    // Get status badge HTML
    getStatusBadge(status) {
        const statusConfig = {
            pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'في الانتظار' },
            confirmed: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'مؤكد' },
            preparing: { bg: 'bg-purple-100', text: 'text-purple-800', label: 'قيد التحضير' },
            ready: { bg: 'bg-indigo-100', text: 'text-indigo-800', label: 'جاهز' },
            delivered: { bg: 'bg-green-100', text: 'text-green-800', label: 'تم التوصيل' },
            cancelled: { bg: 'bg-red-100', text: 'text-red-800', label: 'ملغي' }
        };

        const config = statusConfig[status] || statusConfig.pending;
        return `<span class="px-3 py-1 rounded-full text-sm font-medium ${config.bg} ${config.text}">${config.label}</span>`;
    }

    // Update order statistics
    updateOrderStats() {
        const pendingCount = this.orders.filter(o => o.status === 'pending').length;
        const preparingCount = this.orders.filter(o => o.status === 'preparing').length;
        const deliveredCount = this.orders.filter(o => o.status === 'delivered').length;
        
        const todayOrders = this.orders.filter(order => {
            const orderDate = new Date(order.createdAt).toDateString();
            const today = new Date().toDateString();
            return orderDate === today;
        }).length;

        // Update DOM elements
        const pendingElement = document.getElementById('pendingOrdersCount');
        const preparingElement = document.getElementById('preparingOrdersCount');
        const deliveredElement = document.getElementById('deliveredOrdersCount');
        const todayElement = document.getElementById('todayOrdersCount');

        if (pendingElement) pendingElement.textContent = pendingCount;
        if (preparingElement) preparingElement.textContent = preparingCount;
        if (deliveredElement) deliveredElement.textContent = deliveredCount;
        if (todayElement) todayElement.textContent = todayOrders;
    }

    // View order details
    async viewOrderDetails(orderId) {
        try {
            const response = await fetch(`http://localhost:3002/api/orders/${orderId}`);
            const result = await response.json();
            
            if (result.success) {
                this.showOrderDetailsModal(result.data);
            } else {
                this.showToast('فشل في تحميل تفاصيل الطلب', 'error');
            }
        } catch (error) {
            console.error('Error loading order details:', error);
            this.showToast('حدث خطأ أثناء تحميل تفاصيل الطلب', 'error');
        }
    }

    // Show order details modal
    showOrderDetailsModal(order) {
        const modal = document.getElementById('orderDetailsModal');
        const content = document.getElementById('orderDetailsContent');
        
        if (!modal || !content) return;

        content.innerHTML = `
            <div class="grid md:grid-cols-2 gap-6">
                <!-- Customer Info -->
                <div class="bg-gray-50 p-4 rounded-lg">
                    <h4 class="font-bold text-lg mb-3 text-gray-800">
                        <i class="fas fa-user ml-2"></i>
                        معلومات العميل
                    </h4>
                    <div class="space-y-2">
                        <p><strong>الاسم:</strong> ${order.customerName}</p>
                        <p><strong>الهاتف:</strong> ${order.customerPhone}</p>
                        ${order.customerAddress ? `<p><strong>العنوان:</strong> ${order.customerAddress}</p>` : ''}
                    </div>
                </div>

                <!-- Order Info -->
                <div class="bg-gray-50 p-4 rounded-lg">
                    <h4 class="font-bold text-lg mb-3 text-gray-800">
                        <i class="fas fa-receipt ml-2"></i>
                        معلومات الطلب
                    </h4>
                    <div class="space-y-2">
                        <p><strong>رقم الطلب:</strong> #${order.id}</p>
                        <p><strong>الحالة:</strong> ${this.getStatusBadge(order.status)}</p>
                        <p><strong>الوقت:</strong> ${new Date(order.createdAt).toLocaleString('ar-SA')}</p>
                        <p><strong>الإجمالي:</strong> <span class="text-xl font-bold text-red-600">${order.totalAmount} درهم</span></p>
                    </div>
                </div>
            </div>

            <!-- Order Items -->
            <div class="mt-6">
                <h4 class="font-bold text-lg mb-3 text-gray-800">
                    <i class="fas fa-list ml-2"></i>
                    الأصناف المطلوبة
                </h4>
                <div class="bg-gray-50 rounded-lg p-4">
                    <div class="space-y-3">
                        ${order.items.map(item => `
                            <div class="flex justify-between items-center py-2 border-b">
                                <div>
                                    <h5 class="font-semibold">${item.name}</h5>
                                    <p class="text-sm text-gray-600">${item.quantity} × ${item.price} درهم</p>
                                </div>
                                <span class="font-bold">${item.subtotal} درهم</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>

            ${order.notes ? `
                <div class="mt-6">
                    <h4 class="font-bold text-lg mb-3 text-gray-800">
                        <i class="fas fa-sticky-note ml-2"></i>
                        ملاحظات
                    </h4>
                    <div class="bg-gray-50 rounded-lg p-4">
                        <p class="text-gray-700">${order.notes}</p>
                    </div>
                </div>
            ` : ''}
        `;

        modal.classList.remove('hidden');
        setTimeout(() => {
            modal.querySelector('.bg-white').classList.add('show');
        }, 10);
    }

    // Close order details modal
    closeOrderDetailsModal() {
        const modal = document.getElementById('orderDetailsModal');
        if (modal) {
            modal.querySelector('.bg-white').classList.remove('show');
            setTimeout(() => {
                modal.classList.add('hidden');
            }, 300);
        }
    }

    // Update order status
    async updateOrderStatus(orderId, newStatus) {
        try {
            const response = await fetch(`http://localhost:3002/api/orders/${orderId}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ status: newStatus })
            });

            const result = await response.json();

            if (result.success) {
                await this.loadOrders();
                this.showToast('تم تحديث حالة الطلب بنجاح', 'success');
            } else {
                this.showToast(result.message || 'فشل في تحديث حالة الطلب', 'error');
            }
        } catch (error) {
            console.error('Error updating order status:', error);
            this.showToast('حدث خطأ أثناء تحديث حالة الطلب', 'error');
        }
    }

    // Filter orders by status
    filterOrdersByStatus(status) {
        if (status === 'all') {
            this.renderOrdersTable();
        } else {
            const filteredOrders = this.orders.filter(order => order.status === status);
            const ordersTableBody = document.getElementById('ordersTableBody');
            const ordersEmptyState = document.getElementById('ordersEmptyState');
            
            if (filteredOrders.length === 0) {
                ordersTableBody.innerHTML = '';
                if (ordersEmptyState) ordersEmptyState.classList.remove('hidden');
            } else {
                if (ordersEmptyState) ordersEmptyState.classList.add('hidden');
                
                // Temporarily replace orders and render
                const originalOrders = this.orders;
                this.orders = filteredOrders;
                this.renderOrdersTable();
                this.orders = originalOrders;
            }
        }
    }

    // Setup event listeners
    setupEventListeners() {
        // Logout button
        document.getElementById('logoutBtn').addEventListener('click', () => {
            this.logout();
        });

        // Add item button
        document.getElementById('addItemBtn').addEventListener('click', () => {
            this.openAddModal();
        });

        // Close modal buttons
        document.getElementById('closeModal').addEventListener('click', () => {
            this.closeItemModal();
        });

        document.getElementById('cancelModal').addEventListener('click', () => {
            this.closeItemModal();
        });

        // Item form submission
        document.getElementById('itemForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveItem();
        });

        // Image preview
        document.getElementById('itemImageFile').addEventListener('change', (e) => {
            this.previewImage(e.target.files[0]);
        });

        // Delete modal buttons
        document.getElementById('confirmDelete').addEventListener('click', () => {
            this.confirmDelete();
        });

        document.getElementById('cancelDelete').addEventListener('click', () => {
            this.closeDeleteModal();
        });

        // Search and filter
        document.getElementById('searchInput').addEventListener('input', (e) => {
            this.searchTerm = e.target.value.toLowerCase();
            this.renderMenuTable();
        });

        document.getElementById('categoryFilter').addEventListener('change', (e) => {
            this.currentFilter = e.target.value;
            this.renderMenuTable();
        });

        // Export/Import buttons
        document.getElementById('exportBtn').addEventListener('click', () => {
            this.exportMenu();
        });

        document.getElementById('importBtn').addEventListener('click', () => {
            document.getElementById('importFile').click();
        });

        document.getElementById('importFile').addEventListener('change', (e) => {
            this.importMenu(e.target.files[0]);
        });

        // Close modals on backdrop click
        document.getElementById('itemModal').addEventListener('click', (e) => {
            if (e.target.id === 'itemModal') {
                this.closeItemModal();
            }
        });

        // Orders management
        const orderStatusFilter = document.getElementById('orderStatusFilter');
        if (orderStatusFilter) {
            orderStatusFilter.addEventListener('change', () => {
                this.filterOrdersByStatus(orderStatusFilter.value);
            });
        }

        const refreshOrders = document.getElementById('refreshOrders');
        if (refreshOrders) {
            refreshOrders.addEventListener('click', () => {
                this.loadOrders();
            });
        }

        // Order details modal
        const closeOrderDetails = document.getElementById('closeOrderDetails');
        if (closeOrderDetails) {
            closeOrderDetails.addEventListener('click', () => {
                this.closeOrderDetailsModal();
            });
        }

        const closeOrderDetailsBtn = document.getElementById('closeOrderDetailsBtn');
        if (closeOrderDetailsBtn) {
            closeOrderDetailsBtn.addEventListener('click', () => {
                this.closeOrderDetailsModal();
            });
        }

        document.getElementById('deleteModal').addEventListener('click', (e) => {
            if (e.target.id === 'deleteModal') {
                this.closeDeleteModal();
            }
        });
    }

    // Display user info
    displayUserInfo() {
        const username = sessionStorage.getItem('adminUser');
        if (username) {
            document.getElementById('adminUser').textContent = username;
        }
    }

    // Render menu table
    renderMenuTable() {
        const tbody = document.getElementById('menuTableBody');
        const emptyState = document.getElementById('emptyState');

        // Filter items
        let filteredItems = this.menuItems;

        if (this.currentFilter !== 'all') {
            filteredItems = filteredItems.filter(item => item.category === this.currentFilter);
        }

        if (this.searchTerm) {
            filteredItems = filteredItems.filter(item => 
                item.name.toLowerCase().includes(this.searchTerm) ||
                (item.description && item.description.toLowerCase().includes(this.searchTerm))
            );
        }

        if (filteredItems.length === 0) {
            tbody.innerHTML = '';
            emptyState.classList.remove('hidden');
            return;
        }

        emptyState.classList.add('hidden');

        tbody.innerHTML = filteredItems.map(item => `
            <tr class="table-row-hover border-b">
                <td class="px-6 py-4">
                    <img src="${item.image || 'https://via.placeholder.com/100x100/cccccc/666666?text=No+Image'}" 
                         alt="${item.name}" 
                         class="table-image"
                         onerror="this.src='https://via.placeholder.com/100x100/cccccc/666666?text=No+Image'">
                </td>
                <td class="px-6 py-4 font-medium">${item.name}</td>
                <td class="px-6 py-4 text-gray-600 text-sm">${item.description || 'لا يوجد وصف'}</td>
                <td class="px-6 py-4 font-bold text-red-600">${item.price} درهم</td>
                <td class="px-6 py-4">
                    <span class="category-badge category-${item.category}">
                        ${this.getCategoryName(item.category)}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <div class="flex space-x-reverse space-x-2">
                        <button onclick="adminPanel.editItem(${item.id})" 
                                class="action-btn edit-btn" 
                                title="تعديل">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button onclick="adminPanel.deleteItem(${item.id})" 
                                class="action-btn delete-btn" 
                                title="حذف">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    // Get category name in Arabic
    getCategoryName(category) {
        const names = {
            appetizers: 'مقبلات',
            pasta: 'باستا',
            pizza: 'بيتزا',
            mains: 'أطباق رئيسية',
            desserts: 'حلويات',
            drinks: 'مشروبات'
        };
        return names[category] || category;
    }

    // Update statistics
    updateStats() {
        const stats = {
            total: this.menuItems.length,
            appetizers: this.menuItems.filter(item => item.category === 'appetizers').length,
            pasta: this.menuItems.filter(item => item.category === 'pasta').length,
            pizza: this.menuItems.filter(item => item.category === 'pizza').length
        };

        document.getElementById('totalItems').textContent = stats.total;
        document.getElementById('appetizersCount').textContent = stats.appetizers;
        document.getElementById('pastaCount').textContent = stats.pasta;
        document.getElementById('pizzaCount').textContent = stats.pizza;
    }

    // Preview image
    previewImage(file) {
        const preview = document.getElementById('imagePreview');
        const previewImg = document.getElementById('previewImg');
        
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                previewImg.src = e.target.result;
                preview.classList.remove('hidden');
            };
            reader.readAsDataURL(file);
        } else {
            preview.classList.add('hidden');
            previewImg.src = '';
        }
    }

    // Open add modal
    openAddModal() {
        this.editingItem = null;
        document.getElementById('modalTitle').textContent = 'إضافة صنف جديد';
        document.getElementById('itemForm').reset();
        document.getElementById('itemModal').classList.remove('hidden');
        
        // Add animation
        setTimeout(() => {
            document.querySelector('#itemModal .bg-white').classList.add('show');
        }, 10);
    }

    // Open edit modal
    editItem(id) {
        const item = this.menuItems.find(i => i.id === id);
        if (!item) return;

        this.editingItem = item;
        document.getElementById('modalTitle').textContent = 'تعديل الصنف';
        
        // Fill form with item data
        document.getElementById('itemName').value = item.name;
        document.getElementById('itemPrice').value = item.price;
        document.getElementById('itemCategory').value = item.category;
        document.getElementById('itemImage').value = item.image || '';
        document.getElementById('itemDescription').value = item.description || '';
        
        document.getElementById('itemModal').classList.remove('hidden');
        
        // Add animation
        setTimeout(() => {
            document.querySelector('#itemModal .bg-white').classList.add('show');
        }, 10);
    }

    // Close item modal
    closeItemModal() {
        document.querySelector('#itemModal .bg-white').classList.remove('show');
        setTimeout(() => {
            document.getElementById('itemModal').classList.add('hidden');
            document.getElementById('itemForm').reset();
            document.getElementById('imagePreview').classList.add('hidden');
            document.getElementById('previewImg').src = '';
            this.editingItem = null;
        }, 300);
    }

    // Save item (add or edit)
    async saveItem() {
        console.log('Saving item...');
        
        const imageFile = document.getElementById('itemImageFile').files[0];
        const imageUrl = document.getElementById('itemImage').value.trim();
        
        const formData = new FormData();
        formData.append('name', document.getElementById('itemName').value.trim());
        formData.append('price', parseFloat(document.getElementById('itemPrice').value));
        formData.append('category', document.getElementById('itemCategory').value);
        formData.append('description', document.getElementById('itemDescription').value.trim());
        
        // Add image file if selected, otherwise add image URL
        if (imageFile) {
            formData.append('image', imageFile);
        } else if (imageUrl) {
            formData.append('image', imageUrl);
        }

        console.log('Form data:', formData);

        // Validation
        const name = formData.get('name');
        const price = formData.get('price');
        const category = formData.get('category');
        
        if (!name || !price || !category) {
            console.error('Validation failed: missing required fields');
            this.showToast('يرجى ملء جميع الحقول المطلوبة', 'error');
            return;
        }

        if (parseFloat(price) <= 0) {
            console.error('Validation failed: invalid price');
            this.showToast('السعر يجب أن يكون أكبر من صفر', 'error');
            return;
        }

        try {
            let response;
            const url = this.editingItem ? 
                `http://localhost:3002/api/menu/${this.editingItem.id}` : 
                'http://localhost:3002/api/menu';
            const method = this.editingItem ? 'PUT' : 'POST';
            
            console.log(`Sending ${method} request to:`, url);
            
            response = await fetch(url, {
                method: method,
                body: formData // Don't set Content-Type header for FormData
            });

            console.log('Save response status:', response.status);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            console.log('Save response data:', result);
            
            if (result.success) {
                // Reload menu items from API
                await this.loadMenuItems();
                this.renderMenuTable();
                this.updateStats();
                this.closeItemModal();
                
                if (this.editingItem) {
                    this.showToast('تم تحديث الصنف بنجاح', 'success');
                } else {
                    this.showToast('تم إضافة الصنف بنجاح', 'success');
                }
            } else {
                console.error('Save failed:', result.message);
                this.showToast(result.message || 'حدث خطأ', 'error');
            }
        } catch (error) {
            console.error('Error saving item:', error);
            // Fallback to localStorage if API is not available
            console.log('Using fallback to localStorage...');
            
            if (this.editingItem) {
                const index = this.menuItems.findIndex(i => i.id === this.editingItem.id);
                if (index !== -1) {
                    this.menuItems[index] = { ...this.editingItem, ...formData };
                    this.showToast('تم تحديث الصنف بنجاح', 'success');
                }
            } else {
                const newItem = {
                    id: Date.now(),
                    ...formData
                };
                this.menuItems.push(newItem);
                this.showToast('تم إضافة الصنف بنجاح', 'success');
            }
            
            this.saveMenuItems();
            this.renderMenuTable();
            this.updateStats();
            this.closeItemModal();
        }
    }

    // Delete item
    deleteItem(id) {
        this.deleteItemId = id;
        document.getElementById('deleteModal').classList.remove('hidden');
    }

    // Confirm delete
    async confirmDelete() {
        if (this.deleteItemId) {
            try {
                const response = await fetch(`http://localhost:3002/api/menu/${this.deleteItemId}`, {
                    method: 'DELETE'
                });
                
                const result = await response.json();
                
                if (result.success) {
                    // Reload menu items from API
                    await this.loadMenuItems();
                    this.renderMenuTable();
                    this.updateStats();
                    this.showToast('تم حذف الصنف بنجاح', 'success');
                } else {
                    this.showToast(result.message || 'حدث خطأ في الحذف', 'error');
                }
            } catch (error) {
                console.error('Error deleting item:', error);
                // Fallback to localStorage if API is not available
                this.menuItems = this.menuItems.filter(item => item.id !== this.deleteItemId);
                this.saveMenuItems();
                this.renderMenuTable();
                this.updateStats();
                this.showToast('تم حذف الصنف بنجاح', 'success');
            }
            
            this.closeDeleteModal();
        }
    }

    // Close delete modal
    closeDeleteModal() {
        document.getElementById('deleteModal').classList.add('hidden');
        this.deleteItemId = null;
    }

    // Export menu
    exportMenu() {
        const dataStr = JSON.stringify(this.menuItems, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = `restaurant-menu-${new Date().toISOString().split('T')[0]}.json`;
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
        
        this.showToast('تم تصدير القائمة بنجاح', 'success');
    }

    // Import menu
    importMenu(file) {
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const imported = JSON.parse(e.target.result);
                
                if (Array.isArray(imported)) {
                    // Validate imported data
                    const valid = imported.every(item => 
                        item.name && 
                        typeof item.price === 'number' && 
                        item.category
                    );
                    
                    if (valid) {
                        this.menuItems = imported;
                        this.saveMenuItems();
                        this.renderMenuTable();
                        this.updateStats();
                        this.showToast('تم استيراد القائمة بنجاح', 'success');
                    } else {
                        this.showToast('ملف غير صالح: البيانات غير مكتملة', 'error');
                    }
                } else {
                    this.showToast('ملف غير صالح: يجب أن يكون مصفوفة', 'error');
                }
            } catch (error) {
                this.showToast('خطأ في قراءة الملف', 'error');
            }
        };
        
        reader.readAsText(file);
        
        // Reset file input
        document.getElementById('importFile').value = '';
    }

    // Logout
    logout() {
        sessionStorage.removeItem('adminLoggedIn');
        sessionStorage.removeItem('adminUser');
        window.location.href = 'index.html';
    }

    // Show toast notification
    showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <div class="flex items-center">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'} ml-2"></i>
                <span>${message}</span>
            </div>
        `;
        
        document.body.appendChild(toast);
        
        // Show toast
        setTimeout(() => {
            toast.classList.add('show');
        }, 100);
        
        // Hide and remove after 3 seconds
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                if (document.body.contains(toast)) {
                    document.body.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }
}

// Initialize admin panel
let adminPanel;
document.addEventListener('DOMContentLoaded', async () => {
    adminPanel = new AdminPanel();
    // Export for global access after initialization
    window.adminPanel = adminPanel;
});
