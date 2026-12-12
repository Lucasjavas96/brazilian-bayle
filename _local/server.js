// Ver o site no computador: node _local/server.js  →  http://localhost:5173
// Monta o site (dist/) ao iniciar e de novo sempre que um arquivo muda.
const http = require("http"), fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const ROOT = path.join(__dirname, ".."), DIST = path.join(ROOT, "dist");
const build = () => { try { execFileSync(process.execPath, [path.join(__dirname, "build.js")], { stdio: "inherit" }) } catch (e) { console.error("erro no build") } };
build();
let t; for (const d of ["src", "assets"]) fs.watch(path.join(ROOT, d), { recursive: true }, () => { clearTimeout(t); t = setTimeout(build, 200) });
for (const f of ["styles.css", "app.js"]) fs.watch(path.join(ROOT, f), () => { clearTimeout(t); t = setTimeout(build, 200) });
const T = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml", ".mp4": "video/mp4", ".xml": "application/xml", ".txt": "text/plain" };
http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split("?")[0]);
  // editor dos botões do Hero: só local, aberto com ?editar
  // modo demonstração do /after (dados de mentira); /after?real usa o Supabase de verdade
  if (p === "/__after-demo.js") { r.writeHead(200, { "Content-Type": T[".js"], "Cache-Control": "no-store" }); return r.end(fs.readFileSync(path.join(__dirname, "after-demo.js"))); }
  if (p === "/__editor.js") { r.writeHead(200, { "Content-Type": T[".js"], "Cache-Control": "no-store" }); return r.end(fs.readFileSync(path.join(__dirname, "editor-botoes.js"))); }
  if (p === "/__salvar" && q.method === "POST") { let b = ""; q.on("data", c => b += c); q.on("end", () => { fs.writeFileSync(path.join(__dirname, "botoes-hero.json"), b); r.writeHead(200); r.end("ok"); }); return; }
  if (p === "/podio-opcoes") { r.writeHead(200, { "Content-Type": T[".html"], "Cache-Control": "no-store" }); return r.end(fs.readFileSync(path.join(__dirname, "podio-opcoes.html"))); }
  if (p === "/podio-variacoes") { r.writeHead(200, { "Content-Type": T[".html"], "Cache-Control": "no-store" }); return r.end(fs.readFileSync(path.join(__dirname, "podio-variacoes.html"))); }
  // opções de banner da loja: só local; as promos vêm do vitrine.json, sem ligar nada na loja
  if (p === "/banner-opcoes") {
    const v = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/vitrine.json"), "utf8"));
    const promos = require("./vitrine.js")("<!--VITRINE_BANNERS-->", { ...v, abertura: null, video: null, faixa_fixa: [], banners: [], promocoes: v.promocoes.map(x => ({ ...x, ativo: true })) });
    r.writeHead(200, { "Content-Type": T[".html"], "Cache-Control": "no-store" });
    return r.end(fs.readFileSync(path.join(__dirname, "banner-opcoes.html"), "utf8").replace("<!--PROMOS-->", () => promos));
  }
  if (p.endsWith("/")) p += "index.html";
  let f = path.join(DIST, p);
  if (!path.extname(f) && fs.existsSync(f + ".html")) f += ".html";
  fs.readFile(f, (e, d) => {
    if (e) { r.writeHead(404, { "Content-Type": T[".html"] }); return r.end(fs.existsSync(path.join(DIST, "404.html")) ? fs.readFileSync(path.join(DIST, "404.html")) : "404") }
    if (path.basename(f) === "index.html" && /(^|[?&])editar/.test(q.url.split("?")[1] || "")) d = Buffer.from(String(d).replace("</body>", '<script src="/__editor.js"></script></body>'));
    if (path.basename(f) === "after.html" && !/(^|[?&])real/.test(q.url.split("?")[1] || "")) d = Buffer.from(String(d).replace("<head>", '<head><script src="/__after-demo.js"></script>'));
    r.writeHead(200, { "Content-Type": T[path.extname(f)] || "application/octet-stream", "Cache-Control": "no-store" }); r.end(d);
  });
}).listen(process.env.PORT || 5173, () => console.log("http://localhost:" + (process.env.PORT || 5173)));
