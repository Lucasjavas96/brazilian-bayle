/* Comunidade BRB Network (/network).
   Prévia: os posts, curtidas e comentários ficam só neste navegador (localStorage) até o back end entrar.
   Festas, clubes, datas, line-ups e fotos de DJs vêm de /network-data.json (montado da agenda do site). */
(() => {
  const root = document.getElementById("nwApp"); if (!root) return;
  const $ = (s, r = root) => r.querySelector(s), $$ = (s, r = root) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const KEY = "bbn-comunidade-v1";
  // Com o back end (window.BRB.network) os posts são de verdade; sem ele é a prévia local com exemplos.
  const API = !!(window.BRB && window.BRB.network), WHATSAPP = "";
  let EU = { nick: "@voce", nome: "Você", papel: "membro" }, logado = !API, souOwner = false, R = { festas: {}, djs: 0 }, Rt = 0, tok = 0;
  const TIPOS = { release: "Release", set: "Set ou mix", musica: "Música", ideia: "Troca de ideia", collab: "Collab" };
  const PAPEL = { dj: "DJ", fotografo: "Fotógrafo", produtor: "Produtor", membro: "Membro", owner: "Owner" };
  const PROV = [["soundcloud", "SoundCloud", "SC"], ["spotify", "Spotify", "SP"], ["youtu", "YouTube", "YT"], ["bandcamp", "Bandcamp", "BC"], ["mixcloud", "Mixcloud", "MX"], ["beatport", "Beatport", "BP"], ["hearthis", "HearThis", "HT"]];
  const F = ["/assets/real-after-1-800.webp?v=m2212c", "/assets/real-after-2-800.webp?v=m2212c", "/assets/real-after-4-800.webp?v=m2212c", "/assets/real-after-5-800.webp?v=m2212c", "/assets/real-galera-800.webp?v=m2212c", "/assets/real-festival-800.webp?v=m2212c"];
  const MEMBROS = [["@juliana.dance", "membro", "Curitiba"], ["@clicks.da.pista", "fotografo", "São Paulo"], ["@gabs.bpm", "membro", "Curitiba"], ["@kaue.beats", "dj", "Curitiba"], ["@duo.exemplo", "dj", "Florianópolis"], ["@mari.nas.pistas", "membro", "Campinas"], ["@lente.noturna", "fotografo", "Curitiba"], ["@sub.grave", "dj", "Rio de Janeiro"], ["@roberta.clubber", "membro", "Belo Horizonte"], ["@pedro.after", "membro", "Curitiba"], ["@loop.studio", "produtor", "Porto Alegre"], ["@bia.vinil", "dj", "São Paulo"]];
  let D = null, S = null, rascunho = novoRascunho(), filtro = { q: "", clube: "", so: false }, aba = { festa: "resenhas", dj: "festas" }, tipoFiltro = "todos", ultimaRota = "", membroFiltro = "todos";

  function novoRascunho() { return { tipo: "ideia", fotos: [], nota: 0 }; }
  const hue = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);
  const ini = s => String(s).replace(/[^A-Za-zÀ-ÿ0-9 ]/g, " ").split(/\s+/).filter(Boolean).map(w => w[0]).join("").slice(0, 2).toUpperCase() || "BB";
  const quando = iso => { const m = Math.max(1, Math.round((Date.now() - Date.parse(iso)) / 60000)); if (m < 60) return `há ${m} min`; const h = Math.round(m / 60); if (h < 24) return `há ${h} h`; return `há ${Math.round(h / 24)} d`; };
  const toast = m => { const t = document.createElement("div"); t.className = "af-toast"; t.setAttribute("role", "status"); t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); };
  const dec = n => n.toFixed(1).replace(".", ",");

  /* ---------- estado e exemplos ---------- */
  const carregar = () => { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; } };
  const salvar = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast("O navegador está sem espaço para salvar. Tente com menos fotos."); } };
  function semear() {
    const f = D.festas, t = m => new Date(Date.now() - m * 60000).toISOString();
    const A = (nick, papel) => ({ nick, papel });
    const P = [
      { id: "ex-1", espaco: "festa", festa: f[0]?.id, tipo: "resenha", autor: A("@juliana.dance", "membro"), texto: "Cheguei cedo e valeu cada minuto. O segundo set foi o ponto alto da noite, a pista inteira cantando junto no fim. Só faltou água mais barata, mas a noite foi demais.", fotos: [], nota: 5, quando: t(95), curtidas: 14, comentarios: [{ autor: A("@gabs.bpm", "membro"), texto: "Concordo com tudo. Aquele final foi de arrepiar.", quando: t(60) }] },
      { id: "ex-2", espaco: "festa", festa: f[0]?.id, tipo: "fotos", autor: A("@clicks.da.pista", "fotografo"), texto: "Alguns cliques da pista. Se você aparece em alguma, marca aqui nos comentários.", fotos: [F[0], F[3], F[4]], nota: 0, quando: t(210), curtidas: 31, comentarios: [] },
      { id: "ex-3", espaco: "festa", festa: f[1]?.id, tipo: "resenha", autor: A("@gabs.bpm", "membro"), texto: "Line-up redondo. A fila do guarda-volumes atrasou a entrada, mas depois que entrei foi só alegria. Vale chegar antes da meia-noite.", fotos: [F[1]], nota: 4, quando: t(60 * 20), curtidas: 9, comentarios: [] },
      { id: "ex-4", espaco: "festa", festa: f[2]?.id, tipo: "resenha", autor: A("@mari.nas.pistas", "membro"), texto: "Primeira vez nessa casa e já virou favorita. Som limpo, pista com espaço para dançar e uma galera que respeita. Voltaria amanhã.", fotos: [], nota: 5, quando: t(60 * 30), curtidas: 7, comentarios: [] },
      { id: "ex-5", espaco: "festa", festa: f[3]?.id, tipo: "fotos", autor: A("@lente.noturna", "fotografo"), texto: "Registro da noite. A luz estava incrível.", fotos: [F[5], F[2]], nota: 0, quando: t(60 * 50), curtidas: 18, comentarios: [] },
      { id: "ex-6", espaco: "djs", tipo: "release", autor: A("@duo.exemplo", "dj"), titulo: "EP novo: Madrugada em Curitiba", texto: "Saiu hoje o EP com 4 faixas de techno melódico, feito durante o inverno. Feedback é muito bem-vindo, principalmente sobre a mixagem da faixa 3.", link: "https://soundcloud.com/exemplo/madrugada-em-curitiba", quando: t(140), curtidas: 22, comentarios: [{ autor: A("@kaue.beats", "dj"), texto: "A faixa 2 tem uma pegada ótima. Parabéns!", quando: t(110) }, { autor: A("@bia.vinil", "dj"), texto: "Vou testar numa abertura de set esse fim de semana.", quando: t(70) }] },
      { id: "ex-7", espaco: "djs", tipo: "ideia", autor: A("@kaue.beats", "dj"), titulo: "Como vocês montam o set de abertura?", texto: "Tô pensando em abrir mais lento e deixar a energia subir só depois da primeira hora, mas tenho medo de a pista esvaziar. Quem já fez isso, como foi?", quando: t(60 * 6), curtidas: 12, comentarios: [{ autor: A("@sub.grave", "dj"), texto: "Funciona se o primeiro set tiver uma identidade clara. Pista entende quando é de propósito.", quando: t(60 * 5) }] },
      { id: "ex-8", espaco: "djs", tipo: "set", autor: A("@bia.vinil", "dj"), titulo: "Mix de 1h da minha última noite", texto: "Gravei o set inteiro. House com um pouco de brasilidade no meio. Aceito crítica construtiva.", link: "https://www.mixcloud.com/exemplo/mix-ultima-noite", quando: t(60 * 26), curtidas: 16, comentarios: [] },
      { id: "ex-9", espaco: "djs", tipo: "collab", autor: A("@loop.studio", "produtor"), titulo: "Procuro vocalista para house brasileiro", texto: "Tenho a base pronta e quero uma voz feminina ou masculina em português. Se rolou interesse, chama no direct com um trecho da sua voz.", quando: t(60 * 40), curtidas: 8, comentarios: [] },
    ].map(p => ({ ...p, exemplo: true }));
    return { v: 1, posts: P, curtiu: {} };
  }

  /* ---------- peças ---------- */
  const av = (nick, tam = "", foto = "") => foto ? `<span class="nw-av ${tam}"><img src="/${esc(foto)}" alt="" loading="lazy"></span>` : `<span class="nw-av ${tam}" style="background:hsl(${hue(nick)} 70% 62%)" aria-hidden="true">${esc(ini(nick.replace("@", "")))}</span>`;
  const chipPapel = p => p && p !== "membro" ? `<span class="nw-chip ${p === "dj" ? "dj" : p === "fotografo" ? "fot" : ""}">${PAPEL[p]}</span>` : "";
  const estrelas = n => `<span class="nw-star" aria-label="${n} de 5">${"★".repeat(n)}<i>${"★".repeat(5 - n)}</i></span>`;
  const festaPor = id => D.festas.find(f => f.id === id);
  const djPor = s => D.djs.find(d => d.slug === s);
  const postsDe = f => S.posts.filter(p => p.espaco === "festa" && p.festa === f.id);
  const fotosDe = f => postsDe(f).flatMap(p => (p.fotos || []).map(src => ({ src, autor: p.autor.nick })));
  const notaDe = f => { const n = postsDe(f).filter(p => p.nota).map(p => p.nota); return n.length ? { media: n.reduce((a, b) => a + b, 0) / n.length, n: n.length } : null; };
  const curtidas = p => (p.curtidas || 0) + (S.curtiu[p.id] ? 1 : 0);
  const ncom = p => p.ncom ?? (p.comentarios || []).length;
  const ehMeu = p => p.mine ?? p.autor.nick === EU.nick;
  const nDJs = () => API ? R.djs : S.posts.filter(p => p.espaco === "djs").length;
  const resumoDe = f => {
    if (API) { const r = R.festas[f.id]; return { res: r?.resenhas || 0, fts: r?.fotos || 0, nota: r?.notas ? { media: Number(r.nota), n: r.notas } : null }; }
    return { res: postsDe(f).filter(p => p.tipo === "resenha").length, fts: fotosDe(f).length, nota: notaDe(f) };
  };
  const adaptar = i => ({ id: i.id, espaco: i.espaco, festa: i.festa, tipo: i.tipo, titulo: i.titulo, texto: i.texto, link: i.link, fotos: i.fotos || [], nota: i.nota || 0, status: i.status, quando: i.created_at,
    autor: { nick: "@" + (i.nick || "anônimo"), papel: i.dono ? "owner" : "membro" }, curtidas: (i.curtidas || 0) - (i.curti ? 1 : 0), ncom: i.ncom, mine: !!i.mine, exemplo: false, _curti: !!i.curti,
    comentarios: i.comentarios ? i.comentarios.map(c => ({ id: c.id, autor: { nick: "@" + (c.nick || "anônimo"), papel: c.dono ? "owner" : "membro" }, texto: c.texto, quando: c.at, mine: !!c.mine })) : undefined });
  async function sessao() {
    if (!API) return;
    try {
      const { data } = await BRB.auth.getSession(), us = data?.session?.user; logado = !!us;
      if (us) {
        let pf; try { pf = await BRB.rpc("profile_get"); } catch (e) {}
        EU = { nick: "@" + (pf?.nick || us.user_metadata?.nick || "minha.conta"), nome: "Você", papel: "membro" };
        try { souOwner = !!(await BRB.content(""))?.me_owner; } catch (e) {}
      }
    } catch (e) { logado = false; }
  }
  async function buscar(r) {
    const comFeed = ["inicio", "festa", "djs", "post"].includes(r.a);
    const q = r.a === "festa" ? { festa: r.b } : r.a === "djs" ? { espaco: "djs" } : r.a === "post" ? { id: r.b } : { limit: 12 };
    const [res, fd] = await Promise.all([Date.now() - Rt > 20000 ? BRB.network("resumo") : null, comFeed ? BRB.network("feed", q) : null]);
    if (res) { R = { festas: Object.fromEntries((res.festas || []).map(x => [x.festa, x])), djs: res.djs || 0 }; Rt = Date.now(); }
    if (fd) { S.posts = (fd.items || []).map(adaptar); S.posts.forEach(p => { S.curtiu[p.id] = p._curti; }); }
  }
  async function acao(a, p) { if (!logado) { toast("Entre na sua conta para participar."); return false; } try { await BRB.network(a, p); Rt = 0; return true; } catch (e) { toast(e.message); return false; } }
  function lerLink(v) {
    v = v.trim(); if (!v) return null; let u;
    try { u = new URL(/^https?:\/\//i.test(v) ? v : "https://" + v); } catch (e) { return { erro: "Esse link não parece válido." }; }
    if (!/^https?:$/.test(u.protocol) || !u.hostname.includes(".")) return { erro: "Esse link não parece válido." };
    const h = u.hostname.replace(/^www\./, ""), pr = PROV.find(([k]) => h.includes(k));
    return { url: u.href, host: h, prov: pr ? pr[1] : "Link", sigla: pr ? pr[2] : "↗", caminho: (u.pathname + u.search).replace(/\/$/, "").slice(0, 60) };
  }
  const cardLink = (p) => { const l = lerLink(p.link || ""); if (!l || l.erro) return ""; const corpo = `<span class="ic">${l.sigla}</span><span class="t"><b>${esc(p.titulo || l.prov)}</b><small>${esc(l.host)}${esc(l.caminho)}</small></span>`; return p.exemplo ? `<span class="nw-link is-exemplo" title="Link de exemplo">${corpo}</span>` : `<a class="nw-link" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${corpo}</a>`; };

  function postCard(p, { completo = false, contexto = true } = {}) {
    const f = p.espaco === "festa" ? festaPor(p.festa) : null;
    const ctx = !contexto ? "" : f ? `<a class="nw-chip sp" href="#/festa/${esc(f.id)}">${esc(f.nome)}</a>` : `<a class="nw-chip sp" href="#/djs">DJs · ${esc(TIPOS[p.tipo] || "Post")}</a>`;
    const n = (p.fotos || []).length, fotos = n ? `<div class="nw-ph-g u${Math.min(n, 3)}">${p.fotos.slice(0, completo ? 8 : 3).map(src => `<button type="button" data-foto="${esc(src)}" data-autor="${esc(p.autor.nick)}" aria-label="Ampliar foto"><img src="${esc(src)}" alt="Foto da festa" loading="lazy"></button>`).join("")}</div>` : "";
    const titulo = p.titulo ? `<h3>${completo ? esc(p.titulo) : `<a href="#/post/${esc(p.id)}">${esc(p.titulo)}</a>`}</h3>` : "";
    return `<article class="nw-post" data-id="${esc(p.id)}">
      <header class="nw-ph">${av(p.autor.nick)}<div class="who"><b>${esc(p.autor.nick)}</b><span class="when">${chipPapel(p.autor.papel)} ${p.exemplo ? '<span class="nw-chip ex">Exemplo</span>' : ""} ${esc(quando(p.quando))}</span></div><div class="ctx">${ctx}</div></header>
      ${titulo}${p.nota ? `<div>${estrelas(p.nota)}</div>` : ""}
      ${p.texto ? `<p class="nw-tx${completo ? "" : " cl"}">${esc(p.texto)}</p>` : ""}${fotos}${cardLink(p)}
      <footer class="nw-pf"><button type="button" class="lk${S.curtiu[p.id] ? " on" : ""}" data-like="${esc(p.id)}" aria-pressed="${!!S.curtiu[p.id]}"><img src="/assets/papagaio-logo.png" alt="" width="18" height="18">É baile fio · ${curtidas(p)}</button>
        <a href="#/post/${esc(p.id)}">${ncom(p)} comentário${ncom(p) === 1 ? "" : "s"}</a>
        <span class="sp"></span>${p.status === "review" ? `<span class="nw-chip ex">Em revisão</span><button type="button" data-aprovar="${esc(p.id)}">Aprovar</button>` : ""}${ehMeu(p) || souOwner ? `<button type="button" data-del="${esc(p.id)}">Apagar</button>` : ""}${ehMeu(p) ? "" : `<button type="button" data-report="${esc(p.id)}">Denunciar</button>`}</footer>
    </article>`;
  }

  function composer(ctx) {
    const festa = ctx.espaco === "festa";
    const r = rascunho;
    if (API && !logado) return `<section class="nw-card nw-comp"><p style="margin:0">Para ${festa ? "contar como foi" : "postar"}, entre na sua conta do Brazilian Bayle.</p><p style="margin:10px 0 0"><a class="nb y" href="/conta">Entrar ou criar conta</a></p></section>`;
    return `<form class="nw-card nw-comp" data-comp="${esc(JSON.stringify(ctx))}" novalidate>
      ${festa ? "" : `<div class="nw-chips" role="group" aria-label="Tipo de post">${Object.entries(TIPOS).map(([k, t]) => `<button type="button" class="nw-chip${r.tipo === k ? " on" : ""}" data-tipo="${k}">${t}</button>`).join("")}</div><input type="text" name="titulo" maxlength="90" placeholder="Título (opcional)" aria-label="Título">`}
      <textarea name="texto" maxlength="900" placeholder="${festa ? "Como foi a noite? Conte a sua resenha." : r.tipo === "release" ? "Conte sobre o seu release: estilo, referências, o que você quer ouvir de feedback." : r.tipo === "collab" ? "Descreva o que você procura e como falar com você." : "Escreva aqui. Pode perguntar, contar um processo ou pedir feedback."}" aria-label="Texto"></textarea>
      ${festa ? "" : `<input type="url" name="link" placeholder="Link do SoundCloud, Spotify, YouTube ou Bandcamp (opcional)" aria-label="Link">`}
      ${festa ? `<div class="nw-comp-r"><span class="mono">Sua nota</span><span class="nw-stars" role="group" aria-label="Nota de 1 a 5">${[1, 2, 3, 4, 5].map(n => `<button type="button" class="${r.nota >= n ? "on" : ""}" data-nota="${n}" aria-label="${n} de 5">★</button>`).join("")}</span></div>` : ""}
      <div class="nw-prev">${r.fotos.map(s => `<img src="${esc(s)}" alt="Prévia da foto">`).join("")}</div>
      <p class="nw-erro" role="alert" hidden></p>
      <div class="nw-comp-r"><label class="nw-file nb sm">Adicionar fotos<input type="file" accept="image/*" multiple data-fotos aria-label="Adicionar fotos"></label><span class="mono" style="color:var(--nw-mut)">até 4 fotos</span><button type="submit" class="nb y" style="margin-left:auto">${festa ? "Publicar resenha" : "Publicar"}</button></div>
    </form>`;
  }

  const festaCard = f => {
    const rs = resumoDe(f), n = rs.nota, ft = rs.fts, ds = f.lineup.slice(0, 4);
    return `<a class="nw-festa" href="#/festa/${esc(f.id)}"><div class="nw-capa" style="--h:${hue(f.clubeSlug)}"><div class="nw-data">${f.dd}<small>${f.mes} · ${f.semana}</small></div><span class="nw-chip sp">${esc(f.clube)}</span></div>
      <div class="nw-fb"><h3>${esc(f.nome)}</h3><div class="nw-pile">${ds.map(d => av(d.nome, "sm", d.foto)).join("")}<small>${f.lineup.length} DJ${f.lineup.length === 1 ? "" : "s"}</small></div>
      <div class="nw-cnt"><span>${rs.res} resenhas</span><span>${ft} fotos</span>${n ? `<span class="nw-star">★ ${dec(n.media)}</span>` : ""}</div></div></a>`;
  };

  /* ---------- widgets ---------- */
  const wProximas = () => `<section class="nw-card"><h3 class="nw-wt mono">Próximas festas</h3><ul class="nw-wl">${D.proximas.slice(0, 4).map(f => `<li><a href="/intermediacao"><span class="dt">${f.dd}<small>${f.mes}</small></span><span><b>${esc(f.nome)}</b><span class="s">${esc(f.clube)}</span></span></a></li>`).join("")}</ul></section>`;
  const wDJs = () => `<section class="nw-card"><h3 class="nw-wt mono">DJs na comunidade</h3><ul class="nw-wl">${D.djs.filter(d => d.foto).slice(0, 6).map(d => `<li><a href="#/dj/${esc(d.slug)}">${av(d.nome, "sm", d.foto)}<span><b>${esc(d.nome)}</b><span class="s">${d.festas} festa${d.festas === 1 ? "" : "s"} aqui</span></span></a></li>`).join("")}</ul></section>`;
  const wWhats = () => API && !WHATSAPP ? "" : `<section class="nw-card nw-wa"><h3>Grupo exclusivo</h3><p>O papo do dia a dia, os line-ups em primeira mão e as festas privadas ficam no WhatsApp dos aprovados.</p><button type="button" class="nb sm" data-whats>Entrar no grupo</button></section>`;
  const wRegras = () => `<section class="nw-card"><h3 class="nw-wt mono">Regras rápidas</h3><ol class="nw-rules"><li>Respeito sempre, na pista e aqui.</li><li>Foto sua ou com crédito de quem tirou.</li><li>Sem spam, sem venda e sem link suspeito.</li></ol><p style="margin:12px 0 0"><a href="#/regras" style="color:var(--y);font-size:13px">Ver todas as regras</a></p></section>`;

  /* ---------- telas ---------- */
  function vInicio() {
    const todos = [...S.posts].sort((a, b) => Date.parse(b.quando) - Date.parse(a.quando)).slice(0, 8);
    const rf = Object.values(R.festas);
    const resen = API ? rf.reduce((a, x) => a + x.resenhas, 0) : S.posts.filter(p => p.tipo === "resenha").length, fotos = API ? rf.reduce((a, x) => a + x.fotos, 0) : S.posts.reduce((a, p) => a + (p.fotos || []).length, 0);
    return { titulo: "Início", main: `<section class="nw-card nw-hello"><p class="mono" style="color:var(--nw-gold);margin:0">${API && !logado ? "Bem-vindo à comunidade" : "Bem-vindo, " + esc(EU.nick)}</p><h2>A pista não acaba <em>na saída.</em></h2><p>Aqui a gente conta como foi a festa, mostra as fotos e troca ideia com quem vive o som. Escolha um espaço e comece.</p><div class="nw-chips"><a class="nb y" href="#/festas">Contar de uma festa</a><a class="nb" href="#/djs">Ir para o espaço dos DJs</a></div></section>
      <div class="nw-stats" style="margin-top:14px"><div><b>${D.festas.length}</b><span>festas na comunidade</span></div><div><b>${resen + nDJs()}</b><span>posts</span></div><div><b>${fotos}</b><span>fotos</span></div></div>
      <div class="nw-sec"><h2>Atividade recente</h2></div><div class="nw-feed">${todos.map(p => postCard(p)).join("")}</div>`, rail: wProximas() + wDJs() + wWhats() + wRegras() };
  }

  function listaFestas() {
    const q = filtro.q.trim().toLowerCase();
    const l = D.festas.filter(f => (!filtro.clube || f.clube === filtro.clube) && (!q || (f.nome + " " + f.clube + " " + f.lineup.map(d => d.nome).join(" ")).toLowerCase().includes(q)) && (!filtro.so || postsDe(f).length));
    return l.length ? l.map(festaCard).join("") : `<p class="nw-empty">Nenhuma festa encontrada com esse filtro.</p>`;
  }
  function vFestas() {
    return { titulo: "Festas", main: `<div class="nw-sec" style="margin-top:0"><h2>Festas</h2><span class="mono" style="color:var(--nw-mut)">${D.festas.length} nos últimos 45 dias</span></div>
      <div class="nw-bar"><input class="nw-search" id="nwQ" type="search" placeholder="Buscar por festa, clube ou DJ" value="${esc(filtro.q)}" aria-label="Buscar festa"><button type="button" class="nw-chip${filtro.so ? " on" : ""}" data-so>Só com resenha</button></div>
      <div class="nw-chips" style="margin-bottom:16px"><button type="button" class="nw-chip${!filtro.clube ? " on" : ""}" data-clube="">Todos os clubes</button>${D.clubes.slice(0, 8).map(c => `<button type="button" class="nw-chip${filtro.clube === c.nome ? " on" : ""}" data-clube="${esc(c.nome)}">${esc(c.nome)} · ${c.n}</button>`).join("")}</div>
      <div class="nw-festas" id="nwFestas">${listaFestas()}</div>`, rail: wDJs() + wProximas() + wRegras() };
  }

  function vFesta(id) {
    const f = festaPor(id); if (!f) return { titulo: "Festa", main: `<p class="nw-empty">Não achei essa festa. <a href="#/festas" style="color:var(--y)">Voltar para as festas</a>.</p>`, rail: wRegras() };
    const nota = resumoDe(f).nota, pr = postsDe(f).sort((a, b) => Date.parse(b.quando) - Date.parse(a.quando)), fotos = fotosDe(f), t = aba.festa;
    const corpo = t === "fotos" ? (fotos.length ? `<div class="nw-ph-g">${fotos.map(x => `<button type="button" data-foto="${esc(x.src)}" data-autor="${esc(x.autor)}"><img src="${esc(x.src)}" alt="Foto da festa" loading="lazy"></button>`).join("")}</div>` : `<p class="nw-empty">Ainda não tem foto dessa noite. Seja a primeira pessoa a mandar.</p>`)
      : t === "lineup" ? `<div class="nw-djs">${f.lineup.map(d => `<a class="nw-djc" href="#/dj/${esc(d.slug)}">${av(d.nome, "lg", d.foto)}<b>${esc(d.nome)}</b><small>${(djPor(d.slug)?.festas) || 1} festa${((djPor(d.slug)?.festas) || 1) === 1 ? "" : "s"} na comunidade</small></a>`).join("")}</div>`
        : `${composer({ espaco: "festa", festa: f.id })}<div class="nw-feed">${pr.length ? pr.map(p => postCard(p, { contexto: false })).join("") : `<p class="nw-empty">Ninguém contou dessa noite ainda. Escreva a primeira resenha.</p>`}</div>`;
    return { titulo: f.nome, main: `<a class="nw-back" href="#/festas">← Todas as festas</a>
      <section class="nw-hero" style="--h:${hue(f.clubeSlug)}"><span class="nw-chip sp">${esc(f.clube)}</span><h2>${esc(f.nome)}</h2><div class="meta"><span>${f.semana}, ${f.dd} de ${f.mes}</span><span>${f.lineup.length} DJ${f.lineup.length === 1 ? "" : "s"} no line-up</span></div>
        <div class="nw-nota">${nota ? `<b>${dec(nota.media)}</b>${estrelas(Math.round(nota.media))}<span class="mono" style="color:rgba(255,255,255,.7)">${nota.n} nota${nota.n === 1 ? "" : "s"} da comunidade</span>` : `<span class="mono" style="color:rgba(255,255,255,.7)">Ainda sem nota da comunidade</span>`}</div>
        <div class="nw-lineup">${f.lineup.map(d => `<a href="#/dj/${esc(d.slug)}">${av(d.nome, "sm", d.foto)}${esc(d.nome)}</a>`).join("")}</div></section>
      <div class="nw-tabs" role="tablist">${[["resenhas", `Resenhas (${pr.length})`], ["fotos", `Fotos (${fotos.length})`], ["lineup", `Line-up (${f.lineup.length})`]].map(([k, l]) => `<button type="button" role="tab" data-aba-festa="${k}" aria-selected="${t === k}">${l}</button>`).join("")}</div>${corpo}`,
      rail: `<section class="nw-card"><h3 class="nw-wt mono">Sobre a festa</h3><ul class="nw-wl"><li><span><b>${esc(f.clube)}</b><span class="s">${f.semana}, ${f.dd} de ${f.mes}</span></span></li></ul><p style="margin:12px 0 0"><a class="nb sm y" href="/ranking">Avaliar os DJs no ranking</a></p></section>` + `<section class="nw-card"><h3 class="nw-wt mono">Mais do ${esc(f.clube)}</h3><ul class="nw-wl">${D.festas.filter(x => x.clube === f.clube && x.id !== f.id).slice(0, 3).map(x => `<li><a href="#/festa/${esc(x.id)}"><span class="dt">${x.dd}<small>${x.mes}</small></span><span><b>${esc(x.nome)}</b></span></a></li>`).join("") || '<li><span class="s">Sem outras festas neste período.</span></li>'}</ul></section>` + wRegras() };
  }

  function vDJs() {
    const l = S.posts.filter(p => p.espaco === "djs" && (tipoFiltro === "todos" || p.tipo === tipoFiltro)).sort((a, b) => Date.parse(b.quando) - Date.parse(a.quando));
    return { titulo: "DJs", main: `<div class="nw-sec" style="margin-top:0"><h2>Espaço dos DJs</h2></div><p class="nw-sub" style="margin:-4px 0 16px">Para postar release, set, música e link do SoundCloud, trocar ideia, pedir feedback e achar parceria.</p>
      ${composer({ espaco: "djs" })}
      <div class="nw-chips" style="margin-bottom:14px"><button type="button" class="nw-chip${tipoFiltro === "todos" ? " on" : ""}" data-filtro-tipo="todos">Tudo</button>${Object.entries(TIPOS).map(([k, t]) => `<button type="button" class="nw-chip${tipoFiltro === k ? " on" : ""}" data-filtro-tipo="${k}">${t}</button>`).join("")}</div>
      <div class="nw-feed">${l.length ? l.map(p => postCard(p, { contexto: false })).join("") : `<p class="nw-empty">Nada por aqui ainda. Poste o primeiro.</p>`}</div>`, rail: wDJs() + `<section class="nw-card"><h3 class="nw-wt mono">Como postar bem</h3><ol class="nw-rules"><li>Diga o que é: release, set, ideia ou collab.</li><li>Coloque o link e conte o que você quer de feedback.</li><li>Responda quem comentou. A troca é o que faz a comunidade.</li></ol></section>` + wWhats() };
  }

  function vDJ(slug) {
    const d = djPor(slug); if (!d) return { titulo: "DJ", main: `<p class="nw-empty">Não achei esse DJ. <a href="#/djs" style="color:var(--y)">Voltar</a>.</p>`, rail: wRegras() };
    const fs = D.festas.filter(f => f.lineup.some(x => x.slug === slug)), t = aba.dj, pedia = (window.BRB_PEDIA || []).includes ? (window.BRB_PEDIA || []).includes(slug) : false;
    const posts = S.posts.filter(p => p.espaco === "djs" && (p.djs || []).includes(slug));
    return { titulo: d.nome, main: `<a class="nw-back" href="#/djs">← Espaço dos DJs</a>
      <section class="nw-card nw-djh">${av(d.nome, "lg", d.foto)}<div><span class="mono" style="color:var(--nw-gold)">DJ</span><h2 style="font:800 clamp(24px,3vw,36px)/1 'Syne','Syne Fallback',sans-serif;text-transform:uppercase;margin:6px 0">${esc(d.nome)}</h2><div class="nw-chips"><span class="nw-chip sp">${fs.length} festa${fs.length === 1 ? "" : "s"} na comunidade</span>${pedia ? `<a class="nw-chip dj" href="/djindex/${esc(slug)}">Ver no DJ Index</a>` : ""}</div></div></section>
      <div class="nw-tabs" role="tablist" style="margin-top:16px">${[["festas", `Festas (${fs.length})`], ["posts", `Posts (${posts.length})`]].map(([k, l]) => `<button type="button" role="tab" data-aba-dj="${k}" aria-selected="${t === k}">${l}</button>`).join("")}</div>
      ${t === "posts" ? `<div class="nw-feed">${posts.length ? posts.map(p => postCard(p)).join("") : `<p class="nw-empty">Ainda não tem post sobre ${esc(d.nome)}. Quando alguém marcar o DJ num post, ele aparece aqui.</p>`}</div>` : `<div class="nw-festas">${fs.map(festaCard).join("")}</div>`}`, rail: wProximas() + wRegras() };
  }

  function vPost(id) {
    const p = S.posts.find(x => x.id === id); if (!p) return { titulo: "Post", main: `<p class="nw-empty">Não achei esse post. <a href="#/" style="color:var(--y)">Voltar ao início</a>.</p>`, rail: wRegras() };
    const f = p.espaco === "festa" ? festaPor(p.festa) : null, volta = f ? `#/festa/${f.id}` : "#/djs", cm = p.comentarios || [];
    return { titulo: p.titulo || "Post", main: `<a class="nw-back" href="${volta}">← ${f ? esc(f.nome) : "Espaço dos DJs"}</a>${postCard(p, { completo: true })}
      <div class="nw-sec"><h2>Comentários (${cm.length})</h2></div>
      ${API && !logado ? `<section class="nw-card nw-comp"><p style="margin:0">Entre na sua conta para comentar.</p><p style="margin:10px 0 0"><a class="nb y" href="/conta">Entrar ou criar conta</a></p></section>` : `<form class="nw-card nw-comp" data-comentar="${esc(p.id)}" novalidate><textarea name="texto" maxlength="400" placeholder="Escreva um comentário" aria-label="Comentário" style="min-height:64px"></textarea><p class="nw-erro" role="alert" hidden></p><div class="nw-comp-r"><button type="submit" class="nb y" style="margin-left:auto">Comentar</button></div></form>`}
      <div class="nw-cm" style="margin-top:12px"><ul>${cm.map(c => `<li>${av(c.autor.nick, "sm")}<div><b>${esc(c.autor.nick)}</b> ${chipPapel(c.autor.papel)} <small>${esc(quando(c.quando))}</small><p>${esc(c.texto)}</p></div></li>`).join("") || '<li><div><small>Seja a primeira pessoa a comentar.</small></div></li>'}</ul></div>`, rail: (f ? wProximas() : wDJs()) + wRegras() };
  }

  function vMembros() {
    const l = MEMBROS.filter(m => membroFiltro === "todos" || m[1] === membroFiltro);
    return { titulo: "Membros", main: `<div class="nw-sec" style="margin-top:0"><h2>Membros</h2><span class="mono" style="color:var(--nw-mut)">exemplo</span></div><p class="nw-sub" style="margin:-4px 0 16px">O diretório mostra quem é do BRB Network: frequentadores, DJs, fotógrafos e produtores.</p>
      <div class="nw-chips" style="margin-bottom:16px"><button type="button" class="nw-chip${membroFiltro === "todos" ? " on" : ""}" data-membro="todos">Todos</button>${Object.entries(PAPEL).map(([k, t]) => `<button type="button" class="nw-chip${membroFiltro === k ? " on" : ""}" data-membro="${k}">${t}</button>`).join("")}</div>
      <div class="nw-mem">${l.map(([n, p, c]) => `<div class="nw-memc">${av(n)}<b>${esc(n)}</b><small>${esc(c)}</small><span>${chipPapel(p) || '<span class="nw-chip">Membro</span>'}</span></div>`).join("")}</div>`, rail: wWhats() + wRegras() };
  }

  function vRegras() {
    return { titulo: "Regras", main: `<div class="nw-sec" style="margin-top:0"><h2>Regras da comunidade</h2></div><section class="nw-card"><ol class="nw-rules" style="font-size:15px"><li><b>Respeito sempre.</b> Aqui todo mundo gosta da pista. Sem ofensa, sem preconceito, sem assédio.</li><li><b>Foto sua ou com crédito.</b> Se não foi você que tirou, marque quem tirou.</li><li><b>Resenha honesta.</b> Conte como foi de verdade. Crítica é bem-vinda quando é construtiva.</li><li><b>Sem spam e sem venda.</b> Divulgação só no espaço dos DJs, e com algo para trocar.</li><li><b>Link seguro.</b> Só SoundCloud, Spotify, YouTube, Bandcamp e afins. Link suspeito é apagado.</li><li><b>Privacidade.</b> Não poste endereço, telefone ou foto de quem não autorizou.</li></ol><p style="margin:16px 0 0;color:var(--nw-mut);font-size:14px">A equipe da Brazilian Bayle modera. Qualquer pessoa pode denunciar um post, e quem quebra as regras perde o acesso ao BRB Network.</p></section>`, rail: wWhats() };
  }

  /* ---------- estrutura geral ---------- */
  function lateral(r) {
    const itens = [["inicio", "", "Início", ""], ["festas", "festas", "Festas", D.festas.length], ["djs", "djs", "DJs", nDJs()], ...(API ? [] : [["membros", "membros", "Membros", MEMBROS.length]]), ["regras", "regras", "Regras", ""]];
    const ativo = r.a === "festa" ? "festas" : r.a === "dj" ? "djs" : r.a === "post" ? (S.posts.find(p => p.id === r.b)?.espaco === "festa" ? "festas" : "djs") : r.a;
    return `<aside class="nw-side"><div class="nw-me">${API && !logado ? `<div><b>Visitante</b><small><a href="/conta" style="color:var(--y)">Entrar para participar</a></small></div>` : `${av(EU.nick)}<div><b>${esc(EU.nick)}</b><small>Membro do BRB Network</small></div>`}</div>
      <p class="nw-nav-t mono">Espaços</p><nav class="nw-nav" aria-label="Comunidade">${itens.map(([k, h, l, n]) => `<a href="#/${h}"${ativo === k ? ' aria-current="page"' : ""}>${l}${n !== "" ? `<span class="n">${n}</span>` : ""}</a>`).join("")}</nav></aside>`;
  }

  async function render(local) {
    if (!D || !S) return;
    const my = ++tok;
    const r = (() => { const [a, b] = (location.hash.replace(/^#\/?/, "") || "").split("/"); return { a: a || "inicio", b: decodeURIComponent(b || "") }; })();
    if (API && r.a === "membros") r.a = "inicio";
    const rota = r.a + "/" + r.b, y = window.scrollY;
    if (API) {
      try { await buscar(r); } catch (e) { if (my === tok) root.innerHTML = '<p class="nw-empty">Não consegui carregar a comunidade agora. Tente de novo em instantes.</p>'; return; }
      if (my !== tok) return;
    }
    const v = r.a === "festas" ? vFestas() : r.a === "festa" ? vFesta(r.b) : r.a === "djs" ? vDJs() : r.a === "dj" ? vDJ(r.b) : r.a === "post" ? vPost(r.b) : r.a === "membros" ? vMembros() : r.a === "regras" ? vRegras() : vInicio();
    root.innerHTML = `${API ? "" : `<div class="nw-demo"><span><b>Prévia local.</b> As festas e os DJs vêm da agenda do site. Os posts com a etiqueta Exemplo são de mentira, e o que você publicar aqui fica só neste navegador.</span><button type="button" class="nb sm" data-reset>Restaurar exemplos</button></div>`}
      <header class="nw-head"><div><span class="mono">BRB Network</span><div class="nw-title">Comunidade <em>Bayle</em></div><p class="nw-sub">Onde quem vive a pista conta como foi, mostra as fotos e troca ideia.</p></div></header>
      <div class="nw-shell">${lateral(r)}<div class="nw-main">${v.main}</div><div class="nw-rail">${v.rail}</div></div>`;
    document.title = `${v.titulo} · Comunidade BRB Network · Brazilian Bayle`;
    window.scrollTo(0, rota === ultimaRota ? y : 0); ultimaRota = rota;
  }

  /* ---------- ações ---------- */
  function comprimir(file) {
    return new Promise(ok => { const url = URL.createObjectURL(file), im = new Image(); im.onload = () => { const k = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL("image/webp", .78)); }; im.onerror = () => { URL.revokeObjectURL(url); ok(null); }; im.src = url; });
  }
  function erro(form, t) { const e = $(".nw-erro", form); if (e) { e.textContent = t; e.hidden = !t; } }
  async function publicarApi(form, ctx, texto, titulo, linkTxt) {
    const festa = ctx.espaco === "festa", btn = $("[type=submit]", form); btn.disabled = true;
    try {
      await BRB.network("post", { espaco: ctx.espaco, festa: ctx.festa || null, tipo: festa ? (texto ? "resenha" : "fotos") : rascunho.tipo, titulo, texto, link: linkTxt, fotos: rascunho.fotos, nota: festa ? rascunho.nota : 0 });
      Rt = 0; rascunho = novoRascunho(); await render(); toast("Publicado na comunidade");
    } catch (e) { btn.disabled = false; erro(form, e.message); }
  }
  function publicar(form) {
    const ctx = JSON.parse(form.dataset.comp), texto = $("textarea", form).value.trim(), titulo = ($("[name=titulo]", form)?.value || "").trim(), linkTxt = ($("[name=link]", form)?.value || "").trim();
    const festa = ctx.espaco === "festa";
    if (festa && !texto && !rascunho.fotos.length) return erro(form, "Escreva a resenha ou adicione pelo menos uma foto.");
    if (festa && texto && texto.length < 15) return erro(form, "A resenha está curta. Conte um pouco mais da noite.");
    if (!festa && texto.length < 10) return erro(form, "Escreva pelo menos uma frase.");
    const l = lerLink(linkTxt); if (l?.erro) return erro(form, l.erro);
    if (API) return publicarApi(form, ctx, texto, titulo, l ? l.url : "");
    const p = { id: "u-" + Date.now().toString(36), espaco: ctx.espaco, festa: ctx.festa || null, tipo: festa ? (texto ? "resenha" : "fotos") : rascunho.tipo, autor: { nick: EU.nick, papel: EU.papel }, titulo, texto, fotos: rascunho.fotos.slice(), link: l ? l.url : "", nota: festa ? rascunho.nota : 0, quando: new Date().toISOString(), curtidas: 0, comentarios: [], exemplo: false };
    S.posts.unshift(p); salvar(); rascunho = novoRascunho(); render(); toast("Publicado na comunidade");
  }

  root.addEventListener("click", e => {
    const t = e.target, g = s => t.closest(s);
    let el;
    if ((el = g("[data-like]"))) { const id = el.dataset.like; if (API) { acao("like", { id }).then(ok => ok && render()); } else { S.curtiu[id] = !S.curtiu[id]; salvar(); render(); } }
    else if ((el = g("[data-tipo]"))) { rascunho.tipo = el.dataset.tipo; const f = g("form"), tx = $("textarea", f).value, ti = $("[name=titulo]", f).value, li = $("[name=link]", f).value; render(true); const n = $(".nw-comp"); if (n) { $("textarea", n).value = tx; $("[name=titulo]", n).value = ti; $("[name=link]", n).value = li; } }
    else if ((el = g("[data-nota]"))) { const f = g("form"), tx = $("textarea", f).value; rascunho.nota = rascunho.nota === +el.dataset.nota ? 0 : +el.dataset.nota; render(true); $(".nw-comp textarea").value = tx; }
    else if ((el = g("[data-foto]"))) { const lb = document.createElement("div"); lb.className = "nw-lb"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-label", "Foto ampliada"); lb.innerHTML = `<img src="${esc(el.dataset.foto)}" alt="Foto ampliada"><button type="button" class="nb sm" data-lb-fechar>Fechar</button><p>Foto de ${esc(el.dataset.autor)}</p>`; document.body.appendChild(lb); $("[data-lb-fechar]", lb).focus(); }
    else if ((el = g("[data-aprovar]"))) { acao("aprovar", { id: el.dataset.aprovar }).then(ok => { if (ok) { toast("Post aprovado"); render(); } }); }
    else if ((el = g("[data-del]")) && API) { if (confirm("Apagar este post?")) acao("delete", { id: el.dataset.del }).then(ok => { if (!ok) return; if (location.hash.startsWith("#/post/")) location.hash = "#/"; else render(); }); }
    else if ((el = g("[data-del]"))) { if (confirm("Apagar este post?")) { S.posts = S.posts.filter(p => p.id !== el.dataset.del); salvar(); if (location.hash.startsWith("#/post/")) location.hash = "#/"; else render(); } }
    else if ((el = g("[data-report]"))) { if (API) acao("report", { id: el.dataset.report }).then(ok => ok && toast("Denúncia enviada à equipe. Obrigado por cuidar da comunidade.")); else toast("Denúncia enviada à equipe. Obrigado por cuidar da comunidade."); }
    else if (g("[data-whats]")) { if (WHATSAPP) window.open(WHATSAPP, "_blank", "noopener"); else toast("No site no ar, este botão abre o grupo de WhatsApp dos aprovados."); }
    else if ((el = g("[data-aba-festa]"))) { aba.festa = el.dataset.abaFesta; render(true); }
    else if ((el = g("[data-aba-dj]"))) { aba.dj = el.dataset.abaDj; render(true); }
    else if ((el = g("[data-filtro-tipo]"))) { tipoFiltro = el.dataset.filtroTipo; render(true); }
    else if ((el = g("[data-membro]"))) { membroFiltro = el.dataset.membro; render(true); }
    else if (g("[data-so]")) { filtro.so = !filtro.so; render(true); }
    else if ((el = g("[data-clube]"))) { filtro.clube = el.dataset.clube; render(true); }
    else if (g("[data-reset]")) { if (confirm("Apagar o que você publicou e voltar aos posts de exemplo?")) { S = semear(); salvar(); rascunho = novoRascunho(); render(); toast("Exemplos restaurados"); } }
  });
  document.addEventListener("click", e => { const lb = e.target.closest(".nw-lb"); if (lb && (e.target === lb || e.target.closest("[data-lb-fechar]"))) lb.remove(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") $$(".nw-lb", document).forEach(x => x.remove()); });
  root.addEventListener("input", e => { if (e.target.id === "nwQ") { filtro.q = e.target.value; const g = $("#nwFestas"); if (g) g.innerHTML = listaFestas(); } });
  root.addEventListener("submit", e => {
    e.preventDefault(); const f = e.target;
    if (f.dataset.comp) return publicar(f);
    if (f.dataset.comentar) {
      const tx = $("textarea", f).value.trim(); if (tx.length < 2) return erro(f, "Escreva o comentário.");
      if (API) { acao("comment", { id: f.dataset.comentar, texto: tx }).then(ok => ok && render()); return; }
      const p = S.posts.find(x => x.id === f.dataset.comentar); (p.comentarios ||= []).push({ autor: { nick: EU.nick, papel: EU.papel }, texto: tx, quando: new Date().toISOString() }); salvar(); render();
    }
  });
  root.addEventListener("change", async e => {
    if (!e.target.matches("[data-fotos]")) return;
    const f = e.target.closest("form"), tx = $("textarea", f).value, ti = $("[name=titulo]", f)?.value || "", li = $("[name=link]", f)?.value || "";
    const novas = (await Promise.all([...e.target.files].slice(0, 4 - rascunho.fotos.length).map(comprimir))).filter(Boolean);
    rascunho.fotos = rascunho.fotos.concat(novas).slice(0, 4); render(true);
    const n = $(".nw-comp"); if (n) { $("textarea", n).value = tx; if ($("[name=titulo]", n)) $("[name=titulo]", n).value = ti; if ($("[name=link]", n)) $("[name=link]", n).value = li; }
  });
  window.addEventListener("hashchange", () => { rascunho = novoRascunho(); render(); });

  fetch("/network-data.json").then(r => r.json()).then(async d => { D = d; if (API) { S = { v: 1, posts: [], curtiu: {} }; await sessao(); } else { S = carregar(); if (!S || S.v !== 1) { S = semear(); salvar(); } } render(); })
    .catch(() => { root.innerHTML = '<p class="nw-empty">Não consegui carregar os dados da comunidade agora. Tente de novo em instantes.</p>'; });
})();
