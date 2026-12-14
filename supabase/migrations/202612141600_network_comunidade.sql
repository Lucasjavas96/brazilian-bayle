-- Comunidade BB Network (/network): resenhas e fotos por festa, e o espaço dos DJs (release, set, música, troca de ideia, collab).
-- Qualquer conta logada com @ do Instagram publica (decisão do Lucas, 14/12/2026). Três denúncias distintas mandam o post para revisão;
-- o owner aprova ou apaga. Só tabelas novas em brb_private, nada preexistente é alterado.
begin;

create table brb_private.nw_posts(
 id uuid primary key default gen_random_uuid(),
 owner uuid not null references auth.users(id) on delete cascade,
 espaco text not null check(espaco in ('festa','djs')),
 festa text check(festa is null or festa ~ '^[A-Za-z0-9._-]{3,120}$'),
 tipo text not null check(tipo in ('resenha','fotos','release','set','musica','ideia','collab')),
 titulo text not null default '' check(length(titulo)<=90),
 texto text not null default '' check(length(texto)<=900),
 link text not null default '' check(length(link)<=300),
 fotos jsonb not null default '[]'::jsonb,
 nota int check(nota between 1 and 5),
 status text not null default 'published' check(status in ('published','review','hidden')),
 created_at timestamptz not null default now(),
 check((espaco='festa')=(festa is not null))
);
create index nw_posts_festa on brb_private.nw_posts(festa,created_at desc) where festa is not null;
create index nw_posts_espaco on brb_private.nw_posts(espaco,created_at desc);
create index nw_posts_owner on brb_private.nw_posts(owner,created_at desc);
alter table brb_private.nw_posts enable row level security;
revoke all on brb_private.nw_posts from public,anon,authenticated;

create table brb_private.nw_comments(
 id uuid primary key default gen_random_uuid(),
 post_id uuid not null references brb_private.nw_posts(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 body text not null check(length(body) between 1 and 400),
 created_at timestamptz not null default now()
);
create index nw_comments_post on brb_private.nw_comments(post_id,created_at);
alter table brb_private.nw_comments enable row level security;
revoke all on brb_private.nw_comments from public,anon,authenticated;

create table brb_private.nw_likes(
 post_id uuid not null references brb_private.nw_posts(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),
 primary key(post_id,user_id)
);
alter table brb_private.nw_likes enable row level security;
revoke all on brb_private.nw_likes from public,anon,authenticated;

create table brb_private.nw_reports(
 post_id uuid not null references brb_private.nw_posts(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),
 primary key(post_id,user_id)
);
alter table brb_private.nw_reports enable row level security;
revoke all on brb_private.nw_reports from public,anon,authenticated;

create function public.brb_network(action text,payload jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); own boolean:=false; pid uuid; cid uuid; p brb_private.nw_posts;
 esp text; fe text; ti text; tt text; tx text; lk text; ph jsonb; nt int; lim int; n int;
begin
 if payload is null or jsonb_typeof(payload)<>'object' then raise exception 'Dados inválidos.';end if;
 if action is null or action not in ('feed','resumo','post','like','comment','delcomment','report','delete','aprovar') then raise exception 'Ação inválida.';end if;
 if u is not null then own:=brb_private.is_owner(u);end if;

 if action='resumo' then
  return jsonb_build_object(
   'festas',coalesce((select jsonb_agg(jsonb_build_object('festa',t.festa,'resenhas',t.res,'fotos',t.fts,'nota',t.nota,'notas',t.nn)) from (
     select q.festa,count(*) filter(where q.tipo='resenha')::int res,coalesce(sum(jsonb_array_length(q.fotos)),0)::int fts,
      round(avg(q.nota),1) nota,count(q.nota)::int nn
     from brb_private.nw_posts q where q.status='published' and q.espaco='festa' group by q.festa) t),'[]'::jsonb),
   'djs',(select count(*) from brb_private.nw_posts q where q.status='published' and q.espaco='djs')::int);
 end if;

 if action='feed' then
  esp:=payload->>'espaco';fe:=nullif(payload->>'festa','');
  if esp is not null and esp not in ('festa','djs') then raise exception 'Espaço inválido.';end if;
  if fe is not null and fe !~ '^[A-Za-z0-9._-]{3,120}$' then raise exception 'Festa inválida.';end if;
  if coalesce(payload->>'id','') ~ '^[0-9a-f-]{36}$' then pid:=(payload->>'id')::uuid;end if;
  lim:=case when coalesce(payload->>'limit','') ~ '^[0-9]{1,2}$' then (payload->>'limit')::int else 30 end;
  lim:=least(greatest(lim,1),40);
  return jsonb_build_object('items',coalesce((select jsonb_agg(x order by x.created_at desc) from (
   select p2.id,p2.espaco,p2.festa,p2.tipo,p2.titulo,p2.texto,p2.link,p2.fotos,p2.nota,p2.status,p2.created_at,
    pr.nick,coalesce(p2.owner=u,false) as mine,brb_private.is_owner(p2.owner) as dono,
    (select count(*) from brb_private.nw_likes l where l.post_id=p2.id)::int as curtidas,
    exists(select 1 from brb_private.nw_likes l where l.post_id=p2.id and l.user_id=u) as curti,
    (select count(*) from brb_private.nw_comments c where c.post_id=p2.id)::int as ncom,
    case when pid is not null then coalesce((select jsonb_agg(jsonb_build_object('id',c.id,'nick',cp.nick,'texto',c.body,'at',c.created_at,
       'dono',brb_private.is_owner(c.user_id),'mine',coalesce(c.user_id=u,false)) order by c.created_at)
      from brb_private.nw_comments c left join brb_private.profiles cp on cp.user_id=c.user_id where c.post_id=p2.id),'[]'::jsonb) else null end as comentarios
   from brb_private.nw_posts p2 left join brb_private.profiles pr on pr.user_id=p2.owner
   where (p2.status='published' or (own and p2.status='review'))
    and (esp is null or p2.espaco=esp) and (fe is null or p2.festa=fe) and (pid is null or p2.id=pid)
   order by p2.created_at desc limit lim
  ) x),'[]'::jsonb));
 end if;

 if u is null then raise exception 'Entre na sua conta para continuar.';end if;
 if exists(select 1 from auth.mfa_factors where user_id=u and status='verified') and coalesce(auth.jwt()->>'aal','aal1')<>'aal2'
 then raise exception 'Verifique o código de dois fatores na sua conta.';end if;
 if not exists(select 1 from brb_private.profiles where user_id=u) then raise exception 'Crie seu @ do Instagram na conta antes.';end if;

 if action='post' then
  esp:=payload->>'espaco';fe:=nullif(payload->>'festa','');ti:=payload->>'tipo';
  tt:=trim(coalesce(payload->>'titulo',''));tx:=trim(coalesce(payload->>'texto',''));lk:=trim(coalesce(payload->>'link',''));
  if esp is null or esp not in ('festa','djs') then raise exception 'Espaço inválido.';end if;
  if esp='festa' then
   if fe is null or fe !~ '^[A-Za-z0-9._-]{3,120}$' then raise exception 'Festa inválida.';end if;
   if ti is null or ti not in ('resenha','fotos') then raise exception 'Tipo de post inválido.';end if;
  else
   fe:=null;
   if ti is null or ti not in ('release','set','musica','ideia','collab') then raise exception 'Escolha o tipo do post.';end if;
  end if;
  if length(tt)>90 then raise exception 'O título passou de 90 caracteres.';end if;
  if length(tx)>900 then raise exception 'O texto passou de 900 caracteres.';end if;
  if lk<>'' and lk !~* '^https?://[^[:space:]]{4,250}$' then raise exception 'Esse link não parece válido.';end if;
  ph:=coalesce(payload->'fotos','[]'::jsonb);
  if jsonb_typeof(ph)<>'array' or jsonb_array_length(ph)>4 then raise exception 'Envie até 4 fotos.';end if;
  if exists(select 1 from jsonb_array_elements(ph) z where jsonb_typeof(z)<>'string' or length(z#>>'{}')>220000
    or (z#>>'{}') !~ '^data:image/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$') then raise exception 'Foto inválida ou grande demais.';end if;
  if (select coalesce(sum(length(z#>>'{}')),0) from jsonb_array_elements(ph) z)>700000 then raise exception 'As fotos juntas passaram do limite. Envie menos fotos.';end if;
  if ti='fotos' and jsonb_array_length(ph)=0 then raise exception 'Adicione pelo menos uma foto.';end if;
  if ti='resenha' and length(tx)<15 then raise exception 'A resenha está curta. Conte um pouco mais da noite.';end if;
  if esp='djs' and length(tx)<10 then raise exception 'Escreva pelo menos uma frase.';end if;
  nt:=case when ti='resenha' and coalesce(payload->>'nota','') ~ '^[1-5]$' then (payload->>'nota')::int else null end;
  perform pg_advisory_xact_lock(hashtextextended('nw-post:'||u::text,0));
  if (select count(*) from brb_private.nw_posts x where x.owner=u and x.created_at>now()-interval '1 hour')>=10
  then raise exception 'Você publicou bastante agora. Tente de novo daqui a pouco.';end if;
  insert into brb_private.nw_posts(owner,espaco,festa,tipo,titulo,texto,link,fotos,nota)
  values(u,esp,fe,ti,tt,tx,lk,ph,nt) returning id into pid;
  return jsonb_build_object('id',pid);
 end if;

 if action='delcomment' then
  if coalesce(payload->>'id','') !~ '^[0-9a-f-]{36}$' then raise exception 'Comentário inválido.';end if;
  cid:=(payload->>'id')::uuid;
  delete from brb_private.nw_comments c where c.id=cid and (c.user_id=u or own);
  return jsonb_build_object('ok',true);
 end if;

 if coalesce(payload->>'id','') !~ '^[0-9a-f-]{36}$' then raise exception 'Post inválido.';end if;
 pid:=(payload->>'id')::uuid;
 select * into p from brb_private.nw_posts x where x.id=pid for update;
 if not found or (p.status<>'published' and not own and p.owner<>u) then raise exception 'Post não encontrado.';end if;

 if action='like' then
  if p.status<>'published' then raise exception 'Post não encontrado.';end if;
  if exists(select 1 from brb_private.nw_likes l where l.post_id=pid and l.user_id=u) then
   delete from brb_private.nw_likes l where l.post_id=pid and l.user_id=u;
   return jsonb_build_object('curti',false);
  end if;
  insert into brb_private.nw_likes(post_id,user_id) values(pid,u);
  return jsonb_build_object('curti',true);
 end if;

 if action='comment' then
  if p.status<>'published' then raise exception 'Post não encontrado.';end if;
  tx:=trim(coalesce(payload->>'texto',''));
  if length(tx) not between 2 and 400 then raise exception 'Escreva o comentário (até 400 caracteres).';end if;
  perform pg_advisory_xact_lock(hashtextextended('nw-comment:'||u::text,0));
  if (select count(*) from brb_private.nw_comments c where c.user_id=u and c.created_at>now()-interval '1 hour')>=20
  then raise exception 'Você comentou bastante agora. Tente de novo daqui a pouco.';end if;
  insert into brb_private.nw_comments(post_id,user_id,body) values(pid,u,tx) returning id into cid;
  return jsonb_build_object('id',cid);
 end if;

 if action='report' then
  if p.owner=u then raise exception 'Você não pode denunciar o próprio post.';end if;
  insert into brb_private.nw_reports(post_id,user_id) values(pid,u) on conflict do nothing;
  select count(*) into n from brb_private.nw_reports r where r.post_id=pid;
  if n>=3 and p.status='published' then update brb_private.nw_posts x set status='review' where x.id=pid;end if;
  return jsonb_build_object('ok',true);
 end if;

 if action='delete' then
  if p.owner<>u and not own then raise exception 'Só quem publicou ou o owner apaga este post.';end if;
  delete from brb_private.nw_posts x where x.id=pid;
  return jsonb_build_object('ok',true);
 end if;

 if action='aprovar' then
  if not own then raise exception 'Acesso restrito ao owner.';end if;
  update brb_private.nw_posts x set status='published' where x.id=pid;
  delete from brb_private.nw_reports r where r.post_id=pid;
  return jsonb_build_object('ok',true);
 end if;

 raise exception 'Ação inválida.';
end $$;
revoke all on function public.brb_network(text,jsonb) from public;
grant execute on function public.brb_network(text,jsonb) to anon,authenticated;

commit;
