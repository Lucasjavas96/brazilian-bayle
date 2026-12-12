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

test("na primeira visita o clima segue o relógio", () => {
  for (const [hora, lado] of [[4, "noite"], [5, "sol"], [6, "sol"], [7, "dia"], [17, "dia"], [18, "noite"], [23, "noite"]]) assert.equal(clima({ hora }), lado, `${hora}h`);
});
test("o clima escolhido vale mais que o relógio, e valor inválido ou bloqueado não quebra", () => {
  assert.equal(clima({ salvo: "sol", hora: 12 }), "sol");
  assert.equal(clima({ salvo: "xyz", hora: 12 }), "dia");
  assert.equal(clima({ bloqueado: true, hora: 23 }), "noite");
});
test("a cor da peça não muda o clima do site", () => {
  assert.equal(clima({ salvo: "noite", busca: "?cor=off-white" }), "noite");
  for (const f of ["commerce.js", "loja-vitrine.js"]) assert.doesNotMatch(ler(f), /dataset\.lado|brb-lado/, f);
});
