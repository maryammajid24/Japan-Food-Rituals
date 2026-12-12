'use strict';

// DOM helpers
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));

// Mobile navigation
const nav = $('#navigation');
const menu = $('#menu-toggle');

menu.addEventListener('click', () => {
  let open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
});

nav.addEventListener('click', e => {
  if (e.target.closest('a')) {
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
  }
});

// Reading progress and active chapter
let ticking = false;

function updateScroll() {
  let top = window.scrollY;
  let max = document.documentElement.scrollHeight - innerHeight;
  $('#progress').style.width = (max > 0 ? Math.min(100, top / max * 100) : 0) + '%';
  let active = 'overview';

  for (const sec of $$('.chapter')) {
    if (sec.getBoundingClientRect().top <= 150) active = sec.id;
  }

  $$('[data-nav]').forEach(a => {
    let on = a.dataset.nav === active;
    a.classList.toggle('active', on);
    if (on) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });

  ticking = false;
}

window.addEventListener('scroll', () => {
  if (!ticking) {
    requestAnimationFrame(updateScroll);
    ticking = true;
  }
}, { passive: true });
window.addEventListener('resize', updateScroll);
updateScroll();

// Research lens accordion
const lensBtn = $('#toggle-lenses');
const lenses = $$('.lens');

function updateLenses() {
  lensBtn.textContent = lenses.every(x => x.open) ? 'Collapse all −' : 'Expand all +';
}

lensBtn.addEventListener('click', () => {
  let open = !lenses.every(x => x.open);
  lenses.forEach(x => x.open = open);
  updateLenses();
});

lenses.forEach(x => x.addEventListener('toggle', updateLenses));

// Photo gallery and lightbox
const photos = $$('.photo-open');
const dlg = $('#lightbox');
let activePhoto = 0;
let prior = null;

function displayPhoto(i) {
  activePhoto = (i + photos.length) % photos.length;
  let img = photos[activePhoto].querySelector('img');
  $('#large-photo').src = img.src;
  $('#large-photo').alt = img.alt;
  $('#large-caption').textContent = photos[activePhoto].closest('figure').querySelector('figcaption').textContent;
  $('#photo-counter').textContent = 'FIELD PHOTOGRAPHS / ' + (activePhoto + 1) + ' OF ' + photos.length;
}

photos.forEach((p, i) => p.addEventListener('click', () => {
  prior = p;
  displayPhoto(i);
  dlg.showModal();
  $('#close-photo').focus();
}));

$('#close-photo').addEventListener('click', () => dlg.close());
$('#prev-photo').addEventListener('click', () => displayPhoto(activePhoto - 1));
$('#next-photo').addEventListener('click', () => displayPhoto(activePhoto + 1));

dlg.addEventListener('click', e => {
  if (e.target === dlg) dlg.close();
});

dlg.addEventListener('close', () => prior?.focus());

dlg.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') displayPhoto(activePhoto + 1);
  if (e.key === 'ArrowLeft') displayPhoto(activePhoto - 1);
});

// Click-to-play film
$('#play-film').addEventListener('click', () => {
  let frame = document.createElement('iframe');
  frame.src = 'https://www.youtube-nocookie.com/embed/6WrkdTrrwew?autoplay=1&rel=0';
  frame.title = 'Tampopo – Ramen Master (Schmingledaddy, 2008)';
  frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  $('#film-frame').replaceChildren(frame);
  frame.focus();
});

// Bibliography search
const search = $('#source-search');
const entries = $$('.source-entry');

function filter() {
  let q = search.value.trim().toLowerCase();
  let n = 0;
  entries.forEach(e => {
    let show = e.textContent.toLowerCase().includes(q);
    e.hidden = !show;
    if (show) n++;
  });
  $('#source-count').textContent = n + ' / ' + entries.length + ' sources';
  $('#no-sources').hidden = n !== 0;
}

search.addEventListener('input', filter);
filter();
