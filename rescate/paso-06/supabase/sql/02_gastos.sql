-- Crear la tabla de gastos.
-- Pega todo este texto en Supabase → SQL Editor → Run.
-- Se ejecuta una sola vez. Si dice «already exists», ya está creada: sigue adelante.

create table public.gastos (
  id         uuid primary key default gen_random_uuid(),
  dueno_id   uuid not null default auth.uid() references auth.users (id) on delete cascade,
  negocio    text not null,
  fecha      date not null,
  total      numeric(14, 2) not null check (total > 0),
  categoria  text not null,
  creado_en  timestamptz not null default now()
);

revoke all on public.gastos from anon, authenticated;
grant select, insert, update, delete on public.gastos to authenticated;

-- Reglas: cada persona ve, crea, cambia y borra solo sus propios gastos.
alter table public.gastos enable row level security;
create policy "ver mis gastos" on public.gastos for select to authenticated using (dueno_id = (select auth.uid()));
create policy "crear mis gastos" on public.gastos for insert to authenticated with check (dueno_id = (select auth.uid()));
create policy "editar mis gastos" on public.gastos for update to authenticated using (dueno_id = (select auth.uid())) with check (dueno_id = (select auth.uid()));
create policy "borrar mis gastos" on public.gastos for delete to authenticated using (dueno_id = (select auth.uid()));
