/* Uma página por festa: /intermediacao/<id> (ex.: /intermediacao/caos-2026-12-19).
   Antes da data: line-up com link para o DJ Index, clube e cidade, e a compra e venda de ingresso pela intermediação.
   Depois da data, no mesmo endereço: "Como foi", com a nota da pista, a nota de cada DJ e as resenhas (festa.js busca no banco).
   Fontes: src/data/temperatura.json (festas anunciadas) e src/data/events-2026.json (arquivo, inclui as que já passaram).
   O id é o mesmo nos dois arquivos e no banco (event_catalog e interest_events), então a página nunca muda de endereço. */
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const DIAS = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];

// casas do arquivo de eventos (nome do arquivo → nome de exibição e cidade); as da agenda já trazem a cidade
const CASAS = {
  "Greenvalley": ["Green Valley", "Camboriú/SC"], "Green Valley": ["Green Valley", "Camboriú/SC"], "Arena Open": ["Arena Open", "Camboriú/SC"],
  "Surreal Park": ["Surreal Park", "Camboriú/SC"], "Pedreira": ["Pedreira Paulo Leminski", "Curitiba/PR"], "Laroc": ["Laroc", "Valinhos/SP"],
  "Ame Club": ["Ame Club", "Valinhos/SP"], "Warung": ["Warung", "Itajaí/SC"], "P12": ["P12 Jurerê", "Florianópolis/SC"], "Club Vibe": ["Club Vibe", "Curitiba/PR"],
  "D-EDGE São Paulo": ["D-EDGE", "São Paulo/SP"], "D-EDGE Rio": ["D-EDGE Rio", "Rio de Janeiro/RJ"], "Terraza Music Park": ["Terraza Music Park", "Florianópolis/SC"],
  "CAOS": ["CAOS", "Campinas/SP"], "Matahari": ["Matahari", "Indaial/SC"], "Park Art": ["Park Art", "Pinhais/PR"], "Privilège Búzios": ["Privilège", "Búzios/RJ"],
  "El Fortin": ["El Fortin", "Porto Belo/SC"], "Parque Villa-Lobos": ["Parque Villa-Lobos", "São Paulo/SP"], "Fly 51": ["Fly 51", "Porto Alegre/RS"],
};

module.exports = function festas({ temp, events, SITE, slugify: slug0, temDJ, fotoDJ, hoje, alias = {} }) {
  // grafia do line-up que é o mesmo DJ de outro verbete (Ratier = Renato Ratier): src/data/dj-alias.json
  const slugify = n => alias[slug0(n)] || slug0(n);
  const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const at = d => new Date(d + "T12:00:00Z");
  const br = d => `${d.slice(8)}/${d.slice(5, 7)}/${d.slice(0, 4)}`;
  const longa = d => { const x = at(d); return `${DIAS[x.getUTCDay()]}, ${x.getUTCDate()} de ${MESES[x.getUTCMonth()]} de ${x.getUTCFullYear()}`; };
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const lista = a => a.length > 1 ? a.slice(0, -1).join(", ") + " e " + a[a.length - 1] : a[0] || "";

  // junta as duas fontes pelo id: a agenda (temperatura) manda em foto, ingresso, cidade e tag; o arquivo completa o resto
  const avaliaveis = new Set(events.map(e => e.id));
  const porId = new Map();
  for (const e of events) if (e.lineup && e.lineup.length) porId.set(e.id, { ...e });
  // a agenda às vezes usa outro id para a mesma festa (surreal-<data> x surreal-park-<data>): casa pela data e pela casa,
  // e o endereço fica com o id do arquivo, que é o dos votos, resenhas e fotos e não some depois da data.
  // O id da agenda segue nos botões de ingresso (tid) e vira redirecionamento 301 (aliases).
  const aliases = {};
  for (const f of temp.festas || []) {
    let key = f.id;
    if (!porId.has(key)) {
      const par = events.find(e => e.date === f.date && e.venue === f.venue && porId.has(e.id) && !porId.get(e.id).tid);
      if (par) { key = par.id; aliases[f.id] = par.id; }
    }
    porId.set(key, { ...(porId.get(key) || {}), ...f, id: key, tid: f.id });
  }
  const todas = [...porId.values()].map(f => {
    const casa = CASAS[f.venue] || [f.venue, f.cidade || ""];
    return { ...f, casa: casa[0], cidade: f.cidade || casa[1], lineup: [...new Set(f.lineup || [])] };
  }).filter(f => f.lineup.length && /^[a-z0-9-]+$/.test(f.id)).sort((a, b) => a.date.localeCompare(b.date));

  const titulo = f => f.name.toLowerCase() === f.casa.toLowerCase() || f.name.includes(f.casa) ? f.name : `${f.name} ${em(f.casa)}`;
  const em = casa => (["Pedreira Paulo Leminski", "Laroc", "Arena Open"].includes(casa) ? "na " : "no ") + casa;

  const paginas = todas.map(f => {
    const passou = f.date < hoje, url = `/intermediacao/${f.id}`;
    const [cidade, estado] = (f.cidade || "").split("/");
    const nomes = f.lineup;
    const djs = nomes.map(n => {
      const s = slugify(n), link = temDJ(s), foto = fotoDJ(s);
      const img = foto ? `<img src="/${esc(foto)}" alt="" width="64" height="64" loading="lazy" decoding="async">` : `<span class="fs-ini" aria-hidden="true">${esc(n.slice(0, 1))}</span>`;
      return link
        ? `<li><a class="fs-dj" href="/djindex/${s}">${img}<span><b>${esc(n)}</b><small class="mono">Ver no DJ Index</small></span></a></li>`
        : `<li><span class="fs-dj">${img}<span><b>${esc(n)}</b><small class="mono">Ainda sem verbete</small></span></span></li>`;
    }).join("");
    const outras = todas.filter(o => o.casa === f.casa && o.id !== f.id);
    const vizinhas = [...outras.filter(o => o.date >= hoje), ...outras.filter(o => o.date < hoje).reverse()].slice(0, 6);
    const h1 = titulo(f);
    const quando = cap(longa(f.date));
    const desc = passou
      ? `Como foi ${h1} em ${br(f.date)} (${f.cidade}): line-up com ${lista(nomes.slice(0, 5))}${nomes.length > 5 ? " e mais" : ""}, a nota da pista para cada DJ e as resenhas de quem foi.`
      : `Line-up de ${h1} em ${br(f.date)} (${f.cidade}): ${lista(nomes.slice(0, 6))}${nomes.length > 6 ? " e mais atrações" : ""}. Compre ou venda ingresso com a intermediação da Brazilian Bayle.`;
    const meta = {
      path: url, nav: "festa", ogType: "website",
      title: passou ? `${h1}, ${br(f.date)}: line-up e nota da pista` : `${h1}, ${br(f.date)}: line-up e ingressos`,
      description: desc,
      jsonld: [{
        "@context": "https://schema.org", "@type": "Event",
        name: h1, startDate: f.date, url: SITE + url,
        description: desc,
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        location: { "@type": "Place", name: f.casa, address: { "@type": "PostalAddress", addressLocality: cidade || f.casa, ...(estado ? { addressRegion: estado } : {}), addressCountry: "BR" } },
        image: [f.photo ? SITE + f.photo : SITE + "/assets/og-brazilian-v3.jpg"],
        organizer: { "@type": "Organization", name: f.casa },
        performer: nomes.map(n => ({ "@type": "Person", name: n, ...(temDJ(slugify(n)) ? { url: `${SITE}/djindex/${slugify(n)}` } : {}) })),
      }, {
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        itemListElement: [["Início", "/"], ["Intermediação de ingressos", "/intermediacao"], [h1, url]].map(([name, p], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + p })),
      }],
    };
    const acoes = passou ? "" : `
    <div class="fs-buy" id="tpAgenda">
      <button type="button" class="tp-ver" data-ver="${esc(f.tid || f.id)}">Comprar ingresso</button>
      <button type="button" class="tp-p2p" data-p2p="${esc(f.tid || f.id)}"><span>Vender ingresso</span></button>
      ${f.ticket ? `<a class="fs-oficial mono" href="${esc(f.ticket)}" target="_blank" rel="noopener nofollow">Site oficial de ingressos ↗</a>` : ""}
    </div>
    <p class="fs-garantia dim">Na intermediação, o suporte da Brazilian Bayle acompanha a troca: o vendedor só recebe depois que o ingresso chega em você.</p>`;
    const body = `<article class="sec dark page-head fs-page" aria-labelledby="t-festa" data-festa="${esc(f.id)}" data-data="${f.date}" data-avaliavel="${avaliaveis.has(f.id) ? 1 : 0}">
  <div class="wrap">
    <nav class="crumbs mono" aria-label="Você está em"><a href="/intermediacao">Intermediação de ingressos</a> <span aria-hidden="true">›</span> ${esc(f.casa)}</nav>
    <div class="fs-head${f.photo ? " has-photo" : ""}">
      ${f.photo ? `<figure class="fs-photo"><img src="${esc(f.photo)}" alt="${esc(nomes[0])}" width="500" height="500" decoding="async"></figure>` : ""}
      <div>
        <p class="mono y">${esc(f.tag || f.casa)} · ${esc(f.cidade)}</p>
        <h1 class="display" id="t-festa">${esc(f.name)}${h1 !== f.name ? ` <em>${esc(em(f.casa))}</em>` : ""}</h1>
        <p class="fs-when"><span class="fs-chip mono" data-festa-status>${passou ? "Aconteceu" : f.date === hoje ? "É hoje" : "Vem aí"}</span> ${esc(quando)}</p>
        <ul class="event-facts fs-facts">
          <li><span class="mono">Clube</span>${esc(f.casa)}</li>
          <li><span class="mono">Cidade</span>${esc(f.cidade)}</li>
          <li><span class="mono">Line-up</span>${nomes.length} ${nomes.length > 1 ? "atrações" : "atração"}${f.partial ? ", mais a anunciar" : ""}</li>
        </ul>${acoes}
      </div>
    </div>

    <section class="fs-sec" aria-labelledby="h-lineup">
      <h2 class="display" id="h-lineup">Line-up</h2>
      <p class="dim">Toque no nome para conhecer o DJ no DJ Index: trajetória, faixas marcantes e a opinião da pista.</p>
      <ul class="fs-lineup">${djs}</ul>
      ${f.partial ? `<p class="mono dim">Mais atrações a anunciar pelo clube.</p>` : ""}
    </section>

    <section class="fs-sec fs-nota" aria-labelledby="h-nota" data-festa-nota>
      <h2 class="display" id="h-nota">Como <em>foi</em></h2>
      <div class="fs-nota-box" aria-live="polite">
        <p class="dim">${passou ? "Carregando a nota da pista…" : `Depois da festa, a nota da pista aparece aqui: a média de cada DJ em som, harmonia, vibe e sofisticação, e as resenhas de quem estava lá. A avaliação abre assim que a festa acontece.`}</p>
      </div>
    </section>

    <section class="fs-sec fs-faq" aria-labelledby="h-faq">
      <h2 class="display" id="h-faq">Sobre a festa</h2>
      <h3>Quem toca em ${esc(h1)}?</h3>
      <p>${f.partial ? "Até agora, o line-up anunciado tem " : "O line-up tem "}${esc(lista(nomes))}.</p>
      <h3>Onde e quando é?</h3>
      <p>${esc(cap(longa(f.date)))}, ${esc(em(f.casa))}, em ${esc(f.cidade)}.</p>
      ${passou ? `<h3>Como foi a festa?</h3><p>Quem esteve lá dá a nota para cada DJ do line-up no ranking da Brazilian Bayle. A média e as resenhas ficam nesta página.</p>`
        : `<h3>Como comprar ingresso com segurança?</h3><p>Pela intermediação da Brazilian Bayle, quem compra paga pelo site e o vendedor só recebe depois que o ingresso é transferido e confirmado. Quem não vai mais pode anunciar o próprio ingresso aqui.</p>`}
    </section>

    ${vizinhas.length ? `<section class="fs-sec" aria-labelledby="h-mais">
      <h2 class="display" id="h-mais">Mais festas ${esc(em(f.casa).slice(0, 3))}<em>${esc(f.casa)}</em></h2>
      <ul class="fs-mais">${vizinhas.map(o => `<li><a href="/intermediacao/${o.id}"><span class="mono">${br(o.date)}</span><b>${esc(o.name)}</b><small>${esc(lista(o.lineup.slice(0, 4)))}${o.lineup.length > 4 ? "…" : ""}</small></a></li>`).join("")}</ul>
    </section>` : ""}
    <p class="fs-back"><a class="btn btn-line-light" href="/intermediacao">Ver todas as festas</a></p>
  </div>
</article>`;
    return { rel: `intermediacao/${f.id}`, meta, body };
  });
  return Object.assign(paginas, { aliases });
};
