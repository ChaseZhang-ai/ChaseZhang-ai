(() => {
  if (!('IntersectionObserver' in window)) return;
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const pieces = [
    '.paper-icon', '.study-plot', '.project-chart', '.lab-name', '.equity-code', '.funding-highlight', '.stories a', '.scoreline', '.stats', '.measure tbody',
    '.paper-chart figcaption', '.legend', '.datum', '.explanation',
    '.vizrow', '.headline', '.compare', '.vizdesc', '.viz svg', '.vizfoot',
    '.wave-grid', '.gpu-tag', '.gpu-stage', '.gpu-tools', '.notice-scan',
    '.zz-brand', '.zz-stage', '.investment', '.school', '.cv-school', '.race-shot'
  ].join(',');

  // Start at the viewport edge so a finished image never peeks through
  // before its reveal. Stagger only items that arrive together.
  const observer = new IntersectionObserver(entries => {
    let index = 0;
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) {
        target.classList.remove('entered');
        continue;
      }
      if (target.matches('.paper-icon, .stories a, .datum, .race-shot, .school, .cv-school')) {
        target.style.setProperty('--step', Math.min(index++, 5) * 65 + 'ms');
      }
      target.classList.add('entered');
    }
  }, {rootMargin: '-52px 0px 0px'});

  // A little spacing within each multi-part illustration.
  for (const group of document.querySelectorAll('.scoreline, .stats, .measure tbody, .gpu-tools, .zz-stage, .wave-grid')) {
    group.querySelectorAll(':scope > div, tr, button, label, .signal g path').forEach((item, i) => {
      item.style.setProperty('--step', Math.min(i, 8) * 64 + 'ms');
    });
  }
  document.querySelectorAll('.paper-icon .icon-trace path, .paper-icon path.icon-trace, .wave-grid g path, .zz-connections path')
    .forEach(path => path.setAttribute('pathLength', '1'));

  // Replay the illustration in place, keeping its controls visible.
  document.querySelectorAll('.viz').forEach(card => {
    card.addEventListener('illustrate', () => {
      const visible = card.querySelectorAll('.entered:not(.vizrow, .vizfoot)');
      if (!visible.length || !motion.matches) return;
      visible.forEach(part => part.classList.remove('entered'));
      void card.offsetWidth;
      visible.forEach(part => part.classList.add('entered'));
    });
  });

  function watch() {
    observer.disconnect();
    document.querySelectorAll('.entered').forEach(item => item.classList.remove('entered'));
    if (motion.matches) document.querySelectorAll(pieces).forEach(item => observer.observe(item));
  }
  watch();
  motion.addEventListener('change', watch);
})();
