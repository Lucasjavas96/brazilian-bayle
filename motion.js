/* Motion da home (receita bang-motion adaptada para site).
   Ritmo: tudo marcado no tempo de 128 BPM (1 batida = 0,469 s).
   Assinatura: "crossfader" — o texto entra de lado, com borrão na direção do movimento,
   como um fader batendo no fim do curso. Blocos verde e azul atravessam a foto do hero.
   Quem pede menos movimento não vê nada disso: o site fica como era. */
(() => {
  const body = document.body;
  if (!body.classList.contains('page-home')) return;
  // ?motion=1 força o motion mesmo com "menos movimento" ligado no sistema (para revisar no PC).
  const forced = /[?&]motion=1/.test(location.search);
  const reduced = !forced && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !window.gsap || !window.ScrollTrigger) { body.classList.add('motion-off'); return; }
  const gsap = window.gsap;
  gsap.registerPlugin(window.ScrollTrigger);

  const BEAT = 60 / 128;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* Borrão direcional (feGaussianBlur com eixo x/y separado). Cada elemento ganha o seu
     filtro só durante o tween e perde no fim, para não pesar na rolagem. */
  const NS = 'http://www.w3.org/2000/svg';
  const defsSvg = document.createElementNS(NS, 'svg');
  defsSvg.setAttribute('width', '0'); defsSvg.setAttribute('height', '0');
  defsSvg.setAttribute('aria-hidden', 'true');
  defsSvg.style.position = 'absolute';
  const defs = document.createElementNS(NS, 'defs');
  defsSvg.append(defs); body.append(defsSvg);
  let blurId = 0;
  const mblur = (el, axis = 'x') => {
    const id = `mx-blur-${blurId++}`;
    const f = document.createElementNS(NS, 'filter');
    f.setAttribute('id', id);
    f.setAttribute('x', '-70%'); f.setAttribute('y', '-70%');
    f.setAttribute('width', '240%'); f.setAttribute('height', '240%');
    const g = document.createElementNS(NS, 'feGaussianBlur');
    f.append(g); defs.append(f);
    const state = { v: 0 };
    const apply = () => {
      const v = Math.max(0, state.v);
      g.setAttribute('stdDeviation', axis === 'x' ? `${v} ${v * 0.08}` : `${v * 0.08} ${v}`);
      el.style.filter = v > 0.05 ? `url(#${id})` : 'none';
    };
    return { state, apply, done: () => { el.style.filter = 'none'; f.remove(); } };
  };
  // Tween de entrada com borrão: o elemento chega de `from` (px) e o borrão cai de `amount` a 0.
  const slam = (tl, el, { x = 0, y = 0, amount = 26, dur = BEAT * 1.6, at = 0, ease = 'expo.out' } = {}) => {
    const axis = Math.abs(x) >= Math.abs(y) ? 'x' : 'y';
    const b = mblur(el, axis);
    b.state.v = amount; b.apply();
    tl.fromTo(el, { x, y, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: dur, ease, immediateRender: true }, at);
    tl.to(b.state, { v: 0, duration: dur * 0.8, ease: 'power3.out', onUpdate: b.apply, onComplete: b.done }, at);
  };

  // Tira os elementos do sistema de entrada do app.js, para o GSAP controlar sozinho.
  const own = els => els.filter(Boolean).forEach(el => {
    el.classList.remove('entrance-item');
    el.style.transition = 'none';
  });

  // Divide um título em palavras (mesmo formato do app.js: span.reveal-word).
  const splitWords = el => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(part => {
        if (!part.trim()) { frag.append(document.createTextNode(part)); return; }
        const w = document.createElement('span');
        w.className = 'reveal-word'; w.textContent = part; frag.append(w);
      });
      node.replaceWith(frag);
    });
  };

  /* ---------- HERO: abertura ---------- */
  const hero = $('.hero');
  if (hero) {
    const copy = $('.hero-copy', hero);
    const media = $('.hero-media', hero);
    const eyebrow = $('.eyebrow', copy);
    const title = $('.hero-title', copy);
    if (title && !$('.reveal-word', title)) splitWords(title); // app.js não dividiu (menos movimento ligado)
    const words = title ? $$('.reveal-word', title) : [];
    const sub = $('.hero-sub', copy);
    const actions = $('.hero-actions', copy);
    const btns = actions ? $$('.btn', actions) : [];
    const shots = media ? $$('.hero-video', media) : [];
    const tag = $('.hero-date', media);
    const credit = $('.hero-credit', media);

    own([eyebrow, title, sub, actions, ...words, ...btns]);
    if (title) title.classList.add('words-visible');

    // Blocos verde e azul que atravessam a foto (de baixo para cima)
    const faders = ['var(--g)', 'var(--b)'].map(color => {
      const d = document.createElement('div');
      d.className = 'mx-fader'; d.setAttribute('aria-hidden', 'true');
      d.style.background = color;
      media && media.append(d);
      return d;
    });

    const late = performance.now() > 2200; // rede lenta: não faz o visitante esperar de novo
    const tl = gsap.timeline({ defaults: { overwrite: 'auto' }, onComplete: () => body.classList.add('motion-hero-done') });
    body.classList.add('motion-on');

    if (late) {
      gsap.set([eyebrow, sub, actions, ...words, ...btns], { opacity: 1, x: 0, y: 0 });
      faders.forEach(f => f.remove());
    } else {
      // câmera: a foto nasce perto e recua
      tl.fromTo(shots, { scale: 1.16 }, { scale: 1, duration: BEAT * 5, ease: 'power3.out' }, 0);
      faders.forEach((f, i) => {
        tl.fromTo(f, { yPercent: 100 }, { yPercent: -100, duration: BEAT * 1.5, ease: 'power3.inOut' }, i * 0.09);
      });
      tl.add(() => faders.forEach(f => f.remove()), BEAT * 2);

      slam(tl, eyebrow, { x: -60, amount: 18, at: BEAT * 0.5 });
      words.forEach((w, i) => slam(tl, w, { x: 140, amount: 32, at: BEAT * (1 + i * 0.5) }));
      const afterTitle = BEAT * (1.6 + words.length * 0.5);
      tl.fromTo(sub, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: BEAT * 1.6, ease: 'power3.out', immediateRender: true }, afterTitle);
      tl.set(actions, { opacity: 1 }, 0);
      tl.fromTo(btns, { y: 22, opacity: 0, scale: 0.94 }, { y: 0, opacity: 1, scale: 1, duration: BEAT * 1.2, ease: 'back.out(1.7)', stagger: BEAT / 4, immediateRender: true }, afterTitle + BEAT * 0.5);
      tl.fromTo([tag, credit].filter(Boolean), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: BEAT * 1.4, ease: 'power2.out', stagger: BEAT / 2, immediateRender: true }, BEAT * 1.5);
    }

    // rolagem: a câmera continua andando quando o hero sai da tela
    const st = { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 };
    if (media) gsap.to(media, { yPercent: 10, ease: 'none', scrollTrigger: st });
    if (copy) gsap.to(copy, { y: -70, ease: 'none', scrollTrigger: { ...st } });
  }

  /* ---------- Festas do fim de semana: cartões entram como dois decks se encontrando ---------- */
  $$('.wk-card').forEach(card => {
    const fromLeft = card.classList.contains('wk-left');
    gsap.fromTo(card,
      { x: fromLeft ? -90 : 90, rotationY: fromLeft ? 16 : -16, opacity: 0, transformPerspective: 1200 },
      { x: 0, rotationY: 0, opacity: 1, duration: BEAT * 2.4, ease: 'expo.out', clearProps: 'transform',
        scrollTrigger: { trigger: card, start: 'top 85%', once: true } });
  });

  /* ---------- Objetivo da BRB: cada frase bate no tempo e o destaque é sublinhado em verde ---------- */
  const list = $('.fq2-l');
  if (list) {
    const items = $$('li', list);
    const marks = $$('b', list);
    marks.forEach(m => m.classList.add('mx-mark'));
    const tl = gsap.timeline({ scrollTrigger: { trigger: list, start: 'top 80%', once: true } });
    items.forEach((li, i) => slam(tl, li, { x: -70, amount: 22, at: i * BEAT * 0.75 }));
    marks.forEach((m, i) => tl.to(m, { backgroundSize: '100% 100%', duration: BEAT, ease: 'power2.out' }, i * BEAT * 0.75 + BEAT));
  }

  /* ---------- Intermediação: os passos sobem em sequência ---------- */
  const steps = $$('.tp-home-steps li');
  if (steps.length) {
    const tl = gsap.timeline({ scrollTrigger: { trigger: steps[0].parentElement, start: 'top 82%', once: true } });
    steps.forEach((li, i) => {
      slam(tl, li, { y: 50, amount: 16, at: i * BEAT * 0.75, dur: BEAT * 1.8 });
      const n = $('b', li);
      if (n) tl.fromTo(n, { scale: 1.6, opacity: 0 }, { scale: 1, opacity: 1, duration: BEAT, ease: 'back.out(2.2)', immediateRender: true }, i * BEAT * 0.75 + BEAT * 0.3);
    });
  }

  /* ---------- Spotted: fotos jogadas na mesa, uma por batida ---------- */
  const grid = $('.sp-home-grid');
  if (grid) {
    const cards = $$('.sp-home-card', grid);
    const tilt = [-9, 7, -6, 10];
    gsap.fromTo(cards,
      { y: -140, rotation: i => tilt[i % tilt.length], scale: 1.08, opacity: 0 },
      { y: 0, rotation: 0, scale: 1, opacity: 1, duration: BEAT * 1.8, ease: 'back.out(1.4)', stagger: BEAT / 2, clearProps: 'transform',
        scrollTrigger: { trigger: grid, start: 'top 82%', once: true } });
  }

  /* ---------- Onde é o after: a foto flutua contra a rolagem ---------- */
  const photo = $('.final-photo');
  if (photo) {
    gsap.fromTo(photo, { y: 70, rotation: -3 }, { y: -50, rotation: 2, ease: 'none',
      scrollTrigger: { trigger: photo.closest('section') || photo, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
  }

  /* ---------- BB Network: o cartão gira devagar conforme a rolagem ---------- */
  const club = $('.club-card-wrap');
  if (club) {
    gsap.fromTo(club, { rotationY: -20, rotationX: 7, transformPerspective: 1400 }, { rotationY: 12, rotationX: -4, ease: 'none',
      scrollTrigger: { trigger: club, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
  }

  // Fotos e fontes carregam depois: recalcula os gatilhos quando a página termina.
  addEventListener('load', () => window.ScrollTrigger.refresh(), { once: true });
})();
