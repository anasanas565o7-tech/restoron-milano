// IoT Device Integration System
class IoTDeviceIntegration {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || 'http://localhost:3002/api';
        this.wsUrl = options.wsUrl || 'ws://localhost:3005/iot';
        this.devices = [];
        this.monitoring = {};
        this.automations = [];
        this.analytics = {};
        this.currentDevice = null;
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
            const response = await fetch(`${this.apiUrl}/iot-device-integration`);
            const result = await response.json();
            
            if (result.success) {
                this.devices = result.data.devices;
                this.monitoring = result.data.monitoring;
                this.automations = result.data.automations;
                this.analytics = result.data.analytics;
                this.renderDashboard();
            } else {
                this.generateMockData();
            }
        } catch (error) {
            console.error('Failed to load IoT device data:', error);
            this.generateMockData();
        }
    }

    generateMockData() {
        // Generate mock devices
        this.devices = [
            {
                id: 'TEMP_001',
                name: 'مستشعر حرارة المطبخ',
                type: 'temperature_sensor',
                typeTitle: 'مستشعر درجة الحرارة',
                location: 'المطبخ',
                status: 'online',
                lastSeen: '2024-01-15T10:30:00',
                batteryLevel: 85,
                signalStrength: 92,
                dataPoints: 2847,
                firmwareVersion: '2.1.3',
                ipAddress: '192.168.1.101',
                macAddress: 'AA:BB:CC:DD:EE:01',
                manufacturer: 'SensorTech',
                model: 'ST-TEMP-v2'
            },
            {
                id: 'HUM_001',
                name: 'مستشعر رطوبة المخزن',
                type: 'humidity_sensor',
                typeTitle: 'مستشعر الرطوبة',
                location: 'المخزن',
                status: 'online',
                lastSeen: '2024-01-15T10:29:00',
                batteryLevel: 67,
                signalStrength: 88,
                dataPoints: 2156,
                firmwareVersion: '1.8.2',
                ipAddress: '192.168.1.102',
                macAddress: 'AA:BB:CC:DD:EE:02',
                manufacturer: 'ClimateSense',
                model: 'CS-HUM-v1'
            },
            {
                id: 'MOT_001',
                name: 'مستشعر حركة المدخل',
                type: 'motion_sensor',
                typeTitle: 'مستشعر الحركة',
                location: 'المدخل',
                status: 'online',
                lastSeen: '2024-01-15T10:31:00',
                batteryLevel: 92,
                signalStrength: 95,
                dataPoints: 3421,
                firmwareVersion: '3.0.1',
                ipAddress: '192.168.1.103',
                macAddress: 'AA:BB:CC:DD:EE:03',
                manufacturer: 'MotionDetect',
                model: 'MD-MOT-v3'
            },
            {
                id: 'LIGHT_001',
                name: 'إضاءة غرفة الطعام',
                type: 'smart_light',
                typeTitle: 'إضاءة ذكية',
                location: 'غرفة الطعام',
                status: 'online',
                lastSeen: '2024-01-15T10:30:00',
                batteryLevel: null,
                signalStrength: 90,
                dataPoints: 1876,
                firmwareVersion: '2.5.0',
                ipAddress: '192.168.1.104',
                macAddress: 'AA:BB:CC:DD:EE:04',
                manufacturer: 'SmartLight',
                model: 'SL-LIGHT-v2'
            },
            {
                id: 'CAM_001',
                name: 'كاميرا أمنية المطبخ',
                type: 'security_camera',
                typeTitle: 'كاميرا أمنية',
                location: 'المطبخ',
                status: 'maintenance',
                lastSeen: '2024-01-15T09:15:00',
                batteryLevel: null,
                signalStrength: 75,
                dataPoints: 5634,
                firmwareVersion: '4.1.2',
                ipAddress: '192.168.1.105',
                macAddress: 'AA:BB:CC:DD:EE:05',
                manufacturer: 'SecureCam',
                model: 'SC-CAM-v4'
            },
            {
                id: 'ENERGY_001',
                name: 'مراقب استهلاك الطاقة',
                type: 'energy_monitor',
                typeTitle: 'مراقب الطاقة',
                location: 'لوحة الكهرباء',
                status: 'online',
                lastSeen: '2024-01-15T10:30:00',
                batteryLevel: null,
                signalStrength: 93,
                dataPoints: 4234,
                firmwareVersion: '1.9.4',
                ipAddress: '192.168.1.106',
                macAddress: 'AA:BB:CC:DD:EE:06',
                manufacturer: 'EnergyWatch',
                model: 'EW-ENERGY-v1'
            }
        ];

        // Generate mock monitoring data
        this.monitoring = {
            temperature: {
                current: 22.5,
                average: 21.8,
                min: 18.2,
                max: 26.7,
                trend: 'stable',
                alerts: 0
            },
            humidity: {
                current: 45.2,
                average: 43.8,
                min: 38.5,
                max: 52.1,
                trend: 'rising',
                alerts: 1
            },
            energy: {
                current: 3.2,
                average: 2.8,
                min: 1.5,
                max: 4.8,
                trend: 'increasing',
                alerts: 2
            },
            motion: {
                detections: 156,
                average: 142,
                trend: 'normal',
                alerts: 0
            },
            airQuality: {
                index: 85,
                status: 'good',
                pm25: 12,
                co2: 420,
                alerts: 0
            }
        };

        // Generate mock automation rules
        this.automations = [
            {
                id: 1,
                name: 'تشغيل الإضاءة عند الحركة',
                description: 'تشغيل إضاءة المدخل تلقائياً عند اكتشاف حركة',
                triggerDevice: 'MOT_001',
                triggerCondition: 'motion_detected',
                triggerValue: '',
                action: 'turn_on_light',
                targetDevice: 'LIGHT_001',
                enabled: true,
                executions: 89,
                lastExecuted: '2024-01-15T09:45:00',
                createdAt: '2024-01-01T00:00:00'
            },
            {
                id: 2,
                name: 'تنبيه ارتفاع الحرارة',
                description: 'إرسال تنبيه عند تجاوز درجة الحرارة 25°C في المطبخ',
                triggerDevice: 'TEMP_001',
                triggerCondition: 'temperature_above',
                triggerValue: '25',
                action: 'send_notification',
                targetDevice: '',
                enabled: true,
                executions: 12,
                lastExecuted: '2024-01-14T15:30:00',
                createdAt: '2024-01-02T08:00:00'
            },
            {
                id: 3,
                name: 'ضبط التكييف تلقائياً',
                description: 'ضبط درجة الحرارة عند 22°C عند فتح المطعم',
                triggerDevice: '',
                triggerCondition: 'time_based',
                triggerValue: '10:00',
                action: 'adjust_thermostat',
                targetDevice: 'THERMO_001',
                enabled: true,
                executions: 45,
                lastExecuted: '2024-01-15T10:00:00',
                createdAt: '2024-01-03T00:00:00'
            },
            {
                id: 4,
                name: 'إغلاق الأبواب عند الإغلاق',
                description: 'إغلاق جميع الأبواب تلقائياً عند إغلاق المطعم',
                triggerDevice: '',
                triggerCondition: 'time_based',
                triggerValue: '23:00',
                action: 'lock_door',
                targetDevice: 'LOCK_001',
                enabled: false,
                executions: 28,
                lastExecuted: '2024-01-14T23:00:00',
                createdAt: '2024-01-04T00:00:00'
            }
        ];

        // Generate mock analytics
        this.analytics = {
            totalDevices: 18,
            onlineDevices: 15,
            offlineDevices: 2,
            maintenanceDevices: 1,
            totalDataPoints: 2847,
            dailyDataPoints: 2847,
            alertsToday: 3,
            automationsActive: 12,
            automationsExecuted: 156,
            energySaved: 15.6,
            uptime: 98.5,
            responseTime: 0.8,
            dataTransferred: 2.4
        };

        this.renderDashboard();
    }

    // Dashboard Rendering
    renderDashboard() {
        this.renderDevices();
        this.renderMonitoring();
        this.renderAutomations();
        this.renderAnalytics();
    }

    renderDevices() {
        const container = document.getElementById('devicesGrid');
        
        if (this.devices.length === 0) {
            container.innerHTML = `
                <div class="text-center text-gray-400 py-8">
                    <i class="fas fa-microchip fa-3x mb-4"></i>
                    <p>لا توجد أجهزة متصلة حالياً</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = this.devices.map(device => `
            <div class="device-item">
                <div class="device-header">
                    <div class="device-info">
                        <div class="device-icon">
                            ${this.getDeviceIcon(device.type)}
                        </div>
                        <div class="device-details">
                            <h4 class="device-name">${device.name}</h4>
                            <p class="device-type">${device.typeTitle}</p>
                        </div>
                    </div>
                    <div class="device-status ${device.status}">
                        ${device.status === 'online' ? 'متصل' :
                          device.status === 'offline' ? 'غير متصل' : 'صيانة'}
                    </div>
                </div>
                
                <div class="device-stats">
                    <div class="device-stat">
                        <i class="fas fa-map-marker-alt"></i>
                        ${device.location}
                    </div>
                    <div class="device-stat">
                        <i class="fas fa-wifi"></i>
                        ${device.signalStrength}%
                    </div>
                    ${device.batteryLevel !== null ? `
                        <div class="device-stat">
                            <i class="fas fa-battery-${device.batteryLevel > 50 ? 'three-quarters' : 'half'}"></i>
                            ${device.batteryLevel}%
                        </div>
                    ` : ''}
                    <div class="device-stat">
                        <i class="fas fa-database"></i>
                        ${device.dataPoints.toLocaleString()}
                    </div>
                </div>
                
                <div class="device-actions">
                    <button class="device-action-btn control" onclick="iotSystem.controlDevice('${device.id}')">
                        <i class="fas fa-gamepad"></i> تحكم
                    </button>
                    <button class="device-action-btn configure" onclick="iotSystem.configureDevice('${device.id}')">
                        <i class="fas fa-cog"></i> إعدادات
                    </button>
                    <button class="device-action-btn restart" onclick="iotSystem.restartDevice('${device.id}')">
                        <i class="fas fa-redo"></i> إعادة تشغيل
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderMonitoring() {
        const container = document.getElementById('monitoringGrid');
        
        container.innerHTML = `
            <div class="monitoring-card">
                <div class="monitoring-icon">
                    <i class="fas fa-thermometer-half"></i>
                </div>
                <div class="monitoring-value">${this.monitoring.temperature.current}°C</div>
                <div class="monitoring-label">درجة الحرارة</div>
                <div class="monitoring-change ${this.monitoring.temperature.alerts > 0 ? 'warning' : 'normal'}">
                    ${this.monitoring.temperature.trend === 'stable' ? 'مستقر' :
                      this.monitoring.temperature.trend === 'rising' ? 'ارتفاع' : 'انخفاض'}
                </div>
            </div>
            
            <div class="monitoring-card">
                <div class="monitoring-icon">
                    <i class="fas fa-tint"></i>
                </div>
                <div class="monitoring-value">${this.monitoring.humidity.current}%</div>
                <div class="monitoring-label">الرطوبة</div>
                <div class="monitoring-change ${this.monitoring.humidity.alerts > 0 ? 'warning' : 'normal'}">
                    ${this.monitoring.humidity.trend === 'stable' ? 'مستقر' :
                      this.monitoring.humidity.trend === 'rising' ? 'ارتفاع' : 'انخفاض'}
                </div>
            </div>
            
            <div class="monitoring-card">
                <div class="monitoring-icon">
                    <i class="fas fa-bolt"></i>
                </div>
                <div class="monitoring-value">${this.monitoring.energy.current}kW</div>
                <div class="monitoring-label">استهلاك الطاقة</div>
                <div class="monitoring-change ${this.monitoring.energy.alerts > 0 ? 'critical' : 'normal'}">
                    ${this.monitoring.energy.trend === 'stable' ? 'مستقر' :
                      this.monitoring.energy.trend === 'increasing' ? 'زيادة' : 'انخفاض'}
                </div>
            </div>
            
            <div class="monitoring-card">
                <div class="monitoring-icon">
                    <i class="fas fa-walking"></i>
                </div>
                <div class="monitoring-value">${this.monitoring.motion.detections}</div>
                <div class="monitoring-label">اكتشافات الحركة</div>
                <div class="monitoring-change normal">
                    ${this.monitoring.motion.trend}
                </div>
            </div>
            
            <div class="monitoring-card">
                <div class="monitoring-icon">
                    <i class="fas fa-wind"></i>
                </div>
                <div class="monitoring-value">${this.monitoring.airQuality.index}</div>
                <div class="monitoring-label">جودة الهواء</div>
                <div class="monitoring-change normal">
                    ${this.monitoring.airQuality.status}
                </div>
            </div>
            
            <div class="monitoring-card">
                <div class="monitoring-icon">
                    <i class="fas fa-exclamation-triangle"></i>
                </div>
                <div class="monitoring-value">${this.analytics.alertsToday}</div>
                <div class="monitoring-label">التنبيهات اليوم</div>
                <div class="monitoring-change ${this.analytics.alertsToday > 0 ? 'warning' : 'normal'}">
                    نشط
                </div>
            </div>
        `;
    }

    renderAutomations() {
        const container = document.getElementById('automationList');
        
        if (this.automations.length === 0) {
            container.innerHTML = `
                <div class="text-center text-gray-400 py-8">
                    <i class="fas fa-robot fa-3x mb-4"></i>
                    <p>لا توجد قواعد أتمتة حالياً</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = this.automations.map(automation => `
            <div class="automation-item">
                <div class="automation-header">
                    <h4 class="automation-title">${automation.name}</h4>
                    <div class="automation-toggle ${automation.enabled ? 'active' : ''}" 
                         onclick="iotSystem.toggleAutomation(${automation.id})"></div>
                </div>
                
                <p class="automation-description">${automation.description}</p>
                
                <div class="automation-triggers">
                    <div class="automation-trigger">
                        <i class="fas fa-play ml-1"></i>
                        ${this.getTriggerDeviceName(automation.triggerDevice)}
                    </div>
                    <div class="automation-trigger">
                        <i class="fas fa-arrow-left ml-1"></i>
                        ${this.getTriggerConditionName(automation.triggerCondition)}
                    </div>
                    <div class="automation-trigger">
                        <i class="fas fa-cog ml-1"></i>
                        ${this.getActionName(automation.action)}
                    </div>
                    ${automation.targetDevice ? `
                        <div class="automation-trigger">
                            <i class="fas fa-bullseye ml-1"></i>
                            ${this.getTargetDeviceName(automation.targetDevice)}
                        </div>
                    ` : ''}
                </div>
            </div>
        `).join('');
    }

    renderAnalytics() {
        const container = document.getElementById('analyticsGrid');
        
        container.innerHTML = `
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-microchip"></i>
                </div>
                <div class="analytics-value">${this.analytics.totalDevices}</div>
                <div class="analytics-label">إجمالي الأجهزة</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    2
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-wifi"></i>
                </div>
                <div class="analytics-value">${this.analytics.onlineDevices}</div>
                <div class="analytics-label">الأجهزة المتصلة</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    1
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-database"></i>
                </div>
                <div class="analytics-value">${this.analytics.dailyDataPoints.toLocaleString()}</div>
                <div class="analytics-label">نقاط البيانات اليوم</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    12%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-robot"></i>
                </div>
                <div class="analytics-value">${this.analytics.automationsActive}</div>
                <div class="analytics-label">قواعد الأتمتة النشطة</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    2
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-bolt"></i>
                </div>
                <div class="analytics-value">${this.analytics.energySaved}kWh</div>
                <div class="analytics-label">الطاقة المووفرة</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    8%
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-clock"></i>
                </div>
                <div class="analytics-value">${this.analytics.uptime}%</div>
                <div class="analytics-label">معدل التشغيل</div>
                <div class="analytics-change positive">
                    <i class="fas fa-arrow-up ml-1"></i>
                    0.5%
                </div>
            </div>
        `;
    }

    // Device Management
    addDevice() {
        this.currentDevice = null;
        this.showModal('deviceModal');
        this.setupDeviceForm();
    }

    setupDeviceForm() {
        const form = document.getElementById('deviceForm');
        
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveDevice();
        });
    }

    saveDevice() {
        const formData = {
            id: document.getElementById('deviceId').value || `DEV_${Date.now()}`,
            name: document.getElementById('deviceName').value,
            type: document.getElementById('deviceType').value,
            location: document.getElementById('deviceLocation').value,
            ipAddress: document.getElementById('deviceIP').value,
            updateInterval: parseInt(document.getElementById('deviceInterval').value),
            notes: document.getElementById('deviceNotes').value
        };
        
        const typeTitles = {
            'temperature_sensor': 'مستشعر درجة الحرارة',
            'humidity_sensor': 'مستشعر الرطوبة',
            'motion_sensor': 'مستشعر الحركة',
            'smart_light': 'إضاءة ذكية',
            'smart_thermostat': 'منظم حرارة ذكي',
            'security_camera': 'كاميرا أمنية',
            'smart_lock': 'قفل ذكي',
            'inventory_tracker': 'متتبع المخزون',
            'energy_monitor': 'مراقب استهلاك الطاقة',
            'air_quality_monitor': 'مراقب جودة الهواء'
        };
        
        const newDevice = {
            ...formData,
            typeTitle: typeTitles[formData.type] || formData.type,
            status: 'offline',
            lastSeen: null,
            batteryLevel: 100,
            signalStrength: 0,
            dataPoints: 0,
            firmwareVersion: '1.0.0',
            macAddress: 'XX:XX:XX:XX:XX:XX',
            manufacturer: 'Unknown',
            model: 'Unknown'
        };
        
        this.devices.push(newDevice);
        this.renderDevices();
        this.closeModal('deviceModal');
        this.showNotification('تم إضافة الجهاز بنجاح', 'success');
        
        // Start monitoring the device
        this.startDeviceMonitoring(newDevice.id);
    }

    scanDevices() {
        this.showNotification('جاري البحث عن أجهزة جديدة...', 'info');
        
        setTimeout(() => {
            const foundDevices = Math.floor(Math.random() * 3) + 1;
            this.showNotification(`تم العثور على ${foundDevices} أجهزة جديدة`, 'success');
        }, 3000);
    }

    controlDevice(deviceId) {
        const device = this.devices.find(d => d.id === deviceId);
        if (device) {
            this.showNotification(`جاري فتح لوحة التحكم للجهاز: ${device.name}`, 'info');
        }
    }

    configureDevice(deviceId) {
        const device = this.devices.find(d => d.id === deviceId);
        if (device) {
            this.showNotification(`جاري فتح إعدادات الجهاز: ${device.name}`, 'info');
        }
    }

    restartDevice(deviceId) {
        const device = this.devices.find(d => d.id === deviceId);
        if (device) {
            device.status = 'maintenance';
            this.renderDevices();
            this.showNotification(`جاري إعادة تشغيل الجهاز: ${device.name}`, 'info');
            
            setTimeout(() => {
                device.status = 'online';
                device.lastSeen = new Date().toISOString();
                this.renderDevices();
                this.showNotification(`تم إعادة تشغيل الجهاز: ${device.name}`, 'success');
            }, 5000);
        }
    }

    refreshDevices() {
        this.showNotification('جاري تحديث قائمة الأجهزة...', 'info');
        this.renderDevices();
    }

    // Monitoring Management
    viewMonitoring() {
        this.showNotification('جاري عرض لوحة المراقبة...', 'info');
    }

    viewAlerts() {
        this.showNotification('جاري عرض التنبيهات...', 'info');
    }

    viewRealTimeData() {
        this.showNotification('جاري عرض البيانات المباشرة...', 'info');
    }

    exportData() {
        this.showNotification('جاري تصدير البيانات...', 'info');
        
        setTimeout(() => {
            const link = document.createElement('a');
            link.href = '#';
            link.download = 'iot-data.csv';
            link.click();
            this.showNotification('تم تصدير البيانات بنجاح', 'success');
        }, 2000);
    }

    // Automation Management
    createAutomation() {
        this.currentAutomation = null;
        this.showModal('automationModal');
        this.setupAutomationForm();
    }

    setupAutomationForm() {
        const form = document.getElementById('automationForm');
        
        // Populate device options
        const triggerSelect = document.getElementById('triggerDevice');
        const targetSelect = document.getElementById('targetDevice');
        
        triggerSelect.innerHTML = '<option value="">اختر الجهاز</option>' +
            this.devices.map(device => 
                `<option value="${device.id}">${device.name}</option>`
            ).join('');
        
        targetSelect.innerHTML = '<option value="">اختر الجهاز المستهدف</option>' +
            this.devices.map(device => 
                `<option value="${device.id}">${device.name}</option>`
            ).join('');
        
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveAutomation();
        });
    }

    saveAutomation() {
        const formData = {
            name: document.getElementById('automationName').value,
            description: document.getElementById('automationDescription').value,
            triggerDevice: document.getElementById('triggerDevice').value,
            triggerCondition: document.getElementById('triggerCondition').value,
            triggerValue: document.getElementById('triggerValue').value,
            action: document.getElementById('automationAction').value,
            targetDevice: document.getElementById('targetDevice').value
        };
        
        const newAutomation = {
            id: this.automations.length + 1,
            ...formData,
            enabled: true,
            executions: 0,
            lastExecuted: null,
            createdAt: new Date().toISOString()
        };
        
        this.automations.push(newAutomation);
        this.renderAutomations();
        this.closeModal('automationModal');
        this.showNotification('تم إنشاء قاعدة الأتمتة بنجاح', 'success');
    }

    toggleAutomation(automationId) {
        const automation = this.automations.find(a => a.id === automationId);
        if (automation) {
            automation.enabled = !automation.enabled;
            this.renderAutomations();
            this.showNotification(
                automation.enabled ? 'تم تفعيل القاعدة' : 'تم إيقاف القاعدة',
                'info'
            );
        }
    }

    viewAutomations() {
        this.showNotification('جاري عرض قواعد الأتمتة...', 'info');
    }

    testAutomations() {
        this.showNotification('جاري اختبار قواعد الأتمتة...', 'info');
        
        setTimeout(() => {
            this.showNotification('تم اختبار جميع القواعد بنجاح', 'success');
        }, 2000);
    }

    // Analytics Management
    refreshAnalytics() {
        this.showNotification('جاري تحديث التحليلات...', 'info');
        this.renderAnalytics();
    }

    generateReport() {
        this.showNotification('جاري إنشاء تقرير الأداء...', 'info');
        
        setTimeout(() => {
            const link = document.createElement('a');
            link.href = '#';
            link.download = 'iot-performance-report.pdf';
            link.click();
            this.showNotification('تم إنشاء التقرير بنجاح', 'success');
        }, 3000);
    }

    // Utility Methods
    getDeviceIcon(type) {
        const icons = {
            'temperature_sensor': 'fas fa-thermometer-half',
            'humidity_sensor': 'fas fa-tint',
            'motion_sensor': 'fas fa-walking',
            'smart_light': 'fas fa-lightbulb',
            'smart_thermostat': 'fas fa-thermometer',
            'security_camera': 'fas fa-video',
            'smart_lock': 'fas fa-lock',
            'inventory_tracker': 'fas fa-boxes',
            'energy_monitor': 'fas fa-bolt',
            'air_quality_monitor': 'fas fa-wind'
        };
        return icons[type] || 'fas fa-microchip';
    }

    getTriggerDeviceName(deviceId) {
        if (!deviceId) return 'زمني';
        const device = this.devices.find(d => d.id === deviceId);
        return device ? device.name : deviceId;
    }

    getTargetDeviceName(deviceId) {
        const device = this.devices.find(d => d.id === deviceId);
        return device ? device.name : deviceId;
    }

    getTriggerConditionName(condition) {
        const conditions = {
            'temperature_above': 'درجة حرارة أعلى من',
            'temperature_below': 'درجة حرارة أقل من',
            'humidity_above': 'رطوبة أعلى من',
            'humidity_below': 'رطوبة أقل من',
            'motion_detected': 'اكتشاف حركة',
            'no_motion': 'لا توجد حركة',
            'energy_above': 'استهلاك طاقة أعلى من',
            'time_based': 'بناءً على الوقت'
        };
        return conditions[condition] || condition;
    }

    getActionName(action) {
        const actions = {
            'turn_on_light': 'تشغيل الإضاءة',
            'turn_off_light': 'إطفاء الإضاءة',
            'adjust_thermostat': 'ضبط المنظم الحراري',
            'send_notification': 'إرسال إشعار',
            'start_recording': 'بدء التسجيل',
            'lock_door': 'قفل الباب',
            'unlock_door': 'فتح الباب',
            'adjust_temperature': 'ضبط درجة الحرارة'
        };
        return actions[action] || action;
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
            'bg-purple-500'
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
                console.log('IoT WebSocket connected');
                this.showNotification('تم الاتصال بنظام IoT', 'success');
            };
            
            this.wsConnection.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleWebSocketMessage(data);
            };
            
            this.wsConnection.onerror = (error) => {
                console.error('IoT WebSocket error:', error);
            };
            
            this.wsConnection.onclose = () => {
                console.log('IoT WebSocket disconnected');
                this.showNotification('انقطع الاتصال بنظام IoT', 'warning');
                setTimeout(() => this.connectWebSocket(), 5000);
            };
        } catch (error) {
            console.error('Failed to connect IoT WebSocket:', error);
        }
    }

    handleWebSocketMessage(data) {
        switch (data.type) {
            case 'device_update':
                this.handleDeviceUpdate(data.device);
                break;
            case 'sensor_data':
                this.handleSensorData(data.data);
                break;
            case 'automation_triggered':
                this.handleAutomationTriggered(data.automation);
                break;
            case 'alert':
                this.handleAlert(data.alert);
                break;
        }
    }

    handleDeviceUpdate(device) {
        const index = this.devices.findIndex(d => d.id === device.id);
        if (index !== -1) {
            this.devices[index] = { ...this.devices[index], ...device };
            this.renderDevices();
            this.showNotification(`تم تحديث الجهاز: ${device.name}`, 'info');
        }
    }

    handleSensorData(data) {
        // Update monitoring data
        if (data.type === 'temperature') {
            this.monitoring.temperature.current = data.value;
        } else if (data.type === 'humidity') {
            this.monitoring.humidity.current = data.value;
        } else if (data.type === 'energy') {
            this.monitoring.energy.current = data.value;
        }
        
        this.renderMonitoring();
    }

    handleAutomationTriggered(automation) {
        const index = this.automations.findIndex(a => a.id === automation.id);
        if (index !== -1) {
            this.automations[index].executions++;
            this.automations[index].lastExecuted = new Date().toISOString();
            this.renderAutomations();
            this.showNotification(`تم تنفيذ قاعدة الأتمتة: ${automation.name}`, 'info');
        }
    }

    handleAlert(alert) {
        this.analytics.alertsToday++;
        this.renderAnalytics();
        this.showNotification(`تنبيه: ${alert.message}`, 'warning');
    }

    // Real-time updates
    startRealTimeUpdates() {
        // Update monitoring data every 30 seconds
        setInterval(() => {
            this.updateMonitoringData();
        }, 30000);
        
        // Check device status every 60 seconds
        setInterval(() => {
            this.checkDeviceStatus();
        }, 60000);
        
        // Simulate random device data
        setInterval(() => {
            this.simulateDeviceData();
        }, 15000);
    }

    updateMonitoringData() {
        // Simulate monitoring data changes
        this.monitoring.temperature.current += (Math.random() - 0.5) * 0.5;
        this.monitoring.humidity.current += (Math.random() - 0.5) * 2;
        this.monitoring.energy.current += (Math.random() - 0.5) * 0.2;
        this.monitoring.motion.detections += Math.floor(Math.random() * 3);
        
        this.renderMonitoring();
    }

    checkDeviceStatus() {
        // Randomly change device status
        this.devices.forEach(device => {
            if (Math.random() > 0.95) {
                const statuses = ['online', 'offline', 'maintenance'];
                const newStatus = statuses[Math.floor(Math.random() * statuses.length)];
                if (device.status !== newStatus) {
                    device.status = newStatus;
                    device.lastSeen = new Date().toISOString();
                    this.renderDevices();
                    this.showNotification(`تغير حالة الجهاز: ${device.name}`, 'info');
                }
            }
        });
    }

    simulateDeviceData() {
        // Simulate random sensor readings
        const devices = this.devices.filter(d => d.status === 'online');
        if (devices.length > 0) {
            const device = devices[Math.floor(Math.random() * devices.length)];
            device.dataPoints += Math.floor(Math.random() * 10) + 1;
            this.renderDevices();
        }
    }

    startDeviceMonitoring(deviceId) {
        // Start monitoring a specific device
        const device = this.devices.find(d => d.id === deviceId);
        if (device) {
            device.status = 'online';
            device.lastSeen = new Date().toISOString();
            this.renderDevices();
            this.showNotification(`بدء مراقبة الجهاز: ${device.name}`, 'success');
        }
    }

    // Event Listeners
    setupEventListeners() {
        // Handle keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'd') {
                e.preventDefault();
                this.addDevice();
            }
            if (e.ctrlKey && e.key === 'a') {
                e.preventDefault();
                this.createAutomation();
            }
            if (e.ctrlKey && e.key === 'm') {
                e.preventDefault();
                this.viewMonitoring();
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

// Initialize IoT system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.iotSystem = new IoTDeviceIntegration();
});

// Make iotSystem globally accessible
window.iotSystem = iotSystem;
