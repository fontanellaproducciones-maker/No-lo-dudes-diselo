// ============================================
// NAVEGACIÓN Y TRANSICIONES
// ============================================

// Smooth scroll para links internos
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// Animación de entrada de página
document.addEventListener('DOMContentLoaded', () => {
  document.body.classList.add('page-loaded');
});

// Prevenir zoom accidental en iOS
document.addEventListener('touchmove', (e) => {
  if (e.scale !== 1) {
    e.preventDefault();
  }
}, { passive: false });

// Haptic feedback para botones (si está disponible)
document.querySelectorAll('button, .card, .option-card').forEach(el => {
  el.addEventListener('click', () => {
    if ('vibrate' in navigator) {
      navigator.vibrate(10); // 10ms de vibración
    }
  });
});
