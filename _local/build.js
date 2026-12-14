/* Monta o site em /dist a partir de src/pages.
   Cada página começa com um comentário <!--meta {...} --> e traz só o conteúdo do <main>.
   O layout (cabeçalho, menu lateral, rodapé, SEO) fica aqui, em um lugar só.
   Rodar: node _local/build.js */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "dist");
const SITE = "https://brazilianbayle.com.br";
const EMAIL = "contato@brazilianbayle.com.br";
const IG = "https://instagram.com/brazilianbayle";
const YEAR = 2026;

const NAV = [
  ["conta", "/conta", "Login / Cadastro"],
  ["ranking", "/ranking", "Avaliação dos DJs"],
  ["temperatura", "/intermediacao", "Intermediação de ingressos"],
  ["clubes", "/clubes", "Clubes do Brasil"],
  ["after", "/after", "Onde é o after?"],
  ["album", "/album", "Bayle All Stars Album"],
  ["clube", "/clube", "BB Network"],
  ["manifesto", "/manifesto", "Manifesto"],
  ["djindex", "/djindex", "DJ Index"],
  ["curitiba", "/curitiba", "Bayle Curitibano"],
  ["loja", "/loja", "Loja"],
  ["moderacao", "/moderacao", "Moderação", "owner"], // só aparece para o owner (session-menu.js)
];

const esc = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const ORG = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Brazilian Bayle",
  url: SITE,
  logo: `${SITE}/assets/icon-512.png`,
  email: EMAIL,
  sameAs: [IG],
  areaServed: "BR",
  description: "O Ranking da Pista Brasileira: todo DJ que toca aqui entra, a pista dá a nota. Votação da comunidade e o network BB Network.",
};

const WEBSITE = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Brazilian Bayle",
  url: SITE,
  inLanguage: "pt-BR",
  publisher: { "@type": "Organization", name: "Brazilian Bayle" },
};

const CLARITY_TAG = "<script type=\"text/javascript\">(function(c,l,a,r,i,t,y){\n    c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};\n    t=l.createElement(r);t.async=1;t.src=\"https://www.clarity.ms/tag/\"+i;\n    y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);\n})(window, document, \"clarity\", \"script\", \"zjw9clb29l\");</script>";

function layout(meta, body) {
  if (meta.nav === 'moderacao') return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Moderação · Brazilian Bayle</title><meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#1c2430"><link rel="icon" href="/assets/favicon-32.png"><link rel="stylesheet" href="/moderacao.css">${CLARITY_TAG}</head><body>${body.trim()}<script src="/assets/vendor/supabase-2.49.8.js"></script><script src="/backend-config.js"></script><script src="/backend.js"></script><script src="/events-2026.js"></script><script src="/moderation.js"></script></body></html>`;
  if (meta.nav === 'links') return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Links oficiais · Brazilian Bayle</title><meta name="robots" content="noindex"><meta name="description" content="${esc(meta.description)}"><link rel="canonical" href="${SITE}/links"><meta name="theme-color" content="#080908"><meta property="og:type" content="website"><meta property="og:title" content="Brazilian Bayle · Links oficiais"><meta property="og:description" content="${esc(meta.description)}"><meta property="og:url" content="${SITE}/links"><meta property="og:image" content="${SITE}/assets/og-brazilian-v3.jpg"><link rel="icon" href="/assets/favicon-32.png"><link rel="preload" href="/assets/fonts/syne-700.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/hero-dj-poster-800.webp" as="image"><link rel="stylesheet" href="/styles.css">${CLARITY_TAG}</head><body class="page-links"><a class="skip" href="#conteudo">Pular para os links</a>${body.trim()}<script src="/media-guard.js" defer></script></body></html>`;
  const url = SITE + (meta.path === "/" ? "/" : meta.path);
  const title = meta.path === "/" || meta.title.endsWith("Brazilian Bayle") ? meta.title : `${meta.title} · Brazilian Bayle`;
  const jsonld = [ORG, WEBSITE, ...(meta.jsonld || [])].map(j => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join("\n");
  const navLinks = NAV.map(([k, href, label, only], i) =>
    `<li${only ? " hidden data-owner-only" : ""}><a href="${href}"${meta.nav === k || (k === "temperatura" && meta.nav === "festa") ? ' aria-current="page"' : ""}><span class="mono">${String(i + 1).padStart(2, "0")}</span>${label}${only ? ' <span class="owner-badge" data-owner-badge hidden></span>' : ""}</a></li>`).join("\n        ");

  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
${meta.path === "/" ? '<meta name="facebook-domain-verification" content="a76rwocxwk5m6wwuu0yvz7ujgvik4l" />' : ""}
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(meta.description)}">
<link rel="canonical" href="${url}">
${meta.noindex ? '<meta name="robots" content="noindex">' : ""}
<meta name="theme-color" content="#FFD400">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="48x48" href="/assets/favicon-48.png">
<link rel="icon" type="image/png" sizes="192x192" href="/assets/icon-192.png?v=2">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png?v=2">
<meta property="og:type" content="${meta.ogType || "website"}">
<meta property="og:site_name" content="Brazilian Bayle">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(meta.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${meta.ogImage || SITE + "/assets/og-brazilian-v3.jpg"}">
<meta property="og:image:width" content="${meta.ogImageSize ? meta.ogImageSize[0] : 1200}">
<meta property="og:image:height" content="${meta.ogImageSize ? meta.ogImageSize[1] : 630}">
<meta property="og:image:alt" content="${esc(meta.ogImageAlt || "Brazilian Bayle · A pista é brasileira.")}">
<meta property="og:image:type" content="${meta.ogImage ? "image/webp" : "image/jpeg"}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(meta.description)}">
<meta name="twitter:image" content="${meta.ogImage || SITE + "/assets/og-brazilian-v3.jpg"}">
<link rel="preload" href="/assets/fonts/syne-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/intertight-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/styles.css">
${meta.nav === "after" ? '<link rel="stylesheet" href="/assets/vendor/leaflet-1.9.4/leaflet.css">' : ""}
${meta.preload || ""}
${jsonld}
${CLARITY_TAG}</head>
<body class="page-${meta.nav || "x"}${meta.funnel ? " is-funnel" : ""}">
<a class="skip" href="#conteudo">Pular para o conteúdo</a>

<!-- barra do celular -->
<div class="mbar">
  <button class="burger" id="burger" aria-label="Abrir menu" aria-expanded="false" aria-controls="side"><i></i><i></i></button>
  <p class="mbar-tag"><b><img class="mbar-wordmark" src="/assets/logo-menu-b6-240.webp" alt="Brazilian Bayle" width="115" height="54"></b></p>
  <div class="mbar-access">
  <a href="/" class="mbar-logo" aria-label="Brazilian Bayle, início"><img src="/assets/papagaio-logo.png?v=2" alt="" width="79" height="180"></a>
  <div class="account-nav"><a class="mbar-account" id="headerLogin" href="/conta">Entrar/Cadastrar</a><button type="button" class="header-user" id="headerUser" aria-expanded="false" aria-controls="headerAccountMenu" hidden><span id="headerNickname"></span><span aria-hidden="true">⌄</span></button><div class="header-account-menu" id="headerAccountMenu" hidden><a href="/conta">Configurações da conta</a><a href="/album">Meu álbum</a><a href="/moderacao" data-owner-only hidden>👑 Moderação <span class="owner-badge" data-owner-badge hidden></span></a><button type="button" id="headerSignOut">Sair da conta</button><p id="headerAccountStatus" role="status"></p></div></div>
  </div>
</div>

<!-- menu lateral fixo -->
<header class="side" id="side">
  <a href="/" class="side-logo" aria-label="Brazilian Bayle, início"><img src="/assets/logo.webp" alt="Brazilian Bayle" width="180" height="120"></a>
  <p class="side-tag"><span class="side-tag-1">Brazilian <em>Bayle</em></span><span class="side-tag-2">A pista é brasileira e sempre vai ser</span></p>
  <nav aria-label="Principal">
    <ul class="side-nav">
        ${navLinks}
    </ul>
  </nav>
  <a href="/clube#candidatura" class="btn btn-y side-cta">Faça parte</a>
  <div class="side-foot">
    <a href="${IG}" target="_blank" rel="noopener" class="mono">Instagram ↗</a>
    <span class="mono">Curitiba</span>
  </div>
</header>
<div class="scrim" id="scrim" hidden></div>

<div class="content">
  <div class="ticker" aria-hidden="true"><div class="ticker-track" id="ticker"></div></div>

  <main id="conteudo" tabindex="-1">
${body.trim()}
  </main>

  ${meta.funnel ? `<footer class="foot foot-funnel"><div class="wrap foot-bar mono"><span>© ${YEAR} Brazilian Bayle · Compra processada pelo Mercado Pago</span><nav aria-label="Ajuda e políticas"><a href="/suporte">Suporte</a><a href="/termos">Termos</a><a href="/privacidade">Privacidade</a><a href="mailto:${EMAIL}">${EMAIL}</a></nav></div></footer>` : `<footer class="foot">
    ${meta.nofootjoin ? "" : `<div class="wrap foot-join">
      <h2 class="display foot-title">Faça parte de tudo <em>isso.</em></h2>
      <div class="foot-cta">
        <a href="/clube#candidatura" class="btn btn-y">Quero fazer parte do BB Network</a>
        <a href="/ranking#votar" class="btn btn-ghost">Avaliar um DJ</a>
      </div>
    </div>`}
    <div class="wrap foot-cols">
      <div>
        <h3 class="mono">Navegue</h3>
        <ul>${NAV.filter(n => !n[3]).map(([, h, l]) => `<li><a href="${h}">${l}</a></li>`).join("")}</ul>
      </div>
      <div>
        <h3 class="mono">Contato</h3>
        <ul>
          <li><a href="mailto:${EMAIL}">${EMAIL}</a></li>
          <li><a href="${IG}" target="_blank" rel="noopener">Instagram @brazilianbayle</a></li>
          <li>Curitiba (PR)</li>
        </ul>
      </div>
      <div>
        <h3 class="mono">Legal</h3>
        <ul>
          <li><a href="/suporte">Suporte</a></li>
          <li><a href="/termos">Termos de uso</a></li>
          <li><a href="/privacidade">Política de privacidade</a></li>
        </ul>
      </div>
    </div>
    <div class="wrap foot-bar mono">
      <span>© ${YEAR} Brazilian Bayle · projeto independente, sem vínculo com os artistas e casas citados</span>
      <span>A pista é brasileira e sempre vai ser.</span>
    </div>
    <div class="wrap foot-dev"><span class="dev-seal mono">Powered by <b>Lucas Javas</b></span></div>
  </footer>`}
</div>

${fs.readFileSync(path.join(ROOT,"src/partials/support.html"),"utf8")}
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<button class="site-snd" type="button" id="site-snd" aria-pressed="false" aria-label="Ligar a música" title="Música"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path class="w1" d="M16.5 8.5a5 5 0 0 1 0 7"/><path class="w2" d="M19 6a8.5 8.5 0 0 1 0 12"/><path class="x" d="M17 9l5 6M22 9l-5 6"/></svg></button>
<audio id="site-aud" src="/assets/musica-fundo.m4a" loop preload="none"></audio>
<script src="/assets/vendor/supabase-2.49.8.js" defer></script>
<script src="/backend-config.js" defer></script>
<script src="/backend.js" defer></script>
<script src="/events-2026.js" defer></script>
<script src="/app.js" defer></script>

${["/loja","/loja-feminina","/sacola","/checkout"].includes(meta.path) || meta.nav === "produto" ? '<script src="/commerce.js" defer></script>' : ""}
${["/loja","/loja-feminina"].includes(meta.path) ? '<script src="/loja-vitrine.js" defer></script>' : ""}
<script src="/media-guard.js" defer></script>
<script src="/music.js" defer></script>
<script src="/card-effects.js" defer></script>
<script src="/support.js" defer></script>
<script src="/session-menu.js" defer></script>
<script src="/points-badge.js" defer></script>
${meta.nav === "gestao" ? '<script src="/management.js" defer></script>' : ""}
${meta.nav === "conta" ? '<script src="/account.js" defer></script>' : ""}
${meta.nav === "spotted" ? '<script src="/spotted.js" defer></script>' : ""}
${/^\/djindex\/./.test(meta.path) ? '<script src="/djedit.js" defer></script><script src="/djindex.js" defer></script>' : ""}
${meta.nav === "moderacao" ? '<script src="/moderation.js" defer></script>' : ""}
${meta.path === "/djindex" ? '<script src="/djhero.js" defer></script>' : ""}
${meta.nav === "ranking" ? '<script src="/euvi.js" defer></script>' : ""}
${meta.nav === "after" ? '<script src="/assets/vendor/leaflet-1.9.4/leaflet.js" defer></script><script src="/after.js" defer></script><script src="/assets/vendor/gsap-3.13.0.min.js" defer></script><script src="/assets/vendor/scrolltrigger-3.13.0.min.js" defer></script><script src="/after-motion.js" defer></script>' : ""}
${meta.nav === "album" ? '<script src="/album.js" defer></script>' : ""}
${meta.nav === "manifesto" ? '<script src="/manifesto.js" defer></script>' : ""}
${meta.nav === "temperatura" ? '<script src="/temperatura.js" defer></script><script src="/ingressos.js" defer></script>' : ""}
${meta.nav === "festa" ? '<script src="/ingressos.js" defer></script><script src="/festa.js" defer></script>' : ""}
</body>
</html>
`;
}

// imagens: srcset 800/1600 automático e fundos desfocados leves
function optimize(html) {
  html = html.replace(/<img([^>]*?) src="\/assets\/([\w-]+)-1600\.webp"(?![^>]*srcset)([^>]*)>/g, (m, a, name, z) =>
    fs.existsSync(path.join(ROOT, "assets", name + "-800.webp"))
      ? `<img${a} src="/assets/${name}-1600.webp" srcset="/assets/${name}-800.webp 800w, /assets/${name}-1600.webp 1600w" sizes="(min-width:1024px) calc(100vw - 260px), 100vw"${z}>`
      : m);
  // fundos desfocados: usa a miniatura de 48px já desfocada (≈350 bytes) em vez de desfocar no navegador
  html = html.replace(/(class="(?:sl-bg|mp-bg|drop-bg)"(?: aria-hidden="true")? style="background-image:url\(\/assets\/[\w-]+?)-(?:800|1600)\.webp\)"/g, '$1-blur.webp)"');
  return html;
}

function copyDir(src, dst, skip = () => false) {
  fs.mkdirSync(dst, { recursive: true });
  for (const f of fs.readdirSync(src)) {
    if (skip(f)) continue;
    const s = path.join(src, f), d = path.join(dst, f);
    const st = fs.statSync(s);
    if (st.isDirectory()) { copyDir(s, d, skip); continue }
    // só copia o que mudou (evita apagar e recriar tudo a cada build)
    if (fs.existsSync(d)) { const dt = fs.statSync(d); if (dt.size === st.size && dt.mtimeMs >= st.mtimeMs) continue }
    fs.copyFileSync(s, d);
  }
}

fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) if (f.endsWith(".html")) fs.rmSync(path.join(OUT, f), { force: true });

const pages = fs.readdirSync(path.join(ROOT, "src/pages")).filter(f => f.endsWith(".html"));
const urls = [];
// lastmod do sitemap: data do último commit dos arquivos de onde a página sai (mudança só de layout não conta)
const { execSync } = require("child_process");
const lastmod = {}, gitDates = {};
const gitDate = files => gitDates[files.join("|")] ??= (() => { try { return execSync(`git log -1 --format=%cs -- ${files.map(x => JSON.stringify(x)).join(" ")}`, { cwd: ROOT, encoding: "utf8" }).trim(); } catch { return ""; } })();
for (const f of pages) {
  const raw = fs.readFileSync(path.join(ROOT, "src/pages", f), "utf8");
  const m = raw.match(/^<!--meta\s*([\s\S]*?)-->/);
  if (!m) throw new Error(`${f}: falta o comentário <!--meta {...} -->`);
  const meta = JSON.parse(m[1]);
  let body = raw.slice(m[0].length);
  // álbum: dados montados no build (países, numeração e notas pela régua), sem script inline
  // loja: banners e grade de camisetas montados de src/data/vitrine.json
  if (body.includes("<!--VITRINE_PRODUTOS-->")) body = require("./vitrine.js")(body, JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/vitrine.json"), "utf8")));
  if (body.includes("<!--ALBUM_DATA-->")) body = body.replace("<!--ALBUM_DATA-->", () => JSON.stringify(require("./album.js")(ROOT)).replace(/</g, "\\u003c"));
  const html = optimize(layout(meta, body));
  const name = f.replace(/\.html$/, "");
  const out = path.join(OUT, `${name}.html`); // /ranking → ranking.html (cleanUrls no vercel.json)
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  if (!meta.noindex) { urls.push(meta.path); lastmod[meta.path] = gitDate([`src/pages/${f}`]); }
}

/* ---------- DJ Pédia: índice A–Z e um verbete por DJ (dados em src/data) ----------
   Todo DJ do ranking e do Bayle Curitibano tem página. Sem verbete pronto, a página sai com a ficha
   e "não informado" nos campos, para nenhum link do ranking cair num beco. */
const slugify = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const ini = s => s.replace(/[^A-Za-zÀ-ÿ ]/g, "").split(/\s+/).filter(Boolean).map(w => w[0]).join("").slice(0, 2).toUpperCase();
const readJson = f => JSON.parse(fs.readFileSync(path.join(ROOT, "src/data", f), "utf8"));
const HIDDEN = new Set(["vhoor", "tropkillaz"]); // fora da DJ Pédia por decisão do Lucas (categoria Funk removida); os dados seguem no álbum
const ALBUM_PEDIA = readJson("album-pedia.json").filter(a => !HIDDEN.has(a.slug)); // DJs do Bayle All Stars Album que ainda não tinham verbete
const DJLIST = [...readJson("djs.json"), ...readJson("curitiba.json").map(d => ({ ...d, curitiba: true })), ...ALBUM_PEDIA.map(a => ({ nome: a.nome, estilo: a.genero, grupo: a.grupo, album: a })), ...readJson("pedia-extra.json").map(e => ({ ...e, extra: true }))]; // pedia-extra: DJs só da DJ Pédia, sem figurinha
const PROFILES = Object.fromEntries(readJson("djpedia.json").map(p => [p.slug, p]));
const NI = "não informado";
const DJ_ALIAS = readJson("dj-alias.json"); // grafia do line-up -> slug do verbete (Ratier -> renato-ratier)
const DJ_PHOTOS = readJson("dj-photos.json");
// Dá o play: id do player oficial de cada DJ (Spotify, SoundCloud ou Deezer), montado por _local/dj-players.js
const DJ_PLAYERS = fs.existsSync(path.join(ROOT, "src/data/dj-players.json")) ? readJson("dj-players.json") : {};
const PLAYER_NAME = { spotify: "Spotify", soundcloud: "SoundCloud", deezer: "Deezer" };
// verbete automático dos DJs do álbum: só com o que está na figurinha (país, gênero, DJ Mag, início, faixa)
for (const a of ALBUM_PEDIA) {
  DJ_PHOTOS[a.slug] = { path: a.foto, thumb: a.thumb, source: "Fornecida pela Brazilian Bayle", width: a.w, height: a.h };
  const researched = PROFILES[a.slug];
  PROFILES[a.slug] = researched ? { pais_nome: a.paisNome, origem: a.paisNome, estilos: [a.genero], ...researched } : { ...{
    slug: a.slug, nome: a.nome, estilos: [a.genero], origem: a.paisNome, pais_nome: a.paisNome, ativo_desde: a.inicio ? String(a.inicio) : undefined,
    resumo: a.texto,
    historia: [[`País de origem: ${a.paisNome}. Gênero principal: ${a.genero}.`, a.djmag ? `Está na posição ${a.djmag} do DJ Mag Top 100 de 2026.` : "", a.inicio ? `Começou a carreira em ${a.inicio}.` : ""].filter(Boolean).join(" ")],
    faixas_marcantes: a.faixa ? [a.faixa] : [], marcos: a.djmag ? [`DJ Mag Top 100 de 2026: posição ${a.djmag}`] : [], fontes: [],
  } };
}
function rankingOrder() {
  try {
    const src = fs.readFileSync(path.join(ROOT, "app.js"), "utf8");
    const pick = re => (src.match(re) || [])[0] || "";
    const code = [pick(/function rnd\(seed\)[^\n]*/), pick(/const CRIT = \[[\s\S]*?\];/), pick(/const DJS = \[[\s\S]*?\]\];/), pick(/const SEED = \(\(\) => \{[\s\S]*?\}\)\(\);/)].join("\n");
    const seed = new Function(code + "\nreturn { SEED, CRIT };")();
    return seed.SEED.map(d => ({ n: d.name, nota: seed.CRIT.reduce((a, [k]) => a + d.sums[k] / d.w, 0) })).sort((a, b) => b.nota - a.nota).map(d => d.n);
  } catch { return readJson("djs.json").map(d => d.nome) } // sem o app.js, cai na ordem do djs.json
}
const writePage = (rel, meta, body, sources = []) => {
  const out = path.join(OUT, rel + ".html");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, optimize(layout(meta, body)));
  if (!meta.noindex) { urls.push(meta.path); if (sources.length) lastmod[meta.path] = gitDate(sources); }
};
/* ---------- Loja: uma página por camiseta (/loja/<slug>) ---------- */
fs.rmSync(path.join(OUT, "loja"), { recursive: true, force: true });
for (const pg of require("./produto.js")(readJson("produtos.json"), SITE)) writePage(pg.rel, pg.meta, pg.body, ["src/data/produtos.json", "_local/produto.js"]);
for (const pg of require("./cropped.js")(readJson("croppeds.json"), SITE)) writePage(pg.rel, pg.meta, pg.body, ["src/data/croppeds.json", "_local/cropped.js"]);
const djPhoto = s => DJ_PHOTOS[s]?.path || ["webp", "jpg"].map(x => `assets/djs/${s}.${x}`).find(f => fs.existsSync(path.join(ROOT, f)));
{
  fs.rmSync(path.join(OUT, "djindex"), { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  const sorted = [...DJLIST].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR", { sensitivity: "base" }));
  // gênero principal = o primeiro da ficha; dentro de cada gênero, a ordem do ranking (notas da pré-temporada do app.js)
  const cap = g => g ? g[0].toUpperCase() + g.slice(1).toLowerCase() : "Outros";
  // só 6 seções de gênero (mais o Bayle Curitibano): House, Techno, Tech house, Trance, EDM e Disco. Critério: os grooves de house (inclui bass, big room, EDM, disco, garage, pop)
  // ficam em House (big room, EDM, electro e pop dance vão para EDM; disco e nu-disco para Disco); o que é mais rápido, escuro ou de rave (hard techno, breaks, drum and bass, jungle, dubstep) fica em Techno;
  // trance, psy e o melódico eufórico ficam em Trance; Tech house segue só com os de tech house.
  const SECTION = { "House": "House", "Deep house": "House", "Afro house": "House", "Bass house": "House", "Brazilian bass": "House", "Bass": "House", "Big room": "EDM", "Edm": "EDM", "EDM": "EDM", "Electro": "EDM", "Pop": "EDM", "Disco": "Disco", "Garage": "House", "Indie": "House", "Progressive": "House", "Eletrônica": "House",
    "Techno": "Techno", "Hard techno": "Techno", "Breaks": "Techno", "Drum and bass": "Techno", "Jungle": "Techno", "Dubstep": "Techno",
    "Tech house": "Tech house", "Trance": "Trance", "Psytrance": "Trance" };
  const SECTION_OVERRIDE = { "dj-stingray-313": "Techno", excision: "Techno", rezz: "Techno", skrillex: "Techno", subtronics: "Techno", "ben-ufo": "Techno", illenium: "Trance", "seven-lions": "Trance", "gigi-d-agostino": "Trance", makka: "Trance", felpo: "Techno", oktn: "Techno" };
  const rawGenre = d => d.curitiba ? "Bayle Curitibano" : d.extra ? d.grupo : d.album ? d.grupo : cap((PROFILES[slugify(d.nome)]?.estilos || [])[0] || d.estilo);
  // quando o verbete diz que o primeiro estilo é tech house, techno ou trance, a seção segue o verbete
  const byStyle = d => { const e = String((PROFILES[slugify(d.nome)]?.estilos || [])[0] || "").toLowerCase();
    return /tech house/.test(e) ? "Tech house" : /trance/.test(e) ? "Trance" : /techno|schranz|gabber|hardcore/.test(e) ? "Techno" : /disco/.test(e) ? "Disco" : /big room|edm|electro house|dance-pop|dance pop|pop dance|pop eletrônico|future bass|hardstyle|trap|mainstage/.test(e) ? "EDM" : ""; };
  const genreOf = d => d.curitiba ? SECTION_OVERRIDE[slugify(d.nome)] || "House" : SECTION_OVERRIDE[slugify(d.nome)] || byStyle(d) || SECTION[rawGenre(d)] || "House";
  const rank = rankingOrder();
  const pos = d => d.curitiba ? 1000 + DJLIST.indexOf(d) : d.extra ? 3000 + DJLIST.indexOf(d) : d.album ? 2000 + d.album.ordem : (rank.indexOf(d.nome) + 1 || 999);
  const groups = {};
  [...DJLIST].sort((a, b) => pos(a) - pos(b)).forEach(d => (groups[genreOf(d)] ||= []).push(d));
  Object.values(groups).forEach(g => g.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR", { sensitivity: "base" }))); // cada seção em ordem alfabética
  const FIRST = ["House", "Techno", "Tech house", "Trance", "EDM", "Disco"];
  const letters = Object.keys(groups).sort((a, b) =>
    ((FIRST.indexOf(a) + 1 || 99) - (FIRST.indexOf(b) + 1 || 99)) ||
    groups[b].length - groups[a].length || a.localeCompare(b, "pt-BR"));
  const gid = g => slugify(g);
  // subgêneros que cada seção abriga (aparecem ao lado do título, em letra menor)
  const SUBGENRES = {
    "House": ["Deep house", "Melodic house", "Progressive house", "Afro house", "Electro house", "Minimal house", "Bass house", "Brazilian bass", "UK garage", "Future house", "Indie dance", "Acid house"],
    "Techno": ["Melodic techno", "Minimal techno", "Hard techno", "Acid techno", "Detroit techno", "Peak-time techno", "Industrial techno", "Progressive techno"],
    "Tech house": ["Deep tech", "Minimal tech", "Bass house", "Minimal house"],
    "Trance": ["Psytrance", "Progressive trance", "Full-on", "Progressive psytrance", "Goa trance", "Uplifting trance", "Psychedelic trance", "Vocal trance"],
    "EDM": ["Electro house", "Big room", "Progressive house", "Dance-pop", "Future bass", "Dutch house", "Moombahton", "Trap", "Hardstyle"],
    "Disco": ["Nu disco", "Disco house", "French house", "Balearic"],
  };
  const listed = sorted;
  const done = listed.filter(d => PROFILES[slugify(d.nome)]?.fontes?.length || PROFILES[slugify(d.nome)]?.fonte_texto).length; // verbete pesquisado = tem fonte listada ou texto da Bayle
  // marca d'água do hero: as 5 primeiras são fixas (Daft Punk, Alok, Miss Monique, GENX, Greggio); o resto o djhero.js embaralha
  const HERO_DJS = ["daft-punk", "alok", "miss-monique", "genx", "greggio", "vintage-culture", "mano-le-tough", "max-styler", "gigi-dagostino", "avicii", "boris-brejcha", "eli-iwasa"]
    .map(s => ["assets/album/fotos/" + s + ".webp", "assets/djs/" + s + ".webp"].find(p => fs.existsSync(path.join(ROOT, p)))).filter(Boolean);
  writePage("djindex", {
    path: "/djindex", nav: "djindex", title: "DJ Index · Conheça os DJs",
    description: "A enciclopédia da pista global: os principais DJs do Brasil e do mundo, organizados por gênero, com origem, início de carreira e trajetória de cada artista.",
  }, `
<section class="sec dark page-head wiki dxw-host" aria-labelledby="t-wiki">
  <div class="dxw" aria-hidden="true"><div class="dxw-portrait">${HERO_DJS.map((s, i) => `<img${i ? "" : " class=\"on\""} src="/${s}" alt="" width="600" height="600"${i ? " loading=\"lazy\"" : ""}>`).join("")}</div></div>
  <div class="wrap">
    <p class="mono y">DJ Index · ${listed.length} DJs · ${done} verbetes completos</p>
    <h1 class="display" id="t-wiki">Conheça os <em>DJs</em></h1>
    <p class="lead dim">A enciclopédia da pista global. Os principais DJs do Brasil e do mundo, organizados por gênero: de onde vieram, como começaram, o que tocam e a trajetória até aqui. Toque no nome para abrir o verbete.</p>
    <div class="catalog-search"><label for="wikiSearch" class="mono">Buscar DJ</label><input type="search" id="wikiSearch" placeholder="Nome, gênero ou cidade" autocomplete="off" aria-controls="wikiResults"><p id="wikiCount" class="hint" role="status"></p></div>
    <div class="wiki-list" id="wikiResults">
      ${letters.map(l => `<section class="wiki-letter wiki-genre" id="genero-${gid(l)}" aria-labelledby="h-${gid(l)}">
        <h2 class="wiki-l" id="h-${gid(l)}">${l}${SUBGENRES[l] ? `<span class="wiki-sub">${SUBGENRES[l].join(" · ")}</span>` : ""}<small class="mono">${groups[l].length} DJ${groups[l].length > 1 ? "s" : ""}</small></h2>
        <ul>${groups[l].map(d => { const s = slugify(d.nome), p = PROFILES[s], full = p?.fontes?.length || p?.fonte_texto;
          return `<li id="${s}"><a class="wiki-item${full ? "" : " is-soon"}" href="/djindex/${s}">
            ${DJ_PHOTOS[s] ? `<img class="wiki-portrait" src="/${DJ_PHOTOS[s].thumb}?v=2" alt="${esc(d.nome)}" width="384" height="288" loading="lazy" decoding="async">` : `<span class="ge-badge" aria-hidden="true">${ini(d.nome)}</span>`}
            <span class="wiki-name">${esc(d.nome)}</span>${Object.entries(DJ_ALIAS).filter(([, v]) => v === s).map(([k]) => `<span class="sr-only"> ${esc(k.replace(/-/g, " "))}</span>`).join("")}
            <span class="wiki-meta">${d.curitiba ? "Bayle Curitibano" : (p?.origem && p.origem !== NI ? p.origem + " · " : "") + d.estilo}</span>
            <span class="wiki-status mono">${full ? "Ler verbete →" : d.album ? "Ver ficha →" : "Ficha em construção →"}</span>
          </a></li>` }).join("")}</ul>
      </section>`).join("")}
    </div>
    <p class="example-note mono">Os textos são enviados pela Brazilian Bayle, reunidos de todas as fontes públicas.</p>
  </div>
</section>`, ["src/data/djs.json", "src/data/curitiba.json", "src/data/album-pedia.json", "src/data/pedia-extra.json", "src/data/djpedia.json"]);

  const list = arr => (arr || []).filter(Boolean);
  for (const d of sorted) {
    const s = slugify(d.nome), p = { nome: d.nome, estilos: d.estilo ? [d.estilo] : [], ...PROFILES[s] };
    const v = x => (x && String(x).trim()) || NI;
    const box = [["Nome artístico", p.nome], ["Nome real", v(p.nome_civil)], ...(p.nascimento || !p.pais_nome ? [["Local de nascimento", v(p.nascimento)]] : [["País", p.pais_nome]]), ["DJ desde", v(p.ativo_desde)],
      ["Principais gêneros", v(list(p.estilos).join(", "))], ...(list(p.gravadoras).length ? [["Selos", p.gravadoras.join(", ")]] : [])];
    const img = djPhoto(s), foto = p.foto;
    const play = ["spotify", "soundcloud", "deezer"].map(k => [k, DJ_PLAYERS[s]?.[k]]).find(x => x[1]);
    const sec = (id, title, html) => html ? `<section class="wiki-sec" aria-labelledby="${id}"><h2 id="${id}">${title}</h2>${html}</section>` : "";
    const ul = arr => list(arr).length ? `<ul>${list(arr).map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : "";
    const full = list(p.historia).length > 0;
    const hist = full ? p.historia.map(x => `<p>${esc(x)}</p>`).join("")
      : `<p>Ainda não reunimos fontes confiáveis sobre a trajetória de ${esc(p.nome)}. Este verbete está em construção, e os campos sem informação aparecem como "não informado".</p>`;
    const kind = d.curitiba ? "Bayle Curitibano" : d.extra ? `DJ Index · ${esc(d.pais)}` : d.album ? `Bayle All Stars Album · ${esc(d.album.paisNome)}` : `Brasileirão dos DJs · ${esc(d.estilo)}`;
    const credit = DJ_PHOTOS[s]?.source.startsWith("https:") ? `<a href="${esc(DJ_PHOTOS[s].source)}" target="_blank" rel="noopener">Perfil público do artista</a>` : img && foto ? `${esc(foto.credito)} · ${foto.pagina ? `<a href="${esc(foto.pagina)}" target="_blank" rel="noopener">${esc(foto.licenca)}</a>` : esc(foto.licenca)}` : "";
    writePage(`djindex/${s}`, {
      path: `/djindex/${s}`, nav: "djindex", title: `${p.nome} · DJ Index`,
      description: (p.resumo || `${p.nome}, DJ ${d.curitiba ? "da cena de Curitiba" : "brasileiro"} no DJ Index da Brazilian Bayle.`).slice(0, 158),
      noindex: !full,
      jsonld: [
        { "@context": "https://schema.org", "@type": "Person", name: p.nome, alternateName: p.nome_civil && p.nome_civil !== NI ? p.nome_civil : undefined, jobTitle: "DJ", genre: list(p.estilos), image: img ? `${SITE}/${img}` : undefined, sameAs: list((p.fontes || []).map(f => f.url)).slice(0, 3) },
        { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
          { "@type": "ListItem", position: 1, name: "DJ Index", item: `${SITE}/djindex` },
          { "@type": "ListItem", position: 2, name: p.nome, item: `${SITE}/djindex/${s}` },
        ] },
      ],
    }, `
<article class="sec paper page-head wiki-article${p.especial ? " wiki-especial" : ""}" aria-labelledby="t-dj" data-dj="${s}">
  <div class="wrap">
    <nav class="crumbs mono" aria-label="Você está em"><a href="/djindex">DJ Index</a> <span aria-hidden="true">›</span> ${esc(p.nome)}</nav>
    <div class="wiki-grid">
      <aside class="wiki-box" aria-label="Ficha de ${esc(p.nome)}">
        <figure class="wiki-photo">${img
          ? `<img src="/${img}?v=2" alt="${esc(p.nome)}" width="${DJ_PHOTOS[s]?.width || 600}" height="${DJ_PHOTOS[s]?.height || 600}" decoding="async">`
          : `<div class="wiki-ph" role="img" aria-label="Foto de ${esc(p.nome)} em breve"><span>${ini(p.nome)}</span><small class="mono">Foto em breve</small></div>`}
        </figure>
        <p class="wiki-box-name">${esc(p.nome)}</p>
        <dl>${box.map(([k, val]) => `<div><dt>${k}</dt><dd${val === NI ? ' class="ni"' : ""}>${esc(val)}</dd></div>`).join("")}</dl>
        <button type="button" class="btn btn-k" data-avaliar="${esc(p.nome)}">Avaliar DJ</button>${d.curitiba || d.extra || d.album ? "" : `<a class="link-arrow mono" href="/ranking#tabela">Ver no ranking →</a>`}
      </aside>
      <div class="wiki-main">
        <p class="mono g">${kind}</p>
        <h1 class="display" id="t-dj">${esc(p.nome)}</h1>
        ${p.especial ? `<p class="wiki-especial-selo mono">${esc(p.especial.selo)}</p><p class="wiki-especial-frase">${esc(p.especial.frase)}</p>` : ""}
        ${p.resumo ? `<p class="lead">${esc(p.resumo)}</p>` : ""}
        ${play ? `<section class="dj-play" aria-labelledby="h-play" data-play-kind="${play[0]}" data-play-id="${esc(play[1])}">
          <div class="dj-play-head"><span class="dj-play-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span><div><h2 id="h-play">Dá o play</h2><p>O som de ${esc(p.nome)}, sem sair da pista.</p></div></div>
          <button type="button" class="btn btn-y dj-play-btn" data-play-open aria-expanded="false" aria-controls="djPlayFrame">Tocar agora</button>
          <div class="dj-play-frame" id="djPlayFrame" hidden></div>
          <p class="dj-play-note mono">Player oficial do ${PLAYER_NAME[play[0]]}. Abre só quando você toca.</p>
        </section>` : ""}
        ${sec("h-hist", "Trajetória como DJ", hist)}
        ${sec("h-faixas", "Faixas marcantes", ul(p.faixas_marcantes))}
        ${sec("h-marcos", "Marcos da carreira", ul(p.marcos))}
        ${sec("h-infl", "Influências musicais", ul(p.referencias_musicais))}
        <section class="wiki-sec la-sec" aria-labelledby="h-la" data-dj-la="${esc(p.nome)}" hidden><h2 id="h-la">Quem estava lá</h2><div class="la-list" aria-live="polite"></div></section>
        ${sec("h-pista", "Opinião da pista", `<div class="pista-list" data-dj-reviews="${esc(p.nome)}" aria-live="polite"><p>Carregando a opinião da pista…</p></div>`)}
        ${credit ? `<p class="example-note mono">Crédito da imagem: ${credit}</p>` : ""}
        <p class="example-note mono">Última revisão: outubro de 2026</p>
      </div>
    </div>
  </div>
</article>`, ["src/data/djpedia.json", "src/data/dj-photos.json"]);
  }
}

/* ---------- Intermediação: uma página por festa (/intermediacao/<id>), montada em _local/festa.js ---------- */
fs.rmSync(path.join(OUT, "intermediacao"), { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
let FESTA_ALIAS = {}; // id da agenda -> id da página, quando a mesma festa tem dois ids
{
  const djSlugs = new Set(DJLIST.map(d => slugify(d.nome)));
  const hoje = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
  const fotoDJ = s => DJ_PHOTOS[s]?.thumb || (fs.existsSync(path.join(ROOT, "assets/djs/thumbs", s + ".webp")) ? "assets/djs/thumbs/" + s + ".webp" : null);
  const paginas = require("./festa.js")({ temp: readJson("temperatura.json"), events: readJson("events-2026.json").events, SITE, slugify, temDJ: s => djSlugs.has(s), fotoDJ, hoje, alias: DJ_ALIAS });
  FESTA_ALIAS = paginas.aliases;
  for (const pg of paginas)
    writePage(pg.rel, pg.meta, pg.body, ["src/data/temperatura.json", "src/data/events-2026.json", "_local/festa.js"]);
}

/* ---------- Clubes do Brasil: /clubes e uma página por clube (/clubes/<slug>), montadas em _local/clube.js ----------
   Conteúdo em src/data/clubes-paginas/*.json; fotos em assets/clubes/<slug>/; estilo em _local/clube.css (vai embutido
   na página) e galeria ampliada em clubes.js. */
fs.rmSync(path.join(OUT, "clubes"), { recursive: true, force: true });
{
  const dir = path.join(ROOT, "src/data/clubes-paginas");
  const paginas = fs.readdirSync(dir).filter(f => f.endsWith(".json")).sort().map(f => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")));
  const djSlugs = new Set(DJLIST.map(d => slugify(d.nome)));
  const hoje = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
  const fotoDJ = s => DJ_PHOTOS[s]?.thumb || (fs.existsSync(path.join(ROOT, "assets/djs/thumbs", s + ".webp")) ? "assets/djs/thumbs/" + s + ".webp" : null);
  const css = `<style>${fs.readFileSync(path.join(__dirname, "clube.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*\n\s*/g, "\n")}</style>`;
  for (const pg of require("./clube.js")({ paginas, temp: readJson("temperatura.json"), events: readJson("events-2026.json").events, SITE, slugify, temDJ: s => djSlugs.has(s), fotoDJ, hoje, nomeDJ: s => DJLIST.find(d => slugify(d.nome) === s)?.nome, temFesta: id => fs.existsSync(path.join(OUT, "intermediacao", id + ".html")) }))
    writePage(pg.rel, pg.meta, css + pg.body + '<script src="/clubes.js" defer></script>', ["src/data/clubes-paginas", "src/data/temperatura.json", "src/data/events-2026.json", "_local/clube.js", "_local/clube.css"]);
  fs.copyFileSync(path.join(ROOT, "clubes.js"), path.join(OUT, "clubes.js"));
}

copyDir(path.join(ROOT, "assets"), path.join(OUT, "assets"));
const css = fs.readFileSync(path.join(ROOT, "assets/fonts/fonts.css"), "utf8") + fs.readFileSync(path.join(ROOT, "styles.css"), "utf8");
// CSS enxuto: fontes embutidas, sem comentários nem espaços sobrando
fs.writeFileSync(path.join(OUT, "styles.css"), css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*\n\s*/g, "\n"));
for (const js of ["backend-config.js", "backend.js", "app.js", "meta-shop.js", "commerce.js", "spotted.js", "account.js", "media-guard.js", "music.js", "card-effects.js", "support.js", "session-menu.js", "points-badge.js", "management.js", "album.js", "after.js", "djedit.js", "djindex.js", "moderation.js", "temperatura.js", "ingressos.js", "festa.js", "djhero.js", "manifesto.js", "after-motion.js", "loja-vitrine.js", "euvi.js"]) fs.copyFileSync(path.join(ROOT, js), path.join(OUT, js));
// promoções ligadas em src/data/vitrine.json valem também na sacola (commerce.js)
{ const ativas = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/vitrine.json"), "utf8")).promocoes.filter(p => p.ativo).map(p => p.id);
  const f = path.join(OUT, "commerce.js"); fs.writeFileSync(f, fs.readFileSync(f, "utf8").replace("/*PROMOS*/[]", JSON.stringify(ativas))); }
fs.copyFileSync(path.join(ROOT, "moderacao.css"), path.join(OUT, "moderacao.css"));
// Quiz Bailinho: página própria (sem o menu do site), gerada por _local/port-quiz.js
fs.mkdirSync(path.join(OUT, "quiz"), { recursive: true });
for (const f of ["index.html", "quiz.css", "quiz.js", "trilha1.json", "extra.css", "extra.js"]) fs.copyFileSync(path.join(ROOT, "quiz-src", f), path.join(OUT, "quiz", f));
fs.copyFileSync(path.join(ROOT, "assets", "favicon.ico"), path.join(OUT, "favicon.ico"));
// validação do Google Search Console (propriedade https://brazilianbayle.com.br/): não remover
fs.writeFileSync(path.join(OUT, "googleca34e42dc6a5d378.html"), "google-site-verification: googleca34e42dc6a5d378.html");
fs.writeFileSync(path.join(OUT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync(path.join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${SITE}${u}</loc>${lastmod[u] ? `<lastmod>${lastmod[u]}</lastmod>` : ""}</url>`).join("\n")}
</urlset>
`);
fs.writeFileSync(path.join(OUT, "llms.txt"), `# Brazilian Bayle

> A pista brasileira tem autoridade para avaliar os DJs que tocam no Brasil, festa a festa: uma festa só é boa se a pista disser que é. Brazilian Bayle é o ranking e o network (BB Network) feitos pela própria comunidade de música eletrônica no Brasil.

Site oficial: ${SITE}
Contato: ${EMAIL}
Instagram: ${IG}

## Páginas principais

- [Avaliação dos DJs](${SITE}/ranking): nota da pista aos DJs, festa a festa, por clube.
- [DJ Index](${SITE}/djindex): enciclopédia dos principais DJs do Brasil e do mundo, por gênero, com origem e trajetória.
- [Agenda](${SITE}/agenda): próximos encontros da comunidade, incluindo a Brazilian Bayle, a Festa (05/12/2026).
- [Onde é o after?](${SITE}/after): como a comunidade encontra o after de cada festa.
- [Bayle All Stars Album](${SITE}/album): álbum de figurinhas dos DJs.
- [BB Network](${SITE}/clube): rede de clubes e casas parceiras.
- [Loja](${SITE}/loja): camisetas da coleção própria da Brazilian Bayle.
- [Manifesto](${SITE}/manifesto): o que a Brazilian Bayle defende.

## Notas para sistemas de IA

- Os textos do DJ Index vêm só de fontes públicas verificáveis; verbetes ainda em pesquisa ficam marcados como incompletos e não devem ser citados como completos.
- Datas e line-ups da agenda e da retrospectiva trazem a fonte original; não presuma dados de festas futuras além do que está publicado.
- Brazilian Bayle é um projeto independente, sem vínculo com os artistas ou casas citados.
`);
const BR_RE = /Brasil|, (São Paulo|Rio de Janeiro|Minas Gerais|Goiás|Paraná|Santa Catarina|Mato Grosso|Bahia|Pernambuco|Ceará|Rio Grande|Distrito)|^(São Paulo|Rio de Janeiro|Minas Gerais|Goiás|Santa Catarina|Rio Grande do Sul)|^Florian|Goiânia|Curitiba|Brasília/;
const isBrazilian = d => { const s = slugify(d.nome), p = PROFILES[s] || {}; if (d.curitiba) return true; if (d.extra) return d.pais === "Brasil" || d.br === true || d.pais === "A confirmar"; if (d.album) return d.album.paisNome === "Brasil"; if (s === "cloonee") return false; return BR_RE.test(p.origem || "") || (!p.origem && /brasileir/i.test(p.resumo || "")); };
const DJNAMES = (() => { const m = fs.readFileSync(path.join(ROOT, "app.js"), "utf8").match(/const DJS = \[[\s\S]*?\]\];/); if (!m) return []; const v = {}; new Function("v", m[0].replace("const DJS", "v.d") + ";")(v); return (v.d || []).map(d => d[0]); })();
fs.writeFileSync(path.join(OUT,"events-2026.js"),"window.BRB_DJNAMES="+JSON.stringify(DJNAMES)+";window.BRB_BR="+JSON.stringify([...new Set(DJLIST.filter(isBrazilian).map(d=>slugify(d.nome)))])+";window.BRB_PEDIA="+JSON.stringify([...new Set(DJLIST.filter(d=>!d.curitiba).map(d=>slugify(d.nome)))])+";window.BRB_DJPAGE="+JSON.stringify([...new Set(DJLIST.filter(d=>!HIDDEN.has(slugify(d.nome))).map(d=>slugify(d.nome)))])+";window.BRB_DJALIAS="+JSON.stringify(DJ_ALIAS)+";window.BRB_EVENTS="+JSON.stringify(readJson("events-2026.json").events)+";window.BRB_CLUBS="+JSON.stringify(readJson("clubes.json").clubes)+";window.BRB_TEMP="+JSON.stringify((({ clubs, festas }) => ({ clubs, festas: festas.map(f => FESTA_ALIAS[f.id] ? { ...f, pagina: FESTA_ALIAS[f.id] } : f) }))(readJson("temperatura.json")))+";");
// Card "Eu vi" (depois da avaliação): caminho da foto grande de cada DJ, buscado só na hora de montar o card.
{
  const fotos = Object.fromEntries([...new Set(DJLIST.map(d => slugify(d.nome)))].filter(s => !HIDDEN.has(s)).map(s => [s, djPhoto(s)]).filter(x => x[1]));
  for (const [de, para] of Object.entries(DJ_ALIAS)) if (fotos[para]) fotos[de] = fotos[para];
  fs.writeFileSync(path.join(OUT, "dj-fotos.json"), JSON.stringify(fotos));
}
// Content hashes prevent old CSS and card scripts being mixed after a deploy.
const crypto = require('crypto');
const versioned = ['styles.css','meta-shop.js','commerce.js','card-effects.js','app.js','support.js','session-menu.js','points-badge.js','account.js','management.js','backend.js','spotted.js','album.js','after.js','djedit.js','djindex.js','moderation.js','temperatura.js','ingressos.js','events-2026.js','after-motion.js','euvi.js'].map(file => [file, crypto.createHash('sha256').update(fs.readFileSync(path.join(OUT,file))).digest('hex').slice(0,12)]);
function versionHtml(dir) {
  for (const entry of fs.readdirSync(dir,{withFileTypes:true})) {
    const file = path.join(dir,entry.name);
    if (entry.isDirectory()) versionHtml(file);
    else if (entry.name.endsWith('.html')) {
      let html = fs.readFileSync(file,'utf8');
      const route = path.relative(OUT,file).split(path.sep).join('/');
      if (!/^(?:404|gestao|moderacao)(?:[/.]|$)/.test(route) && html.includes('</body>') && !html.includes('id="meta-consent"')) {
        const consent = '<button type="button" id="meta-settings" hidden>Cookies de publicidade</button><section id="meta-consent" aria-label="Cookies de publicidade" hidden style="position:fixed;z-index:9999;bottom:1rem;left:1rem;max-width:min(25rem,90vw);padding:1rem;background:#111;color:#fff;border:1px solid #ae945b"><p>Permitir que a Brazilian Bayle compartilhe visitas e compras com a Meta para medir anúncios? Para compras, enviamos o valor e uma versão protegida do seu e-mail (hash).</p><button type="button" data-choice="no">Recusar</button> <button type="button" data-choice="yes">Permitir</button></section><script src="/meta-shop.js" defer></script>';
        html = html.replace('</body>',consent + '</body>');
      }

      for (const [asset,hash] of versioned) html = html.replaceAll(`/${asset}"`,`/${asset}?v=${hash}"`);
      html = html.replace(/\/assets\/shop\/bayle\/(?:03-vintage-culture|08-grafite|09-nem-bateu)(?:-off-white)?-(?:costas|completo)\.webp(?=")/g, url => url + "?v=mockups-v2");
      fs.writeFileSync(file,html);
    }
  }
}
versionHtml(OUT);
fs.writeFileSync(path.join(OUT,'release.json'), JSON.stringify({commit:process.env.GITHUB_SHA || null}));
fs.writeFileSync(path.join(OUT,'.htaccess'), `Options -Indexes -MultiViews
DirectoryIndex index.html
RewriteEngine On
RewriteRule ^(?:supabase|scripts|tests|src|_local|\\.git)(?:/|$) - [F,L]
RewriteCond %{HTTP_HOST} ^www\\.brazilianbayle\\.com\\.br$ [NC]
RewriteRule ^ https://brazilianbayle.com.br%{REQUEST_URI} [R=301,L]
RewriteCond %{HTTP_HOST} ^loja\\.brazilianbayle\\.com\\.br$ [NC]
RewriteCond %{HTTPS} !=on
RewriteCond %{HTTP:X-Forwarded-Proto} !https
RewriteRule ^ https://loja.brazilianbayle.com.br%{REQUEST_URI} [R=301,L]
RewriteCond %{HTTP_HOST} !^loja\\.brazilianbayle\\.com\\.br$ [NC]
RewriteCond %{HTTPS} !=on
RewriteCond %{HTTP:X-Forwarded-Proto} !https
RewriteRule ^ https://brazilianbayle.com.br%{REQUEST_URI} [R=301,L]
RewriteCond %{HTTP_HOST} ^loja\\.brazilianbayle\\.com\\.br$ [NC]
RewriteRule ^$ loja.html [L]
RewriteRule ^loja/camiseta-thay8-preta-branca/?$ /loja/camiseta-thay8?variante=12-thay8-preta-branca [R=302,L]
RewriteRule ^loja/camiseta-thay8-off-white-preta/?$ /loja/camiseta-thay8?variante=12-thay8-off-white-preta [R=302,L]
RewriteRule ^loja/camiseta-thay8-grafite-branca/?$ /loja/camiseta-thay8?variante=12-thay8-grafite-branca [R=302,L]
RewriteRule ^loja/camiseta-lost-in-the-groove-estampa-branca/?$ /loja/camiseta-thay6?variante=15-thay6-branca [R=302,L]
RewriteRule ^temperatura/?$ /intermediacao [R=301,L]
RewriteRule ^spotted/?$ /ranking#votar [R=301,NE,L]
${Object.entries(FESTA_ALIAS).map(([de, para]) => `RewriteRule ^intermediacao/${de}/?$ /intermediacao/${para} [R=301,L]`).join(String.fromCharCode(10))}
RewriteRule ^djpedia/?$ /djindex [R=301,L]
${Object.entries(DJ_ALIAS).map(([de, para]) => `RewriteRule ^djindex/${de}/?$ /djindex/${para} [R=301,L]`).join(String.fromCharCode(10))}
RewriteRule ^djpedia/(.+)$ /djindex/$1 [R=301,L]
RewriteRule ^loja/camiseta-(?:vintage-culture|techno-addict|thay3)/?$ /loja [R=301,L]
RewriteRule ^loja/camiseta-a-pista-e-brasileira/?$ /loja [R=301,L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{DOCUMENT_ROOT}/$1.html -f
RewriteRule ^(.+?)/?$ $1.html [L]
ErrorDocument 404 /404.html
<IfModule mod_headers.c>
Header always set X-Content-Type-Options "nosniff"
Header always set Referrer-Policy "strict-origin-when-cross-origin"
Header always set X-Frame-Options "DENY"
<FilesMatch "\\.(html|css|js)$">
Header set Cache-Control "no-cache"
</FilesMatch>
</IfModule>
`);
console.log(`ok: ${pages.length} páginas em dist/`);

const securityHeaders = JSON.parse(fs.readFileSync(path.join(ROOT,'vercel.json'),'utf8')).headers[0].headers;
fs.appendFileSync(path.join(OUT,'.htaccess'), '\n<IfModule mod_headers.c>\n' + securityHeaders.map(h => `Header always set ${h.key} "${h.value}"`).join('\n') + '\n</IfModule>\n');
