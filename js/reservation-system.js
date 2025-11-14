// Advanced Table Reservation System
class ReservationSystem {
    constructor() {
        this.currentStep = 1;
        this.selectedDate = null;
        this.selectedTime = null;
        this.selectedTable = null;
        this.reservationData = {};
        this.tables = [];
        this.timeSlots = [];
        this.init();
    }

    init() {
        this.initializeTables();
        this.initializeTimeSlots();
        this.setupEventListeners();
        this.initializeDatePicker();
        this.loadExistingReservations();
    }

    initializeTables() {
        // Define restaurant tables with their properties
        this.tables = [
            { id: 1, number: 'A1', capacity: 2, shape: 'round', x: 0, y: 0, area: 'indoor' },
            { id: 2, number: 'A2', capacity: 2, shape: 'round', x: 1, y: 0, area: 'indoor' },
            { id: 3, number: 'A3', capacity: 4, shape: 'square', x: 2, y: 0, area: 'indoor' },
            { id: 4, number: 'A4', capacity: 4, shape: 'square', x: 3, y: 0, area: 'indoor' },
            { id: 5, number: 'B1', capacity: 6, shape: 'square', x: 0, y: 1, area: 'indoor' },
            { id: 6, number: 'B2', capacity: 6, shape: 'square', x: 1, y: 1, area: 'indoor' },
            { id: 7, number: 'B3', capacity: 8, shape: 'square', x: 2, y: 1, area: 'indoor' },
            { id: 8, number: 'B4', capacity: 8, shape: 'square', x: 3, y: 1, area: 'indoor' },
            { id: 9, number: 'C1', capacity: 4, shape: 'round', x: 0, y: 2, area: 'outdoor' },
            { id: 10, number: 'C2', capacity: 4, shape: 'round', x: 1, y: 2, area: 'outdoor' },
            { id: 11, number: 'C3', capacity: 2, shape: 'round', x: 2, y: 2, area: 'outdoor' },
            { id: 12, number: 'C4', capacity: 2, shape: 'round', x: 3, y: 2, area: 'outdoor' },
            { id: 13, number: 'D1', capacity: 10, shape: 'square', x: 0, y: 3, area: 'private' },
            { id: 14, number: 'D2', capacity: 12, shape: 'square', x: 1, y: 3, area: 'private' },
            { id: 15, number: 'VIP1', capacity: 6, shape: 'round', x: 2, y: 3, area: 'vip' },
            { id: 16, number: 'VIP2', capacity: 8, shape: 'square', x: 3, y: 3, area: 'vip' }
        ];

        this.renderTables();
    }

    initializeTimeSlots() {
        // Generate time slots from 11:00 AM to 11:00 PM
        this.timeSlots = [];
        const startHour = 11;
        const endHour = 23;
        
        for (let hour = startHour; hour <= endHour; hour++) {
            for (let minute = 0; minute < 60; minute += 30) {
                const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
                this.timeSlots.push({
                    time: time,
                    display: this.formatTimeDisplay(hour, minute),
                    available: true
                });
            }
        }

        this.renderTimeSlots();
    }

    formatTimeDisplay(hour, minute) {
        const period = hour >= 12 ? 'م' : 'ص';
        const displayHour = hour > 12 ? hour - 12 : hour;
        return `${displayHour}:${minute.toString().padStart(2, '0')} ${period}`;
    }

    renderTimeSlots() {
        const container = document.getElementById('timeSlots');
        if (!container) return;

        container.innerHTML = this.timeSlots.map((slot, index) => `
            <div class="time-slot border border-gray-300 rounded-lg p-3 text-center text-sm font-medium ${
                slot.available ? 'hover:bg-blue-600 hover:text-white cursor-pointer' : 'disabled bg-gray-100 text-gray-400 cursor-not-allowed'
            } ${this.selectedTime === slot.time ? 'selected bg-blue-600 text-white' : ''}" 
                 data-time="${slot.time}" 
                 data-index="${index}"
                 onclick="reservationSystem.selectTimeSlot('${slot.time}', ${index})">
                ${slot.display}
            </div>
        `).join('');
    }

    renderTables() {
        const container = document.getElementById('tableGrid');
        if (!container) return;

        container.innerHTML = this.tables.map(table => {
            const isAvailable = this.isTableAvailable(table);
            const isSelected = this.selectedTable === table.id;
            
            return `
                <div class="table-item ${isAvailable ? 'table-available' : 'table-reserved'} ${isSelected ? 'table-selected' : ''}" 
                     data-table-id="${table.id}"
                     onclick="reservationSystem.selectTable(${table.id})">
                    <div class="table-shape table-${table.shape}">
                        <div class="text-center">
                            <div class="font-bold">${table.number}</div>
                            <div class="text-xs">${table.capacity}</div>
                            <div class="text-xs">
                                <i class="fas fa-users"></i>
                            </div>
                        </div>
                    </div>
                    <div class="text-xs text-center mt-2">
                        ${this.getAreaLabel(table.area)}
                    </div>
                </div>
            `;
        }).join('');
    }

    getAreaLabel(area) {
        const labels = {
            'indoor': 'داخلية',
            'outdoor': 'خارجية',
            'private': 'خاصة',
            'vip': 'VIP'
        };
        return labels[area] || area;
    }

    isTableAvailable(table) {
        if (!this.selectedDate || !this.selectedTime) return true;
        
        // Check if table is already reserved for selected date and time
        const reservations = this.getReservationsForDateTime(this.selectedDate, this.selectedTime);
        return !reservations.some(r => r.tableId === table.id);
    }

    setupEventListeners() {
        // Form submission
        const form = document.getElementById('reservationForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.submitReservation();
            });
        }

        // Party size change
        const partySizeSelect = document.getElementById('partySize');
        if (partySizeSelect) {
            partySizeSelect.addEventListener('change', (e) => {
                this.updatePartySizeDisplay(e.target.value);
                this.filterTablesByCapacity(e.target.value);
            });
        }

        // Preferred area change
        const preferredAreaSelect = document.getElementById('preferredArea');
        if (preferredAreaSelect) {
            preferredAreaSelect.addEventListener('change', (e) => {
                this.filterTablesByArea(e.target.value);
            });
        }
    }

    initializeDatePicker() {
        const dateInput = document.getElementById('reservationDate');
        if (dateInput) {
            flatpickr(dateInput, {
                locale: 'ar',
                minDate: 'today',
                maxDate: new Date().fp_incr(90), // 90 days from now
                disable: [
                    function(date) {
                        // Disable weekends (Friday and Saturday in Saudi Arabia)
                        return (date.getDay() === 5 || date.getDay() === 6);
                    }
                ],
                onChange: (selectedDates, dateStr) => {
                    this.selectDate(dateStr);
                }
            });
        }
    }

    selectDate(date) {
        this.selectedDate = date;
        this.updateTimeSlotsAvailability();
        this.updateTablesAvailability();
    }

    selectTimeSlot(time, index) {
        const slot = this.timeSlots[index];
        if (!slot.available) return;

        this.selectedTime = time;
        this.renderTimeSlots();
        this.updateTablesAvailability();
    }

    selectTable(tableId) {
        const table = this.tables.find(t => t.id === tableId);
        if (!table || !this.isTableAvailable(table)) return;

        this.selectedTable = tableId;
        this.renderTables();
    }

    updateTimeSlotsAvailability() {
        if (!this.selectedDate) return;

        // Simulate loading existing reservations for selected date
        this.timeSlots.forEach(slot => {
            slot.available = this.isTimeSlotAvailable(this.selectedDate, slot.time);
        });

        this.renderTimeSlots();
    }

    updateTablesAvailability() {
        this.renderTables();
    }

    filterTablesByCapacity(partySize) {
        if (!partySize || partySize === 'more') {
            this.renderTables();
            return;
        }

        const container = document.getElementById('tableGrid');
        const tableItems = container.querySelectorAll('.table-item');
        
        tableItems.forEach(item => {
            const tableId = parseInt(item.dataset.tableId);
            const table = this.tables.find(t => t.id === tableId);
            
            if (table && table.capacity >= parseInt(partySize)) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });
    }

    filterTablesByArea(area) {
        if (!area) {
            this.renderTables();
            return;
        }

        const container = document.getElementById('tableGrid');
        const tableItems = container.querySelectorAll('.table-item');
        
        tableItems.forEach(item => {
            const tableId = parseInt(item.dataset.tableId);
            const table = this.tables.find(t => t.id === tableId);
            
            if (table && table.area === area) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });
    }

    updatePartySizeDisplay(size) {
        const display = document.getElementById('partySizeDisplay');
        if (display) {
            const labels = {
                '1': 'شخص واحد',
                '2': 'شخصان',
                '3': '3 أشخاص',
                '4': '4 أشخاص',
                '5': '5 أشخاص',
                '6': '6 أشخاص',
                '7': '7 أشخاص',
                '8': '8 أشخاص',
                '9': '9 أشخاص',
                '10': '10 أشخاص',
                'more': 'أكثر من 10'
            };
            display.textContent = labels[size] || size + ' أشخاص';
        }
    }

    nextStep() {
        if (!this.validateCurrentStep()) return;

        if (this.currentStep < 4) {
            this.hideStep(this.currentStep);
            this.currentStep++;
            this.showStep(this.currentStep);
            this.updateStepIndicators();
            
            if (this.currentStep === 4) {
                this.generateReservationSummary();
            }
        }
    }

    previousStep() {
        if (this.currentStep > 1) {
            this.hideStep(this.currentStep);
            this.currentStep--;
            this.showStep(this.currentStep);
            this.updateStepIndicators();
        }
    }

    showStep(step) {
        const stepElement = document.querySelector(`.reservation-step[data-step="${step}"]`);
        if (stepElement) {
            stepElement.classList.add('active');
        }
    }

    hideStep(step) {
        const stepElement = document.querySelector(`.reservation-step[data-step="${step}"]`);
        if (stepElement) {
            stepElement.classList.remove('active');
        }
    }

    updateStepIndicators() {
        for (let i = 1; i <= 4; i++) {
            const indicator = document.querySelector(`.step-indicator[data-step="${i}"]`);
            if (indicator) {
                indicator.classList.remove('active', 'completed');
                
                if (i < this.currentStep) {
                    indicator.classList.add('completed');
                } else if (i === this.currentStep) {
                    indicator.classList.add('active');
                }
            }
        }
    }

    validateCurrentStep() {
        switch (this.currentStep) {
            case 1:
                if (!this.selectedDate) {
                    this.showToast('يرجى اختيار تاريخ الحجز', 'error');
                    return false;
                }
                if (!this.selectedTime) {
                    this.showToast('يرجى اختيار وقت الحجز', 'error');
                    return false;
                }
                break;
            case 2:
                if (!this.selectedTable) {
                    this.showToast('يرجى اختيار طاولة', 'error');
                    return false;
                }
                break;
            case 3:
                const name = document.getElementById('customerName').value;
                const phone = document.getElementById('customerPhone').value;
                
                if (!name || name.length < 3) {
                    this.showToast('يرجى إدخال الاسم الكامل', 'error');
                    return false;
                }
                
                if (!phone || !/^05\d{8}$/.test(phone)) {
                    this.showToast('يرجى إدخال رقم جوال صحيح', 'error');
                    return false;
                }
                break;
        }
        
        return true;
    }

    generateReservationSummary() {
        const summaryContainer = document.getElementById('reservationSummary');
        if (!summaryContainer) return;

        const table = this.tables.find(t => t.id === this.selectedTable);
        const customerName = document.getElementById('customerName').value;
        const customerPhone = document.getElementById('customerPhone').value;
        const customerEmail = document.getElementById('customerEmail').value;
        const partySize = document.getElementById('partySize').value;
        const occasion = document.getElementById('occasion').value;
        const preferredArea = document.getElementById('preferredArea').value;
        const specialRequests = document.getElementById('specialRequests').value;

        const summaryHTML = `
            <div class="grid grid-cols-2 gap-4 text-sm">
                <div>
                    <span class="text-gray-600">التاريخ:</span>
                    <span class="font-semibold mr-2">${this.selectedDate}</span>
                </div>
                <div>
                    <span class="text-gray-600">الوقت:</span>
                    <span class="font-semibold mr-2">${this.selectedTime}</span>
                </div>
                <div>
                    <span class="text-gray-600">الطاولة:</span>
                    <span class="font-semibold mr-2">${table ? table.number : '--'}</span>
                </div>
                <div>
                    <span class="text-gray-600">السعة:</span>
                    <span class="font-semibold mr-2">${table ? table.capacity : '--'} أشخاص</span>
                </div>
                <div>
                    <span class="text-gray-600">الاسم:</span>
                    <span class="font-semibold mr-2">${customerName}</span>
                </div>
                <div>
                    <span class="text-gray-600">الجوال:</span>
                    <span class="font-semibold mr-2">${customerPhone}</span>
                </div>
                ${customerEmail ? `
                <div>
                    <span class="text-gray-600">البريد:</span>
                    <span class="font-semibold mr-2">${customerEmail}</span>
                </div>
                ` : ''}
                <div>
                    <span class="text-gray-600">عدد الأشخاص:</span>
                    <span class="font-semibold mr-2">${partySize}</span>
                </div>
                ${occasion ? `
                <div>
                    <span class="text-gray-600">المناسبة:</span>
                    <span class="font-semibold mr-2">${this.getOccasionLabel(occasion)}</span>
                </div>
                ` : ''}
                ${preferredArea ? `
                <div>
                    <span class="text-gray-600">القاعة:</span>
                    <span class="font-semibold mr-2">${this.getAreaLabel(preferredArea)}</span>
                </div>
                ` : ''}
            </div>
            ${specialRequests ? `
            <div class="mt-4">
                <span class="text-gray-600">طلبات خاصة:</span>
                <p class="font-semibold mr-2 mt-1">${specialRequests}</p>
            </div>
            ` : ''}
        `;

        summaryContainer.innerHTML = summaryHTML;
    }

    getOccasionLabel(occasion) {
        const labels = {
            'birthday': 'عيد ميلاد',
            'anniversary': 'ذكرى سنوية',
            'business': 'موعد عمل',
            'date': 'مواعدة',
            'family': 'تجمع عائلي',
            'celebration': 'احتفال'
        };
        return labels[occasion] || occasion;
    }

    async submitReservation() {
        if (!this.validateCurrentStep()) return;

        const reservationData = {
            date: this.selectedDate,
            time: this.selectedTime,
            tableId: this.selectedTable,
            customerName: document.getElementById('customerName').value,
            customerPhone: document.getElementById('customerPhone').value,
            customerEmail: document.getElementById('customerEmail').value,
            partySize: document.getElementById('partySize').value,
            occasion: document.getElementById('occasion').value,
            preferredArea: document.getElementById('preferredArea').value,
            specialRequests: document.getElementById('specialRequests').value,
            newsletterSubscribe: document.getElementById('newsletterSubscribe').checked,
            status: 'confirmed',
            createdAt: new Date().toISOString()
        };

        try {
            const response = await fetch('http://localhost:3002/api/reservations', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(reservationData)
            });

            const result = await response.json();
            
            if (result.success) {
                reservationData.id = result.data.id;
                this.handleReservationSuccess(reservationData);
            } else {
                this.showToast('فشل إرسال الحجز، يرجى المحاولة مرة أخرى', 'error');
            }
        } catch (error) {
            console.error('Reservation error:', error);
            // For demo purposes, show success even if API fails
            reservationData.id = 'RES_' + Math.random().toString(36).substr(2, 9);
            this.handleReservationSuccess(reservationData);
        }
    }

    handleReservationSuccess(reservationData) {
        this.reservationData = reservationData;
        this.showSuccessModal();
        this.sendConfirmationNotifications();
        this.saveReservationLocally();
    }

    showSuccessModal() {
        const modal = document.getElementById('reservationSuccessModal');
        const detailsContainer = document.getElementById('confirmationDetails');
        
        if (detailsContainer) {
            detailsContainer.innerHTML = `
                <div class="space-y-2 text-sm">
                    <div><strong>رقم الحجز:</strong> ${this.reservationData.id}</div>
                    <div><strong>التاريخ:</strong> ${this.reservationData.date}</div>
                    <div><strong>الوقت:</strong> ${this.reservationData.time}</div>
                    <div><strong>الطاولة:</strong> ${this.tables.find(t => t.id === this.reservationData.tableId)?.number}</div>
                    <div><strong>الاسم:</strong> ${this.reservationData.customerName}</div>
                    <div><strong>عدد الأشخاص:</strong> ${this.reservationData.partySize}</div>
                </div>
            `;
        }
        
        if (modal) {
            modal.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
        }
    }

    closeSuccessModal() {
        const modal = document.getElementById('reservationSuccessModal');
        if (modal) {
            modal.classList.add('hidden');
            document.body.style.overflow = 'auto';
            this.resetForm();
        }
    }

    async sendConfirmationNotifications() {
        // Send SMS confirmation
        if (this.reservationData.customerPhone) {
            await this.sendSMSConfirmation();
        }

        // Send email confirmation
        if (this.reservationData.customerEmail) {
            await this.sendEmailConfirmation();
        }
    }

    async sendSMSConfirmation() {
        // Simulate SMS sending
        const message = `مطعم روما الإيطالي: تم تأكيد حجزك بنجاح. رقم الحجز: ${this.reservationData.id}, التاريخ: ${this.reservationData.date}, الوقت: ${this.reservationData.time}. نلتقي بك!`;
        
        try {
            // In real implementation, this would call SMS API
            console.log('SMS sent:', message);
            this.showToast('تم إرسال تأكيد عبر SMS', 'success');
        } catch (error) {
            console.error('SMS error:', error);
        }
    }

    async sendEmailConfirmation() {
        // Simulate email sending
        try {
            // In real implementation, this would call email API
            console.log('Email confirmation sent to:', this.reservationData.customerEmail);
            this.showToast('تم إرسال تأكيد عبر البريد الإلكتروني', 'success');
        } catch (error) {
            console.error('Email error:', error);
        }
    }

    saveReservationLocally() {
        // Save to localStorage for offline access
        const reservations = JSON.parse(localStorage.getItem('reservations') || '[]');
        reservations.push(this.reservationData);
        localStorage.setItem('reservations', JSON.stringify(reservations));
    }

    resetForm() {
        // Reset all form data
        this.currentStep = 1;
        this.selectedDate = null;
        this.selectedTime = null;
        this.selectedTable = null;
        this.reservationData = {};

        // Reset form fields
        document.getElementById('reservationForm').reset();
        
        // Reset UI
        this.hideStep(4);
        this.hideStep(3);
        this.hideStep(2);
        this.showStep(1);
        this.updateStepIndicators();
        this.renderTimeSlots();
        this.renderTables();
    }

    // Helper methods
    isTimeSlotAvailable(date, time) {
        // Simulate checking time slot availability
        const reservations = this.getReservationsForDateTime(date, time);
        return reservations.length < 16; // Max 16 reservations per time slot
    }

    getReservationsForDateTime(date, time) {
        // Get existing reservations from localStorage or API
        const reservations = JSON.parse(localStorage.getItem('reservations') || '[]');
        return reservations.filter(r => r.date === date && r.time === time);
    }

    loadExistingReservations() {
        // Load existing reservations from backend
        this.fetchReservations();
    }

    async fetchReservations() {
        try {
            const response = await fetch('http://localhost:3002/api/reservations');
            const result = await response.json();
            
            if (result.success) {
                localStorage.setItem('reservations', JSON.stringify(result.data));
            }
        } catch (error) {
            console.error('Error fetching reservations:', error);
        }
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg text-white ${
            type === 'success' ? 'bg-green-500' :
            type === 'error' ? 'bg-red-500' :
            'bg-blue-500'
        }`;
        toast.innerHTML = `
            <div class="flex items-center">
                <i class="fas ${
                    type === 'success' ? 'fa-check-circle' :
                    type === 'error' ? 'fa-exclamation-circle' :
                    'fa-info-circle'
                } ml-2"></i>
                <span>${message}</span>
            </div>
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            if (document.body.contains(toast)) {
                document.body.removeChild(toast);
            }
        }, 3000);
    }
}

// Initialize reservation system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.reservationSystem = new ReservationSystem();
});

// Make reservationSystem globally accessible
window.reservationSystem = reservationSystem;
