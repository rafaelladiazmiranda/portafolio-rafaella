// ==============================
// Año actual en el footer
// ==============================
function showCurrentYear() {
  const yearSpan = document.getElementById('year');
  yearSpan.textContent = new Date().getFullYear();
}

// ==============================
// Modo oscuro / claro
// ==============================
const themeToggleButton = document.getElementById('themeToggle');

const themeColor = document.querySelector('meta[name="theme-color"]');
const root = document.documentElement;

function toggleTheme() {
  const theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  root.dataset.theme = theme;
  themeColor.content = getComputedStyle(root).getPropertyValue('--bg').trim();
  themeToggleButton.setAttribute('aria-pressed', String(theme === 'light'));

  try {
    localStorage.setItem('theme', theme);
  } catch {
    // Keep the selected theme active for this visit.
  }
}

themeToggleButton.setAttribute('aria-pressed', String(root.dataset.theme === 'light'));
themeToggleButton.addEventListener('click', toggleTheme);
themeToggleButton.hidden = false;

// ==============================
// Menú móvil (hamburguesa)
// ==============================
const navToggleButton = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

function closeNav() {
  navLinks.classList.remove('open');
  navToggleButton.setAttribute('aria-expanded', 'false');
  navToggleButton.setAttribute('aria-label', 'Abrir menú');
}

function toggleNav() {
  const isOpen = navLinks.classList.toggle('open');
  navToggleButton.setAttribute('aria-expanded', String(isOpen));
  navToggleButton.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
}

navToggleButton.addEventListener('click', toggleNav);
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', closeNav);
});
root.classList.add('nav-ready');

// ==============================
// Formulario de contacto (envío AJAX a Formspree)
// ==============================
const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');

if (contactForm) {
  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const submitButton = contactForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    formStatus.textContent = 'Enviando…';

    try {
      const response = await fetch(contactForm.action, {
        method: 'POST',
        body: new FormData(contactForm),
        headers: { 'Accept': 'application/json' }
      });

      if (response.ok) {
        formStatus.textContent = '¡Mensaje enviado! Te responderé a través del correo que ingresaste.';
        contactForm.reset();
      } else {
        formStatus.textContent = 'No se pudo enviar el mensaje. Intenta de nuevo o escríbeme directo al correo.';
      }
    } catch (error) {
      formStatus.textContent = 'No se pudo enviar el mensaje. Revisa tu conexión e intenta de nuevo.';
    } finally {
      submitButton.disabled = false;
    }
  });
}

// ==============================
// Animación de aparición al hacer scroll
// ==============================
const revealTargets = document.querySelectorAll('.fade-in-up');

if ('IntersectionObserver' in window && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  revealTargets.forEach(el => revealObserver.observe(el));
}

// ==============================
// Inicialización
// ==============================
showCurrentYear();
