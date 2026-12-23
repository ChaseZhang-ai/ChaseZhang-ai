(() => {
  const viewer = document.querySelector('#race-viewer');
  if (!viewer?.showModal) return;
  // The strip and the essay share a viewer, but have separate reading orders.
  const photos = [...document.querySelectorAll('#athletics [data-shot]')];
  let shots = [];
  const stage = viewer.querySelector('.viewer-stage');
  const caption = viewer.querySelector('figcaption');
  const counter = viewer.querySelector('.viewer-count');
  let current = 0;
  let touch = null;

  function show(index) {
    current = (index + shots.length) % shots.length;
    const shot = shots[current];
    const preview = shot.querySelector('img');
    // Retain the touch target as the full frame replaces the preview.
    const img = new Image();
    img.alt = preview.alt;
    img.decoding = 'async';
    img.draggable = false;
    const fallback = preview.complete && preview.naturalWidth ? preview.currentSrc : '';
    if (fallback) img.src = fallback;
    stage.replaceChildren(img);
    img.onerror = () => {
      if (!img.isConnected) return;
      if (fallback && img.src !== fallback) img.src = fallback;
      else stage.textContent = 'Unable to load this photo.';
    };
    img.src = shot.href;
    counter.textContent = String(current + 1).padStart(2, '0') + ' / ' + String(shots.length).padStart(2, '0');
    caption.textContent = shot.dataset.caption || shot.querySelector('.shot-label').textContent;
  }
  photos.forEach(shot => {
    shot.setAttribute('aria-haspopup', 'dialog');
    shot.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
      event.preventDefault();
      shots = photos.filter(photo => photo.closest('details') === shot.closest('details'));
      viewer.showModal();
      show(shots.indexOf(shot));
    });
  });
  viewer.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => show(current + Number(button.dataset.step)));
  });
  viewer.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(current + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  viewer.addEventListener('click', event => {
    if (event.target === viewer || event.target === stage || event.target.closest('[data-close]')) viewer.close();
  });
  stage.addEventListener('touchstart', event => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  stage.addEventListener('touchcancel', () => { touch = null; });
  stage.addEventListener('touchend', event => {
    if (!touch || event.touches.length || window.visualViewport?.scale > 1) return;
    const dx = event.changedTouches[0].clientX - touch.clientX;
    const dy = event.changedTouches[0].clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) show(current + (dx > 0 ? -1 : 1));
  }, {passive:true});
  viewer.addEventListener('close', () => {
    // A queued close can arrive after the next photo has already opened.
    if (viewer.open) return;
    touch = null;
    stage.replaceChildren();
  });
})();
