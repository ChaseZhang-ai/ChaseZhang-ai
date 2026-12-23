(() => {
  'use strict';

  const hero = document.getElementById('home');
  const header = document.querySelector('.site-header');
  const discipline = header.querySelector('.discipline');
  const words = [...hero.querySelectorAll('h1 > span')];
  const targets = header.querySelectorAll('.byline span');
  const intro = hero.querySelector('p');
  const portrait = hero.querySelector('.hero-portrait');
  const field = hero.querySelector('.exposure');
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
  const phase = (x, start, end) => ease(clamp((x - start) / (end - start)));

  function measure() {
    for (const word of words) word.style.transform = '';
    const home = hero.getBoundingClientRect();
    const source = words.map(word => word.getBoundingClientRect());
    const destination = [...targets].map(word => word.getBoundingClientRect());
    geometry = {
      stacked: field.offsetHeight < home.height * .8,
      band: field.offsetHeight,
      bandBottom: field.offsetTop + field.offsetHeight,
      width: home.width,
      distance: Math.max(1, Math.floor(home.height - header.offsetHeight)),
      firstY: source[0].top - home.top + source[0].height / 2,
      finalY: destination[0].top + destination[0].height / 2,
      rowHeight: source[0].height,
      gap: destination[1].left - destination[0].right,
      source, destination
    };
    docked = undefined;
    draw();
  }

  function title(progress, scroll) {
    const {source, destination, firstY, finalY, rowHeight, gap, stacked, width, bandBottom} = geometry;
    // Join the two lines below the illustration on phones. Centering each
    // scaled word prevents the surname sliding outside the reading column.
    const fit = stacked ? phase(progress, .01, .285) : phase(progress, 0, .32);
    const slide = phase(progress, .1, .44);
    const join = stacked ? phase(progress, .26, .385) : phase(progress, .215, .33);
    const align = stacked ? phase(progress, .07, .26) : phase(progress, .055, .215);
    const endScale = stacked ? Math.min(.67, (width * .76 - gap) / (source[0].width + source[1].width))
                             : destination[0].width / source[0].width;
    const scale = mix(1, endScale, fit);
    const startX = i => (width - source[i].width * scale) / 2;
    const groupWidth = (source[0].width + source[1].width) * scale + gap;
    const x = stacked ? mix(startX(0), (width - groupWidth) / 2, align)
                      : mix(source[0].left, destination[0].left, slide);
    const endY = stacked ? bandBottom + 16 + rowHeight * endScale / 2 : finalY;
    const y = scroll + mix(firstY - scroll * (stacked ? .15 : .24), endY, fit) - firstY;
    const secondStart = stacked ? startX(1) : mix(source[1].left, destination[0].left, slide);
    const alignedX = stacked ? (width - groupWidth) / 2 : x;
    const secondX = mix(secondStart, alignedX + source[0].width * scale + gap, align);
    const secondY = y - rowHeight + (1 - join) * (rowHeight * scale + 7 * Math.sin(Math.PI * fit));
    const finish = stacked ? Math.min(.59, 1 - (geometry.band + 18 + rowHeight * endScale) / geometry.distance) : .44;
    const arrived = progress >= finish;
    header.classList.toggle('arrived', arrived);
    const alpha = stacked ? 1 - phase(progress, finish - .105, finish) : Number(!arrived);
    for (const word of words) word.style.opacity = alpha;
    words[0].style.transform = translate(x - source[0].left, y, scale);
    words[1].style.transform = translate(secondX - source[1].left, secondY, scale);
    discipline.style.opacity = 1 - phase(progress, 0, .28);
    portrait.style.opacity = 1 - phase(progress, 0, .15);
    intro.style.opacity = 1 - phase(progress, .015, stacked ? .24 : .20);
    const follow = stacked ? secondY + (scale - 1) * rowHeight / 2 : scroll * .53;
    intro.style.translate = '0 ' + follow + 'px';
  }

  function draw() {
    frame = 0;
    const scroll = Math.max(0, window.scrollY);
    const {stacked, distance, band} = geometry;
    const progress = clamp(scroll / distance);
    if (docked && progress === 1) return;
    docked = progress === 1;
    header.classList.toggle('compact', docked);
    hero.classList.toggle('docked', docked);
    hero.classList.toggle('motion-still', paused || docked);
    const inactive = docked || (!reduce.matches && progress > .14);
    if (field.inert !== inactive) field.inert = inactive;
    if (docked || reduce.matches) return;

    title(progress, scroll);
    const visible = 1 - phase(progress, 0, .075);
    fadeControl(down, stacked ? visible : 1 - progress * 6);
    fadeControl(pause, stacked ? visible : 1 - phase(progress, .66, .8));
    // Keep both objects in the visible portion of the opening. The canvas
    // receives the very same scroll sample as the typography, in either direction.
    const remaining = distance - scroll;
    const offset = stacked ? scroll + Math.min(0, remaining - band) / 2 : scroll / 2;
    field.style.transform = translate(0, offset, 1);
    field.style.opacity = 1 - phase(progress, .82, .995);
    field.style.setProperty('--shade', 1 - phase(progress, .08, .38));
    field.style.setProperty('--handle-opacity', 1 - phase(progress, 0, .14));
    field.dispatchEvent(new CustomEvent('merge', {detail: progress}));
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
      for (const word of words) {
        word.style.transform = '';
        word.style.opacity = '';
      }
      header.classList.remove('arrived');
      for (const el of [discipline, portrait, intro, field]) el.style.opacity = '';
      fadeControl(down, 1);
      fadeControl(pause, 1);
      intro.style.translate = '';
      field.style.transform = '';
      field.style.removeProperty('--handle-opacity');
      field.style.removeProperty('--shade');
      field.dispatchEvent(new CustomEvent('merge', {detail: 0}));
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
  window.addEventListener('scroll', requestDraw, {passive: true});
  window.addEventListener('pageshow', measure);
  window.addEventListener('resize', measure);
  document.fonts.ready.then(measure);
  const observer = new ResizeObserver(measure);
  observer.observe(hero);
  observer.observe(header);
  measure();
  updateMotion();
})();
