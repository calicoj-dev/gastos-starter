-- Guardar la foto de cada recibo.
-- Pega todo este texto en Supabase → SQL Editor → Run.
-- Se ejecuta una sola vez. Si dice «already exists», ya está creado: sigue adelante.

alter table public.gastos add column recibo text;

-- Espacio privado para las fotos: solo JPG, 4 MB como máximo.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('recibos', 'recibos', false, 4194304, array['image/jpeg']);

-- Reglas: cada persona tiene su propia carpeta y solo usa la suya.
create policy "ver mis recibos" on storage.objects for select to authenticated
  using (bucket_id = 'recibos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "subir mis recibos" on storage.objects for insert to authenticated
  with check (bucket_id = 'recibos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "borrar mis recibos" on storage.objects for delete to authenticated
  using (bucket_id = 'recibos' and (storage.foldername(name))[1] = (select auth.uid())::text);
