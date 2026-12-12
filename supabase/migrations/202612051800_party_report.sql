-- Página de cada festa (/intermediacao/<id>): "Como foi", com a nota da pista daquela festa.
-- Mesmas regras de voto válido do ranking e das resenhas: voto aprovado, e-mail confirmado, festa que já aconteceu
-- e DJ que estava no line-up. Conta o último voto de cada pessoa para cada DJ.
begin;
create or replace function public.brb_party_report(party_id text) returns jsonb
language sql stable security definer set search_path='' as $$
 with valid as (
  select s.identity,s.payload,s.created_at
  from brb_private.submissions s join auth.users u on u.id::text=s.identity
  where s.kind='vote' and s.status='approved' and s.payload->>'party'=brb_party_report.party_id
   and s.payload->>'user_id'=u.id::text and u.email_confirmed_at is not null
   and exists(select 1 from brb_private.event_catalog e where e.id=brb_party_report.party_id and e.event_date<=current_date and e.lineup ? (s.payload->>'dj'))
 ), latest as (
  select distinct on (identity,payload->>'dj') identity,payload,created_at from valid order by identity,payload->>'dj',created_at desc
 ), n as (
  select identity,payload->>'dj' dj,payload->>'nick' nick,btrim(coalesce(payload->>'comment','')) txt,created_at,
   (payload->'notas'->>'som')::numeric som,(payload->'notas'->>'harmonia')::numeric harmonia,
   (payload->'notas'->>'energia')::numeric energia,(payload->'notas'->>'sofisticacao')::numeric sofisticacao
  from latest
 )
 select jsonb_build_object(
  'votantes',(select count(distinct identity) from n),
  'votos',(select count(*) from n),
  'nota',(select round(avg((som+harmonia+energia+sofisticacao)/4),2) from n),
  'criterios',(select jsonb_build_object('som',round(avg(som),2),'harmonia',round(avg(harmonia),2),'energia',round(avg(energia),2),'sofisticacao',round(avg(sofisticacao),2)) from n),
  'djs',coalesce((select jsonb_agg(x order by (x->>'nota')::numeric desc) from (
    select jsonb_build_object('dj',dj,'votos',count(*),'nota',round(avg((som+harmonia+energia+sofisticacao)/4),2)) x from n group by dj) t),'[]'::jsonb),
  'resenhas',coalesce((select jsonb_agg(jsonb_build_object('nick',r.nick,'dj',r.dj,'texto',r.txt,'nota',round((r.som+r.harmonia+r.energia+r.sofisticacao)/4,1),'at',r.created_at) order by r.created_at desc)
    from (select * from n where length(txt)>0 order by created_at desc limit 30) r),'[]'::jsonb)
 );
$$;
revoke all on function public.brb_party_report(text) from public;
grant execute on function public.brb_party_report(text) to anon,authenticated;

-- Spotted dentro da avaliação (decisão do Lucas, 05/12/2026): a foto postada ao avaliar um DJ vira post do Spotted
-- (mesmos 5 giros de sempre, pelo gatilho points_post) e fica ligada à festa pelo party_id, para aparecer na página dela.
alter table brb_private.posts add column if not exists party_id text;
create index if not exists posts_party_id on brb_private.posts(party_id) where party_id is not null;

-- liga o post recém-criado à festa: só o dono, só nos primeiros 15 minutos e só para festa que já aconteceu
create or replace function public.brb_post_party(post_id text, party_id text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid();
begin
 if u is null then raise exception 'Entre na sua conta.';end if;
 if not exists(select 1 from brb_private.event_catalog e where e.id=brb_post_party.party_id and e.event_date<=current_date) then raise exception 'Festa não encontrada.';end if;
 update brb_private.posts p set party_id=brb_post_party.party_id
  where p.id=brb_post_party.post_id and p.owner=u and p.party_id is null and p.created_at>now()-interval '15 minutes';
 if not found then raise exception 'Não foi possível ligar a foto à festa.';end if;
 return jsonb_build_object('ok',true);
end $$;
revoke all on function public.brb_post_party(text,text) from public,anon;
grant execute on function public.brb_post_party(text,text) to authenticated;

-- fotos da festa, para a página /intermediacao/<id>: só posts publicados e com foto; anônimo não mostra o @
create or replace function public.brb_party_photos(party_id text) returns jsonb
language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(x order by ts desc),'[]'::jsonb) from (
  select jsonb_build_object('id',p.id,'img',p.img,'texto',p.body,'nick',case when p.anon then null else pr.nick end,'at',p.created_at) x,p.created_at ts
  from brb_private.posts p left join brb_private.profiles pr on pr.user_id=p.owner
  where p.party_id=brb_party_photos.party_id and p.status='published' and p.img<>''
  order by p.created_at desc limit 40
 ) t;
$$;
revoke all on function public.brb_party_photos(text) from public;
grant execute on function public.brb_party_photos(text) to anon,authenticated;
commit;
