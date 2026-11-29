window.addEventListener('error', e => { const l = document.getElementById('lmsg'); if (l) l.textContent = 'Erro no site: ' + e.message; });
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
  const { error } = await sb.auth.signInWithPassword({ email: $('#email').value, password: $('#pass').value });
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
      const { data, error } = await sb.from('feedbacks').delete().eq('id', f.id).select();
      if (error || !data || !data.length) alert('Não foi possível eliminar: sem permissão. Corre o SQL de correção no Supabase e faz login outra vez.'); else loadFb();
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
    const isV = /\.(mp4|webm|mov|m4v)(\?|$)/i.test(w.image_url);
    const img = document.createElement(isV ? 'video' : 'img'); img.src = w.image_url; if (isV) { img.muted = true; img.preload = 'metadata'; } else img.alt = '';
    const r = row([w.title], button('Editar', () => {
      editing = w; $('#pf-t').value = w.title; $('#pf-d').value = w.description || '';
      $('#pf-title').textContent = 'Editar trabalho'; $('#pf-cancel').hidden = false; scrollTo({ top: 0, behavior: 'smooth' });
    }), button('Eliminar', async () => {
      if (!confirm('Eliminar este trabalho?')) return;
      const { data, error } = await sb.from('portfolio').delete().eq('id', w.id).select();
      if (error || !data || !data.length) return alert('Não foi possível eliminar: sem permissão. Corre o SQL de correção no Supabase e faz login outra vez.');
      const path = w.image_url.split('/portfolio/')[1];
      if (path) await sb.storage.from('portfolio').remove([decodeURIComponent(path)]);
      loadPf();
    }, 1));
    r.prepend(img); return r;
  }));
}

$('#pf-form').onsubmit = async e => {
  e.preventDefault();
  const m = $('#pf-msg'), file = $('#pf-f').files[0], title = $('#pf-t').value.trim(), description = $('#pf-d').value.trim();
  if (!title) return say(m, 'Escreve um título.', 1);
  if (!editing && !file) return say(m, 'Escolhe uma foto ou um vídeo.', 1);
  if (file && file.type.startsWith('video/') && file.size > 50 * 1024 * 1024) return say(m, 'O vídeo deve ter no máximo 50 MB.', 1);
  if (file && file.type.startsWith('image/') && file.size > 10 * 1024 * 1024) return say(m, 'A foto deve ter no máximo 10 MB.', 1);
  let image_url = editing && editing.image_url;
  if (file) {
    const path = Date.now() + '-' + file.name.replace(/[^\w.-]/g, '_');
    const up = await sb.storage.from('portfolio').upload(path, file);
    if (up.error) return say(m, 'Não foi possível enviar o ficheiro.', 1);
    image_url = sb.storage.from('portfolio').getPublicUrl(path).data.publicUrl;
  }
  const q = editing ? sb.from('portfolio').update({ title, description, image_url }).eq('id', editing.id)
                    : sb.from('portfolio').insert({ title, description, image_url });
  const { error } = await q;
  if (error) return say(m, 'Não foi possível guardar.', 1);
  say(m, 'Trabalho guardado.'); resetPf(); loadPf();
};
