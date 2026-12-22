(() => {
  'use strict';

  const hero = document.getElementById('home');
  const header = document.querySelector('.site-header');
  const discipline = header.querySelector('.discipline');
  const words = [...hero.querySelectorAll('h1 > span')];
  const targets = header.querySelectorAll('.byline span');
  const intro = hero.querySelector('p');
  const field = hero.querySelector('.exposure');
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
    const fieldCenter = field.offsetTop + field.offsetHeight / 2;
    const source = words.map(word => word.getBoundingClientRect());
    const destination = [...targets].map(word => word.getBoundingClientRect());

    geometry = {
      stacked: field.offsetHeight < home.height * .8,
      width: home.width,
      height: home.height,
      distance: Math.max(1, Math.floor(home.height - header.offsetHeight)),
      // Find the picture's center in the page, even on a one-column layout.
      lightX: card.left + card.width / 2 - home.width / 2,
      lightY: card.top - home.top + card.height / 2 - fieldCenter,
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
    // In the middle of the transition the handles are no longer in reach.
    const inactive = docked || (!reduce.matches && progress > .15);
    if (field.inert !== inactive) field.inert = inactive;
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
    intro.style.translate = geometry.stacked ? '' : '0 ' + scroll * .65 + 'px';
    fadeControl(down, 1 - progress * 4);
    fadeControl(pause, (.84 - progress) * 6);

    // The signal field shrinks into the wafer as the photograph comes into focus.
    const focus = ease(clamp((progress - .12) / .88));
    if (geometry.stacked) {
      // The illustrated band starts above the name on phones.
      field.style.transform = translate(0, -scroll * .1, 1 - .16 * progress);
      field.style.opacity = clamp(1 - progress * 2.5);
    } else {
      field.style.transform = translate(geometry.lightX * focus, geometry.lightY * focus, mix(1, geometry.lightScale, focus));
      field.style.opacity = (1 - focus) * (1 - .85 * t);
    }
    field.style.setProperty('--handle-opacity', clamp(1 - progress * 7));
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
      for (const el of [discipline, intro, field]) el.style.opacity = '';
      fadeControl(down, 1);
      fadeControl(pause, 1);
      intro.style.translate = '';
      field.style.transform = '';
      field.style.removeProperty('--handle-opacity');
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
