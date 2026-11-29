const $ = s => document.querySelector(s);
let editing = null;

function say(el, t, bad) { el.textContent = t; el.className = 'msg ' + (bad ? 'err' : 'ok'); }
function row(main, ...btns) {
  const r = document.createElement('div'); r.className = 'row';
  const d = document.createElement('div'); d.append(...main); r.append(d, ...btns); return r;
}
function button(label, fn, danger) {
  const b = document.createElement('button'); b.className = 'btn' + (danger ? ' danger' : ' ghost');
  b.textContent = label; b.onclick = fn; return b;
}

function show(on) { $('#login').hidden = on; $('#panel').hidden = !on; if (on) { loadPf(); loadFb(); } }
sb.auth.getSession().then(({ data }) => show(!!data.session));

$('#login').onsubmit = async e => {
  e.preventDefault();
  const { error } = await sb.auth.signInWithPassword({ email: $('#email').value.trim(), password: $('#pass').value });
  if (error) {
    const m = error.message || '';
    $('#lmsg').textContent = /invalid login/i.test(m) ? 'Email ou palavra-passe incorretos.'
      : /not confirmed/i.test(m) ? 'Este email ainda não está confirmado. No Supabase, confirma o utilizador.'
      : /api key|apikey|jwt/i.test(m) ? 'Chave do Supabase inválida. Confirma o js/config.js.'
      : /fetch|network/i.test(m) ? 'Não foi possível ligar ao Supabase. Confirma o SUPABASE_URL no js/config.js.'
      : 'Erro: ' + m;
  } else { $('#lmsg').textContent = ''; show(true); }
};
$('#logout').onclick = async () => { await sb.auth.signOut(); show(false); };
document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => {
  document.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('on', x === b));
  $('#tab-pf').hidden = b.dataset.tab !== 'pf'; $('#tab-fb').hidden = b.dataset.tab !== 'fb';
});

async function loadFb() {
  const { data, error } = await sb.from('feedbacks').select('*').order('created_at', { ascending: false });
  const box = $('#fb-admin');
  if (error) { box.textContent = 'Erro ao carregar.'; return; }
  if (!data.length) { box.innerHTML = '<p class="muted">Sem feedbacks.</p>'; return; }
  box.replaceChildren(...data.map(f => {
    const s = document.createElement('strong'); s.textContent = f.name;
    const p = document.createElement('p'); p.textContent = f.message;
    return row([s, ' (' + f.game_date + ')', p], button('Eliminar', async () => {
      if (!confirm('Eliminar este feedback?')) return;
      const { error } = await sb.from('feedbacks').delete().eq('id', f.id);
      if (error) alert('Não foi possível eliminar.'); else loadFb();
    }, 1));
  }));
}

function resetPf() { editing = null; $('#pf-form').reset(); $('#pf-title').textContent = 'Novo trabalho'; $('#pf-cancel').hidden = true; }
$('#pf-cancel').onclick = resetPf;

async function loadPf() {
  const { data, error } = await sb.from('portfolio').select('*').order('created_at', { ascending: false });
  const box = $('#pf-list');
  if (error) { box.textContent = 'Erro ao carregar.'; return; }
  if (!data.length) { box.innerHTML = '<p class="muted">Ainda não adicionaste trabalhos.</p>'; return; }
  box.replaceChildren(...data.map(w => {
    const img = document.createElement('img'); img.src = w.image_url; img.alt = '';
    const r = row([w.title], button('Editar', () => {
      editing = w; $('#pf-t').value = w.title; $('#pf-d').value = w.description || '';
      $('#pf-title').textContent = 'Editar trabalho'; $('#pf-cancel').hidden = false; scrollTo({ top: 0, behavior: 'smooth' });
    }), button('Eliminar', async () => {
      if (!confirm('Eliminar este trabalho?')) return;
      const { error } = await sb.from('portfolio').delete().eq('id', w.id);
      if (error) return alert('Não foi possível eliminar.');
      const path
