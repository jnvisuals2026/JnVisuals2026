const list = document.getElementById('fb-list'), countEl = document.getElementById('fb-count'),
      form = document.getElementById('fb-form'), msg = document.getElementById('fb-msg');

function say(t, bad) { msg.textContent = t; msg.className = bad ? 'err' : 'ok'; }

function card(f) {
  const a = document.createElement('article'); a.className = 'card fb';
  const h = document.createElement('h3'); h.textContent = f.name;
  const t = document.createElement('time');
  t.textContent = 'Jogo de ' + new Date(f.game_date + 'T00:00:00').toLocaleDateString('pt-PT');
  const p = document.createElement('p'); p.textContent = f.message;
  a.append(h, t, p); return a;
}

async function load() {
  const { data, error, count } = await sb.from('feedbacks').select('*', { count: 'exact' })
    .order('created_at', { ascending: false });
  if (error) { list.textContent = 'Não foi possível carregar os feedbacks.'; return; }
  countEl.textContent = count;
  if (!data.length) { list.innerHTML = '<p class="muted">Ainda não há feedbacks. Sê o primeiro a deixar o teu.</p>'; return; }
  list.replaceChildren(...data.map(card));
}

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
  localStorage.setItem('fb_last', Date.now()); form.reset();
  say('Feedback enviado. Obrigado!'); load();
});

load();
// Atualiza sozinho quando alguém publica ou o admin apaga
sb.channel('fb').on('postgres_changes', { event: '*', schema: 'public', table: 'feedbacks' }, load).subscribe();
