/* Página de cada festa (/intermediacao/<id>): estado da festa e "Como foi".
   A nota vem de brb_party_report(party_id): média geral, critérios, nota de cada DJ e resenhas, só com votos válidos.
   As fotos vêm de brb_party_photos(party_id): as que a pessoa postou junto com a avaliação (antigo Spotted).
   Antes da data mostra o convite; no dia e depois, a nota. A compra e venda de ingresso fica com ingressos.js. */
(() => {
  const page = document.querySelector(".fs-page");
  if (!page) return;
  const id = page.dataset.festa, data = page.dataset.data, avaliavel = page.dataset.avaliavel === "1";
  const hoje = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
  const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  const n1 = v => Number(v).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const chip = page.querySelector("[data-festa-status]");
  const box = page.querySelector(".fs-nota-box");

  // a página é gerada no build; se a data já passou desde então, ajusta o estado e tira a compra
  if (chip) chip.textContent = data < hoje ? "Aconteceu" : data === hoje ? "É hoje" : "Vem aí";
  if (data < hoje) { const buy = document.getElementById("tpAgenda"); if (buy) { buy.hidden = true; buy.nextElementSibling?.classList.contains("fs-garantia") && (buy.nextElementSibling.hidden = true); } }
  if (!box || data > hoje) return;

  const links = {};
  page.querySelectorAll(".fs-lineup a.fs-dj").forEach(a => { links[a.querySelector("b").textContent] = a.getAttribute("href"); });
  const dj = n => links[n] ? `<a href="${links[n]}">${esc(n)}</a>` : esc(n);
  const votar = avaliavel ? `<a class="btn btn-y" href="/ranking?festa=${encodeURIComponent(id)}#votar">${data === hoje ? "Foi? Avalie o line-up" : "Avaliar o line-up"}</a>` : "";
  const CRIT = [["som", "Som"], ["harmonia", "Harmonia"], ["energia", "Vibe"], ["sofisticacao", "Sofisticação"]];
  const barra = v => `<span class="fs-bar" aria-hidden="true"><i style="width:${Math.max(0, Math.min(100, v * 10))}%"></i></span>`;

  // ordem pedida pelo Lucas (05/12/2026): o "Como foi" em destaque, com as resenhas; depois os números; as fotos de quem postou embaixo
  function desenha(r, fotos, exemplo) {
    const galeria = fotos && fotos.length ? `<h3>Fotos da pista</h3>
      <ul class="fs-fotos">${fotos.map((f, i) => `<li><button type="button" class="fs-foto" data-foto="${i}" aria-label="Ampliar a foto${f.nick ? " de @" + esc(f.nick) : ""}"><img src="${esc(f.img)}" alt="Foto da pista${f.nick ? " postada por @" + esc(f.nick) : ""}" loading="lazy"></button>
        <p class="mono">${f.nick ? "@" + esc(f.nick) : "Anônimo"}</p>${f.texto ? `<p>${esc(f.texto)}</p>` : ""}</li>`).join("")}</ul>` : "";
    if (!r || !r.votantes) {
      box.innerHTML = `<p class="dim">${data === hoje ? "A festa é hoje. Quem estiver lá pode dar a primeira nota do line-up assim que o set acabar." : "Ninguém avaliou esta festa ainda. Se você foi, a primeira nota é sua, e dá para postar a foto da pista junto."}</p>${galeria}${votar}`;
      amplia(fotos);
      return;
    }
    box.innerHTML = `${exemplo ? `<p class="fs-exemplo mono">Prévia local: notas, resenhas e fotos de exemplo, só para ver o desenho da página</p>` : ""}
      <div class="fs-score"><b>${n1(r.nota)}</b><span><strong>Nota da pista</strong>${r.votantes} ${r.votantes === 1 ? "pessoa avaliou" : "pessoas avaliaram"}</span></div>
      ${r.resenhas.length ? `<h3>Resenhas de quem foi</h3><ul class="fs-resenhas">${r.resenhas.map(x => `<li><p>${esc(x.texto)}</p><span class="mono">@${esc(x.nick || "usuario")} sobre ${dj(x.dj)} · nota ${n1(x.nota)}</span></li>`).join("")}</ul>` : ""}
      <h3>Nota por critério</h3>
      <ul class="fs-crit">${CRIT.map(([k, l]) => `<li><span class="mono">${l}</span>${barra(r.criterios[k])}<b>${n1(r.criterios[k])}</b></li>`).join("")}</ul>
      <h3>Nota de cada DJ</h3>
      <ol class="fs-djnotas">${r.djs.map(d => `<li><span>${dj(d.dj)}</span><small class="mono">${d.votos} ${d.votos === 1 ? "voto" : "votos"}</small><b>${n1(d.nota)}</b></li>`).join("")}</ol>
      ${galeria}
      ${votar}`;
    amplia(fotos);
  }

  // foto ampliada num <dialog>, sem sair da página
  function amplia(fotos) {
    if (!fotos || !fotos.length) return;
    let dlg = document.getElementById("fsFotoDlg");
    if (!dlg) {
      dlg = document.createElement("dialog"); dlg.id = "fsFotoDlg"; dlg.className = "fs-foto-dlg";
      dlg.innerHTML = '<button type="button" class="fs-foto-x" aria-label="Fechar">×</button><img alt=""><p class="mono"></p>';
      dlg.addEventListener("click", e => { if (e.target === dlg || e.target.closest(".fs-foto-x")) dlg.close(); });
      document.body.append(dlg);
    }
    box.querySelectorAll("[data-foto]").forEach(b => b.onclick = () => {
      const f = fotos[+b.dataset.foto];
      dlg.querySelector("img").src = f.img; dlg.querySelector("img").alt = b.querySelector("img").alt;
      dlg.querySelector("p").textContent = (f.nick ? "@" + f.nick : "Anônimo") + (f.texto ? " · " + f.texto : "");
      dlg.showModal();
    });
  }

  function exemplo() {
    const nomes = [...page.querySelectorAll(".fs-lineup b")].map(b => b.textContent);
    const djs = nomes.map((n, i) => ({ dj: n, votos: 41 - i * 7 > 3 ? 41 - i * 7 : 3, nota: [8.9, 8.4, 7.9, 7.6, 7.2, 6.8][i % 6] }));
    const frases = ["Fechou a noite com a pista lotada até o último minuto.", "Set mais técnico, demorou a esquentar, mas a segunda hora valeu.", "Som do clube impecável. Voltaria só por esse set."];
    return { votantes: 63, nota: 8.2, criterios: { som: 8.6, harmonia: 8.0, energia: 8.4, sofisticacao: 7.8 }, djs,
      resenhas: nomes.slice(0, 3).map((n, i) => ({ nick: ["marinapista", "gui.techno", "bayleira"][i], dj: n, texto: frases[i], nota: djs[i].nota })) };
  }
  const fotosExemplo = () => [1, 2, 3, 4].map((n, i) => ({ img: `/assets/real-after-${n}-800.webp?v=m2212b`, nick: ["marinapista", null, "gui.techno", "bayleira"][i], texto: ["O nascer do sol na pista.", "", "Fim de set, ninguém foi embora.", ""][i] }));

  const rpc = (fn, body) => fetch(BRB_CONFIG.url + "/rest/v1/rpc/" + fn, { method: "POST", headers: { apikey: BRB_CONFIG.publishableKey, "Content-Type": "application/json" }, body: JSON.stringify(body) })
    .then(res => { if (!res.ok) throw Error(fn); return res.json(); });

  (async () => {
    const [rep, fotos] = await Promise.allSettled([rpc("brb_party_report", { party_id: id }), rpc("brb_party_photos", { party_id: id })]);
    // as funções do banco só existem depois de publicadas; na prévia local mostra o desenho com dados de exemplo
    if (rep.status === "rejected" && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return desenha(exemplo(), fotosExemplo(), true);
    desenha(rep.status === "fulfilled" ? rep.value : null, fotos.status === "fulfilled" ? fotos.value : [], false);
  })();
})();
