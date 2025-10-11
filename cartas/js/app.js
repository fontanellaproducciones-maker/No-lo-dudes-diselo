// ============================================
// CARTAS PENDIENTES - APP.JS
// ============================================

// Registrar Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        console.log('✅ Service Worker registrado:', registration.scope);
        
        // Actualizar cuando hay nueva versión
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // Hay nueva versión disponible
              if (confirm('🆕 Nueva versión disponible. ¿Actualizar ahora?')) {
                newWorker.postMessage({ type: 'SKIP_WAITING' });
                window.location.reload();
              }
            }
          });
        });
      })
      .catch((error) => {
        console.log('❌ Error al registrar Service Worker:', error);
      });
  });
}

// Detectar si es PWA instalada
window.addEventListener('DOMContentLoaded', () => {
  let displayMode = 'browser';
  
  if (window.matchMedia('(display-mode: standalone)').matches) {
    displayMode = 'standalone';
    console.log('📱 App ejecutándose como PWA instalada');
    document.body.classList.add('pwa-installed');
  }
  
  if (window.navigator.standalone === true) {
    displayMode = 'standalone';
    console.log('📱 App ejecutándose como PWA en iOS');
    document.body.classList.add('pwa-installed');
  }
});

// Prompt de instalación
let deferredPrompt;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  
  // Mostrar botón de instalación personalizado
  const installPrompt = document.getElementById('install-prompt');
  if (installPrompt) {
    installPrompt.classList.remove('hidden');
  }
  
  console.log('💾 App instalable detectada');
});

// Botón instalar
const btnInstall = document.getElementById('btn-install');
if (btnInstall) {
  btnInstall.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    console.log(`Usuario ${outcome === 'accepted' ? 'aceptó' : 'rechazó'} instalar`);
    
    deferredPrompt = null;
    document.getElementById('install-prompt').classList.add('hidden');
  });
}

// Botón dismiss
const btnDismiss = document.getElementById('btn-dismiss');
if (btnDismiss) {
  btnDismiss.addEventListener('click', () => {
    document.getElementById('install-prompt').classList.add('hidden');
  });
}

// Evento cuando se instala
window.addEventListener('appinstalled', () => {
  console.log('✅ PWA instalada exitosamente');
  deferredPrompt = null;
});

// Utilidades globales
function formatDate(dateString) {
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('es-ES', options);
}

// Detectar conexión
window.addEventListener('online', () => {
  console.log('🌐 Conexión restaurada');
  document.body.classList.remove('offline');
});

window.addEventListener('offline', () => {
  console.log('📴 Sin conexión');
  document.body.classList.add('offline');
});

// Log de versión
console.log('%c🚀 Cartas Pendientes v1.0.0', 'color: #6B5B95; font-size: 16px; font-weight: bold;');
console.log('%cBy Fontanella Productions', 'color: #888; font-size: 12px;');
