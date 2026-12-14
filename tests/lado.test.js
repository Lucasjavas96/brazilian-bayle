const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.join(__dirname, ".."), ler = f => fs.readFileSync(path.join(ROOT, f), "utf8");

/* roda o lado.js com página, relógio e armazenamento de mentira e devolve o clima inicial */
const clima = ({ salvo = null, hora = 12, bloqueado = false, busca = "" } = {}) => {
  const attrs = {};
  vm.runInNewContext(ler("lado.js"), {
    document: { documentElement: { setAttribute: (k, v) => { attrs[k] = v; } }, addEventListener() {} },
    localStorage: { getItem() { if (bloqueado) throw new Error("bloqueado"); return salvo; } },
    location: { pathname: "/loja/camiseta-make-djs-mix-again", search: busca },
    Date: class { getHours() { return hora; } },
  });
  return attrs["data-lado"];
};

test("loja simples: o clima fica fixo na noite, seja qual for a hora ou o que estava salvo", () => {
  for (const hora of [4, 6, 12, 23]) assert.equal(clima({ hora }), "noite", `${hora}h`);
  assert.equal(clima({ salvo: "dia", hora: 12 }), "noite");
  assert.equal(clima({ bloqueado: true, hora: 12 }), "noite");
});
test("a cor da peça não muda o clima do site", () => {
  assert.equal(clima({ salvo: "noite", busca: "?cor=off-white" }), "noite");
  for (const f of ["commerce.js", "loja-vitrine.js"]) assert.doesNotMatch(ler(f), /dataset\.lado|brb-lado/, f);
});
