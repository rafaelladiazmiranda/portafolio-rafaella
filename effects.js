(() => {
  if (!('IntersectionObserver' in window)) return;

  const root = document.documentElement;
  const hero = document.querySelector('.hero');
  const canvas = hero.querySelector('.hero-particles');
  const pauseButton = hero.querySelector('.hero-motion');
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const context = canvas.getContext('2d');
  let heroVisible = false;
  let userPaused = false;
  let particleFrame = 0;
  let lastFrame = 0;
  let width = 0;
  let height = 0;
  let particles = [];
  let colors = [];
  let pointer = null;

  function animateParticles(now) {
    particleFrame = requestAnimationFrame(animateParticles);
    const elapsed = now - lastFrame;
    if (!finePointer.matches && elapsed < 32) return;
    const step = Math.min(elapsed / 16.7, 2);
    lastFrame = now;
    context.clearRect(0, 0, width, height);

    for (const particle of particles) {
      particle.x += (particle.vx + Math.sin(now / 2400 + particle.phase) * .035) * step;
      particle.y += particle.vy * step;
      if (pointer) {
        const dx = particle.x - pointer.x;
        const dy = particle.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        if (distance > 0 && distance < 100) {
          const force = (1 - distance / 100) * .32 * step / distance;
          particle.x += dx * force;
          particle.y += dy * force;
        }
      }
      if (particle.x < 0 || particle.x > width) particle.vx *= -1;
      if (particle.y < 0 || particle.y > height) particle.vy *= -1;
      particle.x = Math.max(0, Math.min(width, particle.x));
      particle.y = Math.max(0, Math.min(height, particle.y));
    }

    const reach = finePointer.matches ? 112 : 88;
    context.lineWidth = .65;
    context.strokeStyle = colors[0];
    for (let i = 0; i < particles.length; i++) {
      const a = particles[i];
      for (let j = i + 1; j < particles.length; j++) {
        const b = particles[j];
        const distance = (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
        if (distance >= reach ** 2) continue;
        context.globalAlpha = .31 * (1 - distance / reach ** 2);
        context.beginPath();
        context.moveTo(a.x, a.y);
        context.lineTo(b.x, b.y);
        context.stroke();
      }
      context.globalAlpha = .55;
      context.fillStyle = colors[i % colors.length];
      context.beginPath();
      context.arc(a.x, a.y, a.radius, 0, 2 * Math.PI);
      context.fill();
    }
  }

  function updateAmbient() {
    const running = heroVisible && motion.matches && !document.hidden && !userPaused;
    hero.classList.toggle('fx-ambient-playing', running);
    pauseButton.hidden = !motion.matches;
    canvas.hidden = !motion.matches || !context;

    if (running && width && height && !particleFrame) {
      lastFrame = performance.now();
      particleFrame = requestAnimationFrame(animateParticles);
    } else if (!running && particleFrame) {
      cancelAnimationFrame(particleFrame);
      particleFrame = 0;
      pointer = null;
    }
  }

  function resizeCanvas() {
    if (!context) return;
    const bounds = hero.getBoundingClientRect();
    const nextWidth = Math.round(bounds.width);
    const nextHeight = Math.round(bounds.height);
    if (!nextWidth || !nextHeight) return;
    const scale = Math.min(window.devicePixelRatio || 1, 1.5, 1600 / nextWidth, 1100 / nextHeight);
    canvas.width = Math.max(1, Math.floor(nextWidth * scale));
    canvas.height = Math.max(1, Math.floor(nextHeight * scale));
    context.setTransform(canvas.width / nextWidth, 0, 0, canvas.height / nextHeight, 0, 0);
    const count = finePointer.matches
      ? Math.min(42, Math.max(16, Math.round(nextWidth / 32)))
      : Math.min(18, Math.max(9, Math.round(nextWidth / 38)));
    particles = Array.from({ length: count }, (_, i) => ({
      x: particles[i] && width ? particles[i].x / width * nextWidth : Math.random() * nextWidth,
      y: particles[i] && height ? particles[i].y / height * nextHeight : Math.random() * nextHeight,
      vx: (Math.random() - .5) * .25,
      vy: (Math.random() - .5) * .19,
      phase: Math.random() * 6.28,
      radius: .75 + Math.random() * .7
    }));
    width = nextWidth;
    height = nextHeight;
    updateAmbient();
  }

  function readPalette() {
    const theme = getComputedStyle(root);
    colors = ['--emphasis', '--accent'].map(name => theme.getPropertyValue(name).trim());
  }

  function attachPointer(surface, maxTilt, canTrack = () => true) {
    let sample;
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

  const resetPointers = [
    attachPointer(hero, 3.5, () => !userPaused && heroVisible),
    ...Array.from(document.querySelectorAll('.project-card'), card => {
      const details = card.querySelector('details');
      const reset = attachPointer(card, 5, event => !details.open && !event.target.closest('summary, button, a'));
      details.addEventListener('toggle', reset);
      card.addEventListener('focusin', reset);
      return reset;
    })
  ];

  pauseButton.addEventListener('click', () => {
    userPaused = !userPaused;
    pauseButton.setAttribute('aria-pressed', String(userPaused));
    if (userPaused) resetPointers[0]();
    updateAmbient();
  });

  const heroObserver = new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting;
    if (!heroVisible) resetPointers[0]();
    updateAmbient();
  });
  heroObserver.observe(hero);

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
  }, { threshold: .08 });
  document.querySelectorAll('.profile-intro, .about-fact, .approach-step, .project-card, .stack-card, .contact-form').forEach(target => reveal.observe(target));

  const syncPreferences = () => {
    resetPointers.forEach(reset => reset());
    if (!motion.matches) hero.classList.remove('fx-intro');
    updateAmbient();
  };
  document.addEventListener('visibilitychange', syncPreferences);
  motion.addEventListener('change', syncPreferences);
  finePointer.addEventListener('change', () => {
    syncPreferences();
    resizeCanvas();
  });
  if ('ResizeObserver' in window) {
    new ResizeObserver(resizeCanvas).observe(hero);
  } else {
    window.addEventListener('resize', resizeCanvas, { passive: true });
  }
  new MutationObserver(readPalette).observe(root, { attributeFilter: ['data-theme'] });

  readPalette();
  resizeCanvas();
  updateAmbient();
  root.classList.add('fx-ready');
  if (motion.matches && window.scrollY < hero.offsetTop + hero.offsetHeight) {
    hero.classList.add('fx-intro');
    hero.querySelector('.hero-label').addEventListener('animationend', () => {
      hero.classList.remove('fx-intro');
    }, { once: true });
  }
})();
