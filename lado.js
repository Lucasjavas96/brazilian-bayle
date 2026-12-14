/* Os dois lados da pista: noite, nascer do sol e dia são o clima do site (html[data-lado]).
   Vale o que a pessoa escolheu (brb-lado) ou, na primeira visita, a hora do relógio dela
   (5h às 7h nascer do sol, 7h às 18h dia, o resto noite). Nunca mexe na cor das peças.
   Roda antes da primeira pintura e liga qualquer <button data-lado> da página. */
(function(){
 var d=document.documentElement,l=null;
 try{l=localStorage.getItem('brb-lado');}catch(e){/* armazenamento bloqueado: segue pelo relógio */}
 /* loja simples (14/12): o clima fica fixo na noite, sem seletor; os botões data-lado saíram das páginas */
 l='noite';
 d.setAttribute('data-lado',l);
 document.addEventListener('DOMContentLoaded',function(){
  var btns=[].slice.call(document.querySelectorAll('button[data-lado]'));
  var veste=function(lado){d.setAttribute('data-lado',lado);btns.forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-lado')===lado));});};
  veste(l);
  btns.forEach(function(b){b.addEventListener('click',function(){
   var lado=b.getAttribute('data-lado');
   try{localStorage.setItem('brb-lado',lado);}catch(e){/* sem armazenamento: vale só nesta página */}
   if(d.getAttribute('data-lado')===lado||!document.startViewTransition||matchMedia('(prefers-reduced-motion: reduce)').matches)return veste(lado);
   /* o clima novo abre em círculo a partir do botão */
   var r=b.getBoundingClientRect(),fim=function(){d.classList.remove('lado-vt');};
   d.style.setProperty('--lado-x',Math.round(r.left+r.width/2)+'px');d.style.setProperty('--lado-y',Math.round(r.top+r.height/2)+'px');
   d.classList.add('lado-vt');document.startViewTransition(function(){veste(lado);}).finished.then(fim,fim);
  });});
 });
})();
