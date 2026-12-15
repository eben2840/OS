import '../css/site.css';
import '../css/beta.css';
import { API, HEADERS, AREAS, esc } from './beta-areas.js';

const form = document.querySelector('#feedback');
const DRAFT = 'osu-beta-draft';
const stars = (name) => `<div class="stars" data-name="${name}">${[1, 2, 3, 4, 5].map((n) =>
  `<button type="button" data-value="${n}" aria-label="${n} out of 5">★</button>`).join('')}<span></span></div>`;
const WORDS = ['', 'Poor', 'Needs work', 'Okay', 'Good', 'Excellent'];

document.querySelector('#areas').innerHTML = AREAS.map(([id, title, hint], i) => `
  <section class="card">
    <small>${i + 1} of ${AREAS.length}</small>
    <h3>${esc(title)}</h3>
    <p>${esc(hint)}</p>
    ${stars(id)}
    <textarea name="comment-${id}" rows="2" maxlength="2000" placeholder="What worked? What didn't? (optional)"></textarea>
  </section>`).join('');
document.querySelector('#overall').innerHTML = stars('overall');

const ratings = {};
const paint = (box, value) => {
  box.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.value <= value));
  box.querySelector('span').textContent = WORDS[value] || '';
};
const count = () => {
  const done = AREAS.filter(([id]) => ratings[id]).length;
  document.querySelector('#count').textContent = `${done} of ${AREAS.length} rated`;
  document.querySelector('#bar').style.width = `${(done / AREAS.length) * 100}%`;
};
const save = () => localStorage.setItem(DRAFT, JSON.stringify({ ratings, fields: Object.fromEntries(new FormData(form)) }));

// Tap a star to rate; tap the same star again to clear it.
form.addEventListener('click', (e) => {
  const star = e.target.closest('.stars button');
  if (!star) return;
  const box = star.parentElement;
  const value = ratings[box.dataset.name] === +star.dataset.value ? 0 : +star.dataset.value;
  ratings[box.dataset.name] = value;
  paint(box, value);
  count();
  save();
});
form.addEventListener('input', save);

// Bring back anything typed before the page was closed.
const draft = JSON.parse(localStorage.getItem(DRAFT) || '{}');
Object.entries(draft.fields || {}).forEach(([name, value]) => {
  const field = form.elements[name];
  if (field) field.value = value;
});
Object.entries(draft.ratings || {}).forEach(([name, value]) => {
  const box = form.querySelector(`.stars[data-name="${name}"]`);
  if (box) { ratings[name] = value; paint(box, value); }
});
count();

const pick = (prefix) => Object.fromEntries(AREAS.map(([id]) => [id, prefix(id)]).filter(([, v]) => v));

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const note = document.querySelector('#note');
  const data = new FormData(form);
  if (!ratings.overall) {
    note.textContent = 'Please give an overall rating before sending.';
    document.querySelector('#overall').scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  const button = form.querySelector('[type=submit]');
  button.disabled = true;
  note.textContent = 'Sending…';
  const text = (name) => data.get(name).trim() || null;
  const response = await fetch(`${API}/beta_feedback`, {
    method: 'POST',
    headers: HEADERS,
    body: JSON.stringify({
      name: text('name'), email: text('email'), device: [data.get('platform'), text('model')].filter(Boolean).join(' · ') || null,
      ratings: pick((id) => ratings[id]), comments: pick((id) => data.get(`comment-${id}`).trim()),
      overall: ratings.overall, recommend: data.get('recommend'), bugs: text('bugs'), wishes: text('wishes'),
    }),
  }).catch(() => null);
  if (!response?.ok) {
    button.disabled = false;
    note.textContent = 'That didn’t send. Check your connection and try again; your answers are still here.';
    return;
  }
  localStorage.removeItem(DRAFT);
  document.body.classList.add('sent');
  scrollTo({ top: 0 });
});
