/* Dá o play: acha o player oficial (Spotify, SoundCloud ou Deezer) de cada DJ do DJ Index
   e grava em src/data/dj-players.json. O build só lê esse arquivo; este script roda à mão
   quando entram DJs novos:

     NODE_USE_ENV_PROXY=1 node _local/dj-players.js

   De onde vêm os ids, do mais seguro para o menos:
   1. wikidata  página da Wikipédia citada nas fontes do verbete -> item do Wikidata -> ids oficiais
   2. rotulo    item do Wikidata com o mesmo nome, que seja DJ, produtor ou grupo musical
   3. fonte     link do Deezer ou perfil do SoundCloud citado nas fontes do verbete
   4. busca     busca no Deezer por nome idêntico, só quando o artista tem álbum de eletrônica
   Todo id do Spotify e do Deezer é conferido no próprio serviço: se o nome não bate, fica de fora.
   Perfil do SoundCloud que não existe mais também sai.
   Quem foi achado só pelo nome (2 e 4) ainda precisa provar que é o mesmo artista: alguma faixa marcante
   do verbete tem de aparecer no perfil. Sem isso só entra quem está em CONFERIDOS (olhado à mão).
   Para só conferir de novo o arquivo que já existe, sem buscar: node _local/dj-players.js --conferir
   Nome que não bate com segurança fica sem player; é melhor não tocar nada do que tocar o artista errado.
   Para corrigir um DJ à mão, edite src/data/dj-players.json e ponha "via": "manual" (o script não mexe nesses). */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "src/data/dj-players.json");
const ONLY_CHECK = process.argv.includes("--conferir");
// achados só pelo nome, sem faixa marcante para comparar, conferidos à mão em 14/12/2026 (perfil, selos e faixas batem com o verbete)
const CONFERIDOS = new Set(["andrey-pushkarev", "andromedik", "cesare-vs-disorder", "danny-tenaglia", "derrick-carter", "fjaak", "juan-atkins", "kevin-saunderson", "lemex", "meriva", "nicolau-marinho", "rafael-cerato", "renato-ratier", "rooftime", "toman", "zopelar"]);
// título de faixa reduzido ao essencial: sem parênteses, sem "com Fulano", sem " - Remix", sem "feat."
const faixa = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\(.*?\)|\[.*?\]/g, " ").replace(/,\s*(com|de|feat|ft)\b.*$/, "").replace(/\s+-\s+.*$/, "").replace(/\b(feat|ft)\.?\b.*$/, "").replace(/[^a-z0-9]+/g, "");
const getText = async url => { for (let i = 0; i < 3; i++) { try { const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(30000) }); if (r.ok) return await r.text(); if (r.status === 404) return ""; } catch (e) { /* tenta de novo */ } await sleep(1200 * (i + 1)); } return ""; };
const UA = "DJIndexBuild/1.0 (static site build script)";
const readJson = f => JSON.parse(fs.readFileSync(path.join(ROOT, "src/data", f), "utf8"));
const slugify = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const norm = s => slugify(String(s || "")).replace(/-/g, "").replace(/^(dj|the)(?=.{3})/, "");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const chunk = (a, n) => a.length ? [a.slice(0, n), ...chunk(a.slice(n), n)] : [];

async function getJson(url, opts = {}, tries = 4) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { ...opts, headers: { "User-Agent": UA, Accept: "application/json", ...(opts.headers || {}) }, signal: AbortSignal.timeout(40000) });
      if (r.status === 404 || r.status === 400) return null;
      if (r.ok) return await r.json();
    } catch (e) { /* tenta de novo */ }
    await sleep(1500 * (i + 1));
  }
  return null;
}
const sparql = async q => (await getJson("https://query.wikidata.org/sparql", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/sparql-results+json" }, body: "query=" + encodeURIComponent(q) }))?.results?.bindings || [];

// endereço da Wikipédia do jeito que o Wikidata guarda (acentos em %XX; parênteses e vírgulas soltos)
const wikiIri = url => {
  const m = url.match(/^https?:\/\/([a-z]+)\.(?:m\.)?wikipedia\.org\/wiki\/([^?#]+)/);
  if (!m) return null;
  let t; try { t = decodeURIComponent(m[2]); } catch { t = m[2]; }
  const enc = encodeURIComponent(t.replace(/ /g, "_")).replace(/%(3B|40|24|21|2A|28|29|2C|2F|7E|3A)/g, (x, h) => String.fromCharCode(parseInt(h, 16)));
  return `https://${m[1]}.wikipedia.org/wiki/${enc}`;
};

(async () => {
  const HIDDEN = new Set(["vhoor", "tropkillaz"]);
  const names = [...readJson("djs.json"), ...readJson("curitiba.json"), ...readJson("album-pedia.json"), ...readJson("pedia-extra.json")].map(d => d.nome).filter(n => !HIDDEN.has(slugify(n)));
  const pedia = Object.fromEntries(readJson("djpedia.json").map(p => [p.slug, p]));
  const prev = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : {};
  const djs = [...new Map(names.map(n => [slugify(n), { slug: slugify(n), nome: n, fontes: (pedia[slugify(n)]?.fontes || []).map(f => f.url).filter(Boolean), faixas: (pedia[slugify(n)]?.faixas_marcantes || []).map(faixa).filter(x => x.length >= 4) }])).values()];
  const found = {};
  for (const d of djs) if (prev[d.slug] && (ONLY_CHECK || prev[d.slug].via === "manual")) found[d.slug] = prev[d.slug];
  const same = (d, label) => { const a = norm(d.nome), b = norm(label); return !!a && a === b; };
  const put = (d, via, ids) => { const cur = found[d.slug] ||= { via }; for (const k of ["spotify", "soundcloud", "deezer"]) if (ids[k] && !cur[k]) cur[k] = String(ids[k]); };
  const missing = () => ONLY_CHECK ? [] : djs.filter(d => !found[d.slug]);

  /* 1. Wikipédia citada nas fontes -> Wikidata */
  const byIri = {};
  for (const d of missing()) for (const u of d.fontes) { const iri = wikiIri(u); if (iri) (byIri[iri] ||= []).push(d); }
  for (const part of chunk(Object.keys(byIri), 40)) {
    const rows = await sparql(`SELECT ?a ?i ?sp ?sc ?dz ?l WHERE { VALUES ?a { ${part.map(i => `<${i}>`).join(" ")} } ?a schema:about ?i .
      OPTIONAL{?i wdt:P1902 ?sp} OPTIONAL{?i wdt:P3040 ?sc} OPTIONAL{?i wdt:P2722 ?dz}
      OPTIONAL{ { ?i rdfs:label ?l } UNION { ?i skos:altLabel ?l } FILTER(lang(?l) IN ("en","pt","de","es","fr","mul")) } }`);
    const items = {};
    for (const r of rows) { const it = items[r.a.value + "|" + r.i.value] ||= { a: r.a.value, labels: new Set(), sp: r.sp?.value, sc: r.sc?.value, dz: r.dz?.value }; if (r.l) it.labels.add(r.l.value); }
    for (const it of Object.values(items)) for (const d of byIri[it.a] || []) {
      if (!(it.sp || it.sc || it.dz) || ![...it.labels].some(l => same(d, l))) continue; // a página citada tem de ser a do próprio artista
      put(d, "wikidata", { spotify: it.sp, soundcloud: it.sc, deezer: it.dz });
    }
    await sleep(400);
  }
  console.log("1. wikidata pelas fontes:", Object.keys(found).length);

  /* 2. Wikidata pelo nome idêntico: só DJ, produtor ou grupo musical, e só quando há um único item */
  for (const part of chunk(missing(), 30)) {
    const vals = part.flatMap(d => ["en", "pt", "de", "es", "mul"].map(l => `${JSON.stringify(d.nome)}@${l}`)).join(" ");
    // optimizer "None": começa pelo nome (busca direta) e só depois confere a profissão; sem isso a consulta estoura o tempo
    const rows = await sparql(`SELECT DISTINCT ?n ?i ?sp ?sc ?dz WHERE { hint:Query hint:optimizer "None" . VALUES ?n { ${vals} } ?i rdfs:label ?n .
      OPTIONAL{?i wdt:P1902 ?sp} OPTIONAL{?i wdt:P3040 ?sc} OPTIONAL{?i wdt:P2722 ?dz} FILTER(BOUND(?sp) || BOUND(?sc) || BOUND(?dz))
      FILTER( EXISTS { ?i wdt:P106 ?o . VALUES ?o { wd:Q130857 wd:Q183945 } } || EXISTS { ?i wdt:P31 ?t . VALUES ?t { wd:Q215380 wd:Q9212979 wd:Q2088357 } } ) }`);
    for (const d of part) {
      const mine = rows.filter(r => r.n.value === d.nome), ids = new Set(mine.map(r => r.i.value));
      if (ids.size !== 1) continue;
      put(d, "rotulo", { spotify: mine.find(r => r.sp)?.sp.value, soundcloud: mine.find(r => r.sc)?.sc.value, deezer: mine.find(r => r.dz)?.dz.value });
    }
    await sleep(400);
  }
  console.log("2. + wikidata pelo nome:", Object.keys(found).length);

  /* 3. links do Deezer e do SoundCloud citados nas fontes do verbete */
  for (const d of ONLY_CHECK ? [] : djs) {
    const cur = found[d.slug];
    if (cur?.via === "manual") continue;
    if (!cur?.deezer) { const m = d.fontes.map(u => u.match(/deezer\.com\/(?:[a-z]{2}\/)?artist\/(\d+)/)).find(Boolean); if (m) put(d, "fonte", { deezer: m[1] }); }
    if (!found[d.slug]?.soundcloud) {
      const m = d.fontes.map(u => u.match(/^https?:\/\/(?:m\.|www\.)?soundcloud\.com\/([a-z0-9_-]+)(?:\/(?:tracks|sets|popular-tracks)?)?\/?(?:[?#].*)?$/i)).find(Boolean);
      // o perfil tem de ser do próprio artista: o endereço precisa conter o nome (ou o nome conter o endereço)
      if (m && m[1] !== "stories") { const u = norm(m[1]), n = norm(d.nome); if (u.length >= 4 && n.length >= 4 && (u.includes(n) || n.includes(u))) put(d, "fonte", { soundcloud: m[1] }); }
    }
  }
  console.log("3. + links das fontes:", Object.keys(found).length);

  /* 4. busca no Deezer por nome idêntico, com álbum de eletrônica (gêneros 106 Electro e 113 Dance) */
  for (const d of missing()) {
    const res = await getJson("https://api.deezer.com/search/artist?limit=5&q=" + encodeURIComponent(d.nome));
    const hits = (res?.data || []).filter(a => same(d, a.name));
    if (hits.length !== 1 || hits[0].nb_fan < 200) { await sleep(120); continue; }
    const albums = await getJson(`https://api.deezer.com/artist/${hits[0].id}/albums?limit=25`);
    const g = (albums?.data || []).map(a => a.genre_id);
    if (g.length && g.filter(x => x === 106 || x === 113).length >= Math.max(1, g.length * 0.4)) put(d, "busca", { deezer: hits[0].id });
    await sleep(150);
  }
  console.log("4. + busca no Deezer:", Object.keys(found).length);

  /* conferência: o id tem de existir no serviço e o nome tem de ser o do DJ */
  let dropped = 0;
  for (const d of djs) {
    const p = found[d.slug]; if (!p || p.via === "manual") continue;
    if (p.spotify) {
      const o = await getJson("https://open.spotify.com/oembed?url=" + encodeURIComponent("https://open.spotify.com/artist/" + p.spotify));
      if (!o || !same(d, String(o.title || "").replace(/^Spotify Embed:\s*/i, ""))) { delete p.spotify; dropped++; }
      await sleep(60);
    }
    if (p.deezer) {
      const a = await getJson("https://api.deezer.com/artist/" + p.deezer);
      if (!a || a.error || !same(d, a.name)) { delete p.deezer; dropped++; }
      await sleep(110);
    }
    if (p.soundcloud) {
      const o = await getJson("https://soundcloud.com/oembed?format=json&url=" + encodeURIComponent("https://soundcloud.com/" + p.soundcloud));
      if (!o) { delete p.soundcloud; dropped++; }
      await sleep(110);
    }
    // achado só pelo nome: alguma faixa marcante do verbete tem de aparecer no perfil (homônimo cai aqui)
    if ((p.via === "rotulo" || p.via === "busca") && !CONFERIDOS.has(d.slug)) {
      let titles = [];
      if (p.spotify) titles = [...(await getText("https://open.spotify.com/embed/artist/" + p.spotify)).matchAll(/"title":"((?:[^"\\]|\\.)*)"/g)].map(m => { try { return JSON.parse('"' + m[1] + '"'); } catch { return ""; } }).slice(1);
      else if (p.deezer) titles = [...((await getJson(`https://api.deezer.com/artist/${p.deezer}/top?limit=50`))?.data || []), ...((await getJson(`https://api.deezer.com/artist/${p.deezer}/albums?limit=100`))?.data || [])].map(x => x.title);
      const got = titles.map(faixa);
      const ok = d.faixas.some(w => got.some(t => t === w || (w.length >= 6 && t.length >= 6 && (t.startsWith(w) || w.startsWith(t)))));
      if (!ok) { console.log("   sem faixa em comum, fica de fora:", d.nome); delete p.spotify; delete p.soundcloud; delete p.deezer; dropped++; }
      await sleep(150);
    }
    if (!p.spotify && !p.soundcloud && !p.deezer) delete found[d.slug];
  }
  console.log("conferência: ids descartados", dropped, "· DJs com player", Object.keys(found).length, "de", djs.length);

  const sorted = Object.fromEntries(Object.keys(found).sort().map(k => [k, { via: found[k].via, ...(found[k].spotify ? { spotify: found[k].spotify } : {}), ...(found[k].soundcloud ? { soundcloud: found[k].soundcloud } : {}), ...(found[k].deezer ? { deezer: found[k].deezer } : {}) }]));
  fs.writeFileSync(OUT, "{\n" + Object.entries(sorted).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(",\n") + "\n}\n");
  const by = {}; Object.values(sorted).forEach(v => { by[v.via] = (by[v.via] || 0) + 1; });
  console.log("gravado em src/data/dj-players.json", by, { spotify: Object.values(sorted).filter(v => v.spotify).length, soundcloud: Object.values(sorted).filter(v => !v.spotify && v.soundcloud).length, deezer: Object.values(sorted).filter(v => !v.spotify && !v.soundcloud && v.deezer).length });
})();
