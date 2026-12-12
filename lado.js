/* Os dois lados da pista: define o lado da página antes da primeira pintura.
   Vitrine: o lado que a pessoa escolheu ou, na primeira visita, a hora do relógio dela
   (5h às 7h nascer do sol, 7h às 18h dia, o resto noite). Produto: a cor que veio no link. */
(function(){
 var d=document.documentElement,l=null;
 try{
  if(/^\/loja\/./.test(location.pathname)){
   var q=new URLSearchParams(location.search),c=(q.get('cor')||'')+' '+(q.get('variante')||'');
   l=/off-white/.test(c)?'dia':/cinza|grafite/.test(c)?'sol':'noite';
  }else{
   l=localStorage.getItem('brb-lado');
   if(!/^(noite|sol|dia)$/.test(l||'')){var h=new Date().getHours();l=h>=7&&h<18?'dia':h>=5&&h<7?'sol':'noite';}
  }
 }catch(e){}
 d.setAttribute('data-lado',l||'noite');
})();
