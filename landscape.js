// Paint the scenery on resize or theme change. Move small elements for the animation.
(() => {
  const scene = document.querySelector('.hero-scene');
  const landscape = scene?.querySelector('.night-landscape');
  const canvas = scene?.querySelector('canvas');
  const context = canvas?.getContext('2d');
  const motion = scene?.querySelector('.scene-motion');
  if (!context || !motion) return;

  const root = document.documentElement;
  const touchLaptop = root.hasAttribute('data-touch-laptop');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const homes = [[.08, .48], [.18, .62], [.27, .38], [.36, .57], [.45, .46], [.54, .65], [.63, .37], [.72, .58], [.82, .43], [.92, .64]];
  function sprite(className, parent = motion) {
    const element = document.createElement('span');
    element.className = className;
    parent.append(element);
    return element;
  }

  const skyLayer = sprite('scene-sky');
  const clouds = Array.from({ length: 4 }, () => sprite('scene-cloud', skyLayer));
  const star = sprite('scene-star');
  const flies = homes.map(([x, y], index) => {
    const element = sprite('scene-fly');
    element.innerHTML = `<span class="fly-glow"></span><svg viewBox="-14 -14 28 28">
      <g class="fly-insect">
        <ellipse class="fly-wing" cx="-3" cy="-4.5" rx="4.2" ry="1.65" transform="rotate(-34 -3 -4.5)"/>
        <ellipse class="fly-wing" cx="3" cy="-4.5" rx="4.2" ry="1.65" transform="rotate(34 3 -4.5)"/>
        <ellipse cx="0" cy="0" rx="1.9" ry="3"/>
      </g>
      <path class="fly-bird" d="M-6 -3 Q-2.7 -5 0 1 Q2.7 -5 6 -3"/>
    </svg>`;
    return { x, y, element, bird: element.querySelector('.fly-bird'),
      reflection: sprite('scene-reflection'), roams: index >= 7, phase: index * 1.91, offsetX: 0, offsetY: 0 };
  });
  let width = 1;
  let mountainTop = 0;
  let mountainHeight = 180;
  let skyRegion = null;
  let cloudPaths = [];
  let protectedAreas = [];
  let frame = 0;
  let lastFrame = 0;
  let visible = true;
  let pointer = null;
  let forestOffset = 0;
  let colors;
  let isDay = false;
  const startedAt = performance.now();

  function readColors() {
    isDay = root.dataset.theme !== 'dark';
    const style = getComputedStyle(root);
    const token = name => style.getPropertyValue(name).trim();
    colors = { tree: token('--scene-tree'), river: token('--scene-river') };
  }

  function place(element, x, y, extraTransform = '') {
    element.style.transform = `translate3d(${x}px,${y}px,0)${extraTransform}`;
  }

  function positionClouds(area, orbY, copy, portrait) {
    const upperLeft = area?.left ?? width * .66;
    const upperRight = area?.right ?? width - 12;
    const upperY = area ? orbY + 6 : mountainTop - 56;
    const tracks = [
      { left: upperLeft, right: upperRight, y: upperY, size: 112, bias: .28 },
      { left: upperLeft, right: upperRight, y: Math.min(upperY + 58, mountainTop - 25), size: 96, bias: .72 },
      { left: width * .09, right: width * .43, y: Math.max(copy.bottom - 17, mountainTop - 41), size: 126, bias: .37 },
      { left: width * .61, right: width * .94, y: Math.max(portrait.bottom - 15, mountainTop - 27), size: 104, bias: .64 }
    ];
    cloudPaths = tracks.map(({ left, right, y, size, bias }, i) => {
      const span = right - left;
      const cloudWidth = Math.min(size, span * .73);
      const room = span - cloudWidth;
      clouds[i].style.width = `${cloudWidth}px`;
      return { x: left + room * bias, y, drift: Math.min(70, room * .25) };
    });
  }

  function moveSky(now) {
    const seconds = reducedMotion.matches ? 0 : (now - startedAt) / 1000;
    clouds.forEach((cloud, i) => {
      const { x, y, drift } = cloudPaths[i];
      const wave = Math.sin(seconds * (.16 + i * .014) + i * 1.8);
      place(cloud, x + wave * drift, y);
    });
    // First visible after twelve seconds, then every 43 seconds.
    const phase = (seconds + 31) % 43;
    const duration = 1.65;
    const shooting = !isDay && !reducedMotion.matches && phase < duration;
    star.hidden = !shooting;
    if (shooting) {
      const progress = phase / duration;
      // Cross the clear strip above the ridge.
      const travel = width * .8;
      const drop = Math.min(28, travel * .07);
      const headX = width * .1 + travel * progress;
      const headY = mountainTop - 8 - drop * (1 - progress);
      const tail = Math.min(144, width * .17, headX - 4);
      const rise = tail * drop / travel;
      place(star, headX - tail, headY - rise,
        ` rotate(${Math.atan2(rise, tail)}rad) scaleX(${Math.hypot(tail, rise) / 31})`);
      star.style.opacity = Math.sin(progress * Math.PI) * .75;
    }
  }

  const pine = scene.querySelector('.shake-pine');
  let tilt = 0, powder = 1, shakeFrame;
  pine.onclick = () => {
    if (reducedMotion.matches) {
      powder = powder ? 0 : 1;
      paintScenery();
      return;
    }
    cancelAnimationFrame(shakeFrame);
    const start = performance.now();
    for (let i=0; i<36; i++) {
      const flake = document.createElement('i');
      const x = Math.random()*32-16;
      pine.append(flake);
      flake.animate([
        {transform:'translate('+x+'px,'+(-Math.random()*28)+'px)'},
        {transform:'translate('+(x*2.5)+'px,34px)',opacity:0}
      ],{duration:700+Math.random()*600,delay:Math.random()*240,fill:'both',easing:'ease-in'}).onfinish=()=>flake.remove();
    }
    function shake(now){
      const t = (now-start)/1000;
      tilt = .22*Math.sin(t*35)*Math.max(0,1-t/.7);
      powder = Math.min(1,Math.max(0,(t-1.2)/2));
      paintScenery();
      if(t<3.2)shakeFrame=requestAnimationFrame(shake);
    }
    shake(start);
  };

  function drawTree() {
    const x = width * .115, y = mountainTop + mountainHeight * .74;
    const scale = width > 520 ? 1 : .82;
    context.save();context.translate(x, y);context.rotate(tilt);context.scale(scale, scale);
    context.fillStyle = colors.tree;context.fillRect(-1.4, -39, 2.8, 42);
    const levels = [[-49, -29, 10], [-40, -18, 15], [-29, -5, 21]];
    for (const [top, bottom, span] of levels) {
      context.beginPath();context.moveTo(0, top);
      context.lineTo(-span * .58, bottom - 8);context.lineTo(-span * .35, bottom - 8);
      context.lineTo(-span, bottom);context.lineTo(-span * .3, bottom - 1);
      context.lineTo(2, bottom + 3);context.lineTo(span * .65, bottom);
      context.lineTo(span * .95, bottom + 1);context.lineTo(span * .4, bottom - 9);
      context.lineTo(span * .62, bottom - 7);context.closePath();context.fill();
    }
    if (isDay && powder) {
      context.globalAlpha = powder;
      context.strokeStyle = '#f5fdff';
      context.lineWidth = 2.4;
      context.lineCap = 'round';
      for(const [top,bottom,span] of levels){
        context.beginPath();
        context.moveTo(-span*.63,bottom-6);
        context.lineTo(0,top);
        context.lineTo(span*.58,bottom-7);
        context.stroke();
      }
    }
    context.restore();
  }

  function riverX(t) {
    return width * (.57 + Math.sin(t * Math.PI * 2) * .022 + t * .045);
  }

  function drawRiver() {
    context.save();context.globalAlpha = isDay ? .6 : .37;context.fillStyle = colors.river;
    context.beginPath();
    for (let i = 0; i <= 32; i++) {
      const t = i / 32, x = riverX(t), y = mountainTop + mountainHeight * (.55 + t * .45);
      const bank = .65 + t * t * Math.min(13, width * .018);
      if (!i) context.moveTo(x - bank, y);else context.lineTo(x - bank, y);
    }
    for (let i = 32; i >= 0; i--) {
      const t = i / 32, x = riverX(t), y = mountainTop + mountainHeight * (.55 + t * .45);
      const bank = .65 + t * t * Math.min(13, width * .018);
      context.lineTo(x + bank, y);
    }
    context.closePath();context.fill();context.restore();
  }

  function paintScenery() {
    context.clearRect(0, mountainTop, width, mountainHeight);
    drawRiver();
    drawTree();
  }

  function moveRidges(ease) {
    const target = pointer && !reducedMotion.matches
      ? Math.max(-1, Math.min(1, 2 * pointer.x / width - 1)) * Math.min(16, width * .02)
      : 0;
    const offset = reducedMotion.matches || Math.abs(target - forestOffset) < .05
      ? target : forestOffset + (target - forestOffset) * ease;
    if (offset === forestOffset) return;
    forestOffset = offset;
    scene.style.setProperty('--forest-offset', `${forestOffset}px`);
  }

  function moveSprites(now, pointerEase = .06) {
    moveRidges(pointerEase);
    moveSky(now);
    const time = reducedMotion.matches ? 0 : now / 1000;
    for (const fly of flies) {
      const p = fly.phase;
      let x = (fly.x + Math.sin(time * .19 + p) * .115 + Math.sin(time * .53 + p) * .025) * width;
      let y = mountainTop + (fly.y + Math.sin(time * .31 + p) * .17 + Math.cos(time * .67 + p) * .03) * mountainHeight;
      const roaming = fly.roams && skyRegion;
      if (roaming) {
        x = skyRegion.left + (skyRegion.right - skyRegion.left) * (.5 + Math.sin(time * .23 + p) * .35);
        const bottom = mountainTop + mountainHeight * .65;
        const rise = (1 + Math.sin(time * .12 + p)) / 2;
        y = bottom - (bottom - skyRegion.top) * rise;
      }
      let offsetX = 0;
      let offsetY = 0;
      // Nearby insects shy away slightly; their flight never depends on the cursor.
      if (pointer && !reducedMotion.matches) {
        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const distance = Math.hypot(dx, dy);
        const force = Math.max(0, 1 - distance / 80) * 22;
        offsetX = dx / Math.max(distance, 1) * force;
        offsetY = dy / Math.max(distance, 1) * force;
      }
      fly.offsetX += (offsetX - fly.offsetX) * pointerEase;
      fly.offsetY += (offsetY - fly.offsetY) * pointerEase;
      x = Math.max(14, Math.min(width - 14, x + fly.offsetX));
      y = Math.max(roaming ? skyRegion.top : mountainTop + mountainHeight * .13,
        Math.min(mountainTop + mountainHeight * .83, y + fly.offsetY));
      // Leave a generous clear area around text, links, and the tilted portrait.
      for (const area of protectedAreas) {
        if (x > area.left && x < area.right && y > area.top && y < area.bottom) {
          x = Math.abs(x - area.left) < Math.abs(x - area.right) ? area.left : area.right;
        }
      }
      const { element, bird, reflection } = fly;
      place(element, x - 14, y - 14);
      if (isDay) {
        const span = fly.roams ? 10 : 8;
        const lift = reducedMotion.matches ? 3 : 3 + Math.sin(time * 3.5 + p) * 2;
        bird.setAttribute('d', `M${-span} ${-lift} Q${-span * .45} ${-lift - 2} 0 1 Q${span * .45} ${-lift - 2} ${span} ${-lift}`);
        element.style.opacity = .88;
        reflection.hidden = true;
        continue;
      }
      const altitude = Math.max(0, (mountainTop - y) / Math.max(1, mountainTop));
      const glow = (reducedMotion.matches ? .82 : .62 + .36 * ((1 + Math.sin(time * 1.7 + p)) / 2) ** 2) * (1 - altitude * .3);
      element.style.opacity = glow;
      const waterT = (y - mountainTop - mountainHeight * .55) / (mountainHeight * .45);
      const reflectedX = riverX(waterT) + forestOffset;
      reflection.hidden = waterT <= 0 || waterT >= .85 || Math.abs(x - reflectedX) >= 70;
      if (!reflection.hidden) {
        place(reflection, reflectedX - 2, y + 2);
        reflection.style.opacity = glow * .15;
      }
    }
  }

  function animate(now) {
    // Keep the cursor response consistent across display refresh rates.
    const elapsed = Math.max(0, now - lastFrame);
    const pointerEase = 1 - .94 ** (elapsed * 30 / 1000);
    moveSprites(now, pointerEase);
    lastFrame = now;
    frame = requestAnimationFrame(animate);
  }

  function restart() {
    cancelAnimationFrame(frame);
    frame = 0;
    lastFrame = performance.now();
    moveSprites(lastFrame);
    if (!touchLaptop && !reducedMotion.matches && !document.hidden && visible) frame = requestAnimationFrame(animate);
  }

  function resize() {
    const bounds = scene.getBoundingClientRect();
    width = Math.max(1, root.clientWidth);
    root.style.setProperty('--scene-width', `${width}px`);
    const origin = (bounds.left + bounds.right - width) / 2;
    const land = landscape.getBoundingClientRect();
    mountainTop = land.top - bounds.top;
    mountainHeight = land.height;
    pine.style.left = (origin - bounds.left + width * .115)+'px';
    pine.style.top = (mountainTop + mountainHeight * .74 - 22)+'px';
    const relative = element => {
      const rect = element.getBoundingClientRect();
      return { left: rect.left - origin - 22, right: rect.right - origin + 22,
        top: rect.top - bounds.top - 22, bottom: rect.bottom - bounds.top + 22 };
    };
    const copy = relative(scene.querySelector('.hero-copy'));
    const portrait = relative(scene.querySelector('.portrait'));
    skyRegion = width > 520
      ? { left: copy.right, right: portrait.left, top: mountainTop * .22 }
      : { left: portrait.right, right: width - 18, top: portrait.top + 70 };
    if (skyRegion.right - skyRegion.left < 36) skyRegion = null;
    const radius = width > 520 ? 18 : 12;
    const area = skyRegion && skyRegion.right - skyRegion.left >= radius * 2 + 8 ? skyRegion : null;
    const x = area ? area.left + (area.right - area.left) * .63 : width * .86;
    const y = area ? area.top + radius + 5 : mountainTop + 13;
    scene.style.setProperty('--orb-x', `${x + origin - bounds.left}px`);
    scene.style.setProperty('--orb-y', `${y}px`);
    protectedAreas = [...scene.querySelectorAll('.hero-copy, .portrait')].map(relative);
    const ratio = Math.min(devicePixelRatio || 1, touchLaptop ? 1 : 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(mountainHeight * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, -mountainTop * ratio);
    positionClouds(area, y, copy, portrait);
    paintScenery();
    moveSprites(performance.now());
  }

  scene.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    const bounds = motion.getBoundingClientRect();
    pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
  }, { passive: true });
  scene.addEventListener('pointerleave', () => { pointer = null; });
  reducedMotion.addEventListener('change', restart);
  document.addEventListener('visibilitychange', restart);
  new MutationObserver(() => { readColors(); paintScenery(); moveSprites(performance.now()); })
    .observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  new IntersectionObserver(entries => { visible = entries[0].isIntersecting; restart(); })
    .observe(scene);
  readColors();
  new ResizeObserver(resize).observe(scene);
  window.addEventListener('resize', resize, { passive: true });
  resize();
  restart();
})();
