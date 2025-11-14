// Advanced Staff Management and Scheduling System
class StaffManagementSystem {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.wsUrl = options.wsUrl || 'ws://localhost:3005/staff';
        this.staff = [];
        this.schedule = {};
        this.attendance = [];
        this.payroll = {};
        this.performance = {};
        this.filters = {
            status: 'all'
        };
        this.currentWeek = this.getCurrentWeek();
        this.clockedIn = false;
        this.clockSession = null;
        this.charts = {};
        this.init();
    }

    init() {
        this.loadStaffData();
        this.initializeCharts();
        this.setupEventListeners();
        this.startRealTimeUpdates();
        this.updateClock();
        this.calculateStats();
    }

    async loadStaffData() {
        try {
            const response = await fetch(`${this.apiUrl}/staff-management`);
            const result = await response.json();
            
            if (result.success) {
                this.staff = result.data.staff;
                this.schedule = result.data.schedule;
                this.attendance = result.data.attendance;
                this.payroll = result.data.payroll;
                this.performance = result.data.performance;
            } else {
                this.generateMockData();
            }
            
            this.renderStaff();
            this.renderSchedule();
            this.renderAttendance();
            this.updatePayrollSummary();
            this.updateStats();
        } catch (error) {
            console.error('Failed to load staff data:', error);
            this.generateMockData();
            this.renderStaff();
            this.renderSchedule();
            this.renderAttendance();
            this.updatePayrollSummary();
            this.updateStats();
        }
    }

    generateMockData() {
        this.staff = [
            {
                id: 1,
                name: 'أحمد محمد',
                email: 'ahmed@restaurant.com',
                phone: '0501234567',
                role: 'chef',
                salary: 8000,
                workingHours: 8,
                startDate: new Date('2023-01-15'),
                status: 'active',
                avatar: 'https://picsum.photos/seed/staff1/100/100.jpg',
                skills: ['طبخ إيطالي', 'إدارة المطبخ', 'جودة الطعام'],
                rating: 4.8,
                totalHours: 168,
                overtimeHours: 12,
                attendanceRate: 98,
                performance: {
                    productivity: 92,
                    quality: 95,
                    teamwork: 88,
                    punctuality: 96
                }
            },
            {
                id: 2,
                name: 'فاطمة عبدالله',
                email: 'fatima@restaurant.com',
                phone: '0501234568',
                role: 'waiter',
                salary: 4500,
                workingHours: 8,
                startDate: new Date('2023-03-20'),
                status: 'active',
                avatar: 'https://picsum.photos/seed/staff2/100/100.jpg',
                skills: ['خدمة العملاء', 'التواصل', 'العمل تحت الضغط'],
                rating: 4.6,
                totalHours: 160,
                overtimeHours: 8,
                attendanceRate: 95,
                performance: {
                    productivity: 88,
                    quality: 92,
                    teamwork: 94,
                    punctuality: 90
                }
            },
            {
                id: 3,
                name: 'محمد سالم',
                email: 'mohammed@restaurant.com',
                phone: '0501234569',
                role: 'manager',
                salary: 12000,
                workingHours: 9,
                startDate: new Date('2022-11-10'),
                status: 'active',
                avatar: 'https://picsum.photos/seed/staff3/100/100.jpg',
                skills: ['إدارة', 'تخطيط', 'قيادة الفريق'],
                rating: 4.9,
                totalHours: 180,
                overtimeHours: 15,
                attendanceRate: 99,
                performance: {
                    productivity: 96,
                    quality: 94,
                    teamwork: 98,
                    punctuality: 97
                }
            },
            {
                id: 4,
                name: 'نورا أحمد',
                email: 'nora@restaurant.com',
                phone: '0501234570',
                role: 'cashier',
                salary: 3500,
                workingHours: 8,
                startDate: new Date('2023-06-01'),
                status: 'vacation',
                avatar: 'https://picsum.photos/seed/staff4/100/100.jpg',
                skills: ['محاسبة', 'خدمة العملاء', 'دقة'],
                rating: 4.4,
                totalHours: 140,
                overtimeHours: 5,
                attendanceRate: 92,
                performance: {
                    productivity: 85,
                    quality: 90,
                    teamwork: 87,
                    punctuality: 88
                }
            },
            {
                id: 5,
                name: 'خالد علي',
                email: 'khalid@restaurant.com',
                phone: '0501234571',
                role: 'cleaner',
                salary: 2500,
                workingHours: 8,
                startDate: new Date('2023-04-15'),
                status: 'sick',
                avatar: 'https://picsum.photos/seed/staff5/100/100.jpg',
                skills: ['نظافة', 'تنظيم', 'العمل الجماعي'],
                rating: 4.2,
                totalHours: 152,
                overtimeHours: 3,
                attendanceRate: 88,
                performance: {
                    productivity: 82,
                    quality: 86,
                    teamwork: 90,
                    punctuality: 85
                }
            },
            {
                id: 6,
                name: 'سارة محمود',
                email: 'sara@restaurant.com',
                phone: '0501234572',
                role: 'waiter',
                salary: 4200,
                workingHours: 6,
                startDate: new Date('2023-07-20'),
                status: 'active',
                avatar: 'https://picsum.photos/seed/staff6/100/100.jpg',
                skills: ['خدمة العملاء', 'لغات', 'تسويق'],
                rating: 4.7,
                totalHours: 120,
                overtimeHours: 6,
                attendanceRate: 94,
                performance: {
                    productivity: 90,
                    quality: 93,
                    teamwork: 91,
                    punctuality: 92
                }
            }
        ];

        // Generate weekly schedule
        this.schedule = this.generateWeeklySchedule();

        // Generate attendance records
        this.attendance = this.generateAttendanceRecords();

        // Generate payroll data
        this.payroll = {
            baseSalaries: this.staff.reduce((sum, emp) => sum + emp.salary, 0),
            overtimePay: this.staff.reduce((sum, emp) => sum + (emp.overtimeHours * 50), 0),
            bonuses: this.staff.reduce((sum, emp) => sum + (emp.rating > 4.5 ? 500 : 200), 0),
            deductions: this.staff.reduce((sum, emp) => sum + (emp.attendanceRate < 95 ? 100 : 0), 0)
        };

        // Calculate net payroll
        this.payroll.netPayroll = this.payroll.baseSalaries + this.payroll.overtimePay + this.payroll.bonuses - this.payroll.deductions;
    }

    generateWeeklySchedule() {
        const days = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
        const shifts = ['morning', 'evening', 'night'];
        const schedule = {};

        days.forEach(day => {
            schedule[day] = {};
            this.staff.forEach(employee => {
                schedule[day][employee.id] = [];
                
                // Generate random shifts based on role
                if (employee.role === 'chef' || employee.role === 'manager') {
                    // Chefs and managers work more shifts
                    const numShifts = Math.random() > 0.3 ? 2 : 1;
                    for (let i = 0; i < numShifts; i++) {
                        const shift = shifts[Math.floor(Math.random() * 2)]; // Morning or evening
                        schedule[day][employee.id].push({
                            type: shift,
                            start: shift === 'morning' ? '08:00' : shift === 'evening' ? '16:00' : '00:00',
                            end: shift === 'morning' ? '16:00' : shift === 'evening' ? '00:00' : '08:00'
                        });
                    }
                } else if (employee.status === 'active') {
                    // Other staff work one shift
                    const shift = shifts[Math.floor(Math.random() * 2)]; // Morning or evening
                    schedule[day][employee.id].push({
                        type: shift,
                        start: shift === 'morning' ? '08:00' : shift === 'evening' ? '16:00' : '00:00',
                        end: shift === 'morning' ? '16:00' : shift === 'evening' ? '00:00' : '08:00'
                    });
                }
            });
        });

        return schedule;
    }

    generateAttendanceRecords() {
        const today = new Date();
        const records = [];

        this.staff.forEach(employee => {
            if (employee.status === 'active' && Math.random() > 0.1) {
                records.push({
                    id: Date.now() + Math.random(),
                    employeeId: employee.id,
                    employeeName: employee.name,
                    clockIn: new Date(today.setHours(8, 0, 0, 0)),
                    clockOut: Math.random() > 0.3 ? new Date(today.setHours(16, 0, 0, 0)) : null,
                    status: 'present',
                    notes: ''
                });
            }
        });

        return records;
    }

    renderStaff() {
        const container = document.getElementById('staffGrid');
        if (!container) return;
        
        let filteredStaff = this.filterStaff();
        
        if (filteredStaff.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-8">لا توجد موظفين مطابقين</p>';
            return;
        }
        
        container.innerHTML = filteredStaff.map(employee => this.createStaffCard(employee)).join('');
    }

    filterStaff() {
        if (this.filters.status === 'all') {
            return this.staff;
        }
        return this.staff.filter(employee => employee.status === this.filters.status);
    }

    createStaffCard(employee) {
        const statusClass = `status-${employee.status}`;
        const roleClass = `role-${employee.role}`;
        const statusText = employee.status === 'active' ? 'نشط' :
                          employee.status === 'off' ? 'إجازة' :
                          employee.status === 'vacation' ? 'إجازة' : 'مريض';
        
        return `
            <div class="staff-card fade-in">
                <div class="flex justify-between items-start mb-4">
                    <div class="flex items-center">
                        <img src="${employee.avatar}" alt="${employee.name}" class="w-12 h-12 rounded-full ml-3">
                        <div>
                            <h3 class="font-bold text-lg">${employee.name}</h3>
                            <span class="role-badge ${roleClass}">${this.getRoleText(employee.role)}</span>
                        </div>
                    </div>
                    <span class="status-badge ${statusClass}">${statusText}</span>
                </div>
                
                <div class="grid grid-cols-2 gap-3 mb-4">
                    <div class="text-center p-2 bg-gray-50 rounded">
                        <p class="text-xs text-gray-500">الراتب</p>
                        <p class="font-bold text-green-600">${employee.salary} ر.س</p>
                    </div>
                    <div class="text-center p-2 bg-gray-50 rounded">
                        <p class="text-xs text-gray-500">ساعات/أسبوع</p>
                        <p class="font-bold text-blue-600">${employee.workingHours}</p>
                    </div>
                </div>
                
                <div class="mb-4">
                    <div class="flex justify-between items-center mb-2">
                        <span class="text-sm font-medium">التقييم العام</span>
                        <div class="flex items-center">
                            <i class="fas fa-star text-yellow-500 ml-1"></i>
                            <span class="font-bold">${employee.rating}</span>
                        </div>
                    </div>
                    <div class="w-full bg-gray-200 rounded-full h-2">
                        <div class="bg-gradient-to-r from-yellow-400 to-yellow-600 h-2 rounded-full" 
                             style="width: ${(employee.rating / 5) * 100}%"></div>
                    </div>
                </div>
                
                <div class="mb-4">
                    <p class="text-sm font-semibold text-gray-700 mb-2">المهارات:</p>
                    <div class="flex flex-wrap gap-1">
                        ${employee.skills.slice(0, 3).map(skill => `
                            <span class="bg-purple-100 text-purple-700 px-2 py-1 rounded text-xs">${skill}</span>
                        `).join('')}
                    </div>
                </div>
                
                <div class="grid grid-cols-2 gap-2 mb-4 text-sm">
                    <div>
                        <span class="text-gray-500">الحضور:</span>
                        <span class="font-bold">${employee.attendanceRate}%</span>
                    </div>
                    <div>
                        <span class="text-gray-500">ساعات إضافية:</span>
                        <span class="font-bold">${employee.overtimeHours}</span>
                    </div>
                </div>
                
                <div class="flex gap-2">
                    <button onclick="staffSystem.viewStaffDetails(${employee.id})" class="flex-1 bg-blue-600 text-white py-2 rounded text-sm hover:bg-blue-700 transition">
                        <i class="fas fa-eye ml-1"></i>
                        تفاصيل
                    </button>
                    <button onclick="staffSystem.editStaff(${employee.id})" class="flex-1 bg-green-600 text-white py-2 rounded text-sm hover:bg-green-700 transition">
                        <i class="fas fa-edit ml-1"></i>
                        تعديل
                    </button>
                    <button onclick="staffSystem.viewSchedule(${employee.id})" class="flex-1 bg-purple-600 text-white py-2 rounded text-sm hover:bg-purple-700 transition">
                        <i class="fas fa-calendar ml-1"></i>
                        جدول
                    </button>
                </div>
            </div>
        `;
    }

    getRoleText(role) {
        const roles = {
            'chef': 'طباخ',
            'waiter': 'نادل',
            'manager': 'مدير',
            'cashier': 'كاشير',
            'cleaner': 'عامل نظافة'
        };
        return roles[role] || role;
    }

    renderSchedule() {
        const container = document.getElementById('scheduleGrid');
        if (!container) return;
        
        const days = ['الموظف', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
        let html = '';
        
        // Add headers
        days.forEach(day => {
            html += `<div class="schedule-header">${day}</div>`;
        });
        
        // Add staff rows
        this.staff.forEach(employee => {
            html += `<div class="schedule-header">${employee.name}</div>`;
            
            ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'].forEach(day => {
                const shifts = this.schedule[day][employee.id] || [];
                html += '<div class="schedule-cell">';
                
                shifts.forEach(shift => {
                    html += `
                        <div class="shift-block shift-${shift.type}" onclick="staffSystem.editShift('${employee.id}', '${day}', '${shift.type}')">
                            <i class="fas fa-clock ml-1"></i>
                            ${shift.start} - ${shift.end}
                        </div>
                    `;
                });
                
                if (shifts.length === 0 && employee.status === 'active') {
                    html += `
                        <button onclick="staffSystem.addShift('${employee.id}', '${day}')" class="text-xs text-gray-400 hover:text-purple-600">
                            <i class="fas fa-plus"></i> إضافة
                        </button>
                    `;
                }
                
                html += '</div>';
            });
        });
        
        container.innerHTML = html;
    }

    renderAttendance() {
        const container = document.getElementById('attendanceList');
        if (!container) return;
        
        if (this.attendance.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-4">لا توجد سجلات حضور اليوم</p>';
            return;
        }
        
        container.innerHTML = this.attendance.map(record => this.createAttendanceRecord(record)).join('');
    }

    createAttendanceRecord(record) {
        const clockOutTime = record.clockOut ? this.formatTime(record.clockOut) : 'لم يسجل بعد';
        const status = record.clockOut ? 'مكتمل' : 'حالياً في العمل';
        const statusColor = record.clockOut ? 'text-green-600' : 'text-blue-600';
        
        return `
            <div class="attendance-card slide-in">
                <div class="flex justify-between items-center">
                    <div class="flex items-center">
                        <div class="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center ml-3">
                            <i class="fas fa-user text-purple-600"></i>
                        </div>
                        <div>
                            <p class="font-semibold">${record.employeeName}</p>
                            <p class="text-sm text-gray-500">${status}</p>
                        </div>
                    </div>
                    <div class="text-left">
                        <div class="text-sm">
                            <span class="text-gray-500">حضور:</span>
                            <span class="font-bold">${this.formatTime(record.clockIn)}</span>
                        </div>
                        <div class="text-sm">
                            <span class="text-gray-500">انصراف:</span>
                            <span class="font-bold ${statusColor}">${clockOutTime}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    updatePayrollSummary() {
        document.getElementById('baseSalaries').textContent = this.payroll.baseSalaries.toLocaleString() + ' ر.س';
        document.getElementById('overtimePay').textContent = this.payroll.overtimePay.toLocaleString() + ' ر.س';
        document.getElementById('bonuses').textContent = this.payroll.bonuses.toLocaleString() + ' ر.س';
        document.getElementById('deductions').textContent = this.payroll.deductions.toLocaleString() + ' ر.س';
        document.getElementById('netPayroll').textContent = this.payroll.netPayroll.toLocaleString() + ' ر.س';
    }

    initializeCharts() {
        this.initializePerformanceChart();
    }

    initializePerformanceChart() {
        const ctx = document.getElementById('performanceChart');
        if (!ctx) return;
        
        const performanceData = this.staff.map(emp => emp.performance.productivity);
        const labels = this.staff.map(emp => emp.name);
        
        this.charts.performance = new Chart(ctx, {
            type: 'radar',
            data: {
                labels: ['الإنتاجية', 'الجودة', 'العمل الجماعي', 'الالتزام بالمواعيد'],
                datasets: this.staff.slice(0, 3).map((employee, index) => ({
                    label: employee.name,
                    data: [
                        employee.performance.productivity,
                        employee.performance.quality,
                        employee.performance.teamwork,
                        employee.performance.punctuality
                    ],
                    borderColor: ['#7c3aed', '#10b981', '#f59e0b'][index],
                    backgroundColor: ['rgba(124, 58, 237, 0.2)', 'rgba(16, 185, 129, 0.2)', 'rgba(245, 158, 11, 0.2)'][index],
                    tension: 0.4
                }))
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    r: {
                        beginAtZero: true,
                        max: 100,
                        grid: {
                            display: false
                        }
                    }
                },
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    updateStats() {
        const totalStaff = this.staff.length;
        const presentToday = this.attendance.filter(a => a.status === 'present').length;
        const weeklyHours = this.staff.reduce((sum, emp) => sum + emp.totalHours, 0);
        
        document.getElementById('totalStaff').textContent = totalStaff;
        document.getElementById('presentToday').textContent = presentToday;
        document.getElementById('weeklyHours').textContent = weeklyHours;
        document.getElementById('totalPayroll').textContent = this.payroll.netPayroll.toLocaleString();
        
        // Update performance stats
        const avgRating = (this.staff.reduce((sum, emp) => sum + emp.rating, 0) / this.staff.length).toFixed(1);
        const topPerformer = this.staff.reduce((best, emp) => emp.rating > best.rating ? emp : best);
        
        document.getElementById('avgRating').textContent = avgRating + '/5';
        document.getElementById('topPerformer').textContent = topPerformer.name;
    }

    // Clock functionality
    updateClock() {
        const updateTime = () => {
            const now = new Date();
            const timeString = now.toLocaleTimeString('ar-SA', { hour12: false });
            const dateString = now.toLocaleDateString('ar-SA');
            
            document.getElementById('currentTime').textContent = timeString;
            document.getElementById('currentDate').textContent = dateString;
        };
        
        updateTime();
        setInterval(updateTime, 1000);
    }

    clockIn() {
        if (this.clockedIn) {
            this.showNotification('لقد قمت بتسجيل الحضور بالفعل', 'warning');
            return;
        }
        
        this.clockedIn = true;
        this.clockSession = {
            clockIn: new Date(),
            clockOut: null
        };
        
        // Update UI
        document.getElementById('clockInBtn').style.display = 'none';
        document.getElementById('clockOutBtn').style.display = 'block';
        document.getElementById('clockStatus').innerHTML = '<p class="text-sm opacity-75">مسجل حضور - انقر لتسجيل الانصراف</p>';
        
        // Add to attendance
        this.attendance.unshift({
            id: Date.now(),
            employeeId: 999, // Mock current user
            employeeName: 'المستخدم الحالي',
            clockIn: this.clockSession.clockIn,
            clockOut: null,
            status: 'present',
            notes: ''
        });
        
        this.renderAttendance();
        this.updateStats();
        this.showNotification('تم تسجيل الحضور بنجاح', 'success');
    }

    clockOut() {
        if (!this.clockedIn) {
            this.showNotification('لم تقم بتسجيل الحضور بعد', 'warning');
            return;
        }
        
        this.clockSession.clockOut = new Date();
        this.clockedIn = false;
        
        // Update UI
        document.getElementById('clockInBtn').style.display = 'block';
        document.getElementById('clockOutBtn').style.display = 'none';
        document.getElementById('clockStatus').innerHTML = '<p class="text-sm opacity-75">جاهز لتسجيل الحضور</p>';
        
        // Update attendance
        const currentRecord = this.attendance.find(a => a.employeeId === 999 && !a.clockOut);
        if (currentRecord) {
            currentRecord.clockOut = this.clockSession.clockOut;
        }
        
        this.renderAttendance();
        this.updateStats();
        this.showNotification('تم تسجيل الانصراف بنجاح', 'success');
    }

    // Action methods
    filterStaff(status) {
        this.filters.status = status;
        this.renderStaff();
        
        // Update filter UI
        document.querySelectorAll('.filter-chip').forEach(chip => {
            chip.classList.remove('active');
        });
        event.target.classList.add('active');
    }

    showAddStaffModal() {
        document.getElementById('addStaffModal').classList.remove('hidden');
    }

    closeAddStaffModal() {
        document.getElementById('addStaffModal').classList.add('hidden');
        document.getElementById('addStaffForm').reset();
    }

    async addNewStaff(formData) {
        try {
            const response = await fetch(`${this.apiUrl}/staff`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.staff.push(result.data);
                this.renderStaff();
                this.updateStats();
                this.closeAddStaffModal();
                this.showNotification('تمت إضافة الموظف بنجاح', 'success');
            } else {
                this.showNotification('فشل إضافة الموظف', 'error');
            }
        } catch (error) {
            console.error('Add staff error:', error);
            this.showNotification('حدث خطأ أثناء إضافة الموظف', 'error');
        }
    }

    viewStaffDetails(staffId) {
        const employee = this.staff.find(e => e.id === staffId);
        if (!employee) return;
        
        console.log('View staff details:', employee);
        this.showNotification(`عرض تفاصيل: ${employee.name}`, 'info');
    }

    editStaff(staffId) {
        const employee = this.staff.find(e => e.id === staffId);
        if (!employee) return;
        
        console.log('Edit staff:', employee);
        this.showNotification(`تعديل بيانات: ${employee.name}`, 'info');
    }

    viewSchedule(staffId) {
        const employee = this.staff.find(e => e.id === staffId);
        if (!employee) return;
        
        console.log('View schedule:', employee);
        this.showNotification(`عرض جدول: ${employee.name}`, 'info');
    }

    editShift(employeeId, day, shiftType) {
        console.log('Edit shift:', { employeeId, day, shiftType });
        this.showNotification('تعديل الوردية', 'info');
    }

    addShift(employeeId, day) {
        console.log('Add shift:', { employeeId, day });
        this.showNotification('إضافة وردية جديدة', 'info');
    }

    generateSchedule() {
        this.showNotification('جاري إنشاء الجدول الزمني...', 'info');
        
        // Regenerate schedule
        this.schedule = this.generateWeeklySchedule();
        this.renderSchedule();
        
        this.showNotification('تم إنشاء الجدول الزمني بنجاح', 'success');
    }

    previousWeek() {
        // Navigate to previous week
        this.currentWeek = new Date(this.currentWeek.getTime() - 7 * 24 * 60 * 60 * 1000);
        this.updateWeekDisplay();
        this.generateSchedule();
    }

    nextWeek() {
        // Navigate to next week
        this.currentWeek = new Date(this.currentWeek.getTime() + 7 * 24 * 60 * 60 * 1000);
        this.updateWeekDisplay();
        this.generateSchedule();
    }

    updateWeekDisplay() {
        const weekStart = new Date(this.currentWeek);
        const weekEnd = new Date(this.currentWeek.getTime() + 6 * 24 * 60 * 60 * 1000);
        
        const weekRange = `${weekStart.toLocaleDateString('ar-SA')} - ${weekEnd.toLocaleDateString('ar-SA')}`;
        document.getElementById('weekRange').textContent = weekRange;
    }

    getCurrentWeek() {
        const now = new Date();
        const dayOfWeek = now.getDay();
        const diff = now.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1); // Adjust for Sunday
        return new Date(now.setDate(diff));
    }

    exportPayroll() {
        console.log('Export payroll report');
        this.showNotification('جاري تصدير تقرير الرواتب...', 'info');
    }

    setupEventListeners() {
        // Add staff form submission
        const form = document.getElementById('addStaffForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const formData = new FormData(form);
                const data = Object.fromEntries(formData);
                this.addNewStaff(data);
            });
        }
    }

    startRealTimeUpdates() {
        // Update attendance every minute
        setInterval(() => {
            this.renderAttendance();
        }, 60000);
        
        // Refresh staff data every 5 minutes
        setInterval(() => {
            this.loadStaffData();
        }, 300000);
    }

    // Utility methods
    formatTime(date) {
        return date.toLocaleTimeString('ar-SA', { 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: false 
        });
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

// Initialize staff management system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.staffSystem = new StaffManagementSystem();
});

// Make staffSystem globally accessible
window.staffSystem = staffSystem;
