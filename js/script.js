const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const press = (buttons, active) => buttons.forEach(b => b.setAttribute('aria-pressed', b === active));

// Mobile menu
const menu = $('.menu'), nav = $('#nav');
const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });

// Hero: draw the elevation, then reveal the finished house
const stage = $('#stage'), views = $$('[data-view]');
const show = view => {
  stage.classList.toggle('drawing-only', view === 'drawing');
  press(views, views.find(b => b.dataset.view === view));
};
let intro;
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  show('drawing');
  intro = setTimeout(() => show('finished'), 2600);
}
views.forEach(b => b.addEventListener('click', () => { clearTimeout(intro); show(b.dataset.view); }));

// Gallery filter
const filters = $$('[data-filter]'), works = $$('.work');
filters.forEach(b => b.addEventListener('click', () => {
  press(filters, b);
  works.forEach(w => w.hidden = b.dataset.filter !== 'all' && w.dataset.kind !== b.dataset.filter);
}));

// Full-size viewer
const viewer = $('#viewer'), big = viewer.querySelector('img'), caption = viewer.querySelector('p');
let current = 0;
const visible = () => works.filter(w => !w.hidden);
function open(i) {
  const list = visible();
  current = (i + list.length) % list.length;
  const img = list[current].querySelector('img');
  big.src = img.src; big.alt = img.alt;
  caption.textContent = list[current].querySelector('h3').textContent;
  if (!viewer.open) viewer.showModal();
}
works.forEach(w => w.querySelector('button').addEventListener('click', () => open(visible().indexOf(w))));
viewer.addEventListener('click', e => {
  if (e.target === viewer || e.target.closest('[data-close]')) viewer.close();
  const step = e.target.closest('[data-step]');
  if (step) open(current + Number(step.dataset.step));
});
viewer.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') open(current + 1);
  if (e.key === 'ArrowLeft') open(current - 1);
});

// Vastu compass
const directions = {
  0:   ['North (Uttara)', 'Living room, entrance or cash locker. Associated with wealth.'],
  45:  ['North-east (Ishanya)', 'Prayer room, meditation space or water source. Keep it open and light.'],
  90:  ['East (Purva)', 'Main entrance, living room or study, to receive morning sun.'],
  135: ['South-east (Agneya)', 'Kitchen and electrical equipment. The direction of fire.'],
  180: ['South (Dakshina)', 'Bedroom or storage, with heavier walls and fewer openings.'],
  225: ['South-west (Nairutya)', 'Master bedroom or heavy storage. Associated with stability.'],
  270: ['West (Paschima)', "Dining room, children's room or study."],
  315: ['North-west (Vayavya)', 'Guest room, garage or toilet. The direction of air.']
};
const dirs = $$('.compass button');
let angle = 45;
dirs.forEach(b => b.addEventListener('click', () => {
  press(dirs, b);
  const a = Number(b.dataset.a);
  angle += ((a - angle) % 360 + 540) % 360 - 180;   // turn the short way
  $('#needle').style.transform = `rotate(${angle}deg)`;
  [$('#dirName').textContent, $('#dirText').textContent] = directions[a];
}));

// Enquiry form: opens WhatsApp or email with the message filled in
$('#enquiry').addEventListener('submit', e => {
  e.preventDefault();
  const d = new FormData(e.target);
  const text = `Hello, I am ${d.get('name')} (${d.get('phone')}).\nI need: ${d.get('need')}\n${d.get('msg')}`;
  if (e.submitter && e.submitter.value === 'mail') {
    location.href = `mailto:sanjayghorpade26@gmail.com?subject=${encodeURIComponent('Website enquiry: ' + d.get('need'))}&body=${encodeURIComponent(text)}`;
    $('#status').textContent = 'Your email app should open. Press send there to finish.';
  } else {
    window.open(`https://wa.me/919752307369?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    $('#status').textContent = 'WhatsApp should open. Press send there to finish.';
  }
});
