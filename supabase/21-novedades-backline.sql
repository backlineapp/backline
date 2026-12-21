-- backline — «Novedades de Backline» también para fans (solo si lo eligen).
--
-- Se pega ENTERO en Supabase > SQL Editor > New query > Run.
-- Se puede volver a ejecutar sin miedo.
--
--   · suscripciones.novedades -> este móvil quiere recibir los comunicados de
--     Backline aunque no gestione ninguna ficha. Empieza apagado: solo se
--     enciende si la persona marca la casilla en el recuadro de avisos.
--   · avisos_novedades(endpoint, auth, si) -> la app enciende o apaga la
--     casilla. Hace falta la dirección y la clave de ese móvil.
--   · avisos_preparar_comunicados -> ahora avisa a los móviles de quienes
--     gestionan una ficha Y a los que marcaron la casilla (uno por móvil).

alter table public.suscripciones
  add column if not exists novedades boolean not null default false;

create or replace function public.avisos_novedades(p_endpoint text, p_auth text, p_si boolean)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.suscripciones set novedades = coalesce(p_si, false)
  where endpoint = p_endpoint and auth = p_auth;
  return found;
end;
$$;

revoke all on function public.avisos_novedades(text, text, boolean) from public, anon, authenticated;
grant execute on function public.avisos_novedades(text, text, boolean) to anon, authenticated;

create or replace function public.avisos_preparar_comunicados()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  ahora timestamp := now() at time zone 'Europe/Madrid';
  vacio jsonb := jsonb_build_object('comunicados', '[]'::jsonb, 'suscripciones', '[]'::jsonb);
  ids uuid[];
  coms jsonb;
  subs jsonb;
begin
  -- Nada entre las 23:00 y las 9:00 (hora de Madrid).
  if extract(hour from ahora) < 9 or extract(hour from ahora) >= 23 then
    return vacio;
  end if;

  if not pg_try_advisory_xact_lock(hashtext('backline-avisos-comunicados')) then
    return vacio;
  end if;

  delete from public.avisos_comunicados where enviado < now() - interval '30 days';

  select array_agg(comunicado_id) into ids
  from public.avisos_comunicados
  where enviado is null;

  if ids is null then
    return vacio;
  end if;

  select jsonb_agg(jsonb_build_object('id', c.id, 'titulo', c.titulo, 'texto', c.texto) order by c.creado)
  into coms
  from public.comunicados c
  where c.id = any (ids);

  -- Móviles de quienes gestionan alguna ficha y de quienes marcaron
  -- «Novedades de Backline» (no los del administrador).
  select jsonb_agg(jsonb_build_object('endpoint', x.endpoint, 'p256dh', x.p256dh, 'auth', x.auth))
  into subs
  from public.suscripciones x
  where not x.admin
    and (x.novedades or x.usuario in (select m.usuario from public.miembros m));

  update public.avisos_comunicados set enviado = now()
  where comunicado_id = any (ids) and enviado is null;

  if coms is null or subs is null then
    return vacio;
  end if;

  return jsonb_build_object('comunicados', coms, 'suscripciones', subs);
end;
$$;

revoke all on function public.avisos_preparar_comunicados() from public, anon, authenticated;
grant execute on function public.avisos_preparar_comunicados() to service_role;
