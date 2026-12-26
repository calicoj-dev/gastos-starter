-- Paso 5: crear la tabla de perfiles.
-- Pega todo este texto en Supabase → SQL Editor → Run.
-- Se ejecuta una sola vez. Si dice «already exists», la tabla ya está creada: sigue adelante.

create table public.perfiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  nombre     text not null default '',
  creado_en  timestamptz not null default now()
);

-- Permisos: con la sesión iniciada se puede leer, y cambiar solo el nombre.
revoke all on public.perfiles from anon, authenticated;
grant select on public.perfiles to authenticated;
grant update (nombre) on public.perfiles to authenticated;

-- Reglas: cada persona ve y cambia únicamente su perfil.
alter table public.perfiles enable row level security;
create policy "ver mi perfil" on public.perfiles for select to authenticated using (id = (select auth.uid()));
create policy "editar mi perfil" on public.perfiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Cada cuenta nueva recibe su perfil automáticamente.
create function public.crear_perfil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfiles (id, nombre)
  values (new.id, coalesce(nullif(new.raw_user_meta_data ->> 'nombre', ''), split_part(coalesce(new.email, ''), '@', 1)));
  return new;
end;
$$;

create trigger al_crear_cuenta after insert on auth.users
  for each row execute function public.crear_perfil();

-- Perfiles para las cuentas que ya existían.
insert into public.perfiles (id, nombre)
select id, coalesce(nullif(raw_user_meta_data ->> 'nombre', ''), split_part(coalesce(email, ''), '@', 1)) from auth.users;
