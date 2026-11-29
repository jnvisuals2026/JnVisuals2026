// Contactos e rodapé
document.getElementById('year').textContent = new Date().getFullYear();
document.getElementById('btn-wa').href = 'https://wa.me/' + String(CONFIG.WHATSAPP).replace(/\D/g, '');
const ig = String(CONFIG.INSTAGRAM).trim();
document.getElementById('btn-ig').href = /^https?:\/\//.test(ig) ? ig : 'https://instagram.com/' + ig.replace(/^@/, '');

const isVideo = u => /\.(mp4|webm|mov|m4v)(\?|$)/i.test(u);

// Portfólio (fotos e vídeos vêm da base de dados; adiciona-os em admin.html)
(async () => {
  const grid = document.getElementById('pf-grid');
  const { data, error } = await sb.from('portfolio').select('*').order('created_at', { ascending: false });
  if (error) { grid.textContent = 'Não foi possível carregar o portfólio.'; return; }
  if (!data.length) { grid.innerHTML = '<p class="muted">Os primeiros trabalhos vão aparecer aqui em breve.</p>'; return; }
  grid.replaceChildren(...data.map(w => {
    const el = document.createElement('article'); el.className = 'work'; el.tabIndex = 0;
    let m;
    if (isVideo(w.image_url)) {
      m = document.createElement('video'); m.src = w.image_url; m.muted = true; m.loop = true; m.playsInline = true; m.preload = 'metadata';
      m.setAttribute('aria-label', w.title);
      const play = () => m.play().catch(() => {});
      el.addEventListener('mouseenter', play); el.addEventListener('mouseleave', () => m.pause());
      el.addEventListener('click', () => (m.paused ? play() : m.pause()));
      const tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = 'VÍDEO'; el.append(tag);
    } else {
      m = document.createElement('img'); m.src = w.image_url; m.alt = w.title; m.loading = 'lazy';
    }
    const d = document.createElement('div');
    const h = document.createElement('h3'); h.textContent = w.title;
    const p = document.createElement('p'); p.textContent = w.description || '';
    d.append(h, p); el.prepend(m); el.append(d); return el;
  }));
  const hv = document.getElementById('hero-visual');
  data.filter(w => !isVideo(w.image_url)).slice(0, 3).forEach(w => { const i = document.createElement('img'); i.src = w.image_url; i.alt = ''; hv.append(i); });
})();
