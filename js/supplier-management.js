// Advanced Supplier Management and Procurement System
class SupplierManagementSystem {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.wsUrl = options.wsUrl || 'ws://localhost:3005/suppliers';
        this.suppliers = [];
        this.purchaseOrders = [];
        this.procurementData = {};
        this.costAnalysis = {};
        this.activityTimeline = [];
        this.filters = {
            supplierStatus: 'all',
            orderStatus: 'all'
        };
        this.charts = {};
        this.init();
    }

    init() {
        this.loadSupplierData();
        this.initializeCharts();
        this.setupEventListeners();
        this.startRealTimeUpdates();
        this.calculateStats();
    }

    async loadSupplierData() {
        try {
            const response = await fetch(`${this.apiUrl}/supplier-management`);
            const result = await response.json();
            
            if (result.success) {
                this.suppliers = result.data.suppliers;
                this.purchaseOrders = result.data.purchaseOrders;
                this.procurementData = result.data.procurementData;
                this.costAnalysis = result.data.costAnalysis;
                this.activityTimeline = result.data.activityTimeline;
            } else {
                this.generateMockData();
            }
            
            this.renderSuppliers();
            this.renderPurchaseOrders();
            this.renderActivityTimeline();
            this.updateCostAnalysis();
            this.updateStats();
        } catch (error) {
            console.error('Failed to load supplier data:', error);
            this.generateMockData();
            this.renderSuppliers();
            this.renderPurchaseOrders();
            this.renderActivityTimeline();
            this.updateCostAnalysis();
            this.updateStats();
        }
    }

    generateMockData() {
        this.suppliers = [
            {
                id: 1,
                companyName: 'شركة الأغذية الممتازة',
                contactName: 'أحمد خالد',
                email: 'ahmed@premiumfood.com',
                phone: '0501234567',
                address: 'الرياض، حي النخيل',
                category: 'food',
                status: 'active',
                rating: 4.8,
                totalOrders: 45,
                totalSpent: 125000,
                avgDeliveryTime: 2,
                qualityScore: 95,
                performance: 'excellent',
                contractExpiry: new Date('2024-12-31'),
                paymentTerms: 'NET 30',
                notes: 'مورد موثوق للمنتجات الطازجة',
                products: ['خضروات طازجة', 'فواكه', 'لحوم', 'أسماك'],
                certifications: ['ISO 9001', 'HACCP', 'Organic']
            },
            {
                id: 2,
                companyName: 'المشروبات المتحدة',
                contactName: 'محمد سالم',
                email: 'mohammed@unitedbeverages.com',
                phone: '0501234568',
                address: 'جدة، حي الروضة',
                category: 'beverage',
                status: 'active',
                rating: 4.5,
                totalOrders: 32,
                totalSpent: 68000,
                avgDeliveryTime: 3,
                qualityScore: 88,
                performance: 'good',
                contractExpiry: new Date('2024-09-30'),
                paymentTerms: 'NET 15',
                notes: 'متخصص في المشروبات الباردة والساخنة',
                products: ['عصائر طبيعية', 'قهوة', 'شاي', 'مشروبات غازية'],
                certifications: ['ISO 22000', 'FDA']
            },
            {
                id: 3,
                companyName: 'معدات المطاعم المتقدمة',
                contactName: 'عبدالله أحمد',
                email: 'abdullah@advancedequipment.com',
                phone: '0501234569',
                address: 'الدمام، حي الشاطئ',
                category: 'equipment',
                status: 'pending',
                rating: 4.2,
                totalOrders: 8,
                totalSpent: 35000,
                avgDeliveryTime: 7,
                qualityScore: 82,
                performance: 'average',
                contractExpiry: new Date('2024-06-30'),
                paymentTerms: 'NET 45',
                notes: 'معدات مطبخ عالية الجودة',
                products: ['أفران', 'ثلاجات', 'مواقد', 'خلاطات'],
                certifications: ['CE', 'UL']
            },
            {
                id: 4,
                companyName: 'التغليف الحديث',
                contactName: 'سارة محمود',
                email: 'sara@modernpackaging.com',
                phone: '0501234570',
                address: 'مكة المكرمة، حي العزيزية',
                category: 'packaging',
                status: 'active',
                rating: 4.6,
                totalOrders: 28,
                totalSpent: 22000,
                avgDeliveryTime: 2,
                qualityScore: 90,
                performance: 'good',
                contractExpiry: new Date('2024-11-30'),
                paymentTerms: 'NET 30',
                notes: 'مواد تغليف صديقة للبيئة',
                products: ['أكياس ورقية', 'علب بلاستيك', 'أغطية', 'أطباق'],
                certifications: ['FSC', 'BPA Free']
            },
            {
                id: 5,
                companyName: 'النظافة والصحة',
                contactName: 'فاطمة علي',
                email: 'fatima@cleanhealth.com',
                phone: '0501234571',
                address: 'المدينة المنورة، حي القبلاء',
                category: 'cleaning',
                status: 'inactive',
                rating: 3.8,
                totalOrders: 15,
                totalSpent: 12000,
                avgDeliveryTime: 4,
                qualityScore: 75,
                performance: 'poor',
                contractExpiry: new Date('2024-03-31'),
                paymentTerms: 'NET 60',
                notes: 'منظفات ومواد صحية',
                products: ['منظفات', 'معقمات', 'قفازات', 'أقنعة'],
                certifications: ['EPA', 'Green Seal']
            },
            {
                id: 6,
                companyName: 'منتجات الألبان الطبيعية',
                contactName: 'خالد عمر',
                email: 'khalid@naturaldairy.com',
                phone: '0501234572',
                address: 'القصيم، حي الناصرية',
                category: 'food',
                status: 'active',
                rating: 4.7,
                totalOrders: 38,
                totalSpent: 56000,
                avgDeliveryTime: 1,
                qualityScore: 92,
                performance: 'excellent',
                contractExpiry: new Date('2024-10-31'),
                paymentTerms: 'NET 7',
                notes: 'ألبان ومنتجات ألبان طازجة',
                products: ['حليب', 'جبن', 'زبادي', 'قشطة'],
                certifications: ['Organic', 'Halal', 'ISO 9001']
            }
        ];

        // Generate purchase orders
        this.purchaseOrders = this.generatePurchaseOrders();

        // Generate procurement data
        this.procurementData = {
            monthlySpending: [45000, 52000, 48000, 61000, 58000, 67000, 72000, 69000, 75000, 71000, 68000, 78000],
            categorySpending: {
                food: 450000,
                beverage: 180000,
                equipment: 120000,
                packaging: 45000,
                cleaning: 25000
            },
            supplierPerformance: {
                excellent: 2,
                good: 3,
                average: 1,
                poor: 0
            }
        };

        // Generate cost analysis
        this.costAnalysis = {
            materialCost: 650000,
            shippingCost: 45000,
            taxesCost: 28000,
            otherCost: 12000,
            totalCost: 735000
        };

        // Generate activity timeline
        this.activityTimeline = this.generateActivityTimeline();
    }

    generatePurchaseOrders() {
        const statuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
        const priorities = ['low', 'medium', 'high', 'urgent'];
        const orders = [];

        for (let i = 1; i <= 12; i++) {
            const supplier = this.suppliers[Math.floor(Math.random() * this.suppliers.length)];
            const status = statuses[Math.floor(Math.random() * statuses.length)];
            const priority = priorities[Math.floor(Math.random() * priorities.length)];
            const orderDate = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000);
            const expectedDelivery = new Date(orderDate.getTime() + Math.random() * 14 * 24 * 60 * 60 * 1000);
            
            orders.push({
                id: i,
                orderNumber: `PO-${String(i).padStart(4, '0')}`,
                supplierId: supplier.id,
                supplierName: supplier.companyName,
                status: status,
                priority: priority,
                orderDate: orderDate,
                expectedDelivery: expectedDelivery,
                actualDelivery: status === 'delivered' ? new Date(expectedDelivery.getTime() - Math.random() * 3 * 24 * 60 * 60 * 1000) : null,
                totalAmount: Math.floor(Math.random() * 20000) + 5000,
                items: [
                    { name: 'منتج أ', quantity: 10, unitPrice: 500 },
                    { name: 'منتج ب', quantity: 20, unitPrice: 300 },
                    { name: 'منتج ج', quantity: 15, unitPrice: 400 }
                ],
                notes: 'طلب عاجل للمطبخ الرئيسي',
                createdBy: 'المدير',
                approvedBy: status !== 'pending' ? 'المدير المالي' : null
            });
        }

        return orders;
    }

    generateActivityTimeline() {
        const activities = [
            {
                id: 1,
                type: 'order_created',
                title: 'إنشاء أمر شراء جديد',
                description: 'تم إنشاء أمر شراء PO-0012 من شركة الأغذية الممتازة',
                timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
                icon: 'fa-plus',
                color: 'text-blue-600'
            },
            {
                id: 2,
                type: 'order_delivered',
                title: 'تسليم الطلب',
                description: 'تم تسليم أمر الشراء PO-0010 بنجاح',
                timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
                icon: 'fa-check',
                color: 'text-green-600'
            },
            {
                id: 3,
                type: 'supplier_added',
                title: 'إضافة مورد جديد',
                description: 'تم إضافة مورد جديد: منتجات الألبان الطبيعية',
                timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
                icon: 'fa-user-plus',
                color: 'text-purple-600'
            },
            {
                id: 4,
                type: 'payment_processed',
                title: 'معالجة الدفع',
                description: 'تم معالجة دفع بقيمة 15,000 ريال للمشروبات المتحدة',
                timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000),
                icon: 'fa-money-bill',
                color: 'text-orange-600'
            },
            {
                id: 5,
                type: 'quality_check',
                title: 'فحص الجودة',
                description: 'تم اجتياز فحص الجودة لشحنة من شركة الأغذية الممتازة',
                timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000),
                icon: 'fa-clipboard-check',
                color: 'text-green-600'
            }
        ];

        return activities.sort((a, b) => b.timestamp - a.timestamp);
    }

    renderSuppliers() {
        const container = document.getElementById('suppliersGrid');
        if (!container) return;
        
        let filteredSuppliers = this.filterSuppliers();
        
        if (filteredSuppliers.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">لا توجد موردين مطابقين</p>';
            return;
        }
        
        container.innerHTML = filteredSuppliers.map(supplier => this.createSupplierCard(supplier)).join('');
    }

    filterSuppliers() {
        if (this.filters.supplierStatus === 'all') {
            return this.suppliers;
        }
        return this.suppliers.filter(supplier => supplier.status === this.filters.supplierStatus);
    }

    createSupplierCard(supplier) {
        const statusClass = `status-${supplier.status}`;
        const performanceClass = `performance-${supplier.performance}`;
        const categoryClass = `category-${supplier.category}`;
        
        return `
            <div class="supplier-card fade-in">
                <div class="flex justify-between items-start mb-4">
                    <div>
                        <h3 class="font-bold text-lg">${supplier.companyName}</h3>
                        <p class="text-sm text-gray-600">${supplier.contactName}</p>
                        <span class="category-badge ${categoryClass}">${this.getCategoryText(supplier.category)}</span>
                    </div>
                    <span class="status-badge ${statusClass}">${this.getStatusText(supplier.status)}</span>
                </div>
                
                <div class="grid grid-cols-2 gap-3 mb-4">
                    <div class="text-center p-2 bg-gray-50 rounded">
                        <p class="text-xs text-gray-500">الطلبات</p>
                        <p class="font-bold text-blue-600">${supplier.totalOrders}</p>
                    </div>
                    <div class="text-center p-2 bg-gray-50 rounded">
                        <p class="text-xs text-gray-500">إجمالي الإنفاق</p>
                        <p class="font-bold text-green-600">${supplier.totalSpent.toLocaleString()} ر.س</p>
                    </div>
                </div>
                
                <div class="mb-4">
                    <div class="flex justify-between items-center mb-2">
                        <span class="text-sm font-medium">التقييم العام</span>
                        <div class="flex items-center">
                            <i class="fas fa-star text-yellow-500 ml-1"></i>
                            <span class="font-bold">${supplier.rating}</span>
                        </div>
                    </div>
                    <div class="w-full bg-gray-200 rounded-full h-2">
                        <div class="bg-gradient-to-r from-yellow-400 to-yellow-600 h-2 rounded-full" 
                             style="width: ${(supplier.rating / 5) * 100}%"></div>
                    </div>
                </div>
                
                <div class="mb-4">
                    <p class="text-sm font-semibold text-gray-700 mb-2">الأداء:</p>
                    <div class="grid grid-cols-2 gap-2 text-xs">
                        <div class="flex justify-between">
                            <span>جودة:</span>
                            <span class="font-bold">${supplier.qualityScore}%</span>
                        </div>
                        <div class="flex justify-between">
                            <span>تسليم:</span>
                            <span class="font-bold">${supplier.avgDeliveryTime} يوم</span>
                        </div>
                    </div>
                    <div class="mt-2">
                        <span class="performance-indicator ${performanceClass}">${this.getPerformanceText(supplier.performance)}</span>
                    </div>
                </div>
                
                <div class="mb-4">
                    <p class="text-sm font-semibold text-gray-700 mb-2">المنتجات الرئيسية:</p>
                    <div class="flex flex-wrap gap-1">
                        ${supplier.products.slice(0, 3).map(product => `
                            <span class="bg-purple-100 text-purple-700 px-2 py-1 rounded text-xs">${product}</span>
                        `).join('')}
                    </div>
                </div>
                
                <div class="flex gap-2">
                    <button onclick="supplierSystem.viewSupplierDetails(${supplier.id})" class="flex-1 bg-blue-600 text-white py-2 rounded text-sm hover:bg-blue-700 transition">
                        <i class="fas fa-eye ml-1"></i>
                        تفاصيل
                    </button>
                    <button onclick="supplierSystem.createOrderForSupplier(${supplier.id})" class="flex-1 bg-green-600 text-white py-2 rounded text-sm hover:bg-green-700 transition">
                        <i class="fas fa-shopping-cart ml-1"></i>
                        طلب
                    </button>
                </div>
            </div>
        `;
    }

    getCategoryText(category) {
        const categories = {
            'food': 'مواد غذائية',
            'beverage': 'مشروبات',
            'equipment': 'معدات',
            'packaging': 'تغليف',
            'cleaning': 'تنظيف'
        };
        return categories[category] || category;
    }

    getStatusText(status) {
        const statuses = {
            'active': 'نشط',
            'inactive': 'غير نشط',
            'pending': 'تحت المراجعة',
            'blacklisted': 'مدرج في القائمة السوداء'
        };
        return statuses[status] || status;
    }

    getPerformanceText(performance) {
        const performances = {
            'excellent': 'ممتاز',
            'good': 'جيد',
            'average': 'متوسط',
            'poor': 'ضعيف'
        };
        return performances[performance] || performance;
    }

    renderPurchaseOrders() {
        const container = document.getElementById('ordersList');
        if (!container) return;
        
        let filteredOrders = this.filterOrders();
        
        if (filteredOrders.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-4">لا توجد طلبات مطابقة</p>';
            return;
        }
        
        container.innerHTML = filteredOrders.map(order => this.createOrderCard(order)).join('');
    }

    filterOrders() {
        if (this.filters.orderStatus === 'all') {
            return this.purchaseOrders;
        }
        return this.purchaseOrders.filter(order => order.status === this.filters.orderStatus);
    }

    createOrderCard(order) {
        const priorityClass = `priority-${order.priority}`;
        const statusColor = order.status === 'delivered' ? 'text-green-600' :
                           order.status === 'shipped' ? 'text-blue-600' :
                           order.status === 'confirmed' ? 'text-purple-600' :
                           order.status === 'cancelled' ? 'text-red-600' :
                           'text-yellow-600';
        
        return `
            <div class="order-card slide-in">
                <div class="flex justify-between items-start mb-3">
                    <div>
                        <h4 class="font-bold text-lg">${order.orderNumber}</h4>
                        <p class="text-sm text-gray-600">${order.supplierName}</p>
                        <span class="priority-badge ${priorityClass}">${this.getPriorityText(order.priority)}</span>
                    </div>
                    <div class="text-left">
                        <p class="font-bold text-lg">${order.totalAmount.toLocaleString()} ر.س</p>
                        <span class="text-sm ${statusColor}">${this.getOrderStatusText(order.status)}</span>
                    </div>
                </div>
                
                <div class="grid grid-cols-3 gap-3 mb-3 text-sm">
                    <div>
                        <span class="text-gray-500">تاريخ الطلب:</span>
                        <span class="font-bold">${order.orderDate.toLocaleDateString('ar-SA')}</span>
                    </div>
                    <div>
                        <span class="text-gray-500">التسليم المتوقع:</span>
                        <span class="font-bold">${order.expectedDelivery.toLocaleDateString('ar-SA')}</span>
                    </div>
                    <div>
                        <span class="text-gray-500">العناصر:</span>
                        <span class="font-bold">${order.items.length}</span>
                    </div>
                </div>
                
                <div class="mb-3">
                    <p class="text-sm text-gray-600">${order.notes}</p>
                </div>
                
                <div class="flex gap-2">
                    <button onclick="supplierSystem.viewOrderDetails(${order.id})" class="flex-1 bg-blue-600 text-white py-1 rounded text-sm hover:bg-blue-700 transition">
                        <i class="fas fa-eye ml-1"></i>
                        عرض
                    </button>
                    ${order.status === 'pending' ? `
                        <button onclick="supplierSystem.approveOrder(${order.id})" class="flex-1 bg-green-600 text-white py-1 rounded text-sm hover:bg-green-700 transition">
                            <i class="fas fa-check ml-1"></i>
                            موافقة
                        </button>
                    ` : ''}
                    ${order.status === 'delivered' ? `
                        <button onclick="supplierSystem.recordReceipt(${order.id})" class="flex-1 bg-purple-600 text-white py-1 rounded text-sm hover:bg-purple-700 transition">
                            <i class="fas fa-clipboard-check ml-1"></i>
                            استلام
                        </button>
                    ` : ''}
                </div>
            </div>
        `;
    }

    getPriorityText(priority) {
        const priorities = {
            'urgent': 'عاجلة',
            'high': 'عالية',
            'medium': 'متوسطة',
            'low': 'منخفضة'
        };
        return priorities[priority] || priority;
    }

    getOrderStatusText(status) {
        const statuses = {
            'pending': 'معلق',
            'confirmed': 'مؤكد',
            'shipped': 'تم الشحن',
            'delivered': 'تم التسليم',
            'cancelled': 'ملغي'
        };
        return statuses[status] || status;
    }

    renderActivityTimeline() {
        const container = document.getElementById('activityTimeline');
        if (!container) return;
        
        if (this.activityTimeline.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-4">لا يوجد نشاط حديث</p>';
            return;
        }
        
        container.innerHTML = this.activityTimeline.map(activity => this.createTimelineItem(activity)).join('');
    }

    createTimelineItem(activity) {
        return `
            <div class="timeline-item">
                <div class="flex items-start">
                    <i class="fas ${activity.icon} ${activity.color} ml-3 mt-1"></i>
                    <div class="flex-1">
                        <h4 class="font-semibold">${activity.title}</h4>
                        <p class="text-sm text-gray-600">${activity.description}</p>
                        <p class="text-xs text-gray-500 mt-1">${this.formatRelativeTime(activity.timestamp)}</p>
                    </div>
                </div>
            </div>
        `;
    }

    updateCostAnalysis() {
        document.getElementById('materialCost').textContent = this.costAnalysis.materialCost.toLocaleString() + ' ر.س';
        document.getElementById('shippingCost').textContent = this.costAnalysis.shippingCost.toLocaleString() + ' ر.س';
        document.getElementById('taxesCost').textContent = this.costAnalysis.taxesCost.toLocaleString() + ' ر.س';
        document.getElementById('otherCost').textContent = this.costAnalysis.otherCost.toLocaleString() + ' ر.س';
        document.getElementById('totalCost').textContent = this.costAnalysis.totalCost.toLocaleString() + ' ر.س';
    }

    initializeCharts() {
        this.initializeProcurementChart();
    }

    initializeProcurementChart() {
        const ctx = document.getElementById('procurementChart');
        if (!ctx) return;
        
        const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
        
        this.charts.procurement = new Chart(ctx, {
            type: 'line',
            data: {
                labels: months,
                datasets: [
                    {
                        label: 'المواد الغذائية',
                        data: this.procurementData.monthlySpending.map(val => val * 0.6),
                        borderColor: '#dc2626',
                        backgroundColor: 'rgba(220, 38, 38, 0.1)',
                        tension: 0.4
                    },
                    {
                        label: 'المشروبات',
                        data: this.procurementData.monthlySpending.map(val => val * 0.25),
                        borderColor: '#2563eb',
                        backgroundColor: 'rgba(37, 99, 235, 0.1)',
                        tension: 0.4
                    },
                    {
                        label: 'المعدات',
                        data: this.procurementData.monthlySpending.map(val => val * 0.15),
                        borderColor: '#7c3aed',
                        backgroundColor: 'rgba(124, 58, 237, 0.1)',
                        tension: 0.4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            display: false
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    }

    updateStats() {
        const totalSuppliers = this.suppliers.length;
        const activeOrders = this.purchaseOrders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled').length;
        const totalPurchases = this.costAnalysis.totalCost;
        const avgCost = totalPurchases / this.purchaseOrders.length;
        
        document.getElementById('totalSuppliers').textContent = totalSuppliers;
        document.getElementById('activeOrders').textContent = activeOrders;
        document.getElementById('totalPurchases').textContent = totalPurchases.toLocaleString();
        document.getElementById('avgCost').textContent = Math.round(avgCost).toLocaleString();
        
        // Update analytics
        const topCategory = Object.keys(this.procurementData.categorySpending).reduce((a, b) => 
            this.procurementData.categorySpending[a] > this.procurementData.categorySpending[b] ? a : b
        );
        const topSupplier = this.suppliers.reduce((a, b) => a.totalSpent > b.totalSpent ? a : b);
        
        document.getElementById('topCategory').textContent = this.getCategoryText(topCategory);
        document.getElementById('topSupplier').textContent = topSupplier.companyName;
    }

    // Action methods
    filterSuppliers(status) {
        this.filters.supplierStatus = status;
        this.renderSuppliers();
        
        // Update filter UI
        document.querySelectorAll('.filter-chip').forEach(chip => {
            chip.classList.remove('active');
        });
        event.target.classList.add('active');
    }

    filterOrders(status) {
        this.filters.orderStatus = status;
        this.renderPurchaseOrders();
        
        // Update filter UI
        document.querySelectorAll('.filter-chip').forEach(chip => {
            chip.classList.remove('active');
        });
        event.target.classList.add('active');
    }

    showAddSupplierModal() {
        document.getElementById('addSupplierModal').classList.remove('hidden');
    }

    closeAddSupplierModal() {
        document.getElementById('addSupplierModal').classList.add('hidden');
        document.getElementById('addSupplierForm').reset();
    }

    async addNewSupplier(formData) {
        try {
            const response = await fetch(`${this.apiUrl}/suppliers`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.suppliers.push(result.data);
                this.renderSuppliers();
                this.updateStats();
                this.closeAddSupplierModal();
                this.showNotification('تمت إضافة المورد بنجاح', 'success');
            } else {
                this.showNotification('فشل إضافة المورد', 'error');
            }
        } catch (error) {
            console.error('Add supplier error:', error);
            this.showNotification('حدث خطأ أثناء إضافة المورد', 'error');
        }
    }

    createPurchaseOrder() {
        this.showCreateOrderModal();
    }

    showCreateOrderModal() {
        const modal = document.getElementById('createOrderModal');
        const supplierSelect = modal.querySelector('select[name="supplierId"]');
        
        // Populate supplier options
        supplierSelect.innerHTML = '<option value="">اختر المورد</option>' +
            this.suppliers.filter(s => s.status === 'active').map(supplier => 
                `<option value="${supplier.id}">${supplier.companyName}</option>`
            ).join('');
        
        modal.classList.remove('hidden');
    }

    closeCreateOrderModal() {
        document.getElementById('createOrderModal').classList.add('hidden');
        document.getElementById('createOrderForm').reset();
    }

    addOrderItem() {
        const container = document.getElementById('orderItems');
        const itemDiv = document.createElement('div');
        itemDiv.className = 'grid grid-cols-3 gap-2';
        itemDiv.innerHTML = `
            <input type="text" placeholder="اسم المنتج" class="p-2 border border-gray-300 rounded">
            <input type="number" placeholder="الكمية" class="p-2 border border-gray-300 rounded">
            <input type="number" placeholder="السعر" class="p-2 border border-gray-300 rounded">
        `;
        container.appendChild(itemDiv);
    }

    async createNewOrder(formData) {
        try {
            const response = await fetch(`${this.apiUrl}/purchase-orders`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.purchaseOrders.push(result.data);
                this.renderPurchaseOrders();
                this.updateStats();
                this.closeCreateOrderModal();
                this.showNotification('تم إنشاء أمر الشراء بنجاح', 'success');
            } else {
                this.showNotification('فشل إنشاء أمر الشراء', 'error');
            }
        } catch (error) {
            console.error('Create order error:', error);
            this.showNotification('حدث خطأ أثناء إنشاء أمر الشراء', 'error');
        }
    }

    viewSupplierDetails(supplierId) {
        const supplier = this.suppliers.find(s => s.id === supplierId);
        if (!supplier) return;
        
        console.log('View supplier details:', supplier);
        this.showNotification(`عرض تفاصيل: ${supplier.companyName}`, 'info');
    }

    createOrderForSupplier(supplierId) {
        const supplier = this.suppliers.find(s => s.id === supplierId);
        if (!supplier) return;
        
        this.showCreateOrderModal();
        // Pre-select the supplier
        const supplierSelect = document.querySelector('select[name="supplierId"]');
        supplierSelect.value = supplierId;
        
        this.showNotification(`إنشاء طلب جديد لـ: ${supplier.companyName}`, 'info');
    }

    viewOrderDetails(orderId) {
        const order = this.purchaseOrders.find(o => o.id === orderId);
        if (!order) return;
        
        console.log('View order details:', order);
        this.showNotification(`عرض تفاصيل الطلب: ${order.orderNumber}`, 'info');
    }

    approveOrder(orderId) {
        const order = this.purchaseOrders.find(o => o.id === orderId);
        if (!order) return;
        
        order.status = 'confirmed';
        order.approvedBy = 'المدير المالي';
        
        this.renderPurchaseOrders();
        this.showNotification(`تمت الموافقة على الطلب: ${order.orderNumber}`, 'success');
    }

    recordReceipt(orderId) {
        const order = this.purchaseOrders.find(o => o.id === orderId);
        if (!order) return;
        
        console.log('Record receipt for order:', order);
        this.showNotification(`تسجيل الاستلام للطلب: ${order.orderNumber}`, 'info');
    }

    exportProcurementReport() {
        console.log('Export procurement report');
        this.showNotification('جاري تصدير تقرير المشتريات...', 'info');
    }

    setupEventListeners() {
        // Add supplier form submission
        const supplierForm = document.getElementById('addSupplierForm');
        if (supplierForm) {
            supplierForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const formData = new FormData(supplierForm);
                const data = Object.fromEntries(formData);
                this.addNewSupplier(data);
            });
        }
        
        // Create order form submission
        const orderForm = document.getElementById('createOrderForm');
        if (orderForm) {
            orderForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const formData = new FormData(orderForm);
                const data = Object.fromEntries(formData);
                this.createNewOrder(data);
            });
        }
    }

    startRealTimeUpdates() {
        // Update orders every minute
        setInterval(() => {
            this.renderPurchaseOrders();
        }, 60000);
        
        // Refresh supplier data every 5 minutes
        setInterval(() => {
            this.loadSupplierData();
        }, 300000);
    }

    // Utility methods
    formatRelativeTime(date) {
        const now = new Date();
        const diff = now - date;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);
        
        if (minutes < 60) {
            return `منذ ${minutes} دقيقة`;
        } else if (hours < 24) {
            return `منذ ${hours} ساعة`;
        } else {
            return `منذ ${days} يوم`;
        }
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
}

// Initialize supplier management system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.supplierSystem = new SupplierManagementSystem();
});

// Make supplierSystem globally accessible
window.supplierSystem = supplierSystem;
