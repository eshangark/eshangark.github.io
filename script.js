(() => {
  const navigation = document.querySelector('.navigation');
  const links = [...navigation.querySelectorAll('a')];
  const skyLinks = [...document.querySelectorAll('.constellations a')];
  const mark = navigation.querySelector('.navigation-mark');
  const sectionLayout = document.querySelector('.section-layout');
  const panels = [...document.querySelectorAll('.panel')];
  const allowed = new Set(panels.map(panel => panel.id));

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const stackedNav = matchMedia('(max-width: 520px)');
  let activeLink;

  function positionMark(animate = false) {
    mark.hidden = false;
    const x = activeLink.offsetLeft + (stackedNav.matches ? (activeLink.offsetWidth - mark.offsetWidth) / 2 : 0);
    const y = activeLink.offsetTop + activeLink.offsetHeight - 2;
    mark.classList.toggle('is-moving', animate);
    mark.style.transform = `translate(${x}px, ${y}px)`;
  }

  function renderSection() {
    const requested = window.location.hash.slice(1);
    if (requested === 'content' && activeLink) return;
    const active = allowed.has(requested) ? requested : 'about';
    const nextLink = links.find(link => link.hash === `#${active}`);
    if (activeLink === nextLink) return;
    const animate = Boolean(activeLink);
    activeLink = nextLink;
    for (const link of links) {
      if (link !== activeLink) link.removeAttribute('aria-current');
    }
    activeLink.setAttribute('aria-current', 'page');
    for (const link of skyLinks) {
      if (link.hash === activeLink.hash) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    for (const panel of panels) panel.hidden = panel.id !== active;
    positionMark(animate);
  }

  const projects = document.getElementById('projects');
  const projectCount = document.createElement('span');
  projectCount.className = 'project-count';
  projectCount.textContent = 'Scroll for all ' + projects.querySelectorAll('.entry').length + ' ↓';
  projects.querySelector('h2').append(projectCount);

  // A shared coordinate is a single star even where strokes meet.
  const svgNS = 'http://www.w3.org/2000/svg';
  // Vary the pencil line between fixed vertices, never the stars themselves.
  function pencilLine(points) {
    const vertices = points.split(' ').map(pair => pair.split(',').map(Number));
    const line = [vertices[0]];
    for (let i = 1; i < vertices.length; i++) {
      const [x, y] = vertices[i - 1];
      const [endX, endY] = vertices[i];
      const dx = endX - x, dy = endY - y;
      const length = Math.hypot(dx, dy);
      const steps = Math.ceil(length / 3);
      for (let j = 1; j < steps; j++) {
        const t = j / steps;
        const offset = .4 * Math.sin(x + endY + 5 * t) + .17 * Math.sin(7 * j + y);
        line.push([x + t * dx - offset * dy / length, y + t * dy + offset * dx / length]);
      }
      line.push(vertices[i]);
    }
    return line.join(' ');
  }

  for (const link of skyLinks) {
    const sky = document.createElementNS(svgNS, 'svg');
    sky.setAttribute('viewBox', '0 0 48 44');
    sky.setAttribute('aria-hidden', 'true');
    const stars = new Set();
    for (const points of link.dataset.stars.split('|')) {
      const stroke = document.createElementNS(svgNS, 'polyline');
      stroke.setAttribute('points', pencilLine(points));
      stroke.setAttribute('pathLength', '1');
      sky.append(stroke);
      for (const point of points.split(' ')) stars.add(point);
    }
    // Detailed outlines need fewer illuminated vertices to stay legible.
    const dots = link.dataset.dots?.split(' ') ?? stars;
    for (const point of dots) {
      const [x, y] = point.split(',');
      const star = document.createElementNS(svgNS, 'circle');
      star.setAttribute('cx', x);
      star.setAttribute('cy', y);
      star.setAttribute('r', 1.05 + (Number(x) % 4) * .12);
      star.style.animationDelay = '-' + Math.random() * 6 + 's';
      star.style.animationDuration = 3.5 + Math.random() * 3 + 's';
      sky.append(star);
      const crystal = document.createElementNS(svgNS, 'path');
      crystal.setAttribute('class', 'crystal');
      crystal.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
      crystal.setAttribute('d', 'M0-2.4V2.4M-2.08-1.2L2.08 1.2M-2.08 1.2L2.08-1.2');
      sky.append(crystal);
    }
    // A faint vapor trail stays visible as the plane redraws the outline.
    const vapor = document.createElementNS(svgNS, 'g');
    vapor.classList.add('vapor');
    for (const line of sky.querySelectorAll('polyline')) {
      const trail = document.createElementNS(svgNS, 'path');
      trail.setAttribute('d', 'M' + line.getAttribute('points'));
      vapor.append(trail);
    }
    sky.prepend(vapor);
    const plane = document.createElementNS(svgNS, 'path');
    plane.classList.add('skywriter');
    plane.setAttribute('d', 'M6 0Q5 -1 1 -1L-1 -5H-2L-1.5 -1L-4 -.6L-5 -2H-6L-5 0L-6 2H-5L-4 .6L-1.5 1L-2 5H-1L1 1Q5 1 6 0');
    const flight = document.createElementNS(svgNS, 'animateMotion');
    flight.setAttribute('path', vapor.firstChild.getAttribute('d'));
    flight.setAttribute('rotate', 'auto');
    flight.setAttribute('dur', '1.15s');
    flight.setAttribute('begin', 'indefinite');
    plane.append(flight);
    sky.append(plane);
    function fly() {
      if (document.documentElement.dataset.theme === 'light' && !reducedMotion.matches) {
        flight.beginElement();
      }
    }
    link.addEventListener('pointerenter', fly);
    link.addEventListener('focus', () => { if (!link.matches(':hover')) fly(); });
    const label = document.createElement('span');
    label.textContent = link.textContent;
    link.replaceChildren(sky, label);
  }

  const scene = document.querySelector('.hero-scene');
  let proximityFrame;
  scene.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || document.documentElement.dataset.theme !== 'dark') return;
    cancelAnimationFrame(proximityFrame);
    proximityFrame = requestAnimationFrame(() => {
      const strengths = skyLinks.map(link => {
        const box = link.getBoundingClientRect();
        const distance = Math.hypot(event.clientX - box.left - box.width / 2,
          event.clientY - box.top - box.height / 2);
        const gap = Math.max(0, distance - box.width / 2);
        return Math.max(0, 1 - gap / 125) ** 2;
      });
      skyLinks.forEach((link, i) => link.style.setProperty('--near', strengths[i].toFixed(2)));
    });
  }, { passive: true });

  function clearProximity() {
    cancelAnimationFrame(proximityFrame);
    skyLinks.forEach(link => link.style.removeProperty('--near'));
  }
  scene.addEventListener('pointerleave', clearProximity);
  window.addEventListener('blur', clearProximity);
  window.addEventListener('scroll', clearProximity, { passive: true });

  for (const link of document.querySelectorAll('a[href^="#"]')) {
    if (!allowed.has(link.hash.slice(1))) continue;
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (window.location.hash !== link.hash) history.pushState(null, '', link.hash);
      renderSection();
      const fromSky = link.closest('.constellations');
      if (fromSky) {
        const panel = document.getElementById(link.hash.slice(1));
        panel.tabIndex = -1;
        panel.focus({ preventScroll: true });
        // Leave the last strip of forest visible above the section navigation.
        window.scrollBy({
          top: sectionLayout.getBoundingClientRect().top - 60,
          behavior: reducedMotion.matches ? 'instant' : 'smooth'
        });
      } else if (link.closest('.header-links') ||
          (link.closest('.navigation') && window.scrollY > sectionLayout.offsetTop)) {
        sectionLayout.scrollIntoView({
          behavior: reducedMotion.matches ? 'instant' : 'smooth',
          block: 'start'
        });
      }
    });
  }
  window.addEventListener('popstate', renderSection);
  window.addEventListener('hashchange', renderSection);
  renderSection();
  new ResizeObserver(() => positionMark()).observe(navigation);
  stackedNav.addEventListener('change', () => positionMark());
  document.getElementById('year').textContent = new Date().getFullYear();

  const themeSwitch = document.querySelector('.theme-switch');
  const themeChoices = [...themeSwitch.querySelectorAll('[data-theme-choice]')];
  let preference = 'system';
  try {
    const stored = localStorage.getItem('portfolio-theme');
      const saved = stored === 'golden' ? 'snow' : stored;
    if (['system', 'dark', 'light', 'snow'].includes(saved)) preference = saved;
  } catch {}

  function setTheme(value) {
    preference = ['system', 'dark', 'light', 'snow'].includes(value) ? value : 'system';
    const theme = preference === 'system' ? 'dark' : preference;
    document.documentElement.dataset.themePreference = preference;
    document.documentElement.dataset.theme = theme;
    scene.querySelector('.constellations').setAttribute('aria-label',
      theme === 'light' ? 'Skywriting shortcuts' : theme === 'snow' ? 'Snowflake shortcuts' : 'Night sky shortcuts');
    for (const button of themeChoices) {
      const choice = button.dataset.themeChoice;
      button.setAttribute('aria-pressed', String(preference === choice));
    }
    document.querySelector('meta[name="theme-color"]').content = ({light:'#f2f5ed',snow:'#edf5fa',dark:'#151d25'})[theme];
  }
  setTheme(preference);
  themeSwitch.hidden = false;
  for (const button of themeChoices) {
    button.addEventListener('click', () => {
      setTheme(button.dataset.themeChoice);
      try { localStorage.setItem('portfolio-theme', preference); } catch {}
    });
  }
  window.addEventListener('storage', event => {
    if (event.key === 'portfolio-theme' || event.key === null) setTheme(event.newValue);
  });

  // Introduce the shortcuts once per tab, after the name has landed.
  function introduceSky() {
    const root = document.documentElement;
    const replay = new URLSearchParams(location.search).has('discover');
    const key = 'portfolio-sky-intro';
    if (reducedMotion.matches) return;
    try { if (!replay && sessionStorage.getItem(key)) return; } catch {}

    const sky = document.querySelector('.constellations');
    const pulses = [];
    let started = false;
    let stopped = false;
    function stop() {
      stopped = true;
      observer.disconnect();
      pulses.forEach(pulse => pulse.cancel());
      sky.removeEventListener('pointerover', stop);
      sky.removeEventListener('focusin', stop);
      reducedMotion.removeEventListener('change', stop);
    }
    async function start() {
      if (root.classList.contains('opening')) return;
      if (root.dataset.theme !== 'dark') {
        if (started) stop();
        return;
      }
      if (started || reducedMotion.matches) return;
      started = true;
      try { sessionStorage.setItem(key, '1'); } catch {}
      sky.addEventListener('pointerover', stop);
      sky.addEventListener('focusin', stop);
      reducedMotion.addEventListener('change', stop);

      // Removing .opening starts a separate CSS fade on the sky navigation.
      // Wait for that fade, excluding the continuous twinkle on child stars.
      if (document.readyState !== 'complete') {
        await new Promise(resolve => window.addEventListener('load', resolve, { once: true }));
      }
      await new Promise(requestAnimationFrame);
      if (stopped) return;
      await Promise.allSettled(sky.getAnimations().map(animation => animation.finished));
      if (stopped) return;

      // Flash only the starlight. Hover owns the outlines, zoom and labels.
      skyLinks.forEach((link, index) => {
        const pulse = link.querySelector('svg').animate([
          { offset: 0 },
          { offset: .32, color: '#ffdc91', opacity: 1,
            filter: 'drop-shadow(0 0 5px #ffc65d) brightness(1.25)' },
          { offset: 1 }
        ], { duration: 850, delay: 200 + index * 150, easing: 'ease-out' });
        pulses.push(pulse);
      });
      pulses[pulses.length - 1].onfinish = stop;
    }
    const observer = new MutationObserver(start);
    observer.observe(root, { attributes: true, attributeFilter: ['class', 'data-theme'] });
    start();
  }
  introduceSky();

  if (navigator.clipboard?.writeText) {
    for (const row of document.querySelectorAll('.contact-email')) {
      const button = row.querySelector('.copy-email');
      const status = row.querySelector('.copy-status');
      const address = row.querySelector('.contact-detail').textContent.trim();
      button.hidden = false;
      let copying = false;
      let resetCopy;
      button.addEventListener('click', async () => {
        if (copying) return;
        copying = true;
        clearTimeout(resetCopy);
        delete button.dataset.copied;
        status.textContent = '';
        delete status.dataset.error;
        try {
          await navigator.clipboard.writeText(address);
          button.dataset.copied = '';
          status.textContent = `Copied ${address}.`;
          resetCopy = setTimeout(() => {
            delete button.dataset.copied;
            status.textContent = '';
          }, 2200);
        } catch {
          status.dataset.error = '';
          status.textContent = 'Could not copy. You can select the address to copy it.';
        } finally {
          copying = false;
        }
      });
    }
  }

  const preview = document.querySelector('.resume-preview');
  const sheet = preview.querySelector('img');
  const tiltAllowed = matchMedia('(any-hover: hover) and (prefers-reduced-motion: no-preference)');
  let tiltFrame = 0;
  let pointerX, pointerY;

  preview.addEventListener('pointermove', event => {
    if (!tiltAllowed.matches || event.pointerType !== 'mouse') return;
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (tiltFrame) return;
    tiltFrame = requestAnimationFrame(() => {
      tiltFrame = 0;
      const { left, top, width, height } = preview.getBoundingClientRect();
      if (!width || !height) return;
      const x = Math.max(-1, Math.min(1, (pointerX - left) / width * 2 - 1));
      const y = Math.max(-1, Math.min(1, (pointerY - top) / height * 2 - 1));
      sheet.style.transform = `perspective(1400px) rotateX(${-y * 2}deg) rotateY(${x * 2}deg)`;
    });
  }, { passive: true });

  function resetTilt() {
    cancelAnimationFrame(tiltFrame);
    tiltFrame = 0;
    sheet.style.transform = '';
  }
  preview.addEventListener('pointerleave', resetTilt);
  preview.addEventListener('pointercancel', resetTilt);
  tiltAllowed.addEventListener('change', resetTilt);
})();
