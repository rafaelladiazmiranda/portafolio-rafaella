// Mejora los controles del portafolio sobre los enlaces y formularios nativos.
(() => {
  const CONTACT_TIMEOUT_MS = 12000;

  // Tema. index.html lee la misma clave antes del primer pintado.
  function persistTheme(theme) {
    try {
      localStorage.setItem('theme', theme);
    } catch (error) {
      if (!(error instanceof DOMException)) throw error;
      // Si el navegador restringe el almacenamiento, el tema se aplica durante esta visita.
    }
  }

  function initializeTheme() {
    const button = document.getElementById('themeToggle');
    const themeColor = document.querySelector('meta[name="theme-color"]');
    const root = document.documentElement;
    if (!button) return;

    button.setAttribute('aria-pressed', String(root.dataset.theme === 'light'));
    button.addEventListener('click', () => {
      const theme = root.dataset.theme === 'light' ? 'dark' : 'light';
      root.dataset.theme = theme;
      if (themeColor) themeColor.content = getComputedStyle(root).getPropertyValue('--bg').trim();
      button.setAttribute('aria-pressed', String(theme === 'light'));
      persistTheme(theme);
    });
    button.hidden = false;
  }

  // Navegación. Los enlaces siguen el orden de sus destinos en el documento.
  function initializeNavigation() {
    const navToggleButton = document.getElementById('navToggle');
    const navLinks = document.getElementById('navLinks');
    const navbar = navLinks?.closest('.navbar');
    if (!navToggleButton || !navbar) return;

    // Debe coincidir con el breakpoint de navegación de styles.css.
    const mobileNav = window.matchMedia('(max-width: 900px)');
    const navigation = Array.from(navLinks.querySelectorAll('a'), link => ({
      link,
      section: document.getElementById(link.hash.slice(1))
    })).filter(({ section }) => section);
    if (navigation.length === 0) return;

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

    navigation.forEach(({ link, section }) => {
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
    document.documentElement.classList.add('nav-ready');

    initializeActiveSection(navbar, navigation);
  }

  /** Marca el destino que queda bajo la barra fija y agrupa las lecturas por cuadro. */
  function initializeActiveSection(navbar, navigation) {
    const root = document.documentElement;
    let currentLink;
    function updateActiveSection() {
      const navBottom = navbar.getBoundingClientRect().bottom + 16;
      const pageBottom = window.scrollY > 0 && root.scrollHeight - window.innerHeight - window.scrollY < 2;
      let active = pageBottom ? navigation[navigation.length - 1] : navigation[0];
      if (!pageBottom) {
        for (const item of navigation) {
          if (item.section.getBoundingClientRect().top > navBottom) break;
          active = item;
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
  }

  // Proyectos. El diálogo reutiliza el dl de cada details y lo devuelve al cerrar.
  function initializeProjectDialog() {
    const projectDialog = document.querySelector('.project-dialog');
    if (typeof projectDialog?.showModal !== 'function') return;

    const dialogTitle = projectDialog.querySelector('h2');
    const dialogBody = projectDialog.querySelector('.project-dialog-body');
    const closeButton = projectDialog.querySelector('.project-dialog-close');
    if (!dialogTitle || !dialogBody || !closeButton) return;

    let activeProject = null;
    let backdropPressed = false;

    function restoreProjectContent() {
      activeProject.details.append(activeProject.content);
      activeProject = null;
      backdropPressed = false;
    }

    document.querySelectorAll('.project-card').forEach(card => {
      const title = card.querySelector('h3')?.textContent.trim();
      const details = card.querySelector('.project-details');
      const summary = details?.querySelector('summary');
      const content = details?.querySelector('dl');
      if (!title || !summary || !content) return;
      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'project-action';
      trigger.textContent = summary.textContent.trim();
      trigger.setAttribute('aria-label', `${trigger.textContent}: ${title}`);
      trigger.setAttribute('aria-haspopup', 'dialog');
      trigger.addEventListener('click', () => {
        if (activeProject) return;
        activeProject = { details, content, trigger };
        dialogTitle.textContent = title;
        dialogBody.replaceChildren(content);
        try {
          projectDialog.showModal();
        } catch (error) {
          restoreProjectContent();
          details.hidden = false;
          trigger.remove();
          summary.focus({ preventScroll: true });
          if (!(error instanceof DOMException) || error.name !== 'InvalidStateError') throw error;
          return;
        }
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
      const { trigger } = activeProject;
      restoreProjectContent();
      trigger.focus({ preventScroll: true });
    });
  }

  // Contacto. El POST de index.html es la alternativa si faltan los controles de la mejora.
  function initializeContactForm() {
    const contactForm = document.getElementById('contactForm');
    const formStatus = document.getElementById('formStatus');

    const submitButton = contactForm?.querySelector('button[type="submit"]');
    if (!contactForm || !submitButton || !formStatus || !('fetch' in window) || !('AbortController' in window)) return;

    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (submitButton.disabled) return;

      const formData = new FormData(contactForm);
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), CONTACT_TIMEOUT_MS);
      submitButton.disabled = true;
      formStatus.textContent = 'Enviando mensaje…';

      try {
        const response = await fetch(contactForm.action, {
          method: contactForm.method.toUpperCase(),
          body: formData,
          headers: { Accept: 'application/json' },
          signal: controller.signal
        });

        if (response.ok) {
          contactForm.reset();
          formStatus.textContent = '¡Mensaje enviado! Te responderé al correo que indicaste.';
        } else {
          formStatus.textContent = 'No se pudo enviar el mensaje. Puedes intentarlo de nuevo o escribirme por correo.';
        }
      } catch (error) {
        if (!(error instanceof TypeError) && !controller.signal.aborted) throw error;
        formStatus.textContent = controller.signal.aborted
          ? 'No se pudo confirmar el envío a tiempo. Si necesitas contactarme ahora, puedes escribirme por correo.'
          : 'Hubo un problema de conexión. Revisa tu conexión e intenta de nuevo.';
      } finally {
        window.clearTimeout(timeout);
        submitButton.disabled = false;
      }
    });
  }

  function updateFooterYear() {
    const year = document.getElementById('year');
    if (!year) return;
    const currentYear = String(new Date().getFullYear());
    year.textContent = currentYear;
    year.dateTime = currentYear;
  }

  initializeTheme();
  initializeNavigation();
  initializeProjectDialog();
  initializeContactForm();
  updateFooterYear();
})();
