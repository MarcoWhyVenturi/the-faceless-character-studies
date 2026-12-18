'use strict';
(() => {
  const tabs = [...document.querySelectorAll('[data-study]')];
  const panels = [...document.querySelectorAll('[data-panel]')];
  const idFromHash = () => tabs.some(t => '#'+t.dataset.study === location.hash) ? location.hash.slice(1) : 'markey';
  let current;
  const video = document.querySelector('#markey-player');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clipButtons = [...document.querySelectorAll('[data-clip]')];
  const caption = document.querySelector('[data-caption]');
  let mode = 'watchful';
  const names = {watchful:'Watchful','at-ease':'At ease',combat:'Combat'};
  function cue(clip, play) {
    if (!names[clip]) return;
    mode = clip;
    const url = 'markey-'+clip+'.mp4';
    if (video.getAttribute('src') !== url) { video.src = url; video.load(); }
    clipButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.clip === mode)));
    caption.textContent = names[clip]+' · 10-second loop';
    if (play && !reduced.matches) video.play().catch(() => {});
  }
  for (const panel of panels) {
    const button = panel.querySelector('[data-view]'), scene = panel.querySelector('[data-scene]');
    const name = panel.querySelector('h2').textContent;
    button.addEventListener('click', () => {
      const open = scene.hidden;
      scene.hidden = !open;
      button.setAttribute('aria-expanded', String(open));
      button.textContent = (open ? 'Hide ' : 'View ') + name;
      if (panel.dataset.panel === 'markey') { if (open) cue(mode,true); else video.pause(); }
      if (open) scene.scrollIntoView({block:'nearest'});
    });
  }
  clipButtons.forEach(b => b.addEventListener('click', () => cue(b.dataset.clip,true)));
  video.addEventListener('error', () => {caption.textContent = 'This clip could not load. Try another mode, or reload the page.';});
  function select(id, updateUrl = false) {
    if (!tabs.some(t => t.dataset.study === id)) id = 'markey';
    for (const tab of tabs) {
      const active = tab.dataset.study === id;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    }
    for (const panel of panels) {
      const active = panel.dataset.panel === id;
      panel.hidden = !active;
      if (!active && panel.dataset.panel === 'markey') video.pause();
    }
    current = id;
    if (updateUrl && location.hash !== '#'+id) history.pushState(null, '', '#'+id);
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab.dataset.study, true));
    tab.addEventListener('keydown', event => {
      let next = i;
      if (event.key === 'ArrowRight') next = (i + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (i + tabs.length - 1) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      select(tabs[next].dataset.study, true);
      tabs[next].focus();
    });
  });
  function sync() { const id = idFromHash(); if (id !== current) select(id); }
  window.addEventListener('hashchange', sync);
  window.addEventListener('popstate', sync);
  select(idFromHash());
})();
