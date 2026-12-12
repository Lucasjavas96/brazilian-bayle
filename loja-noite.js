/* A noite da loja (/loja e /loja-feminina): a vitrine de sempre, com clima de pista.
   - Vídeos de ambiente (porta da pista, categorias, nascer do sol): só o pôster vem no HTML; o vídeo é
     baixado quando entra na tela. Com "reduzir movimento" ligado no aparelho, nada toca sozinho:
     só depois que a pessoa liga o som.
   - Relógio da noite no topo: rolar a página vai das 23:00 (porta) às 05:46 (nascer do sol),
     passando pelo horário de cada coleção.
   A /pista (pista.js) é outra coisa: a página em que se anda no meio da galera.
   - Som: usa a música do site (music.js). Na porta ela toca abafada, como do lado de fora, e abre
     quando a grade de camisetas entra na tela. As barrinhas acompanham a música de verdade.
   - Pôr na sacola solta um "drop": luz no card e um impacto no som, se ele estiver ligado.
   Nada aqui mexe em preço, sacola ou checkout. */
(()=>{
  const root=document.querySelector('.bbs');if(!root)return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small=matchMedia('(max-width:700px)');
  const saver=!!(navigator.connection&&navigator.connection.saveData);
  const sndBtn=document.getElementById('site-snd'),aud=document.getElementById('site-aud');
  const iOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  let live=false;                                  /* som ligado */
  const motion=()=>live||(!reduce&&!saver);        /* pode animar e tocar vídeo? */
  const applyMotion=()=>root.classList.toggle('is-motion',motion());

  /* ---------- vídeos de ambiente ---------- */
  const vids=[...root.querySelectorAll('video.bbs-amb')],seen=new Set();
  const slideOn=v=>{const s=v.closest('.bbs-slide');return !s||s.classList.contains('is-on')};
  let ready=document.readyState==='complete';      /* vídeo só depois da página carregar: não disputa com fotos e fontes */
  const syncVideos=()=>vids.forEach(v=>{
    const src=small.matches?v.dataset.m:v.dataset.d;if(!src)return;
    const want=ready&&motion()&&seen.has(v)&&slideOn(v)&&!document.hidden;
    if(want){if(!v.getAttribute('src'))v.src=src;if(v.paused)v.play().catch(()=>{})}
    else if(!v.paused)v.pause()});
  if(!ready)addEventListener('load',()=>{ready=true;syncVideos()});
  vids.forEach(v=>v.addEventListener('playing',()=>v.classList.add('is-playing')));
  if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?seen.add(e.target):seen.delete(e.target));syncVideos()},{rootMargin:'120px'});vids.forEach(v=>io.observe(v))}
  root.querySelector('.bbs-hero')?.addEventListener('brb:slide',syncVideos);
  document.addEventListener('visibilitychange',syncVideos);

  /* ---------- relógio da noite ---------- */
  const tools=root.querySelector('.bbs-tools');
  const hud=document.createElement('div');hud.className='bbs-hud';
  hud.innerHTML='<button type="button" class="bbs-hud-snd" data-som aria-pressed="false" aria-label="Ligar o som da pista" title="Som da pista"><span class="bbs-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span></button><p class="bbs-hud-read" aria-hidden="true"><b class="bbs-hud-time">23:00</b><span class="bbs-hud-where">Na porta</span></p>';
  if(tools){tools.prepend(hud);document.body.classList.add('has-hud')}
  const timeEl=hud.querySelector('.bbs-hud-time'),whereEl=hud.querySelector('.bbs-hud-where');
  /* âncoras vêm do HTML (data-noite = minutos depois das 23:00): porta, cada coleção, line-up, nascer do sol */
  const all=[...root.querySelectorAll('[data-noite]')].map(e=>[e.closest('.bbs-hero')||e,Number(e.dataset.noite)||0,e.dataset.noiteNome||'']);
  let marks=[],tops=[],flashUntil=0;
  /* coleção escondida pelo filtro sai da conta */
  const measure=()=>{marks=all.filter(m=>m[0].offsetParent!==null||getComputedStyle(m[0]).position==='fixed');tops=marks.map(m=>m[0].getBoundingClientRect().top+scrollY)};
  const hhmm=min=>{const t=(23*60+Math.round(min))%1440;return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')};
  let openness=0;                                  /* 0 = na porta (som abafado), 1 = dentro da pista */
  const tick=()=>{
    if(!tops.length)return;
    const ref=scrollY+innerHeight*.3;let k=0;while(k<tops.length-1&&ref>=tops[k+1])k++;
    const a=tops[k],b=tops[k+1],min=b==null?marks[k][1]:marks[k][1]+(marks[k+1][1]-marks[k][1])*Math.min(1,Math.max(0,(ref-a)/(b-a)));
    timeEl.textContent=hhmm(scrollY<4?0:min);
    if(Date.now()>flashUntil)whereEl.textContent=marks[k][2];
    const pista=tops[1]??tops[0]+innerHeight;
    const x=Math.min(1,Math.max(0,scrollY/Math.max(1,pista-innerHeight*.55)));
    openness=x*x*(3-2*x);setCutoff()};
  let raf=0;const onScroll=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;tick()})};
  addEventListener('scroll',onScroll,{passive:true});
  addEventListener('resize',()=>{measure();onScroll()});addEventListener('load',()=>{measure();tick()});
  if('ResizeObserver' in window)new ResizeObserver(()=>{measure();onScroll()}).observe(root);

  /* ---------- som: filtro da porta, barrinhas e batida ---------- */
  let ctx=null,filter=null,an=null,bins=null,wired=false,slow=0,lastKick=0,looping=false;
  const eqs=()=>root.querySelectorAll('.bbs-eq');
  function setCutoff(){if(!filter||!ctx)return;const f=420*Math.pow(18000/420,openness);try{filter.frequency.setTargetAtTime(f,ctx.currentTime,.12)}catch{}}
  const wire=()=>{
    if(wired||!ctx||ctx.state!=='running')return;
    try{const src=ctx.createMediaElementSource(aud);filter=ctx.createBiquadFilter();filter.type='lowpass';filter.Q.value=.8;filter.frequency.value=420*Math.pow(18000/420,openness);
      an=ctx.createAnalyser();an.fftSize=512;an.smoothingTimeConstant=.7;bins=new Uint8Array(an.frequencyBinCount);
      src.connect(filter);filter.connect(an);an.connect(ctx.destination);wired=true;root.classList.add('has-graph');loop()}catch{}};
  /* precisa nascer dentro de um clique/toque; no iPhone a música segue pelo caminho normal, sem filtro */
  const ensureAudio=()=>{
    if(!aud||iOS)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    if(!ctx){try{ctx=new AC()}catch{ctx=null;return}}
    if(ctx.state!=='running')ctx.resume().then(wire,()=>{});
    wire()};
  const band=(a,b)=>{let s=0;for(let i=a;i<b;i++)s+=bins[i];return s/((b-a)*255)};
  function loop(){
    if(looping)return;looping=true;
    const step=()=>{
      if(!live||!wired||document.hidden){looping=false;eqs().forEach(e=>[...e.children].forEach(i=>i.style.removeProperty('--v')));return}
      an.getByteFrequencyData(bins);
      const v=[band(1,4),band(4,12),band(12,40),band(40,110)];
      eqs().forEach(e=>[...e.children].forEach((i,k)=>i.style.setProperty('--v',(.18+Math.min(1,v[k]*1.25)*.82).toFixed(2))));
      const e=band(0,3),now=performance.now();slow+=(e-slow)*.06;
      if(e>.45&&e>slow*1.12&&now-lastKick>220){lastKick=now;root.classList.add('is-kick');setTimeout(()=>root.classList.remove('is-kick'),90)}
      requestAnimationFrame(step)};
    requestAnimationFrame(step)}

  /* estado do som = estado do botão do music.js */
  const hint=root.querySelector('.bbs-pista-hint');
  const setLive=on=>{live=on;root.classList.toggle('is-live',on);applyMotion();
    root.querySelectorAll('[data-som]').forEach(b=>{b.setAttribute('aria-pressed',String(on));const l=b.querySelector('[data-som-label]');
      if(l)l.textContent=on?'Desligar o som':(reduce||saver?'Ligar som e vídeo':'Ligar o som');else b.setAttribute('aria-label',on?'Desligar o som da pista':'Ligar o som da pista')});
    if(hint)hint.hidden=!(on&&wired&&openness<.6);
    if(on&&wired)loop();syncVideos()};
  if(sndBtn&&aud){
    root.querySelectorAll('[data-som]').forEach(b=>{b.hidden=false;b.addEventListener('click',()=>{if(!live)ensureAudio();sndBtn.click();setTimeout(()=>{if(hint)hint.hidden=!(live&&wired&&openness<.6)},400)})});
    new MutationObserver(()=>setLive(sndBtn.getAttribute('aria-pressed')==='true')).observe(sndBtn,{attributes:true,attributeFilter:['aria-pressed']});
    /* música já vinha ligada de outra página: o primeiro toque liga também o filtro e as barrinhas */
    let was=false;try{was=localStorage.getItem('bayle-musica')==='1'}catch{}
    if(was){const first=()=>{removeEventListener('pointerdown',first,true);removeEventListener('keydown',first,true);ensureAudio()};addEventListener('pointerdown',first,true);addEventListener('keydown',first,true)}
    document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ctx&&ctx.state!=='running')ctx.resume().catch(()=>{});if(!document.hidden&&live&&wired)loop()});
  }else hud.querySelector('.bbs-hud-snd').hidden=true;
  setLive(sndBtn?.getAttribute('aria-pressed')==='true');

  /* ---------- luz: holofote segue o mouse na pista principal ---------- */
  const shop=root.querySelector('.bbs-shop');
  if(shop&&matchMedia('(hover:hover) and (pointer:fine)').matches){let pm=0,ex=0,ey=0;
    shop.addEventListener('pointermove',e=>{ex=e.clientX;ey=e.clientY;if(pm||!motion())return;pm=requestAnimationFrame(()=>{pm=0;const r=shop.getBoundingClientRect();shop.style.setProperty('--mx',(ex-r.left)+'px');shop.style.setProperty('--my',(ey-r.top)+'px')})});
    shop.addEventListener('pointerenter',()=>shop.classList.add('is-spot'));shop.addEventListener('pointerleave',()=>shop.classList.remove('is-spot'))}

  /* ---------- drop: peça entrou na sacola ---------- */
  const impact=()=>{if(!live||!wired||!ctx||ctx.state!=='running')return;
    try{const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(38,t+.5);
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.5,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+.7);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.75);
      const len=Math.floor(ctx.sampleRate*.9),buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.4);
      const n=ctx.createBufferSource(),hp=ctx.createBiquadFilter(),ng=ctx.createGain();n.buffer=buf;hp.type='highpass';hp.frequency.value=5200;ng.gain.value=.16;n.connect(hp);hp.connect(ng);ng.connect(ctx.destination);n.start(t)}catch{}};
  const sunCta=root.querySelector('[data-sun-cta]');
  const cartCount=()=>{try{const v=JSON.parse(localStorage.getItem('brb-cart-v1')||'[]');return Array.isArray(v)?v.reduce((s,x)=>s+(Number.isInteger(x?.quantity)&&x.quantity>0?x.quantity:0),0):0}catch{return 0}};
  const syncCta=()=>{if(!sunCta)return;const n=cartCount();sunCta.textContent=n?'Fechar meu set':(sunCta.dataset.vazio||'Ver a coleção');sunCta.setAttribute('href',n?'/sacola':'#vitrine')};
  syncCta();addEventListener('storage',syncCta);addEventListener('pageshow',syncCta);
  document.addEventListener('brb:add',e=>{syncCta();
    flashUntil=Date.now()+1800;whereEl.textContent='Entrou no set';setTimeout(tick,1850);
    hud.classList.remove('is-flash');void hud.offsetWidth;hud.classList.add('is-flash');
    const card=e.detail&&e.detail.card;
    if(card&&motion()){card.classList.remove('is-flash');void card.offsetWidth;card.classList.add('is-flash');setTimeout(()=>card.classList.remove('is-flash'),900);
      root.classList.add('is-dropflash');setTimeout(()=>root.classList.remove('is-dropflash'),520)}
    impact()});

  applyMotion();measure();tick();
})();
