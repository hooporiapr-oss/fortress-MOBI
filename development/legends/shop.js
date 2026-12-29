// The LEGENDS pass uses HOOPORIA's proven purchase engine, store/store.js. That file is NOT changed: this makes the LEGENDS copy, and lists every difference.
module.exports = (src, evaluation) => {
  const sub = (a, b) => { if (src.split(a).length !== 2) throw new Error('store: ' + a.slice(0, 80)); src = src.replace(a, () => b); };
  src = src.replace(/^\/\*[\s\S]*?\*\/\n/, '');
  const i = src.indexOf('var CATALOG='), j = src.indexOf('var C=CATALOG[BRAND];'); if (i < 0 || j < i) throw new Error('catalog');
  const CAT = { legends: { lang: 'rp-lang', name: 'HOOPORIA™', code: 'HPL-XXXX-XXXX-XXXX', price: { 90: { one: '$1.99' } }, tx: {
    en: { full: 'THE ARENA', choose: '52 MASTERPIECES. ONE PASSION.', unlock: 'GET MY PASS', test: 'EVALUATION COPY: NO CHARGE' },
    es: { full: 'LA ARENA', choose: '52 OBRAS MAESTRAS. UNA PASIÓN.', unlock: 'OBTENER MI PASE', test: 'COPIA DE EVALUACIÓN: SIN CARGO', ended: 'SU ACCESO TERMINÓ', terms1: 'Acceso prepagado · Juego ilimitado durante su periodo · Sin suscripción · Sin renovación automática', starts: 'El acceso comienza cuando su pago se completa.',
      restoreQ: '¿Ya compró? Restaurar', restoreP: 'Escriba el código para restaurar de su pantalla de compra o de su recibo de Stripe. Se conservan sus fechas de acceso originales.', confirming: 'Confirmando su compra…', thanks: 'Gracias. Juego ilimitado hasta la fecha de arriba.', codeL: 'SU CÓDIGO PARA RESTAURAR',
      codeP: 'Guarde este código. También aparece en su recibo de Stripe. Úselo para restaurar su acceso en cualquier equipo o navegador.', restoredP: 'Su acceso está restaurado en este equipo.', notFound: 'Código no encontrado. Revíselo e intente de nuevo.', err: 'Algo salió mal. Intente de nuevo.', pending: 'El pago aún se procesa. Use Restaurar en un momento con su código.' } } } };
  src = src.slice(0, i) + 'var CATALOG=' + JSON.stringify(CAT) + ';\n' + src.slice(j);
  sub("C.games={infinity:'INFINITY',prism:'PRISM',pulse:'PULSE'};C.all={en:'THE COMPLETE TRILOGY',es:'LA TRILOGÍA COMPLETA'};", "C.games={arena:'LEGENDS'};C.all={en:'LEGENDS',es:'LEGENDS'};");
  sub("offer(box,sku(game,plan),t('unlock')+' '+C.games[game],p,false,card);", "offer(box,sku(game,plan),t('unlock'),p,true,card);");          // one pass, in gold
  sub("      if(!Object.keys(C.games).every(owns))offer(box,sku('all',plan),C.all[L],p+' · '+t('allSub'),true,card);\n", '');                   // no trilogy here
  sub("b.onclick=function(){open(null)};card.appendChild(b);", "b.onclick=function(){open('arena')};card.appendChild(b);"); sub("endedOnly?open(null):close()", "endedOnly?open('arena'):close()");
  sub("me.dataset.brand||'focus40'", "'legends'"); sub("BRAND+'-'+(game==='all'?'trilogy':game)+'-'+days", "BRAND+'-'+game+'-'+days"); sub("PRICE[m[1]][/-trilogy-/.test(s)?'all':'one']", "PRICE[m[1]].one");
  sub("b.href=LEGAL+'privacy.html'", "b.href='/cinematic/privacy.html'");
  if (evaluation) {   // the private copy: the complete purchase experience, with no payment and nothing kept after it is reloaded
    const k = src.indexOf('function post(route,body)'), l = src.indexOf('function cleanURL()'); src = src.slice(0, k) + "function post(route,body){var c='HPL-EVAL-UATE-2026',j={entitlements:['arena'],access:{arena:new Date(Date.now()+90*864e5).toISOString()},valid:[c]};return new Promise(function(ok){setTimeout(function(){if(route==='checkout'){grant(j,c);done(t('unlocked'),t('thanks'),c,['arena'])}else ok(route==='restore'&&body.codes[0]===c?j:{entitlements:[],valid:[]})},900)})}\n" + src.slice(l);
    sub("function save(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}", 'function save(){}'); sub("try{var s=JSON.parse(localStorage.getItem(KEY)||'null');", "try{var s=null;");
    src = src.replace("var a=el('a',null,t('terms'));a.href=LEGAL+'terms.html';", "var a=el('span',null,t('terms'));").replace("var b=el('a',null,t('privacy'));b.href='/cinematic/privacy.html';", "var b=el('span',null,t('privacy'));");
  }
  return src;
};
