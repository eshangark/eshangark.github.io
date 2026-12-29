// The real heading starts in the center, resolves into the name, then lands in place.
(() => {
  const root = document.documentElement;
  if (!root.classList.contains('opening')) return;
  const heading = document.getElementById('name');
  // Keep the accessible heading intact while a temporary layer scrambles.
  const overlay = document.createElement('span');
  overlay.className = 'opening-scramble';
  overlay.setAttribute('aria-hidden', 'true');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const animations = [];
  const skipEvents = ['pointerdown', 'keydown', 'wheel', 'touchstart', 'resize'];
  let frame;
  let finished = false;

  function finish() {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(frame);
    clearTimeout(window.openingFallback);
    animations.forEach(animation => animation.cancel());
    overlay.remove();
    root.classList.remove('opening', 'opening-play');
    skipEvents.forEach(type => window.removeEventListener(type, finish, true));
    reducedMotion.removeEventListener('change', finish);
  }

  function play() {
    if (document.hidden || reducedMotion.matches || !heading.animate ||
        !root.classList.contains('opening')) { finish(); return; }
    try {
      const box = heading.getBoundingClientRect();
      const scale = Math.min(1.1, root.clientWidth * .84 / box.width);
      const x = root.clientWidth / 2 - box.left - box.width / 2;
      const y = innerHeight * .46 - box.top - box.height / 2;
      const centered = `translate(${x}px, ${y}px) scale(${scale})`;
      const letters = [];
      // Measure each original letter before replacing it so the scramble never reflows.
      for (const child of [...heading.children]) {
        if (child.matches('.name-part, br')) overlay.append(child.cloneNode(true));
      }
      heading.append(overlay);
      for (const word of overlay.querySelectorAll('.name-part')) {
        const text = word.textContent;
        const node = word.firstChild;
        const range = document.createRange();
        const widths = [...text].map((letter, index) => {
          range.setStart(node, index);
          range.setEnd(node, index + 1);
          return range.getBoundingClientRect().width;
        });
        word.textContent = '';
        [...text].forEach((letter, index) => {
          const slot = document.createElement('span');
          slot.className = 'opening-char';
          slot.style.width = `${widths[index]}px`;
          slot.setAttribute('aria-hidden', 'true');
          word.append(slot);
          letters.push({ slot, letter, index: letters.length });
        });
      }
      const nameDuration = 2200;
      const travel = heading.animate([
        { transform: centered },
        { transform: centered, offset: .65, easing: 'cubic-bezier(.65,0,.2,1)' },
        { transform: 'none' }
      ], { duration: nameDuration, fill: 'both' });
      animations.push(travel);

      // Reveal the page during the last part of the name's movement.
      const revealStart = nameDuration - 360;
      function reveal(element, offset = 0, rise = 0) {
        const from = { opacity: 0 };
        const to = { opacity: 1 };
        if (rise) {
          from.transform = `translateY(${rise}px)`;
          to.transform = 'none';
        }
        animations.push(element.animate([from, to], {
          duration: 540, delay: revealStart + offset, fill: 'both', easing: 'ease-in-out'
        }));
      }
      document.querySelectorAll('.scene-backdrop, .night-landscape, .scene-motion, .scene-orb, .header, .portrait, .section-layout, footer').forEach(element => {
        reveal(element);
      });
      document.querySelectorAll('.hero-copy>.eyebrow, .hero-note, .hero-bio').forEach(element => {
        reveal(element, 0, 5);
      });
      document.querySelectorAll('.social-links a').forEach((link, index) => {
        reveal(link, 50 + index * 12, 4);
      });
      root.classList.add('opening-play');
      let lastTick = -100;
      function scramble(now) {
        if (finished) return;
        const time = travel.currentTime || 0;
        if (now - lastTick > 65) {
          let allSettled = true;
          for (const { slot, letter, index } of letters) {
            const settled = time >= 400 + index * 62;
            const alphabet = letter === letter.toUpperCase() ? 'AEHKNRSW' : 'aehknrsuv';
            slot.textContent = settled ? letter : time < index * 25 ? ' ' : alphabet[Math.floor(Math.random() * alphabet.length)];
            if (!settled) allSettled = false;
          }
          lastTick = now;
          if (allSettled) { overlay.remove(); return; }
        }
        frame = requestAnimationFrame(scramble);
      }
      frame = requestAnimationFrame(scramble);
      skipEvents.forEach(type => window.addEventListener(type, finish, { capture: true, passive: true }));
      reducedMotion.addEventListener('change', finish);
      Promise.all(animations.map(animation => animation.finished)).then(finish, finish);
      clearTimeout(window.openingFallback);
      window.openingFallback = setTimeout(finish, 4000);
    } catch { finish(); }
  }

  requestAnimationFrame(play);
})();
