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

// Progress bar, header colour and the active nav link.
const links = all('.links a');
const sections = links.map((a) => document.querySelector(a.hash));
// Headings sharpen word by word as they scroll up the screen.
const blurs = all('.blur').map((el) => {
  [...el.childNodes].forEach((n) => {
    if (n.nodeType !== 3) return n.classList.add('w');
    n.replaceWith(...n.textContent.split(/(\s+)/).map((t) => (t.trim()
      ? Object.assign(document.createElement('span'), { className: 'w', textContent: t }) : t)));
  });
  return [el, [...el.querySelectorAll('.w')]];
});
const sharpen = ([el, words]) => {
  const done = (innerHeight * 0.92 - el.getBoundingClientRect().top) / (innerHeight * 0.42);
  words.forEach((w, i) => w.classList.toggle('on', i / words.length < done));
};

// The photo strip slides sideways as the page scrolls past it.
const strip = document.querySelector('.strip');
const slide = () => {
  const box = strip.parentElement.getBoundingClientRect();
  const done = Math.min(1, Math.max(0, (innerHeight - box.top) / (innerHeight + box.height)));
  strip.style.setProperty('--shift', `${-done * Math.max(0, strip.scrollWidth - innerWidth)}px`);
};

const hero = document.querySelector('.hero');
const onScroll = () => {
  root.style.setProperty('--scroll', scrollY / (root.scrollHeight - innerHeight));
  root.classList.toggle('scrolled', scrollY > (hero ? hero.offsetHeight - 70 : 12));
  blurs.forEach(sharpen);
  if (strip) slide();
  const current = sections.filter((s) => s.getBoundingClientRect().top < innerHeight / 2).pop();
  links.forEach((a, i) => a.classList.toggle('on', sections[i] === current));
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// The phone tilts towards the pointer.
all('[data-tilt]').forEach((el) => {
  el.addEventListener('pointermove', (e) => {
    const box = el.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - 0.5;
    const y = (e.clientY - box.top) / box.height - 0.5;
    el.style.cssText = `--ry:${x * 16}deg;--rx:${-y * 12}deg`;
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
