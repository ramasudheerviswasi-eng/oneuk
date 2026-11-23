// OneUK Progressive Web App Service Worker
// Version: 1.0.9

const CACHE_NAME = 'oneuk-pwa-v9';
const STATIC_ASSETS = [
  '/',
  '/manifest.webmanifest',
  '/brand/infinity-leaf-mark.png?v=9',
  '/brand/infinity-leaf-mark.png',
  '/brand/infinity-leaf-full.png',
  '/brand/pwa/icon-192.png',
  '/brand/pwa/icon-512.png',
  '/brand/pwa/icon-maskable-512.png',
  '/brand/pwa/apple-touch-icon-v7.png',
  '/brand/pwa/ring-badge.png',
  '/apple-touch-icon.png',
  '/apple-touch-icon-precomposed.png',
  '/icon.png',
  '/favicon-32x32.png',
  '/favicon.ico',
];

// 1. Install & Cache Shell
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS).catch((err) => {
        console.warn('[OneUK PWA] Pre-cache non-blocking warning:', err);
      });
    })
  );
});

// 2. Activate & Clean Outdated Caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    Promise.all([
      self.clients.claim(),
      caches.keys().then((keys) => {
        return Promise.all(
          keys.map((key) => {
            if (key !== CACHE_NAME) {
              return caches.delete(key);
            }
          })
        );
      }),
    ])
  );
});

// 3. Network-First Fetch Strategy with Cache Fallback for Static Assets
self.addEventListener('fetch', (event) => {
  // Only handle GET requests
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // Ignore chrome-extension, internal schemes, and supabase API/auth requests from service-worker caching
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
  if (url.pathname.startsWith('/api/') || url.hostname.includes('supabase.co')) return;

  // Stale-While-Revalidate for images, fonts, and static brand assets
  if (
    url.pathname.startsWith('/brand/') ||
    url.pathname.endsWith('.png') ||
    url.pathname.endsWith('.ico') ||
    url.pathname.endsWith('.svg') ||
    url.pathname.endsWith('.webp')
  ) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) => {
        return cache.match(event.request).then((cachedResponse) => {
          const fetchPromise = fetch(event.request)
            .then((networkResponse) => {
              if (networkResponse && networkResponse.status === 200) {
                cache.put(event.request, networkResponse.clone());
              }
              return networkResponse;
            })
            .catch(() => cachedResponse);

          return cachedResponse || fetchPromise;
        });
      })
    );
    return;
  }

  // Network-first for pages and HTML navigation
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => {
        return caches.match(event.request).then((cached) => {
          return cached || caches.match('/');
        });
      })
    );
  }
});

// 4. Push Notification Support (matching HelpHive production pattern)
self.addEventListener('push', (event) => {
  if (!event.data) return;

  try {
    const data = event.data.json();
    const title = data.title || 'OneUK Update';
    const options = {
      body: data.body || 'You have an update regarding your order.',
      icon: '/brand/pwa/icon-192.png',
      badge: '/brand/pwa/ring-badge.png',
      data: data,
      vibrate: [100, 50, 100],
    };

    event.waitUntil(self.registration.showNotification(title, options));
  } catch (err) {
    let bodyText = 'You have a new update.';
    try {
      bodyText = event.data.text() || bodyText;
    } catch (e) {
      // Fallback text
    }

    event.waitUntil(
      self.registration.showNotification('OneUK', {
        body: bodyText,
        icon: '/brand/pwa/icon-192.png',
        badge: '/brand/pwa/ring-badge.png',
      })
    );
  }
});

// 5. Notification Click Handler
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  let targetUrl = event.notification.data?.action_url || '/order';
  const orderId = event.notification.data?.order_id || event.notification.data?.orderId;

  if (orderId) {
    targetUrl = `/order/${orderId}`;
  }

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(self.registration.scope) && 'focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
