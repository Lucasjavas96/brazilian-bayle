const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), json = f => JSON.parse(fs.readFileSync(path.join(ROOT, "src/data", f), "utf8"));
const vitrine = json("vitrine.json"), html = require("../_local/pista.js")(vitrine, json("pista-fotos.json"));
const itens = JSON.parse(html.match(/id="pista-dados">([\s\S]*?)<\/script>/)[1]);

test("a pista tem todas as peças da vitrine, uma vez cada, com o mesmo preço", () => {
  assert.deepEqual(itens.map(p => p.id).sort(), vitrine.produtos.map(p => p.id).sort());
  for (const p of itens) assert.equal(p.precoTxt, vitrine.produtos.find(v => v.id === p.id).preco);
});
test("toda cor à venda na pista tem recorte em disco e a preta vem primeiro", () => {
  for (const p of itens) {
    assert.equal(p.cores[0].id, "preta", p.id);
    for (const c of p.cores) assert.ok(fs.existsSync(path.join(ROOT, c.foto)), c.foto);
  }
});
test("sem JavaScript, cada peça continua com link para a página dela", () => {
  for (const p of itens) assert.ok(html.includes(`href="/loja/${p.slug}"`), p.slug);
});
test("peça com clipe de dança aponta para um arquivo que existe, e as outras seguem com a foto", () => {
  const dancas = json("pista-danca.json");
  const com = JSON.parse(require("../_local/pista.js")(vitrine, json("pista-fotos.json"), dancas).match(/id="pista-dados">([\s\S]*?)<\/script>/)[1]);
  const achadas = com.flatMap(p => p.cores.filter(c => c.danca).map(c => [`${p.id}-${c.id}`, c.danca]));
  assert.deepEqual(achadas.map(a => a[0]).sort(), Object.keys(dancas).sort());
  for (const [, d] of achadas) assert.ok(d.w > 0 && d.h > 0 && fs.existsSync(path.join(ROOT, d.foto)), d.foto);
});
