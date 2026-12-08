// Coordina las partículas y los estados fx-* de styles.css según el movimiento y el puntero.
(() => {
  if (typeof window.matchMedia !== 'function' || typeof window.requestAnimationFrame !== 'function') return;

  // Ajusta densidad, resolución e interacción del Canvas sin tocar el ciclo de animación.
  const MAX_PIXEL_RATIO = 1.5;
  const MAX_CANVAS_WIDTH = 1600;
  const MAX_CANVAS_HEIGHT = 1100;
  const MOBILE_FRAME_INTERVAL_MS = 32;
  const REFERENCE_FRAME_INTERVAL_MS = 16.7;
  const POINTER_RADIUS = 100;
  const FINE_PARTICLES = { min: 16, max: 42, spacing: 32, connectionRadius: 112 };
  const COARSE_PARTICLES = { min: 9, max: 18, spacing: 38, connectionRadius: 88 };
  const HERO_TILT_DEGREES = 3.5;
  const CARD_TILT_DEGREES = 5;
  const REVEAL_THRESHOLD = .08;

  const root = document.documentElement;
  const hero = document.querySelector('.hero');
  const canvas = hero?.querySelector('.hero-particles');
  const pauseButton = hero?.querySelector('.hero-motion');
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const context = canvas?.getContext?.('2d');
  const canObserveIntersections = 'IntersectionObserver' in window;
  const canRenderParticles = Boolean(context) && canObserveIntersections;
  let heroVisible = false;
  let userPaused = false;
  let particleFrame = 0;
  let lastFrame = 0;
  let width = 0;
  let height = 0;
  let particles = [];
  let particleColors = [];
  let pointer = null;

  // Canvas. Las posiciones usan píxeles CSS aunque el mapa de bits tenga otra escala.
  function animateParticles(now) {
    particleFrame = requestAnimationFrame(animateParticles);
    const elapsed = now - lastFrame;
    if (!finePointer.matches && elapsed < MOBILE_FRAME_INTERVAL_MS) return;
    const step = Math.min(elapsed / REFERENCE_FRAME_INTERVAL_MS, 2);
    lastFrame = now;
    updateParticles(now, step);
    drawParticles();
  }

  function updateParticles(now, step) {
    for (const particle of particles) {
      particle.x += (particle.vx + Math.sin(now / 2400 + particle.phase) * .035) * step;
      particle.y += particle.vy * step;
      if (pointer) {
        const dx = particle.x - pointer.x;
        const dy = particle.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        if (distance > 0 && distance < POINTER_RADIUS) {
          const force = (1 - distance / POINTER_RADIUS) * .32 * step / distance;
          particle.x += dx * force;
          particle.y += dy * force;
        }
      }
      if (particle.x < 0 || particle.x > width) particle.vx *= -1;
      if (particle.y < 0 || particle.y > height) particle.vy *= -1;
      particle.x = Math.max(0, Math.min(width, particle.x));
      particle.y = Math.max(0, Math.min(height, particle.y));
    }
  }

  function drawParticles() {
    const { connectionRadius } = particleSettings();
    const connectionRadiusSquared = connectionRadius ** 2;
    context.clearRect(0, 0, width, height);
    context.lineWidth = .65;
    context.strokeStyle = particleColors[0];
    for (let index = 0; index < particles.length; index++) {
      const particle = particles[index];
      for (let nextIndex = index + 1; nextIndex < particles.length; nextIndex++) {
        const neighbor = particles[nextIndex];
        const distance = (particle.x - neighbor.x) ** 2 + (particle.y - neighbor.y) ** 2;
        if (distance >= connectionRadiusSquared) continue;
        context.globalAlpha = .31 * (1 - distance / connectionRadiusSquared);
        context.beginPath();
        context.moveTo(particle.x, particle.y);
        context.lineTo(neighbor.x, neighbor.y);
        context.stroke();
      }
      context.globalAlpha = .55;
      context.fillStyle = particleColors[index % particleColors.length];
      context.beginPath();
      context.arc(particle.x, particle.y, particle.radius, 0, 2 * Math.PI);
      context.fill();
    }
  }

  function particleSettings() {
    return finePointer.matches ? FINE_PARTICLES : COARSE_PARTICLES;
  }

  function createParticles(nextWidth, nextHeight) {
    const { min, max, spacing } = particleSettings();
    const count = Math.min(max, Math.max(min, Math.round(nextWidth / spacing)));
    return Array.from({ length: count }, (_, index) => {
      const previousParticle = particles[index];
      return {
        x: previousParticle && width ? previousParticle.x / width * nextWidth : Math.random() * nextWidth,
        y: previousParticle && height ? previousParticle.y / height * nextHeight : Math.random() * nextHeight,
        vx: (Math.random() - .5) * .25,
        vy: (Math.random() - .5) * .19,
        phase: Math.random() * 6.28,
        radius: .75 + Math.random() * .7
      };
    });
  }

  function resizeCanvas() {
    if (!canRenderParticles) return;
    const bounds = hero.getBoundingClientRect();
    const nextWidth = Math.round(bounds.width);
    const nextHeight = Math.round(bounds.height);
    if (!nextWidth || !nextHeight) return;
    const scale = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO, MAX_CANVAS_WIDTH / nextWidth, MAX_CANVAS_HEIGHT / nextHeight);
    canvas.width = Math.max(1, Math.floor(nextWidth * scale));
    canvas.height = Math.max(1, Math.floor(nextHeight * scale));
    context.setTransform(canvas.width / nextWidth, 0, 0, canvas.height / nextHeight, 0, 0);
    particles = createParticles(nextWidth, nextHeight);
    width = nextWidth;
    height = nextHeight;
    updateAmbient();
  }

  function readPalette() {
    const theme = getComputedStyle(root);
    particleColors = ['--emphasis', '--accent'].map(name => theme.getPropertyValue(name).trim());
  }

  function updateAmbient() {
    if (!hero) return;
    const running = heroVisible && motion.matches && !document.hidden && !userPaused;
    hero.classList.toggle('fx-ambient-playing', running);
    if (pauseButton) pauseButton.hidden = !motion.matches || !canObserveIntersections;
    if (canvas) canvas.hidden = !motion.matches || !canRenderParticles;

    if (running && width && height && !particleFrame) {
      lastFrame = performance.now();
      particleFrame = requestAnimationFrame(animateParticles);
    } else if (!running && particleFrame) {
      cancelAnimationFrame(particleFrame);
      particleFrame = 0;
      pointer = null;
    }
  }

  /**
   * Puntero. Actualiza la luz y la profundidad del hero o de una tarjeta una vez por cuadro.
   * @param {HTMLElement} surface Elemento que recibe el efecto.
   * @param {number} maxTilt Amplitud del cálculo de inclinación, en grados.
   * @param {(event: PointerEvent) => boolean} canTrack Determina si la superficie admite el efecto.
   * @returns {() => void} Restablece el efecto y cancela el cuadro pendiente.
   */
  function attachPointer(surface, maxTilt, canTrack) {
    let sample = null;
    let frame = 0;
    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      sample = null;
      surface.classList.remove('fx-pointer');
      if (surface === hero) pointer = null;
    }

    surface.addEventListener('pointermove', event => {
      if (!motion.matches || !finePointer.matches || event.pointerType !== 'mouse' || !canTrack(event)) {
        if (sample) reset();
        return;
      }
      sample = event;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const bounds = surface.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return;
        const x = Math.max(0, Math.min(1, (sample.clientX - bounds.left) / bounds.width));
        const y = Math.max(0, Math.min(1, (sample.clientY - bounds.top) / bounds.height));
        surface.style.setProperty('--fx-x', `${x * 100}%`);
        surface.style.setProperty('--fx-y', `${y * 100}%`);
        surface.style.setProperty('--fx-rx', `${(0.5 - y) * maxTilt}deg`);
        surface.style.setProperty('--fx-ry', `${(x - 0.5) * maxTilt}deg`);
        surface.classList.add('fx-pointer');
        if (surface === hero) pointer = { x: x * width, y: y * height };
      });
    }, { passive: true });

    surface.addEventListener('pointerleave', reset);
    surface.addEventListener('pointercancel', reset);
    return reset;
  }

  function initializeCardPointers() {
    return Array.from(document.querySelectorAll('.project-card'), card => {
      const details = card.querySelector('details');
      const reset = attachPointer(card, CARD_TILT_DEGREES, event => !details?.open && !event.target.closest('summary, button, a'));
      details?.addEventListener('toggle', reset);
      card.addEventListener('focusin', reset);
      return reset;
    });
  }

  // Revelado. Interrumpir al recibir foco evita ocultar temporalmente un control activo.
  function initializeReveal() {
    if (!canObserveIntersections) return;
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const target = entry.target;
        reveal.unobserve(target);
        if (!motion.matches || target.matches(':focus-within')) continue;

        const finish = () => {
          target.classList.remove('fx-revealed');
          target.removeEventListener('animationend', finish);
          target.removeEventListener('animationcancel', finish);
          target.removeEventListener('focusin', finish);
        };
        target.classList.add('fx-revealed');
        target.addEventListener('animationend', finish);
        target.addEventListener('animationcancel', finish);
        target.addEventListener('focusin', finish);
      }
    }, { threshold: REVEAL_THRESHOLD });
    document.querySelectorAll('.profile-intro, .about-fact, .approach-step, .project-card, .stack-card, .contact-form').forEach(target => reveal.observe(target));
  }

  // Hero. La pausa ambiental también se aplica cuando no hay Canvas disponible.
  function initializeHero() {
    if (!hero) return;
    const resetPointer = attachPointer(hero, HERO_TILT_DEGREES, () => !userPaused && (!canObserveIntersections || heroVisible));

    pauseButton?.addEventListener('click', () => {
      userPaused = !userPaused;
      pauseButton.setAttribute('aria-pressed', String(userPaused));
      if (userPaused) resetPointer();
      updateAmbient();
    });

    if (canObserveIntersections) {
      new IntersectionObserver(([entry]) => {
        heroVisible = entry.isIntersecting;
        if (!heroVisible) resetPointer();
        updateAmbient();
      }).observe(hero);
    }

    if (canRenderParticles) {
      if ('ResizeObserver' in window) {
        new ResizeObserver(resizeCanvas).observe(hero);
      } else {
        window.addEventListener('resize', resizeCanvas, { passive: true });
      }
      if ('MutationObserver' in window) {
        new MutationObserver(readPalette).observe(root, { attributeFilter: ['data-theme'] });
      }
      readPalette();
      resizeCanvas();
    }

    updateAmbient();
    return resetPointer;
  }

  const resetHeroPointer = initializeHero();
  const resetCardPointers = initializeCardPointers();
  initializeReveal();

  function syncPreferences() {
    resetHeroPointer?.();
    resetCardPointers.forEach(reset => reset());
    if (!motion.matches) hero?.classList.remove('fx-intro');
    updateAmbient();
  }

  document.addEventListener('visibilitychange', syncPreferences);
  motion.addEventListener('change', syncPreferences);
  finePointer.addEventListener('change', () => {
    syncPreferences();
    resizeCanvas();
  });

  root.classList.add('fx-ready');
  const heroLabel = hero?.querySelector('.hero-label');
  if (heroLabel && motion.matches && window.scrollY < hero.offsetTop + hero.offsetHeight) {
    hero.classList.add('fx-intro');
    heroLabel.addEventListener('animationend', () => {
      hero.classList.remove('fx-intro');
    }, { once: true });
  }
})();
