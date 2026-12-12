/* /pista: a loja vista de dentro da festa. Monta a lista de peças na ordem das coleções do
   vitrine.json, com os recortes de scripts/pista_recortes.py
   e, nas peças que já têm clipe, a pessoa dançando (scripts/pista_danca.py). Sem JavaScript (ou com movimento
   reduzido) a página é esta lista, com link para cada produto; pista.js transforma em pista 3D. */
const esc = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const CORES = { preta: ["Preta", "#0b0b0b"], "off-white": ["Off-white", "#ece6d8"], cinza: ["Grafite", "#4a4a48"] };
const SIZES = { oversized: ["P", "M", "G", "GG", "XG"], cropped: ["P", "M", "G", "GG"] };
const TIPO = { oversized: "Camiseta oversized", cropped: "Cropped" };
/* luz de cada coleção, na ordem: verde do papagaio, amarelo e azul */
const LUZES = ["verde", "amarelo", "azul"];

function pecas(data, fotos, dancas) {
  const byId = new Map(data.produtos.map(p => [p.id, p]));
  const grupos = (data.colecoes || []).map(c => ({ nome: c.nome, itens: c.ids.map(id => byId.get(id)).filter(Boolean) }));
  const usados = new Set(grupos.flatMap(g => g.itens.map(p => p.id)));
  const resto = data.produtos.filter(p => !usados.has(p.id));
  if (resto.length) grupos.push({ nome: "Mais da loja", itens: resto });
  return grupos.flatMap((g, k) => g.itens.map(p => ({
    id: p.id, slug: p.slug, nome: p.nome, tipo: p.tipo, colecao: g.nome, luz: LUZES[k % LUZES.length],
    precoTxt: p.preco, tamanhos: SIZES[p.tipo],
    cores: Object.keys(CORES).filter(c => fotos[`${p.id}-${c}`]).map(c => {
      const branca = p.tipo === "cropped" && c === "off-white";
      return { id: c, nome: branca ? "Branca" : CORES[c][0], hex: branca ? "#ffffff" : CORES[c][1], foto: `/assets/pista/${p.id}-${c}.webp`, ...fotos[`${p.id}-${c}`],
        ...(dancas[`${p.id}-${c}`] && { danca: { foto: `/assets/pista/danca/${p.id}-${c}.webp`, ...dancas[`${p.id}-${c}`] } }) };
    }),
  })));
}

module.exports = (data, fotos, dancas = {}) => {
  const itens = pecas(data, fotos, dancas);
  const promos = data.promocoes.filter(p => p.ativo).map(p => p.id);
  const lista = itens.map(p => `<li><a href="/loja/${esc(p.slug)}"><img src="${p.cores[0].foto}" alt="${esc(p.nome)}, ${TIPO[p.tipo].toLowerCase()} preta, de costas" width="${p.cores[0].w}" height="${p.cores[0].h}" loading="lazy"><b>${esc(p.nome)}</b><span>${TIPO[p.tipo]} · R$ ${esc(p.precoTxt)}</span></a></li>`).join("");
  const lineup = itens.map((p, i) => `<li><button type="button" data-ir="${i}"><span>${esc(p.nome)}</span><small>R$ ${esc(p.precoTxt)}</small></button></li>`).join("");
  return `<div class="pista" data-promos="${esc(JSON.stringify(promos))}">
<div class="pt-palco" aria-hidden="true"><canvas class="pt-luz"></canvas><div class="pt-galera"></div></div>
<header class="pt-nav"><a class="pt-logo" href="/"><img src="/assets/logo-grande-b6-240.webp" alt="Brazilian Bayle, voltar ao início" width="234" height="110"></a>
<div class="pt-tools"><button type="button" class="pt-som" aria-pressed="false">Som</button><button type="button" class="pt-abre-lineup" aria-haspopup="dialog">Line-up</button><a class="pt-sacola" href="/sacola">Sacola (<span data-cart-count>0</span>)</a></div></header>
<section class="pt-porta" aria-labelledby="pt-titulo"><h1 id="pt-titulo">A pista está <em>aberta</em></h1>
<div class="pt-entrada"><p>${itens.length} estampas no meio da galera. Vai andando e escolhe a sua.</p>
<div class="pt-botoes"><button type="button" class="pt-btn" data-entrar="som">Entrar com som</button><button type="button" class="pt-btn pt-btn-2" data-entrar="mudo">Entrar sem som</button></div>
<p class="pt-aviso">Seu aparelho está com as animações desligadas. Entrar liga a luz e o movimento só aqui.</p><a class="pt-grade" href="/loja">Ver a loja em grade</a></div></section>
<ol class="pt-set" aria-label="Estampas da pista">${lista}</ol>
<section class="pt-fim" aria-labelledby="pt-fim-t"><div><h2 id="pt-fim-t">Que festa <em>boa</em></h2><p class="pt-fim-msg">Você atravessou a pista inteira.</p>
<div class="pt-botoes"><a class="pt-btn" href="/sacola">Ver sacola</a><button type="button" class="pt-btn pt-btn-2" data-ir="0">Dar mais uma volta</button></div><p class="pt-assina">Keep following the Bayle.</p></div></section>
<aside class="pt-dock" aria-label="Comprar a peça da vez" hidden>
<div class="pt-info"><p class="pt-col"></p><h2 class="pt-nome"><a></a></h2><p class="pt-preco"></p></div>
<div class="pt-opcoes"><div class="pt-cores" role="group" aria-label="Cor"></div><div class="pt-tams" role="group" aria-label="Tamanho"></div></div>
<div class="pt-acao"><button type="button" class="pt-comprar">Pôr na sacola</button><p class="pt-promo" aria-live="polite"></p></div>
<div class="pt-passos"><button type="button" data-passo="-1" aria-label="Estampa anterior">←</button><button type="button" data-passo="1" aria-label="Próxima estampa">→</button></div></aside>
<dialog class="pt-lineup" aria-labelledby="pt-lineup-t"><form method="dialog"><h2 id="pt-lineup-t">Line-up</h2><button class="pt-fecha">Fechar</button></form><ol>${lineup}</ol></dialog>
<script type="application/json" id="pista-dados">${JSON.stringify(itens).replace(/</g, "\\u003c")}</script>
</div>`;
};
