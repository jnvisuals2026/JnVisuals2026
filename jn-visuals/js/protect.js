// Trava básica contra "Inspecionar" (dissuasão; não substitui a segurança da base de dados)
(() => {
  const block = e => e.preventDefault();
  document.addEventListener('contextmenu', block);            // botão direito
  document.addEventListener('dragstart', e => { if (e.target.tagName === 'IMG') block(e); }); // arrastar imagens
  document.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (
      e.key === 'F12' ||
      (e.ctrlKey && e.shiftKey && ['i', 'j', 'c', 'k'].includes(k)) || // Ctrl+Shift+I/J/C/K
      (e.metaKey && e.altKey && ['i', 'j', 'c', 'u'].includes(k)) ||   // Mac: Cmd+Alt+I/J/C/U
      (e.ctrlKey && ['u', 's'].includes(k))                            // ver código-fonte / guardar página
    ) block(e);
  });
})();
