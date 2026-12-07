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
const navbar = navLinks.closest('.navbar');
const mobileNav = window.matchMedia('(max-width: 900px)');
const navigation = Array.from(navLinks.querySelectorAll('a'), link => ({
  link,
  section: document.getElementById(link.hash.slice(1))
}));

function setNavOpen(open) {
  navLinks.classList.toggle('open', open);
  navLinks.inert = mobileNav.matches && !open;
  navToggleButton.setAttribute('aria-expanded', String(open));
  navToggleButton.setAttribute('aria-label', open ? 'Cerrar men?' : 'Abrir men?');
}

navToggleButton.addEventListener('click', () => {
  setNavOpen(navToggleButton.getAttribute('aria-expanded') !== 'true');
});

navbar.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navToggleButton.getAttribute('aria-expanded') === 'true') {
    event.preventDefault();
    navToggleButton.focus();
    setNavOpen(false);
  }
});

navbar.addEventListener('focusout', event => {
  if (event.relatedTarget && !navbar.contains(event.relatedTarget)) {
    setNavOpen(false);
  }
});

mobileNav.addEventListener('change', () => {
  if (mobileNav.matches && navLinks.contains(document.activeElement)) {
    navToggleButton.focus();
  }
  setNavOpen(false);
  if (!mobileNav.matches && document.activeElement === navToggleButton) {
    navigation[0].link.focus();
  }
});

navigation.forEach(({link, section}) => {
  link.addEventListener('click', event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
    setNavOpen(false);
  });
});

setNavOpen(false);
root.classList.add('nav-ready');

// Follow the section directly below the sticky navigation.
let currentLink;
function updateActiveSection() {
  const navBottom = navbar.getBoundingClientRect().bottom + 16;
  const pageBottom = window.scrollY > 0 && root.scrollHeight - window.innerHeight - window.scrollY < 2;
  let active = navigation[0];
  for (const item of navigation) {
    if (pageBottom || item.section.getBoundingClientRect().top <= navBottom) {
      active = item;
    } else {
      break;
    }
  }

  if (active.link !== currentLink) {
    currentLink?.removeAttribute('aria-current');
    active.link.setAttribute('aria-current', 'location');
    currentLink = active.link;
  }
}

let activeSectionFrame;
function scheduleActiveSection() {
  if (!activeSectionFrame) {
    activeSectionFrame = requestAnimationFrame(() => {
      activeSectionFrame = null;
      updateActiveSection();
    });
  }
}

window.addEventListener('scroll', scheduleActiveSection, { passive: true });
window.addEventListener('resize', scheduleActiveSection);
window.addEventListener('pageshow', scheduleActiveSection);
window.addEventListener('hashchange', scheduleActiveSection);
updateActiveSection();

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
