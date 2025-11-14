// Restaurant Hours and Status Management
class RestaurantHours {
    constructor(options = {}) {
        this.hours = options.hours || {
            sunday: { open: '11:00', close: '23:00', closed: false },
            monday: { open: '11:00', close: '23:00', closed: false },
            tuesday: { open: '11:00', close: '23:00', closed: false },
            wednesday: { open: '11:00', close: '23:00', closed: false },
            thursday: { open: '11:00', close: '23:00', closed: false },
            friday: { open: '11:00', close: '23:00', closed: false },
            saturday: { open: '11:00', close: '23:00', closed: false }
        };
        
        this.timezone = options.timezone || 'Asia/Riyadh';
        this.init();
    }

    init() {
        this.updateStatus();
        this.renderHoursDisplay();
        this.setupAutoUpdate();
    }

    getCurrentTime() {
        return new Date();
    }

    getCurrentDay() {
        const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        return days[this.getCurrentTime().getDay()];
    }

    isOpen() {
        const now = this.getCurrentTime();
        const currentDay = this.getCurrentDay();
        const dayHours = this.hours[currentDay];

        if (dayHours.closed) {
            return false;
        }

        const currentTime = now.getHours() * 60 + now.getMinutes();
        const [openHour, openMin] = dayHours.open.split(':').map(Number);
        const [closeHour, closeMin] = dayHours.close.split(':').map(Number);
        
        const openTime = openHour * 60 + openMin;
        const closeTime = closeHour * 60 + closeMin;

        return currentTime >= openTime && currentTime < closeTime;
    }

    getNextOpenTime() {
        const now = this.getCurrentTime();
        let daysAhead = 1;
        
        while (daysAhead <= 7) {
            const futureDate = new Date(now);
            futureDate.setDate(now.getDate() + daysAhead);
            const futureDay = this.getCurrentDay();
            
            if (!this.hours[futureDay].closed) {
                return {
                    day: futureDay,
                    time: this.hours[futureDay].open,
                    date: futureDate
                };
            }
            daysAhead++;
        }
        
        return null;
    }

    getTodayHours() {
        const currentDay = this.getCurrentDay();
        return this.hours[currentDay];
    }

    getStatusMessage() {
        if (this.isOpen()) {
            const dayHours = this.getTodayHours();
            return {
                status: 'open',
                message: 'مفتوح الآن',
                subMessage: `يغلق في ${dayHours.close}`,
                color: 'text-green-600',
                bgColor: 'bg-green-100',
                icon: 'fas fa-check-circle'
            };
        } else {
            const nextOpen = this.getNextOpenTime();
            if (nextOpen) {
                const dayNames = {
                    sunday: 'الأحد',
                    monday: 'الاثنين', 
                    tuesday: 'الثلاثاء',
                    wednesday: 'الأربعاء',
                    thursday: 'الخميس',
                    friday: 'الجمعة',
                    saturday: 'السبت'
                };
                
                return {
                    status: 'closed',
                    message: 'مغلق الآن',
                    subMessage: `يفتح ${dayNames[nextOpen.day]} في ${nextOpen.time}`,
                    color: 'text-red-600',
                    bgColor: 'bg-red-100',
                    icon: 'fas fa-times-circle'
                };
            } else {
                return {
                    status: 'closed',
                    message: 'مغلق',
                    subMessage: 'سنفتح قريباً',
                    color: 'text-red-600',
                    bgColor: 'bg-red-100',
                    icon: 'fas fa-times-circle'
                };
            }
        }
    }

    updateStatus() {
        const statusElements = document.querySelectorAll('[data-restaurant-status]');
        const status = this.getStatusMessage();

        statusElements.forEach(element => {
            element.className = `inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${status.bgColor} ${status.color}`;
            element.innerHTML = `
                <i class="${status.icon} ml-2"></i>
                ${status.message}
            `;
        });

        // Update detailed status if element exists
        const detailedStatus = document.querySelector('[data-restaurant-status-detailed]');
        if (detailedStatus) {
            detailedStatus.innerHTML = `
                <div class="flex items-center space-x-reverse space-x-2">
                    <i class="${status.icon} text-2xl"></i>
                    <div>
                        <p class="font-bold">${status.message}</p>
                        <p class="text-sm text-gray-600">${status.subMessage}</p>
                    </div>
                </div>
            `;
        }
    }

    renderHoursDisplay() {
        const hoursContainer = document.querySelector('[data-restaurant-hours]');
        if (!hoursContainer) return;

        const dayNames = {
            sunday: 'الأحد',
            monday: 'الاثنين',
            tuesday: 'الثلاثاء', 
            wednesday: 'الأربعاء',
            thursday: 'الخميس',
            friday: 'الجمعة',
            saturday: 'السبت'
        };

        const currentDay = this.getCurrentDay();
        
        const hoursHTML = Object.entries(this.hours).map(([day, hours]) => {
            const isToday = day === currentDay;
            const dayClass = isToday ? 'bg-red-50 border-red-200 font-bold' : 'bg-gray-50 border-gray-200';
            
            if (hours.closed) {
                return `
                    <div class="flex justify-between items-center p-3 rounded-lg border ${dayClass}">
                        <span>${dayNames[day]} ${isToday ? '(اليوم)' : ''}</span>
                        <span class="text-red-600">مغلق</span>
                    </div>
                `;
            } else {
                return `
                    <div class="flex justify-between items-center p-3 rounded-lg border ${dayClass}">
                        <span>${dayNames[day]} ${isToday ? '(اليوم)' : ''}</span>
                        <span>${hours.open} - ${hours.close}</span>
                    </div>
                `;
            }
        }).join('');

        hoursContainer.innerHTML = `
            <h3 class="text-lg font-bold mb-4">ساعات العمل</h3>
            <div class="space-y-2">
                ${hoursHTML}
            </div>
        `;
    }

    setupAutoUpdate() {
        // Update status every minute
        setInterval(() => {
            this.updateStatus();
        }, 60000);

        // Update immediately when page becomes visible
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                this.updateStatus();
            }
        });
    }

    // Static method to check if restaurant is open (for order validation)
    static validateOrderTime() {
        const restaurantHours = new RestaurantHours();
        return restaurantHours.isOpen();
    }

    // Static method to get next opening time
    static getNextOpeningTime() {
        const restaurantHours = new RestaurantHours();
        return restaurantHours.getNextOpenTime();
    }
}

// Export for use in other modules
window.RestaurantHours = RestaurantHours;
