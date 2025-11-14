// Advanced Delivery Tracking System with GPS
class DeliveryTrackingSystem {
    constructor(options = {}) {
        this.apiKey = options.apiKey || 'demo_gps_api_key';
        this.websocketUrl = options.websocketUrl || 'ws://localhost:3003';
        this.currentOrder = null;
        this.driverLocation = null;
        this.deliveryPath = [];
        this.estimatedTime = 0;
        this.websocket = null;
        this.map = null;
        this.marker = null;
        this.driverMarker = null;
        this.init();
    }

    init() {
        this.setupWebSocket();
        this.setupMap();
        this.setupEventListeners();
        this.initTrackingUI();
    }

    setupWebSocket() {
        // Initialize WebSocket for real-time tracking
        try {
            this.websocket = new WebSocket(this.websocketUrl);
            
            this.websocket.onopen = () => {
                console.log('Delivery tracking connected');
                this.showToast('تم الاتصال بنظام التتبع', 'success');
            };

            this.websocket.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleRealTimeUpdate(data);
            };

            this.websocket.onclose = () => {
                console.log('Delivery tracking disconnected');
                this.showToast('انقطع الاتصال بنظام التتبع', 'warning');
                // Attempt to reconnect after 5 seconds
                setTimeout(() => this.setupWebSocket(), 5000);
            };

            this.websocket.onerror = (error) => {
                console.error('WebSocket error:', error);
            };
        } catch (error) {
            console.log('WebSocket not available, using polling fallback');
            this.startPollingFallback();
        }
    }

    setupMap() {
        // Initialize map (using Leaflet as example)
        if (typeof L !== 'undefined') {
            this.map = L.map('deliveryMap').setView([24.7136, 46.6753], 13); // Riyadh coordinates
            
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap contributors'
            }).addTo(this.map);

            // Add restaurant marker
            const restaurantIcon = L.divIcon({
                html: '<i class="fas fa-store text-red-600 text-2xl"></i>',
                iconSize: [30, 30],
                className: 'custom-div-icon'
            });

            L.marker([24.7136, 46.6753], { icon: restaurantIcon })
                .addTo(this.map)
                .bindPopup('مطعم روما الإيطالي');
        }
    }

    setupEventListeners() {
        // Listen for tracking events
        document.addEventListener('startTracking', (e) => {
            this.startTracking(e.detail.orderId);
        });

        document.addEventListener('stopTracking', () => {
            this.stopTracking();
        });

        // Listen for location permission
        document.addEventListener('requestLocationPermission', () => {
            this.requestLocationPermission();
        });
    }

    initTrackingUI() {
        // Create tracking modal if it doesn't exist
        this.createTrackingModal();
    }

    createTrackingModal() {
        const modal = document.createElement('div');
        modal.id = 'deliveryTrackingModal';
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 hidden';
        modal.innerHTML = `
            <div class="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
                <div class="sticky top-0 bg-white border-b p-4 flex justify-between items-center">
                    <h3 class="text-xl font-bold flex items-center">
                        <i class="fas fa-map-marked-alt text-blue-600 ml-2"></i>
                        تتبع الطلب
                    </h3>
                    <button onclick="deliveryTracking.closeTrackingModal()" class="text-gray-500 hover:text-gray-700">
                        <i class="fas fa-times text-xl"></i>
                    </button>
                </div>
                
                <div class="p-6">
                    <!-- Order Status Timeline -->
                    <div id="orderStatusTimeline" class="mb-6">
                        <!-- Will be populated dynamically -->
                    </div>

                    <!-- Map Container -->
                    <div class="bg-gray-100 rounded-lg overflow-hidden mb-6" style="height: 400px;">
                        <div id="deliveryMap" class="w-full h-full"></div>
                        <div id="mapFallback" class="w-full h-full flex items-center justify-center hidden">
                            <div class="text-center">
                                <i class="fas fa-map text-6xl text-gray-400 mb-4"></i>
                                <p class="text-gray-600">جاري تحميل الخريطة...</p>
                            </div>
                        </div>
                    </div>

                    <!-- Driver Information -->
                    <div id="driverInfo" class="bg-blue-50 rounded-lg p-4 mb-6 hidden">
                        <div class="flex items-center justify-between">
                            <div class="flex items-center">
                                <img id="driverAvatar" src="" alt="Driver" class="w-12 h-12 rounded-full ml-3">
                                <div>
                                    <h4 class="font-semibold" id="driverName">--</h4>
                                    <p class="text-sm text-gray-600" id="driverVehicle">--</p>
                                </div>
                            </div>
                            <div class="flex space-x-reverse space-x-3">
                                <button onclick="deliveryTracking.callDriver()" class="bg-green-500 text-white p-2 rounded-full hover:bg-green-600 transition">
                                    <i class="fas fa-phone"></i>
                                </button>
                                <button onclick="deliveryTracking.messageDriver()" class="bg-blue-500 text-white p-2 rounded-full hover:bg-blue-600 transition">
                                    <i class="fas fa-comment"></i>
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- Delivery Details -->
                    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                        <div class="text-center">
                            <i class="fas fa-clock text-blue-600 text-2xl mb-2"></i>
                            <p class="text-sm text-gray-600">الوقت المتوقع</p>
                            <p class="font-bold text-lg" id="estimatedTime">-- دقيقة</p>
                        </div>
                        <div class="text-center">
                            <i class="fas fa-route text-green-600 text-2xl mb-2"></i>
                            <p class="text-sm text-gray-600">المسافة المتبقية</p>
                            <p class="font-bold text-lg" id="remainingDistance">-- كم</p>
                        </div>
                        <div class="text-center">
                            <i class="fas fa-tachometer-alt text-orange-600 text-2xl mb-2"></i>
                            <p class="text-sm text-gray-600">سرعة السائق</p>
                            <p class="font-bold text-lg" id="driverSpeed">-- كم/س</p>
                        </div>
                        <div class="text-center">
                            <i class="fas fa-map-pin text-red-600 text-2xl mb-2"></i>
                            <p class="text-sm text-gray-600">عنوان التوصيل</p>
                            <p class="font-bold text-sm" id="deliveryAddress">--</p>
                        </div>
                    </div>

                    <!-- Live Updates -->
                    <div id="liveUpdates" class="bg-gray-50 rounded-lg p-4">
                        <h4 class="font-semibold mb-3 flex items-center">
                            <i class="fas fa-bell text-yellow-500 ml-2"></i>
                            التحديثات المباشرة
                        </h4>
                        <div id="updatesList" class="space-y-2 max-h-32 overflow-y-auto">
                            <!-- Updates will be added here -->
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    startTracking(orderId) {
        this.loadOrderDetails(orderId);
        this.showTrackingModal();
        this.startLocationTracking();
        this.addUpdate('بدء تتبع الطلب', 'info');
    }

    stopTracking() {
        if (this.websocket) {
            this.websocket.send(JSON.stringify({
                type: 'stop_tracking',
                orderId: this.currentOrder?.id
            }));
        }
        
        this.closeTrackingModal();
        this.stopLocationTracking();
    }

    async loadOrderDetails(orderId) {
        try {
            const response = await fetch(`http://localhost:3002/api/orders/${orderId}`);
            const result = await response.json();
            
            if (result.success) {
                this.currentOrder = result.data;
                this.updateOrderUI();
                this.initializeTracking();
            }
        } catch (error) {
            console.error('Error loading order:', error);
            this.showToast('فشل تحميل تفاصيل الطلب', 'error');
        }
    }

    updateOrderUI() {
        if (!this.currentOrder) return;

        // Update status timeline
        this.updateStatusTimeline();
        
        // Update delivery details
        document.getElementById('deliveryAddress').textContent = this.currentOrder.deliveryAddress || '--';
        document.getElementById('estimatedTime').textContent = this.currentOrder.estimatedTime || '-- دقيقة';
        
        // Show driver info if available
        if (this.currentOrder.driver) {
            this.updateDriverInfo(this.currentOrder.driver);
        }
    }

    updateStatusTimeline() {
        const timeline = document.getElementById('orderStatusTimeline');
        if (!timeline) return;

        const statuses = [
            { key: 'confirmed', label: 'تم تأكيد الطلب', icon: 'fa-check-circle', color: 'green' },
            { key: 'preparing', label: 'جاري التحضير', icon: 'fa-utensils', color: 'blue' },
            { key: 'ready', label: 'جاهز للتوصيل', icon: 'fa-box', color: 'orange' },
            { key: 'picked_up', label: 'تم الاستلام', icon: 'fa-motorcycle', color: 'purple' },
            { key: 'on_the_way', label: 'في الطريق', icon: 'fa-route', color: 'blue' },
            { key: 'delivered', label: 'تم التوصيل', icon: 'fa-home', color: 'green' }
        ];

        const currentStatusIndex = statuses.findIndex(s => s.key === this.currentOrder.status);

        const timelineHTML = `
            <div class="flex items-center justify-between relative">
                <div class="absolute top-5 right-0 left-0 h-1 bg-gray-300"></div>
                ${statuses.map((status, index) => `
                    <div class="relative z-10 text-center">
                        <div class="w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-2 ${
                            index <= currentStatusIndex ? `bg-${status.color}-500 text-white` : 'bg-gray-300 text-gray-600'
                        }">
                            <i class="fas ${status.icon} text-sm"></i>
                        </div>
                        <p class="text-xs font-medium ${index <= currentStatusIndex ? 'text-gray-800' : 'text-gray-500'}">
                            ${status.label}
                        </p>
                    </div>
                `).join('')}
            </div>
        `;

        timeline.innerHTML = timelineHTML;
    }

    updateDriverInfo(driver) {
        const driverInfo = document.getElementById('driverInfo');
        if (!driverInfo) return;

        driverInfo.classList.remove('hidden');
        document.getElementById('driverName').textContent = driver.name || 'سائق التوصيل';
        document.getElementById('driverVehicle').textContent = driver.vehicle || 'دراجة نارية';
        document.getElementById('driverAvatar').src = driver.avatar || 'https://ui-avatars.com/api/?name=Driver&background=random';
    }

    initializeTracking() {
        if (this.websocket && this.currentOrder) {
            this.websocket.send(JSON.stringify({
                type: 'start_tracking',
                orderId: this.currentOrder.id
            }));
        }
    }

    startLocationTracking() {
        // Request location permission
        if (navigator.geolocation) {
            navigator.geolocation.watchPosition(
                (position) => {
                    this.updateCustomerLocation(position.coords);
                },
                (error) => {
                    console.error('Location error:', error);
                    this.addUpdate('لا يمكن الوصول لموقعك', 'warning');
                },
                {
                    enableHighAccuracy: true,
                    timeout: 5000,
                    maximumAge: 0
                }
            );
        }
    }

    stopLocationTracking() {
        if (this.watchId) {
            navigator.geolocation.clearWatch(this.watchId);
        }
    }

    updateCustomerLocation(coords) {
        // Update customer location on map
        if (this.map && !this.marker) {
            this.marker = L.marker([coords.latitude, coords.longitude]).addTo(this.map);
            this.marker.bindPopup('موقعك').openPopup();
        } else if (this.map && this.marker) {
            this.marker.setLatLng([coords.latitude, coords.longitude]);
        }
    }

    handleRealTimeUpdate(data) {
        switch (data.type) {
            case 'driver_location':
                this.updateDriverLocation(data.location);
                break;
            case 'order_status':
                this.updateOrderStatus(data.status);
                break;
            case 'eta_update':
                this.updateETA(data.eta);
                break;
            case 'driver_assignment':
                this.updateDriverInfo(data.driver);
                break;
        }
    }

    updateDriverLocation(location) {
        this.driverLocation = location;
        this.deliveryPath.push(location);

        // Update driver marker on map
        if (this.map) {
            if (!this.driverMarker) {
                const driverIcon = L.divIcon({
                    html: '<i class="fas fa-motorcycle text-blue-600 text-xl"></i>',
                    iconSize: [25, 25],
                    className: 'custom-div-icon'
                });
                this.driverMarker = L.marker([location.lat, location.lng], { icon: driverIcon })
                    .addTo(this.map)
                    .bindPopup('السائق');
            } else {
                this.driverMarker.setLatLng([location.lat, location.lng]);
            }

            // Draw delivery path
            this.drawDeliveryPath();
        }

        // Calculate remaining distance and time
        this.calculateRemainingDistance();
    }

    drawDeliveryPath() {
        if (!this.map || this.deliveryPath.length < 2) return;

        const pathCoords = this.deliveryPath.map(point => [point.lat, point.lng]);
        
        if (this.pathLine) {
            this.map.removeLayer(this.pathLine);
        }

        this.pathLine = L.polyline(pathCoords, {
            color: 'blue',
            weight: 3,
            opacity: 0.7,
            dashArray: '10, 10'
        }).addTo(this.map);
    }

    calculateRemainingDistance() {
        if (!this.driverLocation || !this.currentOrder) return;

        // Simplified distance calculation
        const distance = this.calculateDistance(
            this.driverLocation.lat,
            this.driverLocation.lng,
            24.7136, // Restaurant coordinates (would be customer coordinates in real app)
            46.6753
        );

        document.getElementById('remainingDistance').textContent = `${distance.toFixed(1)} كم`;
        
        // Update ETA based on distance and average speed
        const avgSpeed = 40; // km/h
        const eta = Math.ceil((distance / avgSpeed) * 60); // minutes
        document.getElementById('estimatedTime').textContent = `${eta} دقيقة`;
    }

    calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371; // Earth's radius in km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                  Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
    }

    updateOrderStatus(status) {
        if (this.currentOrder) {
            this.currentOrder.status = status;
            this.updateStatusTimeline();
            this.addUpdate(`تحديث حالة الطلب: ${this.getStatusLabel(status)}`, 'info');
        }
    }

    updateETA(eta) {
        this.estimatedTime = eta;
        document.getElementById('estimatedTime').textContent = `${eta} دقيقة`;
    }

    getStatusLabel(status) {
        const labels = {
            'confirmed': 'تم التأكيد',
            'preparing': 'جاري التحضير',
            'ready': 'جاهز للتوصيل',
            'picked_up': 'تم الاستلام',
            'on_the_way': 'في الطريق',
            'delivered': 'تم التوصيل'
        };
        return labels[status] || status;
    }

    addUpdate(message, type = 'info') {
        const updatesList = document.getElementById('updatesList');
        if (!updatesList) return;

        const update = document.createElement('div');
        update.className = `flex items-start space-x-reverse space-x-2 text-sm ${
            type === 'success' ? 'text-green-700' :
            type === 'warning' ? 'text-yellow-700' :
            type === 'error' ? 'text-red-700' :
            'text-blue-700'
        }`;

        const time = new Date().toLocaleTimeString('ar-SA', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });

        update.innerHTML = `
            <i class="fas ${
                type === 'success' ? 'fa-check-circle text-green-500' :
                type === 'warning' ? 'fa-exclamation-triangle text-yellow-500' :
                type === 'error' ? 'fa-times-circle text-red-500' :
                'fa-info-circle text-blue-500'
            } mt-0.5"></i>
            <div class="flex-1">
                <p>${message}</p>
                <p class="text-xs text-gray-500">${time}</p>
            </div>
        `;

        updatesList.insertBefore(update, updatesList.firstChild);

        // Keep only last 10 updates
        while (updatesList.children.length > 10) {
            updatesList.removeChild(updatesList.lastChild);
        }
    }

    callDriver() {
        if (this.currentOrder?.driver?.phone) {
            window.location.href = `tel:${this.currentOrder.driver.phone}`;
            this.addUpdate('تم الاتصال بالسائق', 'success');
        } else {
            this.showToast('رقم هاتف السائق غير متوفر', 'warning');
        }
    }

    messageDriver() {
        if (this.currentOrder?.driver?.phone) {
            window.location.href = `https://wa.me/${this.currentOrder.driver.phone.replace(/\D/g, '')}`;
            this.addUpdate('تم فتح WhatsApp للتواصل مع السائق', 'success');
        } else {
            this.showToast('رقم السائق غير متوفر', 'warning');
        }
    }

    showTrackingModal() {
        const modal = document.getElementById('deliveryTrackingModal');
        if (modal) {
            modal.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
        }
    }

    closeTrackingModal() {
        const modal = document.getElementById('deliveryTrackingModal');
        if (modal) {
            modal.classList.add('hidden');
            document.body.style.overflow = 'auto';
        }
    }

    startPollingFallback() {
        // Fallback polling if WebSocket is not available
        setInterval(() => {
            if (this.currentOrder) {
                this.pollOrderStatus();
            }
        }, 30000); // Poll every 30 seconds
    }

    async pollOrderStatus() {
        try {
            const response = await fetch(`http://localhost:3002/api/orders/${this.currentOrder.id}/status`);
            const result = await response.json();
            
            if (result.success) {
                this.updateOrderStatus(result.data.status);
                if (result.data.driverLocation) {
                    this.updateDriverLocation(result.data.driverLocation);
                }
            }
        } catch (error) {
            console.error('Error polling status:', error);
        }
    }

    requestLocationPermission() {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    this.showToast('تم الوصول لموقعك بنجاح', 'success');
                    this.updateCustomerLocation(position.coords);
                },
                (error) => {
                    this.showToast('فشل الوصول لموقعك', 'error');
                }
            );
        } else {
            this.showToast('المتصفح لا يدعم تحديد الموقع', 'error');
        }
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg text-white ${
            type === 'success' ? 'bg-green-500' :
            type === 'error' ? 'bg-red-500' :
            type === 'warning' ? 'bg-yellow-500' :
            'bg-blue-500'
        }`;
        toast.innerHTML = `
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
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            if (document.body.contains(toast)) {
                document.body.removeChild(toast);
            }
        }, 3000);
    }
}

// Initialize delivery tracking when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.deliveryTracking = new DeliveryTrackingSystem();
});

// Make deliveryTracking globally accessible
window.deliveryTracking = deliveryTracking;
