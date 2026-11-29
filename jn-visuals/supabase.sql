-- JN VISUALS: cola tudo isto no SQL Editor do Supabase e carrega em "Run".

create table public.feedbacks (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 60),
  game_date date not null,
  message text not null check (char_length(message) between 10 and 500),
  created_at timestamptz not null default now()
);
-- impede o mesmo nome com o mesmo texto
create unique index feedbacks_sem_duplicados on public.feedbacks (lower(name), lower(message));

-- limita envios (máx. 5 por minuto no total) e bloqueia datas futuras
create function public.feedback_regras() returns trigger language plpgsql as $$
begin
  if new.game_date > current_date then raise exception 'data_invalida'; end if;
  if (select count(*) from public.feedbacks where created_at > now() - interval '1 minute') >= 5 then
    raise exception 'rate_limit';
  end if;
  return new;
end $$;
create trigger feedback_regras before insert on public.feedbacks
  for each row execute function public.feedback_regras();

create table public.portfolio (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 80),
  description text check (char_length(description) <= 300),
  image_url text not null,
  created_at timestamptz not null default now()
);

-- segurança: quem pode fazer o quê
alter table public.feedbacks enable row level security;
alter table public.portfolio enable row level security;

create policy "todos leem feedbacks"   on public.feedbacks for select using (true);
create policy "todos enviam feedbacks" on public.feedbacks for insert to anon, authenticated with check (true);
create policy "admin apaga feedbacks"  on public.feedbacks for delete to authenticated using (true);

create policy "todos leem portfolio"   on public.portfolio for select using (true);
create policy "admin cria portfolio"   on public.portfolio for insert to authenticated with check (true);
create policy "admin edita portfolio"  on public.portfolio for update to authenticated using (true);
create policy "admin apaga portfolio"  on public.portfolio for delete to authenticated using (true);

-- imagens do portfólio
insert into storage.buckets (id, name, public) values ('portfolio', 'portfolio', true) on conflict do nothing;
create policy "admin envia imagens"  on storage.objects for insert to authenticated with check (bucket_id = 'portfolio');
create policy "admin edita imagens"  on storage.objects for update to authenticated using (bucket_id = 'portfolio');
create policy "admin apaga imagens"  on storage.objects for delete to authenticated using (bucket_id = 'portfolio');

-- atualização em tempo real dos feedbacks
alter publication supabase_realtime add table public.feedbacks;
