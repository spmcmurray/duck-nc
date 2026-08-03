// Duck, NC Family Vacation — shared behavior
// Nav toggle, countdown, editable-cell persistence, checklists, tag filters.

document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initCountdown();
  initEditableCells();
  initChecklists();
  initTagFilters();
});

/* ---------- Mobile nav ---------- */
function initNav() {
  const btn = document.querySelector('.nav-toggle');
  const nav = document.querySelector('nav.main-nav');
  if (!btn || !nav) return;
  btn.addEventListener('click', () => nav.classList.toggle('open'));

  const here = location.pathname.split('/').pop() || 'index.html';
  nav.querySelectorAll('a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === here || (here === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });
}

/* ---------- Countdown to trip ---------- */
function initCountdown() {
  const el = document.getElementById('countdown');
  if (!el) return;

  const tripStart = new Date('2026-08-09T15:00:00');
  const tripEnd = new Date('2026-08-16T11:00:00');

  function render() {
    const now = new Date();
    let target = tripStart;
    let label = 'until we’re on Duck Road';
    let done = false;

    if (now >= tripStart && now <= tripEnd) {
      target = tripEnd;
      label = 'we’re at the beach right now — time left';
    } else if (now > tripEnd) {
      done = true;
    }

    const headline = document.getElementById('countdown-headline');

    if (done) {
      el.innerHTML = '<p style="font-family:\'Fraunces\',serif;font-size:1.2rem;color:var(--navy);">See you next summer! 🦞</p>';
      if (headline) headline.textContent = 'What a trip.';
      return;
    }

    const diff = Math.max(0, target - now);
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);

    el.innerHTML = `
      <div class="cell"><span class="num">${days}</span><span class="label">days</span></div>
      <div class="cell"><span class="num">${hours}</span><span class="label">hours</span></div>
      <div class="cell"><span class="num">${mins}</span><span class="label">min</span></div>
      <div class="cell"><span class="num">${secs}</span><span class="label">sec</span></div>
    `;
    if (headline) headline.textContent = label;
  }

  render();
  setInterval(render, 1000);
}

/* ---------- Editable table cells (dinner schedule, roster) persisted in localStorage ---------- */
function initEditableCells() {
  const editables = document.querySelectorAll('[data-store]');
  if (!editables.length) return;

  editables.forEach(cell => {
    const key = 'duckvacay:' + cell.dataset.store;
    const saved = localStorage.getItem(key);
    if (saved !== null) cell.textContent = saved;

    cell.addEventListener('input', () => {
      localStorage.setItem(key, cell.textContent);
      flashSaved();
    });
    cell.addEventListener('blur', () => {
      localStorage.setItem(key, cell.textContent);
    });
  });

  const resetBtns = document.querySelectorAll('[data-reset-store]');
  resetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (!confirm('Reset all edits on this page back to the original blank template? This only affects this device/browser.')) return;
      editables.forEach(cell => {
        localStorage.removeItem('duckvacay:' + cell.dataset.store);
        cell.textContent = '';
      });
    });
  });
}

function flashSaved() {
  const note = document.querySelector('.save-note .dot');
  if (!note) return;
  note.style.background = 'var(--gold)';
  clearTimeout(flashSaved._t);
  flashSaved._t = setTimeout(() => { note.style.background = 'var(--seafoam)'; }, 500);
}

/* ---------- Checklists (things-to-do checkoffs, packing list) persisted in localStorage ---------- */
function initChecklists() {
  const boxes = document.querySelectorAll('input[type="checkbox"][data-check]');
  if (!boxes.length) return;

  boxes.forEach(box => {
    const key = 'duckvacay:' + box.dataset.check;
    const saved = localStorage.getItem(key);
    if (saved === '1') box.checked = true;
    applyCheckedStyle(box);

    box.addEventListener('change', () => {
      localStorage.setItem(key, box.checked ? '1' : '0');
      applyCheckedStyle(box);
    });
  });
}

function applyCheckedStyle(box) {
  const listing = box.closest('.listing');
  if (listing) listing.classList.toggle('checked-off', box.checked);
  const li = box.closest('li');
  if (li) li.classList.toggle('done', box.checked);
}

/* ---------- Tag filters (things-to-do / restaurants) ---------- */
function initTagFilters() {
  const bar = document.querySelector('.tag-filter');
  if (!bar) return;
  const buttons = bar.querySelectorAll('button');
  const items = document.querySelectorAll('[data-tags]');

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const tag = btn.dataset.tag;
      items.forEach(item => {
        const tags = item.dataset.tags.split(' ');
        item.classList.toggle('hidden', tag !== 'all' && !tags.includes(tag));
      });
    });
  });
}
