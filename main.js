// ==============================
// Año actual en el footer
// ==============================
function showCurrentYear() {
  const year = document.getElementById('year');
  const currentYear = String(new Date().getFullYear());
  year.textContent = currentYear;
  year.dateTime = currentYear;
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
  navToggleButton.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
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

const projectDialog = document.querySelector('.project-dialog');

if (projectDialog && typeof projectDialog.showModal === 'function') {
  const dialogTitle = projectDialog.querySelector('h2');
  const dialogBody = projectDialog.querySelector('.project-dialog-body');
  const closeButton = projectDialog.querySelector('.project-dialog-close');
  let activeProject = null;
  let backdropPressed = false;

  document.querySelectorAll('.project-card').forEach(card => {
    const title = card.querySelector('h3').textContent.trim();
    const details = card.querySelector('.project-details');
    const content = details.querySelector('dl');
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'project-action';
    trigger.textContent = details.querySelector('summary').textContent.trim();
    trigger.setAttribute('aria-label', `${trigger.textContent}: ${title}`);
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.addEventListener('click', () => {
      if (activeProject) return;
      activeProject = { details, content, trigger };
      dialogTitle.textContent = title;
      dialogBody.replaceChildren(content);
      projectDialog.showModal();
      dialogBody.scrollTop = 0;
    });
    details.before(trigger);
    details.hidden = true;
  });

  function isBackdrop(event) {
    if (event.target !== projectDialog) return false;
    const bounds = projectDialog.getBoundingClientRect();
    return event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom;
  }

  closeButton.addEventListener('click', () => projectDialog.close());
  projectDialog.addEventListener('pointerdown', event => {
    backdropPressed = isBackdrop(event);
  });
  projectDialog.addEventListener('click', event => {
    if (backdropPressed && isBackdrop(event)) projectDialog.close();
    backdropPressed = false;
  });
  for (const type of ['wheel', 'touchmove']) {
    projectDialog.addEventListener(type, event => {
      if (!dialogBody.contains(event.target)) event.preventDefault();
    }, { passive: false });
  }
  projectDialog.addEventListener('close', () => {
    if (!activeProject) return;
    const { details, content, trigger } = activeProject;
    details.append(content);
    activeProject = null;
    backdropPressed = false;
    trigger.focus({ preventScroll: true });
  });
}

// ==============================
// Formulario de contacto (envío AJAX a Formspree)
// ==============================
const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');

if (contactForm && 'fetch' in window && 'AbortController' in window) {
  const submitButton = contactForm.querySelector('button[type="submit"]');

  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submitButton.disabled) return;

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12000);
    submitButton.disabled = true;
    formStatus.textContent = 'Enviando mensaje…';

    try {
      const response = await fetch(contactForm.action, {
        method: contactForm.method.toUpperCase(),
        body: new FormData(contactForm),
        headers: { Accept: 'application/json' },
        signal: controller.signal
      });

      if (response.ok) {
        contactForm.reset();
        formStatus.textContent = '¡Mensaje enviado! Te responderé al correo que indicaste.';
      } else {
        formStatus.textContent = 'No se pudo enviar el mensaje. Puedes intentarlo de nuevo o escribirme por correo.';
      }
    } catch {
      formStatus.textContent = controller.signal.aborted
        ? 'No se pudo confirmar el envío a tiempo. Si necesitas contactarme ahora, puedes escribirme por correo.'
        : 'Hubo un problema de conexión. Revisa tu conexión e intenta de nuevo.';
    } finally {
      window.clearTimeout(timeout);
      submitButton.disabled = false;
    }
  });
}

// ==============================
// Inicialización
// ==============================
showCurrentYear();
