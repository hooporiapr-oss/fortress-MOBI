/* GOSTAR STORE — "CHOOSE YOUR EXPERIENCE. CHOOSE YOUR ACCESS."
   One shared, reusable purchase engine for Gostar Digital games. Identical file in every brand's site.
   <script src="/store/store.js" data-brand="focus40" data-mode="live"></script>
   Prepaid access: FOCUS40 per experience or THE COMPLETE TRILOGY, 30 or 365 days; HOOPORIA THE COMPLETE COLLECTION (five premium games) only, 90 days. No subscriptions, no automatic renewal.
   Access starts when the payment succeeds; restoring keeps the original end date. Earlier one-time purchases keep no end date.
   When access ends the game returns to its free preview; personal achievements and records are never touched.
   API: GostarStore.owns(game) · .expires(game) · .buy(sku) · .open(game,{preview:true}) · .restore() · .badge(el,game) · .onChange(fn)
   Payments, access dates and restore codes are verified on the server (Supabase Edge Function "gostar-store" + Stripe Checkout). */
(function(){
'use strict';
var me=document.currentScript||{dataset:{}};
var LEGAL=me.dataset.legal||'/',BRAND=me.dataset.brand||'focus40',MODE=me.dataset.mode==='live'?'live':'test';
var API='https://sdaphocueugzfvjovuxd.supabase.co/functions/v1/'+(me.dataset.api||'gostar-store')+'/';

/* ── Catalog (display only; prices and access periods are enforced on the server) ── */
var CATALOG={focus40:{lang:'focus40-lang',name:'FOCUS40™',code:'F40-XXXX-XXXX-XXXX',price:{30:{one:'$4.99',all:'$9.99'},365:{one:'$19.99',all:'$39.99'}}},
  hooporia:{lang:'rp-lang',name:'HOOPORIA™',code:'HPR-XXXX-XXXX-XXXX',price:{90:{all:'$1.99'}},games:{infinity:'INFINITY',prism:'PRISM',pulse:'PULSE',dominoes:'BASKETBALL DOMINOES'},all:{en:'THE COMPLETE COLLECTION',es:'LA COLECCIÓN COMPLETA'},
    tx:{en:{choose:'ONE COMPLETE ACCESS PASS.\nFIVE PREMIUM GAMES. 90 DAYS. $1.99.',allSub:'BASKETBALL DOMINOES, SHOT CLOCK, INFINITY, PRISM and PULSE'},es:{choose:'UN SOLO PASE COMPLETO.\nCINCO JUEGOS PREMIUM. 90 DÍAS. $1.99.',allSub:'BASKETBALL DOMINOES, SHOT CLOCK, INFINITY, PRISM y PULSE'}}}};
var C=CATALOG[BRAND];
C.games=C.games||{infinity:'INFINITY',prism:'PRISM',pulse:'PULSE'};C.all=C.all||{en:'THE COMPLETE TRILOGY',es:'LA TRILOGÍA COMPLETA'};
if(me.dataset.dominoes&&C.games.dominoes)C.games.dominoes=me.dataset.dominoes; /* SHOT CLOCK shows its own name; the pass is the same: BASKETBALL DOMINOES and SHOT CLOCK open together */
var PRICE=C.price,PLANS=Object.keys(PRICE).map(Number),SINGLES=!!PRICE[PLANS[0]].one; /* SINGLES: games are also sold one by one */
function sku(game,days){return BRAND+'-'+(game==='all'?'trilogy':game)+'-'+days}
function price(s){var m=/-(30|90|365)$/.exec(s||'');return m&&PRICE[m[1]]?PRICE[m[1]][/-trilogy-/.test(s)?'all':'one']:''}

var TX={
 en:{full:'UNLOCK THE FULL EXPERIENCE',previewEnd:'FREE PREVIEW COMPLETE',ended:'YOUR ACCESS HAS ENDED',unlock:'UNLOCK',allSub:'All three experiences · Best value',
   choose:'CHOOSE YOUR EXPERIENCE.\nCHOOSE YOUR ACCESS.',terms1:'Prepaid access · Unlimited play during your period · No subscription · No automatic renewal',
   d30:'30 DAYS',d365:'365 DAYS',p30:'30-day access',p90:'90-day access',p365:'365-day access',starts:'Access starts when your payment succeeds.',
   secure:'Secure checkout by Stripe · Taxes included',until:'Access until',endedOn:'Access ended',lifetime:'Full access',from:'from',
   restoreQ:'Already purchased? Restore',restoreH:'RESTORE PURCHASES',restoreP:'Enter the restore code from your purchase screen or Stripe receipt. Your original access dates are kept.',
   restoreBtn:'RESTORE',back:'‹ Back',opening:'Opening secure checkout…',confirming:'Confirming your purchase…',
   unlocked:'UNLOCKED',thanks:'Thank you. Unlimited play until the date above.',thanksL:'Thank you. Your game is unlocked.',codeL:'YOUR RESTORE CODE',
   codeP:'Keep this code. It is also on your Stripe receipt. Use it to restore your access on any device or browser.',
   copy:'COPY CODE',copied:'COPIED ✓',play:'PLAY NOW',restored:'RESTORED',restoredP:'Your access is restored on this device.',restoredX:'This code is valid, but its access period has ended.',
   notFound:'Code not found. Check it and try again.',err:'Something went wrong. Please try again.',
   pending:'Payment is still processing. Use Restore in a moment with your code.',
   test:'TEST MODE — NO REAL CHARGES',preview:'FREE PREVIEW',fullGame:'FULL GAME',close:'Close',terms:'Terms',privacy:'Privacy'},
 es:{full:'DESBLOQUEA LA EXPERIENCIA COMPLETA',previewEnd:'VISTA PREVIA GRATIS COMPLETADA',ended:'TU ACCESO TERMINÓ',unlock:'DESBLOQUEAR',allSub:'Las tres experiencias · Mejor valor',
   choose:'ELIGE TU EXPERIENCIA.\nELIGE TU ACCESO.',terms1:'Acceso prepagado · Juego ilimitado durante tu periodo · Sin suscripción · Sin renovación automática',
   d30:'30 DÍAS',d365:'365 DÍAS',p30:'Acceso por 30 días',p90:'Acceso por 90 días',p365:'Acceso por 365 días',starts:'El acceso comienza cuando tu pago se completa.',
   secure:'Pago seguro con Stripe · Impuestos incluidos',until:'Acceso hasta el',endedOn:'El acceso terminó el',lifetime:'Acceso completo',from:'desde',
   restoreQ:'¿Ya compraste? Restaurar',restoreH:'RESTAURAR COMPRAS',restoreP:'Escribe el código para restaurar de tu pantalla de compra o de tu recibo de Stripe. Se conservan tus fechas de acceso originales.',
   restoreBtn:'RESTAURAR',back:'‹ Volver',opening:'Abriendo el pago seguro…',confirming:'Confirmando tu compra…',
   unlocked:'DESBLOQUEADO',thanks:'Gracias. Juego ilimitado hasta la fecha de arriba.',thanksL:'Gracias. Tu juego está desbloqueado.',codeL:'TU CÓDIGO PARA RESTAURAR',
   codeP:'Guarda este código. También aparece en tu recibo de Stripe. Úsalo para restaurar tu acceso en cualquier equipo o navegador.',
   copy:'COPIAR CÓDIGO',copied:'COPIADO ✓',play:'JUGAR AHORA',restored:'RESTAURADO',restoredP:'Tu acceso está restaurado en este equipo.',restoredX:'Este código es válido, pero su periodo de acceso terminó.',
   notFound:'Código no encontrado. Revísalo e intenta de nuevo.',err:'Algo salió mal. Intenta de nuevo.',
   pending:'El pago aún se procesa. Usa Restaurar en un momento con tu código.',
   test:'MODO DE PRUEBA — SIN CARGOS REALES',preview:'VISTA PREVIA GRATIS',fullGame:'JUEGO COMPLETO',close:'Cerrar',terms:'Términos',privacy:'Privacidad'}};
function lang(){var l=(document.documentElement.lang||'').slice(0,2);if(l!=='es'&&l!=='en'){try{l=localStorage.getItem(C.lang)}catch(e){}}return l==='es'?'es':'en'}
function t(k){var l=lang(),x=C.tx&&C.tx[l];return x&&x[k]||TX[l][k]}
function date(iso){try{return new Date(iso).toLocaleDateString(lang()==='es'?'es':'en-US',{year:'numeric',month:'long',day:'numeric'})}catch(e){return String(iso).slice(0,10)}}

/* ── Local cache: access plays offline until its end date; codes re-verify with the server on every visit ──
   st.exp[game] = end date (ISO) · null = no end (earlier one-time purchase) · missing = cached before end dates existed */
var KEY='gostar-store:'+BRAND+':'+MODE,st={ent:[],codes:[],exp:{},ended:{}};
try{var s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&Array.isArray(s.ent))st={ent:s.ent,codes:Array.isArray(s.codes)?s.codes:[],exp:s.exp&&typeof s.exp==='object'?s.exp:{},ended:s.ended&&typeof s.ended==='object'?s.ended:{}}}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
var subs=[];function changed(){subs.forEach(function(f){try{f()}catch(e){}});badges.forEach(function(b){paint(b[0],b[1])});try{window.dispatchEvent(new Event('gostar-store-change'))}catch(e){}}
function expires(g){return owns(g)?(st.exp[g]===undefined?null:st.exp[g]):undefined}
function owns(g){if(st.ent.indexOf(g)<0)return false;var e=st.exp[g];return e==null||Date.parse(e)>Date.now()}
function later(a,b){return a===null||b===null?null:(a===undefined?b:(b===undefined?a:(a>b?a:b)))}
function apply(j,replace){/* j: server answer with entitlements, access{game:end|null}, expired{game:end} */
  var acc=j.access||{},ent=Array.isArray(j.entitlements)?j.entitlements:Object.keys(acc);
  if(replace){st.ent=[];st.exp={}}
  ent.forEach(function(g){if(st.ent.indexOf(g)<0)st.ent.push(g);st.exp[g]=later(replace?undefined:st.exp[g],g in acc?acc[g]:null)});
  Object.keys(j.expired||{}).forEach(function(g){if(st.ent.indexOf(g)<0)st.ended[g]=j.expired[g]});
  ent.forEach(function(g){delete st.ended[g]})}
function grant(j,code){apply(j,false);if(code&&st.codes.indexOf(code)<0)st.codes.push(code);save();changed()}
/* A game whose end date passes during play returns to its preview at its next check, with no reload. */
setInterval(function(){var lapsed=st.ent.filter(function(g){return !owns(g)});if(lapsed.length){lapsed.forEach(function(g){st.ended[g]=st.exp[g];st.ent.splice(st.ent.indexOf(g),1);delete st.exp[g]});save();changed()}},30000);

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
'.gs-p{margin:14px auto 0;max-width:360px;font-size:15px;line-height:1.55;color:#d9d6e8}.gs-cy{margin:16px auto 0;white-space:pre-line;font-weight:800;font-size:13px;letter-spacing:.16em;line-height:1.6;color:#ffd77e}'+
'.gs-seg{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:16px;padding:5px;border-radius:999px;border:1px solid rgba(255,255,255,.16);background:rgba(0,0,0,.3)}'+
'.gs-seg button{min-height:46px;border:0;border-radius:999px;background:transparent;color:#cfcbe0;font:inherit;font-weight:700;font-size:14px;letter-spacing:.14em;cursor:pointer}.gs-seg button.on{background:linear-gradient(90deg,#C99A2E,#f3d27a);color:#140d02}'+
'.gs-b{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:64px;margin-top:12px;padding:12px 20px;border-radius:18px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.05);color:#fff;font:inherit;font-weight:700;font-size:15px;letter-spacing:.12em;text-align:left;cursor:pointer}'+
'.gs-b span small{display:block;margin-top:3px;font-weight:500;font-size:12px;letter-spacing:.04em;color:#aaa6c0}.gs-b b{font-size:20px;letter-spacing:.02em;white-space:nowrap}'+
'.gs-b.gold{border-color:#C99A2E;background:linear-gradient(180deg,rgba(201,154,46,.28),rgba(201,154,46,.08));box-shadow:0 0 28px rgba(201,154,46,.22)}.gs-b.gold b{color:#ffd77e}'+
'.gs-b:disabled{opacity:.5;cursor:default}.gs-cta{display:block;width:100%;min-height:58px;margin-top:18px;border-radius:999px;border:0;background:linear-gradient(90deg,#C99A2E,#f3d27a);color:#140d02;font:inherit;font-weight:800;font-size:16px;letter-spacing:.2em;cursor:pointer}'+
'.gs-acc{margin-top:14px;padding:12px 14px;border-radius:14px;border:1px solid rgba(201,154,46,.45);background:rgba(201,154,46,.08);font-size:14px;line-height:1.5;color:#ffe3a6}.gs-acc b{display:block;font-size:12px;letter-spacing:.24em;color:#C99A2E}'+
'.gs-f{margin-top:16px;font-size:12px;line-height:1.6;color:#8f8aa8}.gs-l{min-height:44px;margin-top:6px;border:0;background:none;color:#ffd77e;font:inherit;font-size:14px;letter-spacing:.06em;text-decoration:underline;text-underline-offset:4px;cursor:pointer}'+
'.gs-in{width:100%;min-height:58px;margin-top:16px;border-radius:14px;border:1px solid rgba(255,255,255,.25);background:rgba(0,0,0,.35);color:#fff;font:700 20px/1 ui-monospace,Menlo,monospace;letter-spacing:.12em;text-align:center;text-transform:uppercase}'+
'.gs-code{margin-top:10px;padding:16px 10px;border-radius:14px;border:1px solid rgba(201,154,46,.6);background:rgba(201,154,46,.08);font:700 clamp(18px,5.6vw,24px)/1 ui-monospace,Menlo,monospace;letter-spacing:.1em;color:#ffd77e;user-select:all;-webkit-user-select:all}'+
'.gs-msg{min-height:22px;margin-top:12px;font-size:14px;color:#ff9b9b}.gs-spin{width:38px;height:38px;margin:26px auto 6px;border-radius:50%;border:3px solid rgba(255,255,255,.15);border-top-color:#C99A2E;animation:gs-r .9s linear infinite}@keyframes gs-r{to{transform:rotate(360deg)}}'+
'.gs-badge{display:inline-flex;align-items:center;gap:8px;min-height:44px;margin-top:14px;padding:0 18px;border-radius:999px;border:1px solid rgba(201,154,46,.55);background:rgba(201,154,46,.1);color:#ffd77e;font:inherit;font-weight:600;font-size:13px;letter-spacing:.14em;cursor:pointer}'+
'.gs-badge.own{border-color:rgba(255,255,255,.18);background:transparent;color:#cfcbe0;cursor:default}';
var ov=null,plan=PLANS[0];
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function sheet(build){close(true);var st0=document.getElementById('gs-css');if(!st0){st0=el('style');st0.id='gs-css';st0.textContent=css;document.head.appendChild(st0)}
  ov=el('div','gs-ov');ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');var card=el('div','gs-card');ov.appendChild(card);
  var x=el('button','gs-x','×');x.setAttribute('aria-label',t('close'));x.onclick=function(){close()};card.appendChild(x);
  if(MODE==='test')card.appendChild(el('div','gs-test',t('test')));
  build(card);ov.addEventListener('click',function(e){if(e.target===ov)close()});document.body.appendChild(ov);
  requestAnimationFrame(function(){requestAnimationFrame(function(){if(ov)ov.classList.add('in')})});return card}
function close(now){if(!ov)return;var o=ov;ov=null;if(now){o.remove();return}o.classList.remove('in');setTimeout(function(){o.remove()},350)}
function busy(card,text){card.querySelectorAll('button:not(.gs-x)').forEach(function(b){b.disabled=true});var m=card.querySelector('.gs-msg');if(m){m.style.color='#cfcbe0';m.textContent=text}}
function accLine(g){var e=expires(g);if(e===undefined){return st.ended[g]?t('endedOn')+' '+date(st.ended[g]):''}return e===null?t('lifetime'):t('until')+' '+date(e)}

function offer(box,s,title,sub,gold,card){var b=el('button','gs-b'+(gold?' gold':''));var sp=el('span',null,title);sp.appendChild(el('small',null,sub));b.appendChild(sp);b.appendChild(el('b',null,price(s)));
  b.onclick=function(){buy(s,card)};box.appendChild(b)}
function open(game,o){o=o||{};var L=lang();
  sheet(function(card){var ended=game&&!owns(game)&&st.ended[game];
    card.appendChild(el('div','gs-k',ended?t('ended'):o.preview?t('previewEnd'):t('full')));
    var h=el('h2','gs-h',game&&C.games[game]?C.games[game]:C.name);h.appendChild(el('small',null,C.name));card.appendChild(h);
    if(ended)card.appendChild(el('p','gs-p',accLine(game)));
    card.appendChild(el('div','gs-cy',t('choose')));
    var seg=el('div','gs-seg');PLANS.forEach(function(d){var b=el('button',d===plan?'on':'',t('d'+d));b.type='button';b.setAttribute('aria-pressed',String(d===plan));b.onclick=function(){plan=d;draw()};seg.appendChild(b)});if(PLANS.length>1)card.appendChild(seg);
    var box=el('div');card.appendChild(box);
    function draw(){seg.querySelectorAll('button').forEach(function(b,i){var on=PLANS[i]===plan;b.className=on?'on':'';b.setAttribute('aria-pressed',String(on))});
      box.replaceChildren();var p=t('p'+plan);
      if(SINGLES&&game&&C.games[game]&&!owns(game))offer(box,sku(game,plan),t('unlock')+' '+C.games[game],p,false,card);
      if(!Object.keys(C.games).every(owns))offer(box,sku('all',plan),C.all[L],p+' · '+t('allSub'),true,card);
      if(game&&owns(game)){var a=el('div','gs-acc');a.appendChild(el('b',null,C.games[game]));a.appendChild(document.createTextNode(accLine(game)));box.appendChild(a)}}
    draw();
    card.appendChild(el('p','gs-p',t('terms1')+'. '+t('starts')));
    card.appendChild(el('div','gs-msg'));
    var r=el('button','gs-l',t('restoreQ'));r.onclick=restore;card.appendChild(r);
    var f=el('div','gs-f',t('secure')+' · ');var a=el('a',null,t('terms'));a.href=LEGAL+'terms.html';a.style.color='#ffd77e';var b=el('a',null,t('privacy'));b.href=LEGAL+'privacy.html';b.style.color='#ffd77e';f.appendChild(a);f.appendChild(document.createTextNode(' · '));f.appendChild(b);card.appendChild(f)})}
function buy(s,card){if(!card)card=sheet(function(c){c.appendChild(el('div','gs-spin'));c.appendChild(el('div','gs-msg'))});busy(card,t('opening'));
  var u=new URL(location.href);u.hash='';
  post('checkout',{sku:s,lang:lang(),return_url:u.toString()}).then(function(j){if(!j.url)throw new Error('url');location.href=j.url})
  .catch(function(){var m=card.querySelector('.gs-msg');if(m){m.style.color='#ff9b9b';m.textContent=t('err')}card.querySelectorAll('button').forEach(function(b){b.disabled=false})})}
function restore(){sheet(function(card){card.appendChild(el('div','gs-k',t('restoreH')));card.appendChild(el('p','gs-p',t('restoreP')));
  var i=el('input','gs-in');i.placeholder=C.code;i.autocapitalize='characters';i.autocomplete='off';i.spellcheck=false;card.appendChild(i);
  var go=el('button','gs-cta',t('restoreBtn'));card.appendChild(go);var m=el('div','gs-msg');card.appendChild(m);
  var b=el('button','gs-l',t('back'));b.onclick=function(){open(null)};card.appendChild(b);
  function run(){var code=i.value.trim().toUpperCase();if(code.replace(/[^A-Z0-9]/g,'').length<12){m.textContent=t('notFound');return}busy(card,'…');
    post('restore',{codes:[code]}).then(function(j){if(!j.valid||!j.valid.length){card.querySelectorAll('button').forEach(function(x){x.disabled=false});m.style.color='#ff9b9b';m.textContent=t('notFound');return}
      grant(j,code);var ent=j.entitlements||[];
      if(!ent.length){done(t('restoreH'),t('restoredX'),null,Object.keys(j.expired||{}),true);return}
      done(t('restored'),t('restoredP'),null,ent)})
    .catch(function(){card.querySelectorAll('button').forEach(function(x){x.disabled=false});m.style.color='#ff9b9b';m.textContent=t('err')})}
  go.onclick=run;i.addEventListener('keydown',function(e){if(e.key==='Enter')run()});setTimeout(function(){try{i.focus()}catch(e){}},400)})}
function done(head,text,code,ent,endedOnly){sheet(function(card){card.appendChild(el('div','gs-k',head));
  var names=(ent||[]).map(function(g){return C.games[g]}).filter(Boolean);var h=el('h2','gs-h',names.length===Object.keys(C.games).length&&names.length>1?C.all[lang()]:names.join(' · '));h.appendChild(el('small',null,C.name));card.appendChild(h);
  var lines=(ent||[]).filter(function(g){return C.games[g]}).map(function(g){return accLine(g)}),same=lines.every(function(x){return x===lines[0]});
  if(lines.length){var a=el('div','gs-acc');if(same)a.appendChild(document.createTextNode(lines[0]));else(ent||[]).forEach(function(g){var r=el('div',null,C.games[g]+' · '+accLine(g));a.appendChild(r)});card.appendChild(a)}
  card.appendChild(el('p','gs-p',text));
  if(code){card.appendChild(el('div','gs-k',t('codeL'))).style.marginTop='22px';card.appendChild(el('div','gs-code',code));
    var cp=el('button','gs-l',t('copy'));cp.onclick=function(){var ok=function(){cp.textContent=t('copied')};try{navigator.clipboard.writeText(code).then(ok,ok)}catch(e){ok()}};card.appendChild(cp);
    card.appendChild(el('div','gs-f',t('codeP')))}
  var p=el('button','gs-cta',endedOnly?t('back').replace('‹ ',''):t('play'));p.onclick=function(){endedOnly?open(null):close()};card.appendChild(p)})}

/* ── Badges: "FREE PREVIEW · UNLOCK FROM …" or "★ FULL GAME · UNTIL …" in each game menu ── */
var badges=[];
function paint(e,g){e.replaceChildren();var o=owns(g),b=el('button','gs-badge'+(o?' own':''));
  if(o){var x=expires(g);b.textContent='★ '+t('fullGame')+(x?' · '+t('until')+' '+date(x):'');b.disabled=true}
  else{b.textContent=t('preview')+' · '+t('unlock')+' '+(SINGLES?t('from')+' '+PRICE[PLANS[0]].one:PRICE[PLANS[0]].all);b.onclick=function(){open(g)}}e.appendChild(b)}
function badge(e,g){if(!e)return;badges.push([e,g]);paint(e,g)}

/* ── Return from Stripe, and background re-verification ── */
function onReturn(){var q=new URLSearchParams(location.search),sid=q.get('store_paid');
  if(q.get('store_cancel')){cleanURL();return}
  if(!sid){if(st.codes.length)post('restore',{codes:st.codes}).then(function(j){if(Array.isArray(j.entitlements)&&Array.isArray(j.valid)){apply(j,true);st.codes=j.valid;save();changed()}}).catch(function(){});return}
  cleanURL();var card=sheet(function(c){c.appendChild(el('div','gs-k',t('confirming')));c.appendChild(el('div','gs-spin'));c.appendChild(el('div','gs-msg'))});var n=0;
  (function claim(){post('claim',{session_id:sid}).then(function(j){
      if(j.paid){grant(j,j.code);var ent=(j.entitlements||[]).length?j.entitlements:[];done(t('unlocked'),j.expires?t('thanks'):t('thanksL'),j.code,ent);return}
      if(++n<5){setTimeout(claim,2000);return}var m=card.querySelector('.gs-msg');if(m)m.textContent=t('pending')})
    .catch(function(){if(++n<5){setTimeout(claim,2000);return}var m=card.querySelector('.gs-msg');if(m)m.textContent=t('err')})})()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',onReturn);else onReturn();

window.GostarStore={brand:BRAND,mode:MODE,owns:owns,expires:expires,ended:function(g){return st.ended[g]||null},date:date,
  buy:function(s){buy(s)},open:open,restore:restore,badge:badge,price:price,plans:PLANS,sku:sku,
  refresh:function(){badges.forEach(function(b){paint(b[0],b[1])})},onChange:function(f){subs.push(f)},entitlements:function(){return st.ent.filter(owns)}};
})();
