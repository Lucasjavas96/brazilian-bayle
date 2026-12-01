/* Vitrine da loja: carrossel de destaques e filtro Todas / Masculino / Feminino / Cropped. */
(()=>{
  const root=document.querySelector('.bbs');if(!root)return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* carrossel */
  const hero=root.querySelector('.bbs-hero');
  if(hero){const slides=[...hero.querySelectorAll('.bbs-slide')],dots=[...hero.querySelectorAll('.bbs-dots button')];let i=0,t;
    const go=n=>{i=(n+slides.length)%slides.length;slides.forEach((s,k)=>{s.classList.toggle('is-on',k===i);s.toggleAttribute('inert',k!==i)});dots.forEach((d,k)=>k===i?d.setAttribute('aria-current','true'):d.removeAttribute('aria-current'))};
    const play=()=>{clearInterval(t);if(!reduce&&slides.length>1)t=setInterval(()=>go(i+1),6000)};
    dots.forEach((d,k)=>d.addEventListener('click',()=>{go(k);play()}));
    hero.addEventListener('pointerenter',()=>clearInterval(t));hero.addEventListener('pointerleave',play);
    hero.addEventListener('focusin',()=>clearInterval(t));
    let x0=null;hero.addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});
    hero.addEventListener('touchend',e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>40){go(i+(dx<0?1:-1));play()}x0=null});
    go(0);play();}
  /* filtro */
  const cards=[...root.querySelectorAll('.bbs-card')],tabs=[...root.querySelectorAll('.bbs-tabs button')],count=root.querySelector('[data-count]');
  const apply=f=>{let n=0;cards.forEach(c=>{const on=f==='todas'||c.dataset.cat.split(' ').includes(f);c.hidden=!on;if(on)n++;
      const img=c.querySelector('.bbs-card-main'),alt=c.querySelector('.bbs-card-alt');
      if(img.dataset.fem){img.dataset.homem??=img.src;alt.dataset.homem??=alt.src;const fem=f==='feminino';img.src=fem?img.dataset.fem:img.dataset.homem;alt.src=fem?img.dataset.femAlt:alt.dataset.homem}});
    tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.f===f)));if(count)count.textContent=n;root.dataset.filter=f};
  tabs.forEach(b=>b.addEventListener('click',()=>{apply(b.dataset.f);const u=new URL(location);b.dataset.f==='todas'?u.searchParams.delete('ver'):u.searchParams.set('ver',b.dataset.f);history.replaceState(null,'',u)}));
  apply(new URLSearchParams(location.search).get('ver')||root.dataset.filter||'todas');
})();
