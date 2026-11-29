const list = document.getElementById('fb-list'), countEl = document.getElementById('fb-count'),
      form = document.getElementById('fb-form'), msg = document.getElementById('fb-msg'),
      more = document.getElementById('fb-more'), txt = document.getElementById('fb-text'),
      chars = document.getElementById('fb-chars');
let all = [], shown = 6, shownCount = 0, firstRender = true;
const rtf = new Intl.RelativeTimeFormat('pt-PT', { numeric: 'auto' });

function say(t, bad) { msg.textContent = t; msg.className = bad ? 'err' : 'ok'; }
function initials(n) { return n.trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase(); }
function hue(n) { let h = 0; for (const c of n) h = (h * 31 + c.charCodeAt(0)) % 50; return 205 + h; }
function ago(iso) {
  const d = (new Date(iso) - Date.now()) / 1000;
  for (const [k, s] of [['year', 31536000], ['month', 2592000], ['day', 86400], ['hour', 3600], ['minute', 60]])
    if (Math.abs(d) >= s) return rtf.format(Math.round(d / s), k);
  return 'agora mesmo';
}
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

function card(f, i) {
  const isNew = Date.now() - new Date(f.created_at) < 48 * 3600 * 1000;
  const a = el('article', 'fb' + (isNew ? ' isnew' : '')); a.style.setProperty('--i', firstRender ? i : 0);
  if (isNew) a.append(el('span', 'new', 'NOVO'));
  const q = el('blockquote', '', f.message);
  const foot = document.createElement('footer');
  const av = el('div', 'av', initials(f.name)); av.style.setProperty('--h', hue(f.name));
  const w = el('div'); w.append(el('div', 'who', f.name));
  const meta = el('div', 'meta');
  meta.append(el('span', 'chip', 'Jogo de ' + new Date(f.game_date + 'T00:00:00').toLocaleDateString('pt-PT', { day: 'numeric', month: 'short', year: 'numeric' })),
              el('span', '', 'Publicado ' + ago(f.created_at)));
  w.append(meta); foot.append(av, w); a.append(q, foot); return a;
}

function countTo(n) {
  const s = shownCount, t0 = performance.now(); shownCount = n;
  if (s === n || matchMedia('(prefers-reduced-motion:reduce)').matches) { countEl.textContent = n; return; }
  const step = t => { const p = Math.min((t - t0) / 1000, 1); countEl.textContent = Math.round(s + (n - s) * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

function render() {
  if (!all.length) { list.innerHTML = '<p class="muted">Ainda não há feedbacks. Sê o primeiro a deixar o teu.</p>'; more.hidden = true; return; }
  list.replaceChildren(...all.slice(0, shown).map(card));
  firstRender = false;
  more.hidden = shown >= all.length;
  more.textContent = 'Ver mais feedbacks (' + (all.length - shown) + ')';
}

async function load() {
  const { data, error, count } = await sb.from('feedbacks').select('*', { count: 'exact' }).order('created_at', { ascending: false });
  if (error) { list.textContent = 'Não foi possível carregar os feedbacks.'; return; }
  all = data; countTo(count); render();
}

more.addEventListener('click', () => { shown += 6; render(); });
txt.addEventListener('input', () => { chars.textContent = txt.value.length + ' / 500'; });

form.addEventListener('submit', async e => {
  e.preventDefault();
  const f = new FormData(form);
  if (f.get('website')) return; // campo-armadilha para robôs
  const name = f.get('name').trim(), game_date = f.get('game_date'), message = f.get('message').trim();
  const today = new Date().toISOString().slice(0, 10);
  if (name.length < 2 || name.length > 60) return say('O nome deve ter entre 2 e 60 caracteres.', 1);
  if (!game_date || game_date > today) return say('Escolhe a data do jogo. Não pode ser no futuro.', 1);
  if (message.length < 10 || message.length > 500) return say('O feedback deve ter entre 10 e 500 caracteres.', 1);
  if (Date.now() - (+localStorage.getItem('fb_last') || 0) < 60000) return say('Espera um minuto antes de enviar outro feedback.', 1);
  const btn = form.querySelector('button'); btn.disabled = true;
  const { error } = await sb.from('feedbacks').insert({ name, game_date, message });
  btn.disabled = false;
  if (error) {
    if (error.code === '23505') return say('Este feedback já foi enviado.', 1);
    if (/rate_limit/.test(error.message)) return say('Há muitos envios de momento. Tenta daqui a pouco.', 1);
    return say('Não foi possível enviar. Tenta novamente.', 1);
  }
  localStorage.setItem('fb_last', Date.now()); form.reset(); chars.textContent = '0 / 500';
  firstRender = true; say('Feedback enviado. Obrigado!'); load();
});

load();
// Atualiza sozinho quando alguém publica ou o admin apaga
sb.channel('fb').on('postgres_changes', { event: '*', schema: 'public', table: 'feedbacks' }, load).subscribe();
