import '../css/site.css';
import '../css/beta.css';
import { API, HEADERS, AREAS, esc } from './beta-areas.js';

const gate = document.querySelector('#gate');
const out = document.querySelector('#results');
const avg = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);
const one = (n) => n.toFixed(1);
const date = (iso) => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
const who = (r) => esc(r.name || r.email);

const areaRow = (rows) => ([id, title]) => {
  const rated = rows.filter((r) => r.ratings[id]);
  const notes = rows.filter((r) => r.comments[id]);
  return { id, title, score: avg(rated.map((r) => r.ratings[id])), votes: rated.length, notes };
};

const areaHtml = (a) => `
  <details class="area">
    <summary>
      <b>${esc(a.title)}</b>
      <span class="meter"><i style="width:${a.score * 20}%"></i></span>
      <strong>${a.votes ? one(a.score) : '–'}</strong>
      <em>${a.votes} rating${a.votes === 1 ? '' : 's'} · ${a.notes.length} comment${a.notes.length === 1 ? '' : 's'}</em>
    </summary>
    ${a.notes.map((r) => `<blockquote>${esc(r.comments[a.id])}<cite>${who(r)} · ${r.ratings[a.id] || '–'}★</cite></blockquote>`).join('') || '<p class="none">No comments yet.</p>'}
  </details>`;

const quotes = (rows, field) => rows.filter((r) => r[field])
  .map((r) => `<blockquote>${esc(r[field])}<cite>${who(r)} · ${esc(r.device || 'device not given')}</cite></blockquote>`).join('') || '<p class="none">Nothing yet.</p>';

const render = (rows) => {
  const areas = AREAS.map(areaRow(rows)).sort((a, b) => (a.votes ? a.score : 9) - (b.votes ? b.score : 9));
  const yes = rows.filter((r) => r.recommend === 'yes').length;
  out.innerHTML = `
    <div class="tiles">
      <div><b>${rows.length}</b><span>responses</span></div>
      <div><b>${rows.length ? one(avg(rows.map((r) => r.overall))) : '–'}</b><span>overall rating out of 5</span></div>
      <div><b>${rows.length ? Math.round((yes / rows.length) * 100) : 0}%</b><span>would recommend</span></div>
    </div>
    <h2>Average by area</h2>
    <p class="lead">Lowest rated first. Tap an area to read its comments.</p>
    <div class="areas">${areas.map(areaHtml).join('')}</div>
    <h2>Bugs reported</h2>${quotes(rows, 'bugs')}
    <h2>Wishes and ideas</h2>${quotes(rows, 'wishes')}
    <h2>Everyone who responded</h2>
    <div class="table"><table>
      <tr><th>Name</th><th>Email</th><th>Device</th><th>Overall</th><th>Recommend</th><th>Date</th></tr>
      ${rows.map((r) => `<tr><td>${esc(r.name || '–')}</td><td>${esc(r.email)}</td><td>${esc(r.device || '–')}</td><td>${r.overall}★</td><td>${esc(r.recommend || '–')}</td><td>${date(r.created_at)}</td></tr>`).join('')}
    </table></div>`;
};

const load = async (passcode) => {
  const note = document.querySelector('#note');
  note.textContent = 'Loading…';
  const response = await fetch(`${API}/rpc/beta_feedback_results`, { method: 'POST', headers: HEADERS, body: JSON.stringify({ passcode }) }).catch(() => null);
  if (!response?.ok) {
    sessionStorage.removeItem('osu-beta-pass');
    note.textContent = response ? 'Wrong passcode.' : 'Could not reach the server. Try again.';
    return;
  }
  sessionStorage.setItem('osu-beta-pass', passcode);
  gate.hidden = true;
  note.textContent = '';
  render(await response.json());
};

gate.addEventListener('submit', (e) => { e.preventDefault(); load(gate.elements.passcode.value.trim()); });
if (sessionStorage.getItem('osu-beta-pass')) load(sessionStorage.getItem('osu-beta-pass'));
