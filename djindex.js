/* DJ Index: botão Avaliar DJ (pop-up com as festas do DJ) e a seção Opinião da pista (resenhas de quem avaliou). */
(() => {
  const esc = t => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const slug = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const DOW = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
  const fmt1 = n => (Math.round(n * 10) / 10).toFixed(1).replace(".", ",");

  // festas em que o DJ está no line-up, da mais recente para a mais antiga
  const partiesOf = name => {
    const k = slug(name);
    return (window.BRB_EVENTS || []).filter(e => Array.isArray(e.lineup) && e.lineup.some(n => slug(n) === k))
      .map(e => ({ e, dj: e.lineup.find(n => slug(n) === k) })).sort((a, b) => b.e.date.localeCompare(a.e.date));
  };

  let box = null, back = null;
  const close = () => { box?.remove(); box = null; document.body.classList.remove("rv-lock"); back?.focus?.(); back = null; };
  const openAvaliar = (name, trigger) => {
    close(); back = trigger;
    const list = partiesOf(name);
    const item = ({ e, dj }) => {
      const d = new Date(e.date + "T12:00:00"), when = `${DOW[d.getDay()]}, ${e.date.slice(8)}/${e.date.slice(5, 7)}/${e.date.slice(0, 4)}`;
      const inner = `<span class="av-when mono">${when}</span><b class="av-name">${esc(e.name)}</b><span class="av-venue">${esc(e.venue)}</span>`;
      if (e.date > today) return `<div class="av-item is-off">${inner}<span class="av-go mono">Disponível depois da festa</span></div>`;
      return `<a class="av-item" href="/ranking?festa=${encodeURIComponent(e.id)}&dj=${encodeURIComponent(dj)}#votar">${inner}<span class="av-go mono">Avaliar nesta festa →</span></a>`;
    };
    box = document.createElement("div"); box.className = "rv-scrim";
    box.innerHTML = `<div class="rv-sheet" role="dialog" aria-modal="true" aria-label="Avaliar ${esc(name)}"><button type="button" class="rv-close mono" data-av-close>Fechar</button><p class="mono y">Avaliar DJ</p><h2 class="display">${esc(name)}</h2>`
      + (list.length
        ? `<p class="av-lead">Em qual festa você viu ${esc(name)} tocar? Escolha uma para dar as notas e escrever sua resenha.</p><div class="av-list">${list.map(item).join("")}</div>`
        : `<p class="rv-empty">Ainda não há festa cadastrada com ${esc(name)} no line-up. Assim que aparecer uma, você poderá avaliar por aqui.</p><p class="av-lead"><a class="link-arrow mono" href="/ranking#votar">Ver todas as festas →</a></p>`)
      + `<div class="av-op" data-av-op="${esc(name)}"><h3 class="av-sub display">Tem opinião? Lança pro nosso network!</h3><p class="av-lead">Viu em festa, ouviu em set ou só conhece de fama: fala pra nós o que você pensa!</p><div data-av-op-body><p class="av-lead">Carregando…</p></div></div>`
      + `</div>`;
    document.body.appendChild(box); document.body.classList.add("rv-lock"); box.querySelector("[data-av-close]").focus();
    loadOpinionBox(name);
  };

  const loadOpinionBox = async name => {
    const body = box?.querySelector("[data-av-op-body]"); if (!body) return;
    try {
      const { data } = await window.BRB.auth.getSession();
      if (!data?.session) { body.innerHTML = `<a class="btn btn-k" href="/conta?next=${encodeURIComponent(location.pathname)}">Entrar para opinar</a>`; return; }
      const mine = await window.BRB.opinion("mine", { dj: name });
      body.innerHTML = `<form class="av-op-form" data-av-op-form><label class="sr-only" for="avOpText">Sua opinião sobre ${esc(name)}</label><textarea id="avOpText" rows="4" maxlength="500" placeholder="O que você acha de ${esc(name)}?" required>${esc(mine?.text || "")}</textarea><p class="av-op-msg mono" role="status" data-av-op-msg>${mine?.text ? "Você já opinou: salvar de novo atualiza sua opinião." : "Até 500 caracteres. Uma opinião por DJ."}</p><div class="av-op-actions"><button type="submit" class="btn btn-k">${mine?.text ? "Atualizar opinião" : "Publicar opinião"}</button>${mine?.text ? `<button type="button" class="pista-link" data-av-op-del>Apagar minha opinião</button>` : ""}</div></form>`;
    } catch (err) { body.innerHTML = `<p class="rv-empty">${esc(err.message || "Não foi possível carregar agora.")}</p>`; }
  };
  const saveOpinion = async (form, remove) => {
    const name = box?.querySelector("[data-av-op]")?.dataset.avOp, msg = form.querySelector("[data-av-op-msg]"), btn = form.querySelector("button[type=submit]");
    btn.disabled = true; msg.textContent = "Salvando…";
    try {
      await window.BRB.opinion(remove ? "remove" : "save", { dj: name, text: form.querySelector("textarea").value });
      await loadOpinionBox(name); const m = box?.querySelector("[data-av-op-msg]"); if (m) m.textContent = remove ? "Opinião apagada." : "Opinião publicada no mural da pista.";
      loadReviews();
    } catch (err) { msg.textContent = err.message || "Não foi possível salvar."; btn.disabled = false; }
  };
  document.addEventListener("submit", e => { const f = e.target.closest("[data-av-op-form]"); if (f) { e.preventDefault(); saveOpinion(f, false); } });

  document.addEventListener("click", e => {
    const del = e.target.closest("[data-av-op-del]"); if (del) { saveOpinion(del.closest("form"), true); return; }
    const b = e.target.closest("[data-avaliar]");
    if (b) { openAvaliar(b.dataset.avaliar, b); return; }
    if (e.target.closest("[data-av-close]") || e.target.classList?.contains("rv-scrim")) close();
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && box) close(); });

  // Opinião da pista: resenhas escritas por quem avaliou o DJ numa festa
  const holder = document.querySelector("[data-dj-reviews]");
  let loadReviews = () => {};
  if (holder) {
    const name = holder.dataset.djReviews;
    const empty = `<p>Ainda não há resenhas de ${esc(name)}. Viu o DJ tocar? <button type="button" class="pista-link" data-avaliar="${esc(name)}">Avalie e conte como foi</button>.</p>`;
    loadReviews = async () => {
      try {
        if (!window.BRB?.reviews) throw new Error("sem backend");
        const items = await window.BRB.reviews(name);
        holder.innerHTML = items.length
          ? `<p class="pista-count mono">${items.length} resenha${items.length > 1 ? "s" : ""} da pista</p>` + items.map(r => `<article class="pista-item"><div class="pista-top"><b>@${esc(r.nick)}</b><span class="mono">${r.nota == null ? "opinião solta" : "nota " + fmt1(Number(r.nota))}</span></div><p>${esc(r.text)}</p>${r.festa ? `<small class="mono">${esc(r.festa)}</small>` : ""}</article>`).join("")
          : empty;
      } catch {
        holder.innerHTML = `<p>Não foi possível carregar a opinião da pista agora. Tente de novo em instantes.</p>`;
      }
    };
    loadReviews();
  }
})();

/* DJ Index: MMR do DJ (posição, divisão, última variação e histórico), lido do ranking oficial. Só aparece para quem já tem avaliação. */
(() => {
  const art = document.querySelector("article[data-dj]"), cfg = typeof BRB_CONFIG !== "undefined" ? BRB_CONFIG : null;
  if (!art || !cfg) return;
  const name = art.querySelector(".wiki-box-name")?.textContent?.trim();
  if (!name) return;
  const esc = t => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const n1 = v => Number(v).toFixed(1).replace(".", ","), n2 = v => Number(v).toFixed(2).replace(".", ","), sg = v => v > 0 ? "+" + v : v < 0 ? "−" + Math.abs(v) : "0";
  const ST = { oficial: "Oficial", provisorio: "Avaliação provisória", aberta: "Votação aberta" };
  fetch(cfg.url + "/rest/v1/rpc/brb_dj_mmr", { method: "POST", headers: { apikey: cfg.publishableKey, "Content-Type": "application/json" }, body: JSON.stringify({ p_dj: name }) })
    .then(r => r.ok ? r.json() : Promise.reject()).then(({ ranking: r, historico: h }) => {
      if (!r) return;
      const d = new Date().toISOString().slice(0, 10), fd = s => s.slice(8) + "/" + s.slice(5, 7) + "/" + s.slice(0, 4);
      const rows = h.map(x => `<tr><td>${fd(x.data)}</td><td>${esc(x.clube)} <small>(${x.tier})</small></td><td>${x.votantes}</td><td>${n2(x.media)}</td><td class="${x.status === "oficial" ? (x.variacao > 0 ? "up" : x.variacao < 0 ? "dn" : "") : ""}">${x.status === "oficial" ? sg(x.variacao) : "—"}</td><td>${x.mmr_depois}</td><td>${ST[x.status] || x.status}</td></tr>`).join("");
      const sec = document.createElement("section"); sec.className = "mmr-prof"; sec.setAttribute("aria-labelledby", "h-mmr");
      sec.innerHTML = `<h2 id="h-mmr">MMR no ranking</h2><div class="mmr-top"><span class="mmr-big">${Math.round(r.mmr).toLocaleString("pt-BR")}</span><span class="mmr-chip mono">${esc(r.divisao)}</span><span>${r.pos}º no ranking geral${r.provisorio ? " · provisório" : ""}</span>${r.ultima != null ? `<span>Última apresentação: <b>${sg(r.ultima)}</b></span>` : ""}</div>`
        + `<div class="mmr-grid"><div>Apresentações oficiais<b>${r.sets}</b></div><div>Apresentações avaliadas<b>${r.festas}</b></div><div>Votos válidos<b>${r.votos}</b></div><div>Média geral<b>${n2(r.m)}</b></div><div>Som<b>${n1(r.som)}</b></div><div>Harmonia<b>${n1(r.harmonia)}</b></div><div>Vibe<b>${n1(r.energia)}</b></div><div>Sofisticação<b>${n1(r.sofisticacao)}</b></div></div>`
        + (rows ? `<div class="mmr-scroll"><table class="mmr-hist"><thead><tr><th>Data</th><th>Clube</th><th>Votantes</th><th>Média</th><th>Variação</th><th>MMR depois</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table></div>` : "")
        + `<p class="mono"><button type="button" class="pista-link" data-mmr-info>Entender a metodologia do MMR</button></p>`;
      (art.querySelector(".dj-play") || art.querySelector(".lead") || art.querySelector("h1")).insertAdjacentElement("afterend", sec);
    }).catch(() => {});
})();

/* DJ Index: Dá o play. O player oficial do artista (Spotify, SoundCloud ou Deezer) só é carregado quando a pessoa toca no botão,
   e a música de fundo do site é desligada para não tocar por cima. */
(() => {
  const box = document.querySelector(".dj-play[data-play-id]");
  if (!box) return;
  const kind = box.dataset.playKind, id = box.dataset.playId, btn = box.querySelector("[data-play-open]"), frame = box.querySelector(".dj-play-frame");
  const name = document.querySelector("#t-dj")?.textContent?.trim() || "artista";
  const SRC = {
    spotify: () => ["https://open.spotify.com/embed/artist/" + encodeURIComponent(id) + "?utm_source=generator&theme=0", 352],
    soundcloud: () => ["https://w.soundcloud.com/player/?url=" + encodeURIComponent("https://soundcloud.com/" + id) + "&color=%2300c853&auto_play=true&hide_related=true&show_comments=false&show_reposts=false&show_teaser=false&visual=false", 320],
    deezer: () => ["https://widget.deezer.com/widget/dark/artist/" + encodeURIComponent(id) + "/top_tracks?autoplay=true", 320],
  };
  if (!SRC[kind] || !/^[\w-]+$/.test(id)) { box.hidden = true; return; }
  const open = () => {
    const snd = document.getElementById("site-snd");
    if (snd?.getAttribute("aria-pressed") === "true") snd.click();
    const [src, h] = SRC[kind]();
    const f = document.createElement("iframe");
    f.src = src; f.title = "Player de " + name; f.loading = "eager"; f.height = h;
    f.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
    frame.replaceChildren(f); frame.hidden = false;
    box.classList.add("on"); btn.setAttribute("aria-expanded", "true"); btn.textContent = "Fechar o player";
  };
  const close = () => { frame.replaceChildren(); frame.hidden = true; box.classList.remove("on"); btn.setAttribute("aria-expanded", "false"); btn.textContent = "Tocar agora"; };
  btn.addEventListener("click", () => btn.getAttribute("aria-expanded") === "true" ? close() : open());
})();

/* DJ Index: Quem estava lá. Fotos da pista que a galera postou ao avaliar (brb_party_photos), agrupadas pelas festas em que o DJ tocou.
   Só aparece para DJ com festa passada na agenda, e só busca as fotos quando a seção chega perto da tela. */
(() => {
  const sec = document.querySelector("[data-dj-la]"), cfg = typeof BRB_CONFIG !== "undefined" ? BRB_CONFIG : null;
  if (!sec || !cfg) return;
  const name = sec.dataset.djLa, list = sec.querySelector(".la-list");
  const esc = t => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const slug = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const alias = window.BRB_DJALIAS || {}, key = slug(name), is = n => { const s = slug(n); return s === key || alias[s] === key; };
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
  const festas = (window.BRB_EVENTS || []).filter(e => e.date <= today && Array.isArray(e.lineup) && e.lineup.some(is)).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10);
  if (!festas.length) return;
  sec.hidden = false;
  const fd = s => s.slice(8) + "/" + s.slice(5, 7) + "/" + s.slice(0, 4);
  const cta = t => `<button type="button" class="btn btn-k" data-avaliar="${esc(name)}">${t}</button>`;
  const empty = () => { list.innerHTML = `<p>Ainda não tem foto de quem viu ${esc(name)} tocar. Você estava lá? Avalia o set e posta a sua. Vale 5 giros no álbum.</p>${cta("Avaliar e postar foto")}`; };
  const rpc = id => fetch(cfg.url + "/rest/v1/rpc/brb_party_photos", { method: "POST", headers: { apikey: cfg.publishableKey, "Content-Type": "application/json" }, body: JSON.stringify({ party_id: id }) })
    .then(r => r.ok ? r.json() : []).catch(() => []);
  let all = [];
  const zoom = i => {
    let dlg = document.getElementById("fsFotoDlg");
    if (!dlg) {
      dlg = document.createElement("dialog"); dlg.id = "fsFotoDlg"; dlg.className = "fs-foto-dlg";
      dlg.innerHTML = '<button type="button" class="fs-foto-x" aria-label="Fechar">×</button><img alt=""><p class="mono"></p>';
      dlg.addEventListener("click", e => { if (e.target === dlg || e.target.closest(".fs-foto-x")) dlg.close(); });
      document.body.append(dlg);
    }
    const f = all[i]; if (!f) return;
    dlg.querySelector("img").src = f.img; dlg.querySelector("img").alt = "Foto da pista em " + f.festa;
    dlg.querySelector("p").textContent = (f.nick ? "@" + f.nick : "Anônimo") + " · " + f.festa + (f.texto ? " · " + f.texto : "");
    dlg.showModal();
  };
  list.addEventListener("click", e => { const b = e.target.closest("[data-la-foto]"); if (b) zoom(+b.dataset.laFoto); });
  const load = async () => {
    list.innerHTML = "<p>Buscando as fotos da pista…</p>";
    const res = await Promise.all(festas.map(e => rpc(e.id)));
    all = [];
    const groups = festas.map((e, i) => ({ e, fotos: (Array.isArray(res[i]) ? res[i] : []).filter(f => f && typeof f.img === "string" && /^(https:\/\/|\/|data:image\/)/.test(f.img)).slice(0, 12) })).filter(g => g.fotos.length);
    if (!groups.length) return empty();
    const total = groups.reduce((a, g) => a + g.fotos.length, 0);
    list.innerHTML = `<p class="la-count mono">${total} foto${total > 1 ? "s" : ""} de quem estava na pista</p>` + groups.map(g => {
      const festa = g.e.name + " · " + g.e.venue;
      return `<article class="la-festa"><header><a href="/intermediacao/${encodeURIComponent(g.e.id)}"><b>${esc(g.e.name)}</b></a><span class="mono">${esc(g.e.venue)} · ${fd(g.e.date)}</span></header>
        <ul class="la-fotos">${g.fotos.map(f => { const i = all.push({ ...f, festa }) - 1, who = f.nick ? "@" + esc(f.nick) : "Anônimo";
          return `<li><button type="button" class="la-foto" data-la-foto="${i}" aria-label="Ampliar a foto de ${who} em ${esc(festa)}"><img src="${esc(f.img)}" alt="Foto da pista em ${esc(festa)}, postada por ${who}" loading="lazy" decoding="async"></button><span class="mono">${who}</span></li>`; }).join("")}</ul></article>`;
    }).join("") + `<p class="la-more">Estava lá também? ${cta("Avaliar e postar foto")}</p>`;
  };
  if (!("IntersectionObserver" in window)) return void load();
  const io = new IntersectionObserver(en => { if (en.some(x => x.isIntersecting)) { io.disconnect(); load(); } }, { rootMargin: "600px 0px" });
  io.observe(sec);
})();
