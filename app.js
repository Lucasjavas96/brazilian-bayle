/* Brazilian Bayle · avaliações válidas e dados pessoais protegidos no backend. */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const fmt2 = n => n == null ? "—" : n.toFixed(2).replace(".", ",");
const fmt1 = n => n == null ? "—" : n.toFixed(1).replace(".", ",");
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} }
};
function rnd(seed) { return () => (seed = (seed * 16807) % 2147483647, (seed - 1) / 2147483646) }
const slug = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const initials = s => s.replace(/[^A-Za-zÀ-ÿ ]/g, "").split(/\s+/).filter(Boolean).map(w => w[0]).join("").slice(0, 2).toUpperCase();
const wait = ms => new Promise(r => setTimeout(r, ms));
let tt; function toast(t) { const el = $("#toast"); if (!el) return; el.textContent = t; el.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => el.classList.remove("on"), 3400) }

/* ---------- menu lateral (gaveta no celular) ---------- */
(() => {
  const btn = $("#burger"), side = $("#side"), scrim = $("#scrim");
  if (!btn) return;
  const set = open => {
    btn.setAttribute("aria-expanded", open); btn.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    side.classList.toggle("open", open); scrim.hidden = !open;
    if (open) $(".side-nav a", side)?.focus();
  };
  btn.onclick = () => set(btn.getAttribute("aria-expanded") !== "true");
  scrim.onclick = () => set(false);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && side.classList.contains("open")) { set(false); btn.focus() } });
  $$("a", side).forEach(a => a.addEventListener("click", () => set(false)));
})();

/* ---------- faixa ---------- */
(() => {
  const el = $("#ticker"); if (!el) return;
  const t = ["A pista é brasileira e sempre vai ser", "Avalie a performance dos DJs", "Vai tomando e agradecendo", "O melhor network de música eletrônica do Brasil"];
  el.innerHTML = [...t, ...t, ...t, ...t].map(x => `<span>${x}</span>`).join("");
})();

/* ---------- vídeo do topo ---------- */
(() => {
  const v = $("#heroVideo"); if (!v) return;
  v.muted = true; v.defaultMuted = true; v.loop = true; v.controls = false;
  v.disablePictureInPicture = true;
  v.play().catch(() => {});
})();

/* ---------- contagem regressiva ---------- */
document.querySelectorAll('.club-motion').forEach(button => {
  const section = button.closest('.club-teaser');
  const setPaused = paused => {
    section.classList.toggle('paused', paused);
    button.setAttribute('aria-pressed', String(paused));
    button.setAttribute('aria-label', paused ? 'Reproduzir imagens do clube' : 'Pausar imagens do clube');
  };
  setPaused(reduced);
  button.hidden = reduced;
  button.addEventListener('click', () => setPaused(!section.classList.contains('paused')));
});

/* ---------- agenda: encontro com data-ate some sozinho quando passa ----------
   data-ate aceita "AAAA-MM-DD" (vale até 23h59 do dia, horário de Brasília) ou data com hora ("2026-12-06T08:00:00-03:00").
   Sem nenhum encontro no ar, aparece o cartão "Próximo encontro" (data-agenda-vazia). */
(() => {
  const fim = v => new Date(v.includes("T") ? v : v + "T23:59:59-03:00").getTime();
  $$("[data-ate]").forEach(el => { if (Date.now() > fim(el.dataset.ate)) el.remove(); });
  const vazia = $("[data-agenda-vazia]");
  if (vazia && !$(".agenda-festa")) vazia.hidden = false;
})();

/* ---------- critérios e catálogo de DJs ---------- */
const CRIT = [
  ["som", "Qualidade do Som"],
  ["harmonia", "Harmonia do Set"],
  ["energia", "Vibe"],
  ["sofisticacao", "Sofisticação"],
];
const DJS = [
  ["Alok","House"],["Vintage Culture","House"],["Mochakk","Tech house"],["ANNA","Techno"],["Liu","Bass house"],
  ["Cat Dealers","Brazilian bass"],["Dubdogz","Brazilian bass"],["KVSH","Brazilian bass"],["Bhaskar","House"],["Chemical Surf","Brazilian bass"],
  ["Zerb","Afro house"],["Öwnboss","Bass house"],["RUBACK","Tech house"],["Victor Ruiz","Techno"],["Gui Boratto","Techno"],
  ["Illusionize","Tech house"],["Beltran","Tech house"],["Mojjo","House"],["Classmatic","Tech house"],["GREG","House"],
  ["Fancy Inc","Brazilian bass"],["Felguk","Electro house"],["Antdot","Afro house"],["Rooftime","Tech house"],["Binaryh","Melodic techno"],
  ["Elekfantz","Indie dance"],["L_cio","House"],["Patife","Drum & bass"],["Leo Janeiro","House"],["Breaking Beattz","Bass house"],
  ["Gabe","House"],["JetLag Music","House"],["Shapeless","Techno"],["Eli Iwasa","Techno"],["Bruno Be","House"],
  ["Mau Mau","House"],["Sevek","Brazilian bass"],["Bruno Martini","Brazilian bass"],["Victor Lou","Tech house"],["Pontifexx","Brazilian bass"],
  ["Wehbba","Techno"],["Selvagem","Disco"],["DJ Marky","Drum & bass"],["Anderson Noise","Techno"],
  ["Groove Delight","Tech house"],["Renato Ratier","Techno"],["Mila Journée","Melodic house"],["Ney Faustini","House"],["Renato Cohen","Techno"],
  ["Vinne","Bass house"],["Volkoder","Bass house"],["Dashdot","Deep house"],["Maz","Afro house"],["Malifoo","Brazilian bass"],
  ["Greggio","Tech house"],["GenX","Música eletrônica"],
  ["Doozie","House"],["Albuquerque","House"],["gggguerra","House"],["Simas","House"],
  ["Solomun","House"],["Ben Sterling","Tech house"]];
let officialRows = [];
const MIN_VOTES = 30;
const isBR = n => (window.BRB_BR || []).includes(slug(n));
let reviewCounts = {};
const reviewBtn = d => (reviewCounts[d.name] || 0) > 0 ? `<button type="button" class="rv-btn mono" data-reviews="${d.name.replace(/"/g, "&quot;")}">Ver resenhas (${reviewCounts[d.name]})</button>` : "";
const hasPedia = n => !window.BRB_PEDIA || window.BRB_PEDIA.includes(slug(n));
const djNote = d => d.unrated ? "Sem avaliação" : !Number.isFinite(d.pos) ? `${d.votos} avaliaç${d.votos === 1 ? "ão" : "ões"}` : `${d.divisao || ""} · ${d.votos.toLocaleString("pt-BR")} ${d.votos === 1 ? "votante" : "votantes"}`;
const mmrTxt = d => Math.round(d.mmr).toLocaleString("pt-BR");
const provBadge = d => Number.isFinite(d.pos) && d.provisorio ? '<span class="prov-b mono" title="Ainda sem apresentação pontuada">provisório</span>' : "";
const scoreCell = d => Number.isFinite(d.pos) ? mmrTxt(d) : d.votos > 0 ? fmt2(d.m) : "Sem avaliação";
function table() {
 // compara pelo slug (sem acento e sem caixa): "Ruback" do line-up e "RUBACK" do catálogo são o mesmo DJ e aparecem uma vez só
 const rated=new Set(officialRows.map(row=>slug(row.name)));
 const today=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'}),known=new Set([...DJS.map(d=>slug(d[0])),...rated]);
 const pedia=new Set(window.BRB_PEDIA||[]),played=[];(window.BRB_EVENTS||[]).filter(e=>e.date<=today).forEach(e=>(e.lineup||[]).forEach(n=>{if(!known.has(slug(n))&&pedia.has(slug(n))){known.add(slug(n));played.push([n,'Eletrônica']);}}));
 return [...officialRows.map(row=>({...row})),...[...DJS,...played].filter(([name])=>!rated.has(slug(name))).map(([name,style])=>({name,style,pos:Infinity,nota:null,media:null,som:null,harmonia:null,energia:null,sofisticacao:null,votos:0,festas:0,unrated:true}))];
}
const meter = v => { const full = Math.floor(v), half = v - full >= .5; return `<span class="meter" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i class="${i < full ? "on" : i === full && half ? "half" : ""}"></i>`).join("")}</span>` };
const pad = n => Number.isFinite(n) ? String(n).padStart(2, "0") : "—";

/* ---------- foto de DJ que não existe (erro 404): tenta a figurinha do álbum e, por último, o papagaio da marca ---------- */
document.addEventListener("error", e => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement) || !img.matches(".ge-portrait, .pc-ph img:not(.pc-papa)")) return;
  const s = (img.getAttribute("src").match(/([^/]+)\.webp$/) || [])[1];
  if (!img.dataset.tent && s) { img.dataset.tent = "1"; img.src = `/assets/album/fotos/${s}.webp`; return; }
  if (img.dataset.tent !== "2") { img.dataset.tent = "2"; img.src = "/assets/papagaio-bayle-192.webp"; img.classList.add("sem-foto"); }
}, true);

/* ---------- pódio ---------- */
function rankAward(position) {
  if (position > 3) return '';
  const label = position === 1 ? 'Coroa do primeiro colocado' : `Medalha de ${position === 2 ? 'prata' : 'bronze'}`;
  const shape = position === 1
    ? '<path d="M3 7l5 4 4-7 4 7 5-4-2 12H5L3 7z"/><path d="M6 22h12" fill="none" stroke="currentColor" stroke-width="2"/>'
    : '<path d="M6 2h5l2 7-5 2-2-9zm12 0h-5l-2 7 5 2 2-9z" opacity=".65"/><circle cx="12" cy="15" r="7"/><circle cx="12" cy="15" r="5" fill="none" stroke="#000" stroke-opacity=".3"/><text x="12" y="18" text-anchor="middle" fill="#141414" font-size="9" font-family="sans-serif" font-weight="700">' + position + '</text>';
  return `<svg class="rank-award" viewBox="0 0 24 24" role="img" aria-label="${label}" fill="currentColor">${shape}</svg>`;
}
function podiumCard(pos, name, style, note, label, prov) {
  return `<div class="pod pc p${pos}" style="--c:var(--pc${pos})">
    <div class="pc-score"><span class="pc-n" aria-label="${label}">${note}</span></div>
    <div class="pc-ph"><img src="/assets/djs/${slug(name)}.webp" alt="${name}" width="500" height="500" loading="lazy" decoding="async"><p class="pc-wm"><b>Brazilian <em>Bayle</em></b></p><img class="pc-papa" src="/assets/papagaio-bayle-192.webp" alt="" width="96" height="192" loading="lazy" decoding="async"></div>
    <div class="pc-t"><p class="pc-name"><a href="/djindex/${slug(name)}">${name}</a></p><p class="pc-st mono">${pos}º lugar${prov ? " · " + (prov === true ? "provisório" : prov) : ""}</p></div>
  </div>`;
}
function renderPodium() {
  const el = $("[data-podium]"); if (!el) return;
  el.hidden = false;
  const official=officialRows.filter(d=>!d.emAvaliacao);
  if(!official.length){
   el.setAttribute('aria-label','DJs aguardando avaliações');
   el.innerHTML = DJS.slice(0,3).map(([name,style],index)=>podiumCard(index+1,name,style,"—","Sem avaliação")).join("");return;
  }
  // pódio só é "oficial" com pelo menos MIN_PODIO votantes; abaixo disso a posição aparece como provisória, com a contagem de votantes
  const MIN_PODIO = 10, top3 = official.slice(0, 3), cedo = top3.some(d => d.votos < MIN_PODIO);
  el.setAttribute('aria-label', cedo ? 'Pódio provisório: os três primeiros até agora' : 'Os três primeiros da classificação');
  el.innerHTML = top3.map(d => podiumCard(d.pos, d.name, d.style, mmrTxt(d), "MMR " + mmrTxt(d), d.votos < MIN_PODIO ? `provisório · ${d.votos} ${d.votos === 1 ? "votante" : "votantes"}` : d.provisorio)).join("");
  let aviso = el.parentNode.querySelector(".podio-aviso");
  if (cedo) { if (!aviso) { aviso = document.createElement("p"); aviso.className = "podio-aviso hint mono"; el.after(aviso); } aviso.textContent = `Pódio provisório: a posição vira oficial quando o DJ passa de ${MIN_PODIO} votantes. Avalie o line-up da última festa que você foi.`; }
  else if (aviso) aviso.remove();
}

/* ---------- tabela ---------- */
const boards = [];
function mountBoard(stage) {
  const limit = +stage.dataset.limit || 0, sortable = stage.hasAttribute("data-sortable");
  const st = { sort: "nota", last: {}, flash: null, expanded: false };
  stage.classList.add('board-summary');
  const head = [["nota", "MMR"], ...CRIT, ["votos", "Votos"]];
  stage.innerHTML = `<table class="board">
    <caption class="sr-only">Brasileirão dos DJs, classificação por avaliações válidas${limit ? `, ${limit} primeiros` : ""}</caption>
    <thead><tr><th scope="col">#</th><th scope="col" class="l">DJ</th>${head.map(([k, l]) => `<th scope="col"${k === "nota" ? ' aria-sort="descending"' : ""} data-k="${k}">${sortable ? `<button type="button" data-sort="${k}">${l}</button>` : l}</th>`).join("")}</tr></thead>
    <tbody></tbody></table>`;
  const more = document.createElement('button'); more.type = 'button'; more.className = 'btn btn-line-light board-more';
  more.setAttribute('aria-expanded', 'false');
  if (sortable) stage.append(more);
  more.onclick = () => { st.expanded = !st.expanded; render(); };
  stage.addEventListener('click', e => {
    const button = e.target.closest('[data-dj-details]'); if (!button) return;
    const row = button.closest('tr'), open = row.classList.toggle('details-open');
    button.setAttribute('aria-expanded', String(open)); button.textContent = open ? 'Fechar detalhes −' : 'Ver detalhes +';
  });
  if (sortable) $("thead", stage).onclick = e => {
    const b = e.target.closest("button[data-sort]"); if (!b) return; st.sort = b.dataset.sort;
    $$("th[data-k]", stage).forEach(th => th.dataset.k === st.sort ? th.setAttribute("aria-sort", "descending") : th.removeAttribute("aria-sort")); render();
  };
  function render() {
    const rows = table();
    let list = el.hasAttribute("data-limit") ? rows.slice(0,Number(el.dataset.limit)) : rows;
    if (st.sort !== "nota") list = [...list].sort((a, b) => b[st.sort] - a[st.sort]);
    if (limit) list = list.slice(0, limit);
    const total = list.length;
    if (sortable && !st.expanded) list = list.slice(0, 5);
    more.hidden = total <= 5;
    more.textContent = st.expanded ? 'Mostrar apenas Top 5' : `Ver ranking completo · ${total} DJs`;
    more.setAttribute('aria-expanded', String(st.expanded));
    $("tbody", stage).innerHTML = list.map(d => {
      const prev = st.last[d.name], mv = prev && prev !== d.pos ? (prev > d.pos ? `<span class="mv up" aria-label="subiu ${prev - d.pos}">▲${prev - d.pos}</span>` : `<span class="mv dn" aria-label="caiu ${d.pos - prev}">▼${d.pos - prev}</span>`) : "";
      return `<tr data-rank="${d.pos}" class="${d.pos <= 5 ? "z5" : ""}${d.pos === 5 ? " cut" : ""}${d.name === st.flash ? " flash" : ""}">
        <td class="b-pos">${rankAward(d.pos)}<span class="num3d">${pad(d.pos)}</span></td>
        <td class="b-dj l">${d.pos <= 3 ? `<span class="rank-honor">${d.pos === 1 ? 'Líder do ranking' : d.pos + 'º lugar · pódio'}</span>` : ''}${hasPedia(d.name) ? `<a class="b-name" href="/djindex/${slug(d.name)}"><b>${d.name}</b></a>` : `<span class="b-name"><b>${d.name}</b></span>`}${mv}<span class="mono dj-meta">${djNote(d)}</span>${reviewBtn(d)}</td>
        <td class="b-score"><span class="led${Number.isFinite(d.pos) || d.votos > 0 ? "" : " led-wait"}">${scoreCell(d)}</span>${Number.isFinite(d.pos) ? `<span class="b-nota mono">nota ${fmt2(d.m)}</span>` : ""}${provBadge(d)}<button type="button" class="dj-details" data-dj-details aria-expanded="false" aria-label="Detalhes de ${d.name}">Ver detalhes +</button></td>
        ${CRIT.map(([k, l]) => `<td class="b-crit" data-label="${l}">${meter(d[k])}<span class="v">${fmt1(d[k])}</span></td>`).join("")}
        <td class="b-votes">${d.votos.toLocaleString("pt-BR")}</td></tr>`;
    }).join("");
    rows.forEach(d => st.last[d.name] = d.pos); st.flash = null;
  }
  render();
  boards.push({ render, flash: n => { st.flash = n; render() } });
}
$$("[data-board]").forEach(mountBoard);
renderPodium();

/* ---------- avaliar ---------- */
(() => {
  const form = $("#voteForm"); if (!form) return;
  const PARTIES = (window.BRB_EVENTS || []).map(event => ({id:event.id,date:event.date,label:`${event.venue} · ${event.date.slice(8)}/${event.date.slice(5,7)}/${event.date.slice(0,4)} · ${event.name}`,dj:event.lineup.slice()})).filter(event=>event.dj.length);
  let dj = null; const touched = new Set();
  const party = $("#vParty"), lineup = $("#vLineup");
  // clube primeiro; a lista de festas é a mesma do Spotted. Só dá para avaliar festa que já aconteceu e tenha DJ do ranking.
  const EVENTS = window.BRB_EVENTS || [];
  const CLUBS = [...new Set(EVENTS.map(e => e.venue))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
  const clubSel = $('#vClub'), today = new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'});
  clubSel.replaceChildren(new Option('Escolha o clube',''), ...CLUBS.map(c=>new Option(c,c)));
  const fillParties = () => {
    const events = EVENTS.filter(e=>e.venue===clubSel.value);
    party.disabled = !events.length;
    party.replaceChildren(new Option(events.length ? 'Escolha a festa' : 'Escolha primeiro o clube',''), ...events.map(e=>{
      const eligible=PARTIES.find(p=>p.id===e.id), future=e.date>today;
      const label=`${e.date.slice(8)}/${e.date.slice(5,7)} · ${e.name}`+(future?' (ainda não aconteceu)':!eligible?' (line-up ainda não confirmado)':'');
      const option=new Option(label,e.id);option.disabled=future||!eligible;return option;
    }));
    $('#vPartyCount').textContent=events.length ? `${events.length} festas cadastradas. Avaliações disponíveis para apresentações com line-up confirmado e já realizadas.` : 'Escolha o clube para ver as festas.';
    dj=null;renderLineup();
  };
  const renderLineup = () => {
    const p = PARTIES.find(x => x.id === party.value);
    lineup.innerHTML = p ? p.dj.map(n => `<button type="button" aria-pressed="${n === dj}" data-dj="${n}">${n}</button>`).join("") : `<span class="hint">Escolha a festa primeiro.</span>`;
  };
  party.onchange = () => { dj = null; renderLineup(); err("eParty", "") };
  clubSel.onchange = () => { fillParties(); err("eParty", ""); };
  const partySearch = $('#vPartySearch');
  if (partySearch) {
    const filterParties = () => {
      const query = slug(partySearch.value).replaceAll('-',' ');
      const matches = PARTIES.filter(p => query.split(' ').every(word => slug(p.label+' '+p.dj.join(' ')).replaceAll('-',' ').includes(word)));
      const selected = party.value;
      party.replaceChildren(new Option(matches.length ? 'Escolha a festa' : 'Nenhuma festa encontrada',''), ...matches.map(p => new Option(p.label,p.id)));
      party.value = matches.some(p => p.id === selected) ? selected : '';
      if (selected !== party.value) party.onchange();
      $('#vPartyCount').textContent = `${matches.length} festa${matches.length === 1 ? '' : 's'} encontrada${matches.length === 1 ? '' : 's'}`;
    };
    partySearch.addEventListener('input',filterParties);
    filterParties();
  }
  fillParties();
  { const want = new URLSearchParams(location.search).get('festa'), ev = EVENTS.find(e => e.id === want);
    if (ev) { clubSel.value = ev.venue; fillParties(); party.value = ev.id; if (party.value === ev.id) party.onchange(); } }
  lineup.onclick = e => { const b = e.target.closest("button"); if (!b) return; dj = b.dataset.dj; renderLineup(); err("eDj", ""); $(`[data-dj="${dj}"]`, lineup)?.focus() };
  renderLineup();

  $("#vSliders").innerHTML = CRIT.map(([k, l]) => `<div class="sl unset" id="row_${k}">
    <label for="s_${k}">${l}</label>
    <input type="range" min="0" max="10" step="0.5" value="5" id="s_${k}" aria-describedby="o_${k}" aria-valuetext="Não avaliado">
    <output id="o_${k}" for="s_${k}">—</output></div>`).join("");
  const updateAvg = () => {
    let t = 0;
    CRIT.forEach(([k]) => {
      const el = $("#s_" + k), v = +el.value, ok = touched.has(k);
      $("#row_" + k).classList.toggle("unset", !ok);
      $("#o_" + k).textContent = ok ? fmt1(v) : "—";
      el.setAttribute("aria-valuetext", ok ? `${fmt1(v)} de 10` : "Não avaliado");
      el.style.setProperty("--p", ok ? v * 10 + "%" : "0%"); t += v;
    });
    $("#vAvg").textContent = touched.size === 4 ? fmt1(t / 4) : "—";
  };
  CRIT.forEach(([k]) => {
    const el = $("#s_" + k);
    const mark = () => { touched.add(k); updateAvg(); if (touched.size === 4) err("eNotas", "") };
    el.addEventListener("input", mark); el.addEventListener("change", mark);
    el.addEventListener("pointerdown", () => setTimeout(mark, 0));
  });
  updateAvg();

  function err(id, text) { const p = $("#" + id); if (!p) return; p.textContent = text; const f = p.id && $(`[aria-describedby~="${p.id}"]`); if (f && f.matches("input,select")) f.setAttribute("aria-invalid", !!text) }
  const say = (cls, html) => { const m = $("#voteMsg"); m.className = "form-msg " + cls; m.innerHTML = html };
  const voteAccount = $('#voteAccount');
  const updateVoteAccount = async () => {
    const {data} = await BRB.auth.getSession();
    if(!data.session){voteAccount.textContent='Entre na sua conta para registrar sua avaliação.';return;}
    try{const profile=await BRB.rpc('profile_get');voteAccount.textContent=profile?.nick ? 'Avaliando como @'+profile.nick : 'Sua avaliação será vinculada à sua conta.';}
    catch{voteAccount.textContent='Confirme seu acesso na página da conta antes de avaliar.';}
  };
  BRB.auth.onAuthStateChange(()=>setTimeout(updateVoteAccount,0));updateVoteAccount();

  // Reutiliza os campos e a validação existentes em quatro etapas.
  const groups = [
    [party.closest('.field')],
    [lineup.closest('fieldset')],
    [$('#vSliders').closest('fieldset'), $('#vComment').closest('.field'), $('#vPhotoField')],
    [$('#voteIdentity'), $('#vConsent').closest('label'), $('#eConsent'), $('.vote-actions', form)]
  ];
  const titles = ['Em qual clube e festa você esteve?', 'Quem você quer avaliar?', 'Como foi o set?', 'Confira e registre sua avaliação'];
  const progress = document.createElement('div'); progress.className = 'vote-progress';
  progress.innerHTML = '<p class="vote-step-count" aria-live="polite"></p><div class="vote-step-track" aria-hidden="true"><span></span></div><h3 class="vote-step-title" tabindex="-1"></h3><p class="vote-step-summary"></p>';
  $('#voteHelp').after(progress);
  const panels = groups.map((nodes, index) => {
    const panel = document.createElement('div'); panel.className = 'vote-step'; panel.dataset.step = index;
    nodes.forEach(node => panel.append(node)); form.insertBefore(panel, $('#voteMsg')); return panel;
  });
  const nav = document.createElement('div'); nav.className = 'vote-step-nav';
  nav.innerHTML = '<button type="button" class="btn btn-line-light" data-vote-back>Voltar</button><button type="button" class="btn btn-y" data-vote-next>Continuar →</button>';
  form.insertBefore(nav, $('#voteMsg'));
  let step = 0, criterion = 0;
  const criterionTips = ['Mixagem limpa, volume equilibrado e graves bem resolvidos.', 'Transições, escolha de faixas e a história do set.', 'Leitura da pista e conexão com o público.', 'Identidade, repertório e ousadia.'];
  const noteProgress = document.createElement('p'); noteProgress.className = 'note-progress'; $('#vSliders').before(noteProgress);
  CRIT.forEach(([key], index) => {
    const row = $('#row_' + key), range = $('#s_' + key);
    const tip = document.createElement('p'); tip.className = 'criterion-tip'; tip.textContent = criterionTips[index]; range.before(tip);
    const fader = document.createElement('div'); fader.className = 'fader untouched'; fader.tabIndex = 0;
    fader.setAttribute('role', 'slider'); fader.setAttribute('aria-label', CRIT[index][1]); fader.setAttribute('aria-valuemin', '0'); fader.setAttribute('aria-valuemax', '10'); fader.setAttribute('aria-valuenow', '0'); fader.setAttribute('aria-valuetext', 'Não avaliado'); fader.setAttribute('aria-orientation', 'vertical');
    fader.innerHTML = '<div class="fader-scale" aria-hidden="true">' + [10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0].map(n => '<span>' + n + '</span>').join('') + '</div><div class="fader-rail" aria-hidden="true"><i class="fader-fill"></i><b class="fader-cap"></b></div><output class="fader-val" aria-hidden="true">—</output><p class="fader-hint">Arraste para cima ou para baixo</p>';
    const rail = $('.fader-rail', fader), fill = $('.fader-fill', fader), cap = $('.fader-cap', fader), val = $('.fader-val', fader);
    const paintFader = v => {
      const pct = v * 10;
      fill.style.height = pct + '%'; cap.style.bottom = pct + '%';
      val.textContent = touched.has(key) ? fmt1(v) : '—';
      fader.classList.toggle('untouched', !touched.has(key));
      fader.setAttribute('aria-valuenow', String(v)); fader.setAttribute('aria-valuetext', touched.has(key) ? fmt1(v) + ' de 10' : 'Não avaliado');
    };
    const setFader = v => { v = Math.max(0, Math.min(10, Math.round(v * 2) / 2)); range.value = v; touched.add(key); paintFader(v); updateAvg(); err('eNotas', ''); };
    const fromPointer = e => { const r = rail.getBoundingClientRect(); setFader((1 - (e.clientY - r.top) / r.height) * 10); };
    let drag = false;
    fader.addEventListener('pointerdown', e => { drag = true; try { fader.setPointerCapture(e.pointerId); } catch {} fromPointer(e); e.preventDefault(); });
    fader.addEventListener('pointermove', e => { if (drag) fromPointer(e); });
    const stop = () => { drag = false; }; fader.addEventListener('pointerup', stop); fader.addEventListener('pointercancel', stop);
    fader.addEventListener('keydown', e => {
      const cur = touched.has(key) ? +range.value : 0, step = { ArrowUp: .5, ArrowRight: .5, ArrowDown: -.5, ArrowLeft: -.5, PageUp: 1, PageDown: -1 }[e.key];
      if (step !== undefined) { e.preventDefault(); setFader(cur + step); } else if (e.key === 'Home') { e.preventDefault(); setFader(0); } else if (e.key === 'End') { e.preventDefault(); setFader(10); }
    });
    fader.reset = () => { touched.delete(key); range.value = 5; paintFader(0); };
    paintFader(0);
    range.hidden = true; row.append(fader);
  });
  const showCriterion = () => {
    CRIT.forEach(([key], index) => $('#row_' + key).hidden = index !== criterion);
    noteProgress.textContent = `Critério ${criterion + 1} de 4`;
    $('#vComment').closest('.field').hidden = criterion !== 3;
    $('#vPhotoField').hidden = criterion !== 3;
  };
  // foto opcional da festa (o antigo Spotted, agora dentro da avaliação): reduz para 1080px em webp antes de enviar
  let photo = '';
  const clearPhoto = () => { photo = ''; $('#vPhoto').value = ''; $('#vPhotoPrev').hidden = true; err('ePhoto', ''); };
  $('#vPhotoDel').onclick = clearPhoto;
  $('#vPhoto').onchange = async () => {
    const f = $('#vPhoto').files[0]; err('ePhoto', ''); if (!f) return clearPhoto();
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { clearPhoto(); return err('ePhoto', 'Use uma foto JPG, PNG ou WEBP.'); }
    if (f.size > 12e6) { clearPhoto(); return err('ePhoto', 'A foto passa de 12 MB. Escolha outra.'); }
    try {
      const img = await createImageBitmap(f), s = Math.min(1, 1080 / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); photo = c.toDataURL('image/webp', .72);
      $('img', $('#vPhotoPrev')).src = photo; $('#vPhotoPrev').hidden = false;
    } catch { clearPhoto(); err('ePhoto', 'Não foi possível abrir essa foto. Tente outra.'); }
  };
  const showStep = (index, focus = true) => {
    step = index; panels.forEach((panel, i) => panel.hidden = i !== step);
    if (step === 2) showCriterion();
    $('.vote-step-count', progress).textContent = `Etapa ${step + 1} de 4`;
    $('.vote-step-track span', progress).style.width = `${(step + 1) * 25}%`;
    $('.vote-step-title', progress).textContent = titles[step];
    $('.vote-step-summary', progress).textContent = step > 1 ? `${PARTIES.find(p => p.id === party.value)?.label || ''} · ${dj || ''}${step === 3 ? ' · Nota ' + $('#vAvg').textContent : ''}` : '';
    $('[data-vote-back]', nav).hidden = step === 0; $('[data-vote-next]', nav).hidden = step === 3;
    $('#voteMsg').textContent = ''; $('#voteMsg').className = 'form-msg';
    if (focus) $('.vote-step-title', progress).focus({preventScroll:true});
  };
  const nextStep = () => {
    if (step === 0 && !clubSel.value) { err('eParty', 'Escolha o clube em que você esteve.'); clubSel.focus(); return; }
    if (step === 0 && !party.value) { err('eParty', 'Escolha a festa em que você esteve.'); party.focus(); return; }
    if (step === 1 && !dj) { err('eDj', 'Escolha um DJ para continuar.'); lineup.querySelector('button')?.focus(); return; }
    if (step === 2) {
      if (!touched.has(CRIT[criterion][0])) { err('eNotas', 'Escolha uma nota para continuar.'); $('.fader', $('#row_' + CRIT[criterion][0])).focus(); return; }
      if (criterion < 3) { criterion++; showCriterion(); return; }
    }
    if (step < 3) showStep(step + 1);
  };
  $('[data-vote-back]', nav).onclick = () => { if (step === 2 && criterion > 0) { criterion--; showCriterion(); } else showStep(step - 1); };
  $('[data-vote-next]', nav).onclick = nextStep;
  form.classList.add('vote-wizard'); showStep(0, false);
  { const wantDj = new URLSearchParams(location.search).get('dj'), p = PARTIES.find(x => x.id === party.value); if (p && wantDj && p.dj.includes(wantDj)) { dj = wantDj; renderLineup(); showStep(2, false); setTimeout(() => document.getElementById('votar')?.scrollIntoView({ block: 'start' }), 700); } }

  form.onsubmit = async e => {
    e.preventDefault(); say("", "");
    if (step < 3) { nextStep(); return; }
    const {data:sessionData}=await BRB.auth.getSession();
    if(!sessionData.session){location.assign('/conta?next='+encodeURIComponent('/ranking#votar'));return;}
    let first = null; const bad = (id, t, el) => { err(id, t); if (t && !first) first = el };
    bad("eParty", party.value ? "" : "Escolha a festa em que você esteve.", party);
    bad("eDj", dj || !party.value ? "" : "Escolha o DJ que você quer avaliar.", lineup.querySelector("button"));
    bad("eNotas", touched.size === 4 ? "" : `Dê nota nos 4 critérios. Faltam ${4 - touched.size}.`, $(`#s_${CRIT.find(([k]) => !touched.has(k))?.[0] || "som"}`));
    bad("eConsent", $("#vConsent").checked ? "" : "Para votar, aceite a política de privacidade.", $("#vConsent"));
    if (first) { say("err", "Confira os campos marcados acima."); first.focus(); return }
    const btn = $("#voteBtn"); btn.disabled = true; btn.classList.add("loading"); btn.setAttribute("aria-busy", "true");
    const notas = {}; CRIT.forEach(([k]) => notas[k] = +$("#s_" + k).value);
    try {
      await BRB.rpc('vote', { party: party.value, dj, notas, comment: $('#vComment').value.trim(), consent: $('#vConsent').checked }); window.dispatchEvent(new Event('brb-points-changed'));
    } catch (error) {
      say('err', 'Não foi possível registrar: ' + error.message);
      return;
    } finally { if (!photo) { btn.classList.remove('loading'); btn.removeAttribute('aria-busy'); btn.disabled = false; } }
    // foto opcional: vira post (o gatilho dá os 5 giros) e é ligada à festa para aparecer em /intermediacao/<id>
    const festa = PARTIES.find(p => p.id === party.value), comment = $('#vComment').value.trim();
    let fotoMsg = '';
    if (photo) {
      try {
        const post = await BRB.rpc('post_create', { title: (dj + ' · ' + (festa?.label.split(' · ').pop() || 'Festa')).slice(0, 80), party: (festa?.label || party.value).slice(0, 120), text: comment.slice(0, 500), img: photo, anon: $('#vPhotoAnon').checked });
        await BRB.partyPost(post.id, party.value);
        fotoMsg = ' Sua foto entrou em "Fotos da pista" na página da festa e valeu <b>+5 giros</b> no álbum.';
        clearPhoto(); window.dispatchEvent(new Event('brb-points-changed'));
      } catch (error) {
        fotoMsg = ' A foto não foi enviada: ' + String(error.message).replace(/</g, '&lt;') + ' Tente de novo em instantes.';
      } finally { btn.classList.remove('loading'); btn.removeAttribute('aria-busy'); btn.disabled = false; }
    }
    say('ok', '<b>Avaliação recebida.</b> Ela já entrou no cálculo do ranking.' + fotoMsg);
    toast('Avaliação enviada com sucesso.');
    await refreshOfficialRanking();
    $("#vComment").value = "";
    const follow = document.createElement('div'); follow.className = 'vote-followup';
    const another = document.createElement('button'); another.type = 'button'; another.className = 'btn btn-line-light'; another.textContent = 'Avaliar outro DJ';
    another.onclick = () => { dj = null; touched.clear(); criterion = 0; clearPhoto(); renderLineup(); updateAvg(); $$('.fader', form).forEach(f => f.reset()); showStep(0); };
    const rankingLink = document.createElement('a'); rankingLink.href = '#t-rank'; rankingLink.textContent = 'Voltar ao ranking'; rankingLink.className = 'link-arrow';
    const festaLink = document.createElement('a'); festaLink.href = '/intermediacao/' + encodeURIComponent(party.value); festaLink.textContent = 'Ver a página da festa'; festaLink.className = 'link-arrow';
    follow.append(another, festaLink, rankingLink); $('#voteMsg').append(follow);
    // card "Eu vi" (euvi.js): imagem 9:16 com a foto do DJ, a festa e a nota que a pessoa acabou de dar
    if (window.BRBEuVi) {
      const ev = (window.BRB_EVENTS || []).find(x => x.id === party.value);
      const cardData = { dj, festa: ev?.name || '', clube: ev?.venue || '', data: ev ? `${ev.date.slice(8)}/${ev.date.slice(5, 7)}/${ev.date.slice(0, 4)}` : '', notas: { ...notas } };
      const card = document.createElement('button'); card.type = 'button'; card.className = 'btn btn-y'; card.textContent = 'Gerar meu card "Eu vi"';
      card.onclick = () => window.BRBEuVi.open(cardData, card);
      follow.prepend(card);
    }
  };
})();

/* ---------- cartão do clube ---------- */
$$("[data-tilt]").forEach(card => {
  if (reduced) return;
  const wrap = card.parentElement;
  wrap.addEventListener("mousemove", e => { const b = card.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5; card.style.transform = `rotateY(${x * 22}deg) rotateX(${-y * 16}deg)` });
  wrap.addEventListener("mouseleave", () => card.style.transform = "");
});

/* ---------- formulários simples (candidatura e lista de espera) ---------- */
function simpleForm({ form, btn, msg, key, checks, done }) {
  const f = $(form); if (!f) return;
  const setErr = (id, t) => { const p = $("#" + id); p.textContent = t; const field = $(`[aria-describedby~="${id}"]`); if (field && field.matches("input,select")) field.setAttribute("aria-invalid", !!t) };
  f.onsubmit = async e => {
    e.preventDefault(); const m = $(msg); m.className = "form-msg"; m.textContent = "";
    let first = null;
    for (const [id, test, text, el] of checks()) { const ok = test(); setErr(id, ok ? "" : text); if (!ok && !first) first = $(el) }
    if (first) { m.className = "form-msg err"; m.textContent = "Confira os campos marcados."; first.focus(); return }
    const b = $(btn); b.classList.add("loading"); b.setAttribute("aria-busy", "true");
    b.disabled = true;
    try {
      const data = {}; for (const [k, v] of new FormData(f)) data[k] = k in data ? [].concat(data[k], v) : v;
      data.consent = key === 'bb_apps' ? $('#aConsent').checked : $('#dConsent').checked;
      await BRB.rpc(key === 'bb_apps' ? 'application' : 'waitlist', data);
      m.className = 'form-msg ok'; m.innerHTML = done(data); f.reset(); f.dispatchEvent(new Event('input'));
    } catch (error) { m.className = 'form-msg err'; m.textContent = 'Não foi possível enviar: ' + error.message; }
    finally { b.disabled = false; b.classList.remove('loading'); b.removeAttribute('aria-busy'); }

  };
}
const igOk = v => /^@?[a-z0-9._]{2,30}$/i.test(v.trim());
const mailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
const phoneOk = v => { const d = v.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, ''); return /^\d{10,11}$/.test(d) && /^[1-9]{2}/.test(d); };
simpleForm({
  form: "#applyForm", btn: "#applyBtn", msg: "#applyMsg", key: "bb_apps",
  checks: () => [
    ["eaName", () => $("#aName").value.trim().length >= 2, "Escreva seu nome.", "#aName"],
    ["eaIg", () => igOk($("#aIg").value), "Use o formato @seu.perfil.", "#aIg"],
    ["eaEmail", () => mailOk($("#aEmail").value), "Confira o e-mail.", "#aEmail"],
    ["eaPhone", () => phoneOk($("#aPhone").value), "Informe o celular com DDD.", "#aPhone"],
    ["eaConsent", () => $("#aConsent").checked, "Confirme que tem 18 anos ou mais e aceite os termos.", "#aConsent"],
  ],
  done: () => "<b>Recebemos o seu pedido para entrar no network.</b> A equipe vai olhar e te responde por e-mail em breve.",
});
/* Candidatura guiada: mantém os campos e a validação do formulário original. */
(() => {
  const form = $('#applyForm'); if (!form) return;
  const submit = form.onsubmit, button = $('#applyBtn');
  const definitions = [
    ['aName', 'Como você se chama?', () => $('#aName').value.trim().length >= 2, 'Escreva seu nome.'],
    ['aIg', 'Qual é o seu Instagram?', () => igOk($('#aIg').value), 'Use o formato @seu.perfil.'],
    ['aEmail', 'Qual é o seu e-mail?', () => mailOk($('#aEmail').value), 'Confira o e-mail.'],
    ['aPhone', 'Qual é o seu celular?', () => phoneOk($('#aPhone').value), 'Informe o celular com DDD.'],
    ['aCity', 'De onde você vem?', () => !!$('#aState').value && $('#aCityName').value.trim().length >= 2, 'Escolha o estado e escreva a cidade.'],
    ['aPlan', 'Por que quer fazer parte?', () => $$('#aPlan input:checked').length > 0, 'Marque pelo menos uma opção.'],
    ['aConsent', 'Podemos concluir?', () => $('#aConsent').checked, 'Confirme que tem 18 anos ou mais e aceite os termos.']
  ];
  // cidade = "Cidade - UF" no campo que o servidor já conhece
  const syncCity = () => { const c = $('#aCityName').value.trim(), u = $('#aState').value; $('#aCity').value = c && u ? c + ' - ' + u : ''; };
  $('#aCityName').addEventListener('input', syncCity); $('#aState').addEventListener('change', syncCity);
  const progress = document.createElement('div'); progress.className = 'vote-progress';
  progress.innerHTML = '<p class="vote-step-count" aria-live="polite"></p><div class="vote-step-track" aria-hidden="true"><span></span></div><h3 class="vote-step-title" tabindex="-1"></h3>';
  form.prepend(progress);
  const panels = definitions.map(([id]) => {
    const panel = document.createElement('div'); panel.className = 'apply-step';
    const input = $('#' + id), field = input.closest('.field, .check');
    form.insertBefore(panel, field); panel.append(field);
    if (id === 'aConsent') panel.append($('#eaConsent'));
    if (id === 'aWhy') {
      const note = document.createElement('p'); note.className = 'dim'; note.textContent = 'Opcional. Se preferir, pode continuar sem responder.'; panel.prepend(note);
    }
    return panel;
  });
  const nav = document.createElement('div'); nav.className = 'vote-step-nav';
  nav.innerHTML = '<button class="btn btn-line" type="button" data-apply-back>Voltar</button><button class="btn btn-gold" type="button" data-apply-next>Continuar</button>';
  form.insertBefore(nav, button); nav.append(button);
  const back = $('[data-apply-back]', nav), next = $('[data-apply-next]', nav);
  let step = 0;
  const show = (index, focus = true) => {
    step = index;
    panels.forEach((panel, i) => { panel.hidden = i !== step; });
    $('.vote-step-count', progress).textContent = `Pergunta ${step + 1} de ${panels.length}`;
    $('.vote-step-track span', progress).style.width = `${(step + 1) / panels.length * 100}%`;
    $('.vote-step-title', progress).textContent = definitions[step][1];
    back.hidden = step === 0; next.hidden = step === panels.length - 1; button.hidden = step !== panels.length - 1;
    if (focus) $('.vote-step-title', progress).focus({preventScroll:true});
  };
  const valid = () => {
    const [id, , test, message] = definitions[step];
    const input = $('#' + id), error = input.getAttribute('aria-describedby');
    const ok = !test || test();
    if (error) $('#' + error).textContent = ok ? '' : message;
    input.setAttribute('aria-invalid', String(!ok));
    if (!ok) (input.matches('fieldset') ? $('input', input) : input).focus();
    return ok;
  };
  const advance = () => { if (valid() && step < panels.length - 1) show(step + 1); };
  next.addEventListener('click', advance);
  back.addEventListener('click', () => show(Math.max(0, step - 1)));
  form.onsubmit = e => {
    e.preventDefault();
    if (step < panels.length - 1) { advance(); return; }
    if (valid()) return submit.call(form, e);
  };
  form.addEventListener('reset', () => setTimeout(() => show(0, false), 0));
  form.classList.add('apply-wizard'); show(0, false);
})();
simpleForm({
  form: "#dropForm", btn: "#dropBtn", msg: "#dropMsg", key: "bb_drop",
  checks: () => [
    ["edEmail", () => mailOk($("#dEmail").value), "Confira o e-mail.", "#dEmail"],
    ["edConsent", () => $("#dConsent").checked, "Para entrar na lista, aceite receber o aviso.", "#dConsent"],
  ],
  done: () => "<b>Você está na lista.</b> Seu interesse foi enviado à equipe. Acompanhe também o @brazilianbayle para as novidades do drop.",
});
(() => { const ig = $("#aIg"), cc = $("#ccIg"); if (!ig || !cc) return; ig.addEventListener("input", () => cc.textContent = ig.value ? "@" + ig.value.replace(/^@/, "").toUpperCase() : "@SEU.PERFIL") })();

/* ---------- fundos desfocados: só baixam quando vão aparecer ---------- */
function showBg(el) { if (el && el.dataset.bg) { el.style.backgroundImage = `url(${el.dataset.bg})`; delete el.dataset.bg } }
(() => {
  const els = $$(".mp-bg[data-bg]"); if (!els.length) return;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { showBg(e.target); io.unobserve(e.target) } }), { rootMargin: "50% 0px" });
  els.forEach(el => io.observe(el));
})();

/* ---------- carrosséis ---------- */
$$(".slides").forEach(box => {
  const items = $$(".slide", box), ms = +box.dataset.auto || 4000;
  let i = 0, timer, paused = reduced;
  items.forEach((s, k) => { s.setAttribute("role", "group"); s.setAttribute("aria-roledescription", "slide"); s.setAttribute("aria-label", `${k + 1} de ${items.length}`) });
  const ui = document.createElement("div"); ui.className = "sl-ui";
  ui.innerHTML = `<button class="sl-prev" type="button" aria-label="Foto anterior">‹</button>
    <button class="sl-play" type="button" aria-label="${paused ? "Retomar" : "Pausar"} troca automática">${paused ? "▶" : "❚❚"}</button>
    <div class="sl-dots">${items.map((_, k) => `<button type="button" aria-label="Ir para a foto ${k + 1}"></button>`).join("")}</div>
    <span class="sl-count mono" aria-hidden="true"></span>
    <button class="sl-next" type="button" aria-label="Próxima foto">›</button>`;
  const bar = document.createElement("div"); bar.className = "sl-bar"; bar.style.setProperty("--ms", ms + "ms");
  box.append(ui, bar);
  const dots = $$(".sl-dots button", ui), play = $(".sl-play", ui);
  const schedule = () => { clearTimeout(timer); bar.classList.remove("run"); if (paused) return; void bar.offsetWidth; bar.classList.add("run"); timer = setTimeout(() => go(i + 1), ms) };
  function go(n) {
    i = (n + items.length) % items.length;
    items.forEach((s, k) => { s.classList.toggle("on", k === i); s.setAttribute("aria-hidden", k !== i) });
    dots.forEach((d, k) => d.setAttribute("aria-current", k === i));
    $(".sl-count", ui).textContent = pad(i + 1) + " / " + pad(items.length);
    [items[i], items[(i + 1) % items.length]].forEach(s => { const img = $("img", s); if (img) img.loading = "eager"; showBg($(".sl-bg", s)) });
    schedule();
  }
  const setPaused = p => { paused = p; box.classList.toggle("paused", p); play.textContent = p ? "▶" : "❚❚"; play.setAttribute("aria-label", `${p ? "Retomar" : "Pausar"} troca automática`); schedule() };
  play.onclick = () => setPaused(!paused);
  $(".sl-prev", ui).onclick = () => go(i - 1);
  $(".sl-next", ui).onclick = () => go(i + 1);
  dots.forEach((d, k) => d.onclick = () => go(k));
  box.addEventListener("focusin", () => { clearTimeout(timer); bar.classList.remove("run") });
  box.addEventListener("focusout", () => schedule());
  let x0 = null;
  box.addEventListener("touchstart", e => x0 = e.touches[0].clientX, { passive: true });
  box.addEventListener("touchend", e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); x0 = null });
  // só roda quando está visível
  new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) schedule(); else { clearTimeout(timer); bar.classList.remove("run") } })).observe(box);
  if (paused) box.classList.add("paused");
  go(0);
});

/* Entradas coordenadas: cada bloco e sua legenda seguem a ordem da seção. */
(() => {
  if (reduced || document.body.classList.contains('page-conta') || document.body.classList.contains('is-funnel') || !('IntersectionObserver' in window)) return; // sacola e checkout: conteúdo de compra aparece já pronto
  const headings = [...document.querySelectorAll('main h1, main h2, main h3, .foot-title')].filter(heading => !heading.closest('dialog, .bbs')); // loja: vitrine aparece pronta, sem animação palavra por palavra
  headings.forEach(heading => {
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    let index = 0;
    nodes.forEach(node => {
      const fragment = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(part => {
        if (!part.trim()) { fragment.append(document.createTextNode(part)); return; }
        const word = document.createElement('span');
        word.className = 'reveal-word'; word.textContent = part;
        word.style.setProperty('--word-delay', `${index++ * 170}ms`);
        fragment.append(word);
      });
      node.replaceWith(fragment);
    });
  });
  // Animate complete interactive cards, without staggering hidden form controls.
  const blocks = '.event, .board-stage, .vote-card, .plan, .apply-form, .rev, .drop-form, .how li, .memory-arc, .club-identity, .shop-product';
  const selector = `${blocks}, main h1, main h2, main h3, main p, main figcaption, main .cta-row, main .btn, main .link-arrow, main .manifesto-link, .foot-title`;
  const items = [...document.querySelectorAll(selector)].filter(el =>
    !el.closest('[aria-hidden="true"], .gal-stage, .gal-track, .vote-panel, dialog, .bbs') &&
    !el.parentElement.closest(blocks) &&
    !(el.matches('.btn') && el.closest('.cta-row'))
  );
  const observer = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting)
      .sort((a, b) => items.indexOf(a.target) - items.indexOf(b.target));
    const sectionDelays = new Map();
    visible.forEach(entry => {
      const el = entry.target;
      const section = el.closest('section') || el.closest('main') || el.parentElement;
      const delay = sectionDelays.get(section) || 0;
      el.style.setProperty('--entrance-delay', `${delay}ms`);
      sectionDelays.set(section, Math.min(delay + (el.matches('h1,h2,h3') ? 650 : 340), 1800));
      el.classList.add('entrance-visible', 'words-visible');
      observer.unobserve(el);
    });
  }, { threshold: 0, rootMargin: '0px 0px -24px 0px' });
  items.forEach(el => { el.classList.add('entrance-item'); observer.observe(el); });
  headings.forEach(heading => {
    if (!heading.closest('.entrance-item')) heading.classList.add('words-visible');
  });
})();

/* Loja: abertura e entrada das peças no catálogo. */
(() => {
  const grid=document.querySelector('.shop-products'); if(!grid)return;
  const products=[...grid.querySelectorAll('.shop-product')];
  const intro = document.querySelector('.outfit-intro');
  /* Abertura: só na primeira visita da sessão, nunca para quem pediu menos movimento,
     e curta (no máximo ~2 s mesmo com rede lenta) para não esconder o catálogo. */
  const INTRO_KEY = 'bb_loja_intro_vista';
  const INTRO_WAIT_MAX = 600;   // espera máxima pelas fotos da abertura
  const INTRO_COUNT_MS = 900;   // duração do contador 000→100
  const INTRO_TOTAL_MS = 1450;  // tempo até sumir (casa com outfit-intro-exit no CSS)
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let introSeen = false;
  try { introSeen = sessionStorage.getItem(INTRO_KEY) === '1'; } catch (_) { /* armazenamento bloqueado: mostra a abertura */ }
  if (intro && !reduceMotion && !introSeen) {
    try { sessionStorage.setItem(INTRO_KEY, '1'); } catch (_) { /* segue sem lembrar */ }
    const counter = intro.querySelector('span');
    intro.hidden = false;
    intro.classList.add('outfit-loading');
    const ready = Promise.allSettled([...intro.querySelectorAll('img')].map(image => image.decode()));
    Promise.race([ready, new Promise(resolve => setTimeout(resolve, INTRO_WAIT_MAX))]).then(() => {
      intro.classList.remove('outfit-loading');
      const start = performance.now();
      const tick = now => {
        const progress = Math.min(1, (now - start) / INTRO_COUNT_MS);
        counter.textContent = String(Math.round(progress * 100)).padStart(3, '0');
        if (progress < 1 && !intro.hidden) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      setTimeout(() => { intro.hidden = true; }, INTRO_TOTAL_MS);
    });
  }
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('outfit-entered');
        observer.unobserve(entry.target);
      }
    }, {threshold: 0.12});
    products.forEach(product => observer.observe(product));
  }
})();

/* Géométrie responsive de l'arc: mêmes photos, sans dépendance React. */
(() => {
  const arc=document.querySelector('[data-memory-arc]');if(!arc)return;
  const cards=[...arc.querySelectorAll('.memory-card')];let previousWidth=0;
  const layout=()=>{
    const width=arc.clientWidth;if(width===previousWidth)return;previousWidth=width;
    const small=width<600;
    const radius=Math.min(350,width*.32);
    const cardWidth=Math.min(310,width*(small?.34:.29));
    const portraitWidth=cardWidth*.82;
    arc.style.height=`${Math.ceil(radius+portraitWidth*1.2*.55+38)}px`;
    cards.forEach((card,i)=>{
      const angle=(145-(110/(Math.max(cards.length,2)-1))*i)*Math.PI/180;
      card.style.setProperty('--memory-x',`${Math.cos(angle)*radius}px`);
      card.style.setProperty('--memory-y',`${Math.sin(angle)*radius}px`);
      card.style.setProperty('--memory-width',`${card.classList.contains('memory-portrait')?portraitWidth:cardWidth}px`);
      card.style.setProperty('--memory-rotation',`${(i-1)*11}deg`);
      card.style.setProperty('--memory-delay',`${i*140}ms`);
      card.style.setProperty('--memory-layer',String(i===1?3:1));
    });
  };
  layout();if('ResizeObserver' in window)new ResizeObserver(layout).observe(arc);else addEventListener('resize',layout);
  if(!reduced&&'IntersectionObserver' in window){
    arc.dataset.ready='true';
    const io=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){arc.classList.add('is-visible');io.disconnect()}},{threshold:.1});io.observe(arc);
  }else arc.classList.add('is-visible');
})();

/* Les deux faces du Clubber entrent séparément. */
(() => {
  const cards = document.querySelectorAll('.club-identity figure');
  if(reduced || !('IntersectionObserver' in window))return;
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('card-entered');observer.unobserve(entry.target)}
  }),{threshold:.15});
  cards.forEach((card,i)=>{card.classList.add('card-enter');card.style.setProperty('--card-delay',`${i%2*450}ms`);observer.observe(card)});
})();

/* ---------- tabela no formato do Brasileirão (referência: ge.globo) ---------- */
const GE_EXTRA = (() => { const r = rnd(7); return Object.fromEntries(DJS.map(([n]) => [n, { festas: 6 + Math.floor(r() * 12) }])) })();
function mountGe(el) {
  const sortable = el.hasAttribute("data-sortable");
  const st = { sort: "nota", last: {}, tab: "br" };
  const cols = [["nota", "MMR", "Pontos MMR: definem a posição"], ["media", "Nota", "Média das notas"], ["votos", "Votos", "Votos"], ["festas", "Festas", "Festas avaliadas"],
    ...CRIT.map(([k, l]) => [k, l, l])];
  el.innerHTML = `<div class="ge-card">
    <div class="ge-scroll" tabindex="0" role="region" aria-label="Tabela de classificação, deslize para ver todas as colunas">
    <table class="ge">
      <caption class="sr-only">Brasileirão dos DJs, classificação da classificação por avaliações válidas</caption>
      <thead><tr>
        <th scope="col" class="ge-c-pos" colspan="2">Classificação</th>
        ${cols.map(([k, ab, full]) => `<th scope="col" data-k="${k}" title="${full}"${k === "nota" ? ' aria-sort="descending"' : ""}>${sortable ? `<button type="button" data-sort="${k}">${ab}</button>` : ab}</th>`).join("")}
              </tr></thead>
      <tbody></tbody>
    </table></div>
    <div class="ge-legend">
      <button type="button" class="mm-open" data-mmr-info>Entender a metodologia do MMR</button>
    </div></div>`;
  el.insertAdjacentHTML("afterbegin", `<div class="rk-tabs" role="group" aria-label="Escolha o ranking"><button type="button" data-gtab="br" aria-pressed="true"><span aria-hidden="true">🇧🇷</span> DJs brasileiros</button><button type="button" data-gtab="int" aria-pressed="false"><span aria-hidden="true">🌍</span> DJs internacionais</button></div>`);
  el.querySelector(".rk-tabs").onclick = e => { const b = e.target.closest("[data-gtab]"); if (!b) return; st.tab = b.dataset.gtab; st.last = {}; el.querySelectorAll("[data-gtab]").forEach(x => x.setAttribute("aria-pressed", String(x === b))); render(); };
  if (sortable) $("thead", el).onclick = e => {
    const b = e.target.closest("button[data-sort]"); if (!b) return; st.sort = b.dataset.sort;
    $$("th[data-k]", el).forEach(th => th.dataset.k === st.sort ? th.setAttribute("aria-sort", "descending") : th.removeAttribute("aria-sort")); render();
  };
  function render(flash) {
    const rows = table().filter(d => isBR(d.name) === (st.tab === "br"));
    let place = 0; rows.forEach(d => { if (Number.isFinite(d.pos)) d.pos = ++place; });
    let list = el.hasAttribute("data-limit") ? rows.slice(0,Number(el.dataset.limit)) : rows;
    if (st.sort !== "nota") list = [...list].sort((a, b) => b[st.sort] - a[st.sort]);
    $("tbody", el).innerHTML = list.map(d => {
      const prev = st.last[d.name];
      const mv = prev && prev !== d.pos ? (prev > d.pos ? `<span class="ge-mv up" aria-label="subiu ${prev - d.pos}">▲</span>` : `<span class="ge-mv dn" aria-label="caiu ${d.pos - prev}">▼</span>`) : `<span class="ge-mv" aria-hidden="true">•</span>`;
      const s = slug(d.name), href = hasPedia(d.name) ? `/djindex/${s}` : null, tag = href ? "a" : "span";
      return `<tr class="${d.name === flash ? " flash" : ""}">
        <td class="ge-pos"><b>${Number.isFinite(d.pos)?d.pos:"—"}</b>${mv}</td>
        <th scope="row" class="ge-dj"><${tag}${href ? ` href="${href}"` : ""}><img class="ge-badge ge-portrait" src="/assets/djs/thumbs/${s}.webp" alt="" width="32" height="32" loading="lazy" decoding="async"><span class="ge-name">${d.name}</span></${tag}>${reviewBtn(d)}</th>
        <td class="ge-nota${Number.isFinite(d.pos) || d.votos > 0 ? "" : " ge-wait"}">${scoreCell(d)}${provBadge(d)}${d.divisao ? `<span class="ge-div mono">${d.divisao}${d.ultima ? ` · <b class="${d.ultima > 0 ? "up" : "dn"}">${d.ultima > 0 ? "+" : "−"}${Math.abs(d.ultima)}</b>` : ""}</span>` : ""}${d.votos > 0 ? `<span class="ge-voters mono">${d.votos.toLocaleString("pt-BR")} ${d.votos === 1 ? "votante" : "votantes"}</span>` : ""}</td>
        <td>${d.votos > 0 && Number.isFinite(d.m) ? fmt2(d.m) : "—"}</td>
        <td>${d.votos.toLocaleString("pt-BR")}</td><td>${d.festas}</td>
        ${CRIT.map(([k]) => `<td>${fmt1(d[k])}</td>`).join("")}</tr>`;
    }).join("");
    rows.forEach(d => st.last[d.name] = d.pos);
  }
  render();
  boards.push({ render: () => render(), flash: n => render(n) });
}
$$("[data-ge-table]").forEach(mountGe);

/* ---------- Manifesto: cada bloco aparece ao rolar ---------- */
(() => {
  const blocks = $$(".mf-b"); if (!blocks.length || reduced || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target) } }), { threshold: .25 });
  blocks.forEach((b, i) => { if (i) { b.classList.add("rv"); io.observe(b) } });
})();

/* ---------- links pendentes (ingresso do after e da festa): preencha quando chegarem ---------- */
const LINKS = { afterGateway: "", festaGateway: "" };
$$("[data-link]").forEach(a => {
  const url = LINKS[a.dataset.link];
  if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener"; return }
  a.setAttribute("aria-disabled", "true");
  a.addEventListener("click", e => { e.preventDefault(); toast("O link de ingresso sai em breve no @brazilianbayle.") });
});

/* Search the encyclopedia without changing its genre organization. */
(() => {
 const input = document.querySelector('#wikiSearch');
 if (!input) return;
 const groups = [...document.querySelectorAll('.wiki-genre')];
 const filter = () => {
  const words = slug(input.value).split('-').filter(Boolean);
  let count = 0;
  groups.forEach(group => {
   let visible = 0;
   group.querySelectorAll('li').forEach(item => {
    const flat = slug(item.textContent).replace(/-/g, ''); item.hidden = !words.every(word => flat.includes(word));
    if (!item.hidden) { visible++; count++; }
   });
   group.hidden = visible === 0;
   const link = document.querySelector('.az-genres a[href="#'+group.id+'"]');
   if (link) link.hidden = group.hidden;
  });
  document.querySelector('#wikiCount').textContent = count ? `${count} DJs encontrados` : 'Nenhum DJ encontrado. Tente outro nome ou gênero.';
 };
 input.addEventListener('input',filter); filter();
})();

/* Public ranking contains only approved, confirmed-account evaluations. */
async function refreshOfficialRanking(){
 if(!document.querySelector('[data-board],[data-ge-table],[data-podium]'))return;
 let note=document.getElementById('rankingLoadStatus');if(!note)note=document.createElement('p');note.className='hint';note.id='rankingLoadStatus';note.setAttribute('role','status');note.textContent='Carregando avaliações válidas…';document.querySelector('[data-podium],[data-board],[data-ge-table]').before(note);
 try{
  const result=await fetch(BRB_CONFIG.url+'/rest/v1/rpc/brb_ranking',{method:'POST',headers:{apikey:BRB_CONFIG.publishableKey,'Content-Type':'application/json'},body:'{}'});
  if(!result.ok)throw Error('ranking');
  try{const rc=await fetch(BRB_CONFIG.url+'/rest/v1/rpc/brb_review_counts',{method:'POST',headers:{apikey:BRB_CONFIG.publishableKey,'Content-Type':'application/json'},body:'{}'});if(rc.ok)reviewCounts=await rc.json();}catch{}
  const rows=await result.json();officialRows=rows.map(row=>({...row,pos:row.pos!=null?row.pos:Infinity,emAvaliacao:row.pos==null,media:row.m,style:DJS.find(d=>d[0]===row.name)?.[1]||'Eletrônica'}));
  boards.forEach(board=>board.render());renderPodium();note.textContent=rows.length?'Ranking atualizado com avaliações válidas.':'Ainda não há avaliações. Seja uma das primeiras pessoas a avaliar uma apresentação.';
 }catch{note.textContent='Não foi possível carregar o ranking agora. Tente novamente mais tarde.';}
}
refreshOfficialRanking();

/* ---------- Ver resenhas: comentários das avaliações de um DJ ---------- */
(() => {
  const esc = t => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  let box = null, back = null;
  const close = () => { box?.remove(); box = null; document.body.classList.remove("rv-lock"); back?.focus?.(); back = null; };
  const open = async (name, trigger) => {
    close(); back = trigger;
    box = document.createElement("div"); box.className = "rv-scrim"; box.innerHTML = `<div class="rv-sheet" role="dialog" aria-modal="true" aria-label="Resenhas de ${esc(name)}"><button type="button" class="rv-close mono" data-rv-close>Fechar</button><p class="mono y">Resenhas da pista</p><h2 class="display">${esc(name)}</h2><div class="rv-list" aria-live="polite"><p class="rv-empty">Carregando as resenhas…</p></div></div>`;
    document.body.appendChild(box); document.body.classList.add("rv-lock"); box.querySelector("[data-rv-close]").focus();
    const list = box.querySelector(".rv-list");
    try {
      const items = await window.BRB.reviews(name);
      list.innerHTML = items.length ? items.map(r => `<article class="rv-item"><div class="rv-top"><b>@${esc(r.nick)}</b><span class="mono">nota ${fmt1(Number(r.nota))}</span></div><p>${esc(r.text)}</p><small class="mono">${esc(r.festa || "")}</small></article>`).join("") : '<p class="rv-empty">Ainda não há resenhas escritas para este DJ. Quem avalia pode contar como foi o set.</p>';
    } catch (e) { list.innerHTML = '<p class="rv-empty">Não foi possível carregar as resenhas agora. Tente novamente em instantes.</p>'; }
  };
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-reviews]");
    if (b) { open(b.dataset.reviews, b); return; }
    if (e.target.closest("[data-rv-close]") || e.target.classList?.contains("rv-scrim")) close();
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && box) close(); });
})();

/* ---------- Festas para avaliar, montadas sozinhas a partir de BRB_EVENTS (home e /ranking) ----------
   Home: a última festa do Green Valley e do Surreal, e a da Laroc se foi nos últimos 14 dias.
   Ranking: card grande para a última festa de cada clube principal (Green Valley, Surreal, Laroc, D-EDGE, Club Vibe),
   na ordem; cards menores para as demais festas do último fim de semana. */
(() => {
  const home = document.getElementById("wkHome"), top = document.getElementById("wkTop"), box = document.getElementById("wkMore");
  if (!home && !top && !box) return;
  const PLACE = { "Greenvalley": ["Green Valley", "Camboriú/SC"], "Arena Open": ["Arena Open", "Camboriú/SC"], "Surreal Park": ["Surreal Park", "Camboriú/SC"], "Pedreira": ["Pedreira Paulo Leminski", "Curitiba/PR"], "Laroc": ["Laroc", "Valinhos/SP"], "Ame Club": ["Ame Club", "Valinhos/SP"], "Warung": ["Warung", "Itajaí/SC"], "P12": ["P12 Jurerê", "Florianópolis/SC"], "Club Vibe": ["Club Vibe", "Curitiba/PR"], "D-EDGE São Paulo": ["D-EDGE", "São Paulo/SP"], "D-EDGE Rio": ["D-EDGE Rio", "Rio de Janeiro/RJ"], "Terraza Music Park": ["Terraza Music Park", "Florianópolis/SC"], "CAOS": ["CAOS", "Campinas/SP"], "Matahari": ["Matahari", "Indaial/SC"], "Park Art": ["Park Art", "Pinhais/PR"], "Privilège Búzios": ["Privilège", "Búzios/RJ"], "El Fortin": ["El Fortin", "Porto Belo/SC"], "Parque Villa-Lobos": ["Parque Villa-Lobos", "São Paulo/SP"] };
  // clubes principais, na ordem dos cards grandes; [clube, quantos dias para trás ainda vale mostrar]
  const MAIN = [["Greenvalley", 60], ["Surreal Park", 60], ["Laroc", 14], ["D-EDGE São Paulo", 14], ["D-EDGE Rio", 14], ["Club Vibe", 14]];
  const HOME = MAIN.slice(0, 3);
  const OTHERS = ["Pedreira", "Warung", "Ame Club", "P12", "Terraza Music Park", "CAOS", "Matahari", "Park Art", "Privilège Búzios", "El Fortin"];
  const PRIO = [...MAIN.map(m => m[0]), ...OTHERS];
  const DOW = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
  const esc = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
  const iso = d => d.toISOString().slice(0, 10), at = s => new Date(s + "T12:00:00Z");
  const ago = n => { const d = at(today); d.setUTCDate(d.getUTCDate() - n); return iso(d); };
  // só festas que já terminaram (até ontem): a de hoje à noite ainda não aconteceu
  const all = (window.BRB_EVENTS || []).filter(e => e.lineup && e.lineup.length && e.date < today);
  const ord = e => (PRIO.includes(e.venue) ? PRIO.indexOf(e.venue) : 99);
  // a última festa de cada clube (se houver mais de uma no mesmo dia, a de line-up maior)
  const latest = ([venue, days]) => all.filter(e => e.venue === venue && e.date >= ago(days)).sort((a, b) => b.date.localeCompare(a.date) || b.lineup.length - a.lineup.length)[0];
  const where = e => PLACE[e.venue] || [e.venue, ""];
  const dj = n => hasPedia(n) ? `<a href="/djindex/${slug(n)}">${esc(n)}</a>` : esc(n);
  const acts = e => `<div class="wk-actions"><a class="btn btn-y" href="/ranking?festa=${esc(e.id)}#votar">Avaliar o line-up</a><a class="btn btn-silver" href="/intermediacao/${esc(e.id)}">Ver a festa</a></div>`;
  const title = n => { const m = String(n).match(/^(.+?)( · | \+ | & )(.+)$/); return m ? `${esc(m[1])}${esc(m[2])}<em>${esc(m[3])}</em>` : esc(n); };
  const fmt = d => `${d.slice(8)}/${d.slice(5, 7)}`;
  const dates = list => { const ds = [...new Set(list.map(e => e.date))].sort().map(fmt); return ds.length > 1 ? ds.slice(0, -1).join(", ") + " e " + ds[ds.length - 1] : ds[0] || ""; };
  // foto: a da festa, senão a figurinha ou a foto do DJ Index dos primeiros nomes do line-up; se nenhuma abrir, o card fica só com texto
  const photos = e => [e.photo, ...e.lineup.slice(0, 4).flatMap(n => [`/assets/album/fotos/${slug(n)}.webp`, `/assets/djs/${slug(n)}.webp`])].filter(Boolean);
  const bigCard = (e, i) => {
    const [nome, cidade] = where(e), d = at(e.date), ph = photos(e);
    const more = e.lineup.length > 8 ? `<li>e mais ${e.lineup.length - 8} atrações</li>` : "";
    return `<article class="wk-card ${i % 2 ? "wk-right" : "wk-left"}"><img class="wk-ph" src="${esc(ph[0])}" data-alt="${esc(ph.slice(1).join("|"))}" alt="${esc(e.name)}, ${esc(nome)}" loading="lazy" width="800" height="800"><div class="wk-body"><p class="mono y">${esc(nome)}${cidade ? " · " + esc(cidade) : ""}</p><p class="wk-date mono">${DOW[d.getUTCDay()]}, ${e.date.slice(8)}/${e.date.slice(5, 7)}/${e.date.slice(0, 4)}</p><h3 class="display">${title(e.name)}</h3>${e.destaque ? `<p class="wk-extra">${esc(e.destaque)}</p>` : ""}<ul class="wk-lineup">${e.lineup.slice(0, 8).map(n => `<li>${dj(n)}</li>`).join("")}${more}</ul>${acts(e)}</div></article>`;
  };
  const fill = (el, list) => {
    el.innerHTML = list.map(bigCard).join("");
    el.classList.toggle("wk-n3", list.length >= 3);
    el.querySelectorAll("img.wk-ph").forEach(img => img.addEventListener("error", () => {
      const alt = (img.dataset.alt || "").split("|").filter(Boolean);
      if (alt.length) { img.dataset.alt = alt.slice(1).join("|"); img.src = alt[0]; } else img.remove();
    }));
  };

  if (home) {
    // o último fim de semana, seja qual for o clube: festas dos últimos 7 dias (sexta a domingo primeiro), uma por clube,
    // as de line-up maior; se faltar, completa com a última festa de cada clube principal
    const fds = e => [0, 5, 6].includes(at(e.date).getUTCDay()), porClube = new Map();
    all.filter(e => e.date >= ago(7))
      .sort((a, b) => fds(b) - fds(a) || b.lineup.length - a.lineup.length || ord(a) - ord(b) || b.date.localeCompare(a.date))
      .forEach(e => { if (!porClube.has(e.venue)) porClube.set(e.venue, e); });
    let list = [...porClube.values()].slice(0, 3);
    if (list.length < 3) list = list.concat(HOME.map(latest).filter(e => e && !list.some(x => x.venue === e.venue))).slice(0, 3);
    fill(home, list);
    const p = document.getElementById("wkHomeHead"); if (p && list.length) p.textContent = "Últimas festas · " + dates(list);
  }

  if (top || box) {
    const big = MAIN.map(latest).filter(Boolean), ids = new Set(big.map(e => e.id));
    // fim de semana mais recente (sexta a domingo) com festa
    let fri = at(today); fri.setUTCDate(fri.getUTCDate() - ((fri.getUTCDay() + 2) % 7));
    let wk = [];
    for (let k = 0; k < 10 && !wk.length; k++) {
      const a = iso(fri), z = new Date(fri); z.setUTCDate(z.getUTCDate() + 2);
      wk = all.filter(e => e.date >= a && e.date <= iso(z));
      fri.setUTCDate(fri.getUTCDate() - 7);
    }
    const rest = wk.filter(e => !ids.has(e.id)).sort((a, b) => ord(a) - ord(b) || a.date.localeCompare(b.date));
    if (top) fill(top, big);
    const head = document.getElementById("wkHead");
    if (head && big.length) head.querySelector("p").textContent = "Em destaque · últimas festas dos clubes principais";
    if (box) {
      box.innerHTML = rest.map(e => {
        const [nome, cidade] = where(e), d = at(e.date);
        return `<article class="wk-mini"><div class="wk-mini-top"><span class="wk-badge mono">${DOW[d.getUTCDay()]}, ${fmt(e.date)}</span><p class="mono y">${esc(nome)}${cidade ? " · " + esc(cidade) : ""}</p></div><h3 class="display">${esc(e.name)}</h3><ul class="wk-mini-lineup">${e.lineup.map(n => `<li>${dj(n)}</li>`).join("")}</ul>${acts(e)}</article>`;
      }).join("");
      const h = document.getElementById("festas");
      if (h) { h.hidden = !rest.length; const p = h.querySelector("p"); if (p && wk.length) p.textContent = "Mais festas do fim de semana · " + dates(wk); }
    }
  }
})();

/* BB Network: vídeos do fundo do topo em rodízio; quem prefere menos movimento não recebe vídeo. */
(() => {
  const box = document.querySelector('.bbn-hero-bg'); if (!box) return;
  const vs = [...box.querySelectorAll('video')]; if (!vs.length) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { vs.forEach(v => { v.removeAttribute('autoplay'); v.pause(); }); return; }
  const secs = +box.dataset.secs || 5;
  const load = v => { if (v && !v.getAttribute('src') && v.dataset.src) { v.src = v.dataset.src; v.preload = 'auto'; } };
  const show = n => {
    vs.forEach((v, k) => { const on = k === n; v.classList.toggle('on', on); if (on) { load(v); v.currentTime = 0; v.play().catch(() => {}); } else setTimeout(() => { if (!v.classList.contains('on')) v.pause(); }, 1300); });
    load(vs[(n + 1) % vs.length]);
    if (vs.length > 1) setTimeout(() => show((n + 1) % vs.length), secs * 1000);
  };
  show(0);
})();
if (matchMedia('(prefers-reduced-motion: reduce)').matches) document.querySelectorAll('.bbn-t video').forEach(v => { v.removeAttribute('autoplay'); v.pause(); });

/* ---------- fundos de fotos da home: troca em fade ---------- */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll(".hb-bg").forEach((box, n) => {
    const k = [...box.children]; if (k.length < 2) return; let i = 0;
    setTimeout(() => setInterval(() => { if (document.hidden) return; k[i].classList.remove("on"); i = (i + 1) % k.length; k[i].classList.add("on"); }, +box.dataset.fade || 7000), n * 2200);
  });
})();

/* ---------- fundo do BB Network na home: várias fotos trocando em fade ---------- */
(() => {
  document.querySelectorAll(".club-scenes").forEach(box => {
    const imgs = [...box.querySelectorAll("img")]; if (!imgs.length) return;
    const section = box.closest(".club-teaser"); let i = 0, loaded = false;
    imgs[0].classList.add("on");
    const load = () => { if (loaded) return; loaded = true; imgs.forEach(im => { if (im.dataset.src) im.src = im.dataset.src; }); };
    if ("IntersectionObserver" in window) new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { load(); o.disconnect(); } }, { rootMargin: "400px" }).observe(box); else load();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || imgs.length < 2) return;
    setInterval(() => { if (document.hidden || (section && section.classList.contains("paused"))) return; imgs[i].classList.remove("on"); i = (i + 1) % imgs.length; imgs[i].classList.add("on"); }, 6000);
  });
})();

/* ---------- Entender o MMR: pop-up didático da metodologia ---------- */
(() => {
  const TIERS = { A: { p: 100, c: 8.5, n: "Elite", clubs: "Green Valley, Laroc, Pedreira Paulo Leminski, Parque Villa-Lobos e Arena Open" }, B: { p: 80, c: 8, n: "Premium", clubs: "Surreal Park, D-EDGE São Paulo, Warung, Ame Club e P12 Jurerê" }, C: { p: 55, c: 7.5, n: "Alta relevância", clubs: "Club Vibe, Park Art Superclub e D-EDGE Rio" }, D: { p: 35, c: 7, n: "Relevância regional", clubs: "Terraza Music Park, CAOS, Matahari e Privilège Búzios" }, E: { p: 20, c: 6.5, n: "Demais clubes", clubs: "Todos os clubes que não estão nas categorias acima" } };
  const DIV = [["Bronze", "0 a 399"], ["Prata", "400 a 599"], ["Ouro", "600 a 799"], ["Diamante", "800 a 999"], ["Master", "1.000 a 1.199"], ["Lendário", "1.200 ou mais"]];
  const conf = n => Math.min(1, (n / (n + 30)) * (Math.log1p(n) / Math.log1p(1000)) * 1.03);
  const delta = (mmr, tier, media, n) => { const t = TIERS[tier], d = Math.max(-1, Math.min(1, (media - t.c) / (10 - t.c))), k = d > 0 ? Math.min(1, 500 / Math.max(500, mmr)) : 1; return d === 0 ? 0 : Math.sign(d) * Math.min(t.p, Math.max(1, Math.floor(Math.abs(t.p * d * conf(n) * k) + 0.5))); };
  const pct = v => v < 0.01 ? "menos de 1%" : Math.round(v * 100) + "%", n1 = v => String(v).replace(".", ","), sg = v => v > 0 ? "+" + v : v < 0 ? "−" + Math.abs(v) : "0";
  let box = null, back = null;
  function html() {
    const ex = [["A", 100, 10], ["A", 100, 9], ["A", 100, 8], ["B", 100, 7], ["E", 100, 9], ["A", 1000, 10]];
    return `<div class="mm-sheet" role="dialog" aria-modal="true" aria-labelledby="mmT">
      <button type="button" class="mm-x" data-mm-close aria-label="Fechar">×</button>
      <p class="mono y">Metodologia de pontuação</p><h2 class="display" id="mmT">Entenda o <em>MMR</em></h2>
      <p class="mm-lead">O <b>MMR</b> é o placar do DJ, como num ranking de jogo competitivo. Todo DJ começa com <b>500 pontos</b> e <b>ganha ou perde pontos a cada apresentação</b>, conforme o que a pista achou. <b>A posição no ranking é definida pelo MMR.</b> A <b>Nota</b> ao lado é só a média das notas.</p>
      <h3>O que muda os pontos de um DJ</h3>
      <div class="mm-cards">
        <div><b>1. A média das notas</b><p>Cada clube tem uma <b>nota de corte</b>. Acima dela o DJ ganha pontos, igual a ela não muda nada, abaixo ela tira pontos. Quanto mais longe do corte, maior o efeito.</p></div>
        <div><b>2. O clube</b><p>O clube define a <b>nota de corte</b> e o <b>máximo de pontos</b> que uma apresentação pode dar ou tirar. Clube mais importante exige mais e vale mais.</p></div>
        <div><b>3. Quantas pessoas votaram</b><p>Mais votantes deixam o resultado mais confiável, e por isso <b>mexem mais nos pontos</b>, para ganhar e para perder. Com 1.000 votantes a confiança é total.</p></div>
      </div>
      <h3>Os clubes e as categorias</h3>
      <div class="mm-scroll"><table class="mm-t"><thead><tr><th>Categoria</th><th>Clubes</th><th>Máximo de pontos</th><th>Nota de corte</th></tr></thead><tbody>${Object.entries(TIERS).map(([k, t]) => `<tr><td><b class="mm-lv">${k}</b></td><td>${t.clubs}</td><td>±${t.p}</td><td>${n1(t.c.toFixed(1))}</td></tr>`).join("")}</tbody></table></div>
      <h3>Quantas pessoas votaram (a confiança)</h3>
      <div class="mm-scroll"><table class="mm-t"><thead><tr><th>Votantes na apresentação</th><th>Confiança</th><th>Quanto do máximo é possível</th></tr></thead><tbody>${[1, 5, 20, 100, 500, 1000].map(n => `<tr><td>${n.toLocaleString("pt-BR")}${n === 1000 ? " ou mais" : ""}</td><td><b>${pct(conf(n))}</b></td><td>até ${pct(conf(n))} do máximo do clube</td></tr>`).join("")}</tbody></table></div>
      <p class="mm-note">A confiança vale para os dois lados: média ruim com muita gente tira muitos pontos, e média ótima com muita gente dá muitos. Muita gente votando nunca transforma uma média abaixo do corte em ganho. Mesmo com um único votante o DJ já ganha ou perde pelo menos 1 ponto.</p>
      <h3>Quanto mais alto, mais difícil subir</h3>
      <div class="mm-scroll"><table class="mm-t"><thead><tr><th>MMR do DJ</th><th>Ganhos contam</th></tr></thead><tbody>${[[500, 1], [600, 600 ? 500 / 600 : 1], [800, 500 / 800], [1000, 0.5], [1500, 500 / 1500]].map(([m, k]) => `<tr><td>${m.toLocaleString("pt-BR")}${m === 500 ? " ou menos" : ""}</td><td><b>${pct(k)}</b></td></tr>`).join("")}</tbody></table></div>
      <p class="mm-note">Só os ganhos diminuem. As perdas contam sempre por inteiro. Assim ninguém chega ao topo só acumulando apresentações.</p>
      <h3>Como a conta é feita</h3>
      <ol class="mm-steps"><li>A <b>média</b> dos quatro critérios (som, harmonia, vibe e sofisticação) é comparada com a nota de corte do clube. O resultado vai de −100% (média muito abaixo) até +100% (nota 10).</li><li>Esse resultado é multiplicado pelo <b>máximo de pontos do clube</b>, pela <b>confiança</b> (quantos votaram) e, se for ganho, pelo fator da <b>progressão</b>.</li><li>O valor é arredondado e somado ou subtraído do MMR. Acima do corte rende pelo menos 1 ponto, abaixo tira pelo menos 1, e o MMR nunca fica negativo.</li></ol>
      <h3>Exemplos (DJ começando com 500)</h3>
      <ul class="mm-ex">${ex.map(([t, n, m]) => { const d = delta(500, t, m, n); return `<li><span>${n.toLocaleString("pt-BR")} votantes deram média <b>${n1(m.toFixed(1))}</b> em clube da categoria ${t}</span><b class="${d > 0 ? "up" : d < 0 ? "dn" : ""}">${sg(d)} pontos</b></li>`; }).join("")}</ul>
      <h3>Divisões</h3>
      <div class="mm-scroll"><table class="mm-t"><thead><tr><th>Divisão</th><th>MMR</th></tr></thead><tbody>${DIV.map(([d, r]) => `<tr><td><b>${d}</b></td><td>${r}</td></tr>`).join("")}</tbody></table></div>
      <h3>Perguntas rápidas</h3>
      <details><summary>Quando os pontos entram?</summary><p>Na hora. Cada avaliação já mexe no MMR do DJ, mesmo que só uma pessoa tenha votado. Não há prazo: dá para avaliar qualquer apresentação, de qualquer DJ, não importa há quanto tempo ela aconteceu.</p></details>
      <details><summary>Dá para perder pontos?</summary><p>Sim. Média abaixo da nota de corte do clube tira pontos, e quanto mais gente votar, maior o impacto.</p></details>
      <details><summary>Quem pode avaliar?</summary><p>Contas com e-mail confirmado, avaliando DJs em festas cadastradas que já aconteceram, sem prazo. Cada pessoa avalia cada apresentação uma vez, e reavaliar vale a avaliação mais recente. <a href="/regulamento#formula">Veja o regulamento completo.</a></p></details>
      <button type="button" class="btn btn-y mm-ok" data-mm-close>Entendi</button>
    </div>`;
  }
  const close = () => { if (!box) return; box.remove(); box = null; document.body.classList.remove("mm-lock"); back?.focus?.(); back = null; };
  const open = trigger => { close(); back = trigger; box = document.createElement("div"); box.className = "mm-scrim"; box.innerHTML = html(); document.body.appendChild(box); document.body.classList.add("mm-lock"); box.querySelector(".mm-x").focus(); };
  document.addEventListener("click", e => { const b = e.target.closest("[data-mmr-info]"); if (b) { open(b); return; } if (box && (e.target.closest("[data-mm-close]") || e.target.classList?.contains("mm-scrim"))) close(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && box) close(); });
})();

/* Preview da camiseta: abre mostrando a frente, vira sozinha para as costas
   e, quando há quadros de giro prontos, oferece a visualização em 3D. */
(() => {
  const dialog = document.querySelector('.bayle-preview');
  if (!dialog) return;
  const stage = dialog.querySelector('.bayle-preview-stage');
  const image = dialog.querySelector('.bayle-preview-img');
  const tabs = [...dialog.querySelectorAll('[data-bayle-view]')];
  const colorsPanel = dialog.querySelector('[data-bayle-colors-panel]');
  const colors = [...dialog.querySelectorAll('[data-bayle-color]')];
  const frontTab = tabs.find(button => button.dataset.bayleView === 'frente');
  let color = 'preto';
  const tab3d = dialog.querySelector('.bayle-tab-3d');
  const panel3d = dialog.querySelector('.bayle-3d');
  const canvas = dialog.querySelector('.bayle-3d-canvas');
  const ctx = canvas.getContext('2d');
  const hint3d = dialog.querySelector('.bayle-3d-hint');
  const loading3d = dialog.querySelector('.bayle-3d-loading');
  let id = '', title = '', flipTimer;
  const showPhoto = view => {
    clearTimeout(flipTimer);
    threeD.stop();
    panel3d.hidden = true; stage.classList.remove('is-3d'); image.hidden = false;
    const corrected = ["11-thay5","12-thay8","14-thay3","15-thay6","16-thay9","17-thay1","18-thay2"]; const suffix = color === 'preto' ? (corrected.includes(id) ? '-alpha-v2' : '') : '-' + color;
    const next = '/assets/shop/bayle/' + id + suffix + '-' + view + '.webp' + (view === 'costas' && ['03-vintage-culture','08-grafite','09-nem-bateu'].includes(id) ? '?v=mockups-v2' : '');
    tabs.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.bayleView === view)));
    if (image.src.endsWith(next)) return;
    image.alt = title + ': ' + (view === 'frente' ? 'vista de frente com o papagaio no peito' : 'vista de costas com a estampa');
    image.src = next;
  };
  const threeD = (() => {
    let frames = [], total = 0, pathTpl = '', ready = false, loadedCount = 0;
    let pos = 0, shown = -1, dragging = false, startX = 0, startPos = 0, anim = 0;
    const draw = () => {
      const i = Math.round(Math.max(0, Math.min(total - 1, pos)));
      if (i !== shown && frames[i] && frames[i].complete) { ctx.drawImage(frames[i], 0, 0, canvas.width, canvas.height); shown = i; }
    };
    const load = (framesCount, pathTemplate) => {
      total = framesCount; pathTpl = pathTemplate; frames = new Array(total); ready = false; loadedCount = 0; pos = 0; shown = -1;
      loading3d.hidden = false; loading3d.textContent = 'Carregando 0/' + total;
      hint3d.classList.remove('off');
      for (let i = 0; i < total; i++) {
        const im = new Image(); im.decoding = 'async';
        im.onload = () => {
          loadedCount++; loading3d.textContent = 'Carregando ' + loadedCount + '/' + total;
          if (i === 0) draw();
          if (loadedCount === total) { loading3d.hidden = true; ready = true; draw(); }
        };
        im.src = pathTpl.replace('{n}', String(i + 1).padStart(2, '0'));
        frames[i] = im;
      }
    };
    const onDown = event => {
      dragging = true; stage.classList.add('is-turning'); startX = event.clientX; startPos = pos;
      canvas.setPointerCapture(event.pointerId);
      hint3d.classList.add('off');
    };
    const onMove = event => {
      if (!dragging || !ready) return;
      const perPx = (total - 1) / (canvas.clientWidth * 0.9);
      pos = Math.max(0, Math.min(total - 1, startPos + (startX - event.clientX) * perPx));
      draw();
    };
    const onUp = () => { dragging = false; stage.classList.remove('is-turning'); };
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    return { load, stop: () => cancelAnimationFrame(anim) };
  })();
  const showThreeD = () => {
    clearTimeout(flipTimer);
    clearTimeout(autoFlipTimer);
    tabs.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.bayleView === '3d')));
    image.hidden = true; panel3d.hidden = false; stage.classList.add('is-3d');
    const frames = Number(stage.dataset.frames || 0), pathTpl = stage.dataset.path || '';
    if (frames && pathTpl) threeD.load(frames, pathTpl);
  };
  const open = button => {
    if (dialog.open) return;
    id = button.dataset.baylePreview; title = button.dataset.bayleTitle;
    dialog.querySelector('h2').textContent = title;
    stage.dataset.frames = button.dataset.bayleGiroFrames || '';
    stage.dataset.path = button.dataset.bayleGiroPath || '';
    tab3d.hidden = !(stage.dataset.frames && stage.dataset.path);
    color = 'preto';
    frontTab.hidden = false;
    if (colorsPanel) colorsPanel.hidden = !button.hasAttribute('data-bayle-colors');
    colors.forEach(item => item.setAttribute('aria-pressed', String(item.dataset.bayleColor === color)));
    showPhoto('frente');
    dialog.showModal();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      flipTimer = setTimeout(() => { if (dialog.open) showPhoto('costas'); }, 1300);
    }
  };
  colors.forEach(button => button.addEventListener('click', () => {
    color = button.dataset.bayleColor;
    frontTab.hidden = color !== 'preto';
    colors.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    showPhoto('costas');
  }));
  const close = () => dialog.close();
  dialog.addEventListener('close', () => { clearTimeout(flipTimer); threeD.stop(); });
  document.querySelectorAll('[data-bayle-preview]').forEach(button => button.addEventListener('click', () => open(button)));
  tabs.forEach(button => button.addEventListener('click', () => {
    const view = button.dataset.bayleView;
    if (view === '3d') showThreeD(); else showPhoto(view);
  }));
  dialog.querySelector('.bayle-preview-close').addEventListener('click', close);
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  dialog.addEventListener('click', event => { if (event.target === dialog) { const r=dialog.getBoundingClientRect(); if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom) close(); } });
})();

(() => {
  const dialog = document.querySelector('.feminina-preview');
  if (!dialog) return;
  document.querySelectorAll('[data-feminina-image]').forEach(button => {
    button.addEventListener('click', () => {
      dialog.querySelector('h2').textContent = button.dataset.femininaTitle;
      const image = dialog.querySelector('img');
      image.src = button.dataset.femininaImage;
      image.alt = 'Estampa ' + button.dataset.femininaTitle + ' nas costas da camiseta feminina';
      dialog.showModal();
    });
  });
  dialog.querySelector('.feminina-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
})();

/* Variação de cor dos croppeds femininos. */
(() => {
  document.querySelectorAll('[data-cropped]').forEach(card => {
    card.querySelector('select').addEventListener('change', event => {
      const src = '/assets/shop/cropped/' + card.dataset.cropped + '-' + event.target.value + (card.dataset.cropped === 'girls-just-wanna-have-techno' ? '-v2' : '') + '.webp';
      const image = card.querySelector('img');
      image.src = src;
      image.alt = card.querySelector('h3').textContent + ' · ' + event.target.selectedOptions[0].textContent + ' · costas';
      card.querySelector('[data-feminina-image]').dataset.femininaImage = src;
    });
  });
})();
