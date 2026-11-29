// Limpa espaços e barras a mais no URL e na chave
const sb = supabase.createClient(
  String(CONFIG.SUPABASE_URL).trim().replace(/\/+$/, ''),
  String(CONFIG.SUPABASE_ANON_KEY).trim()
);
