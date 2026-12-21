(() => {
  'use strict';

  const hero = document.getElementById('home');
  const header = document.querySelector('.site-header');
  const discipline = header.querySelector('.discipline');
  const words = [...hero.querySelectorAll('h1 > span')];
  const targets = header.querySelectorAll('.byline span');
  const intro = hero.querySelector('p');
  const photo = hero.querySelector('.exposure');
  const firstStory = document.querySelector('.story-photo.silicon');
  const pause = hero.querySelector('.motion-toggle');
  const down = hero.querySelector('.next-section');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  let paused = false;
  let frame = 0;
  let geometry;
  let docked;
  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = value => value * value * (3 - 2 * value);
  const mix = (from, to, amount) => from + (to - from) * amount;

  function measure() {
    for (const word of words) word.style.transform = '';
    const home = hero.getBoundingClientRect();
    const card = firstStory.getBoundingClientRect();
    const field = photo.offsetHeight;
    const source = words.map(word => word.getBoundingClientRect());
    const destination = [...targets].map(word => word.getBoundingClientRect());

    geometry = {
      width: home.width,
      height: home.height,
      distance: Math.max(1, Math.floor(home.height - header.offsetHeight)),
      // Find the picture's center in the page, even on a one-column layout.
      lightX: card.left + card.width / 2 - home.width / 2,
      lightY: card.top - home.top + card.height / 2 - (home.height - field / 2),
      lightScale: card.width / home.width,
      firstY: source[0].top - home.top + source[0].height / 2,
      finalY: destination[0].top + destination[0].height / 2,
      rowHeight: source[0].height,
      gap: destination[1].left - destination[0].right,
      source,
      destination
    };
    docked = undefined;
    draw();
  }

  function draw() {
    frame = 0;
    const scroll = Math.max(0, window.scrollY);
    const progress = clamp(scroll / geometry.distance);
    if (docked && progress === 1) return;
    docked = progress === 1;
    header.classList.toggle('compact', docked);
    hero.classList.toggle('docked', docked);
    hero.classList.toggle('motion-still', paused || docked);
    if (docked || reduce.matches) return;

    const {source, destination, firstY, finalY, rowHeight, gap} = geometry;
    const t = ease(progress);
    // Narrow screens need the title at its final width before it reaches Search.
    const fit = geometry.width < 700 ? ease(clamp(progress / .7)) : t;
    const scale = mix(1, destination[0].width / source[0].width, fit);
    const x = mix(source[0].left, destination[0].left, fit);
    const y = scroll + mix(firstY - scroll * .26, finalY, t) - firstY;

    // Slide the surname past the first word before bringing their baselines together.
    const align = ease(clamp((fit - .16) / .52));
    const join = ease(clamp((t - .68) / .32));
    const secondStart = mix(source[1].left, destination[1].left, fit);
    const secondX = mix(secondStart, x + source[0].width * scale + gap, align);
    const clearance = 8 * Math.sin(Math.PI * t);
    const secondY = y - rowHeight + (1 - join) * (rowHeight * scale + clearance);
    words[0].style.transform = translate(x - source[0].left, y, scale);
    words[1].style.transform = translate(secondX - source[1].left, secondY, scale);
    discipline.style.opacity = clamp(1 - progress * 3);
    intro.style.opacity = clamp(1 - progress * 3.2);
    intro.style.translate = '0 ' + scroll * .65 + 'px';
    fadeControl(down, 1 - progress * 4);
    fadeControl(pause, (.84 - progress) * 6);

    // Move only the diffuse light across the section boundary. The sharp
    // photograph stays inside its frame and comes into focus underneath.
    const focus = ease(clamp((progress - .12) / .88));
    photo.style.transform = translate(geometry.lightX * focus, geometry.lightY * focus, mix(1, geometry.lightScale, focus));
    photo.style.opacity = 1 - focus;
    firstStory.style.setProperty('--zoom', 1 + .38 * (1 - focus));
  }

  function translate(x, y, scale) {
    return 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + scale + ')';
  }

  function fadeControl(control, opacity) {
    control.style.opacity = clamp(opacity);
    control.style.pointerEvents = opacity <= 0 ? 'none' : '';
  }

  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function updateMotion() {
    pause.hidden = reduce.matches;
    if (reduce.matches) {
      for (const word of words) word.style.transform = '';
      for (const el of [discipline, intro, photo]) el.style.opacity = '';
      fadeControl(down, 1);
      fadeControl(pause, 1);
      intro.style.translate = '';
      photo.style.translate = '';
      photo.style.transform = '';
      firstStory.style.removeProperty('--zoom');
    }
    docked = undefined;
    pause.classList.toggle('paused', paused);
    pause.title = paused ? 'Play background animation' : 'Pause background animation';
    pause.setAttribute('aria-label', pause.title);
    requestDraw();
  }

  pause.addEventListener('click', () => {
    paused = !paused;
    updateMotion();
  });
  reduce.addEventListener('change', updateMotion);
  hero.addEventListener('pointermove', event => {
    if (paused || reduce.matches || event.pointerType !== 'mouse') return;
    const x = (event.clientX / geometry.width - .5) * 7;
    const y = (event.clientY / geometry.height - .5) * 5;
    photo.style.translate = x + '% ' + y + '%';
  });
  hero.addEventListener('pointerleave', () => {
    if (!paused) photo.style.translate = '';
  });

  window.addEventListener('scroll', requestDraw, {passive: true});
  window.addEventListener('pageshow', measure);
  window.addEventListener('resize', measure);
  document.fonts.ready.then(measure);
  const observer = new ResizeObserver(measure);
  observer.observe(hero);
  observer.observe(firstStory);
  observer.observe(header);
  measure();
  updateMotion();
})();
