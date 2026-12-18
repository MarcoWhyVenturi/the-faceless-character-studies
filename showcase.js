'use strict';
(() => {
  const tabs = [...document.querySelectorAll('[data-study]')];
  const panels = [...document.querySelectorAll('[data-panel]')];
  const idFromHash = () => tabs.some(t => '#'+t.dataset.study === location.hash) ? location.hash.slice(1) : 'markey';
  let current;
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
      const holder = panel.querySelector('[data-scene]');
      const url = window.facelessStudies?.[panel.dataset.panel]?.url;
      if (!active) {
        holder.replaceChildren();
        holder.hidden = true;
      } else if (url && !holder.firstChild) {
        const iframe = document.createElement('iframe');
        iframe.title = panel.querySelector('h2').textContent + ' interactive animation';
        iframe.src = url;
        iframe.loading = 'eager';
        holder.replaceChildren(iframe);
        holder.hidden = false;
        panel.querySelector('[data-status]').textContent = 'Interactive preview';
      }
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
