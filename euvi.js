/* Card "Eu vi": depois de avaliar um DJ, a pessoa ganha uma imagem 9:16 (1080 x 1920) com a foto do DJ,
   a festa e a nota que deu, pronta para o story. Tudo é desenhado no navegador (canvas); nada é enviado ao servidor.
   Uso: BRBEuVi.open({ dj, festa, clube, data, notas: { som, harmonia, energia, sofisticacao } }, botaoQueAbriu)
   O texto importante fica entre 250 e 1670 px de altura, fora das barras do Instagram. */
(() => {
  const W = 1080, H = 1920, M = 70;
  const K0 = "#0A0B0A", Y = "#FFD400", NEON = "#0BFB12", G = "#009C3B", B = "#002776";
  const CRIT = [["som", "Som"], ["harmonia", "Harmonia"], ["energia", "Vibe"], ["sofisticacao", "Sofist."]];
  const slug = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const n1 = v => (Math.round(v * 10) / 10).toFixed(1).replace(".", ",");
  const SYNE = "'Syne','Syne Fallback',sans-serif", MONO = "'JetBrains Mono','JetBrains Mono Fallback',monospace", SERIF = "'Cormorant Garamond',Georgia,serif";

  const img = src => new Promise(res => { const i = new Image(); i.decoding = "async"; i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  let fotos = null;
  const fotoDe = async dj => {
    try { fotos ||= await fetch("/dj-fotos.json").then(r => r.ok ? r.json() : {}); } catch { fotos = {}; }
    const p = fotos[slug(dj)];
    return p ? img("/" + p) : null;
  };

  // letras com espaçamento (rótulos em mono), sem depender de ctx.letterSpacing
  function spaced(ctx, text, x, y, gap) {
    let cx = x;
    for (const ch of text) { ctx.fillText(ch, cx, y); cx += ctx.measureText(ch).width + gap; }
    return cx - gap;
  }
  const spacedWidth = (ctx, text, gap) => [...text].reduce((a, ch) => a + ctx.measureText(ch).width + gap, -gap);
  // quebra em até `max` linhas e encolhe a fonte até caber na largura
  function fit(ctx, text, font, size, min, width, max) {
    const words = text.split(/\s+/).filter(Boolean);
    for (let s = size; s >= min; s -= 2) {
      ctx.font = font(s);
      const lines = [];
      let cur = "";
      for (const w of words) {
        const t = cur ? cur + " " + w : w;
        if (ctx.measureText(t).width <= width || !cur) cur = t; else { lines.push(cur); cur = w; }
      }
      lines.push(cur);
      if (lines.length <= max && lines.every(l => ctx.measureText(l).width <= width)) return { size: s, lines };
    }
    ctx.font = font(min);
    return { size: min, lines: [text] };
  }

  async function draw(d) {
    await Promise.all([`800 100px ${SYNE}`, `500 30px ${MONO}`, `italic 500 100px ${SERIF}`].map(f => document.fonts.load(f, "Eu vi a pista 0123456789").catch(() => {})));
    const [foto, bird] = await Promise.all([fotoDe(d.dj), img("/assets/papagaio-logo.png")]);
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const ctx = c.getContext("2d");
    ctx.fillStyle = K0; ctx.fillRect(0, 0, W, H);

    // foto do DJ: cobre o topo, com o rosto um pouco acima do centro, e desce em degradê até o preto
    const PH = 1060;
    if (foto) {
      const s = Math.max(W / foto.naturalWidth, PH / foto.naturalHeight), w = foto.naturalWidth * s, h = foto.naturalHeight * s;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, PH); ctx.clip();
      ctx.drawImage(foto, (W - w) / 2, (PH - h) * 0.22, w, h);
      ctx.restore();
      const top = ctx.createLinearGradient(0, 0, 0, 420); top.addColorStop(0, "rgba(10,11,10,.78)"); top.addColorStop(1, "rgba(10,11,10,0)");
      ctx.fillStyle = top; ctx.fillRect(0, 0, W, 420);
      const fade = ctx.createLinearGradient(0, 470, 0, PH); fade.addColorStop(0, "rgba(10,11,10,0)"); fade.addColorStop(.72, "rgba(10,11,10,.86)"); fade.addColorStop(1, K0);
      ctx.fillStyle = fade; ctx.fillRect(0, 470, W, PH - 470 + 2);
    } else {
      // sem foto: luz de pista em verde e amarelo
      const g1 = ctx.createRadialGradient(W * .78, 380, 0, W * .78, 380, 760); g1.addColorStop(0, "rgba(11,251,18,.30)"); g1.addColorStop(1, "rgba(11,251,18,0)");
      ctx.fillStyle = g1; ctx.fillRect(0, 0, W, PH);
      const g2 = ctx.createRadialGradient(W * .15, 760, 0, W * .15, 760, 620); g2.addColorStop(0, "rgba(255,212,0,.20)"); g2.addColorStop(1, "rgba(255,212,0,0)");
      ctx.fillStyle = g2; ctx.fillRect(0, 0, W, PH);
      if (bird) { const bh = 560, bw = bh * bird.naturalWidth / bird.naturalHeight; ctx.globalAlpha = .9; ctx.drawImage(bird, W - M - bw, 330, bw, bh); ctx.globalAlpha = 1; }
    }

    // marca no topo
    ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
    let lx = M;
    if (bird && foto) { const bh = 132, bw = bh * bird.naturalWidth / bird.naturalHeight; ctx.drawImage(bird, M, 250, bw, bh); lx = M + bw + 22; }
    ctx.fillStyle = "#fff"; ctx.font = `800 34px ${SYNE}`; ctx.fillText("BRAZILIAN BAYLE", lx, 312);
    ctx.fillStyle = Y; ctx.font = `500 24px ${MONO}`; spaced(ctx, "RANKING DA PISTA", lx, 356, 5);

    // "Eu vi", nome do DJ, festa, clube e data: o bloco é montado de baixo para cima, para nunca encostar na nota
    const nome = fit(ctx, String(d.dj).toUpperCase(), s => `800 ${s}px ${SYNE}`, 128, 46, W - M * 2, 2);
    const festa = fit(ctx, String(d.festa || "").toUpperCase(), s => `500 ${s}px ${MONO}`, 32, 22, W - M * 2, 2);
    const onde = [d.clube, d.data].filter(Boolean).join(" · ").toUpperCase();
    let y = 1282;
    if (onde) { const o = fit(ctx, onde, s => `500 ${s}px ${MONO}`, 28, 20, W - M * 2, 1); ctx.fillStyle = "rgba(255,255,255,.78)"; ctx.font = `500 ${o.size}px ${MONO}`; ctx.fillText(o.lines[0], M, y); y -= o.size * 1.55; }
    if (d.festa && slug(d.festa) !== slug(d.dj)) { ctx.fillStyle = Y; ctx.font = `500 ${festa.size}px ${MONO}`; for (const l of [...festa.lines].reverse()) { ctx.fillText(l, M, y); y -= festa.size * 1.4; } }
    y -= 26;
    ctx.fillStyle = "#fff"; ctx.font = `800 ${nome.size}px ${SYNE}`;
    for (const l of [...nome.lines].reverse()) { ctx.fillText(l, M, y); y -= nome.size * 1.02; }
    y -= 30;
    ctx.fillStyle = "#fff"; ctx.font = `800 96px ${SYNE}`; ctx.fillText("EU", M, y);
    const euW = ctx.measureText("EU").width;
    ctx.fillStyle = Y; ctx.font = `italic 500 150px ${SERIF}`; ctx.fillText("vi", M + euW + 26, y + 6);

    // nota: número grande e os quatro critérios como faders de mesa
    const base = 1578, topF = 1350;
    const vals = CRIT.map(([k]) => Math.max(0, Math.min(10, Number(d.notas?.[k]) || 0)));
    const media = vals.reduce((a, v) => a + v, 0) / 4;
    ctx.fillStyle = "rgba(255,255,255,.78)"; ctx.font = `500 24px ${MONO}`; spaced(ctx, "MINHA NOTA", M, topF + 6, 5);
    let ns = 210; do { ctx.font = `800 ${ns}px ${SYNE}`; ns -= 6; } while (ctx.measureText(n1(media)).width > 470 && ns > 90);
    ctx.fillStyle = NEON; ctx.fillText(n1(media), M - 6, base);
    const fx0 = 600, fw = (W - M - fx0) / 4;
    CRIT.forEach(([, label], i) => {
      const cx = fx0 + fw * i + fw / 2, v = vals[i], ty = topF + 44, th = base - 56 - ty, ky = ty + th * (1 - v / 10);
      ctx.fillStyle = "rgba(255,255,255,.16)"; ctx.fillRect(cx - 4, ty, 8, th);
      ctx.fillStyle = NEON; ctx.fillRect(cx - 4, ky, 8, ty + th - ky);
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.roundRect(cx - 34, ky - 13, 68, 26, 8); ctx.fill();
      ctx.fillStyle = K0; ctx.fillRect(cx - 20, ky - 2, 40, 4);
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff"; ctx.font = `800 28px ${SYNE}`; ctx.fillText(n1(v), cx, topF + 16);
      ctx.fillStyle = "rgba(255,255,255,.78)"; ctx.font = `500 19px ${MONO}`; ctx.fillText(label.toUpperCase(), cx, base);
      ctx.textAlign = "left";
    });

    // assinatura
    ctx.fillStyle = "#fff"; ctx.font = `italic 500 46px ${SERIF}`; ctx.fillText("Keep following the Bayle.", M, 1668);
    ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.font = `500 22px ${MONO}`;
    ctx.textAlign = "right"; ctx.fillText("BRAZILIANBAYLE.COM.BR", W - M, 1664); ctx.textAlign = "left";
    [G, Y, B].forEach((cor, i) => { ctx.fillStyle = cor; ctx.fillRect(i * W / 3, H - 16, W / 3 + 1, 16); });
    return c;
  }

  let box = null, back = null, url = null;
  const close = () => { box?.remove(); box = null; if (url) { URL.revokeObjectURL(url); url = null; } document.body.classList.remove("rv-lock"); back?.focus?.(); back = null; };
  async function open(d, trigger) {
    close(); back = trigger || null;
    box = document.createElement("div"); box.className = "ev-scrim";
    box.innerHTML = '<div class="ev-box" role="dialog" aria-modal="true" aria-labelledby="evT"><button type="button" class="btn ev-x mono" data-ev-x>Fechar</button><h2 id="evT">Eu vi</h2><p class="ev-lead">Montando o seu card…</p><img class="ev-prev" alt="" hidden><div class="ev-actions" hidden><button type="button" class="btn btn-y" data-ev-share>Compartilhar</button><a class="btn btn-line-light" data-ev-down>Baixar a imagem</a></div><p class="ev-msg mono" role="status"></p></div>';
    document.body.append(box); document.body.classList.add("rv-lock");
    box.querySelector("[data-ev-x]").focus();
    box.addEventListener("click", e => { if (e.target === box || e.target.closest("[data-ev-x]")) close(); });
    const here = box, lead = box.querySelector(".ev-lead"), msg = box.querySelector(".ev-msg");
    try {
      const canvas = await draw(d);
      const blob = await new Promise(res => canvas.toBlob(res, "image/jpeg", .92));
      if (box !== here) return;
      if (!blob) throw new Error("sem imagem");
      url = URL.createObjectURL(blob);
      const name = "eu-vi-" + slug(d.dj) + ".jpg", file = new File([blob], name, { type: "image/jpeg" });
      const prev = box.querySelector(".ev-prev");
      prev.src = url; prev.alt = `Card: eu vi ${d.dj}${d.festa ? " em " + d.festa : ""}, nota ${n1(CRIT.reduce((a, [k]) => a + (Number(d.notas?.[k]) || 0), 0) / 4)}`; prev.hidden = false;
      lead.textContent = "Pronto para o story. Marca a gente: @brazilianbayle.";
      const down = box.querySelector("[data-ev-down]"); down.href = url; down.download = name;
      const share = box.querySelector("[data-ev-share]"), can = !!(navigator.canShare && navigator.canShare({ files: [file] }));
      share.hidden = !can;
      share.onclick = async () => {
        try { await navigator.share({ files: [file], text: `Eu vi ${d.dj}. A pista é brasileira.` }); msg.textContent = "Compartilhado."; }
        catch (e) { if (e?.name !== "AbortError") msg.textContent = "Não deu para abrir o compartilhamento. Baixe a imagem e poste do rolo da câmera."; }
      };
      box.querySelector(".ev-actions").hidden = false;
    } catch (e) {
      if (box === here) lead.textContent = "Não foi possível montar o card agora. Tente de novo em instantes.";
    }
  }
  document.addEventListener("keydown", e => { if (e.key === "Escape" && box) close(); });
  window.BRBEuVi = { open, draw };
})();
