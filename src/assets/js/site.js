import '../css/site.css';

const root = document.documentElement;
const all = (q) => [...document.querySelectorAll(q)];
root.classList.add('motion');

// Fade sections in as they scroll into view.
const reveal = new IntersectionObserver((entries) => {
  entries.filter((e) => e.isIntersecting).forEach((e) => {
    e.target.classList.add('in');
    reveal.unobserve(e.target);
  });
}, { threshold: 0.12 });
all('.reveal').forEach((el) => reveal.observe(el));

// Progress bar, nav shadow and the active nav link.
const links = all('.links a');
const sections = links.map((a) => document.querySelector(a.hash));
const onScroll = () => {
  root.style.setProperty('--scroll', scrollY / (root.scrollHeight - innerHeight));
  root.classList.toggle('scrolled', scrollY > 12);
  const current = sections.filter((s) => s.getBoundingClientRect().top < innerHeight / 2).pop();
  links.forEach((a, i) => a.classList.toggle('on', sections[i] === current));
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Phones tilt towards the pointer; the hero chips drift with it.
all('[data-tilt]').forEach((el) => {
  el.addEventListener('pointermove', (e) => {
    const box = el.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - 0.5;
    const y = (e.clientY - box.top) / box.height - 0.5;
    el.style.cssText = `--ry:${x * 16}deg;--rx:${-y * 12}deg;--px:${x * 22}px;--py:${y * 22}px`;
  });
  el.addEventListener('pointerleave', () => { el.style.cssText = ''; });
});

// Cards light up under the pointer.
all('.glow').forEach((el) => el.addEventListener('pointermove', (e) => {
  const box = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${e.clientX - box.left}px`);
  el.style.setProperty('--my', `${e.clientY - box.top}px`);
}));

// App tour: tabs swap the phone screen and advance on their own until one is clicked.
const tabs = all('.tab');
const screens = all('.screens img');
const show = (n) => {
  tabs.forEach((t, i) => t.classList.toggle('on', i === n));
  screens.forEach((s, i) => s.classList.toggle('on', i === n));
};
const next = () => show((tabs.findIndex((t) => t.classList.contains('on')) + 1) % tabs.length);
const timer = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : setInterval(next, 6000);
tabs.forEach((t, i) => t.addEventListener('click', () => { clearInterval(timer); show(i); }));
