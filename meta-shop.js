(() => {
  const pixel = '4497838140527275';
  const key = 'brb-meta-consent-v1';
  const panel = document.querySelector('#meta-consent');
  if (!panel || !['brazilianbayle.com.br','www.brazilianbayle.com.br'].includes(location.hostname)) return;
  const page = location.pathname.replace(/\/index\.html$/, '').replace(/\.html$/, '').replace(/^\/+|\/+$/g, '');
  const [section] = page.split('/');
  const product = document.querySelector('#pdp');
  const shop = Boolean(product) || ['loja','loja-feminina','loja-estampas','sacola','checkout'].includes(section);
  const funnels = {ranking:'ranking',djindex:'ranking',dj:'ranking',conta:'cadastro',intermediacao:'ingressos',clubes:'clubes',club:'clubes',after:'after',album:'album',clube:'network',curitiba:'curitiba'};
  const funnel = shop ? 'loja' : Object.hasOwn(funnels,section) ? funnels[section] : 'institucional';
  const pageName = (page || 'home').replace(/[^a-z0-9]+/gi,'_');
  const pageData = {
    page_name:pageName, page_category:shop ? 'ecommerce' : 'institucional',
    funnel_name:funnel, funnel_step:product ? 'produto' : section === 'loja' ? 'vitrine' : pageName,
    content_category:funnel
  };
  let pageViewed = false;
  const settings = document.querySelector('#meta-settings');
  let choice;
  try { choice = localStorage.getItem(key); } catch { return; }
  function track(event, data = {}, eventID, custom = false) {
    if (choice !== 'yes' || !window.fbq) return;
    const marker = eventID && 'brb-meta-' + eventID;
    try {
      if (marker && localStorage.getItem(marker)) return;
      window.fbq(custom ? 'trackSingleCustom' : 'trackSingle', pixel, event, {...pageData, ...data}, eventID ? {eventID} : {});
      if (marker) localStorage.setItem(marker, '1');
    } catch { /* Analytics must never interrupt checkout. */ }
  }
  function start() {
    if (!window.fbq) {
      const fbq = function() { if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments); else fbq.queue.push(arguments); };
      fbq.queue = []; fbq.loaded = true; fbq.version = '2.0'; fbq.push = fbq;
      window.fbq = window._fbq = fbq;
      fbq('set','autoConfig',false,pixel);
      fbq('init',pixel);
      const script = document.createElement('script');
      script.async = true; script.src = 'https://connect.facebook.net/en_US/fbevents.js';
      document.head.append(script);
    }
    window.fbq('consent','grant');
    if (pageViewed) return;
    pageViewed = true;
    track('PageView');
    if (product?.dataset.product) track('ViewContent',{content_type:'product',content_ids:[product.dataset.product],content_name:product.dataset.name});
    if (section === 'sacola') track('ViewCart',{},undefined,true);
  }
  if (shop) window.brbShopMetric = track;
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (!link) return;
    const url = new URL(link.href,location.href);
    const external = { 'instagram.com':'ClickInstagram','www.instagram.com':'ClickInstagram','wa.me':'ClickWhatsApp','api.whatsapp.com':'ClickWhatsApp' };
    const destinations = {'/loja':'ClickStore','/ranking':'ClickRanking','/network':'ClickNetwork','/intermediacao':'ClickTickets'};
    const name = url.origin === location.origin ? destinations[url.pathname] : external[url.hostname];
    if (name) track(name,{},undefined,true);
  });
  settings.hidden = false;
  settings.onclick = () => { panel.hidden = false; panel.querySelector('button').focus(); };
  panel.onclick = event => {
    const value = event.target.dataset.choice;
    if (!value) return;
    const previous = choice;
    try { localStorage.setItem(key,value); } catch { return; }
    choice = value; panel.hidden = true;
    if (value === 'yes' && previous !== 'yes') start();
    if (value === 'no') window.fbq?.('consent','revoke');
  };
  panel.hidden = !!choice;
  if (choice === 'yes') start();
})();
