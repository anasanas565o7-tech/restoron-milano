// Payroll and HR Management System
class PayrollHRManagement {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.wsUrl = options.wsUrl || 'ws://localhost:3005/payroll-hr';
        this.employees = [];
        this.payroll = [];
        this.attendance = {};
        this.analytics = {};
        this.currentEmployee = null;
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
            const response = await fetch(`${this.apiUrl}/payroll-hr-management`);
            const result = await response.json();
            
            if (result.success) {
                this.employees = result.data.employees;
                this.payroll = result.data.payroll;
                this.attendance = result.data.attendance;
                this.analytics = result.data.analytics;
                this.renderDashboard();
            } else {
                this.generateMockData();
            }
        } catch (error) {
            console.error('Failed to load payroll HR data:', error);
            this.generateMockData();
        }
    }

    generateMockData() {
        // Generate mock employees
        this.employees = [
            {
                id: 1,
                name: 'أحمد محمد',
                email: 'ahmed@restaurant.com',
                phone: '0501234567',
                position: 'manager',
                positionTitle: 'مدير المطعم',
                salary: 8000,
                hireDate: '2020-01-15',
                contractType: 'full-time',
                status: 'active',
                department: 'إدارة',
                experience: '5 سنوات',
                education: 'بكالوريوس إدارة أعمال',
                skills: ['إدارة', 'تخطيط', 'قيادة فريق'],
                notes: 'مدير ذو خبرة عالية في إدارة المطاعم'
            },
            {
                id: 2,
                name: 'فاطمة أحمد',
                email: 'fatima@restaurant.com',
                phone: '0502345678',
                position: 'chef',
                positionTitle: 'رئيسة الطهاة',
                salary: 6500,
                hireDate: '2020-03-20',
                contractType: 'full-time',
                status: 'active',
                department: 'مطبخ',
                experience: '7 سنوات',
                education: 'دبلوم طبخ',
                skills: ['طبخ إيطالي', 'إدارة مطبخ', 'تطوير قوائم'],
                notes: 'متخصصة في المطبخ الإيطالي الأصيل'
            },
            {
                id: 3,
                name: 'محمد عبدالله',
                email: 'mohammed@restaurant.com',
                phone: '0503456789',
                position: 'cook',
                positionTitle: 'طباخ',
                salary: 3500,
                hireDate: '2021-06-10',
                contractType: 'full-time',
                status: 'active',
                department: 'مطبخ',
                experience: '3 سنوات',
                education: 'دبلوم طبخ',
                skills: ['طبخ', 'تجهيز مكونات', 'نظافة'],
                notes: 'طباخ نشيط ومتعاون'
            },
            {
                id: 4,
                name: 'خالد سالم',
                email: 'khalid@restaurant.com',
                phone: '0504567890',
                position: 'waiter',
                positionTitle: 'نادل',
                salary: 2500,
                hireDate: '2022-01-05',
                contractType: 'full-time',
                status: 'active',
                department: 'خدمة',
                experience: '2 سنوات',
                education: 'ثانوية',
                skills: ['خدمة عملاء', 'توصيل طلبات', 'تعامل نقدي'],
                notes: 'نادل محبوب من العملاء'
            },
            {
                id: 5,
                name: 'نورا علي',
                email: 'nora@restaurant.com',
                phone: '0505678901',
                position: 'cashier',
                positionTitle: 'أمينة صندوق',
                salary: 3000,
                hireDate: '2021-09-15',
                contractType: 'full-time',
                status: 'on-leave',
                department: 'مالية',
                experience: '4 سنوات',
                education: 'دبلوم محاسبة',
                skills: ['محاسبة', 'تعامل نقدي', 'برامج محاسبية'],
                notes: 'في إجازة maternité حتى نهاية الشهر'
            },
            {
                id: 6,
                name: 'عمر حسن',
                email: 'omar@restaurant.com',
                phone: '0506789012',
                position: 'cleaner',
                positionTitle: 'عامل نظافة',
                salary: 2000,
                hireDate: '2022-03-01',
                contractType: 'part-time',
                status: 'active',
                department: 'نظافة',
                experience: '1 سنة',
                education: 'ابتدائية',
                skills: ['نظافة', 'تنظيف', 'صيانة'],
                notes: 'عامل نظافة نشيط ومخلص'
            }
        ];

        // Generate mock payroll data
        this.payroll = [
            {
                id: 1,
                employeeId: 1,
                employeeName: 'أحمد محمد',
                position: 'مدير المطعم',
                baseSalary: 8000,
                overtime: 500,
                bonuses: 1000,
                deductions: 800,
                netSalary: 8700,
                month: 12,
                year: 2023,
                status: 'paid',
                payDate: '2023-12-25',
                paymentMethod: 'bank_transfer'
            },
            {
                id: 2,
                employeeId: 2,
                employeeName: 'فاطمة أحمد',
                position: 'رئيسة الطهاة',
                baseSalary: 6500,
                overtime: 750,
                bonuses: 500,
                deductions: 650,
                netSalary: 7100,
                month: 12,
                year: 2023,
                status: 'paid',
                payDate: '2023-12-25',
                paymentMethod: 'bank_transfer'
            },
            {
                id: 3,
                employeeId: 3,
                employeeName: 'محمد عبدالله',
                position: 'طباخ',
                baseSalary: 3500,
                overtime: 300,
                bonuses: 200,
                deductions: 350,
                netSalary: 3650,
                month: 12,
                year: 2023,
                status: 'pending',
                payDate: null,
                paymentMethod: 'cash'
            },
            {
                id: 4,
                employeeId: 4,
                employeeName: 'خالد سالم',
                position: 'نادل',
                baseSalary: 2500,
                overtime: 200,
                bonuses: 300,
                deductions: 250,
                netSalary: 2750,
                month: 12,
                year: 2023,
                status: 'pending',
                payDate: null,
                paymentMethod: 'cash'
            },
            {
                id: 5,
                employeeId: 5,
                employeeName: 'نورا علي',
                position: 'أمينة صندوق',
                baseSalary: 3000,
                overtime: 0,
                bonuses: 0,
                deductions: 300,
                netSalary: 2700,
                month: 12,
                year: 2023,
                status: 'overdue',
                payDate: null,
                paymentMethod: 'bank_transfer'
            }
        ];

        // Generate mock attendance data
        this.attendance = {
            today: {
                date: '2024-01-15',
                present: 21,
                absent: 2,
                onLeave: 1,
                total: 24,
                attendanceRate: 87.5
            },
            thisWeek: {
                totalHours: 840,
                overtimeHours: 45,
                averageHours: 35,
                punctualityRate: 92
            },
            thisMonth: {
                workingDays: 22,
                presentDays: 19,
                absentDays: 2,
                leaveDays: 1,
                attendanceRate: 86.4
            }
        };

        // Generate mock analytics
        this.analytics = {
            totalEmployees: 24,
            activeEmployees: 21,
            employeesOnLeave: 3,
            totalPayroll: 89500,
            averageSalary: 3729,
            overtimeCost: 4500,
            trainingCost: 2000,
            recruitmentCost: 1500,
            employeeTurnoverRate: 8.5,
            employeeSatisfactionScore: 4.2,
            trainingCompletionRate: 85,
            performanceRating: 4.1
        };

        this.renderDashboard();
    }

    // Dashboard Rendering
    renderDashboard() {
        this.renderEmployees();
        this.renderPayroll();
        this.renderAttendance();
        this.renderAnalytics();
    }

    renderEmployees() {
        const container = document.getElementById('employeesGrid');
        
        if (this.employees.length === 0) {
            container.innerHTML = `
                <div class="text-center text-gray-400 py-8">
                    <i class="fas fa-users fa-3x mb-4"></i>
                    <p>لا يوجد موظفين حالياً</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = this.employees.map(employee => `
            <div class="employee-item">
                <div class="employee-header">
                    <div class="employee-info">
                        <div class="employee-avatar">
                            ${employee.name.charAt(0)}
                        </div>
                        <div class="employee-details">
                            <h4 class="employee-name">${employee.name}</h4>
                            <p class="employee-position">${employee.positionTitle}</p>
                        </div>
                    </div>
                    <div class="employee-status ${employee.status}">
                        ${employee.status === 'active' ? 'نشط' :
                          employee.status === 'on-leave' ? 'في إجازة' : 'غير نشط'}
                    </div>
                </div>
                
                <div class="employee-stats">
                    <div class="employee-stat">
                        <i class="fas fa-envelope"></i>
                        ${employee.email}
                    </div>
                    <div class="employee-stat">
                        <i class="fas fa-phone"></i>
                        ${employee.phone}
                    </div>
                    <div class="employee-stat">
                        <i class="fas fa-money-bill"></i>
                        ${employee.salary.toLocaleString()} ريال
                    </div>
                    <div class="employee-stat">
                        <i class="fas fa-building"></i>
                        ${employee.department}
                    </div>
                    <div class="employee-stat">
                        <i class="fas fa-calendar"></i>
                        ${employee.hireDate}
                    </div>
                    <div class="employee-stat">
                        <i class="fas fa-clock"></i>
                        ${employee.experience}
                    </div>
                </div>
                
                <div class="employee-actions">
                    <button class="employee-action-btn edit" onclick="payrollSystem.editEmployee(${employee.id})">
                        <i class="fas fa-edit"></i> تعديل
                    </button>
                    <button class="employee-action-btn payroll" onclick="payrollSystem.viewEmployeePayroll(${employee.id})">
                        <i class="fas fa-money-check"></i> الرواتب
                    </button>
                    <button class="employee-action-btn leave" onclick="payrollSystem.requestLeave(${employee.id})">
                        <i class="fas fa-calendar-alt"></i> إجازة
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderPayroll() {
        const container = document.getElementById('payrollTableBody');
        
        if (this.payroll.length === 0) {
            container.innerHTML = `
                <tr>
                    <td colspan="8" class="text-center text-gray-400 py-8">
                        <i class="fas fa-money-check-alt fa-2x mb-2"></i>
                        <p>لا توجد بيانات رواتب متاحة</p>
                    </td>
                </tr>
            `;
            return;
        }
        
        container.innerHTML = this.payroll.map(payroll => `
            <tr>
                <td>
                    <div class="flex items-center">
                        <div class="w-8 h-8 bg-gradient-to-l from-amber-500 to-amber-600 rounded-full flex items-center justify-center text-white text-sm ml-2">
                            ${payroll.employeeName.charAt(0)}
                        </div>
                        ${payroll.employeeName}
                    </div>
                </td>
                <td>${payroll.position}</td>
                <td>${payroll.baseSalary.toLocaleString()}</td>
                <td>${payroll.overtime.toLocaleString()}</td>
                <td>${payroll.deductions.toLocaleString()}</td>
                <td class="font-bold text-amber-400">${payroll.netSalary.toLocaleString()}</td>
                <td>
                    <div class="payroll-status ${payroll.status}">
                        ${payroll.status === 'paid' ? 'تم الصرف' :
                          payroll.status === 'pending' ? 'في الانتظار' : 'متأخر'}
                    </div>
                </td>
                <td>
                    <div class="flex gap-1">
                        <button class="px-2 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-700" onclick="payrollSystem.paySalary(${payroll.id})">
                            <i class="fas fa-hand-holding-usd"></i>
                        </button>
                        <button class="px-2 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700" onclick="payrollSystem.viewPayrollDetails(${payroll.id})">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="px-2 py-1 bg-amber-600 text-white rounded text-xs hover:bg-amber-700" onclick="payrollSystem.editPayroll(${payroll.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    renderAttendance() {
        const container = document.getElementById('attendanceGrid');
        
        container.innerHTML = `
            <div class="attendance-card">
                <div class="attendance-icon">
                    <i class="fas fa-user-check"></i>
                </div>
                <div class="attendance-value">${this.attendance.today.present}</div>
                <div class="attendance-label">حضور اليوم</div>
            </div>
            
            <div class="attendance-card">
                <div class="attendance-icon">
                    <i class="fas fa-user-times"></i>
                </div>
                <div class="attendance-value">${this.attendance.today.absent}</div>
                <div class="attendance-label">غياب اليوم</div>
            </div>
            
            <div class="attendance-card">
                <div class="attendance-icon">
                    <i class="fas fa-percentage"></i>
                </div>
                <div class="attendance-value">${this.attendance.today.attendanceRate}%</div>
                <div class="attendance-label">معدل الحضور</div>
            </div>
            
            <div class="attendance-card">
                <div class="attendance-icon">
                    <i class="fas fa-clock"></i>
                </div>
                <div class="attendance-value">${this.attendance.thisWeek.totalHours}</div>
                <div class="attendance-label">ساعات الأسبوع</div>
            </div>
            
            <div class="attendance-card">
                <div class="attendance-icon">
                    <i class="fas fa-business-time"></i>
                </div>
                <div class="attendance-value">${this.attendance.thisWeek.overtimeHours}</div>
                <div class="attendance-label">ساعات إضافية</div>
            </div>
            
            <div class="attendance-card">
                <div class="attendance-icon">
                    <i class="fas fa-calendar-week"></i>
                </div>
                <div class="attendance-value">${this.attendance.thisMonth.presentDays}</div>
                <div class="attendance-label">أيام الحضور الشهر</div>
            </div>
        `;
    }

    renderAnalytics() {
        const container = document.getElementById('analyticsGrid');
        
        container.innerHTML = `
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-users"></i>
                </div>
                <div class="analytics-value">${this.analytics.totalEmployees}</div>
                <div class="analytics-label">إجمالي الموظفين</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    2
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-money-bill-wave"></i>
                </div>
                <div class="analytics-value">${this.analytics.totalPayroll.toLocaleString()}</div>
                <div class="analytics-label">إجمالي الرواتب</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    5%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-chart-line"></i>
                </div>
                <div class="analytics-value">${this.analytics.averageSalary.toLocaleString()}</div>
                <div class="analytics-label">متوسط الراتب</div>
                <div class="analytics-change negative">
                    <i class="fas fa-arrow-down ml-1"></i>
                    2%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-user-clock"></i>
                </div>
                <div class="analytics-value">${this.analytics.employeeTurnoverRate}%</div>
                <div class="analytics-label">معدل دوران الموظفين</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-down ml-1"></i>
                    1.2%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-smile"></i>
                </div>
                <div class="analytics-value">${this.analytics.employeeSatisfactionScore}</div>
                <div class="analytics-label">معدل رضا الموظفين</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    0.3
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-graduation-cap"></i>
                </div>
                <div class="analytics-value">${this.analytics.trainingCompletionRate}%</div>
                <div class="analytics-label">معدل إكمال التدريب</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    8%
                </div>
            </div>
        `;
    }

    // Employee Management
    addEmployee() {
        this.currentEmployee = null;
        this.showModal('employeeModal');
        this.setupEmployeeForm();
    }

    editEmployee(employeeId) {
        const employee = this.employees.find(e => e.id === employeeId);
        if (employee) {
            this.currentEmployee = employee;
            this.showEditEmployeeModal(employee);
        }
    }

    showEditEmployeeModal(employee) {
        // Populate form with employee data
        document.getElementById('employeeName').value = employee.name;
        document.getElementById('employeeEmail').value = employee.email;
        document.getElementById('employeePhone').value = employee.phone;
        document.getElementById('employeePosition').value = employee.position;
        document.getElementById('employeeSalary').value = employee.salary;
        document.getElementById('employeeHireDate').value = employee.hireDate;
        document.getElementById('employeeContractType').value = employee.contractType;
        document.getElementById('employeeNotes').value = employee.notes || '';
        
        this.showModal('employeeModal');
        this.setupEmployeeForm();
    }

    setupEmployeeForm() {
        const form = document.getElementById('employeeForm');
        
        // Set minimum date for hire date
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('employeeHireDate').max = today;
        
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveEmployee();
        });
    }

    saveEmployee() {
        const formData = {
            name: document.getElementById('employeeName').value,
            email: document.getElementById('employeeEmail').value,
            phone: document.getElementById('employeePhone').value,
            position: document.getElementById('employeePosition').value,
            salary: parseFloat(document.getElementById('employeeSalary').value),
            hireDate: document.getElementById('employeeHireDate').value,
            contractType: document.getElementById('employeeContractType').value,
            notes: document.getElementById('employeeNotes').value
        };
        
        if (this.currentEmployee) {
            // Update existing employee
            const index = this.employees.findIndex(e => e.id === this.currentEmployee.id);
            if (index !== -1) {
                this.employees[index] = { ...this.employees[index], ...formData };
                this.showNotification('تم تحديث بيانات الموظف بنجاح', 'success');
            }
        } else {
            // Add new employee
            const positionTitles = {
                'manager': 'مدير',
                'chef': 'رئيس الطهاة',
                'cook': 'طباخ',
                'waiter': 'نادل',
                'cashier': 'أمين صندوق',
                'cleaner': 'عامل نظافة',
                'security': 'حارس أمن',
                'reception': 'موظف استقبال'
            };
            
            const departments = {
                'manager': 'إدارة',
                'chef': 'مطبخ',
                'cook': 'مطبخ',
                'waiter': 'خدمة',
                'cashier': 'مالية',
                'cleaner': 'نظافة',
                'security': 'أمن',
                'reception': 'استقبال'
            };
            
            const newEmployee = {
                id: this.employees.length + 1,
                ...formData,
                positionTitle: positionTitles[formData.position] || formData.position,
                department: departments[formData.position] || 'أخرى',
                status: 'active',
                experience: 'جديد',
                education: 'غير محدد',
                skills: []
            };
            
            this.employees.push(newEmployee);
            this.showNotification('تم إضافة الموظف بنجاح', 'success');
        }
        
        this.renderEmployees();
        this.closeModal('employeeModal');
    }

    viewEmployeePayroll(employeeId) {
        const employee = this.employees.find(e => e.id === employeeId);
        if (employee) {
            this.showNotification(`جاري عرض رواتب الموظف: ${employee.name}`, 'info');
        }
    }

    requestLeave(employeeId) {
        const employee = this.employees.find(e => e.id === employeeId);
        if (employee) {
            this.showNotification(`جاري طلب إجازة للموظف: ${employee.name}`, 'info');
        }
    }

    viewAllEmployees() {
        this.showNotification('جاري عرض جميع الموظفين...', 'info');
    }

    refreshEmployees() {
        this.showNotification('جاري تحديث قائمة الموظفين...', 'info');
        this.renderEmployees();
    }

    // Payroll Management
    processPayroll() {
        this.showModal('payrollModal');
        this.setupPayrollForm();
    }

    setupPayrollForm() {
        const form = document.getElementById('payrollForm');
        
        // Set default values
        const today = new Date();
        document.getElementById('payrollMonth').value = today.getMonth() + 1;
        document.getElementById('payrollYear').value = today.getFullYear();
        document.getElementById('payrollDate').value = today.toISOString().split('T')[0];
        
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.calculatePayroll();
        });
    }

    calculatePayroll() {
        const month = parseInt(document.getElementById('payrollMonth').value);
        const year = parseInt(document.getElementById('payrollYear').value);
        const payDate = document.getElementById('payrollDate').value;
        const overtimeRate = parseFloat(document.getElementById('overtimeRate').value);
        
        // Calculate payroll for all active employees
        const activeEmployees = this.employees.filter(e => e.status === 'active');
        const newPayroll = activeEmployees.map(employee => {
            const baseSalary = employee.salary;
            const overtime = Math.floor(Math.random() * 500);
            const bonuses = Math.floor(Math.random() * 1000);
            const deductions = baseSalary * 0.12; // 12% for insurance and retirement
            
            return {
                id: this.payroll.length + 1,
                employeeId: employee.id,
                employeeName: employee.name,
                position: employee.positionTitle,
                baseSalary,
                overtime,
                bonuses,
                deductions,
                netSalary: baseSalary + overtime + bonuses - deductions,
                month,
                year,
                status: 'pending',
                payDate: null,
                paymentMethod: 'bank_transfer'
            };
        });
        
        this.payroll = [...this.payroll, ...newPayroll];
        this.renderPayroll();
        this.closeModal('payrollModal');
        this.showNotification('تم حساب الرواتب بنجاح', 'success');
    }

    paySalary(payrollId) {
        const payroll = this.payroll.find(p => p.id === payrollId);
        if (payroll) {
            payroll.status = 'paid';
            payroll.payDate = new Date().toISOString().split('T')[0];
            this.renderPayroll();
            this.showNotification(`تم صرف راتب ${payroll.employeeName} بنجاح`, 'success');
        }
    }

    viewPayrollDetails(payrollId) {
        const payroll = this.payroll.find(p => p.id === payrollId);
        if (payroll) {
            this.showNotification(`جاري عرض تفاصيل راتب ${payroll.employeeName}`, 'info');
        }
    }

    editPayroll(payrollId) {
        const payroll = this.payroll.find(p => p.id === payrollId);
        if (payroll) {
            this.showNotification(`جاري تعديل راتب ${payroll.employeeName}`, 'info');
        }
    }

    viewPayrollHistory() {
        this.showNotification('جاري عرض سجل الرواتب...', 'info');
    }

    exportPayroll() {
        this.showNotification('جاري تصدير كشف الرواتب...', 'info');
        
        setTimeout(() => {
            const link = document.createElement('a');
            link.href = '#';
            link.download = 'payroll-report.csv';
            link.click();
            this.showNotification('تم تصدير كشف الرواتب بنجاح', 'success');
        }, 2000);
    }

    // Attendance Management
    markAttendance() {
        this.showNotification('جاري فتح تسجيل الحضور...', 'info');
    }

    viewAttendanceReport() {
        this.showNotification('جاري عرض تقارير الحضور...', 'info');
    }

    viewAttendanceCalendar() {
        this.showNotification('جاري عرض تقويم الحضور...', 'info');
    }

    // Analytics and Reports
    refreshAnalytics() {
        this.showNotification('جاري تحديث التحليلات...', 'info');
        this.renderAnalytics();
    }

    generateHRReport() {
        this.showNotification('جاري إنشاء تقرير الموارد البشرية...', 'info');
        
        setTimeout(() => {
            const link = document.createElement('a');
            link.href = '#';
            link.download = 'hr-report.pdf';
            link.click();
            this.showNotification('تم إنشاء التقرير بنجاح', 'success');
        }, 3000);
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
                console.log('Payroll HR WebSocket connected');
                this.showNotification('تم الاتصال بنظام الموارد البشرية', 'success');
            };
            
            this.wsConnection.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleWebSocketMessage(data);
            };
            
            this.wsConnection.onerror = (error) => {
                console.error('Payroll HR WebSocket error:', error);
            };
            
            this.wsConnection.onclose = () => {
                console.log('Payroll HR WebSocket disconnected');
                this.showNotification('انقطع الاتصال بنظام الموارد البشرية', 'warning');
                setTimeout(() => this.connectWebSocket(), 5000);
            };
        } catch (error) {
            console.error('Failed to connect payroll HR WebSocket:', error);
        }
    }

    handleWebSocketMessage(data) {
        switch (data.type) {
            case 'employee_update':
                this.handleEmployeeUpdate(data.employee);
                break;
            case 'payroll_update':
                this.handlePayrollUpdate(data.payroll);
                break;
            case 'attendance_update':
                this.handleAttendanceUpdate(data.attendance);
                break;
            case 'analytics_update':
                this.handleAnalyticsUpdate(data.analytics);
                break;
        }
    }

    handleEmployeeUpdate(employee) {
        const index = this.employees.findIndex(e => e.id === employee.id);
        if (index !== -1) {
            this.employees[index] = { ...this.employees[index], ...employee };
            this.renderEmployees();
            this.showNotification(`تم تحديث بيانات الموظف: ${employee.name}`, 'info');
        } else {
            this.employees.unshift(employee);
            this.renderEmployees();
            this.showNotification(`موظف جديد: ${employee.name}`, 'info');
        }
    }

    handlePayrollUpdate(payroll) {
        const index = this.payroll.findIndex(p => p.id === payroll.id);
        if (index !== -1) {
            this.payroll[index] = { ...this.payroll[index], ...payroll };
            this.renderPayroll();
            this.showNotification(`تم تحديث راتب: ${payroll.employeeName}`, 'info');
        }
    }

    handleAttendanceUpdate(attendance) {
        this.attendance = { ...this.attendance, ...attendance };
        this.renderAttendance();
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
        
        // Check for payroll deadlines
        setInterval(() => {
            this.checkPayrollDeadlines();
        }, 300000);
        
        // Simulate attendance updates
        setInterval(() => {
            this.simulateAttendanceUpdate();
        }, 120000);
    }

    updateAnalytics() {
        // Simulate analytics update
        this.analytics.totalPayroll += Math.floor(Math.random() * 1000);
        this.analytics.employeeSatisfactionScore = Math.min(5, this.analytics.employeeSatisfactionScore + Math.random() * 0.1);
        this.renderAnalytics();
    }

    checkPayrollDeadlines() {
        const today = new Date();
        const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        
        if (today.getDate() === lastDayOfMonth.getDate() - 1) {
            this.showNotification('تنبيه: موعد استحقاق الرواتب غداً', 'warning');
        }
    }

    simulateAttendanceUpdate() {
        // Simulate random attendance changes
        if (Math.random() > 0.7) {
            const change = Math.random() > 0.5 ? 1 : -1;
            this.attendance.today.present = Math.max(0, Math.min(this.analytics.totalEmployees, this.attendance.today.present + change));
            this.attendance.today.attendanceRate = ((this.attendance.today.present / this.analytics.totalEmployees) * 100).toFixed(1);
            this.renderAttendance();
        }
    }

    // Event Listeners
    setupEventListeners() {
        // Handle keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'n') {
                e.preventDefault();
                this.addEmployee();
            }
            if (e.ctrlKey && e.key === 'p') {
                e.preventDefault();
                this.processPayroll();
            }
            if (e.ctrlKey && e.key === 'a') {
                e.preventDefault();
                this.markAttendance();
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

// Initialize payroll HR system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.payrollSystem = new PayrollHRManagement();
});

// Make payrollSystem globally accessible
window.payrollSystem = payrollSystem;
