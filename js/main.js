const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const PHONE = '919342458477';

/* Loader */
let started = false;
function start() {
  if (started) return;
  started = true;
  $('#loader').classList.add('done');
  document.body.classList.add('ready');
}
addEventListener('load', () => setTimeout(start, calm ? 0 : 1200));
setTimeout(start, 3500); // fallback on slow networks

$('#year').textContent = new Date().getFullYear();

/* Menu */
const burger = $('.burger'), menu = $('#menu');
function setMenu(open) {
  menu.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
}
burger.onclick = () => setMenu(!menu.classList.contains('open'));
menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

/* Scroll progress + nav */
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  $('#progress').style.transform = `scaleX(${max ? scrollY / max : 0})`;
  $('.nav').classList.toggle('scrolled', scrollY > 20);
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* Reveal on scroll */
const io = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: 0.12 });
$$('.reveal').forEach(el => io.observe(el));

/* Active menu link */
const spy = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) $$('#menu a').forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
$$('main section').forEach(s => spy.observe(s));

/* Typing line */
const words = ['websites that book customers', 'Power BI dashboards', 'brands people remember',
  '3D product renders', 'WhatsApp automation', 'research you can act on'];
if (!calm) {
  let w = 0, n = words[0].length, dir = -1;
  (function type() {
    n += dir;
    $('#rotator').textContent = words[w].slice(0, n);
    let wait = dir > 0 ? 70 : 35;
    if (n === 0) { dir = 1; w = (w + 1) % words.length; }
    else if (n === words[w].length) { dir = -1; wait = 1800; }
    setTimeout(type, wait);
  })();
}

/* Marquee: duplicate for a seamless loop */
$('.track').innerHTML += $('.track').innerHTML;

/* Services: tap to open */
$$('.card').forEach(c => {
  c.onclick = () => c.classList.toggle('open');
  c.onkeydown = e => { if (e.key === 'Enter') c.classList.toggle('open'); };
});

/* Industries */
const industries = {
  clinic: { title: 'Clinics & Healthcare', tag: 'Turn visitors into patients with smart healthcare solutions.', alt: 'Doctor at a clinic',
    name: 'Bayolt Clinic', list: ['Online appointment booking', 'Patient management (EMR)', 'Digital health records & reports', 'Automated reminders', 'Patient follow-ups & journey tracker'],
    chat: ['Hi! Welcome. How can we help today?', '*I want to book a check-up', 'Sure. Pick a doctor, date and time.', '*Tomorrow, 10 AM', 'Booked ✅ We will remind you.'] },
  gym: { title: 'Gyms & Fitness Centres', tag: 'Grow your membership and keep members engaged.', alt: 'Man lifting a dumbbell',
    name: 'Bayolt Fitness', list: ['Membership management', 'Class schedules & workout plans', 'Active member & attendance tracker', 'QR check-in & member portal', 'Automated renewal reminders'],
    chat: ['Hey! Ready to start training?', '*Yes, can I try a class?', 'Of course. Strength, Yoga, Zumba or HIIT?', '*HIIT', 'Trial slot saved 💪'] },
  bridal: { title: 'Bridal Studios & Beauty Parlours', tag: 'Attract more clients. Manage bookings effortlessly.', alt: 'Bride in traditional jewellery',
    name: 'Bayolt Beauty', list: ['Portfolio gallery', 'Online booking', 'AI beauty assistant', 'WhatsApp automation', 'Client follow-ups'],
    chat: ['Hi! Thank you for your interest ✨', '*Looking for bridal makeup', 'Lovely. Here is our bridal portfolio.', '*Can I book a trial?', 'Yes! Share your preferred date.'] },
  wedding: { title: 'Wedding & Event Planners', tag: 'Plan, organise and celebrate with ease.', alt: 'Decorated wedding mandap',
    name: 'Bayolt Events', list: ['Client enquiry & booking', 'Event portfolio gallery', 'AI wedding assistant', 'Vendor management & quotations', 'Auto reminders'],
    chat: ['Hello! Let us plan your celebration.', '*A wedding in February', 'Wonderful. How many guests?', '*Around 300', 'Noted. Our planner will call you.'] }
};
let chatTimers = [];
function playChat(lines) {
  chatTimers.forEach(clearTimeout);
  $('#chat').innerHTML = '';
  chatTimers = lines.map((t, i) => setTimeout(() => {
    const p = document.createElement('p');
    if (t[0] === '*') { p.className = 'me'; t = t.slice(1); }
    p.textContent = t;
    $('#chat').append(p);
  }, calm ? 0 : i * 900));
}
function showIndustry(k) {
  const d = industries[k];
  $('#indTitle').textContent = d.title;
  $('#indTag').textContent = d.tag;
  $('#chatName').textContent = d.name;
  $('#indList').innerHTML = d.list.map((x, i) => `<li style="animation-delay:${i * 70}ms">${x}</li>`).join('');
  for (const [id, src, alt] of [['#indPhoto', 'ind', d.alt], ['#indDash', 'dash', `Sample ${k} dashboard`]]) {
    const img = $(id);
    img.src = `assets/img/${src}-${k}.webp`;
    img.alt = alt;
    img.classList.remove('swap'); void img.offsetWidth; img.classList.add('swap');
  }
  playChat(d.chat);
  $$('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.k === k));
}
$$('.tabs button').forEach(b => b.onclick = () => showIndustry(b.dataset.k));
showIndustry('clinic');
// replay the chat when it first scrolls into view
new IntersectionObserver((e, o) => {
  if (e[0].isIntersecting) { playChat(industries[$('.tabs [aria-selected=true]').dataset.k].chat); o.disconnect(); }
}, { threshold: 0.5 }).observe($('.phone'));

/* Lead pipeline */
let step = 0;
const stages = $$('#pipe li');
stages[0].classList.add('on');
if (!calm) setInterval(() => {
  step = (step + 1) % stages.length;
  stages.forEach((li, i) => li.classList.toggle('on', i === step));
}, 1600);

/* Dashboard zoom */
const zoom = $('#zoom');
$('.laptop').onclick = () => {
  $('img', zoom).src = $('#indDash').src;
  $('img', zoom).alt = $('#indDash').alt;
  zoom.showModal();
};
$('button', zoom).onclick = () => zoom.close();
zoom.onclick = e => { if (e.target === zoom) zoom.close(); };

/* Contact form -> WhatsApp */
$('#form').onsubmit = e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const text = `Hi Bayolt!\nName: ${f.get('name')}\nPhone: ${f.get('phone')}\nI need: ${f.get('service')}\n${f.get('msg')}`;
  location.href = `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
};

/* Desktop-only hover effects */
if (fine && !calm) {
  const dot = $('.cursor'), ring = $('.cursor-ring');
  let mx = 0, my = 0, rx = 0, ry = 0;
  addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    document.body.classList.add('moved');
    dot.style.transform = `translate(${mx}px,${my}px)`;
    ring.classList.toggle('big', !!e.target.closest('a,button,.card,.laptop,summary,#gem'));
  });
  (function follow() {
    rx += (mx - rx) * 0.15; ry += (my - ry) * 0.15;
    ring.style.transform = `translate(${rx}px,${ry}px)`;
    requestAnimationFrame(follow);
  })();

  $$('.card').forEach(c => c.addEventListener('mousemove', e => {
    const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    c.style.setProperty('--x', x + 'px');
    c.style.setProperty('--y', y + 'px');
    c.style.transform = `perspective(700px) rotateX(${(0.5 - y / r.height) * 8}deg) rotateY(${(x / r.width - 0.5) * 8}deg)`;
  }));
  $$('.tilt').forEach(t => t.addEventListener('mousemove', e => {
    const r = t.getBoundingClientRect();
    t.style.transform = `perspective(1200px) rotateX(${(0.5 - (e.clientY - r.top) / r.height) * 6}deg) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 6}deg)`;
  }));
  $$('.magnetic').forEach(b => b.addEventListener('mousemove', e => {
    const r = b.getBoundingClientRect();
    b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px,${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
  }));
  $$('.card,.tilt,.magnetic').forEach(el => el.addEventListener('mouseleave', () => el.style.transform = ''));
  $('.hero').addEventListener('mousemove', e => {
    $('.orb-wrap').style.transform = `translate(${(e.clientX / innerWidth - 0.5) * 24}px,${(e.clientY / innerHeight - 0.5) * 24}px)`;
  });
}

/* Canvas helpers: sharp on retina, animate only while visible */
function stage(canvas, draw) {
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, seen = false, raf = 0;
  const loop = () => { ctx.clearRect(0, 0, w, h); draw(ctx, w, h); raf = seen && !calm ? requestAnimationFrame(loop) : 0; };
  new ResizeObserver(() => {
    const d = Math.min(devicePixelRatio, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * d; canvas.height = h * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    if (!raf) loop();
  }).observe(canvas);
  new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen && !raf) loop(); }).observe(canvas);
  return () => { if (!raf) loop(); };
}

/* Hero particle network */
const mouse = { x: -999, y: -999 };
$('.hero').addEventListener('pointermove', e => {
  const r = $('#net').getBoundingClientRect();
  mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
});
const dots = Array.from({ length: innerWidth < 700 ? 35 : 80 }, () => ({
  x: Math.random(), y: Math.random(), vx: (Math.random() - 0.5) * 0.0006, vy: (Math.random() - 0.5) * 0.0006
}));
stage($('#net'), (c, w, h) => {
  dots.forEach((p, i) => {
    p.x += p.vx; p.y += p.vy;
    if (p.x < 0 || p.x > 1) p.vx *= -1;
    if (p.y < 0 || p.y > 1) p.vy *= -1;
    const x = p.x * w, y = p.y * h;
    c.fillStyle = 'rgba(174,0,0,.45)';
    c.beginPath(); c.arc(x, y, 2, 0, 7); c.fill();
    const near = dots.slice(i + 1).map(q => [q.x * w, q.y * h]);
    near.push([mouse.x, mouse.y]);
    near.forEach(([a, b]) => {
      const dist = Math.hypot(x - a, y - b);
      if (dist < 120) {
        c.strokeStyle = `rgba(174,0,0,${0.22 * (1 - dist / 120)})`;
        c.beginPath(); c.moveTo(x, y); c.lineTo(a, b); c.stroke();
      }
    });
  });
});

/* Interactive 3D icosahedron */
const t = (1 + Math.sqrt(5)) / 2;
const V = [[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]];
const F = [[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
let ax = 0.4, ay = 0.2, drag = null;
const gem = $('#gem');
function rotate([x, y, z]) {
  const y1 = y * Math.cos(ax) - z * Math.sin(ax), z1 = y * Math.sin(ax) + z * Math.cos(ax);
  return [x * Math.cos(ay) + z1 * Math.sin(ay), y1, -x * Math.sin(ay) + z1 * Math.cos(ay)];
}
const redraw = stage(gem, (c, w, h) => {
  if (!drag && !calm) { ay += 0.006; ax += 0.002; }
  const size = Math.min(w, h) * 0.2;
  const P = V.map(v => { const [x, y, z] = rotate(v), k = 6 / (6 - z); return [w / 2 + x * size * k, h / 2 + y * size * k, z]; });
  F.map(f => ({ f, z: f.reduce((s, i) => s + P[i][2], 0) / 3 }))
    .sort((a, b) => a.z - b.z)
    .forEach(({ f, z }) => {
      c.beginPath();
      f.forEach((i, n) => c[n ? 'lineTo' : 'moveTo'](P[i][0], P[i][1]));
      c.closePath();
      const light = 16 + (z + 1.8) * 11;
      c.fillStyle = `hsla(356,90%,${light}%,.82)`;
      c.strokeStyle = 'rgba(255,200,205,.55)';
      c.fill(); c.stroke();
    });
});
gem.onpointerdown = e => { drag = [e.clientX, e.clientY]; gem.setPointerCapture(e.pointerId); };
gem.onpointermove = e => {
  if (!drag) return;
  ay += (e.clientX - drag[0]) * 0.01; ax -= (e.clientY - drag[1]) * 0.01;
  drag = [e.clientX, e.clientY];
  redraw();
};
gem.onpointerup = gem.onpointercancel = () => drag = null;
