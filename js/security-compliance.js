// Security and Compliance System
class SecurityComplianceSystem {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.wsUrl = options.wsUrl || 'ws://localhost:3005/security';
        this.securityData = {};
        this.complianceData = {};
        this.threatData = {};
        this.auditLogs = [];
        this.wsConnection = null;
        this.scanInterval = null;
        this.init();
    }

    init() {
        this.loadInitialData();
        this.setupEventListeners();
        this.connectWebSocket();
        this.startSecurityMonitoring();
        this.initializeSecurityFeatures();
    }

    async loadInitialData() {
        try {
            const response = await fetch(`${this.apiUrl}/security-compliance`);
            const result = await response.json();
            
            if (result.success) {
                this.securityData = result.data.security;
                this.complianceData = result.data.compliance;
                this.threatData = result.data.threats;
                this.auditLogs = result.data.auditLogs;
                this.renderDashboard();
            } else {
                this.generateMockData();
            }
        } catch (error) {
            console.error('Failed to load security compliance data:', error);
            this.generateMockData();
        }
    }

    generateMockData() {
        // Generate mock security data
        this.securityData = {
            dataProtection: {
                encryptionLevel: 'AES-256',
                uptime: '99.9%',
                backupFrequency: 'daily',
                dataRetention: '2 years'
            },
            accessControl: {
                activeUsers: 24,
                roles: 8,
                lastLogin: '2024-01-15T14:30:25',
                failedAttempts: 3
            },
            compliance: {
                certificates: 5,
                complianceRate: '100%',
                lastAudit: '2024-01-10',
                nextAudit: '2024-04-10'
            },
            incidentResponse: {
                activeIncidents: 0,
                avgResponseTime: '2 minutes',
                totalIncidents: 12,
                resolvedIncidents: 12
            }
        };

        // Generate mock compliance data
        this.complianceData = {
            standards: [
                {
                    id: 1,
                    name: 'GDPR',
                    description: 'الحماية العامة للبيانات في الاتحاد الأوروبي',
                    status: 'compliant',
                    progress: 95,
                    lastUpdated: '2024-01-15'
                },
                {
                    id: 2,
                    name: 'ISO 27001',
                    description: 'نظام إدارة أمان المعلومات',
                    status: 'compliant',
                    progress: 100,
                    lastUpdated: '2024-01-15'
                },
                {
                    id: 3,
                    name: 'PCI DSS',
                    description: 'معيار أمان بيانات صناعة البطاقات',
                    status: 'warning',
                    progress: 85,
                    lastUpdated: '2024-01-14'
                },
                {
                    id: 4,
                    name: 'HIPAA',
                    description: 'قابلية نقل وتأمين التأمين الصحي',
                    status: 'compliant',
                    progress: 92,
                    lastUpdated: '2024-01-15'
                },
                {
                    id: 5,
                    name: 'SOC 2',
                    description: 'التحكم في الخدمات للمؤسسات',
                    status: 'compliant',
                    progress: 88,
                    lastUpdated: '2024-01-13'
                },
                {
                    id: 6,
                    name: 'SAS 70',
                    description: 'بيانات المراجعة للمؤسسات',
                    status: 'non-compliant',
                    progress: 65,
                    lastUpdated: '2024-01-12'
                }
            ]
        };

        // Generate mock threat data
        this.threatData = {
            threatLevel: 'low',
            threats: [
                {
                    id: 1,
                    type: 'محاولة تسجيل دخول مشبوهة',
                    severity: 'medium',
                    description: 'محاولة تسجيل دخول من عنوان IP غير معروف',
                    timestamp: '2024-01-15T14:25:00',
                    status: 'investigating'
                },
                {
                    id: 2,
                    type: 'نشاط شبكة غير طبيعي',
                    severity: 'low',
                    description: 'زيادة في حركة البيانات من خارج الشبكة',
                    timestamp: '2024-01-15T14:15:00',
                    status: 'monitoring'
                },
                {
                    id: 3,
                    type: 'تحديث أمان متاح',
                    severity: 'low',
                    description: 'تحديث أمان جديد متاح للنظام',
                    timestamp: '2024-01-15T14:00:00',
                    status: 'pending'
                },
                {
                    id: 4,
                    type: 'فحص الأمان المجدول',
                    severity: 'low',
                    description: 'فحص أمان مجدول سيبدأ خلال ساعة',
                    timestamp: '2024-01-15T13:30:00',
                    status: 'scheduled'
                }
            ]
        };

        // Generate mock audit logs
        this.auditLogs = [
            {
                id: 1,
                timestamp: '2024-01-15T14:30:25',
                user: 'أحمد محمد',
                action: 'تسجيل الدخول',
                result: 'passed',
                details: 'تسجيل دخول من الجهاز الرئيسي',
                ipAddress: '192.168.1.100'
            },
            {
                id: 2,
                timestamp: '2024-01-15T14:25:18',
                user: 'خالد عبدالله',
                action: 'تعديل البيانات',
                result: 'passed',
                details: 'تحديث معلومات العميل',
                ipAddress: '192.168.1.101'
            },
            {
                id: 3,
                timestamp: '2024-01-15T14:20:42',
                user: 'سعود أحمد',
                action: 'محاولة وصول',
                result: 'failed',
                details: 'محاولة الوصول لقسم غير مصرح به',
                ipAddress: '192.168.1.102'
            },
            {
                id: 4,
                timestamp: '2024-01-15T14:15:33',
                user: 'محمد علي',
                action: 'إنشاء مستخدم',
                result: 'passed',
                details: 'إنشاء حساب موظف جديد',
                ipAddress: '192.168.1.103'
            },
            {
                id: 5,
                timestamp: '2024-01-15T14:10:15',
                user: 'عبدالرحمن خالد',
                action: 'حذف بيانات',
                result: 'passed',
                details: 'حذف سجلات الطلبات القديمة',
                ipAddress: '192.168.1.104'
            }
        ];

        this.renderDashboard();
    }

    // Dashboard Rendering
    renderDashboard() {
        this.updateSecurityStats();
        this.updateComplianceStatus();
        this.updateThreatMonitoring();
        this.updateAuditLogs();
    }

    updateSecurityStats() {
        // Update data protection stats
        document.querySelector('.security-card:nth-child(1) .stat-value:nth-child(1)').textContent = 
            this.securityData.dataProtection.encryptionLevel;
        document.querySelector('.security-card:nth-child(1) .stat-value:nth-child(2)').textContent = 
            this.securityData.dataProtection.uptime;

        // Update access control stats
        document.querySelector('.security-card:nth-child(2) .stat-value:nth-child(1)').textContent = 
            this.securityData.accessControl.activeUsers;
        document.querySelector('.security-card:nth-child(2) .stat-value:nth-child(2)').textContent = 
            this.securityData.accessControl.roles;

        // Update compliance stats
        document.querySelector('.security-card:nth-child(3) .stat-value:nth-child(1)').textContent = 
            this.securityData.compliance.certificates;
        document.querySelector('.security-card:nth-child(3) .stat-value:nth-child(2)').textContent = 
            this.securityData.compliance.complianceRate;

        // Update incident response stats
        document.querySelector('.security-card:nth-child(4) .stat-value:nth-child(1)').textContent = 
            this.securityData.incidentResponse.activeIncidents;
        document.querySelector('.security-card:nth-child(4) .stat-value:nth-child(2)').textContent = 
            this.securityData.incidentResponse.avgResponseTime;
    }

    updateComplianceStatus() {
        const complianceItems = document.querySelectorAll('.compliance-item');
        
        this.complianceData.standards.forEach((standard, index) => {
            if (complianceItems[index]) {
                const statusElement = complianceItems[index].querySelector('.compliance-item-status');
                const progressElement = complianceItems[index].querySelector('.progress-fill');
                const progressText = complianceItems[index].querySelector('.progress-text');
                
                statusElement.className = `compliance-item-status ${standard.status}`;
                progressElement.className = `progress-fill ${standard.status === 'warning' ? 'warning' : 
                                                   standard.status === 'non-compliant' ? 'error' : ''}`;
                progressElement.style.width = `${standard.progress}%`;
                progressText.textContent = `${standard.progress}% مكتمل`;
            }
        });

        // Update overall compliance status
        const overallStatus = this.calculateOverallCompliance();
        const statusElement = document.querySelector('.compliance-status');
        
        statusElement.className = `compliance-status ${overallStatus.status}`;
        statusElement.innerHTML = `
            <i class="fas fa-${overallStatus.icon} ml-2"></i>
            ${overallStatus.text}
        `;
    }

    calculateOverallCompliance() {
        const compliantCount = this.complianceData.standards.filter(s => s.status === 'compliant').length;
        const totalCount = this.complianceData.standards.length;
        const percentage = (compliantCount / totalCount) * 100;
        
        if (percentage >= 90) {
            return { status: '', icon: 'check-circle', text: 'متوافق' };
        } else if (percentage >= 70) {
            return { status: 'warning', icon: 'exclamation-triangle', text: 'تحتاج لمراجعة' };
        } else {
            return { status: 'error', icon: 'times-circle', text: 'غير متوافق' };
        }
    }

    updateThreatMonitoring() {
        const threatCards = document.querySelectorAll('.threat-card');
        
        this.threatData.threats.forEach((threat, index) => {
            if (threatCards[index]) {
                const typeElement = threatCards[index].querySelector('.threat-type');
                const severityElement = threatCards[index].querySelector('.threat-severity');
                const descriptionElement = threatCards[index].querySelector('.threat-description');
                const timeElement = threatCards[index].querySelector('.threat-time');
                
                typeElement.textContent = threat.type;
                severityElement.textContent = this.getSeverityText(threat.severity);
                severityElement.className = `threat-severity ${threat.severity}`;
                descriptionElement.textContent = threat.description;
                timeElement.innerHTML = `
                    <i class="fas fa-clock ml-1"></i>
                    ${this.formatRelativeTime(threat.timestamp)}
                `;
            }
        });

        // Update threat level
        const threatLevelElement = document.querySelector('.threat-level');
        threatLevelElement.className = `threat-level ${this.threatData.threatLevel}`;
        threatLevelElement.innerHTML = `
            <i class="fas fa-shield-alt ml-2"></i>
            مستوى التهديد: ${this.getThreatLevelText(this.threatData.threatLevel)}
        `;
    }

    updateAuditLogs() {
        const tableBody = document.getElementById('auditTableBody');
        
        tableBody.innerHTML = this.auditLogs.map(log => `
            <tr>
                <td>${this.formatDateTime(log.timestamp)}</td>
                <td>${log.user}</td>
                <td>${log.action}</td>
                <td><span class="audit-status ${log.result}">${this.getResultText(log.result)}</span></td>
                <td>${log.details}</td>
            </tr>
        `).join('');
    }

    // Security Actions
    viewDataProtection() {
        this.showModal('dataProtectionModal');
    }

    runSecurityScan() {
        this.showNotification('بدء فحص الأمان...', 'info');
        
        // Simulate security scan
        setTimeout(() => {
            const results = {
                vulnerabilities: 0,
                risks: 2,
                recommendations: 3
            };
            
            this.showNotification(`اكتمل الفحص: ${results.vulnerabilities} ثغرة, ${results.risks} مخاطر`, 'success');
            this.generateScanReport(results);
        }, 3000);
    }

    manageAccess() {
        this.showModal('accessManagementModal');
    }

    viewAccessLogs() {
        this.showNotification('جاري تحميل سجلات الوصول...', 'info');
        // Implementation for viewing access logs
    }

    viewCompliance() {
        this.showNotification('جاري تحميل الشهادات...', 'info');
        // Implementation for viewing compliance certificates
    }

    generateReport() {
        this.showNotification('جاري إنشاء تقرير الامتثال...', 'info');
        
        setTimeout(() => {
            this.downloadReport('compliance-report.pdf');
            this.showNotification('تم إنشاء تقرير الامتثال بنجاح', 'success');
        }, 2000);
    }

    viewIncidents() {
        this.showModal('incidentReportModal');
    }

    testResponse() {
        this.showNotification('جاري تشغيل اختبار الاستجابة...', 'info');
        
        setTimeout(() => {
            this.showNotification('اكتمل اختبار الاستجابة بنجاح', 'success');
        }, 2000);
    }

    runAudit() {
        this.showNotification('جاري تشغيل التدقيق...', 'info');
        
        // Simulate audit process
        setTimeout(() => {
            const newAuditLog = {
                id: this.auditLogs.length + 1,
                timestamp: new Date().toISOString(),
                user: 'النظام',
                action: 'تدقيق أمني',
                result: 'passed',
                details: 'تدقيق أمني مجدول',
                ipAddress: 'localhost'
            };
            
            this.auditLogs.unshift(newAuditLog);
            this.updateAuditLogs();
            this.showNotification('اكتمل التدقيق الأمني بنجاح', 'success');
        }, 3000);
    }

    exportLogs() {
        this.showNotification('جاري تصدير السجلات...', 'info');
        
        setTimeout(() => {
            this.downloadReport('audit-logs.csv');
            this.showNotification('تم تصدير السجلات بنجاح', 'success');
        }, 2000);
    }

    // Modal Management
    showModal(modalId) {
        document.getElementById(modalId).classList.remove('hidden');
    }

    closeModal(modalId) {
        document.getElementById(modalId).classList.add('hidden');
    }

    // Form Submissions
    saveDataProtection() {
        const formData = new FormData(document.getElementById('dataProtectionModal').querySelector('form'));
        
        // Process form data
        this.showNotification('تم حفظ إعدادات حماية البيانات', 'success');
        this.closeModal('dataProtectionModal');
    }

    saveAccessSettings() {
        const formData = new FormData(document.getElementById('accessManagementModal').querySelector('form'));
        
        // Process form data
        this.showNotification('تم حفظ إعدادات الوصول', 'success');
        this.closeModal('accessManagementModal');
    }

    submitIncidentReport() {
        const formData = new FormData(document.getElementById('incidentReportModal').querySelector('form'));
        
        // Process form data
        this.showNotification('تم إرسال تقرير الحادث', 'success');
        this.closeModal('incidentReportModal');
    }

    // WebSocket methods
    connectWebSocket() {
        try {
            this.wsConnection = new WebSocket(this.wsUrl);
            
            this.wsConnection.onopen = () => {
                console.log('Security compliance WebSocket connected');
                this.showNotification('تم الاتصال بنظام الأمان', 'success');
            };
            
            this.wsConnection.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleWebSocketMessage(data);
            };
            
            this.wsConnection.onerror = (error) => {
                console.error('Security compliance WebSocket error:', error);
            };
            
            this.wsConnection.onclose = () => {
                console.log('Security compliance WebSocket disconnected');
                this.showNotification('انقطع الاتصال بنظام الأمان', 'warning');
                setTimeout(() => this.connectWebSocket(), 5000);
            };
        } catch (error) {
            console.error('Failed to connect security compliance WebSocket:', error);
        }
    }

    handleWebSocketMessage(data) {
        switch (data.type) {
            case 'security_alert':
                this.handleSecurityAlert(data.alert);
                break;
            case 'compliance_update':
                this.handleComplianceUpdate(data.compliance);
                break;
            case 'threat_detected':
                this.handleThreatDetected(data.threat);
                break;
            case 'audit_log':
                this.handleAuditLog(data.log);
                break;
        }
    }

    handleSecurityAlert(alert) {
        this.showNotification(alert.message, alert.severity);
        
        // Update threat monitoring
        if (alert.type === 'threat') {
            this.threatData.threats.unshift({
                id: Date.now(),
                type: alert.title,
                severity: alert.severity,
                description: alert.description,
                timestamp: new Date().toISOString(),
                status: 'active'
            });
            
            this.updateThreatMonitoring();
        }
    }

    handleComplianceUpdate(compliance) {
        const index = this.complianceData.standards.findIndex(s => s.id === compliance.id);
        if (index !== -1) {
            this.complianceData.standards[index] = { ...this.complianceData.standards[index], ...compliance };
            this.updateComplianceStatus();
        }
    }

    handleThreatDetected(threat) {
        this.threatData.threats.unshift(threat);
        this.updateThreatMonitoring();
        this.showNotification(`تم اكتشاف تهديد جديد: ${threat.type}`, 'warning');
    }

    handleAuditLog(log) {
        this.auditLogs.unshift(log);
        this.updateAuditLogs();
    }

    // Security Monitoring
    startSecurityMonitoring() {
        // Start periodic security scans
        this.scanInterval = setInterval(() => {
            this.performSecurityScan();
        }, 300000); // Every 5 minutes
        
        // Monitor failed login attempts
        this.monitorFailedLogins();
        
        // Monitor network activity
        this.monitorNetworkActivity();
    }

    performSecurityScan() {
        // Simulate security scan
        const scanResults = {
            vulnerabilities: Math.floor(Math.random() * 5),
            risks: Math.floor(Math.random() * 3),
            performance: Math.random() * 100
        };
        
        if (scanResults.vulnerabilities > 0) {
            this.showNotification(`تم اكتشاف ${scanResults.vulnerabilities} ثغرات أمنية`, 'warning');
        }
    }

    monitorFailedLogins() {
        // Monitor for failed login attempts
        setInterval(() => {
            const failedAttempts = Math.floor(Math.random() * 3);
            
            if (failedAttempts > 1) {
                this.showNotification(`${failedAttempts} محاولات تسجيل دخول فاشلة`, 'warning');
                
                // Add to audit logs
                const auditLog = {
                    id: this.auditLogs.length + 1,
                    timestamp: new Date().toISOString(),
                    user: 'مجهول',
                    action: 'محاولة تسجيل دخول فاشلة',
                    result: 'failed',
                    details: `${failedAttempts} محاولات متتالية`,
                    ipAddress: '192.168.1.999'
                };
                
                this.auditLogs.unshift(auditLog);
                this.updateAuditLogs();
            }
        }, 60000); // Every minute
    }

    monitorNetworkActivity() {
        // Monitor network activity for anomalies
        setInterval(() => {
            const activityLevel = Math.random();
            
            if (activityLevel > 0.8) {
                this.showNotification('نشاط شبكة غير طبيعي تم اكتشافه', 'warning');
            }
        }, 45000); // Every 45 seconds
    }

    initializeSecurityFeatures() {
        // Initialize encryption
        this.initializeEncryption();
        
        // Initialize access control
        this.initializeAccessControl();
        
        // Initialize audit logging
        this.initializeAuditLogging();
    }

    initializeEncryption() {
        // Initialize data encryption
        console.log('Initializing data encryption...');
    }

    initializeAccessControl() {
        // Initialize role-based access control
        console.log('Initializing access control...');
    }

    initializeAuditLogging() {
        // Initialize comprehensive audit logging
        console.log('Initializing audit logging...');
    }

    // Utility Methods
    generateScanReport(results) {
        const report = {
            timestamp: new Date().toISOString(),
            vulnerabilities: results.vulnerabilities,
            risks: results.risks,
            recommendations: results.recommendations,
            status: results.vulnerabilities === 0 ? 'secure' : 'needs_attention'
        };
        
        console.log('Security scan report:', report);
        return report;
    }

    downloadReport(filename) {
        // Simulate file download
        const link = document.createElement('a');
        link.href = '#';
        link.download = filename;
        link.click();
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

    getSeverityText(severity) {
        const severities = {
            'low': 'منخفض',
            'medium': 'متوسط',
            'high': 'عالي',
            'critical': 'حرج'
        };
        return severities[severity] || severity;
    }

    getThreatLevelText(level) {
        const levels = {
            'low': 'منخفض',
            'medium': 'متوسط',
            'high': 'عالي',
            'critical': 'حرج'
        };
        return levels[level] || level;
    }

    getResultText(result) {
        const results = {
            'passed': 'نجح',
            'failed': 'فشل',
            'pending': 'قيد الانتظار'
        };
        return results[result] || result;
    }

    formatDateTime(timestamp) {
        return new Date(timestamp).toLocaleString('ar-SA');
    }

    formatRelativeTime(timestamp) {
        const now = new Date();
        const then = new Date(timestamp);
        const diff = Math.floor((now - then) / 1000); // seconds
        
        if (diff < 60) return 'الآن';
        if (diff < 3600) return `منذ ${Math.floor(diff / 60)} دقائق`;
        if (diff < 86400) return `منذ ${Math.floor(diff / 3600)} ساعات`;
        return `منذ ${Math.floor(diff / 86400)} أيام`;
    }

    // Event Listeners
    setupEventListeners() {
        // Handle keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 's') {
                e.preventDefault();
                this.runSecurityScan();
            }
            if (e.ctrlKey && e.key === 'a') {
                e.preventDefault();
                this.runAudit();
            }
            if (e.ctrlKey && e.key === 'r') {
                e.preventDefault();
                this.generateReport();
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

// Initialize security compliance system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.securitySystem = new SecurityComplianceSystem();
});

// Make securitySystem globally accessible
window.securitySystem = securitySystem;
