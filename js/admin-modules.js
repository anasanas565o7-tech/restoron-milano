// Advanced Admin Modules for Milano Restaurant Management System

class AdminModules {
    constructor() {
        this.inventory = new InventoryManager();
        this.employees = new EmployeeManager();
        this.customers = new CustomerManager();
        this.reports = new ReportsManager();
        this.settings = new SettingsManager();
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadData();
        this.setupRealTimeUpdates();
    }

    setupEventListeners() {
        // Inventory events
        document.addEventListener('inventory:add', (e) => this.inventory.addItem(e.detail));
        document.addEventListener('inventory:update', (e) => this.inventory.updateItem(e.detail));
        document.addEventListener('inventory:delete', (e) => this.inventory.deleteItem(e.detail));

        // Employee events
        document.addEventListener('employee:add', (e) => this.employees.addEmployee(e.detail));
        document.addEventListener('employee:update', (e) => this.employees.updateEmployee(e.detail));
        document.addEventListener('employee:delete', (e) => this.employees.deleteEmployee(e.detail));

        // Customer events
        document.addEventListener('customer:view', (e) => this.customers.viewCustomer(e.detail));
        document.addEventListener('customer:update', (e) => this.customers.updateCustomer(e.detail));

        // Report events
        document.addEventListener('report:generate', (e) => this.reports.generateReport(e.detail));

        // Settings events
        document.addEventListener('settings:save', (e) => this.settings.saveSettings(e.detail));
    }

    loadData() {
        this.inventory.loadItems();
        this.employees.loadEmployees();
        this.customers.loadCustomers();
        this.settings.loadSettings();
    }

    setupRealTimeUpdates() {
        // Simulate real-time updates
        setInterval(() => {
            this.inventory.checkLowStock();
            this.reports.updateStats();
        }, 30000); // Update every 30 seconds
    }
}

// Inventory Management
class InventoryManager {
    constructor() {
        this.items = [];
        this.lowStockThreshold = 30;
    }

    loadItems() {
        const stored = localStorage.getItem('milanoInventory');
        if (stored) {
            this.items = JSON.parse(stored);
        } else {
            this.items = this.getDefaultItems();
            this.saveItems();
        }
        this.renderItems();
    }

    getDefaultItems() {
        return [
            { id: 1, name: 'طحين', quantity: 250, unit: 'كجم', minStock: 50, status: 'متوفر', category: 'مواد أساسية' },
            { id: 2, name: 'جبنة موزاريلا', quantity: 45, unit: 'كجم', minStock: 30, status: 'منخفض', category: 'منتجات ألبان' },
            { id: 3, name: 'صلصة طماطم', quantity: 120, unit: 'لتر', minStock: 40, status: 'متوفر', category: 'صلصات' },
            { id: 4, name: 'زيت زيتون', quantity: 80, unit: 'لتر', minStock: 25, status: 'متوفر', category: 'زيوت' },
            { id: 5, name: 'خضروات طازجة', quantity: 60, unit: 'كجم', minStock: 20, status: 'متوفر', category: 'خضروات' }
        ];
    }

    saveItems() {
        localStorage.setItem('milanoInventory', JSON.stringify(this.items));
    }

    renderItems() {
        const tbody = document.querySelector('#inventory tbody');
        if (!tbody) return;

        tbody.innerHTML = this.items.map(item => `
            <tr>
                <td class="px-6 py-4">${item.name}</td>
                <td class="px-6 py-4">${item.quantity}</td>
                <td class="px-6 py-4">${item.unit}</td>
                <td class="px-6 py-4">${item.minStock}</td>
                <td class="px-6 py-4">
                    <span class="${item.status === 'متوفر' ? 'text-green-600' : 'text-yellow-600'}">
                        ${item.status}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <button class="text-blue-600 hover:text-blue-900 ml-2" onclick="adminModules.inventory.editItem(${item.id})">
                        تعديل
                    </button>
                    <button class="text-red-600 hover:text-red-900" onclick="adminModules.inventory.deleteItem(${item.id})">
                        حذف
                    </button>
                </td>
            </tr>
        `).join('');
    }

    addItem(itemData) {
        const newItem = {
            id: Date.now(),
            ...itemData,
            status: itemData.quantity >= itemData.minStock ? 'متوفر' : 'منخفض'
        };
        this.items.push(newItem);
        this.saveItems();
        this.renderItems();
        this.showNotification('تم إضافة المادة بنجاح', 'success');
    }

    updateItem(id, updates) {
        const index = this.items.findIndex(item => item.id === id);
        if (index !== -1) {
            this.items[index] = {
                ...this.items[index],
                ...updates,
                status: updates.quantity >= updates.minStock ? 'متوفر' : 'منخفض'
            };
            this.saveItems();
            this.renderItems();
            this.showNotification('تم تحديث المادة بنجاح', 'success');
        }
    }

    deleteItem(id) {
        if (confirm('هل أنت متأكد من حذف هذه المادة؟')) {
            this.items = this.items.filter(item => item.id !== id);
            this.saveItems();
            this.renderItems();
            this.showNotification('تم حذف المادة بنجاح', 'success');
        }
    }

    checkLowStock() {
        const lowStockItems = this.items.filter(item => item.quantity <= item.minStock);
        if (lowStockItems.length > 0) {
            this.showNotification(`تنبيه: ${lowStockItems.length} مواد منخفضة في المخزون`, 'warning');
        }
    }

    showNotification(message, type) {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check' : 'exclamation-triangle'} ml-2"></i>
            ${message}
        `;
        
        // Add to page
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

// Employee Management
class EmployeeManager {
    constructor() {
        this.employees = [];
    }

    loadEmployees() {
        const stored = localStorage.getItem('milanoEmployees');
        if (stored) {
            this.employees = JSON.parse(stored);
        } else {
            this.employees = this.getDefaultEmployees();
            this.saveEmployees();
        }
        this.renderEmployees();
    }

    getDefaultEmployees() {
        return [
            { id: 1, name: 'أحمد محمد', position: 'طباخ رئيسي', department: 'المطبخ', phone: '+212 6 12 34 56 78', status: 'نشط', salary: '8000 درهم', joinDate: '2023-01-15' },
            { id: 2, name: 'فاطمة علي', position: 'نادلة', department: 'خدمة العملاء', phone: '+212 6 23 45 67 89', status: 'نشط', salary: '4500 درهم', joinDate: '2023-03-20' },
            { id: 3, name: 'عمر خالد', position: 'مدير المطعم', department: 'الإدارة', phone: '+212 6 34 56 78 90', status: 'نشط', salary: '12000 درهم', joinDate: '2022-06-10' }
        ];
    }

    saveEmployees() {
        localStorage.setItem('milanoEmployees', JSON.stringify(this.employees));
    }

    renderEmployees() {
        const tbody = document.querySelector('#employees tbody');
        if (!tbody) return;

        tbody.innerHTML = this.employees.map(employee => `
            <tr>
                <td class="px-6 py-4">${employee.name}</td>
                <td class="px-6 py-4">${employee.position}</td>
                <td class="px-6 py-4">${employee.department}</td>
                <td class="px-6 py-4">${employee.phone}</td>
                <td class="px-6 py-4">
                    <span class="text-green-600">${employee.status}</span>
                </td>
                <td class="px-6 py-4">
                    <button class="text-blue-600 hover:text-blue-900 ml-2" onclick="adminModules.employees.editEmployee(${employee.id})">
                        تعديل
                    </button>
                    <button class="text-red-600 hover:text-red-900" onclick="adminModules.employees.deleteEmployee(${employee.id})">
                        حذف
                    </button>
                </td>
            </tr>
        `).join('');
    }

    addEmployee(employeeData) {
        const newEmployee = {
            id: Date.now(),
            ...employeeData,
            status: 'نشط',
            joinDate: new Date().toISOString().split('T')[0]
        };
        this.employees.push(newEmployee);
        this.saveEmployees();
        this.renderEmployees();
        this.showNotification('تم إضافة الموظف بنجاح', 'success');
    }

    updateEmployee(id, updates) {
        const index = this.employees.findIndex(emp => emp.id === id);
        if (index !== -1) {
            this.employees[index] = { ...this.employees[index], ...updates };
            this.saveEmployees();
            this.renderEmployees();
            this.showNotification('تم تحديث بيانات الموظف بنجاح', 'success');
        }
    }

    deleteEmployee(id) {
        if (confirm('هل أنت متأكد من حذف هذا الموظف؟')) {
            this.employees = this.employees.filter(emp => emp.id !== id);
            this.saveEmployees();
            this.renderEmployees();
            this.showNotification('تم حذف الموظف بنجاح', 'success');
        }
    }

    showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check' : 'exclamation-triangle'} ml-2"></i>
            ${message}
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

// Customer Management
class CustomerManager {
    constructor() {
        this.customers = [];
    }

    loadCustomers() {
        const stored = localStorage.getItem('milanoCustomers');
        if (stored) {
            this.customers = JSON.parse(stored);
        } else {
            this.customers = this.getDefaultCustomers();
            this.saveCustomers();
        }
        this.renderCustomers();
    }

    getDefaultCustomers() {
        return [
            { id: 1, name: 'محمد أحمد', email: 'mohammed@email.com', phone: '+212 6 11 22 33 44', orders: 28, totalSpent: '1,420 درهم', lastOrder: '2024-01-15', status: 'نشط' },
            { id: 2, name: 'خديجة سعيد', email: 'khadija@email.com', phone: '+212 6 55 66 77 88', orders: 15, totalSpent: '890 درهم', lastOrder: '2024-01-14', status: 'نشط' },
            { id: 3, name: 'يوسف أمين', email: 'youssef@email.com', phone: '+212 6 77 88 99 00', orders: 42, totalSpent: '2,340 درهم', lastOrder: '2024-01-16', status: 'نشط' }
        ];
    }

    saveCustomers() {
        localStorage.setItem('milanoCustomers', JSON.stringify(this.customers));
    }

    renderCustomers() {
        const tbody = document.querySelector('#customers tbody');
        if (!tbody) return;

        tbody.innerHTML = this.customers.map(customer => `
            <tr>
                <td class="px-6 py-4">${customer.name}</td>
                <td class="px-6 py-4">${customer.email}</td>
                <td class="px-6 py-4">${customer.phone}</td>
                <td class="px-6 py-4">${customer.orders}</td>
                <td class="px-6 py-4">${customer.totalSpent}</td>
                <td class="px-6 py-4">${customer.lastOrder}</td>
            </tr>
        `).join('');
    }

    viewCustomer(id) {
        const customer = this.customers.find(c => c.id === id);
        if (customer) {
            // Show customer details modal
            console.log('Viewing customer:', customer);
        }
    }

    updateCustomer(id, updates) {
        const index = this.customers.findIndex(c => c.id === id);
        if (index !== -1) {
            this.customers[index] = { ...this.customers[index], ...updates };
            this.saveCustomers();
            this.renderCustomers();
            this.showNotification('تم تحديث بيانات العميل بنجاح', 'success');
        }
    }

    showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check' : 'exclamation-triangle'} ml-2"></i>
            ${message}
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

// Reports Management
class ReportsManager {
    constructor() {
        this.stats = {
            dailySales: 12450,
            weeklySales: 87320,
            monthlySales: 354780,
            dailyOrders: 245,
            avgOrderValue: 50.8,
            topSellingItem: 'بيتزا ميلانو'
        };
    }

    generateReport(type) {
        switch(type) {
            case 'sales':
                this.generateSalesReport();
                break;
            case 'inventory':
                this.generateInventoryReport();
                break;
            case 'employees':
                this.generateEmployeeReport();
                break;
            default:
                this.generateGeneralReport();
        }
    }

    generateSalesReport() {
        const reportData = {
            title: 'تقرير المبيعات',
            data: this.stats,
            generatedAt: new Date().toLocaleString('ar-MA')
        };
        
        console.log('Sales Report:', reportData);
        this.showNotification('تم إنشاء تقرير المبيعات بنجاح', 'success');
    }

    generateInventoryReport() {
        const inventory = JSON.parse(localStorage.getItem('milanoInventory') || '[]');
        const reportData = {
            title: 'تقرير المخزون',
            totalItems: inventory.length,
            lowStockItems: inventory.filter(item => item.status === 'منخفض').length,
            generatedAt: new Date().toLocaleString('ar-MA')
        };
        
        console.log('Inventory Report:', reportData);
        this.showNotification('تم إنشاء تقرير المخزون بنجاح', 'success');
    }

    generateEmployeeReport() {
        const employees = JSON.parse(localStorage.getItem('milanoEmployees') || '[]');
        const reportData = {
            title: 'تقرير الموظفين',
            totalEmployees: employees.length,
            activeEmployees: employees.filter(emp => emp.status === 'نشط').length,
            generatedAt: new Date().toLocaleString('ar-MA')
        };
        
        console.log('Employee Report:', reportData);
        this.showNotification('تم إنشاء تقرير الموظفين بنجاح', 'success');
    }

    updateStats() {
        // Simulate real-time stats updates
        this.stats.dailyOrders += Math.floor(Math.random() * 5);
        this.stats.dailySales += Math.floor(Math.random() * 200);
        this.stats.avgOrderValue = this.stats.dailySales / this.stats.dailyOrders;
    }

    showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check' : 'exclamation-triangle'} ml-2"></i>
            ${message}
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

// Settings Management
class SettingsManager {
    constructor() {
        this.settings = {
            restaurant: {
                name: 'مطعم ميلانو',
                phone: '+212 6 12 34 56 78',
                email: 'info@milanorestaurant.ma',
                address: 'شارع الملك فهد، الرياض'
            },
            system: {
                currency: 'MAD',
                language: 'ar',
                timezone: 'Africa/Casablanca',
                notifications: true
            },
            orders: {
                minOrderAmount: 20,
                deliveryFee: 10,
                estimatedDeliveryTime: 30,
                deliveryEnabled: true
            },
            payment: {
                cashOnDelivery: true,
                creditCard: true,
                digitalWallets: false,
                vatRate: 20
            }
        };
    }

    loadSettings() {
        const stored = localStorage.getItem('milanoSettings');
        if (stored) {
            this.settings = JSON.parse(stored);
        } else {
            this.saveSettings();
        }
        this.populateSettingsForm();
    }

    saveSettings() {
        localStorage.setItem('milanoSettings', JSON.stringify(this.settings));
        this.showNotification('تم حفظ الإعدادات بنجاح', 'success');
    }

    populateSettingsForm() {
        // Populate restaurant settings
        document.querySelector('input[value="مطعم ميلانو"]').value = this.settings.restaurant.name;
        document.querySelector('input[value="+212 6 12 34 56 78"]').value = this.settings.restaurant.phone;
        document.querySelector('input[value="info@milanorestaurant.ma"]').value = this.settings.restaurant.email;
        
        // Populate system settings
        document.querySelector('select option[value="MAD"]').selected = this.settings.system.currency === 'MAD';
        document.querySelector('select option[value="ar"]').selected = this.settings.system.language === 'ar';
        document.querySelector('select option[value="Africa/Casablanca"]').selected = this.settings.system.timezone === 'Africa/Casablanca';
        document.querySelector('#notifications').checked = this.settings.system.notifications;
        
        // Populate order settings
        document.querySelector('input[value="20"]').value = this.settings.orders.minOrderAmount;
        document.querySelector('input[value="10"]').value = this.settings.orders.deliveryFee;
        document.querySelector('input[value="30"]').value = this.settings.orders.estimatedDeliveryTime;
        document.querySelector('#delivery').checked = this.settings.orders.deliveryEnabled;
        
        // Populate payment settings
        document.querySelector('#cash').checked = this.settings.payment.cashOnDelivery;
        document.querySelector('#card').checked = this.settings.payment.creditCard;
        document.querySelector('#wallet').checked = this.settings.payment.digitalWallets;
        document.querySelector('input[value="20"]').value = this.settings.payment.vatRate;
    }

    updateSettings(section, data) {
        this.settings[section] = { ...this.settings[section], ...data };
        this.saveSettings();
    }

    showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check' : 'exclamation-triangle'} ml-2"></i>
            ${message}
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

// Initialize admin modules
let adminModules;

document.addEventListener('DOMContentLoaded', function() {
    adminModules = new AdminModules();
    window.adminModules = adminModules;
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AdminModules;
}
