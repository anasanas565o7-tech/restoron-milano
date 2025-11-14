// Reservation and Booking System
class ReservationBookingSystem {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.wsUrl = options.wsUrl || 'ws://localhost:3005/reservations';
        this.reservations = [];
        this.tables = [];
        this.analytics = {};
        this.currentDate = new Date();
        this.selectedDate = new Date();
        this.selectedTable = null;
        this.currentReservation = null;
        this.wsConnection = null;
        this.init();
    }

    init() {
        this.loadInitialData();
        this.setupEventListeners();
        this.connectWebSocket();
        this.startRealTimeUpdates();
    }

    async loadInitialData() {
        try {
            const response = await fetch(`${this.apiUrl}/reservation-booking-system`);
            const result = await response.json();
            
            if (result.success) {
                this.reservations = result.data.reservations;
                this.tables = result.data.tables;
                this.analytics = result.data.analytics;
                this.renderDashboard();
            } else {
                this.generateMockData();
            }
        } catch (error) {
            console.error('Failed to load reservation system data:', error);
            this.generateMockData();
        }
    }

    generateMockData() {
        // Generate mock reservations
        this.reservations = [
            {
                id: 1,
                customerName: 'أحمد محمد',
                customerPhone: '0501234567',
                customerEmail: 'ahmed@example.com',
                partySize: 4,
                date: '2024-01-15',
                time: '19:00',
                tableId: 1,
                tableName: 'طاولة 1',
                status: 'confirmed',
                type: 'dinner',
                notes: 'مناسبة خاصة - عيد ميلاد',
                createdAt: '2024-01-10T10:30:00',
                confirmedAt: '2024-01-10T11:00:00'
            },
            {
                id: 2,
                customerName: 'فاطمة أحمد',
                customerPhone: '0502345678',
                customerEmail: 'fatima@example.com',
                partySize: 2,
                date: '2024-01-15',
                time: '20:30',
                tableId: 2,
                tableName: 'طاولة 2',
                status: 'confirmed',
                type: 'dinner',
                notes: 'طلب طاولة هادئة',
                createdAt: '2024-01-11T14:20:00',
                confirmedAt: '2024-01-11T14:45:00'
            },
            {
                id: 3,
                customerName: 'محمد عبدالله',
                customerPhone: '0503456789',
                customerEmail: 'mohammed@example.com',
                partySize: 6,
                date: '2024-01-15',
                time: '18:00',
                tableId: 5,
                tableName: 'طاولة 5',
                status: 'pending',
                type: 'family',
                notes: 'عائلة مع أطفال',
                createdAt: '2024-01-12T09:15:00',
                confirmedAt: null
            },
            {
                id: 4,
                customerName: 'خالد سالم',
                customerPhone: '0504567890',
                customerEmail: 'khalid@example.com',
                partySize: 3,
                date: '2024-01-16',
                time: '12:30',
                tableId: 3,
                tableName: 'طاولة 3',
                status: 'confirmed',
                type: 'lunch',
                notes: 'اجتماع عمل',
                createdAt: '2024-01-13T16:45:00',
                confirmedAt: '2024-01-13T17:00:00'
            },
            {
                id: 5,
                customerName: 'نورا علي',
                customerPhone: '0505678901',
                customerEmail: 'nora@example.com',
                partySize: 4,
                date: '2024-01-16',
                time: '19:30',
                tableId: 4,
                tableName: 'طاولة 4',
                status: 'confirmed',
                type: 'dinner',
                notes: 'احتفال بتخرج',
                createdAt: '2024-01-14T11:30:00',
                confirmedAt: '2024-01-14T12:00:00'
            },
            {
                id: 6,
                customerName: 'عمر حسن',
                customerPhone: '0506789012',
                customerEmail: 'omar@example.com',
                partySize: 2,
                date: '2024-01-17',
                time: '13:00',
                tableId: 6,
                tableName: 'طاولة 6',
                status: 'pending',
                type: 'lunch',
                notes: 'طلب بالقرب من النافذة',
                createdAt: '2024-01-15T08:20:00',
                confirmedAt: null
            }
        ];

        // Generate mock tables
        this.tables = [
            {
                id: 1,
                number: 1,
                capacity: 4,
                status: 'reserved',
                location: 'قرب النافذة',
                features: ['منطقة هادئة', 'إضاءة طبيعية']
            },
            {
                id: 2,
                number: 2,
                capacity: 4,
                status: 'reserved',
                location: 'وسط المطعم',
                features: ['قرب المطبخ', 'خدمة سريعة']
            },
            {
                id: 3,
                number: 3,
                capacity: 2,
                status: 'available',
                location: 'زاوية هادئة',
                features: ['خاص', 'مناسب للأزواج']
            },
            {
                id: 4,
                number: 4,
                capacity: 6,
                status: 'available',
                location: 'وسط المطعم',
                features: ['مناسب للمجموعات', 'مساحة واسعة']
            },
            {
                id: 5,
                number: 5,
                capacity: 8,
                status: 'reserved',
                location: 'قرب المدخل',
                features: ['مناسب للعائلات', 'سهولة الوصول']
            },
            {
                id: 6,
                number: 6,
                capacity: 2,
                status: 'available',
                location: 'قرب البار',
                features: ['أجواء اجتماعية', 'مشروبات سريعة']
            },
            {
                id: 7,
                number: 7,
                capacity: 4,
                status: 'available',
                location: 'خلفي',
                features: ['خاص', 'هادئ جداً']
            },
            {
                id: 8,
                number: 8,
                capacity: 4,
                status: 'maintenance',
                location: 'وسط المطعم',
                features: ['تحت الصيانة']
            }
        ];

        // Generate mock analytics
        this.analytics = {
            totalReservations: 156,
            todayReservations: 24,
            pendingReservations: 8,
            confirmedReservations: 132,
            cancelledReservations: 16,
            occupancyRate: 89,
            averagePartySize: 3.5,
            popularTimes: ['19:00', '20:00', '20:30'],
            popularDays: ['الجمعة', 'السبت'],
            revenueFromReservations: 45600,
            noShowRate: 8,
            repeatCustomers: 67,
            newCustomers: 89
        };

        this.renderDashboard();
    }

    // Dashboard Rendering
    renderDashboard() {
        this.renderCalendar();
        this.renderReservations();
        this.renderTables();
        this.renderAnalytics();
    }

    renderCalendar() {
        const grid = document.getElementById('calendarGrid');
        const title = document.getElementById('calendarTitle');
        
        // Set calendar title
        const monthNames = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 
                          'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
        title.textContent = `${monthNames[this.selectedDate.getMonth()]} ${this.selectedDate.getFullYear()}`;
        
        // Clear grid
        grid.innerHTML = '';
        
        // Add day headers
        const dayHeaders = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
        dayHeaders.forEach(day => {
            const header = document.createElement('div');
            header.className = 'calendar-day-header';
            header.textContent = day;
            grid.appendChild(header);
        });
        
        // Get first day of month
        const firstDay = new Date(this.selectedDate.getFullYear(), this.selectedDate.getMonth(), 1);
        const lastDay = new Date(this.selectedDate.getFullYear(), this.selectedDate.getMonth() + 1, 0);
        
        // Add empty cells for days before month starts
        for (let i = 0; i < firstDay.getDay(); i++) {
            const emptyDay = document.createElement('div');
            grid.appendChild(emptyDay);
        }
        
        // Add days of month
        for (let day = 1; day <= lastDay.getDate(); day++) {
            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day';
            
            const currentDate = new Date(this.selectedDate.getFullYear(), this.selectedDate.getMonth(), day);
            const dateString = this.formatDate(currentDate);
            
            // Check if today
            if (this.isToday(currentDate)) {
                dayElement.classList.add('today');
            }
            
            // Check if selected
            if (this.isSameDay(currentDate, this.selectedDate)) {
                dayElement.classList.add('selected');
            }
            
            // Check if has reservations
            const dayReservations = this.getReservationsByDate(dateString);
            if (dayReservations.length > 0) {
                dayElement.classList.add('has-reservations');
            }
            
            dayElement.innerHTML = `
                <div class="calendar-day-number">${day}</div>
                ${dayReservations.length > 0 ? `<div class="calendar-day-reservations">${dayReservations.length} حجز</div>` : ''}
            `;
            
            dayElement.addEventListener('click', () => this.selectDate(currentDate));
            grid.appendChild(dayElement);
        }
    }

    renderReservations() {
        const container = document.getElementById('reservationsList');
        const dateString = this.formatDate(this.selectedDate);
        const dayReservations = this.getReservationsByDate(dateString);
        
        if (dayReservations.length === 0) {
            container.innerHTML = `
                <div class="text-center text-gray-400 py-8">
                    <i class="fas fa-calendar-times fa-3x mb-4"></i>
                    <p>لا توجد حجوزات في هذا اليوم</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = dayReservations.map(reservation => `
            <div class="reservation-item">
                <div class="reservation-header-info">
                    <h4 class="reservation-customer">${reservation.customerName}</h4>
                    <div class="reservation-status ${reservation.status}">
                        ${reservation.status === 'confirmed' ? 'مؤكد' :
                          reservation.status === 'pending' ? 'في الانتظار' : 'ملغي'}
                    </div>
                </div>
                
                <div class="reservation-details">
                    <div class="reservation-detail">
                        <i class="fas fa-phone"></i>
                        ${reservation.customerPhone}
                    </div>
                    <div class="reservation-detail">
                        <i class="fas fa-users"></i>
                        ${reservation.partySize} أشخاص
                    </div>
                    <div class="reservation-detail">
                        <i class="fas fa-clock"></i>
                        ${reservation.time}
                    </div>
                    <div class="reservation-detail">
                        <i class="fas fa-table"></i>
                        ${reservation.tableName}
                    </div>
                    <div class="reservation-detail">
                        <i class="fas fa-utensils"></i>
                        ${this.getReservationType(reservation.type)}
                    </div>
                    <div class="reservation-detail">
                        <i class="fas fa-calendar"></i>
                        ${reservation.date}
                    </div>
                </div>
                
                ${reservation.notes ? `
                    <div class="reservation-notes">
                        <div class="notes-title">ملاحظات</div>
                        <div class="notes-text">${reservation.notes}</div>
                    </div>
                ` : ''}
                
                <div class="reservation-actions">
                    ${reservation.status === 'pending' ? `
                        <button class="reservation-action-btn confirm" onclick="reservationSystem.confirmReservation(${reservation.id})">
                            <i class="fas fa-check"></i> تأكيد
                        </button>
                    ` : ''}
                    <button class="reservation-action-btn edit" onclick="reservationSystem.editReservation(${reservation.id})">
                        <i class="fas fa-edit"></i> تعديل
                    </button>
                    <button class="reservation-action-btn cancel" onclick="reservationSystem.cancelReservation(${reservation.id})">
                        <i class="fas fa-times"></i> إلغاء
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderTables() {
        const container = document.getElementById('tablesGrid');
        
        container.innerHTML = this.tables.map(table => `
            <div class="table-card ${table.status === 'available' ? 'available' : 'reserved'} ${table.status === 'maintenance' ? 'reserved' : ''}" 
                 onclick="reservationSystem.selectTable(${table.id})">
                <div class="table-number">طاولة ${table.number}</div>
                <div class="table-capacity">
                    <i class="fas fa-users ml-1"></i>
                    ${table.capacity} أشخاص
                </div>
                <div class="table-status ${table.status}">
                    ${table.status === 'available' ? 'متاحة' :
                      table.status === 'reserved' ? 'محجوزة' : 'تحت الصيانة'}
                </div>
                <div class="text-sm text-gray-400 mt-2">
                    <i class="fas fa-map-marker-alt ml-1"></i>
                    ${table.location}
                </div>
                ${table.features.length > 0 ? `
                    <div class="text-xs text-gray-500 mt-1">
                        ${table.features.slice(0, 2).join(' • ')}
                    </div>
                ` : ''}
            </div>
        `).join('');
    }

    renderAnalytics() {
        const container = document.getElementById('analyticsGrid');
        
        container.innerHTML = `
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-calendar-check"></i>
                </div>
                <div class="analytics-value">${this.analytics.totalReservations}</div>
                <div class="analytics-label">إجمالي الحجوزات</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    12%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-percentage"></i>
                </div>
                <div class="analytics-value">${this.analytics.occupancyRate}%</div>
                <div class="analytics-label">معدل الإشغال</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    5%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-users"></i>
                </div>
                <div class="analytics-value">${this.analytics.averagePartySize}</div>
                <div class="analytics-label">متوسط حجم المجموعة</div>
                <div class="analytics-change negative">
                    <i class="fas fa-arrow-down ml-1"></i>
                    0.2
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-dollar-sign"></i>
                </div>
                <div class="analytics-value">${this.analytics.revenueFromReservations.toLocaleString()}</div>
                <div class="analytics-label">إيرادات الحجوزات</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    18%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-user-plus"></i>
                </div>
                <div class="analytics-value">${this.analytics.newCustomers}</div>
                <div class="analytics-label">عملاء جدد</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    15%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-redo"></i>
                </div>
                <div class="analytics-value">${this.analytics.repeatCustomers}</div>
                <div class="analytics-label">عملاء متكررون</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    8%
                </div>
            </div>
        `;
    }

    // Calendar Management
    selectDate(date) {
        this.selectedDate = date;
        this.renderCalendar();
        this.renderReservations();
    }

    previousMonth() {
        this.selectedDate.setMonth(this.selectedDate.getMonth() - 1);
        this.renderCalendar();
        this.renderReservations();
    }

    nextMonth() {
        this.selectedDate.setMonth(this.selectedDate.getMonth() + 1);
        this.renderCalendar();
        this.renderReservations();
    }

    goToToday() {
        this.selectedDate = new Date();
        this.renderCalendar();
        this.renderReservations();
    }

    // Reservation Management
    newReservation() {
        this.showModal('reservationModal');
        this.generateTimeSlots();
        this.setupReservationForm();
    }

    generateTimeSlots() {
        const container = document.getElementById('timeSlots');
        const timeSlots = [
            '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
            '14:00', '14:30', '18:00', '18:30', '19:00', '19:30',
            '20:00', '20:30', '21:00', '21:30', '22:00'
        ];
        
        container.innerHTML = timeSlots.map(time => `
            <div class="time-slot" onclick="reservationSystem.selectTimeSlot('${time}')">
                ${time}
            </div>
        `).join('');
    }

    selectTimeSlot(time) {
        document.querySelectorAll('.time-slot').forEach(slot => {
            slot.classList.remove('selected');
        });
        event.target.classList.add('selected');
    }

    setupReservationForm() {
        const form = document.getElementById('reservationForm');
        
        // Set minimum date to today
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('reservationDate').min = today;
        document.getElementById('reservationDate').value = today;
        
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveReservation();
        });
    }

    saveReservation() {
        const formData = {
            customerName: document.getElementById('customerName').value,
            customerPhone: document.getElementById('customerPhone').value,
            customerEmail: document.getElementById('customerEmail').value,
            partySize: parseInt(document.getElementById('partySize').value),
            date: document.getElementById('reservationDate').value,
            time: document.querySelector('.time-slot.selected')?.textContent || '',
            tableId: this.selectedTable,
            type: document.getElementById('reservationType').value,
            notes: document.getElementById('reservationNotes').value
        };
        
        // Find available table
        const availableTable = this.findAvailableTable(formData.partySize, formData.date, formData.time);
        if (!availableTable) {
            this.showNotification('لا توجد طاولات متاحة في هذا الوقت', 'error');
            return;
        }
        
        const newReservation = {
            id: this.reservations.length + 1,
            ...formData,
            tableId: availableTable.id,
            tableName: `طاولة ${availableTable.number}`,
            status: 'pending',
            createdAt: new Date().toISOString(),
            confirmedAt: null
        };
        
        this.reservations.push(newReservation);
        this.renderReservations();
        this.closeModal('reservationModal');
        this.showNotification('تم إنشاء الحجز بنجاح', 'success');
        
        // Send confirmation
        this.sendReservationConfirmation(newReservation);
    }

    findAvailableTable(partySize, date, time) {
        const suitableTables = this.tables.filter(table => 
            table.capacity >= partySize && 
            table.status === 'available'
        );
        
        // Find the smallest suitable table
        return suitableTables.reduce((best, table) => 
            !best || table.capacity < best.capacity ? table : best
        , null);
    }

    editReservation(reservationId) {
        const reservation = this.reservations.find(r => r.id === reservationId);
        if (reservation) {
            this.currentReservation = reservation;
            this.showEditReservationModal(reservation);
        }
    }

    showEditReservationModal(reservation) {
        const container = document.getElementById('editReservationContent');
        
        container.innerHTML = `
            <div class="form-group">
                <label class="form-label">اسم العميل</label>
                <input type="text" class="form-input" id="editCustomerName" value="${reservation.customerName}" required>
            </div>
            
            <div class="form-group">
                <label class="form-label">رقم الهاتف</label>
                <input type="tel" class="form-input" id="editCustomerPhone" value="${reservation.customerPhone}" required>
            </div>
            
            <div class="form-group">
                <label class="form-label">البريد الإلكتروني</label>
                <input type="email" class="form-input" id="editCustomerEmail" value="${reservation.customerEmail || ''}">
            </div>
            
            <div class="form-group">
                <label class="form-label">عدد الأشخاص</label>
                <select class="form-select" id="editPartySize" required>
                    <option value="1" ${reservation.partySize == 1 ? 'selected' : ''}>1 شخص</option>
                    <option value="2" ${reservation.partySize == 2 ? 'selected' : ''}>2 أشخاص</option>
                    <option value="3" ${reservation.partySize == 3 ? 'selected' : ''}>3 أشخاص</option>
                    <option value="4" ${reservation.partySize == 4 ? 'selected' : ''}>4 أشخاص</option>
                    <option value="5" ${reservation.partySize == 5 ? 'selected' : ''}>5 أشخاص</option>
                    <option value="6" ${reservation.partySize == 6 ? 'selected' : ''}>6 أشخاص</option>
                    <option value="7" ${reservation.partySize == 7 ? 'selected' : ''}>7 أشخاص</option>
                    <option value="8" ${reservation.partySize == 8 ? 'selected' : ''}>8 أشخاص</option>
                    <option value="9" ${reservation.partySize == 9 ? 'selected' : ''}>9 أشخاص</option>
                    <option value="10" ${reservation.partySize >= 10 ? 'selected' : ''}>10+ أشخاص</option>
                </select>
            </div>
            
            <div class="form-group">
                <label class="form-label">التاريخ</label>
                <input type="date" class="form-input" id="editReservationDate" value="${reservation.date}" required>
            </div>
            
            <div class="form-group">
                <label class="form-label">الوقت</label>
                <input type="time" class="form-input" id="editReservationTime" value="${reservation.time}" required>
            </div>
            
            <div class="form-group">
                <label class="form-label">نوع الحجز</label>
                <select class="form-select" id="editReservationType">
                    <option value="dinner" ${reservation.type == 'dinner' ? 'selected' : ''}>عشاء</option>
                    <option value="lunch" ${reservation.type == 'lunch' ? 'selected' : ''}>غداء</option>
                    <option value="breakfast" ${reservation.type == 'breakfast' ? 'selected' : ''}>إفطار</option>
                    <option value="special" ${reservation.type == 'special' ? 'selected' : ''}>مناسبة خاصة</option>
                    <option value="business" ${reservation.type == 'business' ? 'selected' : ''}>عمل تجاري</option>
                </select>
            </div>
            
            <div class="form-group">
                <label class="form-label">ملاحظات إضافية</label>
                <textarea class="form-textarea" id="editReservationNotes" rows="3">${reservation.notes || ''}</textarea>
            </div>
        `;
        
        this.showModal('editReservationModal');
        
        // Setup form submission
        document.getElementById('editReservationForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.updateReservation();
        });
    }

    updateReservation() {
        const reservation = this.currentReservation;
        
        reservation.customerName = document.getElementById('editCustomerName').value;
        reservation.customerPhone = document.getElementById('editCustomerPhone').value;
        reservation.customerEmail = document.getElementById('editCustomerEmail').value;
        reservation.partySize = parseInt(document.getElementById('editPartySize').value);
        reservation.date = document.getElementById('editReservationDate').value;
        reservation.time = document.getElementById('editReservationTime').value;
        reservation.type = document.getElementById('editReservationType').value;
        reservation.notes = document.getElementById('editReservationNotes').value;
        
        this.renderReservations();
        this.closeModal('editReservationModal');
        this.showNotification('تم تحديث الحجز بنجاح', 'success');
    }

    confirmReservation(reservationId) {
        const reservation = this.reservations.find(r => r.id === reservationId);
        if (reservation) {
            reservation.status = 'confirmed';
            reservation.confirmedAt = new Date().toISOString();
            
            // Update table status
            const table = this.tables.find(t => t.id === reservation.tableId);
            if (table) {
                table.status = 'reserved';
            }
            
            this.renderReservations();
            this.renderTables();
            this.showNotification('تم تأكيد الحجز بنجاح', 'success');
            
            // Send confirmation
            this.sendReservationConfirmation(reservation);
        }
    }

    cancelReservation(reservationId) {
        if (confirm('هل أنت متأكد من إلغاء هذا الحجز؟')) {
            const reservation = this.reservations.find(r => r.id === reservationId);
            if (reservation) {
                reservation.status = 'cancelled';
                
                // Update table status
                const table = this.tables.find(t => t.id === reservation.tableId);
                if (table) {
                    table.status = 'available';
                }
                
                this.renderReservations();
                this.renderTables();
                this.showNotification('تم إلغاء الحجز', 'info');
                
                // Send cancellation notice
                this.sendCancellationNotice(reservation);
            }
        }
    }

    // Table Management
    selectTable(tableId) {
        const table = this.tables.find(t => t.id === tableId);
        if (table && table.status === 'available') {
            this.selectedTable = tableId;
            
            // Update UI
            document.querySelectorAll('.table-card').forEach(card => {
                card.classList.remove('selected');
            });
            event.currentTarget.classList.add('selected');
        }
    }

    manageTables() {
        this.showNotification('جاري فتح إدارة الطاولات...', 'info');
    }

    viewTableLayout() {
        this.showNotification('جاري عرض المخطط...', 'info');
    }

    addTable() {
        this.showNotification('جاري إضافة طاولة جديدة...', 'info');
    }

    refreshTables() {
        this.showNotification('جاري تحديث الطاولات...', 'info');
        this.renderTables();
    }

    // Analytics and Reports
    viewTodayReservations() {
        this.goToToday();
        this.showNotification('تم عرض حجوزات اليوم', 'info');
    }

    exportTodayReservations() {
        this.showNotification('جاري تصدير حجوزات اليوم...', 'info');
        
        setTimeout(() => {
            const link = document.createElement('a');
            link.href = '#';
            link.download = 'today-reservations.csv';
            link.click();
            this.showNotification('تم تصدير الحجوزات بنجاح', 'success');
        }, 2000);
    }

    viewUpcomingReservations() {
        this.showNotification('جاري عرض الحجوزات القادمة...', 'info');
    }

    manageWaitlist() {
        this.showNotification('جاري فتح قائمة الانتظار...', 'info');
    }

    refreshAnalytics() {
        this.showNotification('جاري تحديث التحليلات...', 'info');
        this.renderAnalytics();
    }

    generateReport() {
        this.showNotification('جاري إنشاء التقرير...', 'info');
        
        setTimeout(() => {
            const link = document.createElement('a');
            link.href = '#';
            link.download = 'reservation-report.pdf';
            link.click();
            this.showNotification('تم إنشاء التقرير بنجاح', 'success');
        }, 3000);
    }

    // Utility Methods
    formatDate(date) {
        return date.toISOString().split('T')[0];
    }

    isToday(date) {
        const today = new Date();
        return date.getDate() === today.getDate() &&
               date.getMonth() === today.getMonth() &&
               date.getFullYear() === today.getFullYear();
    }

    isSameDay(date1, date2) {
        return date1.getDate() === date2.getDate() &&
               date1.getMonth() === date2.getMonth() &&
               date1.getFullYear() === date2.getFullYear();
    }

    getReservationsByDate(dateString) {
        return this.reservations.filter(r => r.date === dateString);
    }

    getReservationType(type) {
        const types = {
            'dinner': 'عشاء',
            'lunch': 'غداء',
            'breakfast': 'إفطار',
            'special': 'مناسبة خاصة',
            'family': 'عائلي',
            'business': 'عمل تجاري'
        };
        return types[type] || type;
    }

    sendReservationConfirmation(reservation) {
        // Simulate sending confirmation
        this.showNotification(`تم إرسال تأكيد الحجز إلى ${reservation.customerPhone}`, 'success');
    }

    sendCancellationNotice(reservation) {
        // Simulate sending cancellation notice
        this.showNotification(`تم إرسال إشعار الإلغاء إلى ${reservation.customerPhone}`, 'info');
    }

    // Modal Management
    showModal(modalId) {
        document.getElementById(modalId).classList.remove('hidden');
    }

    closeModal(modalId) {
        document.getElementById(modalId).classList.add('hidden');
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
                console.log('Reservation system WebSocket connected');
                this.showNotification('تم الاتصال بنظام الحجوزات', 'success');
            };
            
            this.wsConnection.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleWebSocketMessage(data);
            };
            
            this.wsConnection.onerror = (error) => {
                console.error('Reservation system WebSocket error:', error);
            };
            
            this.wsConnection.onclose = () => {
                console.log('Reservation system WebSocket disconnected');
                this.showNotification('انقطع الاتصال بنظام الحجوزات', 'warning');
                setTimeout(() => this.connectWebSocket(), 5000);
            };
        } catch (error) {
            console.error('Failed to connect reservation system WebSocket:', error);
        }
    }

    handleWebSocketMessage(data) {
        switch (data.type) {
            case 'new_reservation':
                this.handleNewReservation(data.reservation);
                break;
            case 'reservation_update':
                this.handleReservationUpdate(data.reservation);
                break;
            case 'table_status_change':
                this.handleTableStatusChange(data.table);
                break;
            case 'analytics_update':
                this.handleAnalyticsUpdate(data.analytics);
                break;
        }
    }

    handleNewReservation(reservation) {
        this.reservations.unshift(reservation);
        this.renderReservations();
        this.showNotification('حجز جديد متاح', 'info');
    }

    handleReservationUpdate(reservation) {
        const index = this.reservations.findIndex(r => r.id === reservation.id);
        if (index !== -1) {
            this.reservations[index] = { ...this.reservations[index], ...reservation };
            this.renderReservations();
            this.showNotification(`تم تحديث الحجز: ${reservation.customerName}`, 'info');
        }
    }

    handleTableStatusChange(table) {
        const index = this.tables.findIndex(t => t.id === table.id);
        if (index !== -1) {
            this.tables[index] = { ...this.tables[index], ...table };
            this.renderTables();
        }
    }

    handleAnalyticsUpdate(analytics) {
        this.analytics = { ...this.analytics, ...analytics };
        this.renderAnalytics();
    }

    // Real-time updates
    startRealTimeUpdates() {
        // Update analytics every 60 seconds
        setInterval(() => {
            this.updateAnalytics();
        }, 60000);
        
        // Check for upcoming reservations every 5 minutes
        setInterval(() => {
            this.checkUpcomingReservations();
        }, 300000);
        
        // Send reminders 1 hour before reservation
        setInterval(() => {
            this.sendReminders();
        }, 60000);
    }

    updateAnalytics() {
        // Simulate analytics update
        this.analytics.totalReservations += Math.floor(Math.random() * 3);
        this.analytics.occupancyRate = Math.min(100, this.analytics.occupancyRate + Math.random() * 2);
        this.renderAnalytics();
    }

    checkUpcomingReservations() {
        const now = new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        const tomorrowReservations = this.getReservationsByDate(this.formatDate(tomorrow));
        if (tomorrowReservations.length > 0) {
            this.showNotification(`يوجد ${tomorrowReservations.length} حجز غداً`, 'info');
        }
    }

    sendReminders() {
        const now = new Date();
        const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);
        
        this.reservations.forEach(reservation => {
            if (reservation.status === 'confirmed') {
                const reservationDateTime = new Date(`${reservation.date}T${reservation.time}`);
                if (reservationDateTime <= oneHourLater && reservationDateTime > now) {
                    // Send reminder (simulated)
                    this.showNotification(`تم إرسال تذكير للعميل ${reservation.customerName}`, 'info');
                }
            }
        });
    }

    // Event Listeners
    setupEventListeners() {
        // Handle keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'n') {
                e.preventDefault();
                this.newReservation();
            }
            if (e.ctrlKey && e.key === 't') {
                e.preventDefault();
                this.goToToday();
            }
            if (e.ctrlKey && e.key === 'r') {
                e.preventDefault();
                this.refreshAnalytics();
            }
            if (e.key === 'Escape') {
                // Close any open modals
                document.querySelectorAll('.modal:not(.hidden)').forEach(modal => {
                    modal.classList.add('hidden');
                });
            }
        });
        
        // Handle form submissions
        document.querySelectorAll('form').forEach(form => {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const submitBtn = form.querySelector('button[type="submit"]');
                if (submitBtn) {
                    submitBtn.click();
                }
            });
        });
        
        // Handle modal close buttons
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', () => {
                const modal = btn.closest('.modal');
                if (modal) {
                    modal.classList.add('hidden');
                }
            });
        });
        
        // Handle modal background clicks
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.add('hidden');
                }
            });
        });
    }
}

// Initialize reservation system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.reservationSystem = new ReservationBookingSystem();
});

// Make reservationSystem globally accessible
window.reservationSystem = reservationSystem;
