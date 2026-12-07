/* Clubes do Brasil: /clubes (índice) e uma página por clube (/clubes/<slug>).
   Conteúdo de cada clube em src/data/clubes-paginas/<slug>.json (história, números, galeria, fontes).
   As festas saem dos mesmos arquivos da intermediação (temperatura.json e events-2026.json) e cada uma leva à sua
   página /intermediacao/<id>. Todo DJ citado, no texto ou no line-up, vira link para o verbete do DJ Index quando existe.
   No texto da história, [[Nome do DJ]] marca onde entra o link. */
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const MES3 = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const DIA3 = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

module.exports = function clubes({ paginas, temp, events, SITE, slugify, temDJ, fotoDJ, hoje, temFesta = () => true, nomeDJ = () => null }) {
  // festa sem página própria ainda: o cartão leva à lista da intermediação e o arquivo fica sem link
  const pid = f => [f.id, f.outroId].find(i => i && temFesta(i));
  const hf = f => pid(f) ? `/intermediacao/${pid(f)}` : "/intermediacao";
  const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const at = d => new Date(d + "T12:00:00Z");
  const br = d => `${d.slice(8)}/${d.slice(5, 7)}`;
  const lista = a => a.length > 1 ? a.slice(0, -1).join(", ") + " e " + a[a.length - 1] : a[0] || "";
  const img = (nome, alt, extra = "", sizes = "(min-width:1024px) 50vw, 100vw") =>
    `<img src="/assets/clubes/${nome}-1600.webp" srcset="/assets/clubes/${nome}-800.webp 800w, /assets/clubes/${nome}-1600.webp 1600w" sizes="${sizes}" alt="${esc(alt)}" decoding="async"${extra}>`;
  // DJ citado: link para o DJ Index quando o verbete existe, texto simples quando não
  // apelidos de line-up que apontam para o verbete certo (ex.: "Ratier" → Renato Ratier)
  const apelidos = Object.assign({}, ...paginas.map(p => p.apelidos || {}));
  const dj = n => { const s = slugify(apelidos[n] || n); return temDJ(s) ? `<a class="cl-djlink" href="/djindex/${s}">${esc(n)}</a>` : esc(n); };
  const texto = t => esc(t).replace(/\[\[([^\]]+)\]\]/g, (_, n) => dj(n.replace(/&amp;/g, "&")));

  const out = [];
  for (const c of paginas) {
    const pasta = `${c.slug}/`;
    const url = `/clubes/${c.slug}`;

    // festas do clube: arquivo + agenda, unidas pelo id (a agenda manda em foto, ingresso e tag)
    const porId = new Map();
    for (const e of events) if (c.venues.includes(e.venue) && e.lineup && e.lineup.length) porId.set(e.id, { ...e });
    for (const f of temp.festas || []) if (f.club === c.temperaturaClub) {
      // mesma festa com id diferente nos dois arquivos (ex.: surreal-park-… e surreal-…): casa pela data, vale o id da agenda
      let base = porId.get(f.id);
      if (!base) { const k = [...porId.keys()].find(k => porId.get(k).date === f.date && !(temp.festas || []).some(t => t.id === k)); if (k) { base = { ...porId.get(k), outroId: k }; porId.delete(k); } }
      porId.set(f.id, { ...(base || {}), ...f });
    }
    // festas só desta página (clube sem agenda própria nos arquivos): campo opcional festasExtras no JSON
    for (const f of c.festasExtras || []) if (!porId.has(f.id)) porId.set(f.id, { venue: c.nome, ...f });
    const festas = [...porId.values()].map(f => ({ ...f, lineup: [...new Set(f.lineup || [])] })).filter(f => f.lineup.length).sort((a, b) => a.date.localeCompare(b.date));
    const proximas = festas.filter(f => f.date >= hoje);
    const passadas = festas.filter(f => f.date < hoje && f.date >= "2026-01-01").reverse();

    // quem mais tocou (todas as festas do arquivo e da agenda)
    const conta = new Map();
    for (const f of festas) for (const n of f.lineup) { const s = slugify(apelidos[n] || n); const o = conta.get(s) || { n: nomeDJ(s) || apelidos[n] || n, k: 0 }; o.k++; conta.set(s, o); }
    const top = [...conta.entries()].filter(([s, o]) => o.k > 1 && temDJ(s)).sort((a, b) => b[1].k - a[1].k || a[1].n.localeCompare(b[1].n)).slice(0, 8);

    const chips = f => `<ul class="cl-chips">${f.lineup.slice(0, 8).map(n => `<li>${dj(n)}</li>`).join("")}${f.lineup.length > 8 ? `<li class="cl-mais">+${f.lineup.length - 8}</li>` : ""}</ul>`;
    const quando = d => { const x = at(d); return `${DIA3[x.getUTCDay()]}, ${x.getUTCDate()} de ${MESES[x.getUTCMonth()]}${d.slice(0, 4) !== hoje.slice(0, 4) ? " de " + d.slice(0, 4) : ""}`; };
    const card = f => `<article class="cl-fcard">
        <a class="cl-fdate" href="${hf(f)}" aria-label="${esc(f.name)}, ${esc(quando(f.date))}"><b>${f.date.slice(8)}</b><span>${MES3[+f.date.slice(5, 7) - 1]}${f.date.slice(0, 4) !== hoje.slice(0, 4) ? " " + f.date.slice(2, 4) : ""}</span></a>
        <div class="cl-fbody">
          <p class="mono cl-ftag">${esc(f.tag || (f.venue === "Arena Open" ? "Arena Open" : c.nome))} · ${esc(quando(f.date))}</p>
          <h3><a href="${hf(f)}">${esc(f.name)}</a></h3>
          ${chips(f)}
          <a class="cl-fgo mono" href="${hf(f)}">Line-up e ingressos →</a>
        </div>
      </article>`;
    const meses = [];
    for (const f of passadas) { const m = +f.date.slice(5, 7) - 1; if (!meses.length || meses[meses.length - 1].m !== m) meses.push({ m, l: [] }); meses[meses.length - 1].l.push(f); }
    const linhaArq = f => pid(f) ? `<li class="cl-arow"><a class="cl-adate mono" href="${hf(f)}">${br(f.date)}</a><div><h3><a href="${hf(f)}">${esc(f.name)}</a></h3><p>${f.lineup.map(dj).join(" · ")}</p></div><a class="cl-ago mono" href="${hf(f)}">Como foi →</a></li>`
      : `<li class="cl-arow"><span class="cl-adate mono">${br(f.date)}</span><div><h3>${esc(f.name)}</h3><p>${f.lineup.map(dj).join(" · ")}</p></div></li>`;

    const anos = Object.entries(c.djmag || {});
    // só pódio (Green Valley): degraus fixos; fora do pódio: quanto melhor a posição, mais alta a barra
    const podio = anos.every(([, p]) => p <= 3);
    const altura = p => podio ? [100, 72, 48][p - 1] : Math.max(8, 101 - p);
    const ranking = `<ol class="cl-rank" style="--n:${anos.length}" aria-label="Posição no Top 100 Clubs da DJ Mag, ano a ano">${anos.map(([a, p]) =>
      `<li class="cl-r p${p}${!podio && p === Math.min(...anos.map(([, q]) => q)) ? " melhor" : ""}" style="--h:${altura(p)}%"><span class="cl-rpos">${p}º</span><span class="cl-rbar" aria-hidden="true"></span><span class="cl-ry mono">${a.slice(2)}</span><span class="sr-only">${a}: ${p}º lugar</span></li>`).join("")}</ol>`;

    const historia = c.historia.map((h, i) => `<li class="cl-ti${h.foto ? " has-foto" : ""}">
        <p class="cl-tano">${esc(h.ano)}</p>
        <div class="cl-tcard">
          <h3 class="display">${esc(h.titulo)}</h3>
          <p>${texto(h.texto)}</p>
          ${h.foto ? `<figure class="cl-tfoto">${img(pasta + h.foto, c.galeria.find(g => g[0] === h.foto)?.[1] || c.nome, ' loading="lazy"', "(min-width:1024px) 40vw, 100vw")}</figure>` : ""}
        </div>
      </li>`).join("");

    const galeria = c.galeria.map(([f, alt, tam], i) => `<li class="cl-g${tam ? " cl-g-" + tam : ""}"><a href="/assets/clubes/${pasta}${f}-1600.webp" data-cl-foto="${i}" aria-label="Ampliar: ${esc(alt)}">${img(pasta + f, alt, ' loading="lazy"', tam === "largo" ? "(min-width:1024px) 60vw, 100vw" : "(min-width:1024px) 30vw, 50vw")}</a></li>`).join("");

    const desc = c.descricao;
    const meta = {
      path: url, nav: "clubes", ogType: "website",
      title: `${c.nome}: história, fotos e festas de ${c.cidade.split("/")[0]}`,
      description: desc,
      ogImage: `${SITE}/assets/clubes/${pasta}${c.hero}-1600.webp`, ogImageSize: c.heroTam || [1600, 1067], ogImageAlt: c.galeria.find(g => g[0] === c.hero)?.[1] || c.nome,
      preload: `<link rel="preload" as="image" href="/assets/clubes/${pasta}${c.hero}-1600.webp" imagesrcset="/assets/clubes/${pasta}${c.hero}-800.webp 800w, /assets/clubes/${pasta}${c.hero}-1600.webp 1600w" imagesizes="100vw">`,
      jsonld: [{
        "@context": "https://schema.org", "@type": "NightClub",
        name: c.nome, alternateName: c.grafias, url: SITE + url, description: desc,
        image: c.galeria.slice(0, 4).map(g => `${SITE}/assets/clubes/${pasta}${g[0]}-1600.webp`),
        address: { "@type": "PostalAddress", addressLocality: c.cidade.split("/")[0], addressRegion: c.cidade.split("/")[1], addressCountry: "BR" },
        foundingDate: c.fundacao, sameAs: [c.site, c.instagram].filter(Boolean),
        event: proximas.slice(0, 10).map(f => ({ "@type": "Event", name: f.name, startDate: f.date, url: SITE + hf(f), eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode", eventStatus: "https://schema.org/EventScheduled", location: { "@type": "Place", name: f.venue === "Arena Open" ? "Arena Open" : c.nome, address: { "@type": "PostalAddress", addressLocality: c.cidade.split("/")[0], addressRegion: c.cidade.split("/")[1], addressCountry: "BR" } }, performer: f.lineup.map(n => ({ "@type": "Person", name: n })) })),
      }, {
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        itemListElement: [["Início", "/"], ["Clubes do Brasil", "/clubes"], [c.nome, url]].map(([name, p], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + p })),
      }],
    };

    const body = `<article class="cl-page" aria-labelledby="t-clube">
  <header class="cl-hero">
    <figure class="cl-hero-bg" aria-hidden="true">${img(pasta + c.hero, "", ' fetchpriority="high"', "100vw")}</figure>
    <div class="wrap cl-hero-in">
      <nav class="crumbs mono" aria-label="Você está em"><a href="/clubes">Clubes do Brasil</a> <span aria-hidden="true">›</span> ${esc(c.nome)}</nav>
      <p class="mono y">${esc(c.kicker)}</p>
      <h1 class="display cl-title" id="t-clube">${esc(c.nome)}</h1>
      <p class="lead cl-lede">${esc(c.lede)}</p>
      <div class="cl-hero-cta">
        ${proximas.length ? `<a class="btn btn-y" href="#agenda">Próximas festas</a>` : ""}
        ${passadas.length ? `<a class="btn btn-line-light" href="#arquivo">Festas de 2026</a>` : ""}
        <a class="btn btn-line-light" href="#historia">A história</a>
      </div>
    </div>
  </header>

  <section class="cl-stats" aria-label="${esc(c.nome)} em números">
    <ul class="wrap">${c.stats.map(([n, t]) => `<li><b>${esc(n)}</b><span>${esc(t)}</span></li>`).join("")}</ul>
  </section>

  ${proximas.length ? `<section class="sec dark cl-sec" id="agenda" aria-labelledby="h-agenda">
    <div class="wrap">
      <div class="cl-head"><p class="mono y">${esc(c.agendaKicker || "Agenda")}</p><h2 class="display" id="h-agenda">Próximas <em>festas</em></h2>
      <p class="dim">${proximas.length} festa${proximas.length > 1 ? "s" : ""} anunciada${proximas.length > 1 ? "s" : ""}. Toque no DJ para conhecer o artista no DJ Index, ou na festa para ver o line-up completo e comprar ou vender ingresso pela intermediação.</p></div>
      <div class="cl-fgrid">${proximas.map(card).join("")}</div>
    </div>
  </section>` : ""}

  <section class="sec dark cl-sec cl-hist" id="historia" aria-labelledby="h-hist">
    <div class="wrap">
      <div class="cl-head"><p class="mono y">De ${esc(c.historia[0].ano)} até hoje</p><h2 class="display" id="h-hist">A <em>história</em></h2></div>
      <ol class="cl-tl">${historia}</ol>
    </div>
  </section>

  ${anos.length ? `<section class="sec dark cl-sec cl-djmag" aria-labelledby="h-rank">
    <div class="wrap">
      <div class="cl-head"><p class="mono y">DJ Mag Top 100 Clubs</p><h2 class="display" id="h-rank">${c.djmagTitulo}</h2>
      <p class="dim">${esc(c.djmagTexto)}</p></div>
      ${ranking}
      <p class="cl-nota mono">${esc(c.djmagFonte)}</p>
    </div>
  </section>` : ""}

  <section class="sec dark cl-sec" aria-labelledby="h-gal">
    <div class="wrap">
      <div class="cl-head"><p class="mono y">Fotos</p><h2 class="display" id="h-gal">A <em>casa</em></h2></div>
      <ul class="cl-gal">${galeria}</ul>
      <p class="cl-nota mono">${esc(c.fotosCredito)}</p>
      <ul class="cl-casa">${c.casa.map(([t, d]) => `<li><h3>${esc(t)}</h3><p class="dim">${esc(d)}</p></li>`).join("")}</ul>
    </div>
  </section>

  ${top.length ? `<section class="sec dark cl-sec" aria-labelledby="h-top">
    <div class="wrap">
      <div class="cl-head"><p class="mono y">De 2026 até o Carnaval 2027</p><h2 class="display" id="h-top">Quem mais <em>toca</em> aqui</h2>
      <p class="dim">Os nomes que mais aparecem nos line-ups da casa.</p></div>
      <ul class="cl-top">${top.map(([s, o]) => { const f = fotoDJ(s), link = temDJ(s);
        const inner = `${f ? `<img src="/${esc(f)}" alt="" width="96" height="96" loading="lazy" decoding="async">` : `<span class="cl-ini" aria-hidden="true">${esc(o.n.slice(0, 1))}</span>`}<b>${esc(o.n)}</b><span class="mono">${o.k} festas</span>`;
        return `<li>${link ? `<a href="/djindex/${s}">${inner}</a>` : `<span>${inner}</span>`}</li>`; }).join("")}</ul>
    </div>
  </section>` : ""}

  ${passadas.length ? `<section class="sec dark cl-sec" id="arquivo" aria-labelledby="h-arq">
    <div class="wrap">
      <div class="cl-head"><p class="mono y">Arquivo</p><h2 class="display" id="h-arq">As festas de <em>2026</em></h2>
      <p class="dim">${passadas.length} festas públicas da ${esc(c.nome)} neste ano, com o line-up de cada uma. Em cada festa, quem foi dá a nota para os DJs.</p></div>
      ${meses.map(({ m, l }) => `<h3 class="cl-mes mono">${MESES[m]}</h3><ul class="cl-arq">${l.map(linhaArq).join("")}</ul>`).join("")}
    </div>
  </section>` : ""}

  <section class="sec dark cl-sec cl-fim" aria-labelledby="h-onde">
    <div class="wrap cl-onde">
      <div><p class="mono y">Onde fica</p><h2 class="display" id="h-onde">${esc(c.cidade.split("/")[0])}, <em>${esc(c.cidade.split("/")[1])}</em></h2>
      <p class="dim">${esc(c.ondeTexto)}</p>
      <div class="cl-hero-cta"><a class="btn btn-y" href="${esc(c.mapa)}" target="_blank" rel="noopener">Ver no mapa ↗</a><a class="btn btn-line-light" href="${esc(c.site)}" target="_blank" rel="noopener nofollow">Site oficial ↗</a></div></div>
      <div class="cl-fontes"><h3 class="mono">Fontes</h3><ul>${c.fontes.map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener nofollow">${esc(t)}</a></li>`).join("")}</ul></div>
    </div>
  </section>
</article>`;
    out.push({ rel: `clubes/${c.slug}`, meta, body, card: { c, n: passadas.length, prox: proximas.length } });
  }

  // índice: por enquanto só os clubes que já têm página
  const idx = {
    path: "/clubes", nav: "clubes",
    title: "Clubes do Brasil: história, fotos e festas",
    description: "Os clubes de música eletrônica do Brasil: a história de cada casa, fotos, as festas do ano com line-up e a agenda da próxima temporada.",
  };
  const idxBody = `<section class="sec dark page-head cl-idx" aria-labelledby="t-clubes">
  <div class="wrap">
    <p class="mono y">Clubes do Brasil</p>
    <h1 class="display" id="t-clubes">As casas da <em>pista brasileira</em></h1>
    <p class="lead dim">A história de cada clube, as fotos, as festas do ano com o line-up e a agenda da próxima temporada.</p>
    <ul class="cl-idx-grid">${out.map(({ card: { c, n, prox } }) => `<li><a href="/clubes/${c.slug}">
      <figure>${img(c.slug + "/" + c.hero, "", ' loading="lazy"', "(min-width:1024px) 40vw, 100vw")}</figure>
      <div><p class="mono y">${esc(c.cidade)}</p><h2 class="display">${esc(c.nome)}</h2><p class="dim">${esc(c.lede)}</p><p class="mono">${n || prox ? `${n} festas em 2026 · ${prox} anunciadas` : "Sem festas na agenda de 2026"}</p></div></a></li>`).join("")}</ul>
  </div>
</section>`;
  return [{ rel: "clubes", meta: idx, body: idxBody }, ...out.map(({ rel, meta, body }) => ({ rel, meta, body }))];
};
