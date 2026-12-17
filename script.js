(() => {
  const navigation = document.querySelector('.navigation');
  const links = [...navigation.querySelectorAll('a')];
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
    for (const panel of panels) panel.hidden = panel.id !== active;
    positionMark(animate);
  }

  for (const link of document.querySelectorAll('a[href^="#"]')) {
    if (!allowed.has(link.hash.slice(1))) continue;
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (window.location.hash !== link.hash) history.pushState(null, '', link.hash);
      renderSection();
      if (link.closest('.header-links') ||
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
    const saved = localStorage.getItem('portfolio-theme');
    if (['system', 'dark', 'light'].includes(saved)) preference = saved;
  } catch {}

  function setTheme(value) {
    preference = ['system', 'dark', 'light'].includes(value) ? value : 'system';
    const theme = preference === 'system' ? 'dark' : preference;
    document.documentElement.dataset.themePreference = preference;
    document.documentElement.dataset.theme = theme;
    for (const button of themeChoices) {
      const choice = button.dataset.themeChoice;
      button.setAttribute('aria-pressed', String(preference === choice));
    }
    document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#151d25' : '#f2f5ed';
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

  const copyButton = document.querySelector('.copy-email');
  const copyStatus = document.querySelector('.copy-status');
  if (navigator.clipboard?.writeText) {
    copyButton.hidden = false;
    let copying = false;
    let resetCopy;
    copyButton.addEventListener('click', async () => {
      if (copying) return;
      copying = true;
      clearTimeout(resetCopy);
      delete copyButton.dataset.copied;
      copyStatus.textContent = '';
      delete copyStatus.dataset.error;
      try {
        const address = copyButton.previousElementSibling.querySelector('.contact-detail').textContent.trim();
        await navigator.clipboard.writeText(address);
        copyButton.dataset.copied = '';
        copyStatus.textContent = 'Email address copied.';
        resetCopy = setTimeout(() => {
          delete copyButton.dataset.copied;
          copyStatus.textContent = '';
        }, 2200);
      } catch {
        copyStatus.dataset.error = '';
        copyStatus.textContent = 'Could not copy. You can select the address to copy it.';
      } finally {
        copying = false;
      }
    });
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
