/* Vitrine da loja (/loja e /loja-feminina): faixa de ofertas, banners do topo, grade de camisetas
   e line-up de frases. Dados em src/data/vitrine.json. No HTML da página, <!--VITRINE_BANNERS-->,
   <!--VITRINE_PRODUTOS--> e <!--VITRINE_LINEUP--> são trocados por este conteúdo no build. */
const esc = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const IMG = "/assets/shop/estudio-hotprint/";
/* Versão leve (600 px) de cada foto, em assets/shop/sm/; gerada por scripts/fotos-pequenas.py.
   Se a versão leve ainda não existir, usa a foto original. */
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const sm = url => {
  const leve = path.posix.normalize(url.replace("/assets/shop/", "/assets/shop/sm/"));
  return fs.existsSync(path.join(ROOT, leve)) ? leve : url;
};
/* "fotos_quem" diz quem veste as fotos próprias da peça (padrão: homem; cropped: mulher).
   Foto própria só entra quando o modelo bate com o filtro; senão, a foto do estúdio desse modelo. */
const photo = (p, who, color) => {
  const own = p.fotos?.[color];
  const ownWho = p.fotos_quem || (p.tipo === "cropped" ? "mulher" : "homem");
  return sm(own && ownWho === who ? `/assets/shop/${own}.webp` : `${IMG}${p.foto}-${p.tipo}-${who}-${color}.webp`);
};
/* Na /loja-feminina o banner usa a mesma peça vestida pela modelo, quando a foto existe. */
let FEM = false, PRODUTOS = [];
const bannerFoto = f => {
  if (!FEM) return f;
  const troca = f.replace("-oversized-homem-", "-oversized-mulher-");
  if (troca !== f) return fs.existsSync(path.join(ROOT, "assets/shop/estudio-hotprint", troca + ".webp")) ? troca : f;
  for (const p of PRODUTOS) for (const [cor, own] of Object.entries(p.fotos || {})) {
    if (path.posix.normalize("estudio-hotprint/" + f) !== own || (p.fotos_quem || (p.tipo === "cropped" ? "mulher" : "homem")) === "mulher") continue;
    const nome = `${p.foto}-${p.tipo}-mulher-${cor}`;
    if (fs.existsSync(path.join(ROOT, "assets/shop/estudio-hotprint", nome + ".webp"))) return nome;
  }
  return f;
};
const CORES = { preta: ["Preta", "#0b0b0b"], "off-white": ["Off-white", "#ece6d8"], cinza: ["Grafite", "#4a4a48"], branca: ["Branca", "#ffffff"] };
const TIPO = { oversized: "Camiseta oversized", cropped: "Cropped" };
const SIZES = { oversized: ["P", "M", "G", "GG", "XG"], cropped: ["P", "M", "G", "GG"] };

/* faixa fixa logo abaixo do menu: promoções ligadas + condições de compra */
function ofertas(data) {
  const items = [...data.promocoes.filter(p => p.ativo).map(p => `<b>${esc(p.curto)}</b>`), ...(data.faixa_fixa || []).map(t => `<span>${esc(t)}</span>`)];
  if (!items.length) return "";
  const row = items.join('<i aria-hidden="true">✦</i>') + '<i aria-hidden="true">✦</i>';
  return `<p class="bbs-offers"><span class="sr-only">${items.map(t => t.replace(/<[^>]+>/g, "")).join(". ")}.</span><span class="bbs-offers-run" aria-hidden="true"><span>${row}</span><span>${row}</span></span></p>`;
}

/* vídeo de ambiente: o pôster (webp leve) entra no HTML; o vídeo só é baixado pelo loja-noite.js,
   quando está na tela e a pessoa não pediu menos movimento. -d = desktop, -m = celular. */
const ambiente = (base, alt, prio) => `<picture><source media="(max-width:700px)" srcset="${esc(base)}-m.webp"><img src="${esc(base)}-d.webp" alt="${esc(alt)}" width="1280" height="544"${prio ? ' fetchpriority="high"' : ' loading="lazy"'}></picture><video class="bbs-amb" muted loop playsinline preload="none" data-d="${esc(base)}-d.mp4" data-m="${esc(base)}-m.mp4" aria-hidden="true" tabindex="-1"></video>`;
const EQ = '<span class="bbs-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';

function banners(data) {
  const slides = [];
  const a = data.abertura, pi = data.porta;
  if (a && a.ativo && pi && pi.ativo) {
    /* abertura como porta da pista: vídeo da pista, mesma frase e faixa, botão de som */
    const tape = a.faixa.map(f => `<span>${esc(f)}</span><i>✦</i>`).join("");
    slides.push(`<article class="bbs-slide bbs-slide-faixa bbs-slide-pista" data-noite="0" data-noite-nome="Na porta" aria-roledescription="slide" aria-label="1 de BANNER_TOTAL">
<div class="bbs-pista-bg">${ambiente(pi.video, "", true)}<i class="bbs-pista-glow" aria-hidden="true"></i></div>
<div class="bbs-faixa-tape" aria-hidden="true"><div>${tape}${tape}</div></div>
<div class="bbs-slide-text"><p class="bbs-kicker"><span class="bbs-hora">23:00</span> · ${esc(pi.kicker)}</p><h2 class="bbs-faixa-title">${esc(a.frase)} <em>${esc(a.destaque)}</em></h2><div class="bbs-pista-cta"><a class="bbs-btn" href="#vitrine">${esc(pi.botao || a.botao)}</a><button type="button" class="bbs-ghost" data-som aria-pressed="false" hidden>${EQ}<span data-som-label>Ligar o som</span></button></div><p class="bbs-pista-hint" hidden>${esc(pi.aviso)}</p></div></article>`);
  } else if (a && a.ativo) {
    const tape = a.faixa.map(f => `<span>${esc(f)}</span><i>✦</i>`).join("");
    slides.push(`<article class="bbs-slide bbs-slide-faixa" aria-roledescription="slide" aria-label="1 de BANNER_TOTAL">
<img class="bbs-faixa-photo" src="${IMG}${esc(bannerFoto(a.foto))}.webp" alt="" width="860" height="1142" fetchpriority="high">
<div class="bbs-faixa-tape" aria-hidden="true"><div>${tape}${tape}</div></div>
<div class="bbs-slide-text"><p class="bbs-kicker">${esc(a.kicker)}</p><h2 class="bbs-faixa-title">${esc(a.frase)} <em>${esc(a.destaque)}</em></h2><a class="bbs-btn" href="#vitrine">${esc(a.botao)}</a></div></article>`);
  }
  const v = data.video;
  if (v && v.ativo) slides.push(`<article class="bbs-slide bbs-slide-video" aria-roledescription="slide" aria-label="${slides.length + 1} de BANNER_TOTAL">
<div class="bbs-video-wrap"><video src="${esc(v.src)}" poster="${esc(v.poster)}" muted loop playsinline preload="none" aria-label="DJ tocando para a pista, vista da cabine"></video>
<button type="button" class="bbs-video-toggle" aria-pressed="false"><span class="sr-only">Tocar o vídeo</span></button></div>
<div class="bbs-slide-text"><p class="bbs-kicker">${esc(v.kicker)}</p><h2 class="bbs-faixa-title">${esc(v.frase)} <em>${esc(v.destaque)}</em></h2><a class="bbs-btn" href="#vitrine">${esc(v.botao)}</a></div></article>`);
  data.promocoes.filter(p => p.ativo).forEach(p => slides.push(`<article class="bbs-slide bbs-slide-promo" aria-roledescription="slide" aria-label="${slides.length + 1} de BANNER_TOTAL">
<div class="bbs-promo-photos">${p.fotos.map(f => `<img src="${sm(`${IMG}${bannerFoto(f)}.webp`)}" alt="" width="860" height="1142" loading="lazy">`).join("")}</div>${p.selo ? `<p class="bbs-seal">${esc(p.selo)}</p>` : ""}
<div class="bbs-slide-text"><p class="bbs-kicker">${esc(p.kicker)}</p><h2 class="bbs-big">${esc(p.grande)}${p.linha ? `<small>${esc(p.linha)}</small>` : ""}</h2><a class="bbs-btn" href="#vitrine">${esc(p.botao)}</a><p class="bbs-note">${esc(p.nota)}</p></div></article>`));
  data.banners.forEach(b => slides.push(`<article class="bbs-slide bbs-slide-produto" aria-roledescription="slide" aria-label="${slides.length + 1} de BANNER_TOTAL">
<a class="bbs-slide-photo" href="/loja/${esc(b.slug)}" tabindex="-1" aria-hidden="true"><img src="${IMG}${esc(bannerFoto(b.foto))}.webp" alt="" width="860" height="1142"${slides.length ? ' loading="lazy"' : ' fetchpriority="high"'}></a>
<div class="bbs-slide-text"><p class="bbs-kicker">${esc(b.sub)}</p><p class="bbs-phrase" aria-hidden="true"><span>${esc(b.frase)}</span><span>${esc(b.frase)}</span></p><h2 class="sr-only">${esc(b.frase)}</h2><a class="bbs-btn" href="/loja/${esc(b.slug)}">${esc(b.botao)}</a></div></article>`));
  slides[0] = slides[0].replace('class="bbs-slide ', 'class="bbs-slide is-on ');
  const total = slides.length;
  return `${ofertas(data)}<section class="bbs-hero" data-promos="${esc(JSON.stringify(data.promocoes.filter(p => p.ativo).map(p => p.id)))}" aria-roledescription="carrossel" aria-label="Destaques da loja"><div class="bbs-track">${slides.join("").replace(/BANNER_TOTAL/g, total)}</div>
${total > 1 ? `<div class="bbs-dots" role="group" aria-label="Escolher destaque"><button type="button" class="bbs-arrow" data-step="-1" aria-label="Destaque anterior">‹</button>${slides.map((_, i) => `<button type="button" data-dot aria-label="Destaque ${i + 1}"${i ? "" : ' aria-current="true"'}></button>`).join("")}<button type="button" class="bbs-arrow" data-step="1" aria-label="Próximo destaque">›</button></div>` : ""}</section>`;
}

/* cores do card = as da página do produto (preta, off-white, grafite; a cropped "off-white" é a branca) */
const corNome = (p, c) => p.tipo === "cropped" && c === "off-white" ? "Branca" : CORES[c][0];
const corHex = (p, c) => p.tipo === "cropped" && c === "off-white" ? CORES.branca[1] : CORES[c][1];
const coresCard = p => (p.cores || (p.tipo === "cropped" ? ["preta", "off-white"] : ["preta", "off-white", "cinza"])).map(c => c === "branca" ? "off-white" : c);
const existe = url => fs.existsSync(path.join(ROOT, url.replace(/^\//, "")));
/* foto com modelo numa cor, se existir: própria da peça (se o modelo bate) ou a do estúdio */
const modelo = (p, who, cor) => {
  const own = p.fotos?.[cor], ownWho = p.fotos_quem || (p.tipo === "cropped" ? "mulher" : "homem");
  if (own && ownWho === who) return sm(`/assets/shop/${own}.webp`);
  const est = `${IMG}${p.foto}-${p.tipo}-${who}-${cor}.webp`;
  return existe(est) ? sm(est) : "";
};

function card(p) {
    const who = p.tipo === "cropped" ? "mulher" : "homem";
    const comFem = p.categorias.includes("feminino") && p.tipo !== "cropped";
    const cs = coresCard(p);
    /* por cor: foto da peça (scripts/pecas.py), modelo (h) e modelo no filtro Feminino (m) */
    const fotos = Object.fromEntries(cs.map(c => {
      const peca = `/assets/shop/peca/${p.id}-${c}.webp`;
      return [c, { p: existe(peca) ? sm(peca) : "", h: modelo(p, who, c), m: comFem ? modelo(p, "mulher", c) : "" }];
    }));
    const f0 = fotos.preta;
    const main = f0.p || photo(p, who, "preta"), alt = f0.p ? (f0.h || photo(p, who, "preta")) : photo(p, who, "off-white");
    const sizes = SIZES[p.tipo].map(s => `<button type="button" data-size="${s}" aria-pressed="false">${s}</button>`).join("");
    const dots = cs.map((c, k) => `<button type="button" class="bbs-dot" data-cor="${c}" style="--c:${corHex(p, c)}" aria-pressed="${k ? "false" : "true"}" aria-label="${esc(corNome(p, c))}"></button>`).join("");
    return `<article class="bbs-card" data-cat="${p.categorias.join(" ")} ${p.tipo}" data-id="${esc(p.id)}" data-tipo="${p.tipo}" data-price="${Number(String(p.preco).replace(",", ""))}" data-nome="${esc(p.nome)}" data-thumb="${photo(p, who, "preta")}" data-cor="preta" data-fotos="${esc(JSON.stringify(fotos))}"><a class="bbs-card-photo" href="/loja/${esc(p.slug)}"><img class="bbs-card-main${f0.p ? " bbs-card-peca" : ""}" src="${main}" alt="${esc(p.nome)}, ${TIPO[p.tipo].toLowerCase()} preta, estampa nas costas" width="860" height="1142" loading="lazy"><img class="bbs-card-alt" src="${alt}" alt="" width="860" height="1142" loading="lazy">${p.tipo === "cropped" ? `<span class="bbs-tag">Cropped</span>` : ""}</a>
<div class="bbs-card-info"><h3><a href="/loja/${esc(p.slug)}">${esc(p.nome)}</a></h3><p class="bbs-card-type">${TIPO[p.tipo]}</p><div class="bbs-card-row"><p class="bbs-price">R$ ${esc(p.preco)}</p><div class="bbs-colors" role="group" aria-label="Cor de ${esc(p.nome)}">${dots}</div></div><div class="bbs-sizes" role="group" aria-label="Tamanho de ${esc(p.nome)}">${sizes}</div><a class="bbs-buy" href="/loja/${esc(p.slug)}" aria-label="Comprar ${esc(p.nome)}">Comprar</a></div></article>`;
}

const hora = min => { const t = (23 * 60 + min) % 1440; return String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0"); };

/* grade dividida em coleções (drops), na ordem de data.colecoes; o que sobra vai para "Mais da loja" */
function produtos(data) {
  const byId = new Map(data.produtos.map(p => [p.id, p]));
  const usados = new Set();
  const grupos = (data.colecoes || []).map(c => ({ ...c, itens: c.ids.map(id => byId.get(id)).filter(Boolean) }));
  grupos.forEach(c => c.itens.forEach(p => usados.add(p.id)));
  const resto = data.produtos.filter(p => !usados.has(p.id));
  if (!grupos.length) return `<div class="bbs-grid">${resto.map(card).join("")}</div>`;
  if (resto.length) grupos.push({ nome: "Mais da loja", itens: resto });
  /* relógio da noite: as coleções vão das 00:30 às 03:00 (minutos contados a partir das 23:00) */
  const noite = data.porta && data.porta.ativo;
  const min = i => Math.round((90 + (grupos.length > 1 ? 150 * i / (grupos.length - 1) : 0)) / 5) * 5;
  return grupos.map((c, i) => {
    const id = "drop-" + c.nome.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const kicker = c.kicker ? esc(c.kicker) : i < (data.colecoes || []).length ? `Coleção ${String(i + 1).padStart(2, "0")}${c.sub ? " · " + esc(c.sub) : ""}` : "Outras peças";
    return `<section class="bbs-drop" id="${id}"${noite ? ` data-noite="${min(i)}" data-noite-nome="${esc(c.nome)}"` : ""} aria-labelledby="${id}-t"><header class="bbs-drop-head"><p class="bbs-kicker">${noite ? `<span class="bbs-hora">${hora(min(i))}</span> · ` : ""}${kicker}</p><h3 class="bbs-drop-title" id="${id}-t">${esc(c.nome)}</h3><p class="bbs-drop-n">${c.itens.length} ${c.itens.length === 1 ? "estampa" : "estampas"}</p></header><div class="bbs-grid">${c.itens.map(card).join("")}</div></section>`;
  }).join("");
}

/* line-up: todas as frases como cartaz de festa, cada uma leva à peça */
function lineup(data) {
  const acts = data.produtos.map((p, i) => `<li><a href="/loja/${esc(p.slug)}" data-photo="${photo(p, p.tipo === "cropped" ? "mulher" : "homem", "preta")}"${i % 3 === 1 ? ' class="is-y"' : ""}>${esc(p.nome)}</a></li>`).join("");
  return `<section class="bbs-lineup"${data.porta && data.porta.ativo ? ' data-noite="270" data-noite-nome="Line-up"' : ""} aria-labelledby="lineup-title"><p class="bbs-kicker">${data.porta && data.porta.ativo ? '<span class="bbs-hora">03:30</span> · ' : ""}Line-up da pista</p><h2 id="lineup-title" class="bbs-lineup-title">Escolha pela <em>frase.</em></h2><ol class="bbs-lineup-acts">${acts}</ol><img class="bbs-lineup-peek" alt="" width="860" height="1142" hidden></section>`;
}

/* fim da noite: nascer do sol, com a camiseta do horário */
function nascer(data) {
  const n = data.nascer_do_sol;
  if (!n || !n.ativo) return "";
  const p = data.produtos.find(x => x.id === n.produto);
  const peca = p && `/assets/shop/peca/${p.id}-preta.webp`;
  const card = p ? `<a class="bbs-sun-card" href="/loja/${esc(p.slug)}"><img src="${existe(peca) ? sm(peca) : photo(p, "homem", "preta")}" alt="${esc(p.nome)}, camiseta oversized preta, estampa nas costas" width="860" height="1142" loading="lazy"><span class="bbs-sun-card-info"><span class="bbs-kicker">${esc(n.produto_kicker)}</span><b>${esc(p.nome)}</b><span class="bbs-price">R$ ${esc(p.preco)}</span><span class="bbs-sun-card-go">Ver a camiseta →</span></span></a>` : "";
  return `<section class="bbs-sunrise" id="nascer" data-noite="406" data-noite-nome="Nascer do sol" aria-labelledby="sun-title"><div class="bbs-sun-bg">${ambiente(n.video, "", false)}</div>
<div class="bbs-sun-text"><p class="bbs-kicker"><span class="bbs-hora">05:46</span> · ${esc(n.kicker)}</p><h2 id="sun-title" class="bbs-sun-title">${esc(n.frase)} <em>${esc(n.destaque)}</em></h2><p class="bbs-sun-sub">${esc(n.sub)}</p><a class="bbs-btn" data-sun-cta data-vazio="${esc(n.botao)}" href="#vitrine">${esc(n.botao)}</a></div>${card}</section>`;
}

/* quantas peças entram num filtro como "feminino-oversized" (todas as palavras precisam bater) */
const conta = (data, ver) => data.produtos.filter(p => ver.split("-").every(t => [...p.categorias, p.tipo].includes(t))).length;
const verHref = ver => `/loja?ver=${encodeURIComponent(ver)}#vitrine`;

/* menu do topo: Masculino / Feminino / Acessórios, cada um com as linhas que já têm foto */
function menu(data) {
  const cats = data.menu.map((c, i) => {
    const slug = c.nome.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    const itens = c.itens.map(it => `<li><a href="${verHref(it.ver)}" data-ver="${esc(it.ver)}"><img src="${sm(`${IMG}${it.foto}.webp`)}" alt="" width="860" height="1142" loading="lazy"><span>${esc(it.nome)}<small>${conta(data, it.ver)} peças</small></span></a></li>`).join("");
    const todos = c.itens.length ? `<a class="bbs-menu-all" href="${verHref(slug)}" data-ver="${slug}">Ver tudo de ${esc(c.nome)} →</a>` : "";
    const breve = c.em_breve && c.em_breve.length ? `<p class="bbs-menu-soon"><b>Em breve</b> ${c.em_breve.map(esc).join(" · ")}</p>` : "";
    const vazio = c.itens.length ? "" : `<p class="bbs-menu-empty">Ainda não chegou. <a href="#dropForm">Avise-me no lançamento</a></p>`;
    return `<li><button type="button" class="bbs-cat" aria-expanded="false" aria-controls="menu-${slug}">${esc(c.nome)}<i aria-hidden="true">▾</i></button><div class="bbs-menu-panel" id="menu-${slug}" hidden><ul class="bbs-menu-items">${itens}</ul>${vazio}${todos}${breve}</div></li>`;
  }).join("");
  return `<nav class="bbs-cats" aria-label="Categorias"><ul>${cats}</ul></nav>`;
}

/* banners de categoria logo abaixo do carrossel */
function categorias(data) {
  const tiles = data.menu.map(c => {
    const slug = c.nome.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    if (!c.itens.length) return `<a class="bbs-tile bbs-tile-soon" href="#dropForm"><span class="bbs-tile-name">${esc(c.nome)}</span><span class="bbs-tile-sub">Em breve: ${c.em_breve.map(esc).join(", ").toLowerCase()}</span><span class="bbs-tile-cta">Avise-me</span></a>`;
    /* com "video", a categoria ganha o modelo em movimento (só em tela grande; no celular fica o pôster,
       que é o 1º quadro do próprio vídeo) */
    const midia = c.video ? `<img src="${esc(c.video)}.webp" alt="" width="540" height="720" loading="lazy"><video class="bbs-amb" muted loop playsinline preload="none" data-d="${esc(c.video)}.mp4" aria-hidden="true" tabindex="-1"></video>` : `<img src="${sm(`${IMG}${c.foto}.webp`)}" alt="" width="860" height="1142" loading="lazy">`;
    return `<a class="bbs-tile" href="${verHref(slug)}" data-ver="${slug}">${midia}<span class="bbs-tile-name">${esc(c.nome)}</span><span class="bbs-tile-sub">${c.itens.map(it => esc(it.nome)).join(" · ")}</span><span class="bbs-tile-cta">Ver ${conta(data, slug)} peças</span></a>`;
  }).join("");
  return `<section class="bbs-tiles" aria-label="Comprar por categoria">${tiles}</section>`;
}

module.exports = (body, data) => (FEM = body.includes('data-filter="feminino"'), PRODUTOS = data.produtos, body)
  .replace("<!--VITRINE_MENU-->", () => menu(data))
  .replace("<!--VITRINE_CATEGORIAS-->", () => categorias(data))
  .replace("<!--VITRINE_BANNERS-->", () => banners(data))
  .replace("<!--VITRINE_PRODUTOS-->", () => produtos(data))
  .replace("<!--VITRINE_LINEUP-->", () => lineup(data))
  .replace("<!--VITRINE_SUNRISE-->", () => nascer(data))
  .replace(/<!--VITRINE_TOTAL-->/g, () => String(data.produtos.length));
