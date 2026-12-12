/* Página de produto da loja: uma URL indexável por estampa (/loja/<slug>).
   Dados em src/data/produtos.json. Preço, tamanhos e disponibilidade reais vêm do
   checkout (commerce.js atualiza a página se o valor do servidor for diferente). */
const PRICE_CENTS = 14990;
const SIZES = ["P", "M", "G", "GG", "XG"];
const COLORS = [["preta", "Preta", "#0b0b0b"], ["off-white", "Off-white", "#ece6d8"], ["cinza", "Grafite", "#373739"]];
const THAY8_VARIANTS = {
  "12-thay8": { color: "preta", image: "see-u-on-the-dance-floor-oversized-homem-preta.webp" },
  "12-thay8-preta-branca": { color: "preta", image: "see-u-on-the-dance-floor-preta-estampa-branca.webp" },
  "12-thay8-off-white-preta": { color: "off-white", image: "see-u-on-the-dance-floor-off-white-estampa-preta.webp" },
  "12-thay8-grafite-branca": { color: "cinza", image: "see-u-on-the-dance-floor-grafite-estampa-branca-v2.webp" },
};
const colorsFor = p => THAY8_VARIANTS[p.id] ? COLORS.filter(([value]) => value === THAY8_VARIANTS[p.id].color) : p.id === "15-thay6-branca" ? COLORS.slice(0, 1) : COLORS;
const MEASURES = [["P", "56,5", "72", "21"], ["M", "60", "77", "22"], ["G", "61", "77,5", "22,5"], ["GG", "65", "84", "23,5"], ["XG", "65,5", "88,5", "23,5"]];

// foto "só a peça" (scripts/pecas.py); as variantes de estampa branca na camiseta preta não têm essa foto
const SEM_PECA = ["12-thay8-preta-branca", "15-thay6-branca", "16-thay9-branca"];
const pecaSrc = (id, color) => {
  if (SEM_PECA.includes(id)) return "";
  const f = `assets/shop/peca/${id.replace(/-(?:preta|off-white|grafite)-(?:branca|preta)$/, "")}-${color}.webp`;
  return require("fs").existsSync(require("path").join(__dirname, "..", f)) ? "/" + f : "";
};
/* Os dois lados da pista: a cor da camiseta define o lado da página.
   Preta = noite, Grafite = nascer do sol, Off-white = dia (commerce.js troca o tema ao escolher). */
const LADO = { preta: "noite", cinza: "sol", "off-white": "dia" };
const LADO_NOME = { noite: "Noite", sol: "Nascer do sol", dia: "Dia" };
const OUTRO = { preta: "off-white", "off-white": "preta", cinza: "off-white" };
const glyph = lado => `<svg class="pdp-lado-g" viewBox="0 0 32 20" width="32" height="20" aria-hidden="true" focusable="false"><path d="M2 15.5h28" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>${
  lado === "noite" ? '<path d="M19.6 3.2a5.4 5.4 0 1 0 3.9 8.6 4.6 4.6 0 0 1-3.9-8.6z" fill="currentColor"/>'
  : lado === "sol" ? '<path d="M9.5 15.5a6.5 6.5 0 0 1 13 0z" fill="currentColor"/><path d="M16 4.2v2.4M7.6 7.9l1.7 1.7M24.4 7.9l-1.7 1.7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>'
  : '<circle cx="16" cy="7.2" r="4.8" fill="currentColor"/>'}</svg>`;
// última palavra do nome em itálico (regra da marca: uma palavra por título em Cormorant)
const titulo = name => { const i = name.lastIndexOf(" "); return i < 0 ? esc(name) : `${esc(name.slice(0, i))} <em>${esc(name.slice(i + 1))}</em>`; };
const temFoto = src => require("fs").existsSync(require("path").join(__dirname, "..", src));
const esc = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const money = c => "R$ " + (c / 100).toFixed(2).replace(".", ",");
const shot = (id, kind) => id === "19-pica-pantera" ? "/assets/shop/estudio-hotprint/pica-pantera-oversized-homem-preta.webp" : id === "17-thay1" ? "/assets/shop/estudio-hotprint/sorry-im-nonverbal-right-now-oversized-homem-preta.webp" : id === "16-thay9" && kind === "costas" ? "/assets/shop/bayle/16-thay9-preta-costas-v3.webp" : THAY8_VARIANTS[id] ? `/assets/shop/estudio-hotprint/${THAY8_VARIANTS[id].image}` : id === "07-keep-following" && kind === "costas" ? "/assets/shop/estudio-hotprint/keep-following-preta-centralizada-v2.webp" : id === "15-thay6-branca" ? "/assets/shop/estudio-hotprint/lost-in-the-groove-preta-branca-v3.webp" : id === "15-thay6" && kind === "costas" ? "/assets/shop/estudio-hotprint/lost-in-the-groove-preta-verde-v3.webp" : `/assets/shop/bayle/${id}-${kind}.webp`;
const backPhoto = (id, color) => id === "19-pica-pantera" ? "/assets/shop/estudio-hotprint/pica-pantera-" + (color === "preta" ? "oversized-homem-preta" : color === "cinza" ? "grafite-v2" : "off-white-v2") + ".webp" : id === "17-thay1" && color === "cinza" ? "/assets/shop/estudio-hotprint/nonverbal-grafite-v2.webp" : id === "17-thay1" ? "/assets/shop/estudio-hotprint/sorry-im-nonverbal-right-now-oversized-homem-" + color + ".webp" : id === "16-thay9" && color === "cinza" ? "/assets/shop/bayle/16-thay9-grafite-costas-v2.webp" : THAY8_VARIANTS[id] ? shot(id, "costas") : id === "15-thay6" && color === "off-white" ? "/assets/shop/estudio-hotprint/lost-in-the-groove-off-white-preta-v3.webp" : id === "15-thay6" && color === "cinza" ? "/assets/shop/estudio-hotprint/lost-in-the-groove-grafite-branca-v3.webp" : color === "preta" ? shot(id, "costas") : `/assets/shop/bayle/${id}${color === "preta" ? "" : "-" + color}-costas.webp`;

function schema(p, SITE, url) {
  const policy = { "@type": "MerchantReturnPolicy", "@id": `${SITE}/loja#devolucao`, applicableCountry: "BR", returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow", merchantReturnDays: 7, returnMethod: "https://schema.org/ReturnByMail" };
  const variants = colorsFor(p).flatMap(([color, label]) => SIZES.map(size => ({
    "@type": "Product",
    sku: `${p.id}-${color}-${size}`.toUpperCase(),
    name: `Camiseta Oversized ${p.name} · ${label} · ${size}`,
    image: SITE + backPhoto(p.id, color),
    color: label,
    size,
    offers: { "@type": "Offer", url: `${url}?cor=${color}&tamanho=${size}`, price: (PRICE_CENTS / 100).toFixed(2), priceCurrency: "BRL", availability: "https://schema.org/InStock", itemCondition: "https://schema.org/NewCondition", hasMerchantReturnPolicy: { "@id": policy["@id"] } },
  })));
  return [
    { "@context": "https://schema.org", "@graph": [
      policy,
      { "@type": "ProductGroup", "@id": url + "#produto", productGroupID: p.id.toUpperCase(), name: `Camiseta Oversized ${p.name}`, description: [p.lede, p.story].filter(Boolean).join(" "), url,
        brand: { "@type": "Brand", name: "Brazilian Bayle" }, category: "Vestuário > Camisetas", audience: { "@type": "PeopleAudience", suggestedGender: "unisex" },
        image: [SITE + shot(p.id, "costas"), SITE + shot(p.id, "frente"), SITE + shot(p.id, "completo")],
        variesBy: ["https://schema.org/color", "https://schema.org/size"], hasVariant: variants },
    ] },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Início", item: SITE + "/" },
      { "@type": "ListItem", position: 2, name: "Loja", item: SITE + "/loja" },
      { "@type": "ListItem", position: 3, name: `Camiseta ${p.name}`, item: url },
    ] },
  ];
}

function body(p, all) {
  const others = all.filter(o => o.id !== p.id && (!o.variantGroup || o.id === "12-thay8") && o.id !== "15-thay6-branca");
  const variants = p.id === "16-thay9" ? [
    {id:p.id, color:"preta", variantLabel:"Preta / Verde"},
    {id:"16-thay9-branca", color:"preta", variantLabel:"Preta / Branca"},
    {id:p.id, color:"off-white", variantLabel:"Off-white"},
    {id:p.id, color:"cinza", variantLabel:"Grafite"},
  ] : p.id === "15-thay6" ? [
    {id:p.id, color:"preta", variantLabel:"Preta / Verde"},
    {id:"15-thay6-branca", color:"preta", variantLabel:"Preta / Branca"},
    {id:p.id, color:"off-white", variantLabel:"Off-white / Preta"},
    {id:p.id, color:"cinza", variantLabel:"Grafite / Branca"},
  ] : p.variantGroup ? all.filter(o => o.variantGroup === p.variantGroup) : [];
  const primaryColor = colorsFor(p)[0][1];
  const peca = pecaSrc(p.id, colorsFor(p)[0][0]);
  const colorInputs = colorsFor(p).map(([value, label, hex], i) =>
    `<label class="pdp-swatch" data-lado="${LADO[value]}"><input type="radio" name="color" value="${value}"${i ? "" : " checked"}>${glyph(LADO[value])}<i>${LADO_NOME[LADO[value]]}</i><b><span style="--swatch:${hex}" aria-hidden="true"></span>${label}</b></label>`).join("");
  const lado0 = LADO[colorsFor(p)[0][0]];
  const doisLados = variants.length ? new Set(variants.map(v => v.color ?? THAY8_VARIANTS[v.id].color)).size > 1 : colorsFor(p).length > 1;
  const sizeInputs = SIZES.map(s => `<label class="pdp-size"><input type="radio" name="size" value="${s}" required><span>${s}</span></label>`).join("");
  return `<header class="commerce-nav"><a href="/loja" class="commerce-brand"><img class="commerce-logo" src="/assets/logo-grande-b6-240.webp" alt="Brazilian Bayle, voltar à loja" width="234" height="110"><img class="commerce-logo commerce-logo-dia" src="/assets/logo-dia-240.webp" alt="" width="468" height="214" loading="lazy"></a><div class="commerce-nav-links"><a href="/loja#catalogo">Coleção</a><button type="button" class="commerce-help" data-support-open aria-haspopup="dialog" aria-controls="supportDialog">Ajuda</button><a href="/sacola">Sacola (<span data-cart-count>0</span>)</a></div></header>
<div class="pdp" id="pdp" data-lado="${lado0}" data-product="${p.id}" data-name="${esc(p.name)}" data-price="${PRICE_CENTS}">
<nav class="pdp-crumbs" aria-label="Você está em"><ol><li><a href="/">Início</a></li><li><a href="/loja">Loja</a></li><li aria-current="page">${esc(p.name)}</li></ol></nav>
<div class="pdp-top">
<section class="pdp-gallery" aria-label="Fotos da camiseta ${esc(p.name)}">
<ul class="pdp-slides" id="pdpSlides">
${peca ? `<li class="pdp-slide pdp-slide-peca"><span class="pdp-face">Lado A · costas</span><img id="pdpPeca" src="${peca}" alt="Camiseta ${esc(p.name)} ${esc(primaryColor.toLowerCase())}, só a peça, de costas" width="860" height="1142" fetchpriority="high"></li>` : ""}
<li class="pdp-slide pdp-slide-main"><img id="pdpBack" src="${shot(p.id, "costas")}" alt="Camiseta ${esc(p.name)} ${esc(primaryColor.toLowerCase())}, vista de costas: ${esc(p.art)}" width="768" height="1024"${peca ? "" : ' fetchpriority="high"'}></li>
${p.studioOnly ? "" : `<li class="pdp-slide"><span class="pdp-face">Lado B · frente</span><img src="${shot(p.id, "frente")}" alt="Camiseta ${esc(p.name)} preta, vista de frente com o papagaio verde no peito" width="768" height="1024" loading="lazy"></li>`}
${p.noVideo ? "" : `<li class="pdp-slide"><video src="/assets/shop/bayle/andando/${p.id}-andando.mp4" poster="/assets/shop/bayle/andando/${p.id}-andando.webp" width="720" height="720" muted loop playsinline autoplay preload="none" aria-label="Vídeo da camiseta ${esc(p.name)} no corpo, girando"></video></li>`}
${p.studioOnly || ["13-papagaio-neon","15-thay6","16-thay9"].includes(p.id) ? "" : `<li class="pdp-slide pdp-slide-wide"><img src="${shot(p.id, "completo")}" alt="Camiseta ${esc(p.name)} preta, frente e costas lado a lado" width="1536" height="1024" loading="lazy"></li>`}
</ul>
<p class="pdp-dots" aria-hidden="true">${peca ? "<i></i>" : ""}<i></i>${p.studioOnly ? "" : ["13-papagaio-neon","15-thay6","16-thay9"].includes(p.id) ? "<i></i>" : "<i></i><i></i>"}${p.noVideo ? "" : "<i></i>"}</p>
${doisLados ? `<div class="pdp-vira" role="group" aria-label="Trocar o lado">${[...new Set((variants.length ? variants.map(v => v.color ?? THAY8_VARIANTS[v.id].color) : colorsFor(p).map(([v]) => v)))].sort((a, b) => ["preta", "cinza", "off-white"].indexOf(a) - ["preta", "cinza", "off-white"].indexOf(b)).map(c => `<button type="button" data-vira="${c}" aria-pressed="false" aria-label="${LADO_NOME[LADO[c]]}: ${COLORS.find(([v]) => v === c)[1].toLowerCase()}">${glyph(LADO[c])}<b>${LADO_NOME[LADO[c]]}</b></button>`).join("")}</div>` : ""}
<p class="pdp-mock">Mockup ilustrativo da cor selecionada.</p>
</section>
<section class="pdp-buy" aria-labelledby="pdpTitle">
<p class="pdp-kicker"><span id="pdpLadoNome">${lado0 === "sol" ? "Nascer do sol" : "Lado " + (lado0 === "dia" ? "do dia" : "da noite")}</span> · Camiseta oversized</p>
<h1 id="pdpTitle">${titulo(p.name)}</h1>
<p class="pdp-lede">${esc(p.lede)}</p>
<p class="pdp-price"><strong data-pdp-price>${money(PRICE_CENTS)}</strong><span>no Pix ou no cartão</span></p>
<form id="pdpForm" class="pdp-form" novalidate>
<fieldset class="pdp-colors"><legend>${variants.length ? "Escolha o seu lado" : 'Escolha o seu lado <output id="pdpColorName">' + esc(primaryColor) + '</output>'}</legend>
${variants.length ? `<div class="pdp-variant-links">${variants.map(v => `<label data-lado="${LADO[v.color ?? THAY8_VARIANTS[v.id].color]}">${glyph(LADO[v.color ?? THAY8_VARIANTS[v.id].color])}<input type="radio" name="variant" value="${v.color && v.color !== "preta" ? v.id + "-" + v.color : v.id}" data-product-id="${v.id}" data-color="${v.color ?? THAY8_VARIANTS[v.id].color}"${v.id === p.id && (!v.color || v.color === "preta") ? " checked" : ""}> ${esc(v.variantLabel)}</label>`).join("")}</div>` : `<div>${colorInputs}</div>`}</fieldset>
<p class="pdp-lado-linha" id="pdpLadoLinha" aria-live="polite"></p>
<fieldset class="pdp-sizes" aria-describedby="pdpFit"><legend>Tamanho<a href="#medidas" class="pdp-guide-link">Tabela de medidas</a></legend><div>${sizeInputs}</div></fieldset>
<p class="pdp-fit" id="pdpFit">Modelagem oversized: mais larga e mais comprida que a camiseta tradicional. No tamanho M, 60 cm de largura e 77 cm de comprimento.</p>
<p class="commerce-error" id="pdpError" role="alert"></p>
<button class="commerce-primary pdp-cta" type="submit" name="intent" value="buy" id="pdpBuy">Comprar agora</button>
<button class="pdp-add" type="submit" name="intent" value="add">Adicionar à sacola e continuar vendo</button>
<div class="commerce-notice pdp-added" id="pdpAdded" role="status" hidden></div>
${doisLados ? `<aside class="pdp-par" id="pdpPar" aria-labelledby="pdpParT" hidden><img id="pdpParImg" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" alt="" width="96" height="128"><div><h2 id="pdpParT">Leve os <em>dois</em> lados</h2><p id="pdpParTxt"></p><button type="button" class="pdp-par-btn" id="pdpParAdd">Levar as duas</button></div></aside>` : ""}
</form>
<form id="pdpFreight" class="pdp-freight" novalidate>
<label for="pdpCep">Calcule o frete e o prazo</label>
<div><input id="pdpCep" name="cep" inputmode="numeric" autocomplete="postal-code" placeholder="00000-000" maxlength="9" required><button type="submit">Calcular</button></div>
<p class="commerce-fine" id="pdpFreightResult" role="status" aria-live="polite"></p>
</form>
<ul class="pdp-trust">
<li><b>Pagamento seguro</b> pelo Mercado Pago, no Pix ou no cartão.</li>
<li><b>Entrega pelos Correios</b>, PAC ou SEDEX, para todo o Brasil.</li>
<li><b>7 dias para desistir</b> depois de receber, como garante o Código de Defesa do Consumidor.</li>
</ul>
</section>
</div>
<div class="pdp-info">
${p.story ? `<section class="pdp-block" aria-labelledby="estampa"><h2 id="estampa">A estampa</h2><p>${esc(p.story)}</p></section>` : ""}
<section class="pdp-block" aria-labelledby="detalhes"><h2 id="detalhes">Detalhes da peça</h2><ul class="pdp-list"><li>Camiseta oversized, de ombro caído e corpo amplo</li><li>Estampa grande nas costas: ${esc(p.art.replace(/^Estampa /, ""))}</li><li>Papagaio verde da Brazilian Bayle no peito</li><li>Cor: ${variants.length ? "Preta, Off-white e Grafite" : colorsFor(p).map(([, label]) => esc(label)).join(", ")}</li><li>Tamanhos do P ao XG</li></ul></section>
<section class="pdp-block" aria-labelledby="medidas-titulo" id="medidas"><h2 id="medidas-titulo">Tabela de medidas</h2><table class="pdp-table"><caption class="sr-only">Medidas da camiseta em centímetros</caption><thead><tr><th scope="col">Tamanho</th><th scope="col">Largura</th><th scope="col">Comprimento</th><th scope="col">Manga</th></tr></thead><tbody>${MEASURES.map(([s, w, l, m]) => `<tr><th scope="row">${s}</th><td>${w}</td><td>${l}</td><td>${m}</td></tr>`).join("")}</tbody></table><p class="pdp-note">Medidas da peça em centímetros. Para acertar, estenda uma camiseta sua sobre a mesa e compare a largura de axila a axila. Pode variar até 2 cm.</p></section>
<section class="pdp-block" aria-labelledby="duvidas"><h2 id="duvidas">Dúvidas frequentes</h2>
<details><summary>Qual tamanho escolher?</summary><p>A modelagem é oversized, então ela já veste larga. Compare a largura da tabela com uma camiseta que você gosta. Se quiser mais ajustada, escolha um tamanho abaixo do que você costuma usar.</p></details>
<details><summary>Quais são as formas de pagamento?</summary><p>Pix ou cartão de crédito, à vista, processados pelo Mercado Pago. O pagamento fica na página da Brazilian Bayle.</p></details>
<details><summary>Quanto custa o frete e quanto demora?</summary><p>Depende do CEP. Calcule acima ou na sacola: aparecem as opções PAC e SEDEX com valor e prazo em dias úteis.</p></details>
<details><summary>Posso desistir da compra?</summary><p>Sim. Você tem 7 dias depois de receber a peça para desistir, como garante o Código de Defesa do Consumidor (art. 49). Fale com a gente pelo botão Ajuda.</p></details>
</section>
</div>
<div class="pdp-horizonte" aria-hidden="true"><p>A pista tem <em>dois</em> lados.</p><span>Sol, som e suor.</span></div>
<section class="pdp-more" aria-labelledby="outras"><p class="pdp-kicker" id="pdpOutroNome">Do outro lado</p><h2 id="outras">Outras estampas da <em>coleção</em></h2><ul>${others.map(o => { const escura = shot(o.id, "costas"), c = backPhoto(o.id, "off-white"), clara = !THAY8_VARIANTS[o.id] && c !== escura && temFoto(c.slice(1)) ? c : ""; return `<li><a href="/loja/${o.slug}"${clara ? ' data-cor-clara' : ""}><img src="${escura}"${clara ? ` data-noite="${escura}" data-dia="${clara}"` : ""} alt="" width="768" height="1024" loading="lazy"><span>${esc(o.name)}</span><small>${money(PRICE_CENTS)}</small></a></li>`; }).join("")}</ul></section>
<p class="pdp-legal">Brazilian Bayle é um projeto independente, sem vínculo com os artistas citados nas estampas.</p>
<div class="pdp-bar" id="pdpBar" hidden><div><b>${esc(p.name)}</b><span data-pdp-price>${money(PRICE_CENTS)}</span></div><button type="button" class="commerce-primary" id="pdpBarBuy">Comprar</button></div>
</div>`;
}

module.exports = function productPages(products, SITE) {
  return products.filter(p => (!p.variantGroup || p.id === "12-thay8") && p.id !== "15-thay6-branca").map(p => {
    if (p.variantGroup) p = {...p, name:"See U on the Dance Floor", story:"See u on the dance floor em quatro combinações de camiseta e estampa.", art:"See You on the Dance Floor"};
    const url = `${SITE}/loja/${p.slug}`;
    const availableColors = colorsFor(p).map(([, label]) => label).join(", ");
    return {
      rel: `loja/${p.slug}`,
      meta: {
        path: `/loja/${p.slug}`, nav: "produto", funnel: true,
        title: `Camiseta Oversized ${p.name}`,
        description: `Camiseta oversized ${p.name} da Brazilian Bayle, com estampa grande nas costas. ${availableColors}, do P ao XG. ${money(PRICE_CENTS)}.`,
        ogImage: SITE + shot(p.id, "completo"), ogImageSize: [1536, 1024], ogImageAlt: `Camiseta ${p.name}, frente e costas`, ogType: "product",
        preload: `<link rel="preload" as="image" href="${shot(p.id, "costas")}" fetchpriority="high">`,
        jsonld: schema(p, SITE, url),
      },
      body: body(p, products),
    };
  });
};
module.exports.SIZES = SIZES;
module.exports.lados = { LADO, LADO_NOME, glyph, titulo };
