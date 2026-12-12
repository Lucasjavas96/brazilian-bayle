/* Brazilian Bayle: cart + separate Mercado Pago payment screen. */
(() => {
 'use strict';
 const API='https://bereyocdqacudfvazdpa.supabase.co/functions/v1/brb-checkout';
 const CART='brb-cart-v1', ORDER='brb-checkout-order-v1', QUOTE='brb-quote-v1';
 const colors={preta:'Preta','off-white':'Off-white',cinza:'Grafite'};
 const croppedPhotos={'20-cropped-sorry':'sorry-i-only-date-djs','21-cropped-techno':'girls-just-wanna-have-techno','23-cropped-afterparty':'professional-afterparty-princess'};
 const thay8Photos={'12-thay8':'see-u-on-the-dance-floor-oversized-homem-preta.webp','12-thay8-preta-branca':'see-u-on-the-dance-floor-preta-estampa-branca.webp','12-thay8-off-white-preta':'see-u-on-the-dance-floor-off-white-estampa-preta.webp','12-thay8-grafite-branca':'see-u-on-the-dance-floor-grafite-estampa-branca-v2.webp'};
 const fixedColors={'16-thay9-branca':'preta','12-thay8':'preta','12-thay8-preta-branca':'preta','12-thay8-off-white-preta':'off-white','12-thay8-grafite-branca':'cinza','15-thay6-branca':'preta'};
 const variantPhoto=(id,color)=>id==='19-pica-pantera'?'/assets/shop/estudio-hotprint/pica-pantera-'+(color==='preta'?'oversized-homem-preta':color==='cinza'?'grafite-v2':'off-white-v2')+'.webp':id==='17-thay1'&&color==='cinza'?'/assets/shop/estudio-hotprint/nonverbal-grafite-v2.webp':id==='17-thay1'?'/assets/shop/estudio-hotprint/sorry-im-nonverbal-right-now-oversized-homem-'+color+'.webp':id==="16-thay9-branca"?"/assets/shop/bayle/16-thay9-preta-branca-v1.webp":id==='16-thay9'&&color==='preta'?'/assets/shop/bayle/16-thay9-preta-costas-v3.webp':id==='16-thay9'&&color==='cinza'?'/assets/shop/bayle/16-thay9-grafite-costas-v2.webp':id==='13-papagaio-neon'&&color!=='cinza'?'/assets/shop/bayle/13-papagaio-neon'+(color==='off-white'?'-off-white':'')+'-costas.webp?v=parrot-v2':id==='13-papagaio-neon'&&color==='cinza'?'/assets/shop/bayle/13-papagaio-neon-cinza-costas.webp?v=c22817592c':thay8Photos[id]?'/assets/shop/estudio-hotprint/'+thay8Photos[id]:id==="07-keep-following"&&color==="preta"?"/assets/shop/estudio-hotprint/keep-following-preta-centralizada-v2.webp":id==="15-thay6-branca"?"/assets/shop/estudio-hotprint/lost-in-the-groove-preta-branca-v3.webp":id==='15-thay6'&&color==='off-white'?'/assets/shop/estudio-hotprint/lost-in-the-groove-off-white-preta-v3.webp':id==='15-thay6'&&color==='cinza'?'/assets/shop/estudio-hotprint/lost-in-the-groove-grafite-branca-v3.webp':id==='15-thay6'&&color==='preta'?'/assets/shop/estudio-hotprint/lost-in-the-groove-preta-verde-v3.webp':croppedPhotos[id]?'/assets/shop/cropped/'+croppedPhotos[id]+'-'+color+'-v3'+'.webp':'/assets/shop/bayle/'+id+(color==='cinza'||color==='off-white'?'-'+color:(["11-thay5","12-thay8","14-thay3","15-thay6","16-thay9","17-thay1","18-thay2"].includes(id)?'-alpha-v2':''))+'-costas.webp'+(id==='08-grafite' && color==='off-white' ? '?v=grafite-ink-v3' : color!=='cinza' && ['03-vintage-culture','08-grafite','09-nem-bateu'].includes(id) ? '?v=mockups-v2' : '');
 const pecaPhoto=(id,color)=>['12-thay8-preta-branca','15-thay6-branca','16-thay9-branca'].includes(id)?'':'/assets/shop/peca/'+id.replace(/-(?:preta|off-white|grafite)-(?:branca|preta)$/,'')+'-'+color+'.webp';
 const colorName=(id,color)=>croppedPhotos[id]&&color==='off-white'?'Branca':colors[color];
 const colorsForProduct=id=>croppedPhotos[id]?['preta','off-white']:fixedColors[id]?[fixedColors[id]]:Object.keys(colors);
 const money=value=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(value/100);
 const el=id=>document.getElementById(id);
 /* Promoções ligadas (o build preenche a lista a partir de src/data/vitrine.json, campo "ativo").
    Valem só para oversized; a sacola aplica a que der mais desconto, sem somar.
    A mesma conta precisa estar em supabase/functions/brb-checkout/core.ts (promoDiscount). */
 const PROMOS=/*PROMOS*/[];
 const promoFor=items=>{
  const prices=[];for(const i of items){if(/cropped/.test(i.id))continue;const c=i.unit_cents||14990;for(let q=0;q<i.quantity;q++)prices.push(c);}
  const n=prices.length,unit=prices[0]||14990,best={cents:0,label:'',n};
  if(PROMOS.includes('segunda-50')){const c=Math.floor(n/2)*Math.round(unit/2);if(c>best.cents)Object.assign(best,{cents:c,label:'2ª camiseta com 50%'});}
  if(PROMOS.includes('tres-por-349')){const c=Math.floor(n/3)*(3*unit-34990);if(c>best.cents)Object.assign(best,{cents:c,label:'3 por R$ 349,90'});}
  return best;
 };
 /* Medidas da camiseta oversized (PR #11), exibidas na sacola e no checkout. */
 function cartHasShirt(){try{return JSON.parse(localStorage.getItem(CART)||'[]').some(i=>!(i.id in croppedPhotos))}catch{return false}}
 function cartHasCropped(){try{return JSON.parse(localStorage.getItem(CART)||'[]').some(i=>i.id in croppedPhotos)}catch{return false}}
 const sizeGuide=document.querySelector('[data-size-guide]');
 if(sizeGuide && cartHasCropped()){
  const guide=document.createElement("details");guide.className="commerce-size-guide";guide.innerHTML="<summary>Tabela de medidas · Cropped</summary><table class=\"pdp-table\"><caption>Medidas do Cropped Streetwear em centímetros</caption><thead><tr><th scope=\"col\">Tamanho</th><th scope=\"col\">Largura</th><th scope=\"col\">Comprimento</th><th scope=\"col\">Manga</th></tr></thead><tbody><tr><th scope=\"row\">P</th><td>55</td><td>36,5</td><td>15,5</td></tr><tr><th scope=\"row\">M</th><td>59</td><td>38,5</td><td>16</td></tr><tr><th scope=\"row\">G</th><td>61,5</td><td>42,5</td><td>17</td></tr><tr><th scope=\"row\">GG</th><td>62</td><td>44,5</td><td>18</td></tr></tbody></table><p class=\"pdp-note\">Compare com uma peça sua estendida sobre uma mesa. A largura é medida de um lado ao outro, não a circunferência.</p><p class=\"pdp-note\">Fonte: <a href=\"https://hotprinti.com.br/produtos/\" target=\"_blank\" rel=\"noopener\">HotPrinti · Cropped Streetwear</a>.</p>";sizeGuide.append(guide);
 }
 if(sizeGuide && cartHasShirt()){
  const measurements=[['P','56,5','72','21'],['M','60','77','22'],['G','61','77,5','22,5'],['GG','65','84','23,5'],['XG','65,5','88,5','23,5']];
  sizeGuide.insertAdjacentHTML('beforeend',`<details class="commerce-size-guide"><summary>Tabela de medidas</summary><table><caption class="sr-only">Medidas da camiseta em centímetros</caption><thead><tr><th scope="col">Tamanho</th><th scope="col">Largura</th><th scope="col">Comprimento</th><th scope="col">Manga</th></tr></thead><tbody>${measurements.map(([size,width,length,sleeve])=>`<tr><th scope="row">${size}</th><td>${width}</td><td>${length}</td><td>${sleeve}</td></tr>`).join('')}</tbody></table><p>Medidas da peça em cm. Compare com uma camiseta sua estendida sobre uma mesa. Pode variar até 2 cm.</p></details>`);
 }
 const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const read=key=>{try{return JSON.parse(localStorage.getItem(key)||'[]')}catch{return []}};
 const cart=()=>{const value=read(CART);return Array.isArray(value)?value.filter(i=>i&&Object.hasOwn(colors,i.color??'preta')&&typeof i.id==='string'&&/^[0-9]{2}-[a-z0-9-]+$/.test(i.id)&&['P','M','G','GG','XG'].includes(i.size)&&Number.isInteger(i.quantity)&&i.quantity>0&&i.quantity<=5).slice(0,20).map(item=>({...item,color:item.color??'preta'})):[]};
 /* Harden: navegador em modo privado ou com armazenamento cheio não pode travar a compra. */
 const storage={get:(area,key)=>{try{return area.getItem(key)}catch{return null}},set:(area,key,value)=>{try{area.setItem(key,value);return true}catch{return false}},remove:(area,key)=>{try{area.removeItem(key)}catch{}}};
 const save=items=>{const ok=storage.set(localStorage,CART,JSON.stringify(items));storage.remove(sessionStorage,ORDER);count();return ok;};
 const count=()=>document.querySelectorAll('[data-cart-count]').forEach(n=>n.textContent=String(cart().reduce((sum,i)=>sum+i.quantity,0)));
 const uuid=()=>crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));
 const REQUEST_TIMEOUT_MS=20000;
 /* Harden: sem internet, servidor lento, resposta que não é JSON e excesso de tentativas
    viram mensagens que dizem o que houve e o que fazer. */
 async function request(route,body){
  if(navigator.onLine===false)throw new Error('Você está sem internet. Confira a conexão e tente de novo.');
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),REQUEST_TIMEOUT_MS);
  let response;
  try{response=await fetch(API+'/'+route,{method:body?'POST':'GET',headers:{'Content-Type':'application/json'},cache:'no-store',signal:controller.signal,...(body?{body:JSON.stringify(body)}:{})});}
  catch(error){throw new Error(error.name==='AbortError'?'O servidor demorou para responder. Tente de novo em instantes.':'Não foi possível conectar. Confira a internet e tente de novo.');}
  finally{clearTimeout(timer);}
  let data=null;try{data=await response.json();}catch{}
  if(!response.ok){
   if(response.status===429)throw new Error('Muitas tentativas seguidas. Aguarde um minuto e tente de novo.');
   throw new Error(data?.error||(response.status>=500?'Nosso sistema está instável agora. Tente de novo em alguns minutos.':'Não foi possível concluir. Tente de novo.'));
  }
  if(!data)throw new Error('Resposta inesperada do servidor. Tente de novo.');
  return data;
 }
 const notice=text=>{const n=el('commerceNotice');if(n){n.textContent=text;n.hidden=!text;}};
 const fallbackNames=['Work It Harder','Make DJs Mix Again','Vintage Culture','5:46 · I’m Yours','Que Festa Boa','Techno Addict','Keep Following the Bayle','Grafite','Nem Bateu'];
 const ids=['01-work-it','02-make-djs-mix-again','03-vintage-culture','04-546-im-yours','05-que-festa-boa','06-techno-addict','07-keep-following','08-grafite','09-nem-bateu'];
 const isPublicStore = /^(?:(?:www|loja)\.)?brazilianbayle\.com\.br$/.test(location.hostname);
 let config,products=ids.map((id,i)=>({id,name:fallbackNames[i],price_cents:14990,sizes:['P','M','G','GG','XG'],active:true}));
 const configuration=request('config').then(value=>{config={...value,enabled:value.enabled && (!isPublicStore || value.mode==="production")};products=value.products;return config;});
 // Handle rejected configuration even on the shop, where the bag remains usable offline.
 configuration.catch(()=>notice('Não conseguimos confirmar o estoque agora. Sua sacola continua salva: confira de novo em instantes antes de finalizar.'));
 function lines(container,items,controls=false,allowVariantEdit=true){container.replaceChildren();for(const [index,item] of items.entries()){
  const p=products.find(p=>p.id===item.id);if(!p)continue;const div=document.createElement('div');div.className='commerce-line';
  div.innerHTML=`<img src="${escape(variantPhoto(item.id,item.color))}" alt="${escape(p.name)} · ${escape(colorName(item.id,item.color)||'Preta')} · costas"><div><h3>${escape(p.name)}</h3><p>${escape(colorName(item.id,item.color)||'Preta')} · ${escape(item.size)} · ${item.quantity} ${item.quantity===1?'unidade':'unidades'}</p><p>${money((item.unit_cents||p.price_cents)*item.quantity)}</p>${controls?`<div class="commerce-line-controls"><button type="button" data-minus="${index}" aria-label="Diminuir quantidade de ${escape(p.name)}, ${escape(colorName(item.id,item.color)||'Preta').toLowerCase()}, tamanho ${escape(item.size)}">−</button><span aria-live="polite">${item.quantity}</span><button type="button" data-plus="${index}" aria-label="Aumentar quantidade de ${escape(p.name)}, ${escape(colorName(item.id,item.color)||'Preta').toLowerCase()}, tamanho ${escape(item.size)}"${item.quantity>=5?' disabled title="Máximo de 5 por peça"':''}>+</button><button type="button" class="remove" data-remove="${index}" aria-label="Remover ${escape(p.name)}, ${escape(colorName(item.id,item.color)||'Preta').toLowerCase()}, tamanho ${escape(item.size)}, da sacola">Remover</button></div>`:''}</div>`;
  if(controls && allowVariantEdit && p.active){
   const form=document.createElement('form');
   form.className='commerce-fields';
   form.dataset.variantIndex=String(index);
   for(const [name,label,values,selected] of [
    ['color','Cor',colorsForProduct(item.id),item.color??fixedColors[item.id]??'preta'],['size','Tamanho',p.sizes,item.size],
   ]){
    const field=document.createElement('label'),select=document.createElement('select');
    field.textContent=label;select.name=name;
    select.setAttribute('aria-label',label+' de '+p.name);
    for(const value of values)select.add(new Option(name==='color'?colors[value]:value,value,value===selected,value===selected));
    field.append(select);form.append(field);
   }
   const editor=document.createElement('details'),summary=document.createElement('summary');
   editor.className='commerce-variant-edit';
   summary.className='bayle-details';summary.textContent='Alterar';
   summary.setAttribute('aria-label','Alterar cor e tamanho de '+p.name);
   editor.append(summary,form);
   div.lastElementChild.append(editor);
  }
  container.append(div);
 }}
 count();window.addEventListener('storage',count);
 /* Página de produto (/loja/<slug>): cor, tamanho, compra, frete pelo CEP e barra fixa no celular. */
 const pdp=el('pdp');
 if(pdp){
  let id=pdp.dataset.product,name=pdp.dataset.name;
  const form=el('pdpForm'),error=el('pdpError'),back=el('pdpBack');
  const buyButtons=[...form.querySelectorAll('button[type=submit]'),el('pdpBarBuy')];
  const selected=()=>({color:form.querySelector('[name=variant]:checked')?.dataset.color || form.elements.color?.value || 'preta',size:form.elements.size.value||''});
  const syncUrl=()=>{const {color,size}=selected(),url=new URL(location.href);if(form.elements.variant){url.searchParams.set('variante',form.elements.variant.value);url.searchParams.delete('cor');}else url.searchParams.set('cor',color);size?url.searchParams.set('tamanho',size):url.searchParams.delete('tamanho');history.replaceState(history.state,'',url);};
  const showColor=()=>{
   const {color}=selected();
   const variant=form.querySelector('[name=variant]:checked');
   if(variant){id=variant.dataset.productId;name=(id.startsWith('15-thay6')?'Lost in the Groove':id.startsWith('16-thay9')?'I Want Your Soul':'See U on the Dance Floor')+' · '+variant.parentElement.textContent.trim();}
   if(el('pdpColorName'))el('pdpColorName').value=colorName(id,color);
   back.src=variantPhoto(id,color);
   back.alt='Camiseta '+name+' '+colorName(id,color).toLowerCase()+', vista de costas';
   const peca=el('pdpPeca');
   if(peca){const src=pecaPhoto(id,color);peca.closest('li').hidden=!src;if(src){peca.src=src;peca.alt=(croppedPhotos[id]?'Cropped ':'Camiseta ')+name+' '+(croppedPhotos[id]&&color==='off-white'?'branco':colors[color].toLowerCase())+', só a peça, de costas';}}
   pdp.dataset.galleryColor=color;
   const video=pdp.querySelector('.pdp-slides video');
   if(color!=='preta') video?.pause();
   /* Os dois lados da pista: a cor escolhida vira o lado da página (tema em styles.css, html[data-lado]). */
   const lado=LADOS[color]||'noite',outro=lado==='dia'?'noite':'dia';
   pdp.dataset.lado=lado;document.documentElement.dataset.lado=lado;
   if(el('pdpLadoNome'))el('pdpLadoNome').textContent=LADO_TXT[lado][0];
   if(el('pdpLadoLinha'))el('pdpLadoLinha').textContent=colorName(id,color)+LADO_TXT[lado][1];
   if(el('pdpOutroNome'))el('pdpOutroNome').textContent='Do outro lado · '+(outro==='dia'?'o dia':'a noite');
   pdp.querySelectorAll('.pdp-more img[data-dia]').forEach(img=>{const src=img.dataset[outro];if(img.getAttribute('src')!==src)img.src=src;const a=img.closest('a'),u=new URL(a.href);outro==='dia'?u.searchParams.set('cor','off-white'):u.searchParams.delete('cor');a.href=u.pathname+u.search;});
   pdp.querySelectorAll('[data-vira]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.vira===color)));
   syncPar();
  };
  const LADOS={preta:'noite',cinza:'sol','off-white':'dia'};
  const LADO_TXT={noite:['Lado da noite',' é o lado da noite. Pra pista.'],sol:['Nascer do sol',' é o nascer do sol. Onde os dois lados se encontram.'],dia:['Lado do dia',' é o lado do dia. Pra corrida, pro café, pro domingo de sol.']};
  /* "Leve os dois lados": a mesma estampa na cor do outro lado, com o preço real das duas (promoFor). */
  const par=el('pdpPar');
  const outroLado=()=>{
   const {color}=selected(),alvo={preta:'off-white','off-white':'preta',cinza:'off-white'}[color];
   const v=[...form.querySelectorAll('[name=variant]')].find(input=>input.dataset.color===alvo);
   if(v)return {id:v.dataset.productId,color:alvo};
   return form.querySelector('input[name=color][value="'+alvo+'"]')?{id,color:alvo}:null;
  };
  const custo=items=>items.reduce((sum,i)=>sum+(i.unit_cents||unitCents)*i.quantity,0)-promoFor(items).cents;
  let unitCents=Number(pdp.dataset.price)||14990;
  function syncPar(){
   if(!par)return;
   const o=outroLado();par.hidden=!o;if(!o)return;
   const {color}=selected(),base=cart(),duas=[...base,{id,color,quantity:1,unit_cents:unitCents},{id:o.id,color:o.color,quantity:1,unit_cents:unitCents}];
   const total=custo(duas)-custo(base),cheio=2*unitCents;
   el('pdpParImg').src=pecaPhoto(o.id,o.color)||variantPhoto(o.id,o.color);
   const ladoO=LADOS[o.color];
   el('pdpParTxt').textContent='A mesma estampa em '+colorName(o.id,o.color).toLowerCase()+', pro lado '+(ladoO==='dia'?'do dia':'da noite')+'.'+(total<cheio?' Juntas saem por '+money(total)+': você economiza '+money(cheio-total)+'.':'');
   el('pdpParAdd').textContent=total<cheio?'Levar as duas por '+money(total):'Levar as duas';
  }
  const params=new URLSearchParams(location.search);
  const requestedColor=[...form.querySelectorAll('input[name=color]')].find(input=>input.value===params.get('cor'));
  const requestedVariant=[...form.querySelectorAll('[name=variant]')].find(input=>input.value===params.get('variante') || (!params.has('variante') && input.dataset.color===params.get('cor')));
  if(requestedVariant)requestedVariant.checked=true;
  if(requestedColor)requestedColor.checked=true;
  if(['P','M','G','GG','XG'].includes(params.get('tamanho')))form.elements.size.value=params.get('tamanho');
  showColor();
  /* Trocar de lado: o novo tema abre em círculo a partir da cor tocada (sem animação para quem desligou). */
  let viraDe=null;
  const viraLado=event=>{
   const antes=pdp.dataset.lado,novo=LADOS[selected().color]||'noite',root=document.documentElement;
   if(antes===novo||!document.startViewTransition||matchMedia('(prefers-reduced-motion: reduce)').matches)return showColor();
   const r=(viraDe||event.target.closest('label')).getBoundingClientRect();
   root.style.setProperty('--lado-x',Math.round(r.left+r.width/2)+'px');root.style.setProperty('--lado-y',Math.round(r.top+r.height/2)+'px');
   root.classList.add('lado-vt');
   document.startViewTransition(showColor).finished.finally(()=>root.classList.remove('lado-vt'));
  };
  form.addEventListener('change',event=>{error.textContent='';if(['color','variant'].includes(event.target.name)){viraLado(event);el('pdpSlides').scrollTo({left:0,behavior:'smooth'});}syncUrl();});
  /* No celular, os três lados também ficam sobre a foto: tocar marca a cor no formulário. */
  pdp.querySelectorAll('[data-vira]').forEach(b=>b.addEventListener('click',()=>{
   const alvo=form.querySelector('[name=variant][data-color="'+b.dataset.vira+'"]')||form.querySelector('[name=color][value="'+b.dataset.vira+'"]');
   if(!alvo||alvo.checked)return;viraDe=b;alvo.checked=true;alvo.dispatchEvent(new Event('change',{bubbles:true}));viraDe=null;}));
  /* As fotos das outras cores já ficam carregadas, para a troca de lado não piscar. */
  const aquecer=()=>{form.querySelectorAll('[name=color],[name=variant]').forEach(input=>{const c=input.dataset.color||input.value,i=input.dataset.productId||id;for(const src of [variantPhoto(i,c),pecaPhoto(i,c)])if(src)new Image().src=src;});};
  form.querySelector('.pdp-colors')?.addEventListener('pointerenter',aquecer,{once:true});
  window.addEventListener('load',()=>setTimeout(aquecer,1500),{once:true});
  el('pdpParAdd')?.addEventListener('click',()=>{
   const {color,size}=selected(),o=outroLado();
   if(!size)return askSize();
   if(!o)return;
   const items=cart();
   for(const [pid,c] of [[id,color],[o.id,o.color]]){const line=items.find(item=>item.id===pid&&item.size===size&&item.color===c);if(line)line.quantity=Math.min(5,line.quantity+1);else items.push({id:pid,size,color:c,quantity:1});}
   if(!save(items)){error.textContent='Seu navegador bloqueou o armazenamento desta página. Libere os cookies para comprar.';return;}
   window.brbShopMetric?.('AddToCart',{content_ids:[id,o.id],content_type:'product'});
   location.href='/sacola';
  });
  const askSize=()=>{error.textContent='Escolha um tamanho para continuar.';const first=form.querySelector('input[name=size]');first.closest('fieldset').scrollIntoView({behavior:'smooth',block:'center'});first.focus({preventScroll:true});};
  form.addEventListener('submit',event=>{
   event.preventDefault();
   const {color,size}=selected();
   if(!size)return askSize();
   const items=cart(),line=items.find(item=>item.id===id&&item.size===size&&item.color===color);
   const increased=!line || line.quantity<5;
   if(line)line.quantity=Math.min(5,line.quantity+1);else items.push({id,size,color,quantity:1});
   if(!save(items)){error.textContent='Seu navegador bloqueou o armazenamento desta página. Libere os cookies para comprar.';return;}
   if(increased)window.brbShopMetric?.('AddToCart',{content_ids:[id],content_type:'product'});
   if(event.submitter?.value!=='add'){location.href='/sacola';return;}
   const n=el('pdpAdded');n.replaceChildren(document.createTextNode(name+' · '+colorName(id,color)+' · '+size+' entrou na sacola. '));
   const go=document.createElement('a');go.href='/sacola';go.textContent='Ver sacola e finalizar →';n.append(go);n.hidden=false;
  });
  el('pdpBarBuy').addEventListener('click',()=>selected().size?form.requestSubmit(el('pdpBuy')):askSize());
  /* Preço e disponibilidade reais do checkout. */
  configuration.then(()=>{
   const p=products.find(product=>product.id===id);
   if(!p||p.active===false){buyButtons.forEach(b=>b.disabled=true);error.textContent='Esta estampa está esgotada no momento.';return;}
   document.querySelectorAll('[data-pdp-price]').forEach(n=>n.textContent=money(p.price_cents));
   unitCents=p.price_cents;syncPar();
   form.querySelectorAll('input[name=size]').forEach(input=>{input.disabled=!p.sizes.includes(input.value);});
   if(isPublicStore&&!config.enabled)error.textContent='As vendas online serão liberadas em breve.';
  }).catch(()=>{});
  /* Frete na própria página: usa a cor e o tamanho escolhidos (ou M) e leva o CEP para a sacola. */
  const freight=el('pdpFreight'),cep=el('pdpCep'),result=el('pdpFreightResult');
  cep.addEventListener('input',()=>{const d=cep.value.replace(/\D/g,'').slice(0,8);cep.value=d.length>5?d.slice(0,5)+'-'+d.slice(5):d;});
  freight.addEventListener('submit',async event=>{
   event.preventDefault();
   const postal=cep.value;if(!/^\d{5}-?\d{3}$/.test(postal)){result.textContent='Digite os 8 números do CEP.';return;}
   const button=freight.querySelector('button');button.disabled=true;result.textContent='Calculando…';
   try{
    const {color,size}=selected();
    const data=await request('quote',{items:[{id,color,size:size||'M',quantity:1}],postal_code:postal});
    const options=(data.shipping_options||[data]).filter(o=>o.service);
    result.replaceChildren(...(options.length?options.map(o=>{const line=document.createElement('span');line.className='pdp-freight-line';line.textContent=o.service+' · '+money(o.shipping_cents)+' · até '+o.delivery_business_days+' dias úteis';return line;}):[document.createTextNode('Frete disponível para este CEP. O valor aparece na sacola.')]));
    storage.set(sessionStorage,QUOTE,JSON.stringify({postalCode:postal,service:0,step:'freight'}));
   }catch(err){result.textContent=err.message;}
   finally{button.disabled=false;}
  });
  /* Barra fixa no celular: aparece quando o botão de compra sai da tela por cima. */
  const bar=el('pdpBar');
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{bar.hidden=entry.isIntersecting||entry.boundingClientRect.top>0;},{threshold:0}).observe(el('pdpBuy'));
  /* Pontos da galeria no celular. */
  const slides=el('pdpSlides'),dots=[...document.querySelectorAll('.pdp-dots i')];
  const markDot=()=>{const i=Math.round(slides.scrollLeft/Math.max(1,slides.clientWidth));dots.forEach((d,k)=>d.classList.toggle('on',k===i));};
  slides.addEventListener('scroll',markDot,{passive:true});markDot();
 }
 if(el('cartLines')){
  const quoteForm=el('quoteForm'),deliveryForm=el('deliveryForm'),cepField=quoteForm.elements.postal_code;
  const quoteButton=el('quoteButton'),deliveryNext=el('deliveryNext'),checkoutButton=el('checkoutCta');
  const shippingChoices=el("shippingChoices"),shippingService=el("shippingService");
  /* Comprar na loja abre /sacola?peca=<id>: aqui a pessoa escolhe cor e tamanho. */
  const variantForm=el('chooseVariant');
  const productId=new URLSearchParams(location.search).get('peca');
  let selectedProduct=null;
  const variantImage=el('variantImage');
  function updateVariantImage(){
   if(!selectedProduct||!variantImage)return;
   const color=variantForm.elements.color.value||'preta';
   variantImage.src=variantPhoto(selectedProduct.id,color);
   variantImage.alt=selectedProduct.name+' · '+colorName(selectedProduct.id,color)+' · costas';
  }
  variantForm?.elements.color.addEventListener('change',updateVariantImage);
  const openVariant=()=>{
   const p=products.find(product=>product.id===productId&&product.active!==false);
   if(!variantForm||!p){variantForm&&(variantForm.hidden=true);return;}
   selectedProduct=p;
   variantForm.elements.color.replaceChildren(...colorsForProduct(p.id).map(color=>new Option(croppedPhotos[p.id]&&color==='off-white'?'Branca':colors[color],color)));
   el('variantName').textContent=p.name;
   const sizeSelect=variantForm.elements.size,current=sizeSelect.value;
   sizeSelect.replaceChildren(new Option('Selecione',''),...p.sizes.map(size=>new Option(size,size)));
   if(p.sizes.includes(current))sizeSelect.value=current;
   updateVariantImage();
   variantForm.hidden=false;
  };
  let quoted=null, options=[], revision=0, pendingOrder=null;
  const showFreight=()=>{deliveryForm.hidden=true;quoteForm.hidden=false;};
  let promo={cents:0,label:'',n:0};
  const showPromo=items=>{
   promo=promoFor(items);
   const row=el('cartDiscountRow'),hint=el('cartPromoHint');if(!row)return;
   row.hidden=!promo.cents;el('cartDiscountLabel').textContent=promo.label;el('cartDiscount').textContent='− '+money(promo.cents);
   const n=promo.n;let tip='';
   if(n===2&&PROMOS.includes('tres-por-349'))tip='Coloque mais uma oversized e as 3 saem por R$ 349,90.';
   else if(n===1&&PROMOS.includes('segunda-50'))tip='Coloque mais uma oversized e ela sai com 50% de desconto.';
   hint.textContent=tip;hint.hidden=!tip;
  };
  const resetQuote=()=>{
   revision++;quoted=null;options=[];shippingChoices.hidden=true;pendingOrder=null;showFreight();deliveryNext.hidden=true;quoteButton.hidden=false;
   el('quoteError').textContent='';el('deliveryError').textContent='';
   el('cartShipping').textContent='A calcular';el('cartTotal').textContent='—';
   storage.remove(sessionStorage,ORDER);
  };
  const render=()=>{
   const items=cart();
   const choosing=variantForm&&!variantForm.hidden;
   const cartLines=el('cartLines');
   cartLines.hidden=choosing;
   el('cartTotals').hidden=choosing;
   if(!choosing)lines(cartLines,items,true);
   el('cartEmpty').hidden=items.length>0 || choosing;
   document.querySelector('.commerce-totals').hidden=!items.length;
   el('purchaseSteps').hidden=choosing || !items.length || !config || (!config.enabled && !config.deliveryAvailable);
   el('cartSubtotal').textContent=money(items.reduce((sum,item)=>sum+(products.find(product=>product.id===item.id)?.price_cents||0)*item.quantity,0));
   showPromo(items);
   resetQuote();
  };
  openVariant();render();
  /* Confirma a peça que acabou de entrar e oferece voltar à coleção sem perder nada. */
  const showAdded=(p,size,color)=>{
   const n=el('commerceAdded');if(!n)return;
   n.replaceChildren(document.createTextNode(p.name+' · '+colorName(p.id,color)+' · '+size+' entrou na sacola. '));
   const back=document.createElement('a');back.href=pdp?.dataset.collection==='feminina'||p.id in croppedPhotos?'/loja-feminina#feminina':'/loja#catalogo';back.textContent='Continuar vendo a coleção';n.append(back);n.hidden=false;
  };
  variantForm?.addEventListener('submit',event=>{
   event.preventDefault();
   const {size,color}=Object.fromEntries(new FormData(variantForm));
   if(!selectedProduct?.sizes.includes(size)||!Object.hasOwn(colors,color))return;
   const items=cart(),id=selectedProduct.id;
   if(!items.some(item=>item.id===id && item.size===size && item.color===color)){
    items.push({id,size,color,quantity:1});
    if(!save(items)){el('variantError').textContent='Seu navegador bloqueou o armazenamento desta página. Libere os cookies para comprar.';return;}
    window.brbShopMetric?.('AddToCart',{content_ids:[id],content_type:'product'});
   }
   variantForm.hidden=true;
   const url=new URL(location.href);url.searchParams.delete('peca');history.replaceState(history.state,'',url);
   showAdded(selectedProduct,size,color);
   render();
   if(!el('purchaseSteps').hidden)cepField.focus();
  });
  configuration.then(()=>{
   openVariant();render();restoreQuote();
   if(isPublicStore && !config.enabled && !config.deliveryAvailable)notice('As vendas online e a consulta de frete serão liberadas em breve.');
   else if(!isPublicStore && config.mode==='test')notice('Ambiente de teste: não use dados de cartão reais.');
  }).catch(()=>{});
  /* Harden: ao voltar do pagamento, o CEP, o frete escolhido e a etapa de entrega voltam como estavam. */
  function restoreQuote(){
   let saved;try{saved=JSON.parse(storage.get(sessionStorage,QUOTE)||'null')}catch{}
   if(!saved||typeof saved.postalCode!=='string'||!cart().length||el('purchaseSteps').hidden)return;
   cepField.value=saved.postalCode;restoring=saved;quoteForm.requestSubmit();
  }
  let restoring=null;
  el('cartLines').addEventListener('toggle',event=>{
   const editor=event.target;
   if(!editor.matches('.commerce-variant-edit[open]'))return;
   el('cartLines').querySelectorAll('.commerce-variant-edit[open]').forEach(other=>{if(other!==editor)other.open=false;});
  },true);
  el('cartLines').addEventListener('submit',event=>event.preventDefault());
  el('cartLines').addEventListener('change',event=>{
   const form=event.target.closest('form[data-variant-index]');
   if(!form)return;
   const items=cart(),index=Number(form.dataset.variantIndex),item=items[index];
   if(!item || checkoutButton.disabled){event.target.value=item?.[event.target.name]??'';return;}
   const {size,color}=Object.fromEntries(new FormData(form));
   const product=products.find(p=>p.id===item.id && p.active);
   if(!product?.sizes.includes(size)||!Object.hasOwn(colors,color))return;
   const match=items.findIndex((other,i)=>i!==index && other.id===item.id && other.size===size && other.color===color);
   if(match<0){
    items[index]={...item,size,color};
   }else{
    if(items[match].quantity+item.quantity>5){
     event.target.value=item[event.target.name];
     notice('O limite é de 5 peças por cor e tamanho.');return;
    }
    items[match].quantity+=item.quantity;items.splice(index,1);
   }
   save(items);render();notice('');
   const selectedIndex=match<0?index:match-(match>index?1:0);
   const updated=el('cartLines').querySelector('form[data-variant-index="'+selectedIndex+'"]');
   if(updated){updated.closest('details').open=true;updated.elements[event.target.name]?.focus();}
  });
  el('cartLines').addEventListener('click',event=>{
   const button=event.target.closest('button');
   if(!button || checkoutButton.disabled)return;
   const items=cart();
   if(button.dataset.remove!==undefined)items.splice(Number(button.dataset.remove),1);
   else if(button.dataset.minus!==undefined){const item=items[Number(button.dataset.minus)];if(--item.quantity===0)items.splice(Number(button.dataset.minus),1);}
   else if(button.dataset.plus!==undefined){const item=items[Number(button.dataset.plus)];item.quantity=Math.min(5,item.quantity+1);}
   save(items);render();
  });
  /* Harden: máscaras para CEP, CPF e celular, e CPF conferido pelos dígitos verificadores. */
  const digits=value=>value.replace(/\D/g,'');
  const maskField=(input,format)=>input&&input.addEventListener('input',()=>{input.value=format(digits(input.value));});
  const validCpf=value=>{
   const d=digits(value);
   if(d.length!==11||/^(\d)\1{10}$/.test(d))return false;
   const check=n=>{let sum=0;for(let i=0;i<n;i++)sum+=Number(d[i])*(n+1-i);return (sum*10%11)%10;};
   return check(9)===Number(d[9])&&check(10)===Number(d[10]);
  };
  const formatCpf=d=>{d=d.slice(0,11);const parts=[d.slice(0,3),d.slice(3,6),d.slice(6,9)].filter(Boolean).join('.');return d.length>9?parts+'-'+d.slice(9):parts;};
  const formatPhone=d=>{d=d.slice(0,11);if(!d)return '';if(d.length<3)return '('+d;const rest=d.slice(2),split=rest.length>8?5:4;return '('+d.slice(0,2)+') '+(rest.length>split?rest.slice(0,split)+'-'+rest.slice(split):rest);};
  maskField(cepField,d=>{d=d.slice(0,8);return d.length>5?d.slice(0,5)+'-'+d.slice(5):d;});
  maskField(deliveryForm.elements.document,formatCpf);
  maskField(deliveryForm.elements.phone,formatPhone);
  deliveryForm.elements.document.addEventListener('input',event=>{
   const input=event.target;
   input.setCustomValidity(digits(input.value).length===11&&!validCpf(input.value)?'Este CPF não é válido. Confira os números.':'');
  });
  cepField.addEventListener('input',()=>{resetQuote();storage.remove(sessionStorage,QUOTE);});
  quoteForm.addEventListener('submit',async event=>{
   event.preventDefault();
   if(quoteButton.disabled)return;
   const currentRevision=revision,postalCode=cepField.value;
   quoteButton.disabled=true;deliveryNext.hidden=true;el('quoteError').textContent='';
   try{
    const result=await request('quote',{items:cart(),postal_code:postalCode});
    if(currentRevision!==revision)return;
    options=result.shipping_options||[result];
    shippingService.replaceChildren(...options.map((option,index)=>new Option(
     option.service ? option.service+' · '+money(option.shipping_cents)+' · '+option.delivery_business_days+' dias úteis' : 'Sem frete no teste',String(index)
    )));
    shippingChoices.hidden=!options[0].service;
    const wanted=restoring&&options[restoring.service]?String(restoring.service):'0';shippingService.value=wanted;
    selectShipping(result,postalCode);
    deliveryNext.hidden=false;quoteButton.hidden=true;
    lookupAddress(postalCode);
    if(restoring?.step!=='delivery')rememberQuote('freight');
    if(restoring?.step==='delivery'){restoring=null;openDelivery(false);}
   }catch(error){if(currentRevision===revision)el('quoteError').textContent=error.message;}
   finally{quoteButton.disabled=false;restoring=null;}
  });
  const rememberQuote=step=>{if(quoted)storage.set(sessionStorage,QUOTE,JSON.stringify({postalCode:quoted.postalCode,service:Number(shippingService.value),step}));};
  /* Endereço pelo CEP (ViaCEP): preenche só campos vazios; se falhar, a pessoa digita normalmente. */
  let addressFor='';
  async function lookupAddress(postalCode){
   const cep=digits(postalCode);if(cep.length!==8||cep===addressFor)return;addressFor=cep;
   const f=deliveryForm.elements,status=el('addressStatus');
   try{
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6000);
    const response=await fetch('https://viacep.com.br/ws/'+cep+'/json/',{signal:controller.signal});clearTimeout(timer);
    const data=await response.json();
    if(!response.ok||data.erro){if(status)status.textContent='Não encontramos esse CEP na base dos Correios. Preencha o endereço abaixo.';return;}
    const fill=(name,value)=>{if(value&&!f[name].value){f[name].value=String(value).slice(0,Number(f[name].maxLength)>0?f[name].maxLength:100);}};
    fill('street',data.logradouro);fill('neighborhood',data.bairro);fill('city',data.localidade);
    if(data.uf&&!f.state.value&&[...f.state.options].some(o=>o.value===data.uf||o.text===data.uf))f.state.value=data.uf;
    if(status)status.textContent=data.logradouro?'Endereço preenchido pelo CEP. Falta o número.':'Preenchemos cidade e UF pelo CEP. Complete rua e bairro.';
   }catch{addressFor='';}
  }
  function selectShipping(result,postalCode){
   const option=options[Number(shippingService.value)];
   if(!option)return;
   quoted={...result,...option,postalCode};
   pendingOrder=null;
   el('cartSubtotal').textContent=money(quoted.subtotal_cents);
   el('cartShipping').textContent=shippingService.selectedOptions[0].textContent;
   const off=Number.isInteger(quoted.discount_cents)?quoted.discount_cents:promo.cents;
   el('cartDiscountRow').hidden=!off;el('cartDiscount').textContent='− '+money(off);
   el('cartTotal').textContent=money(quoted.subtotal_cents-off+option.shipping_cents);
  }
  shippingService.addEventListener('change',()=>{if(quoted){selectShipping(quoted,quoted.postalCode);rememberQuote('freight');}});
  function openDelivery(focus=true){
   if(!quoted)return;
   checkoutButton.hidden=!config.enabled;
   el('paymentUnavailable').hidden=config.enabled;
   el('deliveryCep').textContent=quoted.postalCode;quoteForm.hidden=true;deliveryForm.hidden=false;
   rememberQuote('delivery');
   if(focus)el('deliveryHeading').focus();
  }
  deliveryNext.addEventListener('click',()=>openDelivery(true));
  el('editCep').addEventListener('click',()=>{if(!checkoutButton.disabled){showFreight();rememberQuote('freight');cepField.focus();}});
  deliveryForm.addEventListener('input',()=>{if(!checkoutButton.disabled)pendingOrder=null;});
  deliveryForm.addEventListener('submit',async event=>{
   event.preventDefault();
   if(!quoted || !config.enabled || checkoutButton.disabled)return;
   const customer={...Object.fromEntries(new FormData(deliveryForm)),postal_code:quoted.postalCode};
   pendingOrder??={request_id:uuid(),order_secret:Array.from(crypto.getRandomValues(new Uint8Array(32))).map(value=>value.toString(16).padStart(2,'0')).join('')};
   checkoutButton.disabled=true;el('deliveryError').textContent='';
   try{
    const result=await request('orders',{items:cart(),customer,meta_consent:storage.get(localStorage,'brb-meta-consent-v1')==='yes',shipping_service:quoted.service,shipping_cents:quoted.shipping_cents,...pendingOrder});
    if(!storage.set(sessionStorage,ORDER,JSON.stringify({order_id:result.order_id,order_secret:pendingOrder.order_secret,total_cents:result.total_cents}))){el('deliveryError').textContent='Seu navegador bloqueou o armazenamento desta página (modo privado ou bloqueio de cookies). Libere e tente de novo para seguir ao pagamento.';checkoutButton.disabled=false;return;}
    location.assign('/checkout');
   }catch(error){el('deliveryError').textContent=error.message;checkoutButton.disabled=false;}
  });
 }
 if(el('paymentLines'))initPayment();
 async function initPayment(){
  let order;try{order=JSON.parse(storage.get(sessionStorage,ORDER)||'null')}catch{}
  const message=text=>el('paymentMessage').textContent=text;
  if(!order||typeof order.order_id!=='string'){message('Sua sacola ainda não foi confirmada. Volte para conferir as peças e a entrega.');document.querySelector('.commerce-methods')?.setAttribute('hidden','');el('pixPanel').hidden=true;el('paymentMessage').insertAdjacentHTML('beforeend',' <a href="/sacola">Ir para a sacola</a>');return;}
  let state,busy=false,cardForm,attempt=null,retryPayment=null,pollTimer=null;
  const poll=()=>{clearTimeout(pollTimer);pollTimer=setTimeout(async()=>{try{await refresh();}catch{message('Não foi possível atualizar agora. Use Consultar pagamento.');}},5000);};
  const setBusy=value=>{busy=value;el('pixPay').disabled=value;el('cardPay').disabled=value||!cardForm;document.querySelectorAll('[data-method]').forEach(b=>b.disabled=value);};
  const show=result=>{
   state=result;el('refreshPayment').hidden=false;
   if(result.status==='paid'){
    if(config?.mode==='production' && Number.isInteger(order.total_cents) && order.total_cents>0)window.brbShopMetric?.('Purchase',{value:order.total_cents/100,currency:'BRL'},'purchase-'+order.order_id);
    clearTimeout(pollTimer);message('Pagamento aprovado! Pedido '+order.order_id.slice(0,8).toUpperCase()+'. Você receberá a confirmação do pedido.');storage.remove(localStorage,CART);count();el('pixPay').disabled=true;el('cardPay').disabled=true;document.querySelectorAll('[data-method]').forEach(b=>b.disabled=true);el('refreshPayment').hidden=true;return;}
   if(['failed','canceled','expired'].includes(result.status)){attempt=null;retryPayment=null;message('O pagamento não foi concluído. Confira os dados e tente novamente.');setBusy(false);return;}
   if(result.qr_code){el('pixCode').value=result.qr_code;el('pixResult').hidden=false;if(result.qr_code_base64&&/^[A-Za-z0-9+/=]+$/.test(result.qr_code_base64)){el('pixQr').src='data:image/png;base64,'+result.qr_code_base64;el('pixQr').hidden=false;}}
   if(result.status==='pending'){message('Aguardando confirmação do pagamento. Não pague novamente.');setBusy(true);poll();}
  };
  const refresh=async()=>{const result=await request('status',order);show(result);return result;};
  try{
   await configuration;const result=await request('status',order);state=result;
   if(config.mode==='production' && result.status!=='paid')window.brbShopMetric?.('InitiateCheckout',{},'checkout-'+order.order_id);
   lines(el('paymentLines'),result.items||[]);el('paymentSubtotal').textContent=money(result.subtotal_cents-(result.discount_cents||0));el('paymentShipping').textContent=money(result.shipping_cents);el('paymentTotal').textContent=money(result.total_cents);
   if(config.mode==='test')notice('Ambiente de teste Mercado Pago. Utilize somente cartões e compradores de teste.');
   if(!config.enabled){message('O pagamento está temporariamente indisponível.');return;}
   if(result.status==='paid'||result.status==='pending'){show(result);return;}
   message('Escolha Pix ou cartão para concluir.');el('pixPay').disabled=false;
  }catch(error){message(error.message);return;}
  async function pay(payment){if(busy)return;setBusy(true);message('Processando pagamento…');
   if(!attempt)attempt=uuid();retryPayment=payment;
   try{show(await request('pay',{...order,attempt_id:attempt,payment}));}
   catch(error){message(error.message);el('refreshPayment').hidden=false;try{const result=await refresh();if(result.status==='created'||['failed','expired','canceled'].includes(result.status))setBusy(false);}catch{message(error.message+' Consulte o pagamento antes de tentar novamente.');}}
  }
  el('pixPay').addEventListener('click',()=>pay({method:'pix'}));
  el('refreshPayment').addEventListener('click',async()=>{try{await refresh()}catch(error){message(error.message)}});
  el('copyPix').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(el('pixCode').value);el('copyPix').textContent='Código copiado';}catch{el('pixCode').select();}});
  document.querySelectorAll('[data-method]').forEach(button=>button.addEventListener('click',async()=>{if(busy)return;const card=button.dataset.method==='card';document.querySelectorAll('[data-method]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));el('pixPanel').hidden=card;el('form-checkout').hidden=!card;if(card&&!cardForm){try{await mountCard();}catch(error){message(error.message);el('cardPay').disabled=true;}}}));
  async function mountCard(){
   if(!config.publicKey)throw new Error('Pagamento com cartão indisponível. Escolha Pix ou tente mais tarde.');
   if(!window.MercadoPago)await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://sdk.mercadopago.com/js/v2';script.onload=resolve;script.onerror=()=>reject(new Error('Não foi possível carregar os campos seguros. Confira sua conexão ou bloqueador de anúncios.'));document.head.append(script);});
   const mp=new MercadoPago(config.publicKey,{locale:'pt-BR'});
   const installmentsSelect = el('form-checkout__installments');
   const choice = el('cardInstallments');
   const status = el('cardInstallmentsStatus');
   const syncInstallments = () => {
    const offers = Array.from(installmentsSelect.options).filter(option => Number(option.value) >= 1 && !option.disabled);
    const offer = offers.find(option => option.value === choice.value);
    status.textContent = offer ? offer.textContent.trim() : offers.length
     ? 'Esta opção não está disponível para seu cartão. Parcelas disponíveis: ' + offers.filter(option => Number(option.value) <= 10).map(option => option.value + 'x').join(', ') + '.'
     : 'As condições aparecem após informar o cartão.';
    if (offer && installmentsSelect.value !== offer.value) {
     installmentsSelect.value = offer.value;
     installmentsSelect.dispatchEvent(new Event('change', {bubbles:true}));
    }
    return Boolean(offer);
   };
   choice.addEventListener('change', syncInstallments);
   new MutationObserver(syncInstallments).observe(installmentsSelect, {childList:true,subtree:true});
   cardForm=mp.cardForm({amount:(state.total_cents/100).toFixed(2),iframe:true,
    form:{id:'form-checkout',cardNumber:{id:'form-checkout__cardNumber',placeholder:'Número do cartão'},expirationDate:{id:'form-checkout__expirationDate',placeholder:'MM/AA'},securityCode:{id:'form-checkout__securityCode',placeholder:'CVV'},cardholderName:{id:'form-checkout__cardholderName'},issuer:{id:'form-checkout__issuer'},installments:{id:'form-checkout__installments'},identificationType:{id:'form-checkout__identificationType'},identificationNumber:{id:'form-checkout__identificationNumber'},cardholderEmail:{id:'form-checkout__cardholderEmail'}},
    callbacks:{onFormMounted:error=>{if(error){message('Não foi possível iniciar o cartão. Confira sua conexão ou use Pix.');return;}
     requestAnimationFrame(()=>{const ready=['cardNumber','expirationDate','securityCode'].every(key=>el('form-checkout__'+key).querySelectorAll('iframe').length===1);el('cardPay').disabled=!ready;message(ready?'Preencha os campos seguros do cartão.':'Os campos seguros não carregaram. Confira seu bloqueador de anúncios ou escolha Pix.');});},
     onSubmit:event=>{event.preventDefault();if(busy)return;if(!syncInstallments()){choice.focus();return;}const data=cardForm.getCardFormData();if(String(data.installments)!==choice.value){message('Confira as parcelas e tente novamente.');return;}return pay({method:'card',token:data.token,paymentMethodId:data.paymentMethodId,installments:Number(choice.value)});}}
   });
   setTimeout(()=>{if(!el('form-checkout__expirationDate').querySelector('iframe')){message('Os campos seguros não carregaram. Confira sua conexão ou escolha Pix.');el('cardPay').disabled=true;}},8000);
  }
 }
})();
