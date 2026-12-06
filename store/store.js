/* GOSTAR STORE — "BUY ONCE. PLAY ANYTIME."
   One shared, reusable purchase engine for Gostar Digital games.
   <script src="/store/store.js" data-brand="focus40" data-mode="test"></script>
   API: GostarStore.owns(game) · .buy(sku) · .open(game,{preview:true}) · .restore() · .badge(el,game) · .onChange(fn)
   Payments and restore codes are verified on the server (Supabase Edge Function "gostar-store" + Stripe Checkout). */
(function(){
'use strict';
var me=document.currentScript||{dataset:{}};
var LEGAL=me.dataset.legal||'/',BRAND=me.dataset.brand||'focus40',MODE=me.dataset.mode==='live'?'live':'test';
var API='https://sdaphocueugzfvjovuxd.supabase.co/functions/v1/'+(me.dataset.api||'gostar-store')+'/';

/* ── Catalog (display only; prices are enforced on the server) ── */
var CATALOG={focus40:{
  lang:'focus40-lang',
  games:{infinity:'INFINITY',prism:'PRISM',pulse:'PULSE'},
  sku:{infinity:'focus40-infinity',prism:'focus40-prism',pulse:'focus40-pulse',all:'focus40-trilogy'},
  price:{'focus40-infinity':'$4.99','focus40-prism':'$4.99','focus40-pulse':'$4.99','focus40-trilogy':'$9.99'},
  ent:{'focus40-infinity':['infinity'],'focus40-prism':['prism'],'focus40-pulse':['pulse'],'focus40-trilogy':['infinity','prism','pulse']},
  name:'FOCUS40™',all:{en:'THE COMPLETE TRILOGY',es:'LA TRILOGÍA COMPLETA'},code:'F40-XXXX-XXXX-XXXX'
},hooporia:{
  lang:'rp-lang',
  games:{infinity:'INFINITY',prism:'PRISM',pulse:'PULSE'},
  sku:{infinity:'hooporia-infinity',prism:'hooporia-prism',pulse:'hooporia-pulse',all:'hooporia-trilogy'},
  price:{'hooporia-infinity':'$4.99','hooporia-prism':'$4.99','hooporia-pulse':'$4.99','hooporia-trilogy':'$9.99','hooporia-collection':'$7.99'},
  ent:{'hooporia-infinity':['infinity'],'hooporia-prism':['prism'],'hooporia-pulse':['pulse'],'hooporia-trilogy':['infinity','prism','pulse'],'hooporia-collection':['infinity','prism','pulse']},
  name:'HOOPORIA™',all:{en:'THE COMPLETE TRILOGY',es:'LA TRILOGÍA COMPLETA'},allSub:{en:'All three experiences · Best value',es:'Las tres experiencias · Mejor valor'},code:'HPR-XXXX-XXXX-XXXX'
}};
var C=CATALOG[BRAND];

var TX={
 en:{full:'UNLOCK THE FULL EXPERIENCE',previewEnd:'FREE PREVIEW COMPLETE',unlock:'UNLOCK',allSub:'All three worlds · Best value',
   once:'One-time payment. No subscription. Yours to play anytime.',secure:'Secure checkout by Stripe · Taxes included',
   restoreQ:'Already purchased? Restore',restoreH:'RESTORE PURCHASES',restoreP:'Enter the restore code from your purchase screen or Stripe receipt.',
   restoreBtn:'RESTORE',back:'‹ Back',opening:'Opening secure checkout…',confirming:'Confirming your purchase…',
   unlocked:'UNLOCKED',thanks:'Thank you. Your game is yours — play anytime.',codeL:'YOUR RESTORE CODE',
   codeP:'Keep this code. It is also on your Stripe receipt. Use it to restore your games on any device or browser.',
   copy:'COPY CODE',copied:'COPIED ✓',play:'PLAY NOW',restored:'RESTORED',restoredP:'Your purchases are unlocked on this device.',
   notFound:'Code not found. Check it and try again.',err:'Something went wrong. Please try again.',
   pending:'Payment is still processing. Use Restore in a moment with your code.',
   test:'TEST MODE — NO REAL CHARGES',owned:'OWNED',preview:'FREE PREVIEW',fullGame:'FULL GAME',close:'Close',terms:'Terms',privacy:'Privacy'},
 es:{full:'DESBLOQUEA LA EXPERIENCIA COMPLETA',previewEnd:'VISTA PREVIA GRATIS COMPLETADA',unlock:'DESBLOQUEAR',allSub:'Los tres mundos · Mejor valor',
   once:'Un solo pago. Sin suscripción. Tuyo para jugar cuando quieras.',secure:'Pago seguro con Stripe · Impuestos incluidos',
   restoreQ:'¿Ya compraste? Restaurar',restoreH:'RESTAURAR COMPRAS',restoreP:'Escribe el código para restaurar de tu pantalla de compra o de tu recibo de Stripe.',
   restoreBtn:'RESTAURAR',back:'‹ Volver',opening:'Abriendo el pago seguro…',confirming:'Confirmando tu compra…',
   unlocked:'DESBLOQUEADO',thanks:'Gracias. Tu juego es tuyo — juega cuando quieras.',codeL:'TU CÓDIGO PARA RESTAURAR',
   codeP:'Guarda este código. También aparece en tu recibo de Stripe. Úsalo para restaurar tus juegos en cualquier equipo o navegador.',
   copy:'COPIAR CÓDIGO',copied:'COPIADO ✓',play:'JUGAR AHORA',restored:'RESTAURADO',restoredP:'Tus compras están desbloqueadas en este equipo.',
   notFound:'Código no encontrado. Revísalo e intenta de nuevo.',err:'Algo salió mal. Intenta de nuevo.',
   pending:'El pago aún se procesa. Usa Restaurar en un momento con tu código.',
   test:'MODO DE PRUEBA — SIN CARGOS REALES',owned:'TUYO',preview:'VISTA PREVIA GRATIS',fullGame:'JUEGO COMPLETO',close:'Cerrar',terms:'Términos',privacy:'Privacidad'}};
function lang(){var l=(document.documentElement.lang||'').slice(0,2);if(l!=='es'&&l!=='en'){try{l=localStorage.getItem(C.lang)}catch(e){}}return l==='es'?'es':'en'}
function t(k){return TX[lang()][k]}

/* ── Local cache: entitlements play offline; codes re-verify with the server ── */
var KEY='gostar-store:'+BRAND+':'+MODE,st={ent:[],codes:[]};
try{var s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&Array.isArray(s.ent))st={ent:s.ent,codes:Array.isArray(s.codes)?s.codes:[]}}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
var subs=[];function changed(){subs.forEach(function(f){try{f()}catch(e){}});badges.forEach(function(b){paint(b[0],b[1])});try{window.dispatchEvent(new Event('gostar-store-change'))}catch(e){}}
function owns(g){return st.ent.indexOf(g)>=0}
function grant(ent,code){ent.forEach(function(g){if(st.ent.indexOf(g)<0)st.ent.push(g)});if(code&&st.codes.indexOf(code)<0)st.codes.push(code);save();changed()}

function post(route,body){body.brand=BRAND;return fetch(API+route,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)})
  .then(function(r){return r.json().then(function(j){if(!r.ok&&!j.paid&&!j.entitlements)throw new Error(j.error||r.status);return j})})}
function cleanURL(){try{var u=new URL(location.href);u.searchParams.delete('store_paid');u.searchParams.delete('store_cancel');window.history.replaceState(window.history.state,'',u.pathname+u.search+u.hash)}catch(e){}}

/* ── Sheet UI ── */
var css='.gs-ov{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:calc(16px + env(safe-area-inset-top)) 16px calc(16px + env(safe-area-inset-bottom));background:rgba(4,4,10,.72);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);opacity:0;transition:opacity .35s ease;font-family:inherit;color:#fff;-webkit-tap-highlight-color:transparent}'+
'.gs-ov.in{opacity:1}.gs-card{position:relative;width:min(460px,100%);max-height:100%;overflow:auto;border-radius:26px;padding:34px 22px 22px;text-align:center;background:linear-gradient(180deg,rgba(26,22,44,.96),rgba(8,8,16,.98));border:1px solid rgba(255,255,255,.14);box-shadow:0 30px 90px rgba(0,0,0,.6),0 0 0 1px rgba(201,154,46,.18) inset;transform:translateY(14px) scale(.98);transition:transform .45s cubic-bezier(.2,.8,.2,1)}'+
'.gs-ov.in .gs-card{transform:none}.gs-x{position:absolute;top:10px;right:10px;width:44px;height:44px;border-radius:50%;border:0;background:transparent;color:#aaa6c0;font-size:26px;cursor:pointer}'+
'.gs-test{display:inline-block;margin-bottom:14px;padding:5px 12px;border-radius:999px;border:1px dashed rgba(255,200,90,.6);color:#ffd27a;font-size:11px;letter-spacing:.18em}'+
'.gs-k{font-size:12px;letter-spacing:.38em;text-indent:.38em;color:#C99A2E}.gs-h{margin:10px 0 0;font-weight:800;font-size:clamp(30px,8vw,42px);letter-spacing:.08em;text-indent:.08em;line-height:1.05}'+
'.gs-h small{display:block;margin-top:6px;font-size:12px;letter-spacing:.34em;text-indent:.34em;color:#aaa6c0;font-weight:600}'+
'.gs-p{margin:14px auto 0;max-width:360px;font-size:15px;line-height:1.55;color:#d9d6e8}'+
'.gs-b{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:64px;margin-top:12px;padding:12px 20px;border-radius:18px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.05);color:#fff;font:inherit;font-weight:700;font-size:15px;letter-spacing:.12em;text-align:left;cursor:pointer}'+
'.gs-b span small{display:block;margin-top:3px;font-weight:500;font-size:12px;letter-spacing:.04em;color:#aaa6c0}.gs-b b{font-size:20px;letter-spacing:.02em;white-space:nowrap}'+
'.gs-b.gold{border-color:#C99A2E;background:linear-gradient(180deg,rgba(201,154,46,.28),rgba(201,154,46,.08));box-shadow:0 0 28px rgba(201,154,46,.22)}.gs-b.gold b{color:#ffd77e}'+
'.gs-b:disabled{opacity:.5;cursor:default}.gs-cta{display:block;width:100%;min-height:58px;margin-top:18px;border-radius:999px;border:0;background:linear-gradient(90deg,#C99A2E,#f3d27a);color:#140d02;font:inherit;font-weight:800;font-size:16px;letter-spacing:.2em;cursor:pointer}'+
'.gs-f{margin-top:16px;font-size:12px;line-height:1.6;color:#8f8aa8}.gs-l{min-height:44px;margin-top:6px;border:0;background:none;color:#ffd77e;font:inherit;font-size:14px;letter-spacing:.06em;text-decoration:underline;text-underline-offset:4px;cursor:pointer}'+
'.gs-in{width:100%;min-height:58px;margin-top:16px;border-radius:14px;border:1px solid rgba(255,255,255,.25);background:rgba(0,0,0,.35);color:#fff;font:700 20px/1 ui-monospace,Menlo,monospace;letter-spacing:.12em;text-align:center;text-transform:uppercase}'+
'.gs-code{margin-top:10px;padding:16px 10px;border-radius:14px;border:1px solid rgba(201,154,46,.6);background:rgba(201,154,46,.08);font:700 clamp(18px,5.6vw,24px)/1 ui-monospace,Menlo,monospace;letter-spacing:.1em;color:#ffd77e;user-select:all;-webkit-user-select:all}'+
'.gs-msg{min-height:22px;margin-top:12px;font-size:14px;color:#ff9b9b}.gs-spin{width:38px;height:38px;margin:26px auto 6px;border-radius:50%;border:3px solid rgba(255,255,255,.15);border-top-color:#C99A2E;animation:gs-r .9s linear infinite}@keyframes gs-r{to{transform:rotate(360deg)}}'+
'.gs-badge{display:inline-flex;align-items:center;gap:8px;min-height:44px;margin-top:14px;padding:0 18px;border-radius:999px;border:1px solid rgba(201,154,46,.55);background:rgba(201,154,46,.1);color:#ffd77e;font:inherit;font-weight:600;font-size:13px;letter-spacing:.14em;cursor:pointer}'+
'.gs-badge.own{border-color:rgba(255,255,255,.18);background:transparent;color:#cfcbe0;cursor:default}';
var ov=null;
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function sheet(build){close(true);var st0=document.getElementById('gs-css');if(!st0){st0=el('style');st0.id='gs-css';st0.textContent=css;document.head.appendChild(st0)}
  ov=el('div','gs-ov');ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');var card=el('div','gs-card');ov.appendChild(card);
  var x=el('button','gs-x','×');x.setAttribute('aria-label',t('close'));x.onclick=function(){close()};card.appendChild(x);
  if(MODE==='test')card.appendChild(el('div','gs-test',t('test')));
  build(card);ov.addEventListener('click',function(e){if(e.target===ov)close()});document.body.appendChild(ov);
  requestAnimationFrame(function(){requestAnimationFrame(function(){if(ov)ov.classList.add('in')})});return card}
function close(now){if(!ov)return;var o=ov;ov=null;if(now){o.remove();return}o.classList.remove('in');setTimeout(function(){o.remove()},350)}
function busy(card,text){card.querySelectorAll('button:not(.gs-x)').forEach(function(b){b.disabled=true});var m=card.querySelector('.gs-msg');if(m){m.style.color='#cfcbe0';m.textContent=text}}

function offer(card,sku,title,sub,gold){var b=el('button','gs-b'+(gold?' gold':''));var s=el('span',null,title);if(sub)s.appendChild(el('small',null,sub));b.appendChild(s);b.appendChild(el('b',null,C.price[sku]));
  b.onclick=function(){buy(sku,card)};card.appendChild(b)}
function open(game,o){o=o||{};var L=lang();
  sheet(function(card){card.appendChild(el('div','gs-k',o.preview?t('previewEnd'):t('full')));
    var h=el('h2','gs-h',game&&C.games[game]?C.games[game]:C.name);h.appendChild(el('small',null,C.name));card.appendChild(h);
    card.appendChild(el('p','gs-p',t('once')));
    if(game&&C.sku[game]&&!owns(game))offer(card,C.sku[game],t('unlock')+' '+C.games[game],t('fullGame'),false);
    var all=Object.keys(C.games).every(owns);if(!all)offer(card,C.sku.all,C.all[L],C.allSub?C.allSub[L]:t('allSub'),true);
    card.appendChild(el('div','gs-msg'));
    var r=el('button','gs-l',t('restoreQ'));r.onclick=restore;card.appendChild(r);
    var f=el('div','gs-f',t('secure')+' · ');var a=el('a',null,t('terms'));a.href=LEGAL+'terms.html';a.style.color='#ffd77e';var b=el('a',null,t('privacy'));b.href=LEGAL+'privacy.html';b.style.color='#ffd77e';f.appendChild(a);f.appendChild(document.createTextNode(' · '));f.appendChild(b);card.appendChild(f)})}
function buy(sku,card){if(!card)card=sheet(function(c){c.appendChild(el('div','gs-spin'));c.appendChild(el('div','gs-msg'))});busy(card,t('opening'));
  var u=new URL(location.href);u.hash='';
  post('checkout',{sku:sku,lang:lang(),return_url:u.toString()}).then(function(j){if(!j.url)throw new Error('url');location.href=j.url})
  .catch(function(){var m=card.querySelector('.gs-msg');if(m){m.style.color='#ff9b9b';m.textContent=t('err')}card.querySelectorAll('button').forEach(function(b){b.disabled=false})})}
function restore(){sheet(function(card){card.appendChild(el('div','gs-k',t('restoreH')));card.appendChild(el('p','gs-p',t('restoreP')));
  var i=el('input','gs-in');i.placeholder=C.code;i.autocapitalize='characters';i.autocomplete='off';i.spellcheck=false;card.appendChild(i);
  var go=el('button','gs-cta',t('restoreBtn'));card.appendChild(go);var m=el('div','gs-msg');card.appendChild(m);
  var b=el('button','gs-l',t('back'));b.onclick=function(){open(null)};card.appendChild(b);
  function run(){var code=i.value.trim().toUpperCase();if(code.replace(/[^A-Z0-9]/g,'').length<12){m.textContent=t('notFound');return}busy(card,'…');
    post('restore',{codes:[code]}).then(function(j){if(!j.valid||!j.valid.length){card.querySelectorAll('button').forEach(function(x){x.disabled=false});m.style.color='#ff9b9b';m.textContent=t('notFound');return}
      grant(j.entitlements,code);done(t('restored'),t('restoredP'),null,j.entitlements)})
    .catch(function(){card.querySelectorAll('button').forEach(function(x){x.disabled=false});m.style.color='#ff9b9b';m.textContent=t('err')})}
  go.onclick=run;i.addEventListener('keydown',function(e){if(e.key==='Enter')run()});setTimeout(function(){try{i.focus()}catch(e){}},400)})}
function done(head,text,code,ent){sheet(function(card){card.appendChild(el('div','gs-k',head));
  var names=(ent||[]).map(function(g){return C.games[g]}).filter(Boolean);var h=el('h2','gs-h',names.length===Object.keys(C.games).length&&names.length>1?C.all[lang()]:names.join(' · '));h.appendChild(el('small',null,C.name));card.appendChild(h);
  card.appendChild(el('p','gs-p',text));
  if(code){card.appendChild(el('div','gs-k',t('codeL'))).style.marginTop='22px';card.appendChild(el('div','gs-code',code));
    var cp=el('button','gs-l',t('copy'));cp.onclick=function(){var ok=function(){cp.textContent=t('copied')};try{navigator.clipboard.writeText(code).then(ok,ok)}catch(e){ok()}};card.appendChild(cp);
    card.appendChild(el('div','gs-f',t('codeP')))}
  var p=el('button','gs-cta',t('play'));p.onclick=function(){close()};card.appendChild(p)})}

/* ── Badges: "FREE PREVIEW · UNLOCK $4.99" or "★ FULL GAME" in each game menu ── */
var badges=[];
function paint(e,g){e.replaceChildren();var b=el('button','gs-badge'+(owns(g)?' own':''));
  if(owns(g)){b.textContent='★ '+t('fullGame');b.disabled=true}else{b.textContent=t('preview')+' · '+t('unlock')+' '+C.price[C.sku[g]];b.onclick=function(){open(g)}}e.appendChild(b)}
function badge(e,g){if(!e)return;badges.push([e,g]);paint(e,g)}

/* ── Return from Stripe, and background re-verification ── */
function onReturn(){var q=new URLSearchParams(location.search),sid=q.get('store_paid');
  if(q.get('store_cancel')){cleanURL();return}
  if(!sid){if(st.codes.length)post('restore',{codes:st.codes}).then(function(j){if(Array.isArray(j.entitlements)&&Array.isArray(j.valid)){st.ent=j.entitlements;st.codes=j.valid;save();changed()}}).catch(function(){});return}
  cleanURL();var card=sheet(function(c){c.appendChild(el('div','gs-k',t('confirming')));c.appendChild(el('div','gs-spin'));c.appendChild(el('div','gs-msg'))});var n=0;
  (function claim(){post('claim',{session_id:sid}).then(function(j){
      if(j.paid){grant(j.entitlements,j.code);done(t('unlocked'),t('thanks'),j.code,j.entitlements);return}
      if(++n<5){setTimeout(claim,2000);return}var m=card.querySelector('.gs-msg');if(m)m.textContent=t('pending')})
    .catch(function(){if(++n<5){setTimeout(claim,2000);return}var m=card.querySelector('.gs-msg');if(m)m.textContent=t('err')})})()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',onReturn);else onReturn();

window.GostarStore={brand:BRAND,mode:MODE,owns:owns,buy:function(sku){buy(sku)},open:open,restore:restore,badge:badge,price:function(sku){return C.price[sku]},
  sku:C.sku,onChange:function(f){subs.push(f)},entitlements:function(){return st.ent.slice()}};
})();
