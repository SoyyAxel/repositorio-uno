{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const PAGES=['precios','conocenos','mapa','aventureros','evento'];
let lastScroll=0, lastFocus=null;

// ---------- páginas (hash) ----------
function showPage(){
  const h=location.hash.slice(1);
  closeModals(true);
  $$('.page').forEach(p=>{p.hidden=p.id!==h});
  const pg=PAGES.includes(h)?document.getElementById(h):null;
  document.body.style.overflow=pg?'hidden':'';
  if(pg){pg.scrollTop=0;fitIn(pg);$('.back',pg).focus({preventScroll:true});}
  else if(h==='inicio'){history.replaceState(null,'',location.pathname+location.search);scrollTo({top:0,behavior:'smooth'});}
  else if(h){const el=document.getElementById(h);if(el)el.scrollIntoView();}
  if(typeof renderCart==='function')renderCart();
  const up=($('.fab.up')||{classList:{toggle(){}}});if(up)up.classList.toggle('hide',!!pg||scrollY<innerHeight*.9);
}
window.addEventListener('hashchange',showPage);
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(a){
    const h=a.getAttribute('href').slice(1);
    const vis=(id)=>{const el=document.getElementById(id);return el&&el.offsetParent!==null};
    // en computadora, los enlaces de móvil apuntan a su pareja d-
    let id=h; if(!PAGES.includes(h)&&!vis(h)){const alt=h.startsWith('m-')?'d-'+h.slice(2):h.startsWith('d-')?'m-'+h.slice(2):h;if(vis(alt))id=alt;}
    if(!PAGES.includes(id)){e.preventDefault();$('#menu').hidden=true;closeModals(true);
      if($('.page:not([hidden])')){history.replaceState(null,'',location.pathname+location.search);$$('.page').forEach(p=>p.hidden=true);document.body.style.overflow='';}
      if(id==='inicio'){scrollTo({top:0,behavior:'smooth'});}else{const el=document.getElementById(id);if(el)el.scrollIntoView({behavior:'smooth'});}
      ($('.fab.up')||{classList:{toggle(){}}}).classList.toggle('hide',id==='inicio');renderCart();}
    else if(!$('.page:not([hidden])')){lastScroll=scrollY;}
  }
  if(e.target.closest('[data-close]')){history.length>1&&PAGES.includes(location.hash.slice(1))?history.back():closePage();}
  if(e.target.closest('[data-menu]')){$('#menu').hidden=false;$('#menu a').focus();}
  if(e.target.closest('[data-menu-close]'))$('#menu').hidden=true;
  const pc=e.target.closest('[data-pclose]'); if(pc){const st=pc.closest('.pon');if(st){st.classList.remove('pon');$$('.pin.act',st).forEach(p=>p.classList.remove('act'));}return;}
  const pop=e.target.closest('[data-pop]'); if(pop){const st=pop.closest('.st');const pn=st&&$('.mpanel',st);
    if(pn){$$('[data-pcard]',pn).forEach(c=>c.hidden=c.dataset.pcard!==pop.dataset.pop);$$('.pin.act',st).forEach(p=>p.classList.remove('act'));pop.classList.add('act');st.classList.add('pon');if(typeof fitIn==='function')fitIn(pn);const cd=$('[data-pcard]:not([hidden]) .pop',pn);if(cd){cd.classList.remove('pin-in');void cd.offsetWidth;cd.classList.add('pin-in');}}
    else openModal('pop-'+pop.dataset.pop,pop);}
  const ch=e.target.closest('[data-char]'); if(ch)openModal('char-'+ch.dataset.char,ch);
  if(e.target.closest('[data-mclose]')||e.target.classList.contains('modal'))closeModals();
});
function closePage(){history.replaceState(null,'',location.pathname+location.search);showPage();scrollTo(0,lastScroll);}
function openModal(id,from){lastFocus=from;const m=document.getElementById(id);m.hidden=false;m.scrollTop=0;fitIn(m);const pp=$('.pop',m);if(pp&&matchMedia('(hover:hover)').matches)tilt(pp);($('[data-mclose]',m)||m).focus?.();}
function closeModals(silent){$$('.modal').forEach(m=>m.hidden=true);if(!silent&&lastFocus)lastFocus.focus({preventScroll:true});}
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  if($('.modal:not([hidden])'))return closeModals();
  if(!$('#menu').hidden)return $('#menu').hidden=true;
  if($('.page:not([hidden])'))closePage();
});

// ---------- carruseles ----------
$$('.car').forEach(car=>{
  const cards=$$('.card',car); let i=0;
  const go=d=>{
    const old=cards[i]; i=(i+d+cards.length)%cards.length;
    car.classList.toggle('back',d<0);
    cards.forEach(c=>c.classList.remove('out'));
    old.classList.remove('on');old.classList.add('out');
    cards[i].classList.add('on');
  };
  $('.prev',car).onclick=()=>go(-1); $('.next',car).onclick=()=>go(1);
  car.tabIndex=-1;
  car.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')go(-1);if(e.key==='ArrowRight')go(1);});
  let x0=null;
  car.addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});
  car.addEventListener('touchend',e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>45)go(dx<0?1:-1);x0=null;});
});

// ---------- galería: corre sola de izquierda a derecha y acelera al hacer scroll ----------
const strips=$$('.strip'); let boost=0, lastY=scrollY, off=0, prevT=performance.now();
addEventListener('scroll',()=>{boost=Math.min(boost+Math.abs(scrollY-lastY)*.9,900);lastY=scrollY;},{passive:true});
function loop(t){
  const dt=Math.min(64,t-prevT); prevT=t;
  off+=(40+boost)*dt/1000; boost*=.92;
  strips.forEach(s=>{
    const sec=s.closest('.st'); if(!sec.offsetParent)return;
    const sw=s.firstElementChild.getBoundingClientRect().width; if(!sw)return;
    const x=(off%sw)-sw; s.style.transform=`translate3d(${x}px,0,0)`;
  });
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches)requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
function moveStrips(){}
// ---------- formulario ----------
$$('.evf').forEach(f=>f.addEventListener('submit',e=>{
  e.preventDefault(); let ok=true;
  $$('.fi[required]',f).forEach(i=>{const bad=!i.value.trim()||(i.type==='email'&&!/^\S+@\S+\.\S+$/.test(i.value));i.classList.toggle('bad',bad);if(bad)ok=false;});
  toast(ok?'¡Listo! Tu solicitud quedó lista. (Es una página de muestra: todavía no se envía a ningún correo.)':'Revisa los campos marcados en rojo: nombre de contacto, correo y teléfono.');
  if(ok)f.reset();
}));
function toast(msg){const t=document.createElement('div');t.className='toast';t.setAttribute('role','status');t.textContent=msg;document.body.append(t);setTimeout(()=>t.remove(),4200);}



// ---------- textos que se ajustan a su caja ----------
function fitIn(root){
  $$('.t:not(.nw)',root).forEach(b=>{
    const p=b.firstElementChild; if(!p||!b.clientHeight)return;
    let f=1; b.style.setProperty('--f',1);
    while(f>.62&&(p.scrollHeight>b.clientHeight+1||p.scrollWidth>b.clientWidth+1)){f-=.03;b.style.setProperty('--f',f.toFixed(2));}
  });
}
let fitT; const fitAll=()=>{clearTimeout(fitT);fitT=setTimeout(()=>{fitIn(document);},120)};
addEventListener('resize',fitAll); document.fonts&&document.fonts.ready.then(fitAll); addEventListener('load',fitAll);
// ---------- tarjetas que se inclinan con el mouse ----------
function tilt(el){
  if(el.dataset.tilt)return; el.dataset.tilt=1; el.classList.add('tilt');
  const sh=document.createElement('i'); sh.className='shine'; el.append(sh);
  el.addEventListener('mousemove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    el.style.transform=`rotateY(${(x-.5)*14}deg) rotateX(${(.5-y)*10}deg) scale(1.03)`;el.style.setProperty('--mx',x*100+'%');el.style.setProperty('--my',y*100+'%');});
  el.addEventListener('mouseleave',()=>{el.style.transform='';});
}
// ---------- boletos y carrito ----------
const TK={adulto:['Adolescentes y adultos',180],nino:['Niñ@s de 80 cm a 1.40 m',180],peque:['Peques de menos de 80 cm',0],disc:['Personas con discapacidad',0],insen:['Adultos mayores con INSEN',90]};
let cart={}; try{cart=JSON.parse(localStorage.getItem('ma-cart')||'{}')||{}}catch(e){cart={}}
const money=n=>n?'$'+n.toLocaleString('es-MX'):'Gratis';
function save(){try{localStorage.setItem('ma-cart',JSON.stringify(cart))}catch(e){}}
function count(){return Object.values(cart).reduce((a,b)=>a+b,0)}
function total(){return Object.entries(cart).reduce((a,[k,q])=>a+TK[k][1]*q,0)}
function renderCart(bump){
  const n=count(), fab=$('.fab.cart');
  $('.n',fab).textContent=n; fab.classList.toggle('hide',!n&&location.hash!=='#precios');
  if(bump){fab.classList.remove('bump');void fab.offsetWidth;fab.classList.add('bump');}
  $$('.tk').forEach(b=>{const q=cart[b.dataset.tk]||0;b.classList.toggle('sel',q>0);$('.cnt',b).textContent=q;b.setAttribute('aria-label',`${TK[b.dataset.tk][0]}: ${q} en el carrito. Toca para agregar uno`);});
  const keys=Object.keys(cart).filter(k=>cart[k]>0);
  $('#clist').innerHTML=keys.length?keys.map(k=>`<div class="ci"><div><b>${TK[k][0]}</b><small>${money(TK[k][1])} c/u</small></div><div class="qty"><button data-q="${k}" data-d="-1" aria-label="Quitar uno">−</button><span>${cart[k]}</span><button data-q="${k}" data-d="1" aria-label="Agregar uno">+</button></div><div class="sub">${money(TK[k][1]*cart[k])}</div></div>`).join(''):'<p class="empty">Aún no tienes boletos. Toca las tarjetas de precios para agregarlos.</p>';
  $('#ctot').textContent='$'+total().toLocaleString('es-MX'); $('#cgo').disabled=!keys.length;
}
function addTk(k,d){cart[k]=Math.max(0,(cart[k]||0)+d);if(!cart[k])delete cart[k];save();renderCart(d>0);}
document.addEventListener('click',e=>{
  const m=e.target.closest('[data-tkminus]'); if(m){e.stopPropagation();addTk(m.dataset.tkminus,-1);return;}
  const t=e.target.closest('.tk'); if(t){addTk(t.dataset.tk,1);if(count()===1)hint('¡Agregado al carrito! Toca otra vez para sumar');return;}
  const q=e.target.closest('[data-q]'); if(q){addTk(q.dataset.q,+q.dataset.d);return;}
  if(e.target.closest('[data-cart]')){step(1);openModal('carrito',e.target.closest('[data-cart]'));return;}
  if(e.target.closest('[data-addmore]')){closeModals(true);location.hash='precios';}
},true);
function step(n){$$('#carrito [data-step]').forEach(s=>s.hidden=s.dataset.step!=n);$$('#carrito .steps li').forEach((l,i)=>{l.classList.toggle('on',i===n-1);l.classList.toggle('done',i<n-1);});$('#carrito').scrollTop=0;}
const PMI={tarjeta:'',spei:'Al confirmar te damos una CLABE de ejemplo para transferir. Tus boletos se activan cuando se refleje el pago.',oxxo:'Al confirmar te damos una referencia de ejemplo para pagar en cualquier OXXO (puede tardar hasta 24 h en reflejarse).',taquilla:'Apartas tus boletos y pagas al llegar al parque mostrando tu folio.'};
const PMN={tarjeta:'Tarjeta',spei:'Transferencia SPEI',oxxo:'Efectivo en OXXO',taquilla:'Pago en taquilla'};
function payUI(){const f=$('#payf'),m=f.metodo.value;$('#cardf').hidden=m!=='tarjeta';$('#pmi').textContent=PMI[m];const t=total();$('#ptot').textContent=money(t)||'$0';$('#pgo').textContent=m==='tarjeta'?(t?`Pagar ${money(t)}`:'Confirmar reservación'):(m==='taquilla'?'Apartar mis boletos':'Generar referencia');}
$('#cgo').onclick=()=>{if(!count())return;step(2);const d=$('#payf').fecha;if(!d.min){const t=new Date();d.min=t.toISOString().slice(0,10);}payUI();};
$('#payf').addEventListener('change',payUI);
$('#payf').addEventListener('input',e=>{const i=e.target;if(i.name==='num'){i.value=i.value.replace(/\D/g,'').slice(0,16).replace(/(.{4})(?=.)/g,'$1 ');}if(i.name==='exp'){let v=i.value.replace(/\D/g,'').slice(0,4);if(v.length>2)v=v.slice(0,2)+'/'+v.slice(2);i.value=v;}if(i.name==='cvv'){i.value=i.value.replace(/\D/g,'').slice(0,4);}i.classList.remove('bad');});
$('#carrito').addEventListener('click',e=>{if(e.target.closest('[data-back]'))step(1);if(e.target.closest('[data-done]')){closeModals(true);step(1);location.hash='inicio';}});
$('#payf').addEventListener('submit',e=>{e.preventDefault();const f=e.target,m=f.metodo.value;let ok=true;
  const req=['fecha','nombre','correo'].concat(m==='tarjeta'?['num','exp','cvv']:[]);
  req.forEach(n=>{const i=f[n];let bad=!i.value.trim();if(n==='correo')bad=!/^\S+@\S+\.\S+$/.test(i.value);if(n==='num')bad=i.value.replace(/\D/g,'').length<15;if(n==='exp'){const[mm,aa]=i.value.split('/');bad=!(+mm>=1&&+mm<=12&&aa&&aa.length===2);}if(n==='cvv')bad=i.value.length<3;i.classList.toggle('bad',bad);if(bad)ok=false;});
  if(!ok){toast('Revisa los campos marcados en rojo.');$('.in.bad',f)?.focus();return;}
  const fol='MA-'+Math.random().toString(36).slice(2,8).toUpperCase(),t=total(),n=count();
  const fecha=new Date(f.fecha.value+'T12:00').toLocaleDateString('es-MX',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  const extra={tarjeta:`Pago con tarjeta terminación ${f.num.value.replace(/\D/g,'').slice(-4)} (simulado).`,spei:'CLABE de ejemplo: 000 000 0000 0000 0000. Usa tu folio como concepto.',oxxo:`Referencia de ejemplo: ${Math.random().toString().slice(2,16)}. Válida por 48 h.`,taquilla:'Muestra este folio en taquilla y paga al llegar.'}[m];
  $('#conf').innerHTML=`<div class="cf"><div>Tu folio</div><div class="fol">${fol}</div><dl><dt>Visita</dt><dd>${fecha}</dd><dt>Boletos</dt><dd>${n}</dd><dt>Total</dt><dd>${money(t)||'$0'}</dd><dt>Pago</dt><dd>${PMN[m]}</dd></dl><p style="margin:10px 0 0">${extra}</p></div><p class="note">Te enviaríamos tus boletos a <b>${f.correo.value.replace(/[<>&"]/g,'')}</b>. Prototipo de diseño: no se cobró nada y no se guardó ningún dato.</p>`;
  f.num.value='';f.exp.value='';f.cvv.value='';cart={};save();renderCart();step(3);});
function hint(t){const h=document.createElement('div');h.className='hint';h.textContent=t;document.body.append(h);setTimeout(()=>h.remove(),2600);}
// botón de inicio flotante
addEventListener('scroll',()=>($('.fab.up')||{classList:{toggle(){}}}).classList.toggle('hide',scrollY<innerHeight*.9||!!$('.page:not([hidden])')),{passive:true});

showPage(); moveStrips(); renderCart(); fitAll();
}
