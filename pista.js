/* /pista: andar pela festa rolando a página. Cada estampa está nas costas de alguém da galera;
   a barra de compra acompanha quem está na frente. Luz, público e peças seguem a batida da música
   do site (126 BPM). Sem JS ou com movimento reduzido, fica a lista com links; nesse caso, Entrar liga a pista. */
(() => {
  const root = document.querySelector('.pista');
  if (!root) return;
  const html = document.documentElement, LIGADA = 'brb-pista-ligada';
  const lembra = () => { try { return sessionStorage.getItem(LIGADA) === '1'; } catch { return false; } };
  const iniciar = () => {
  const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
  const itens = JSON.parse(document.getElementById('pista-dados').textContent);
  const N = itens.length, BPM = 126, PRIMEIRA = .375, CART = 'brb-cart-v1';
  const HORIZONTE = .235;                        /* linha dos olhos, em telas */
  const LUZ = { verde: [125, 255, 74], amarelo: [255, 212, 0], azul: [58, 110, 255] };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const suave = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const mix = (a, b, t) => a + (b - a) * t;
  const palco = $('.pt-palco'), galera = $('.pt-galera'), tela = $('.pt-luz'), g = tela.getContext('2d');
  const dock = $('.pt-dock'), som = $('.pt-som'), aud = document.getElementById('site-aud'), btnSom = document.getElementById('site-snd');
  const toque = matchMedia('(pointer:coarse)').matches;

  html.classList.remove('pista-espera'); html.classList.add('pista-on');
  dock.hidden = false; dock.classList.add('fora');

  let W = 0, H = 0, passo = 1, cam = -1, alvo = -1, ativo = -1, flash = 0, cor = [...LUZ.verde], papeis = [];

  /* ---------- gente ---------- */
  const quebra = nome => {
    const linhas = []; let l = '';
    for (const w of nome.split(' ')) {
      if (l && (l + ' ' + w).length > 9) { linhas.push(l); l = w; } else l = l ? l + ' ' + w : w;
    }
    return [...linhas, l].join('\n');
  };
  const pessoas = itens.map((p, i) => {
    const el = document.createElement('div'), img = new Image(), breu = new Image(), frase = document.createElement('p');
    el.className = 'pt-pessoa'; breu.className = 'pt-breu'; frase.className = 'pt-frase';
    img.alt = breu.alt = ''; el.append(img, breu);
    frase.textContent = quebra(p.nome); frase.style.setProperty('--luz', LUZ[p.luz].join(' '));
    return { p, el, img, breu, frase, lado: i % 2 ? -1 : 1, cor: 0, visivel: false, fraseW: 0, fraseH: 0 };
  });
  /* quem está mais longe entra primeiro, para ficar atrás */
  [...pessoas].reverse().forEach(x => galera.append(x.frase, x.el));
  const veste = (x, k) => {
    const c = x.p.cores[k];
    if (x.querendo === c.foto) return;
    x.querendo = c.foto;
    const nova = new Image(); nova.src = c.foto;
    nova.decode().then(() => { if (x.querendo === c.foto) { x.img.src = x.breu.src = c.foto; x.foto = c; } }, () => { x.querendo = ''; });
  };

  /* público em silhueta, desenhado no canvas com um fio de luz na borda */
  const vultos = [];
  const silhueta = (im, w, h, tinta) => {
    const t = document.createElement('canvas'); t.width = w; t.height = h;
    const q = t.getContext('2d'); q.drawImage(im, 0, 0, w, h);
    q.globalCompositeOperation = 'source-in'; q.fillStyle = tinta; q.fillRect(0, 0, w, h);
    return t;
  };
  ['12-thay8-preta', '20-cropped-sorry-preta', '16-thay9-preta'].forEach(n => {
    const im = new Image();
    im.onload = () => {
      const h = 420, w = Math.round(im.width * h / im.height), breu = silhueta(im, w, h, '#070807'), cores = {};
      for (const [nome, c] of Object.entries(LUZ)) {
        const cv = document.createElement('canvas'); cv.width = w; cv.height = h + 3;
        const k = cv.getContext('2d'); k.drawImage(silhueta(im, w, h, `rgba(${c},.6)`), 0, 0); k.drawImage(breu, 0, 3); cores[nome] = cv;
      }
      vultos.push(cores);
    };
    im.src = `/assets/pista/${n}.webp`;
  });
  const PUBLICO = Array.from({ length: 22 }, (_, i) => ({ z: i * .5 + .25, x: (i % 2 ? -1 : 1) * (.62 + (i * 37 % 100) / 100 * 1.5), f: (i * 53 % 100) / 100, h: .88 + (i * 29 % 100) / 100 * .2, t: i % 3, vira: i % 4 < 2 }));

  /* a cabine no fundo: o vídeo do DJ, que cresce até virar a tela toda */
  const cabine = document.createElement('video');
  Object.assign(cabine, { muted: true, loop: true, playsInline: true, preload: 'none', src: '/assets/hero-dj.mp4' });
  const poster = new Image(); poster.src = '/assets/hero-dj-poster-800.webp';
  const economia = navigator.connection?.saveData;
  /* no final, a galera de mãos pra cima entra em fusão sobre a cabine; só toca quando a pessoa chega lá */
  const FINAL = `/assets/shop/pista/pista-${innerWidth < 900 ? 'm' : 'd'}`;
  const festa = document.createElement('video'), festaPoster = new Image();
  Object.assign(festa, { muted: true, loop: true, playsInline: true, preload: 'none', src: FINAL + '.mp4' });
  const tocaFesta = () => {
    const perto = cam > N - 2;
    if (perto && !festaPoster.src) festaPoster.src = FINAL + '.webp';
    if (perto && !economia && !document.hidden) { if (festa.paused) festa.play().catch(() => {}); } else if (!festa.paused) festa.pause();
  };

  /* ---------- medidas ---------- */
  const porta = $('.pt-porta'), fim = $('.pt-fim');
  let inicio = 0, curso = 1;
  const medir = () => {
    W = innerWidth; H = palco.clientHeight || innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, toque ? 1 : 1.25);
    tela.width = Math.round(W * dpr); tela.height = Math.round(H * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const base = root.getBoundingClientRect().top + scrollY;
    inicio = base + porta.offsetHeight; passo = root.querySelector('.pt-set li').offsetHeight; curso = fim.getBoundingClientRect().top + scrollY;
    pessoas.forEach(x => { x.frase.style.display = 'block'; x.fraseW = x.frase.offsetWidth; x.fraseH = x.frase.offsetHeight; x.frase.style.display = 'none'; });
  };
  /* parada i: a peça i está de frente quando a seção dela ocupa a tela; N é a cabine */
  const topoDe = i => i < 0 ? 0 : i >= N ? curso : inicio + i * passo;
  const posicao = y => {
    if (y < inicio) return y / inicio - 1;
    const ultima = inicio + (N - 1) * passo;
    return y < ultima ? (y - inicio) / passo : N - 1 + clamp((y - ultima) / Math.max(1, curso - ultima));
  };
  /* demora um pouco em cada pessoa antes de seguir */
  const demora = v => { const i = Math.floor(v), f = v - i; return i + mix(f, suave((f - .12) / .76), .85); };

  let indo = 0;
  const irPara = (i, ms = 1100) => {
    cancelAnimationFrame(indo);
    const de = scrollY, ate = topoDe(i), t0 = performance.now();
    const anda = t => {
      const k = clamp((t - t0) / ms), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
      scrollTo({ top: mix(de, ate, e), behavior: 'instant' });
      if (k < 1) indo = requestAnimationFrame(anda);
    };
    indo = requestAnimationFrame(anda);
  };
  ['wheel', 'touchstart'].forEach(e => addEventListener(e, () => cancelAnimationFrame(indo), { passive: true }));

  /* ---------- som: abafado do lado de fora, aberto na pista ---------- */
  let filtro = null, ctx = null;
  const ligaFiltro = () => {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (filtro || !aud || !AC) return;
    ctx = new AC();
    filtro = ctx.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = cam > -.5 ? 19000 : 240;
    ctx.createMediaElementSource(aud).connect(filtro); filtro.connect(ctx.destination); ctx.resume();
  };
  const tocando = () => btnSom?.getAttribute('aria-pressed') === 'true';
  const uiSom = () => { const on = tocando(); som.setAttribute('aria-pressed', String(on)); };
  if (btnSom) new MutationObserver(uiSom).observe(btnSom, { attributes: true, attributeFilter: ['aria-pressed'] });
  som.addEventListener('click', () => { ligaFiltro(); ctx?.resume(); btnSom?.click(); });
  uiSom();
  const batida = agora => ((aud && !aud.paused && aud.currentTime > 0 ? aud.currentTime : agora / 1000) - PRIMEIRA) * BPM / 60;

  /* ---------- barra de compra ---------- */
  const nomeA = $('.pt-nome a'), coresEl = $('.pt-cores'), tamsEl = $('.pt-tams'), comprar = $('.pt-comprar'), promoEl = $('.pt-promo');
  const tamanho = { oversized: '', cropped: '' }, promos = JSON.parse(root.dataset.promos || '[]');
  const lerSacola = () => {
    try { const v = JSON.parse(localStorage.getItem(CART) || '[]'); return Array.isArray(v) ? v.filter(x => x && typeof x.id === 'string' && Number.isInteger(x.quantity) && x.quantity > 0) : []; } catch { return []; }
  };
  const unidades = () => lerSacola().flatMap(x => Array(x.quantity).fill(x.id));
  const textoPromo = () => {
    if (!promos.includes('segunda-50') || !promos.includes('tres-por-349')) return '';
    const n = unidades().filter(id => !/cropped/.test(id)).length;
    return ['A 2ª oversized sai com <b>50%</b>.', 'Mais 1 oversized e ela sai com <b>50%</b>.', '2ª com 50% garantida. Mais 1 e as 3 saem por <b>R$ 349,90</b>.', 'Set fechado: <b>3 por R$ 349,90</b>.'][n] || 'Desconto do set aplicado na sacola.';
  };
  const rotulo = () => {
    const t = tamanho[itens[ativo]?.tipo];
    comprar.textContent = t ? `Pôr na sacola · ${t}` : 'Pôr na sacola'; comprar.classList.remove('foi');
  };
  const atualizaSacola = () => {
    const n = unidades().length;
    document.querySelectorAll('[data-cart-count]').forEach(e => { e.textContent = n; });
    promoEl.innerHTML = textoPromo();
    $('.pt-fim-msg').textContent = n ? `Seu set tem ${n} ${n === 1 ? 'peça' : 'peças'}. Falta só levar pra casa.` : 'Você atravessou a pista inteira. Qual delas vai no próximo rolê?';
  };
  const linkDe = x => { const c = x.p.cores[x.cor].id; return `/loja/${x.p.slug}${c === 'preta' ? '' : `?cor=${c}`}`; };
  const botao = (texto, aria, ligado) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = texto;
    b.setAttribute('aria-label', aria); b.setAttribute('aria-pressed', String(ligado)); return b;
  };
  const marca = (el, k) => [...el.children].forEach((o, n) => o.setAttribute('aria-pressed', String(n === k)));
  const mostra = i => {
    if (ativo >= 0) veste(pessoas[ativo], pessoas[ativo].cor);
    ativo = i; const x = pessoas[i], p = x.p;
    dock.style.setProperty('--luz', LUZ[p.luz].join(' '));
    $('.pt-col').textContent = `${p.colecao} · ${i + 1} de ${N}`;
    nomeA.textContent = p.nome; nomeA.href = linkDe(x); $('.pt-preco').textContent = `R$ ${p.precoTxt}`;
    coresEl.replaceChildren(...p.cores.map((c, k) => {
      const b = botao('', c.nome, k === x.cor); b.style.setProperty('--c', c.hex); b.title = c.nome;
      b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') veste(x, k); });
      b.addEventListener('pointerleave', () => veste(x, x.cor));
      b.addEventListener('click', () => { x.cor = k; veste(x, k); nomeA.href = linkDe(x); marca(coresEl, k); });
      return b;
    }));
    tamsEl.replaceChildren(...p.tamanhos.map((t, k) => {
      const b = botao(t, `Tamanho ${t}`, tamanho[p.tipo] === t);
      b.addEventListener('click', () => { const tira = tamanho[p.tipo] === t; tamanho[p.tipo] = tira ? '' : t; tamsEl.classList.remove('falta'); marca(tamsEl, tira ? -1 : k); rotulo(); });
      return b;
    }));
    tamsEl.classList.remove('falta'); rotulo();
    $('[data-passo="-1"]').disabled = i === 0;
  };
  /* o drop: a luz abre, chove papel verde, amarelo e azul e a peça voa para a sacola */
  const drop = x => {
    flash = 1;
    const cores = Object.values(LUZ);
    papeis = Array.from({ length: toque ? 46 : 90 }, (_, i) => ({ x: Math.random() * W, y: -Math.random() * H * .5, vx: (Math.random() - .5) * 50, vy: 190 + Math.random() * 240, r: Math.random() * 6, c: `rgb(${cores[i % 3]})`, s: 5 + Math.random() * 7 }));
    const a = x.el.getBoundingClientRect(), b = $('.pt-sacola').getBoundingClientRect(), voa = x.img.cloneNode();
    voa.className = 'pt-voa'; root.append(voa);
    const cx = a.left + a.width * x.foto.cx - 75, cy = a.top + a.height * .15;
    voa.animate([
      { transform: `translate(${cx}px,${cy}px) scale(1.5)`, opacity: 1 },
      { transform: `translate(${mix(cx, b.left, .4)}px,${Math.max(20, cy - 90)}px) scale(.9) rotate(-8deg)`, opacity: 1, offset: .45 },
      { transform: `translate(${b.left - 40}px,${b.top - 90}px) scale(.12) rotate(14deg)`, opacity: .5 },
    ], { duration: 950, easing: 'cubic-bezier(.58,.01,.2,1)' }).onfinish = () => voa.remove();
  };
  comprar.addEventListener('click', () => {
    const x = pessoas[ativo]; if (!x?.foto) return;
    const p = x.p, size = tamanho[p.tipo];
    if (!size) { tamsEl.classList.add('falta'); comprar.textContent = 'Escolhe o tamanho'; tamsEl.firstElementChild.focus({ preventScroll: true }); return; }
    const color = p.cores[x.cor].id, items = lerSacola(), linha = items.find(i => i.id === p.id && i.size === size && (i.color ?? 'preta') === color);
    if (linha) { if (linha.quantity >= 5) { comprar.textContent = 'Máximo de 5'; return; } linha.quantity++; } else items.push({ id: p.id, size, color, quantity: 1 });
    try { localStorage.setItem(CART, JSON.stringify(items)); } catch { location.href = linkDe(x); return; }
    window.brbShopMetric?.('AddToCart', { content_ids: [p.id], content_type: 'product' });
    atualizaSacola(); comprar.textContent = 'Na sacola ✓'; comprar.classList.add('foi');
    setTimeout(() => { if (pessoas[ativo] === x) rotulo(); }, 2200);
    drop(x);
  });

  /* ---------- navegação ---------- */
  $$('[data-entrar]').forEach(b => b.addEventListener('click', () => {
    const quer = b.dataset.entrar === 'som';
    if (quer) { ligaFiltro(); ctx?.resume(); }
    if (quer !== tocando()) btnSom?.click();
    irPara(0, 2400);
  }));
  $$('[data-passo]').forEach(b => b.addEventListener('click', () => irPara(clamp(ativo + Number(b.dataset.passo), 0, N))));
  const lineup = $('.pt-lineup');
  $('.pt-abre-lineup').addEventListener('click', () => lineup.showModal());
  $$('[data-ir]').forEach(b => b.addEventListener('click', () => { if (lineup.open) lineup.close(); irPara(Number(b.dataset.ir), 1600); }));
  addEventListener('keydown', e => {
    if (lineup.open || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input,select,textarea,dialog')) return;
    if (e.key === 'ArrowRight') irPara(clamp(Math.round(alvo) + 1, 0, N));
    if (e.key === 'ArrowLeft') irPara(clamp(Math.round(alvo) - 1, -1, N));
  });

  /* ---------- desenho ---------- */
  const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const desenhaGente = bt => {
    const hz = H * HORIZONTE, alt = H * (W < 900 ? .98 : 1.22), abre = W < 900 ? .86 : .5;
    pessoas.forEach((x, i) => {
      const d = i - cam + 1;
      if (Math.abs(i - cam) < 2.6 && !x.querendo) veste(x, x.cor);
      if (d <= .42 || d >= 4.2 || !x.foto) {
        if (x.visivel) { x.el.style.display = x.frase.style.display = 'none'; x.visivel = false; }
        return;
      }
      if (!x.visivel) { x.el.style.display = 'block'; x.visivel = true; }
      const f = x.foto, e = 1 / d, k = alt / f.h * e * (x.p.tipo === 'cropped' ? .93 : 1);
      const pulo = Math.abs(Math.sin((bt + i * .31) * Math.PI)) * 7 * e, gira = Math.sin((bt * .5 + i * .4) * Math.PI) * .7;
      const px = W / 2 + x.lado * abre * W * (d - 1) / d, topo = hz - alt * .105 * e - pulo;
      x.el.style.width = f.w + 'px'; x.el.style.height = f.h + 'px';
      x.el.style.transform = `translate(${px - f.w * k * f.cx}px,${topo}px) scale(${k}) rotate(${gira}deg)`;
      x.el.style.opacity = suave((d - .45) / .33) * suave((4.2 - d) / .9);
      x.breu.style.opacity = clamp((d - 1.12) * .95, 0, .93) * (1 - flash * .5);
      /* a frase da estampa, gigante, atrás de quem veste */
      const perto = 1 - Math.abs(d - 1) / .62;
      x.frase.style.display = perto > 0 ? 'block' : 'none';
      if (perto > 0) {
        const s = Math.min(W * (W < 900 ? .98 : .86) / x.fraseW, H * (W < 900 ? .5 : .66) / x.fraseH) * mix(1, e, .5);
        x.frase.style.opacity = suave(perto) * .92;
        x.frase.style.transform = `translate(${W / 2 - x.fraseW * s / 2 - x.lado * (d - 1) * W * .5}px,${H * .42 - x.fraseH * s / 2}px) scale(${s})`;
      }
    });
  };
  const brilho = (x, y, r, a, meio) => {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rgba(cor, a)); if (meio) gr.addColorStop(.35, rgba(cor, meio)); gr.addColorStop(1, rgba(cor, 0));
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  };
  const desenhaCabine = (vx, hz, db, q) => {
    const s = 1 / (1 + (db - 1) * .2), bw = mix(Math.min(W, H * .9), W, q) * s, bh = H * s * mix(.82, 1, q);
    const fonte = cabine.readyState >= 2 ? cabine : poster, fw = fonte.videoWidth || fonte.naturalWidth, fh = fonte.videoHeight || fonte.naturalHeight;
    if (!fw) return;
    const r = Math.max(bw / fw, bh / fh), sw = bw / r, sh = bh / r;
    g.globalAlpha = mix(.95, .4, q);
    g.drawImage(fonte, (fw - sw) / 2, (fh - sh) * .35, sw, sh, vx - bw / 2, mix(hz - bh * .9, 0, q), bw, bh);
    g.globalAlpha = 1;
  };
  const desenhaFesta = a => {
    const fonte = festa.readyState >= 2 ? festa : festaPoster, fw = fonte.videoWidth || fonte.naturalWidth, fh = fonte.videoHeight || fonte.naturalHeight;
    if (!fw || a <= 0) return;
    const k = Math.max(W / fw, H / fh);
    g.globalAlpha = a; g.drawImage(fonte, (W - fw * k) / 2, (H - fh * k) / 2, fw * k, fh * k); g.globalAlpha = 1;
  };
  /* teto de cúpulas, como o da pista de verdade, acendendo em onda; e a luz que cai no chão */
  const desenhaTeto = (vx, hz, bt, forca, some) => {
    const zf = (cam * 2 - Math.floor(cam * 2)) / 2;
    for (let r = 12; r >= 0; r--) {
      const d = r * .5 + 1 - zf, e = 1 / d, linha = r + Math.floor(cam * 2), y = hz - H * .56 * e, yc = hz + H * .76 * e;
      for (let c = -5; c <= 5; c++) {
        const x = vx + c * Math.max(W * .2, 150) * e, raio = Math.max(W * .055, 42) * e;
        const onda = .5 + .5 * Math.sin((bt * .5 - linha * .25 + Math.abs(c) * .16) * Math.PI), a = (.1 + onda * .55 * forca) * some * clamp(1.5 - d * .16);
        if (y > -raio) { g.fillStyle = rgba(cor, a * .75); g.beginPath(); g.ellipse(x, y, raio, raio * .42, 0, 0, 7); g.fill(); }
        if (c % 2 === 0) { g.fillStyle = rgba(cor, a * .1); g.beginPath(); g.ellipse(x, yc, raio * 1.9, raio * .42, 0, 0, 7); g.fill(); }
      }
    }
  };
  const desenhaFachos = (vx, bt, forca, some) => {
    for (let i = 0; i < 6; i++) {
      const ox = vx + (i - 2.5) * W * .16, ang = Math.sin(bt * .25 * Math.PI + i * 1.3) * .55 - (i - 2.5) * .1, L = H * 1.25, ab = .05 + flash * .05, c = i % 3 === 2 ? [244, 241, 230] : cor;
      const gr = g.createLinearGradient(ox, 0, ox + Math.sin(ang) * L, L);
      gr.addColorStop(0, rgba(c, .3 * forca * some)); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr;
      g.beginPath(); g.moveTo(ox, -10);
      g.lineTo(ox + Math.sin(ang - ab) * L, Math.cos(ang - ab) * L); g.lineTo(ox + Math.sin(ang + ab) * L, Math.cos(ang + ab) * L); g.fill();
    }
  };
  const desenhaPublico = (vx, hz, bt, some) => {
    if (!vultos.length) return;
    const ciclo = PUBLICO.length * .5, nome = itens[clamp(Math.round(cam), 0, N - 1)].luz;
    PUBLICO.map(p => ({ p, d: ((p.z - cam) % ciclo + ciclo) % ciclo + .45 })).filter(o => o.d < 7).sort((a, b) => b.d - a.d).forEach(({ p, d }) => {
      const e = 1 / d, v = vultos[p.t % vultos.length][nome], h = H * .98 * e * p.h, w = h * v.width / v.height;
      g.save(); g.globalAlpha = clamp((d - .45) * 3) * clamp((7 - d) * .5) * some;
      g.translate(vx + p.x * Math.max(W, H * .62) * .62 * e, hz - h * .1 - Math.abs(Math.sin((bt + p.f) * Math.PI)) * 12 * e);
      if (p.vira) g.scale(-1, 1);
      g.drawImage(v, -w / 2, 0, w, h); g.restore();
    });
  };
  const desenhaPapeis = dt => {
    papeis = papeis.filter(p => p.y < H + 20);
    papeis.forEach(p => {
      p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * 5;
      const alt = p.s * .6 * Math.abs(Math.cos(p.r)) + 1;
      g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.s / 2, -alt / 2, p.s, alt); g.restore();
    });
  };
  const desenhaLuz = (bt, dt) => {
    const hz = H * HORIZONTE, vx = W / 2, pulso = Math.exp(-(bt - Math.floor(bt)) * 3.2), forca = .62 + pulso * .38 + flash * .9;
    const db = N - cam + 1, q = suave((1 / (1 + (db - 1) * .2) - .42) / .58), some = 1 - q;
    g.globalCompositeOperation = 'source-over'; g.fillStyle = '#070807'; g.fillRect(0, 0, W, H);
    brilho(vx, hz, Math.max(W, H) * .75, .42 * forca, .13 * forca);
    desenhaCabine(vx, hz, db, q);
    desenhaFesta(suave((q - .5) / .45));
    g.globalCompositeOperation = 'lighter';
    desenhaTeto(vx, hz, bt, forca, some); desenhaFachos(vx, bt, forca, some);
    g.globalCompositeOperation = 'source-over';
    desenhaPublico(vx, hz, bt, some);
    /* clarão atrás de quem está na frente: separa a camiseta preta do escuro */
    brilho(vx, H * .46, H * .52, (.2 + pulso * .07 + flash * .3) * some);
    desenhaPapeis(dt);
  };

  let antes = 0, quadro = 0;
  const loop = agora => {
    requestAnimationFrame(loop);
    if (document.hidden) return;
    const dt = Math.min(.05, (agora - antes) / 1000 || .016); antes = agora; quadro++;
    alvo = posicao(scrollY);
    cam = Math.abs(alvo - cam) > 5 ? demora(alvo) : cam + (demora(alvo) - cam) * (1 - Math.exp(-dt * 9));
    flash *= Math.exp(-dt * 2.6);
    const bt = batida(agora), idx = clamp(Math.round(cam), 0, N - 1), quer = LUZ[itens[idx].luz];
    cor = cor.map((v, i) => v + (quer[i] - v) * (1 - Math.exp(-dt * 3)));
    /* a porta: do lado de fora só se vê uma fresta da festa */
    const ab = suave((cam + .96) / .62), estreita = W < 900, st = palco.style;
    st.setProperty('--pt-s', `${mix(estreita ? 13 : 31, 0, ab)}%`);
    st.setProperty('--pt-t', `${mix(estreita ? 25 : 12, 0, ab)}%`);
    st.setProperty('--pt-b', `${mix(estreita ? 27 : 0, 0, ab)}%`);
    root.style.setProperty('--pt-texto', clamp(1 - (cam + 1) * 2.6));
    root.style.setProperty('--pt-final', suave((cam - N + .55) / .45));
    if (filtro) filtro.frequency.setTargetAtTime(mix(240, 19000, ab ** 3), ctx.currentTime, .12);
    const naPista = cam > -.35 && cam < N - .45;
    dock.classList.toggle('fora', !naPista);
    if (naPista && idx !== ativo) mostra(idx);
    if (!economia && cabine.paused && quadro % 60 === 5) cabine.play().catch(() => {});
    if (quadro % 20 === 0) tocaFesta();
    desenhaGente(bt);
    if (!toque || quadro % 2 === 0) desenhaLuz(bt, toque ? dt * 2 : dt);
  };

  medir(); mostra(0); atualizaSacola();
  addEventListener('resize', () => { const i = Math.round(alvo), w = W; medir(); if (innerWidth !== w) scrollTo(0, topoDe(i)); });
  document.addEventListener('visibilitychange', tocaFesta);
  document.fonts?.ready.then(medir);
  addEventListener('storage', e => { if (e.key === CART) atualizaSacola(); });
  cam = demora(posicao(scrollY)); requestAnimationFrame(loop);
  };

  if (!matchMedia('(prefers-reduced-motion:reduce)').matches || lembra()) { iniciar(); return; }
  /* aparelho com animações desligadas: começa na lista e só liga a pista se a pessoa pedir */
  html.classList.add('pista-espera');
  let ligou = false;
  root.querySelectorAll('[data-entrar]').forEach(b => b.addEventListener('click', () => {
    if (ligou) return;
    ligou = true;
    try { sessionStorage.setItem(LIGADA, '1'); } catch { /* sem armazenamento: vale só nesta página */ }
    scrollTo(0, 0); iniciar(); b.click();
  }));
})();
