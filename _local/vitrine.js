/* Vitrine da loja (/loja e /loja-feminina): banners do topo e grade de camisetas.
   Dados em src/data/vitrine.json. No HTML da página, <!--VITRINE_BANNERS--> e
   <!--VITRINE_PRODUTOS--> são trocados por este conteúdo no build. */
const esc = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const IMG = "/assets/shop/estudio-hotprint/";
const photo = (p, who, color) => `${IMG}${p.foto}-${p.tipo}-${who}-${color}.webp`;
const TIPO = { oversized: "Camiseta oversized", cropped: "Cropped" };

function banners(data) {
  const slides = [];
  const a = data.abertura;
  if (a && a.ativo) {
    const tape = a.faixa.map(f => `<span>${esc(f)}</span><i>✦</i>`).join("");
    slides.push(`<article class="bbs-slide bbs-slide-faixa" aria-roledescription="slide" aria-label="1 de BANNER_TOTAL">
<img class="bbs-faixa-photo" src="${IMG}${esc(a.foto)}.webp" alt="" width="860" height="1142" fetchpriority="high">
<div class="bbs-faixa-tape" aria-hidden="true"><div>${tape}${tape}</div></div>
<div class="bbs-slide-text"><p class="bbs-kicker">${esc(a.kicker)}</p><h2 class="bbs-faixa-title">${esc(a.frase)} <em>${esc(a.destaque)}</em></h2><a class="bbs-btn" href="#vitrine">${esc(a.botao)}</a></div></article>`);
  }
  data.banners.forEach((b, i) => slides.push(`<article class="bbs-slide bbs-slide-produto" aria-roledescription="slide" aria-label="${slides.length + 1} de BANNER_TOTAL">
<a class="bbs-slide-photo" href="/loja/${esc(b.slug)}" tabindex="-1" aria-hidden="true"><img src="${IMG}${esc(b.foto)}.webp" alt="" width="860" height="1142"${slides.length ? ' loading="lazy"' : ' fetchpriority="high"'}></a>
<div class="bbs-slide-text"><p class="bbs-kicker">${esc(b.sub)}</p><p class="bbs-phrase" aria-hidden="true"><span>${esc(b.frase)}</span><span>${esc(b.frase)}</span></p><h2 class="sr-only">${esc(b.frase)}</h2><a class="bbs-btn" href="/loja/${esc(b.slug)}">${esc(b.botao)}</a></div></article>`));
  data.promocoes.filter(p => p.ativo).forEach(p => slides.push(`<article class="bbs-slide bbs-slide-promo" aria-roledescription="slide" aria-label="Promoção">
<div class="bbs-promo-photos">${p.fotos.map(f => `<img src="${IMG}${esc(f)}.webp" alt="" width="860" height="1142" loading="lazy">`).join("")}</div>${p.selo ? `<p class="bbs-seal">${esc(p.selo)}</p>` : ""}
<div class="bbs-slide-text"><p class="bbs-kicker">${esc(p.kicker)}</p><h2 class="bbs-big">${esc(p.grande)}${p.linha ? `<small>${esc(p.linha)}</small>` : ""}</h2><a class="bbs-btn" href="#vitrine">${esc(p.botao)}</a><p class="bbs-note">${esc(p.nota)}</p></div></article>`));
  slides[0] = slides[0].replace('class="bbs-slide ', 'class="bbs-slide is-on ');
  const total = slides.length;
  return `<section class="bbs-hero" aria-roledescription="carrossel" aria-label="Destaques da loja"><div class="bbs-track">${slides.join("").replace(/BANNER_TOTAL/g, total)}</div>
${total > 1 ? `<div class="bbs-dots" role="group" aria-label="Escolher destaque">${slides.map((_, i) => `<button type="button" aria-label="Destaque ${i + 1}"${i ? "" : ' aria-current="true"'}></button>`).join("")}</div>` : ""}</section>`;
}

function produtos(data) {
  return data.produtos.map(p => {
    const who = p.tipo === "cropped" ? "mulher" : "homem";
    const fem = p.categorias.includes("feminino") && p.tipo !== "cropped" ? ` data-fem="${photo(p, "mulher", "preta")}" data-fem-alt="${photo(p, "mulher", "off-white")}"` : "";
    return `<article class="bbs-card" data-cat="${p.categorias.join(" ")} ${p.tipo}"><a class="bbs-card-photo" href="/loja/${esc(p.slug)}"><img class="bbs-card-main" src="${photo(p, who, "preta")}" alt="${esc(p.nome)}, ${TIPO[p.tipo].toLowerCase()} preta, de costas" width="860" height="1142" loading="lazy"${fem}><img class="bbs-card-alt" src="${photo(p, who, "off-white")}" alt="" width="860" height="1142" loading="lazy"><span class="bbs-tag">${p.tipo === "cropped" ? "Cropped" : "Oversized"}</span></a>
<div class="bbs-card-info"><h3><a href="/loja/${esc(p.slug)}">${esc(p.nome)}</a></h3><p class="bbs-card-type">${TIPO[p.tipo]}</p><div class="bbs-card-row"><p class="bbs-price">R$ ${esc(p.preco)}</p><p class="bbs-colors" aria-label="Cores: preta, off-white e cinza"><i style="--c:#0b0b0b"></i><i style="--c:#ece6d8"></i><i style="--c:#8a8a86"></i></p></div><a class="bbs-buy" href="/loja/${esc(p.slug)}" aria-label="Comprar ${esc(p.nome)}">Comprar</a></div></article>`;
  }).join("");
}

module.exports = (body, data) => body
  .replace("<!--VITRINE_BANNERS-->", () => banners(data))
  .replace("<!--VITRINE_PRODUTOS-->", () => produtos(data))
  .replace(/<!--VITRINE_TOTAL-->/g, () => String(data.produtos.length));
