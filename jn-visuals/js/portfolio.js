// Contactos e rodapé
document.getElementById('year').textContent = new Date().getFullYear();
document.getElementById('btn-wa').href = 'https://wa.me/' + String(CONFIG.WHATSAPP).replace(/\D/g, '');
const ig = String(CONFIG.INSTAGRAM).trim();
document.getElementById('btn-ig').href = /^https?:\/\//.test(ig) ? ig : 'https://instagram.com/' + ig.replace(/^@/, '');

// Portfólio (os trabalhos vêm da base de dados; adiciona-os em admin.html)
(async () => {
  const grid = document.getElementById('pf-grid');
  const { data, error } = await sb.from('portfolio').select('*').order('created_at', { ascending: false });
  if (error) { grid.textContent = 'Não foi possível carregar o portfólio.'; return; }
  if (!data.length) { grid.innerHTML = '<p class="muted">Os primeiros trabalhos vão aparecer aqui em breve.</p>'; return; }
  grid.replaceChildren(...data.map(w => {
    const el = document.createElement('article'); el.className = 'work'; el.tabIndex = 0;
    const img = document.createElement('img'); img.src = w.image_url; img.alt = w.title; img.loading = 'lazy';
    const d = document.createElement('div');
    const h = document.createElement('h3'); h.textContent = w.title;
    const p = document.createElement('p'); p.textContent = w.description || '';
    d.append(h, p); el.append(img, d); return el;
  }));
  const hv = document.getElementById('hero-visual');
  data.slice(0, 3).forEach(w => { const i = document.createElement('img'); i.src = w.image_url; i.alt = ''; hv.append(i); });
})();
