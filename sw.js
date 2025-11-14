// Advanced Service Worker for PWA
const CACHE_NAME = 'roma-restaurant-v1.2.0';
const STATIC_CACHE = 'roma-static-v1.2.0';
const DYNAMIC_CACHE = 'roma-dynamic-v1.2.0';
const IMAGE_CACHE = 'roma-images-v1.2.0';

// Files to cache immediately
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/menu.html',
  '/about.html',
  '/contact.html',
  '/gallery.html',
  '/offers.html',
  '/opinions.html',
  '/reservation.html',
  '/orders.html',
  '/admin.html',
  '/css/style.css',
  '/css/mobile.css',
  '/css/rtl.css',
  '/js/main.js',
  '/js/menu.js',
  '/js/reservation-system.js',
  '/js/payment-system.js',
  '/js/delivery-tracking.js',
  '/js/live-chat.js',
  '/js/multi-language.js',
  '/js/language.js',
  '/js/offers.js',
  '/js/social-sharing.js',
  '/js/admin.js',
  '/js/auth.js',
  '/js/cart.js',
  '/translations.js',
  '/manifest.json',
  'https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
  'https://unpkg.com/flatpickr/dist/flatpickr.min.css',
  'https://unpkg.com/flatpickr',
  'https://unpkg.com/flatpickr/dist/l10n/ar.js',
  'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css',
  'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js'
];

// API endpoints to cache strategies
const API_CACHE_STRATEGIES = {
  '/api/menu': 'cacheFirst',
  '/api/offers': 'cacheFirst',
  '/api/orders': 'networkFirst',
  '/api/reservations': 'networkFirst',
  '/api/reviews': 'cacheFirst'
};

// Install event - cache static assets
self.addEventListener('install', (event) => {
  console.log('Service Worker: Installing...');
  
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => {
        console.log('Service Worker: Caching static assets');
        return cache.addAll(STATIC_ASSETS);
      })
      .then(() => {
        console.log('Service Worker: Static assets cached');
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('Service Worker: Failed to cache static assets', error);
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activating...');
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== STATIC_CACHE && 
                cacheName !== DYNAMIC_CACHE && 
                cacheName !== IMAGE_CACHE &&
                cacheName !== CACHE_NAME) {
              console.log('Service Worker: Deleting old cache', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log('Service Worker: Activated');
        return self.clients.claim();
      })
  );
});

// Fetch event - implement caching strategies
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }

  // Handle different types of requests
  if (url.origin === self.location.origin) {
    // Handle static assets
    if (STATIC_ASSETS.includes(url.pathname)) {
      event.respondWith(cacheFirst(request));
    }
    // Handle API requests
    else if (url.pathname.startsWith('/api/')) {
      event.respondWith(handleApiRequest(request));
    }
    // Handle other pages
    else if (url.pathname.endsWith('.html') || url.pathname === '/') {
      event.respondWith(cacheFirst(request));
    }
    // Handle images
    else if (isImageRequest(request)) {
      event.respondWith(handleImageRequest(request));
    }
    // Handle other static files
    else {
      event.respondWith(staleWhileRevalidate(request));
    }
  } else {
    // Handle external CDN resources
    if (isCDNResource(url)) {
      event.respondWith(cacheFirst(request));
    }
    // Handle external API calls
    else if (url.pathname.startsWith('/api/')) {
      event.respondWith(networkFirst(request));
    }
  }
});

// Cache strategies
async function cacheFirst(request) {
  try {
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      const cache = await caches.open(getCacheName(request));
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch (error) {
    console.error('Cache First strategy failed:', error);
    return new Response('Offline - No cached version available', {
      status: 503,
      statusText: 'Service Unavailable'
    });
  }
}

async function networkFirst(request) {
  try {
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      const cache = await caches.open(getCacheName(request));
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch (error) {
    console.log('Network failed, trying cache:', error);
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Return offline page for HTML requests
    if (request.headers.get('accept').includes('text/html')) {
      return caches.match('/offline.html');
    }
    
    return new Response('Offline - Network unavailable', {
      status: 503,
      statusText: 'Service Unavailable'
    });
  }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(getCacheName(request));
  const cachedResponse = await cache.match(request);

  const fetchPromise = fetch(request).then((networkResponse) => {
    if (networkResponse.ok) {
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  });

  return cachedResponse || fetchPromise;
}

async function handleApiRequest(request) {
  const url = new URL(request.url);
  const strategy = API_CACHE_STRATEGIES[url.pathname] || 'networkFirst';
  
  switch (strategy) {
    case 'cacheFirst':
      return cacheFirst(request);
    case 'networkFirst':
      return networkFirst(request);
    case 'staleWhileRevalidate':
      return staleWhileRevalidate(request);
    default:
      return networkFirst(request);
  }
}

async function handleImageRequest(request) {
  try {
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      // Update cache in background
      fetch(request).then((networkResponse) => {
        if (networkResponse.ok) {
          caches.open(IMAGE_CACHE).then((cache) => {
            cache.put(request, networkResponse.clone());
          });
        }
      });
      return cachedResponse;
    }
    
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      const cache = await caches.open(IMAGE_CACHE);
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch (error) {
    console.error('Image request failed:', error);
    return new Response('Image not available offline', {
      status: 503,
      statusText: 'Service Unavailable'
    });
  }
}

// Helper functions
function getCacheName(request) {
  const url = new URL(request.url);
  
  if (isImageRequest(request)) {
    return IMAGE_CACHE;
  } else if (STATIC_ASSETS.includes(url.pathname)) {
    return STATIC_CACHE;
  } else {
    return DYNAMIC_CACHE;
  }
}

function isImageRequest(request) {
  return request.url.match(/\.(jpg|jpeg|png|gif|webp|svg|ico)$/i);
}

function isCDNResource(url) {
  const cdnDomains = [
    'cdn.jsdelivr.net',
    'cdnjs.cloudflare.com',
    'unpkg.com',
    'fonts.googleapis.com',
    'fonts.gstatic.com'
  ];
  
  return cdnDomains.includes(url.hostname);
}

// Background sync for offline actions
self.addEventListener('sync', (event) => {
  console.log('Service Worker: Background sync triggered', event.tag);
  
  if (event.tag === 'sync-orders') {
    event.waitUntil(syncOfflineOrders());
  } else if (event.tag === 'sync-reservations') {
    event.waitUntil(syncOfflineReservations());
  } else if (event.tag === 'sync-reviews') {
    event.waitUntil(syncOfflineReviews());
  }
});

// Sync offline orders
async function syncOfflineOrders() {
  try {
    const offlineOrders = await getOfflineData('offline-orders');
    
    for (const order of offlineOrders) {
      try {
        const response = await fetch('/api/orders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(order.data)
        });
        
        if (response.ok) {
          await removeOfflineData('offline-orders', order.id);
          console.log('Order synced successfully:', order.id);
        }
      } catch (error) {
        console.error('Failed to sync order:', order.id, error);
      }
    }
  } catch (error) {
    console.error('Failed to sync offline orders:', error);
  }
}

// Sync offline reservations
async function syncOfflineReservations() {
  try {
    const offlineReservations = await getOfflineData('offline-reservations');
    
    for (const reservation of offlineReservations) {
      try {
        const response = await fetch('/api/reservations', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(reservation.data)
        });
        
        if (response.ok) {
          await removeOfflineData('offline-reservations', reservation.id);
          console.log('Reservation synced successfully:', reservation.id);
        }
      } catch (error) {
        console.error('Failed to sync reservation:', reservation.id, error);
      }
    }
  } catch (error) {
    console.error('Failed to sync offline reservations:', error);
  }
}

// Sync offline reviews
async function syncOfflineReviews() {
  try {
    const offlineReviews = await getOfflineData('offline-reviews');
    
    for (const review of offlineReviews) {
      try {
        const response = await fetch('/api/reviews', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(review.data)
        });
        
        if (response.ok) {
          await removeOfflineData('offline-reviews', review.id);
          console.log('Review synced successfully:', review.id);
        }
      } catch (error) {
        console.error('Failed to sync review:', review.id, error);
      }
    }
  } catch (error) {
    console.error('Failed to sync offline reviews:', error);
  }
}

// IndexedDB helpers for offline data
async function getOfflineData(storeName) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('RomaRestaurantDB', 1);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const transaction = db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const getAllRequest = store.getAll();
      
      getAllRequest.onerror = () => reject(getAllRequest.error);
      getAllRequest.onsuccess = () => resolve(getAllRequest.result);
    };
    
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(storeName)) {
        db.createObjectStore(storeName, { keyPath: 'id' });
      }
    };
  });
}

async function removeOfflineData(storeName, id) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('RomaRestaurantDB', 1);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const transaction = db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const deleteRequest = store.delete(id);
      
      deleteRequest.onerror = () => reject(deleteRequest.error);
      deleteRequest.onsuccess = () => resolve();
    };
  });
}

// Push notifications
self.addEventListener('push', (event) => {
  console.log('Service Worker: Push received');
  
  const options = {
    body: event.data ? event.data.text() : 'New notification from Roma Restaurant',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/badge-72x72.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      {
        action: 'explore',
        title: 'Explore',
        icon: '/icons/checkmark.png'
      },
      {
        action: 'close',
        title: 'Close',
        icon: '/icons/xmark.png'
      }
    ],
    requireInteraction: true,
    silent: false
  };

  if (event.data) {
    try {
      const data = event.data.json();
      options.title = data.title || 'Roma Restaurant';
      options.body = data.body || options.body;
      options.data = { ...options.data, ...data.data };
      
      if (data.image) {
        options.image = data.image;
      }
    } catch (error) {
      console.error('Failed to parse push data:', error);
    }
  }

  event.waitUntil(
    self.registration.showNotification('مطعم روما الإيطالي', options)
  );
});

// Notification click handler
self.addEventListener('notificationclick', (event) => {
  console.log('Service Worker: Notification click received');
  
  event.notification.close();

  if (event.action === 'explore') {
    event.waitUntil(
      clients.openWindow('/')
    );
  } else if (event.action === 'close') {
    // Just close the notification
  } else {
    // Default action - open the app
    event.waitUntil(
      clients.matchAll().then((clientList) => {
        for (const client of clientList) {
          if (client.url === '/' && 'focus' in client) {
            return client.focus();
          }
        }
        if (clients.openWindow) {
          return clients.openWindow('/');
        }
      })
    );
  }
});

// Periodic background sync
self.addEventListener('periodicsync', (event) => {
  console.log('Service Worker: Periodic sync triggered', event.tag);
  
  if (event.tag === 'update-menu') {
    event.waitUntil(updateMenuCache());
  } else if (event.tag === 'update-offers') {
    event.waitUntil(updateOffersCache());
  }
});

// Update menu cache periodically
async function updateMenuCache() {
  try {
    const response = await fetch('/api/menu');
    if (response.ok) {
      const cache = await caches.open(DYNAMIC_CACHE);
      await cache.put('/api/menu', response);
      console.log('Menu cache updated');
    }
  } catch (error) {
    console.error('Failed to update menu cache:', error);
  }
}

// Update offers cache periodically
async function updateOffersCache() {
  try {
    const response = await fetch('/api/offers');
    if (response.ok) {
      const cache = await caches.open(DYNAMIC_CACHE);
      await cache.put('/api/offers', response);
      console.log('Offers cache updated');
    }
  } catch (error) {
    console.error('Failed to update offers cache:', error);
  }
}

// Message handling from main thread
self.addEventListener('message', (event) => {
  console.log('Service Worker: Message received', event.data);
  
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (event.data && event.data.type === 'CACHE_UPDATED') {
    // Notify all clients about cache update
    self.clients.matchAll().then((clients) => {
      clients.forEach((client) => {
        client.postMessage({
          type: 'CACHE_UPDATED',
          url: event.data.url
        });
      });
    });
  }
});

// Cleanup old caches periodically
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'CLEANUP_CACHE') {
    cleanupOldCaches();
  }
});

async function cleanupOldCaches() {
  try {
    const cacheNames = await caches.keys();
    const oldCaches = cacheNames.filter((name) => {
      return name !== STATIC_CACHE && 
             name !== DYNAMIC_CACHE && 
             name !== IMAGE_CACHE &&
             name !== CACHE_NAME;
    });
    
    await Promise.all(
      oldCaches.map((cacheName) => caches.delete(cacheName))
    );
    
    console.log('Old caches cleaned up');
  } catch (error) {
    console.error('Failed to cleanup old caches:', error);
  }
}

// Network status monitoring
self.addEventListener('online', () => {
  console.log('Service Worker: App is online');
  // Trigger background sync when coming back online
  self.registration.sync.register('sync-orders');
  self.registration.sync.register('sync-reservations');
  self.registration.sync.register('sync-reviews');
});

self.addEventListener('offline', () => {
  console.log('Service Worker: App is offline');
});

console.log('Service Worker: Loaded successfully');
