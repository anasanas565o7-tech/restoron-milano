// Advanced Table Management and Floor Plan System
class TableManagementSystem {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.wsUrl = options.wsUrl || 'ws://localhost:3005/tables';
        this.tables = [];
        this.zones = [];
        this.reservations = [];
        this.currentFilter = 'all';
        this.currentZone = '';
        this.currentCapacity = '';
        this.editMode = false;
        this.selectedTable = null;
        this.draggedTable = null;
        this.zoomLevel = 1;
        this.panOffset = { x: 0, y: 0 };
        this.wsConnection = null;
        this.init();
    }

    init() {
        this.loadInitialData();
        this.setupEventListeners();
        this.connectWebSocket();
        this.startRealTimeUpdates();
        this.initializeFloorPlan();
    }

    async loadInitialData() {
        try {
            const response = await fetch(`${this.apiUrl}/table-management`);
            const result = await response.json();
            
            if (result.success) {
                this.tables = result.data.tables;
                this.zones = result.data.zones;
                this.reservations = result.data.reservations;
            } else {
                this.generateMockData();
            }
            
            this.renderFloorPlan();
            this.renderTablesList();
            this.renderReservations();
            this.renderTimeline();
            this.updateStats();
        } catch (error) {
            console.error('Failed to load initial data:', error);
            this.generateMockData();
            this.renderFloorPlan();
            this.renderTablesList();
            this.renderReservations();
            this.renderTimeline();
            this.updateStats();
        }
    }

    generateMockData() {
        // Generate mock tables
        this.tables = [
            {
                id: 1,
                number: 1,
                capacity: 4,
                shape: 'round',
                zone: 'indoor',
                status: 'occupied',
                position: { x: 50, y: 50 },
                currentOccupancy: 3,
                orderId: 101,
                customerName: 'محمد أحمد',
                reservationTime: null,
                waiter: 'أحمد محمد',
                notes: 'قرب النافذة',
                merged: false,
                parentTable: null
            },
            {
                id: 2,
                number: 2,
                capacity: 2,
                shape: 'square',
                zone: 'indoor',
                status: 'available',
                position: { x: 150, y: 50 },
                currentOccupancy: 0,
                orderId: null,
                customerName: null,
                reservationTime: null,
                waiter: null,
                notes: 'زاوية هادئة',
                merged: false,
                parentTable: null
            },
            {
                id: 3,
                number: 3,
                capacity: 6,
                shape: 'rectangle',
                zone: 'indoor',
                status: 'reserved',
                position: { x: 250, y: 50 },
                currentOccupancy: 0,
                orderId: null,
                customerName: 'فاطمة علي',
                reservationTime: '20:00',
                waiter: null,
                notes: 'مناسبة خاصة',
                merged: false,
                parentTable: null
            },
            {
                id: 4,
                number: 4,
                capacity: 4,
                shape: 'round',
                zone: 'outdoor',
                status: 'occupied',
                position: { x: 50, y: 150 },
                currentOccupancy: 4,
                orderId: 102,
                customerName: 'عبدالله سالم',
                reservationTime: null,
                waiter: 'سارة محمود',
                notes: 'منطقة التدخين',
                merged: false,
                parentTable: null
            },
            {
                id: 5,
                number: 5,
                capacity: 4,
                shape: 'square',
                zone: 'outdoor',
                status: 'cleaning',
                position: { x: 150, y: 150 },
                currentOccupancy: 0,
                orderId: null,
                customerName: null,
                reservationTime: null,
                waiter: null,
                notes: 'تم التنظيف',
                merged: false,
                parentTable: null
            },
            {
                id: 6,
                number: 6,
                capacity: 8,
                shape: 'rectangle',
                zone: 'vip',
                status: 'available',
                position: { x: 250, y: 150 },
                currentOccupancy: 0,
                orderId: null,
                customerName: null,
                reservationTime: null,
                waiter: null,
                notes: 'غرفة VIP',
                merged: false,
                parentTable: null
            },
            {
                id: 7,
                number: 7,
                capacity: 2,
                shape: 'round',
                zone: 'private',
                status: 'occupied',
                position: { x: 50, y: 250 },
                currentOccupancy: 2,
                orderId: 103,
                customerName: 'نورا أحمد',
                reservationTime: null,
                waiter: 'خالد عمر',
                notes: 'غرفة خاصة',
                merged: false,
                parentTable: null
            },
            {
                id: 8,
                number: 8,
                capacity: 4,
                shape: 'square',
                zone: 'private',
                status: 'available',
                position: { x: 150, y: 250 },
                currentOccupancy: 0,
                orderId: null,
                customerName: null,
                reservationTime: null,
                waiter: null,
                notes: 'غرفة خاصة 2',
                merged: false,
                parentTable: null
            }
        ];

        // Generate mock zones
        this.zones = [
            {
                id: 1,
                name: 'داخل',
                type: 'indoor',
                position: { x: 0, y: 0 },
                size: { width: 400, height: 120 },
                color: '#e0e7ff',
                tables: [1, 2, 3]
            },
            {
                id: 2,
                name: 'خارج',
                type: 'outdoor',
                position: { x: 0, y: 120 },
                size: { width: 400, height: 120 },
                color: '#dcfce7',
                tables: [4, 5]
            },
            {
                id: 3,
                name: 'VIP',
                type: 'vip',
                position: { x: 0, y: 240 },
                size: { width: 200, height: 120 },
                color: '#fef3c7',
                tables: [6]
            },
            {
                id: 4,
                name: 'خاص',
                type: 'private',
                position: { x: 200, y: 240 },
                size: { width: 200, height: 120 },
                color: '#fce7f3',
                tables: [7, 8]
            }
        ];

        // Generate mock reservations
        this.reservations = [
            {
                id: 1,
                tableId: 3,
                tableName: 'طاولة 3',
                customerName: 'فاطمة علي',
                customerPhone: '0501234567',
                reservationTime: '20:00',
                duration: 120,
                partySize: 6,
                status: 'confirmed',
                specialRequests: 'مناسبة خاصة - كيك أعياد ميلاد',
                createdDate: new Date()
            },
            {
                id: 2,
                tableId: 6,
                tableName: 'طاولة 6',
                customerName: 'شركة التقنية',
                customerPhone: '0501234568',
                reservationTime: '19:00',
                duration: 180,
                partySize: 8,
                status: 'confirmed',
                specialRequests: 'اجتماع عمل - تجهيزات عرض تقديمي',
                createdDate: new Date()
            },
            {
                id: 3,
                tableId: 2,
                tableName: 'طاولة 2',
                customerName: 'محمد خالد',
                customerPhone: '0501234569',
                reservationTime: '18:30',
                duration: 90,
                partySize: 2,
                status: 'pending',
                specialRequests: 'طاولة هادئة - مناسبة زفاف',
                createdDate: new Date()
            }
        ];
    }

    initializeFloorPlan() {
        const floorPlan = document.getElementById('floorPlan');
        if (!floorPlan) return;
        
        // Make floor plan interactive
        floorPlan.addEventListener('dragover', this.handleDragOver.bind(this));
        floorPlan.addEventListener('drop', this.handleDrop.bind(this));
        floorPlan.addEventListener('click', this.handleFloorPlanClick.bind(this));
    }

    renderFloorPlan() {
        const floorPlan = document.getElementById('floorPlan');
        if (!floorPlan) return;
        
        // Clear existing content
        floorPlan.innerHTML = '';
        
        // Render zones
        this.zones.forEach(zone => {
            const zoneElement = this.createZoneElement(zone);
            floorPlan.appendChild(zoneElement);
        });
        
        // Render tables
        let filteredTables = this.getFilteredTables();
        filteredTables.forEach(table => {
            const tableElement = this.createTableElement(table);
            floorPlan.appendChild(tableElement);
        });
    }

    createZoneElement(zone) {
        const zoneDiv = document.createElement('div');
        zoneDiv.className = 'zone-indicator';
        zoneDiv.style.left = zone.position.x + 'px';
        zoneDiv.style.top = zone.position.y + 'px';
        zoneDiv.style.width = zone.size.width + 'px';
        zoneDiv.style.height = zone.size.height + 'px';
        zoneDiv.style.backgroundColor = zone.color;
        
        const label = document.createElement('div');
        label.className = 'zone-label';
        label.textContent = zone.name;
        zoneDiv.appendChild(label);
        
        return zoneDiv;
    }

    createTableElement(table) {
        const tableDiv = document.createElement('div');
        tableDiv.className = `table-item ${table.shape} ${table.status}`;
        tableDiv.style.left = table.position.x + 'px';
        tableDiv.style.top = table.position.y + 'px';
        tableDiv.dataset.tableId = table.id;
        tableDiv.draggable = this.editMode;
        
        // Add resize handles in edit mode
        if (this.editMode) {
            const resizeHandles = ['se', 'sw', 'ne', 'nw'];
            resizeHandles.forEach(position => {
                const handle = document.createElement('div');
                handle.className = `resize-handle ${position}`;
                tableDiv.appendChild(handle);
            });
        }
        
        // Table content
        const tableNumber = document.createElement('div');
        tableNumber.className = 'table-number';
        tableNumber.textContent = table.number;
        tableDiv.appendChild(tableNumber);
        
        const tableCapacity = document.createElement('div');
        tableCapacity.className = 'table-capacity';
        tableCapacity.textContent = `${table.capacity} أشخاص`;
        tableDiv.appendChild(tableCapacity);
        
        const tableStatus = document.createElement('div');
        tableStatus.className = `table-status ${table.status}`;
        tableStatus.textContent = this.getStatusText(table.status);
        tableDiv.appendChild(tableStatus);
        
        // Add badge if has order or reservation
        if (table.orderId || table.reservationTime) {
            const badge = document.createElement('div');
            badge.className = 'table-badge';
            badge.textContent = table.orderId ? '📋' : '🕐';
            tableDiv.appendChild(badge);
        }
        
        // Add event listeners
        tableDiv.addEventListener('click', (e) => {
            e.stopPropagation();
            this.selectTable(table.id);
        });
        
        tableDiv.addEventListener('dragstart', (e) => {
            if (this.editMode) {
                this.draggedTable = table;
                tableDiv.classList.add('dragging');
                e.dataTransfer.effectAllowed = 'move';
            }
        });
        
        tableDiv.addEventListener('dragend', (e) => {
            tableDiv.classList.remove('dragging');
            this.draggedTable = null;
        });
        
        return tableDiv;
    }

    renderTablesList() {
        const container = document.getElementById('tablesList');
        if (!container) return;
        
        let filteredTables = this.getFilteredTables();
        
        if (filteredTables.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-4">لا توجد طاولات مطابقة</p>';
            return;
        }
        
        container.innerHTML = filteredTables.map(table => this.createTableCard(table)).join('');
    }

    createTableCard(table) {
        const statusIcon = table.status === 'occupied' ? 'fa-users' :
                          table.status === 'reserved' ? 'fa-clock' :
                          table.status === 'available' ? 'fa-check-circle' :
                          'fa-broom';
        
        const statusColor = table.status === 'occupied' ? 'text-yellow-600' :
                           table.status === 'reserved' ? 'text-blue-600' :
                           table.status === 'available' ? 'text-green-600' :
                           'text-gray-600';
        
        return `
            <div class="table-card ${table.status} cursor-pointer" onclick="tableManagement.selectTable(${table.id})">
                <div class="flex justify-between items-center mb-2">
                    <div class="flex items-center">
                        <i class="fas ${statusIcon} ${statusColor} ml-2"></i>
                        <span class="font-bold">طاولة ${table.number}</span>
                    </div>
                    <span class="text-sm text-gray-600">${table.capacity} أشخاص</span>
                </div>
                <div class="text-sm text-gray-600">
                    <p>المنطقة: ${this.getZoneText(table.zone)}</p>
                    <p>الحالة: ${this.getStatusText(table.status)}</p>
                    ${table.customerName ? `<p>العميل: ${table.customerName}</p>` : ''}
                    ${table.reservationTime ? `<p>الحجز: ${table.reservationTime}</p>` : ''}
                    ${table.waiter ? `<p>النادل: ${table.waiter}</p>` : ''}
                </div>
            </div>
        `;
    }

    renderReservations() {
        const container = document.getElementById('reservationsList');
        if (!container) return;
        
        const todayReservations = this.reservations.filter(r => {
            const reservationDate = new Date();
            const reservationTime = r.reservationTime.split(':');
            reservationDate.setHours(parseInt(reservationTime[0]), parseInt(reservationTime[1]));
            return reservationDate > new Date();
        });
        
        if (todayReservations.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-4">لا توجد حجوزات اليوم</p>';
            return;
        }
        
        container.innerHTML = todayReservations.map(reservation => this.createReservationCard(reservation)).join('');
    }

    createReservationCard(reservation) {
        const statusColor = reservation.status === 'confirmed' ? 'text-green-600' :
                           reservation.status === 'pending' ? 'text-yellow-600' :
                           'text-red-600';
        
        return `
            <div class="bg-gray-50 p-3 rounded-lg">
                <div class="flex justify-between items-center mb-2">
                    <span class="font-bold">${reservation.customerName}</span>
                    <span class="text-sm ${statusColor}">${reservation.reservationTime}</span>
                </div>
                <div class="text-sm text-gray-600">
                    <p>طاولة: ${reservation.tableName}</p>
                    <p>عدد الأشخاص: ${reservation.partySize}</p>
                    <p>المدة: ${reservation.duration} دقيقة</p>
                </div>
                <div class="flex gap-2 mt-2">
                    <button onclick="tableManagement.confirmReservation(${reservation.id})" class="text-xs bg-green-600 text-white px-2 py-1 rounded">
                        تأكيد
                    </button>
                    <button onclick="tableManagement.editReservation(${reservation.id})" class="text-xs bg-blue-600 text-white px-2 py-1 rounded">
                        تعديل
                    </button>
                    <button onclick="tableManagement.cancelReservation(${reservation.id})" class="text-xs bg-red-600 text-white px-2 py-1 rounded">
                        إلغاء
                    </button>
                </div>
            </div>
        `;
    }

    renderTimeline() {
        const container = document.getElementById('tableTimeline');
        if (!container) return;
        
        const timeline = this.generateTimeline();
        
        container.innerHTML = timeline.map(item => `
            <div class="timeline-item">
                <div class="timeline-time">${item.time}</div>
                <div class="timeline-dot"></div>
                <div class="timeline-content">
                    <div class="font-bold">${item.title}</div>
                    <div class="text-sm text-gray-600">${item.description}</div>
                </div>
            </div>
        `).join('');
    }

    generateTimeline() {
        const now = new Date();
        const timeline = [];
        
        // Add current reservations
        this.reservations.forEach(reservation => {
            const reservationTime = new Date();
            const [hours, minutes] = reservation.reservationTime.split(':');
            reservationTime.setHours(parseInt(hours), parseInt(minutes));
            
            if (reservationTime > now) {
                timeline.push({
                    time: reservation.reservationTime,
                    title: `حجز - طاولة ${reservation.tableName}`,
                    description: `${reservation.customerName} - ${reservation.partySize} أشخاص`
                });
            }
        });
        
        // Add current occupied tables with estimated end times
        this.tables.filter(t => t.status === 'occupied').forEach(table => {
            const estimatedEnd = new Date(now.getTime() + 90 * 60 * 1000); // 90 minutes from now
            timeline.push({
                time: estimatedEnd.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }),
                title: `تسليم متوقع - طاولة ${table.number}`,
                description: `${table.customerName} - ${table.currentOccupancy}/${table.capacity}`
            });
        });
        
        // Sort by time
        timeline.sort((a, b) => a.time.localeCompare(b.time));
        
        // Return next 6 items
        return timeline.slice(0, 6);
    }

    updateStats() {
        const stats = {
            total: this.tables.length,
            occupied: this.tables.filter(t => t.status === 'occupied').length,
            reserved: this.tables.filter(t => t.status === 'reserved').length,
            available: this.tables.filter(t => t.status === 'available').length,
            cleaning: this.tables.filter(t => t.status === 'cleaning').length
        };
        
        document.getElementById('totalTables').textContent = stats.total;
        document.getElementById('occupiedTables').textContent = stats.occupied;
        document.getElementById('reservedTables').textContent = stats.reserved;
        document.getElementById('availableTables').textContent = stats.available;
        document.getElementById('cleaningTables').textContent = stats.cleaning;
    }

    // Filter methods
    getFilteredTables() {
        let filtered = this.tables;
        
        if (this.currentFilter !== 'all') {
            filtered = filtered.filter(table => table.status === this.currentFilter);
        }
        
        if (this.currentZone) {
            filtered = filtered.filter(table => table.zone === this.currentZone);
        }
        
        if (this.currentCapacity) {
            if (this.currentCapacity === '8') {
                filtered = filtered.filter(table => table.capacity >= 8);
            } else {
                filtered = filtered.filter(table => table.capacity == this.currentCapacity);
            }
        }
        
        return filtered;
    }

    filterTables(status) {
        this.currentFilter = status;
        
        // Update filter UI
        document.querySelectorAll('.filter-chip').forEach(chip => {
            chip.classList.remove('active');
        });
        event.target.classList.add('active');
        
        this.renderFloorPlan();
        this.renderTablesList();
    }

    filterByZone(zone) {
        this.currentZone = zone;
        this.renderFloorPlan();
        this.renderTablesList();
    }

    filterByCapacity(capacity) {
        this.currentCapacity = capacity;
        this.renderFloorPlan();
        this.renderTablesList();
    }

    // Table management methods
    selectTable(tableId) {
        this.selectedTable = this.tables.find(t => t.id === tableId);
        if (!this.selectedTable) return;
        
        if (this.editMode) {
            this.showTableDetailsModal(this.selectedTable);
        } else {
            this.showQuickActions(this.selectedTable);
        }
    }

    showQuickActions(table) {
        const actions = [];
        
        if (table.status === 'available') {
            actions.push({
                label: 'حجز سريع',
                icon: 'fa-calendar-plus',
                action: () => this.quickReserveTable(table.id)
            });
            actions.push({
                label: 'تعيين سريع',
                icon: 'fa-user-plus',
                action: () => this.quickAssignTable(table.id)
            });
        }
        
        if (table.status === 'occupied') {
            actions.push({
                label: 'تفاصيل الطلب',
                icon: 'fa-clipboard-list',
                action: () => this.showOrderDetails(table.orderId)
            });
            actions.push({
                label: 'إنهاء الجلسة',
                icon: 'fa-check-circle',
                action: () => this.endTableSession(table.id)
            });
        }
        
        if (table.status === 'reserved') {
            actions.push({
                label: 'تأكيد الحجز',
                icon: 'fa-check',
                action: () => this.confirmReservation(table.id)
            });
            actions.push({
                label: 'تعديل الحجز',
                icon: 'fa-edit',
                action: () => this.editReservation(table.id)
            });
        }
        
        // Show action modal or dropdown
        this.showActionMenu(table, actions);
    }

    showActionMenu(table, actions) {
        // Create action menu
        const menu = document.createElement('div');
        menu.className = 'absolute bg-white rounded-lg shadow-lg p-2 z-50';
        menu.style.right = '20px';
        menu.style.top = '200px';
        
        menu.innerHTML = actions.map(action => `
            <button onclick="(${action.action})()" class="w-full text-right px-3 py-2 hover:bg-gray-100 rounded flex items-center">
                <i class="fas ${action.icon} ml-2"></i>
                ${action.label}
            </button>
        `).join('');
        
        document.body.appendChild(menu);
        
        // Close on outside click
        setTimeout(() => {
            document.addEventListener('click', function closeMenu() {
                if (document.body.contains(menu)) {
                    document.body.removeChild(menu);
                }
                document.removeEventListener('click', closeMenu);
            });
        }, 100);
    }

    async quickReserveTable(tableId) {
        const table = this.tables.find(t => t.id === tableId);
        if (!table) return;
        
        const customerName = prompt('اسم العميل:');
        if (!customerName) return;
        
        const reservationTime = prompt('وقت الحجز (HH:MM):');
        if (!reservationTime) return;
        
        try {
            const response = await fetch(`${this.apiUrl}/tables/${tableId}/reserve`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    customerName,
                    reservationTime,
                    partySize: table.capacity
                })
            });
            
            const result = await response.json();
            
            if (result.success) {
                table.status = 'reserved';
                table.customerName = customerName;
                table.reservationTime = reservationTime;
                
                this.renderFloorPlan();
                this.renderTablesList();
                this.showNotification('تم حجز الطاولة بنجاح', 'success');
            } else {
                this.showNotification('فشل حجز الطاولة', 'error');
            }
        } catch (error) {
            console.error('Quick reserve error:', error);
            this.showNotification('حدث خطأ أثناء حجز الطاولة', 'error');
        }
    }

    async quickAssignTable(tableId) {
        const table = this.tables.find(t => t.id === tableId);
        if (!table) return;
        
        const customerName = prompt('اسم العميل:');
        if (!customerName) return;
        
        try {
            const response = await fetch(`${this.apiUrl}/tables/${tableId}/assign`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    customerName,
                    partySize: table.capacity
                })
            });
            
            const result = await response.json();
            
            if (result.success) {
                table.status = 'occupied';
                table.customerName = customerName;
                table.currentOccupancy = table.capacity;
                table.orderId = result.data.orderId;
                
                this.renderFloorPlan();
                this.renderTablesList();
                this.updateStats();
                this.showNotification('تم تعيين الطاولة بنجاح', 'success');
            } else {
                this.showNotification('فشل تعيين الطاولة', 'error');
            }
        } catch (error) {
            console.error('Quick assign error:', error);
            this.showNotification('حدث خطأ أثناء تعيين الطاولة', 'error');
        }
    }

    async endTableSession(tableId) {
        const table = this.tables.find(t => t.id === tableId);
        if (!table) return;
        
        if (!confirm('هل أنت متأكد من إنهاء الجلسة؟')) return;
        
        try {
            const response = await fetch(`${this.apiUrl}/tables/${tableId}/end-session`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            
            const result = await response.json();
            
            if (result.success) {
                table.status = 'cleaning';
                table.customerName = null;
                table.currentOccupancy = 0;
                table.orderId = null;
                table.waiter = null;
                
                this.renderFloorPlan();
                this.renderTablesList();
                this.updateStats();
                this.showNotification('تم إنهاء الجلسة بنجاح', 'success');
                
                // Auto clean after 5 minutes
                setTimeout(() => {
                    table.status = 'available';
                    this.renderFloorPlan();
                    this.renderTablesList();
                    this.updateStats();
                }, 300000);
            } else {
                this.showNotification('فشل إنهاء الجلسة', 'error');
            }
        } catch (error) {
            console.error('End session error:', error);
            this.showNotification('حدث خطأ أثناء إنهاء الجلسة', 'error');
        }
    }

    // Modal methods
    showAddTableModal() {
        document.getElementById('addTableModal').classList.remove('hidden');
    }

    showZoneModal() {
        document.getElementById('zoneModal').classList.remove('hidden');
        this.renderZonesList();
    }

    showTableDetailsModal(table) {
        const modal = document.getElementById('tableDetailsModal');
        const content = document.getElementById('tableDetailsContent');
        
        content.innerHTML = `
            <div class="space-y-4">
                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <label class="form-label">رقم الطاولة</label>
                        <input type="number" value="${table.number}" class="form-input" id="editTableNumber">
                    </div>
                    <div>
                        <label class="form-label">السعة</label>
                        <select class="form-select" id="editTableCapacity">
                            <option value="2" ${table.capacity === 2 ? 'selected' : ''}>2 أشخاص</option>
                            <option value="4" ${table.capacity === 4 ? 'selected' : ''}>4 أشخاص</option>
                            <option value="6" ${table.capacity === 6 ? 'selected' : ''}>6 أشخاص</option>
                            <option value="8" ${table.capacity === 8 ? 'selected' : ''}>8 أشخاص</option>
                            <option value="10" ${table.capacity === 10 ? 'selected' : ''}>10 أشخاص</option>
                            <option value="12" ${table.capacity === 12 ? 'selected' : ''}>12 شخص</option>
                        </select>
                    </div>
                </div>
                
                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <label class="form-label">الشكل</label>
                        <select class="form-select" id="editTableShape">
                            <option value="round" ${table.shape === 'round' ? 'selected' : ''}>دائرية</option>
                            <option value="square" ${table.shape === 'square' ? 'selected' : ''}>مربعة</option>
                            <option value="rectangle" ${table.shape === 'rectangle' ? 'selected' : ''}>مستطيلة</option>
                        </select>
                    </div>
                    <div>
                        <label class="form-label">المنطقة</label>
                        <select class="form-select" id="editTableZone">
                            <option value="indoor" ${table.zone === 'indoor' ? 'selected' : ''}>داخل</option>
                            <option value="outdoor" ${table.zone === 'outdoor' ? 'selected' : ''}>خارج</option>
                            <option value="vip" ${table.zone === 'vip' ? 'selected' : ''}>VIP</option>
                            <option value="private" ${table.zone === 'private' ? 'selected' : ''}>خاص</option>
                        </select>
                    </div>
                </div>
                
                <div>
                    <label class="form-label">ملاحظات</label>
                    <textarea class="form-input" id="editTableNotes" rows="3">${table.notes || ''}</textarea>
                </div>
                
                <div class="flex gap-3">
                    <button onclick="tableManagement.updateTable(${table.id})" class="flex-1 action-btn">
                        حفظ التغييرات
                    </button>
                    <button onclick="tableManagement.deleteTable(${table.id})" class="flex-1 bg-red-600 text-white py-3 rounded-lg font-bold hover:bg-red-700 transition">
                        حذف الطاولة
                    </button>
                    <button onclick="tableManagement.closeModal('tableDetailsModal')" class="flex-1 secondary-btn">
                        إلغاء
                    </button>
                </div>
            </div>
        `;
        
        modal.classList.remove('hidden');
    }

    closeModal(modalId) {
        document.getElementById(modalId).classList.add('hidden');
    }

    // Edit mode methods
    toggleEditMode() {
        this.editMode = !this.editMode;
        const editModeText = document.getElementById('editModeText');
        editModeText.textContent = this.editMode ? 'إنهاء التحرير' : 'وضع التحرير';
        
        this.renderFloorPlan();
        
        if (this.editMode) {
            this.showNotification('تم تفعيل وضع التحرير', 'info');
        } else {
            this.showNotification('تم إلغاء وضع التحرير', 'info');
        }
    }

    // Drag and drop methods
    handleDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    }

    handleDrop(e) {
        e.preventDefault();
        
        if (!this.draggedTable || !this.editMode) return;
        
        const floorPlan = document.getElementById('floorPlan');
        const rect = floorPlan.getBoundingClientRect();
        
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        this.draggedTable.position = { x, y };
        
        this.renderFloorPlan();
        this.saveTablePosition(this.draggedTable.id, x, y);
    }

    handleFloorPlanClick(e) {
        if (e.target === e.currentTarget && this.editMode) {
            // Click on empty space - could add table here
            const rect = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            console.log('Click position:', x, y);
        }
    }

    async saveTablePosition(tableId, x, y) {
        try {
            await fetch(`${this.apiUrl}/tables/${tableId}/position`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ x, y })
            });
        } catch (error) {
            console.error('Save position error:', error);
        }
    }

    // Zoom methods
    zoomIn() {
        this.zoomLevel = Math.min(this.zoomLevel + 0.1, 2);
        this.applyZoom();
    }

    zoomOut() {
        this.zoomLevel = Math.max(this.zoomLevel - 0.1, 0.5);
        this.applyZoom();
    }

    resetView() {
        this.zoomLevel = 1;
        this.panOffset = { x: 0, y: 0 };
        this.applyZoom();
    }

    applyZoom() {
        const floorPlan = document.getElementById('floorPlan');
        if (!floorPlan) return;
        
        floorPlan.style.transform = `scale(${this.zoomLevel}) translate(${this.panOffset.x}px, ${this.panOffset.y}px)`;
    }

    // Utility methods
    getStatusText(status) {
        const statuses = {
            'available': 'متاحة',
            'occupied': 'محجوزة',
            'reserved': 'محجوزة',
            'cleaning': 'قيد التنظيف'
        };
        return statuses[status] || status;
    }

    getZoneText(zone) {
        const zones = {
            'indoor': 'داخل',
            'outdoor': 'خارج',
            'vip': 'VIP',
            'private': 'خاص'
        };
        return zones[zone] || zone;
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

    // WebSocket methods
    connectWebSocket() {
        try {
            this.wsConnection = new WebSocket(this.wsUrl);
            
            this.wsConnection.onopen = () => {
                console.log('Table WebSocket connected');
            };
            
            this.wsConnection.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleWebSocketMessage(data);
            };
            
            this.wsConnection.onerror = (error) => {
                console.error('Table WebSocket error:', error);
            };
            
            this.wsConnection.onclose = () => {
                console.log('Table WebSocket disconnected');
                setTimeout(() => this.connectWebSocket(), 5000);
            };
        } catch (error) {
            console.error('Failed to connect table WebSocket:', error);
        }
    }

    handleWebSocketMessage(data) {
        switch (data.type) {
            case 'table_update':
                this.handleTableUpdate(data.table);
                break;
            case 'reservation_update':
                this.handleReservationUpdate(data.reservation);
                break;
        }
    }

    handleTableUpdate(table) {
        const index = this.tables.findIndex(t => t.id === table.id);
        if (index !== -1) {
            this.tables[index] = { ...this.tables[index], ...table };
            this.renderFloorPlan();
            this.renderTablesList();
            this.updateStats();
        }
    }

    handleReservationUpdate(reservation) {
        const index = this.reservations.findIndex(r => r.id === reservation.id);
        if (index !== -1) {
            this.reservations[index] = { ...this.reservations[index], ...reservation };
            this.renderReservations();
            this.renderTimeline();
        }
    }

    startRealTimeUpdates() {
        // Update data every 30 seconds
        setInterval(() => {
            this.loadInitialData();
        }, 30000);
    }

    refreshData() {
        this.loadInitialData();
        this.showNotification('تم تحديث البيانات', 'success');
    }

    setupEventListeners() {
        // Add table form submission
        const addTableForm = document.getElementById('addTableForm');
        if (addTableForm) {
            addTableForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addNewTable(new FormData(addTableForm));
            });
        }
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
            if (e.ctrlKey && e.key === 'e') {
                e.preventDefault();
                this.toggleEditMode();
            }
        });
    }

    closeAllModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.add('hidden');
        });
    }

    async addNewTable(formData) {
        try {
            const data = Object.fromEntries(formData);
            data.position = { x: parseInt(data.positionX), y: parseInt(data.positionY) };
            
            const response = await fetch(`${this.apiUrl}/tables`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.tables.push(result.data);
                this.renderFloorPlan();
                this.renderTablesList();
                this.updateStats();
                this.closeModal('addTableModal');
                this.showNotification('تم إضافة الطاولة بنجاح', 'success');
            } else {
                this.showNotification('فشل إضافة الطاولة', 'error');
            }
        } catch (error) {
            console.error('Add table error:', error);
            this.showNotification('حدث خطأ أثناء إضافة الطاولة', 'error');
        }
    }

    async updateTable(tableId) {
        try {
            const data = {
                number: parseInt(document.getElementById('editTableNumber').value),
                capacity: parseInt(document.getElementById('editTableCapacity').value),
                shape: document.getElementById('editTableShape').value,
                zone: document.getElementById('editTableZone').value,
                notes: document.getElementById('editTableNotes').value
            };
            
            const response = await fetch(`${this.apiUrl}/tables/${tableId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            
            const result = await response.json();
            
            if (result.success) {
                const index = this.tables.findIndex(t => t.id === tableId);
                if (index !== -1) {
                    this.tables[index] = { ...this.tables[index], ...data };
                }
                
                this.renderFloorPlan();
                this.renderTablesList();
                this.closeModal('tableDetailsModal');
                this.showNotification('تم تحديث الطاولة بنجاح', 'success');
            } else {
                this.showNotification('فشل تحديث الطاولة', 'error');
            }
        } catch (error) {
            console.error('Update table error:', error);
            this.showNotification('حدث خطأ أثناء تحديث الطاولة', 'error');
        }
    }

    async deleteTable(tableId) {
        if (!confirm('هل أنت متأكد من حذف هذه الطاولة؟')) return;
        
        try {
            const response = await fetch(`${this.apiUrl}/tables/${tableId}`, {
                method: 'DELETE'
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.tables = this.tables.filter(t => t.id !== tableId);
                this.renderFloorPlan();
                this.renderTablesList();
                this.updateStats();
                this.closeModal('tableDetailsModal');
                this.showNotification('تم حذف الطاولة بنجاح', 'success');
            } else {
                this.showNotification('فشل حذف الطاولة', 'error');
            }
        } catch (error) {
            console.error('Delete table error:', error);
            this.showNotification('حدث خطأ أثناء حذف الطاولة', 'error');
        }
    }

    renderZonesList() {
        const container = document.getElementById('zonesList');
        if (!container) return;
        
        container.innerHTML = this.zones.map(zone => `
            <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <div>
                    <div class="font-bold">${zone.name}</div>
                    <div class="text-sm text-gray-600">${zone.tables.length} طاولات</div>
                </div>
                <div class="flex gap-2">
                    <button onclick="tableManagement.editZone(${zone.id})" class="text-sm bg-blue-600 text-white px-2 py-1 rounded">
                        تعديل
                    </button>
                    <button onclick="tableManagement.deleteZone(${zone.id})" class="text-sm bg-red-600 text-white px-2 py-1 rounded">
                        حذف
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Placeholder methods for additional functionality
    quickAssign() {
        this.showNotification('اختر طاولة متاحة للتعيين السريع', 'info');
    }

    quickReserve() {
        this.showNotification('اختر طاولة متاحة للحجز السريع', 'info');
    }

    mergeTables() {
        this.showNotification('اختر طاولات للدمج', 'info');
    }

    splitTable() {
        this.showNotification('اختر طاولة مقسمة للتقسيم', 'info');
    }

    addZone() {
        const zoneName = prompt('اسم المنطقة الجديدة:');
        if (!zoneName) return;
        
        const newZone = {
            id: this.zones.length + 1,
            name: zoneName,
            type: 'custom',
            position: { x: 0, y: 0 },
            size: { width: 200, height: 120 },
            color: '#f3f4f6',
            tables: []
        };
        
        this.zones.push(newZone);
        this.renderZonesList();
        this.renderFloorPlan();
        this.showNotification('تم إضافة المنطقة بنجاح', 'success');
    }

    editZone(zoneId) {
        const zone = this.zones.find(z => z.id === zoneId);
        if (!zone) return;
        
        const newName = prompt('اسم المنطقة:', zone.name);
        if (!newName) return;
        
        zone.name = newName;
        this.renderZonesList();
        this.renderFloorPlan();
        this.showNotification('تم تحديث المنطقة بنجاح', 'success');
    }

    deleteZone(zoneId) {
        if (!confirm('هل أنت متأكد من حذف هذه المنطقة؟')) return;
        
        this.zones = this.zones.filter(z => z.id !== zoneId);
        this.renderZonesList();
        this.renderFloorPlan();
        this.showNotification('تم حذف المنطقة بنجاح', 'success');
    }

    confirmReservation(reservationId) {
        const reservation = this.reservations.find(r => r.id === reservationId);
        if (!reservation) return;
        
        reservation.status = 'confirmed';
        this.renderReservations();
        this.showNotification('تم تأكيد الحجز', 'success');
    }

    editReservation(reservationId) {
        this.showNotification('فتح تعديل الحجز', 'info');
    }

    cancelReservation(reservationId) {
        if (!confirm('هل أنت متأكد من إلغاء هذا الحجز؟')) return;
        
        this.reservations = this.reservations.filter(r => r.id !== reservationId);
        this.renderReservations();
        this.renderTimeline();
        this.showNotification('تم إلغاء الحجز', 'success');
    }

    showOrderDetails(orderId) {
        this.showNotification(`عرض تفاصيل الطلب ${orderId}`, 'info');
    }
}

// Initialize table management when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.tableManagement = new TableManagementSystem();
});

// Make tableManagement globally accessible
window.tableManagement = tableManagement;
