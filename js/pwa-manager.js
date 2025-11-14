// Advanced PWA Manager
class PWAManager {
    constructor() {
        this.isInstallable = false;
        this.deferredPrompt = null;
        this.isOnline = navigator.onLine;
        this.swRegistration = null;
        this.isAppInstalled = this.checkIfAppInstalled();
        this.init();
    }

    init() {
        this.registerServiceWorker();
        this.setupInstallPrompt();
        this.setupNetworkMonitoring();
        this.setupPushNotifications();
        this.setupBackgroundSync();
        this.createInstallBanner();
        this.setupAppLifecycle();
        this.initializeOfflineIndicator();
        this.setupPerformanceMonitoring();
    }

    async registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            try {
                this.swRegistration = await navigator.serviceWorker.register('/sw.js');
                console.log('Service Worker registered successfully:', this.swRegistration.scope);
                
                // Check for updates
                this.swRegistration.addEventListener('updatefound', () => {
                    const newWorker = this.swRegistration.installing;
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            this.showUpdateAvailable();
                        }
                    });
                });

                // Listen for controlling service worker
                navigator.serviceWorker.addEventListener('controllerchange', () => {
                    console.log('Service Worker controller changed');
                    window.location.reload();
                });

            } catch (error) {
                console.error('Service Worker registration failed:', error);
            }
        } else {
            console.warn('Service Worker not supported');
        }
    }

    setupInstallPrompt() {
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            this.deferredPrompt = e;
            this.isInstallable = true;
            this.showInstallBanner();
        });

        window.addEventListener('appinstalled', () => {
            console.log('PWA installed successfully');
            this.isAppInstalled = true;
            this.hideInstallBanner();
            this.showInstallSuccess();
            this.trackInstallation();
        });
    }

    setupNetworkMonitoring() {
        window.addEventListener('online', () => {
            this.isOnline = true;
            this.updateNetworkStatus(true);
            this.syncOfflineData();
            this.showNetworkStatus('online');
        });

        window.addEventListener('offline', () => {
            this.isOnline = false;
            this.updateNetworkStatus(false);
            this.showNetworkStatus('offline');
        });

        // Initial network status
        this.updateNetworkStatus(this.isOnline);
    }

    async setupPushNotifications() {
        if ('Notification' in window && 'PushManager' in window) {
            try {
                const permission = await Notification.requestPermission();
                
                if (permission === 'granted') {
                    console.log('Push notifications permission granted');
                    
                    // Subscribe to push notifications
                    const subscription = await this.swRegistration.pushManager.subscribe({
                        userVisibleOnly: true,
                        applicationServerKey: this.urlBase64ToUint8Array('BEl62iUYgUivNYI6Q0xYp8LkXz0EkEr6jWOLQ7kYukTgIIsUS-For8NdsE0wQq7g8S3qpJ3mF6gY1tbJU46A1c')
                    });

                    // Send subscription to server
                    await this.sendPushSubscription(subscription);
                    console.log('Push notifications subscribed');
                }
            } catch (error) {
                console.error('Push notifications setup failed:', error);
            }
        }
    }

    setupBackgroundSync() {
        if ('serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype) {
            // Register background sync events
            this.registerSyncEvents();
        }
    }

    registerSyncEvents() {
        // Sync orders when coming online
        window.addEventListener('online', () => {
            if (this.swRegistration && this.swRegistration.sync) {
                this.swRegistration.sync.register('sync-orders');
                this.swRegistration.sync.register('sync-reservations');
                this.swRegistration.sync.register('sync-reviews');
            }
        });
    }

    createInstallBanner() {
        const banner = document.createElement('div');
        banner.id = 'installBanner';
        banner.className = 'fixed top-0 left-0 right-0 bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 transform -translate-y-full transition-transform duration-300 z-50';
        banner.innerHTML = `
            <div class="container mx-auto flex items-center justify-between">
                <div class="flex items-center">
                    <i class="fas fa-download text-2xl ml-3"></i>
                    <div>
                        <p class="font-semibold">ثبت تطبيق مطعم روما الإيطالي</p>
                        <p class="text-sm opacity-90">احصل على تجربة أفضل مع إشعارات فورية ووصول سريع</p>
                    </div>
                </div>
                <div class="flex items-center space-x-reverse space-x-3">
                    <button onclick="pwaManager.installApp()" class="bg-white text-blue-600 px-4 py-2 rounded-lg font-semibold hover:bg-blue-50 transition">
                        تثبيت التطبيق
                    </button>
                    <button onclick="pwaManager.dismissInstallBanner()" class="text-white hover:text-blue-200 transition">
                        <i class="fas fa-times text-xl"></i>
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(banner);
    }

    showInstallBanner() {
        const banner = document.getElementById('installBanner');
        if (banner && !this.isAppInstalled) {
            // Show after 3 seconds
            setTimeout(() => {
                banner.classList.remove('-translate-y-full');
                this.trackInstallBannerShown();
            }, 3000);
        }
    }

    hideInstallBanner() {
        const banner = document.getElementById('installBanner');
        if (banner) {
            banner.classList.add('-translate-y-full');
        }
    }

    dismissInstallBanner() {
        this.hideInstallBanner();
        localStorage.setItem('installBannerDismissed', 'true');
        this.trackInstallBannerDismissed();
    }

    async installApp() {
        if (!this.deferredPrompt) return;

        try {
            this.deferredPrompt.prompt();
            const { outcome } = await this.deferredPrompt.userChoice;
            
            if (outcome === 'accepted') {
                console.log('User accepted the install prompt');
                this.trackInstallAccepted();
            } else {
                console.log('User dismissed the install prompt');
                this.trackInstallDismissed();
            }
            
            this.deferredPrompt = null;
            this.hideInstallBanner();
        } catch (error) {
            console.error('Error during app installation:', error);
        }
    }

    showInstallSuccess() {
        const toast = document.createElement('div');
        toast.className = 'fixed top-4 left-4 bg-green-500 text-white px-6 py-4 rounded-lg shadow-lg z-50 flex items-center';
        toast.innerHTML = `
            <i class="fas fa-check-circle text-2xl ml-3"></i>
            <div>
                <p class="font-semibold">تم تثبيت التطبيق بنجاح!</p>
                <p class="text-sm">يمكنك الآن الوصول إليه من الشاشة الرئيسية</p>
            </div>
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            if (document.body.contains(toast)) {
                document.body.removeChild(toast);
            }
        }, 5000);
    }

    showUpdateAvailable() {
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4';
        modal.innerHTML = `
            <div class="bg-white rounded-lg max-w-md w-full p-6 text-center">
                <div class="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i class="fas fa-sync text-blue-600 text-2xl"></i>
                </div>
                <h3 class="text-xl font-bold mb-2">تحديث متوفر</h3>
                <p class="text-gray-600 mb-6">يتوفر إصدار جديد من التطبيق. هل تريد التحديث الآن؟</p>
                <div class="flex space-x-reverse space-x-3">
                    <button onclick="this.closest('.fixed').remove(); pwaManager.skipWaiting()" class="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition flex-1">
                        تحديث الآن
                    </button>
                    <button onclick="this.closest('.fixed').remove()" class="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300 transition flex-1">
                        لاحقاً
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    skipWaiting() {
        if (this.swRegistration && this.swRegistration.waiting) {
            this.swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
        }
    }

    initializeOfflineIndicator() {
        const indicator = document.createElement('div');
        indicator.id = 'offlineIndicator';
        indicator.className = 'fixed bottom-4 left-4 bg-orange-500 text-white px-4 py-2 rounded-lg shadow-lg hidden z-40 flex items-center';
        indicator.innerHTML = `
            <i class="fas fa-wifi-slash ml-2"></i>
            <span>أنت غير متصل بالإنترنت</span>
        `;
        
        document.body.appendChild(indicator);
    }

    updateNetworkStatus(isOnline) {
        const indicator = document.getElementById('offlineIndicator');
        
        if (isOnline) {
            indicator?.classList.add('hidden');
            document.body.classList.remove('offline-mode');
        } else {
            indicator?.classList.remove('hidden');
            document.body.classList.add('offline-mode');
        }

        // Update online status in UI elements
        document.querySelectorAll('[data-online-status]').forEach(element => {
            element.textContent = isOnline ? 'متصل' : 'غير متصل';
            element.className = isOnline ? 'text-green-600' : 'text-red-600';
        });
    }

    showNetworkStatus(status) {
        const toast = document.createElement('div');
        toast.className = `fixed top-4 left-4 z-50 p-4 rounded-lg shadow-lg text-white flex items-center ${
            status === 'online' ? 'bg-green-500' : 'bg-orange-500'
        }`;
        toast.innerHTML = `
            <i class="fas ${status === 'online' ? 'fa-wifi' : 'fa-wifi-slash'} text-xl ml-3"></i>
            <span>${status === 'online' ? 'تم الاتصال بالإنترنت' : 'انقطع الاتصال بالإنترنت'}</span>
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            if (document.body.contains(toast)) {
                document.body.removeChild(toast);
            }
        }, 3000);
    }

    async syncOfflineData() {
        if (!this.isOnline) return;

        try {
            // Trigger background sync
            if (this.swRegistration && this.swRegistration.sync) {
                await this.swRegistration.sync.register('sync-orders');
                await this.swRegistration.sync.register('sync-reservations');
                await this.swRegistration.sync.register('sync-reviews');
            }

            // Show sync notification
            this.showSyncNotification();
        } catch (error) {
            console.error('Background sync failed:', error);
        }
    }

    showSyncNotification() {
        const toast = document.createElement('div');
        toast.className = 'fixed top-4 left-4 bg-blue-500 text-white px-4 py-3 rounded-lg shadow-lg z-50 flex items-center';
        toast.innerHTML = `
            <i class="fas fa-sync-alt animate-spin ml-3"></i>
            <span>جاري مزامنة البيانات...</span>
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            if (document.body.contains(toast)) {
                document.body.removeChild(toast);
            }
        }, 3000);
    }

    setupAppLifecycle() {
        // Handle app visibility changes
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
                this.onAppForeground();
            } else {
                this.onAppBackground();
            }
        });

        // Handle page load
        window.addEventListener('load', () => {
            this.onAppLoad();
        });

        // Handle page unload
        window.addEventListener('beforeunload', () => {
            this.onAppUnload();
        });
    }

    onAppForeground() {
        console.log('App came to foreground');
        this.checkForUpdates();
        this.trackEngagement('foreground');
    }

    onAppBackground() {
        console.log('App went to background');
        this.trackEngagement('background');
    }

    onAppLoad() {
        console.log('App loaded');
        this.trackEngagement('load');
        this.checkInstallBanner();
    }

    onAppUnload() {
        console.log('App unloaded');
        this.trackEngagement('unload');
    }

    checkInstallBanner() {
        const dismissed = localStorage.getItem('installBannerDismissed');
        if (!dismissed && this.isInstallable && !this.isAppInstalled) {
            this.showInstallBanner();
        }
    }

    checkIfAppInstalled() {
        // Check if app is running in standalone mode
        return window.matchMedia('(display-mode: standalone)').matches ||
               window.navigator.standalone === true;
    }

    setupPerformanceMonitoring() {
        // Monitor Core Web Vitals
        this.monitorWebVitals();
        
        // Monitor resource loading
        this.monitorResourceLoading();
        
        // Monitor user interactions
        this.monitorUserInteractions();
    }

    monitorWebVitals() {
        // Largest Contentful Paint (LCP)
        new PerformanceObserver((entryList) => {
            const entries = entryList.getEntries();
            const lastEntry = entries[entries.length - 1];
            console.log('LCP:', lastEntry.renderTime || lastEntry.loadTime);
            this.trackPerformance('lcp', lastEntry.renderTime || lastEntry.loadTime);
        }).observe({ entryTypes: ['largest-contentful-paint'] });

        // First Input Delay (FID)
        new PerformanceObserver((entryList) => {
            const entries = entryList.getEntries();
            entries.forEach((entry) => {
                console.log('FID:', entry.processingStart - entry.startTime);
                this.trackPerformance('fid', entry.processingStart - entry.startTime);
            });
        }).observe({ entryTypes: ['first-input'] });

        // Cumulative Layout Shift (CLS)
        let clsValue = 0;
        new PerformanceObserver((entryList) => {
            for (const entry of entryList.getEntries()) {
                if (!entry.hadRecentInput) {
                    clsValue += entry.value;
                }
            }
            console.log('CLS:', clsValue);
            this.trackPerformance('cls', clsValue);
        }).observe({ entryTypes: ['layout-shift'] });
    }

    monitorResourceLoading() {
        const observer = new PerformanceObserver((list) => {
            list.getEntries().forEach((entry) => {
                if (entry.duration > 1000) { // Slow resources
                    console.warn('Slow resource:', entry.name, entry.duration);
                    this.trackPerformance('slow_resource', {
                        name: entry.name,
                        duration: entry.duration,
                        size: entry.transferSize
                    });
                }
            });
        });
        
        observer.observe({ entryTypes: ['resource'] });
    }

    monitorUserInteractions() {
        // Track click events
        document.addEventListener('click', (e) => {
            this.trackInteraction('click', {
                element: e.target.tagName,
                id: e.target.id,
                class: e.target.className
            });
        });

        // Track form submissions
        document.addEventListener('submit', (e) => {
            this.trackInteraction('form_submit', {
                formId: e.target.id,
                formClass: e.target.className
            });
        });

        // Track scroll depth
        let maxScroll = 0;
        window.addEventListener('scroll', () => {
            const scrollPercent = Math.round(
                (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100
            );
            
            if (scrollPercent > maxScroll) {
                maxScroll = scrollPercent;
                this.trackInteraction('scroll', { depth: maxScroll });
            }
        });
    }

    // Analytics and tracking methods
    trackInstallation() {
        this.sendAnalytics('pwa_installed', {
            source: 'web',
            timestamp: Date.now(),
            userAgent: navigator.userAgent
        });
    }

    trackInstallBannerShown() {
        this.sendAnalytics('install_banner_shown', {
            timestamp: Date.now()
        });
    }

    trackInstallBannerDismissed() {
        this.sendAnalytics('install_banner_dismissed', {
            timestamp: Date.now()
        });
    }

    trackInstallAccepted() {
        this.sendAnalytics('install_accepted', {
            timestamp: Date.now()
        });
    }

    trackInstallDismissed() {
        this.sendAnalytics('install_dismissed', {
            timestamp: Date.now()
        });
    }

    trackEngagement(action) {
        this.sendAnalytics('app_engagement', {
            action: action,
            timestamp: Date.now(),
            sessionId: this.getSessionId()
        });
    }

    trackPerformance(metric, value) {
        this.sendAnalytics('performance', {
            metric: metric,
            value: value,
            timestamp: Date.now(),
            url: window.location.href
        });
    }

    trackInteraction(type, data) {
        this.sendAnalytics('user_interaction', {
            type: type,
            data: data,
            timestamp: Date.now(),
            url: window.location.href
        });
    }

    async sendPushSubscription(subscription) {
        try {
            await fetch('/api/push/subscribe', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(subscription)
            });
        } catch (error) {
            console.error('Failed to send push subscription:', error);
        }
    }

    async sendAnalytics(event, data) {
        try {
            await fetch('/api/analytics', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    event: event,
                    data: data,
                    timestamp: Date.now()
                })
            });
        } catch (error) {
            console.error('Failed to send analytics:', error);
            // Store analytics locally for later sync
            this.storeOfflineAnalytics(event, data);
        }
    }

    storeOfflineAnalytics(event, data) {
        const analytics = JSON.parse(localStorage.getItem('offlineAnalytics') || '[]');
        analytics.push({ event, data, timestamp: Date.now() });
        localStorage.setItem('offlineAnalytics', JSON.stringify(analytics));
    }

    getSessionId() {
        let sessionId = sessionStorage.getItem('sessionId');
        if (!sessionId) {
            sessionId = 'session_' + Math.random().toString(36).substr(2, 9);
            sessionStorage.setItem('sessionId', sessionId);
        }
        return sessionId;
    }

    urlBase64ToUint8Array(base64String) {
        const padding = '='.repeat((4 - base64String.length % 4) % 4);
        const base64 = (base64String + padding)
            .replace(/-/g, '+')
            .replace(/_/g, '/');

        const rawData = window.atob(base64);
        const outputArray = new Uint8Array(rawData.length);

        for (let i = 0; i < rawData.length; ++i) {
            outputArray[i] = rawData.charCodeAt(i);
        }
        return outputArray;
    }

    async checkForUpdates() {
        if (this.swRegistration) {
            await this.swRegistration.update();
        }
    }

    // Public API methods
    async showInstallPrompt() {
        if (this.isInstallable && this.deferredPrompt) {
            await this.installApp();
        }
    }

    isPWAInstalled() {
        return this.isAppInstalled;
    }

    isAppOnline() {
        return this.isOnline;
    }

    async clearCache() {
        if ('caches' in window) {
            const cacheNames = await caches.keys();
            await Promise.all(
                cacheNames.map(cacheName => caches.delete(cacheName))
            );
            console.log('All caches cleared');
        }
    }

    async getCacheSize() {
        if ('storage' in navigator && 'estimate' in navigator.storage) {
            const estimate = await navigator.storage.estimate();
            return {
                quota: estimate.quota,
                usage: estimate.usage,
                usageDetails: estimate.usageDetails
            };
        }
        return null;
    }
}

// Initialize PWA Manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.pwaManager = new PWAManager();
});

// Make pwaManager globally accessible
window.pwaManager = pwaManager;
