/* Vitrine da loja: carrossel de destaques (com vídeo), filtro Todas / Masculino / Feminino / Cropped,
   compra direto no card (tamanho + Comprar), barra "monte seu set" com as promoções e line-up de frases. */
(()=>{
  const root=document.querySelector('.bbs');if(!root)return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const money=c=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(c/100);

  /* carrossel */
  const hero=root.querySelector('.bbs-hero');
  if(hero){const slides=[...hero.querySelectorAll('.bbs-slide')],dots=[...hero.querySelectorAll('[data-dot]')];let i=0,t;
    const video=hero.querySelector('.bbs-slide-video video'),toggle=hero.querySelector('.bbs-video-toggle');
    const setVideo=on=>{if(!video)return;if(on){video.preload='auto';video.play().catch(()=>{})}else video.pause()};
    if(video){video.addEventListener('play',()=>{toggle.setAttribute('aria-pressed','true');toggle.firstChild.textContent='Pausar o vídeo'});
      video.addEventListener('pause',()=>{toggle.setAttribute('aria-pressed','false');toggle.firstChild.textContent='Tocar o vídeo'});
      toggle.addEventListener('click',()=>{clearInterval(t);video.paused?setVideo(true):setVideo(false)});}
    const go=n=>{i=(n+slides.length)%slides.length;slides.forEach((s,k)=>{s.classList.toggle('is-on',k===i);s.toggleAttribute('inert',k!==i)});dots.forEach((d,k)=>k===i?d.setAttribute('aria-current','true'):d.removeAttribute('aria-current'));
      setVideo(!reduce&&slides[i].classList.contains('bbs-slide-video'))};
    const play=()=>{clearInterval(t);if(!reduce&&slides.length>1)t=setInterval(()=>go(i+1),slides[i]?.classList.contains('bbs-slide-video')?9000:6000)};
    dots.forEach((d,k)=>d.addEventListener('click',()=>{go(k);play()}));
    hero.querySelectorAll('[data-step]').forEach(b=>b.addEventListener('click',()=>{go(i+Number(b.dataset.step));play()}));
    hero.addEventListener('pointerenter',()=>clearInterval(t));hero.addEventListener('pointerleave',play);
    hero.addEventListener('focusin',()=>clearInterval(t));
    let x0=null;hero.addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});
    hero.addEventListener('touchend',e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>40){go(i+(dx<0?1:-1));play()}x0=null});
    go(0);play();}

  /* cor do card: a bolinha troca a foto da peça e a do modelo (no filtro Feminino, a modelo).
     Passar o mouse mostra a cor; clicar escolhe, e a compra e o link do produto seguem a cor escolhida. */
  const fotosDe=c=>{try{return JSON.parse(c.dataset.fotos||'{}')}catch{return {}}};
  const paint=(c,cor=c.dataset.cor||'preta')=>{const f=fotosDe(c)[cor];if(!f)return;
    const main=c.querySelector('.bbs-card-main'),alt=c.querySelector('.bbs-card-alt');
    const fem=(root.dataset.filter||'').split('-').includes('feminino');
    if(f.p)main.src=f.p;const m=(fem&&f.m)||f.h;if(m)alt.src=m};
  const NOMES={preta:'preta','off-white':'off-white',cinza:'grafite'};
  const choose=(c,cor)=>{c.dataset.cor=cor;c.querySelectorAll('.bbs-dot').forEach(d=>d.setAttribute('aria-pressed',String(d.dataset.cor===cor)));paint(c);
    const nome=c.querySelector(`.bbs-dot[data-cor="${cor}"]`)?.getAttribute('aria-label')?.toLowerCase()||NOMES[cor];
    c.querySelector('.bbs-card-main').alt=`${c.dataset.nome}, ${c.dataset.tipo==='cropped'?'cropped':'camiseta oversized'} ${nome}, estampa nas costas`;
    c.querySelectorAll('a[href^="/loja/"]').forEach(a=>{const u=new URL(a.href);cor==='preta'?u.searchParams.delete('cor'):u.searchParams.set('cor',cor);a.href=u.pathname+u.search})};
  root.querySelectorAll('.bbs-card').forEach(c=>c.querySelectorAll('.bbs-dot').forEach(d=>{
    d.addEventListener('pointerenter',()=>paint(c,d.dataset.cor));
    d.addEventListener('pointerleave',()=>paint(c));
    d.addEventListener('focus',()=>paint(c,d.dataset.cor));d.addEventListener('blur',()=>paint(c));
    d.addEventListener('click',()=>choose(c,d.dataset.cor))}));

  /* os dois lados da pista: o botão troca o tema (html[data-lado]) e a cor de todas as peças que têm aquela cor */
  const ladoBtns=[...root.querySelectorAll('.bbs-lados-sw [data-lado]')],LADO_COR={noite:'preta',sol:'cinza',dia:'off-white'};
  const vesteLado=lado=>{document.documentElement.dataset.lado=lado;ladoBtns.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lado===lado)));
    root.querySelectorAll('.bbs-card').forEach(c=>{const cor=LADO_COR[lado];if(c.querySelector('.bbs-dot[data-cor="'+cor+'"]'))choose(c,cor);else if(c.querySelector('.bbs-dot[data-cor="preta"]'))choose(c,'preta')})};
  ladoBtns.forEach(b=>b.addEventListener('click',()=>{const lado=b.dataset.lado,d=document.documentElement;
    try{localStorage.setItem('brb-lado',lado)}catch{}
    if(d.dataset.lado===lado||reduce||!document.startViewTransition)return vesteLado(lado);
    const r=b.getBoundingClientRect();d.style.setProperty('--lado-x',Math.round(r.left+r.width/2)+'px');d.style.setProperty('--lado-y',Math.round(r.top+r.height/2)+'px');
    d.classList.add('lado-vt');document.startViewTransition(()=>vesteLado(lado)).finished.finally(()=>d.classList.remove('lado-vt'))}));
  if(ladoBtns.length)vesteLado(LADO_COR[document.documentElement.dataset.lado]?document.documentElement.dataset.lado:'noite');

  /* filtro */
  const cards=[...root.querySelectorAll('.bbs-card')],tabs=[...root.querySelectorAll('.bbs-tabs button')],count=root.querySelector('[data-count]');
  const apply=f=>{let n=0;const want=f.split('-');root.dataset.filter=f;cards.forEach(c=>{const have=c.dataset.cat.split(' ');const on=f==='todas'||want.every(t=>have.includes(t));c.hidden=!on;if(on)n++;
      paint(c)});
    tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.f===f||(!tabs.some(t=>t.dataset.f===f)&&b.dataset.f===want[0]))));if(count)count.textContent=n;root.querySelectorAll('.bbs-drop').forEach(d=>d.hidden=!d.querySelector('.bbs-card:not([hidden])'))};
  tabs.forEach(b=>b.addEventListener('click',()=>{apply(b.dataset.f);const u=new URL(location);b.dataset.f==='todas'?u.searchParams.delete('ver'):u.searchParams.set('ver',b.dataset.f);history.replaceState(null,'',u)}));
  apply(new URLSearchParams(location.search).get('ver')||root.dataset.filter||'todas');

  /* menu do topo: abre um painel por categoria; na /loja, os links filtram sem recarregar */
  const catBtns=[...document.querySelectorAll('.bbs-cat')];
  const closeAll=except=>catBtns.forEach(b=>{if(b===except)return;b.setAttribute('aria-expanded','false');document.getElementById(b.getAttribute('aria-controls')).hidden=true});
  catBtns.forEach(b=>{const panel=document.getElementById(b.getAttribute('aria-controls'));
    b.addEventListener('click',()=>{if(Date.now()-(+b.dataset.hoverAt||0)<700)return;const open=b.getAttribute('aria-expanded')!=='true';closeAll(b);b.setAttribute('aria-expanded',String(open));panel.hidden=!open});
    if(matchMedia('(hover:hover) and (pointer:fine)').matches){const li=b.parentElement;let tm;
      li.addEventListener('pointerenter',()=>{clearTimeout(tm);if(b.getAttribute('aria-expanded')!=='true')b.dataset.hoverAt=Date.now();closeAll(b);b.setAttribute('aria-expanded','true');panel.hidden=false});
      li.addEventListener('pointerleave',()=>{tm=setTimeout(()=>{b.setAttribute('aria-expanded','false');panel.hidden=true},180)})}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){const open=catBtns.find(b=>b.getAttribute('aria-expanded')==='true');closeAll();open?.focus()}});
  document.addEventListener('click',e=>{if(!e.target.closest('.bbs-cats'))closeAll()});
  const onLoja=location.pathname.replace(/\/$/,'')==='/loja';
  document.querySelectorAll('a[data-ver]').forEach(a=>a.addEventListener('click',e=>{if(!onLoja)return;e.preventDefault();closeAll();const f=a.dataset.ver;apply(f);
    const u=new URL(location);u.searchParams.set('ver',f);u.hash='';history.replaceState(null,'',u);root.querySelector('#vitrine')?.scrollIntoView({behavior:reduce?'auto':'smooth'})}));

  /* sacola (mesmo formato do commerce.js) */
  const CART='brb-cart-v1';
  const readCart=()=>{try{const v=JSON.parse(localStorage.getItem(CART)||'[]');return Array.isArray(v)?v:[]}catch{return []}};
  const saveCart=items=>{try{localStorage.setItem(CART,JSON.stringify(items));return true}catch{return false}};
  const promos=(()=>{try{return JSON.parse(root.querySelector('[data-promos]')?.dataset.promos||'[]')}catch{return []}})();
  const prices=Object.fromEntries(cards.map(c=>[c.dataset.id,Number(c.dataset.price)||0]));
  const unit=id=>prices[id]||(/cropped/.test(id)?3990:14990);
  const discount=n=>{let best=0;if(promos.includes('segunda-50'))best=Math.max(best,Math.floor(n/2)*7495);if(promos.includes('tres-por-349'))best=Math.max(best,Math.floor(n/3)*9980);return best};

  /* compra direto no card: escolhe o tamanho, Comprar põe na sacola na cor escolhida nas bolinhas */
  cards.forEach(card=>{
    const sizes=[...card.querySelectorAll('[data-size]')],buy=card.querySelector('.bbs-buy');
    sizes.forEach(b=>b.addEventListener('click',()=>{sizes.forEach(o=>o.setAttribute('aria-pressed',String(o===b&&o.getAttribute('aria-pressed')!=='true')));
      const s=sizes.find(o=>o.getAttribute('aria-pressed')==='true');buy.textContent=s?'Pôr na sacola · '+s.dataset.size:'Comprar';card.classList.toggle('has-size',!!s)}));
    buy.addEventListener('click',e=>{const s=sizes.find(o=>o.getAttribute('aria-pressed')==='true');if(!s)return;e.preventDefault();
      const id=card.dataset.id,color=card.dataset.cor||'preta',size=s.dataset.size,items=readCart(),line=items.find(x=>x.id===id&&x.size===size&&(x.color??'preta')===color);
      if(line){if(line.quantity>=5){buy.textContent='Máximo de 5';return}line.quantity++}else items.push({id,size,color,quantity:1});
      if(!saveCart(items)){location.href=buy.href;return}
      window.brbShopMetric?.('AddToCart',{content_ids:[id],content_type:'product'});
      buy.textContent='Na sacola ✓';card.classList.add('is-added');setTimeout(()=>{card.classList.remove('is-added');buy.textContent='Pôr na sacola · '+size},2200);
      refresh(true)});
  });

  /* barra "monte seu set" */
  const thumbs=Object.fromEntries(cards.map(c=>[c.dataset.id,c.dataset.thumb]));
  const bar=document.createElement('aside');bar.className='bbs-set';bar.setAttribute('aria-label','Seu set');
  bar.innerHTML='<div class="bbs-set-slots" aria-hidden="true"><i></i><i></i><i></i></div><p class="bbs-set-msg" aria-live="polite"></p><p class="bbs-set-total"></p><a class="bbs-set-go" href="/sacola">Ver sacola</a>';
  root.append(bar);
  const refresh=(pulse=false)=>{
    const items=readCart().filter(x=>x&&typeof x.id==='string'&&Number.isInteger(x.quantity)&&x.quantity>0);
    const units=[];items.forEach(x=>{for(let q=0;q<x.quantity;q++)units.push(x.id)});
    const over=units.filter(id=>!/cropped/.test(id)),n=over.length,gross=units.reduce((s,id)=>s+unit(id),0),off=discount(n);
    document.querySelectorAll('[data-cart-count]').forEach(el=>el.textContent=String(units.length));
    bar.querySelectorAll('.bbs-set-slots i').forEach((slot,k)=>{const id=over[k];slot.style.backgroundImage=id&&thumbs[id]?`url("${thumbs[id]}")`:'';slot.classList.toggle('is-full',!!id)});
    const msg=n===0?(units.length?'Agora monte seu set: a 2ª oversized sai com 50%.':'Monte seu set: a 2ª oversized sai com 50%.')
      :n===1?'Mais 1 oversized e ela sai com <b>50% off</b>.'
      :n===2?'2ª com 50% garantida. Mais 1 e as 3 saem por <b>R$ 349,90</b>.'
      :n===3?'Set fechado: <b>3 por R$ 349,90</b>.':'Desconto de <b>'+money(off)+'</b> no seu set.';
    bar.querySelector('.bbs-set-msg').innerHTML=promos.length?msg:'';
    bar.querySelector('.bbs-set-total').innerHTML=units.length?(off?`<s>${money(gross)}</s> `:'')+`<b>${money(gross-off)}</b>`:'';
    bar.classList.toggle('has-items',units.length>0);bar.dataset.n=Math.min(n,3);
    if(pulse&&!reduce){bar.classList.remove('is-pulse');void bar.offsetWidth;bar.classList.add('is-pulse')}
  };
  refresh();addEventListener('storage',e=>{if(e.key===CART)refresh()});
  /* a barra aparece depois que o banner sai da tela */
  if(hero&&'IntersectionObserver' in window)new IntersectionObserver(([e])=>bar.classList.toggle('is-shown',e.intersectionRatio<.35),{threshold:[0,.35,.7]}).observe(hero);else bar.classList.add('is-shown');

  /* line-up: ao passar o mouse numa frase, a foto da peça aparece junto */
  const lineup=root.querySelector('.bbs-lineup'),peek=lineup?.querySelector('.bbs-lineup-peek');
  if(lineup&&peek&&matchMedia('(hover:hover) and (pointer:fine)').matches){
    lineup.querySelectorAll('[data-photo]').forEach(a=>{a.addEventListener('pointerenter',()=>{peek.src=a.dataset.photo;peek.hidden=false});a.addEventListener('pointerleave',()=>{peek.hidden=true})});
    lineup.addEventListener('pointermove',e=>{const r=lineup.getBoundingClientRect();peek.style.transform=`translate(${e.clientX-r.left+24}px,${e.clientY-r.top-120}px) rotate(-3deg)`});
  }
})();
