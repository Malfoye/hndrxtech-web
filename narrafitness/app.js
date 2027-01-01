{
const $=i=>document.getElementById(i),SETS=3,REST=90,{min,max,round}=Math;
const I={ini:'<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',ej:'<path d="M7 6v12M17 6v12M4 9v6M20 9v6M7 12h10"/>',ru:'<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',pr:'<path d="M5 20v-7M12 20V5M19 20v-10"/>',rk:'<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3.500 5M17 6h3c0 3-1 5-3.500 5M12 14v4M8 20h8"/>',go:'<path d="m9 6 6 6-6 6"/>',bk:'<path d="m15 6-6 6 6 6"/>',ck:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',pause:'<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>',play:'<path d="M8 5v14l11-7z"/>'};
const ic=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const muOf={};for(const m in MU)MU[m][1].forEach(p=>muOf[p]=m);
const mus=a=>[...new Set(a.map(p=>muOf[p]))],musN=a=>mus(a).map(m=>MU[m][0]);
const cap=s=>s[0].toUpperCase()+s.slice(1).toLowerCase(),join=a=>cap(a.join(', ').replace(/, ([^,]*)$/,' y $1'));
const EQN={maq:'Máquina o polea',pesas:'Pesas',casa:'Sin equipo'};
const LV=[['nuevo','Principiante'],['sabe','Intermedio'],['avanzado','Avanzado']];
const secs=k=>/s$/.test(EX[k][1]),reps=k=>`${SETS} series de ${EX[k][1]}`;
const img=(k,l=1)=>`<img src="img/${k}.webp" alt="" width="360" height="360"${l?' loading="lazy"':''}>`;
const row=(k,a='')=>`<button class="row" data-ex="${k}"${a}>${img(k,0)}<span><b>${EX[k][0]}</b><span>${reps(k)}</span></span>${ic('go')}</button>`;
const press=(el,f)=>[...el.children].forEach(b=>b.setAttribute('aria-pressed',!!f(b)));

/* ---------- lo guardado en este dispositivo ---------- */
const KEY='narra-fitness-1',D0={days:3,pos:0,unit:'kg',place:'gym',lvl:'sabe',set:0,at:0,wiped:0,uid:null,nick:'',kg:null,cm:null,sex:null,pr:[],log:[],cur:null};
let S={...D0};try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&Array.isArray(x.log))S={...D0,...x}}catch{}
if(!PLAN[S.days])S.days=3;if(S.log.length||S.cur)S.set=1;S.log=S.log.filter(l=>l&&l.t&&l.ex);S.log.forEach(l=>l.g??=S.days);if(!Array.isArray(S.pr))S.pr=[];if(S.cur&&!(S.cur.l||[]).every(k=>EX[k]))S.cur=null;
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}},save=big=>{if(big)S.at=Date.now();keep();if(big)push()};
const LB=2.20462,show=w=>w==null?'':S.unit=='kg'?+(+w).toFixed(1):round(w*LB),read=v=>{const n=parseFloat(String(v).replace(',','.'));return isFinite(n)&&n>=0&&n<2000?S.unit=='kg'?n:n/LB:null};
const day=t=>new Date(t).toLocaleDateString('sv'),monday=(t=Date.now())=>{const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return d};
const plan=()=>S.place=='casa'?Array(S.days).fill('casa'):S.lvl=='nuevo'?Array.from({length:S.days},(_,i)=>i%2?'maquinas2':'maquinas'):PLAN[S.days];
const nextK=()=>plan()[S.pos%S.days],mins=n=>round(n*8/5)*5,num=n=>n.toLocaleString('es-MX');

/* ---------- puntos y niveles ----------
   Puntos (ranking): 50 por entrenar y 10 por serie, hasta 350 al día.
   Nivel: cumplir tu semana vale 7 días, sin importar si entrenas 2 o 6 veces. Leyenda son 365 días, un año.
   Prestigio: al llegar a Leyenda puedes volver al nivel 1 con una insignia. S.pr guarda cuándo se hizo cada uno. */
const TOP=20,TIER=[[1,'Novato'],[4,'Constante'],[8,'Fuerte'],[12,'Bestia'],[16,'Titán'],[20,'Leyenda']];
const xpDays=()=>{const d={};for(const l of S.log){const k=day(l.t);d[k]=min(350,(d[k]||0)+50+10*Object.values(l.ex).flat().length)}return d};
const xpAll=()=>Object.values(xpDays()).reduce((a,b)=>a+b,0),xpWeek=()=>{const m=day(monday());return Object.entries(xpDays()).reduce((a,[k,v])=>k>=m?a+v:a,0)};
const YEAR=365,PMAX=10;
const daysIn=()=>{const w={},from=S.pr.at(-1)||0;for(const l of S.log)if(l.t>from)(w[day(monday(l.t))]??={})[day(l.t)]=7/l.g;return Object.values(w).reduce((a,d)=>a+min(7,Object.values(d).reduce((x,y)=>x+y,0)),0)};
const need=n=>n<3?n-1:round(YEAR*((n-1)/(TOP-1))**1.6),levelOf=x=>{let n=1;while(n<TOP&&x+1e-6>=need(n+1))n++;return n},level=()=>levelOf(daysIn());
const toGo=(n,x)=>{const k=max(1,Math.ceil((need(n)-x)*S.days/7-1e-6));return k==1?'Te falta 1 entrenamiento':`Te faltan ${k} entrenamientos`};
const weeks=x=>{const w=Math.ceil((need(TOP)-x)/7-1e-6);return w<2?'Una semana':`Unas ${w} semanas`};
const rankRow=()=>({n:S.nick,x:xpAll(),l:level(),...(S.pr.length?{p:S.pr.length}:{})});
// insignias: cada prestigio tiene un pico más y otro color, tenis incluidos
const PC=['#e2402f','#c77a3f','#b9c3d6','#f0b429','#3f8cff','#2fbf71','#9b5cff','#ff4fa0','#19c5d9','#f4f6fa','#14161d'];
const badge=(p,off)=>{const n=5+p,q=[];for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2,d=i%2?17.5:23;q.push((24+d*Math.cos(a)).toFixed(1)+','+(24+d*Math.sin(a)).toFixed(1))}return`<svg class="bdg${off?' off':''}" viewBox="0 0 48 48" role="img" aria-label="Prestigio ${p}${off?', todavía no':''}"><polygon points="${q.join(' ')}" fill="${PC[p]}" stroke="${p==10?'#f0b429':'#0004'}"/><circle cx="24" cy="24" r="12.5" fill="#141720" stroke="${p==10?'#f0b429':'#fff8'}"/><text x="24" y="29.500" text-anchor="middle">${p}</text></svg>`};
const title=(n,p=S.pr.length)=>`${p?badge(p):''}Nivel ${n}, ${tier(n)[1]}`;
const tier=n=>TIER.findLast(t=>t[0]<=n),pic='<img src="img/guy.webp" alt="" width="400" height="640" loading="lazy">';
const xbar=(x,n=levelOf(x))=>{const a=need(n),b=need(n+1),f=n>=TOP?1:(x-a)/(b-a);return`<div class="xp" role="progressbar" aria-valuenow="${round(f*100)}" aria-label="Avance al siguiente nivel"><i style="width:${f*100}%"></i></div>`};
const lastOf=k=>{for(let i=S.log.length-1;i>=0;i--)if(S.log[i].ex[k]?.length)return S.log[i].ex[k];return null};
const toast=t=>{const e=$('toast');e.textContent=t;try{e.hidePopover();e.showPopover()}catch{}e.offsetWidth;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>{e.classList.remove('on');setTimeout(()=>{if(!e.classList.contains('on'))try{e.hidePopover()}catch{}},250)},2600)};

/* ---------- personaje ---------- */
let guy=null;const js=u=>new Promise((y,n)=>{const s=document.createElement('script');s.src=u+'?v=1798782424';s.async=false;s.onload=y;s.onerror=n;document.head.append(s)});
let where='home';
const put=id=>{where=id;if(guy)guy.place($(id));$('tag').hidden=true};
const demo=k=>{if(!guy)return;const e=EX[k];guy.light(e[4],e[5]);forms([]);guy.move(k,YAW[SIDE[k]??0],forms);guy.play(still?0:1);plays()};
/* botones para ver el movimiento bien hecho y los errores comunes: en la ficha van sobre la figura, en el gym dentro de Cómo se hace */
let fms=[];const X='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
function forms(l){if(l)fms=l;const on=guy?guy.mode():'good';for(const f of document.querySelectorAll('.forms')){f.hidden=!fms.length;f.innerHTML=fms.length?(f.dataset.t?`<p>${f.dataset.t}</p>`:'')+`<div role="group" aria-label="Bien hecho y errores comunes">${[['good','Bien hecho'],...fms].map(([i,t])=>`<button data-f="${i}" aria-pressed="${i==on}">${i=='good'?ic('ck'):X}${t}</button>`).join('')}</div>`:''}$('sfig').classList.toggle('fx',!!fms.length)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b||!guy)return;guy.show(b.dataset.f);if(!still){guy.play(1);plays()}for(const x of b.parentNode.children)x.setAttribute('aria-pressed',x==b);b.scrollIntoView({block:'nearest',inline:'center',behavior:still?'auto':'smooth'})});
const plays=()=>{for(const b of[$('splay'),$('gplay')]){const on=guy&&guy.playing();b.innerHTML=ic(on?'pause':'play');b.setAttribute('aria-label',on?'Pausar movimiento':'Ver movimiento');b.hidden=!guy}};
$('splay').onclick=$('gplay').onclick=()=>{guy.play(guy.playing()?0:1);plays()};
const noGL=(el,k)=>{if(!guy)el.style.background=`#3f485e url(img/${k}.webp) center/contain no-repeat`};

const FR=-.35,BK=Math.PI-.4;
const forMu=m=>{const p=MU[m][1],main=Object.keys(EX).filter(k=>p.includes(EX[k][4][0])),also=Object.keys(EX).filter(k=>!main.includes(k)&&EX[k][4].some(x=>p.includes(x)));return[...main,...also]};
/* pone al personaje donde va en cada pantalla */
function stage3d(){if($('gym').open||$('sheet').open)return;
 if(view=='progreso')return look();
 if(view=='ejercicios'&&W=='ej'){put('body');if(guy){guy.move(null);guy.light(fm?MU[fm][1]:[])}return sides()}
 if(view!='inicio')return;put('home');if(!guy)return;guy.move(null);guy.light(S.set&&!restDay()?[...new Set((S.cur?S.cur.l:RU[nextK()][2]).flatMap(k=>EX[k][4]))]:[]);guy.face(FR)}
let bk=0;const sides=()=>{press($('side'),b=>b.id=='s'+bk);$('tag').lastElementChild.textContent=fm?MU[fm][0]:''};
function pickMu(m,turn=true){fm=m;if(m&&turn){bk=MU[m][3];if(guy)guy.face(bk?BK:FR)}lib();stage3d();const c=$('fm').querySelector('[aria-pressed=true]');$('fm').scrollTo({left:c.offsetLeft-$('fm').offsetLeft-60,behavior:still?'auto':'smooth'})}
$('side').onclick=e=>{const b=e.target.closest('button');if(!b)return;bk=+b.id[1];if(guy)guy.face(bk?BK:FR);sides()};
function wire(){guy.onpick=p=>{if(where=='body')pickMu(muOf[p],false)};
 guy.onturn=()=>{const b=+guy.back();if(where=='body'&&b!=bk){bk=b;sides()}};
 guy.onframe=()=>{const t=$('tag');if(where!='body'||!fm)return t.hidden=true;if(t.parentNode!=$('body'))$('body').append(t);const b=guy.back()==!!MU[fm][3];t.hidden=!b;if(!b)return;let[x,y]=guy.anchor(MU[fm][1][0]);x=min(x,$('body').clientWidth-86-t.lastElementChild.offsetWidth+16);t.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`}}

/* ---------- inicio: qué toca hoy ---------- */
function week(){const m=monday(),done=new Set(S.log.map(l=>day(l.t))),now=day(Date.now());
 return`<div class="days">${['L','M','M','J','V','S','D'].map((n,i)=>{const d=new Date(m);d.setDate(d.getDate()+i);const k=day(d),on=done.has(k);return`<i class="${on?'on':''} ${k==now?'now':''}"><u>${on?ic('ck'):''}</u>${n}</i>`}).join('')}</div>`}
const inWeek=()=>new Set(S.log.filter(l=>l.t>=+monday()).map(l=>day(l.t))).size;
const restDay=()=>!S.cur&&S.log.length&&day(S.log.at(-1).t)==day(Date.now());
/* primera vez: tres preguntas */
let q=0;
const ASK=[['¿Dónde vas a entrenar?','place',[['gym','En un gym'],['casa','En mi casa, sin equipo']]],['¿Cuál es tu nivel?','lvl',[['nuevo','Principiante','Nunca he entrenado, o llevo pocos meses'],['sabe','Intermedio','Ya sé hacer los ejercicios básicos'],['avanzado','Avanzado','Llevo años entrenando seguido']]],['¿Cuántos días por semana?','days',Object.keys(PLAN).map(d=>[d,d])]];
function ask(f){const[t,key,o]=ASK[q];$('hero').className='stage asking';
 $('say').innerHTML=q?`<p class="k">Pregunta ${q+1} de 3</p><h1>${t}</h1>`:`<h1>Te decimos qué hacer en el gym</h1><p>Tu rutina, cómo se hace cada ejercicio y tus pesos anotados. Gratis.</p>`;
 $('do').innerHTML=`${q?'':`<h2>${t}</h2>`}<div class="opts${key=='days'?' ds':''}">${o.map(x=>`<button data-v="${x[0]}"><b>${x[1]}</b>${x[2]?`<span>${x[2]}</span>`:''}</button>`).join('')}</div>${q?`<button class="quiet" id="qb">Regresar</button>`:`<a class="quiet" href="#ejercicios">Solo quiero ver ejercicios</a>`}`;
 $('do').querySelector('.opts').onclick=e=>{const b=e.target.closest('button');if(!b)return;S[key]=key=='days'?+b.dataset.v:b.dataset.v;
  if(q==2){S.set=1;S.pos=0;q=0;save(1);hoy();stage3d();scrollTo(0,0);$('hgo').focus({preventScroll:true})}else{q++;ask(1)}};
 if(q)$('qb').onclick=()=>{q--;ask(1)};if(f)$('do').querySelector('button').focus({preventScroll:true})}
function hoy(){for(const i of['hoy','homeru'])$(i).hidden=!S.set;if(!S.set)return ask();
 const c=S.cur,k=c?c.k:nextK(),n=c?c.n:RU[k][0],l=c?c.l:RU[k][2],w=inWeek(),rd=restDay(),x=daysIn(),lv=levelOf(x);$('hero').className='stage';
 $('say').innerHTML=`<p class="k">${c?'Lo dejaste a la mitad':rd?'Ya entrenaste hoy':'Hoy te toca'}</p><h1>${rd?'Buen trabajo, descansa':n}</h1><p>${c?`Llevas ${count(c)} de ${l.length*SETS} series.`:rd?`La próxima vez te toca ${n.toLowerCase()}.`:`${l.length} ejercicios, unos ${mins(l.length)} minutos.`}</p>`;
 $('do').innerHTML=rd?`<a class="btn dark" href="#progreso">Ver mi progreso</a><button class="btn ghost" id="hgo">Entrenar otra vez</button>`:`<button class="btn big" id="hgo">${c?'Seguir entrenando':'Empezar'}</button>${c?'<button class="quiet" id="hno">Descartar y empezar de cero</button>':''}`;
 $('hoy').innerHTML=`${S.log.length||c?'':`<div id="how"><h2>Así de fácil</h2><ol><li><b>Toca Empezar</b>Sale el primer ejercicio y el personaje te enseña cómo se hace.</li><li><b>Copia el movimiento</b>¿La máquina está ocupada? Cámbiala por otra con un toque.</li><li><b>Marca cada serie</b>Nosotros contamos tu descanso y guardamos tus pesos.</li></ol></div>`}
 <div class="card" id="list"><h2>${c||rd?n:'Lo que vas a hacer'}</h2>${l.map(x=>row(x)).join('')}</div>
 <div id="side2"><a class="card" id="lvl" href="#progreso">${pic}<div><p class="sub">Tu personaje</p><h3>${title(lv)}</h3>${xbar(x,lv)}<p class="sub">${lv<TOP?`${toGo(lv+1,x)} para el nivel ${lv+1}.`:S.pr.length<PMAX?`Un año completo. Ya puedes entrar a Prestigio ${S.pr.length+1}.`:'Prestigio 10, lo más alto que hay.'}</p></div></a>
 <div id="week" class="card"><div class="head"><h3>Tu semana</h3><a href="#rutinas">Cambiar plan</a></div>${week()}<p class="sub">${w>=S.days?'Cumpliste tu semana. El descanso también cuenta.':w?`Llevas ${w} de ${S.days} días.`:`Tu meta: ${S.days} días por semana.`}</p></div></div>`;
 $('hgo').onclick=()=>c?resume():start(k);if($('hno'))$('hno').onclick=()=>{S.cur=null;save();draw()}}

/* ---------- ejercicios y máquinas ---------- */
let W='ej',fm='',fe='';
const maTile=(m,i)=>`<button class="tile" data-ma="${i}"><div class="im">${img(m[3][0])}</div><div><b>${m[0]}</b><span>${m[3].length>1?m[3].length+' ejercicios':join(musN(EX[m[3][0]][4]))}</span></div></button>`;
const exTile=k=>`<button class="tile" data-ex="${k}"><div class="im">${img(k)}</div><div><b>${EX[k][0]}</b><span>${join(musN(EX[k][4]))}</span></div></button>`;
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
$('fm').innerHTML=`<button class="chip" data-v="">Todos</button>`+Object.keys(MU).map(m=>`<button class="chip" data-v="${m}">${MU[m][0]}</button>`).join('');
$('fe').innerHTML=`<button class="chip" data-v="">Todo el equipo</button>`+Object.keys(EQN).map(m=>`<button class="chip" data-v="${m}">${EQN[m]}</button>`).join('');
function lib(){press($('what'),b=>b.dataset.w==W);press($('fm'),b=>b.dataset.v==fm);press($('fe'),b=>b.dataset.v==fe);$('filters').hidden=$('pickm').hidden=$('cnt').hidden=W=='ma';$('lab').className=W;const q=norm($('q').value.trim()).split(/\s+/),ok=t=>{t=norm(t);return q.every(x=>t.includes(x))};
 let h;if(W=='ma')h=MA.map((m,i)=>ok([m[0],m[1],...m[3].map(k=>EX[k][0])].join(' '))?maTile(m,i):'').join('');
 else h=(fm?forMu(fm):Object.keys(EX)).filter(k=>(!fe||EX[k][6]==fe)&&ok([EX[k][0],...musN(EX[k][4]),EQN[EX[k][6]]].join(' '))).map(exTile).join('');
 const nn=(h.match(/data-ex/g)||[]).length;$('cnt').innerHTML=fm?`<h2>${MU[fm][0]}</h2><p class="sub">${MU[fm][2]} ${nn==1?'Hay 1 ejercicio':`Hay ${nn} ejercicios`}, toca uno para ver cómo se hace.</p>`:`<p class="sub">${nn==1?'1 ejercicio':nn+' ejercicios'}. Toca uno para ver cómo se hace.</p>`;
 $('grid').innerHTML=h||'<p class="none">No encontramos nada con eso.<br><button id="clr">Quitar filtros</button></p>';if(!h)$('clr').onclick=()=>{fe=$('q').value='';pickMu('')}}
$('what').onclick=e=>{const b=e.target.closest('button');if(b)location.hash=b.dataset.w=='ma'?'maquinas':'ejercicios'};
$('fm').onclick=e=>{const b=e.target.closest('button');if(b)pickMu(b.dataset.v)};$('fe').onclick=e=>{const b=e.target.closest('button');if(b){fe=b.dataset.v;lib()}};$('q').oninput=lib;

/* ---------- ficha de ejercicio o máquina ---------- */
const swaps=k=>Object.keys(EX).filter(x=>x!=k&&EX[x][4][0]==EX[k][4][0]).concat(Object.keys(EX).filter(x=>x!=k&&EX[x][4][0]!=EX[k][4][0]&&mus(EX[x][4]).some(m=>mus(EX[k][4]).includes(m)))).sort((a,b)=>(EX[a][6]==EX[k][6])-(EX[b][6]==EX[k][6])).slice(0,4);
const how=(k,g)=>{const e=EX[k];return`${g?'<div class="forms" data-t="Toca un error para verlo en el personaje" hidden></div>':''}<ol class="steps">${e[2].map(s=>`<li><span>${s}</span></li>`).join('')}</ol><div class="err"><b>Error común</b>${e[3]}</div>`};
function sheet(html,k){sheet.k=k;$('sbody').innerHTML=html;const d=$('sheet');if(!d.open)d.showModal();put('sfig');noGL($('sfig'),k);demo(k);(innerWidth<761?d.firstElementChild:$('sbody')).scrollTop=0}
function openEx(k){sheet.ma=0;const e=EX[k],s=swaps(k);sheet(`<h2 id="sh">${e[0]}</h2><div class="tags">${musN(e[4]).map(m=>`<span class="m">${m}</span>`).join('')}${musN(e[5]).filter(m=>!musN(e[4]).includes(m)).map(m=>`<span>${m}</span>`).join('')}</div>${how(k)}<p><b>${SETS} series de ${e[1]}${secs(k)?'':' repeticiones'}</b>, con ${secs(k)?'un minuto':'minuto y medio'} de descanso.</p>${rec(k)}${s.length?`<h3>¿Está ocupado? Haz uno de estos</h3>${s.map(x=>row(x)).join('')}`:''}`,k)}
function openMa(i){const m=MA[i];sheet.ma=1;sheet(`<h2 id="sh">${m[0]}</h2><p class="sub" style="margin:8px 0 18px">${m[1]}</p><h3 style="margin:0 0 12px">Cómo ajustarla</h3><ol class="steps">${m[2].map(s=>`<li><span>${s}</span></li>`).join('')}</ol><h3>Qué puedes hacer aquí</h3>${m[3].map(x=>row(x)).join('')}`,m[3][0])}
$('sx').onclick=()=>$('sheet').close();$('sheet').addEventListener('click',e=>{if(e.target==$('sheet'))$('sheet').close()});
$('sheet').addEventListener('close',stage3d);
document.addEventListener('click',e=>{const b=e.target.closest('[data-ex],[data-ma],[data-go]');if(!b)return;if(b.dataset.ex){if(b.dataset.swap)return;openEx(b.dataset.ex)}else if(b.dataset.ma)openMa(+b.dataset.ma);else if(b.dataset.go)start(b.dataset.go)});

/* ---------- rutinas ---------- */
const rTile=([k,r])=>`<a class="tile" href="#rutina-${k}"><div class="im">${r[2].slice(0,3).map(x=>img(x)).join('')}</div><div><h3>${r[0]}</h3><span>${r[1]}. ${r[2].length} ejercicios.</span></div></a>`;
const seg=(id,l,o,v)=>`<div><h3>${l}</h3><div class="seg" id="${id}" role="group" aria-label="${l}">${o.map(x=>`<button data-v="${x[0]}" aria-pressed="${x[0]==v}">${x[1]}</button>`).join('')}</div></div>`;
function ruts(){const p=plan(),i=S.pos%S.days;$('v-rutinas').innerHTML=`<a class="back" href="#inicio">${ic('bk')}Hoy</a><h1>Rutinas</h1><div class="card plan"><h2>Tu plan</h2><div class="segs">${seg('place','Dónde entrenas',[['gym','Gym'],['casa','Casa']],S.place)}${seg('niv','Tu nivel',LV,S.lvl)}${seg('days','Días por semana',Object.keys(PLAN).map(d=>[d,d]),S.days)}</div><div class="seq">${p.map((k,j)=>`<a href="#rutina-${k}"${j==i?' aria-current="step"':''}>${RU[k][0]}<span>${j==i?'Te toca':j<i?'Hecha':'Día '+(j+1)}</span></a>`).join('')}</div><button class="quiet" data-datos>${S.kg?'Cambiar mi peso y estatura':'Agregar mi peso y estatura'}</button></div>
 <h2>Todas las rutinas</h2><div class="routs">${Object.entries(RU).map(rTile).join('')}</div>`;
 for(const[id,f]of[['place','place'],['niv','lvl'],['days','days']])$(id).onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.v!=S[f]){S[f]=id=='days'?+b.dataset.v:b.dataset.v;S.pos=0;S.set=1;fresh();save(1);ruts();$(id).querySelector('[aria-pressed=true]').focus()}}}
function rut(k){const r=RU[k];$('v-rutina').innerHTML=`<a class="back" href="#rutinas">${ic('bk')}Rutinas</a><div class="det"><aside class="card"><div><h1>${r[0]}</h1><p class="sub" style="margin-top:6px">${r[1]}</p></div><dl class="nums"><div><dd>${r[2].length}</dd><dt>ejercicios</dt></div><div><dd>${r[2].length*SETS}</dd><dt>series</dt></div><div><dd>${mins(r[2].length)}</dd><dt>min aprox.</dt></div></dl><p>Usa un peso con el que te queden una o dos repeticiones antes de fallar.</p><button class="btn" data-go="${k}">Empezar</button><button class="btn ghost" id="shr">Mandársela a alguien</button></aside><ol class="card">${r[2].map(x=>`<li>${row(x)}</li>`).join('')}</ol></div>`;
 $('shr').onclick=async()=>{const url=location.href.split('#')[0]+'#rutina-'+k;try{if(navigator.share){await navigator.share({title:'Narra Fitness',text:`Rutina de ${r[0]}`,url});return}await navigator.clipboard.writeText(url);toast('Link copiado')}catch(e){if(e.name!='AbortError')toast('No se pudo compartir. Copia el link de arriba.')}}}

/* ---------- progreso ---------- */
let sure=0;
function heatA(){const a=new Array(17).fill(0),t=Date.now()-7*864e5;for(const l of S.log)if(l.t>t)for(const k in l.ex)if(EX[k]){const n=l.ex[k].length;EX[k][4].forEach(p=>a[p]+=n);EX[k][5].forEach(p=>a[p]+=n*.4)}return a.map(x=>min(1,x/8))}
let show3='yo';
function look(){put('heat');if(!guy)return;guy.move(null);guy.face(FR);guy.heat(show3=='yo'?[]:heatA())}
function prog(){
 const L=S.log,wk={};L.forEach(l=>wk[day(monday(l.t))]=1);let st=0;for(let d=monday(),f=1;;f=0){if(wk[day(d)])st++;else if(!f)break;d.setDate(d.getDate()-7);d.setHours(0,0,0,0)}
 const m0=monday(),vol=L.filter(l=>l.t>=m0).reduce((a,l)=>a+Object.values(l.ex).flat().reduce((b,s)=>b+(s.w||0)*(s.r||0),0),0);
 const best=Object.keys(EX).map(k=>{const h=L.map(l=>max(0,...(l.ex[k]||[]).map(s=>s.w||0))).filter(Boolean);return h.length?{k,h,b:max(...h)}:null}).filter(Boolean).sort((a,b)=>b.h.length-a.h.length);
 const line=h=>{if(h.length<2)return'<i></i>';h=h.slice(-10);const a=min(...h),b=max(...h);return`<svg viewBox="0 0 90 32" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M${h.map((v,i)=>`${3+i*84/(h.length-1)} ${b==a?16:28-(v-a)/(b-a)*24}`).join('L')}"/></svg>`};
 $('v-progreso').innerHTML=`<h1>Tu progreso</h1><div class="prog"><div class="stage" id="heat"><div class="seg" id="s3" role="group" aria-label="Qué ver"><button data-v="yo">Tu personaje</button><button data-v="mu">Últimos 7 días</button></div><div id="lvbox"></div></div><div><p class="sub" id="pts">Cumple tus días cada semana y subes de nivel. En un año llegas a Leyenda.</p><dl class="kp"><div class="card"><dd>${inWeek()}/${S.days}</dd><dt>días esta semana</dt></div><div class="card"><dd>${st}</dd><dt>${st==1?'semana seguida':'semanas seguidas'}</dt></div><div class="card"><dd>${round(S.unit=='kg'?vol:vol*LB).toLocaleString('es-MX')}</dd><dt>${S.unit} esta semana</dt></div></dl>
 <div class="card box"><div class="head"><h2>Tus mejores pesos</h2><div class="seg" id="un" role="group" aria-label="Unidad">${['kg','lb'].map(u=>`<button aria-pressed="${u==S.unit}">${u}</button>`).join('')}</div></div>${best.length?best.slice(0,8).map(x=>`<div class="mk"><div><b>${EX[x.k][0]}</b><span>${x.h.length==1?'1 vez':x.h.length+' veces'}</span></div>${line(x.h)}<em>${show(x.b)} ${S.unit}</em></div>`).join(''):`<p class="sub">Anota el peso cuando entrenes y aquí verás cómo subes.</p>`}</div>
 <div class="card box"><h2>Prestigio</h2><p class="sub">Al llegar a Leyenda puedes empezar otra vez desde el nivel 1 y ganar una insignia. Todos la ven en el ranking.</p><div class="bds">${PC.slice(1).map((_,i)=>badge(i+1,i>=S.pr.length)).join('')}</div></div>
 <div class="card box" id="wks"><h2 style="margin-bottom:8px">Entrenamientos</h2>${L.length?L.slice(-10).reverse().map(l=>`<div class="mk" style="grid-template-columns:minmax(0,1fr) auto"><div><b></b><span>${new Date(l.t).toLocaleDateString('es-MX',{weekday:'long',day:'numeric',month:'long'})}</span></div><span>${Object.values(l.ex).flat().length} series, ${l.m} min</span></div>`).join(''):`<p class="sub">Todavía no hay ninguno.</p><button class="btn" style="margin-top:14px" data-go="${nextK()}">Empezar ${RU[nextK()][0]}</button>`}</div>
 <p class="sub" style="font-size:14px">${user?'Guardado en tu cuenta.':'Se guarda solo en este dispositivo.'}${L.length?` <button class="quiet" id="wipe">${sure?'Toca otra vez para borrar todo':'Borrar mi historial'}</button>`:''}</p></div></div>`;
 if(L.length){[...$('v-progreso').querySelectorAll('#wks .mk b')].forEach((b,i)=>b.textContent=L[L.length-1-i].n);$('wipe').onclick=()=>{if(sure){S={...D0,unit:S.unit,days:S.days,place:S.place,lvl:S.lvl,kg:S.kg,cm:S.cm,sex:S.sex,set:1,uid:S.uid,nick:S.nick,log:[]};S.wiped=Date.now();save(1);sure=0;put('home');draw()}else{sure=1;$('wipe').textContent='Toca otra vez para borrar todo';setTimeout(()=>{sure=0;if($('wipe'))$('wipe').textContent='Borrar mi historial'},4000)}}}
 $('un').onclick=e=>{const b=e.target.closest('button');if(b){S.unit=b.textContent;save(1);put('home');prog()}};
 const x=daysIn(),lv=levelOf(x),P=S.pr.length;
 const box=()=>{press($('s3'),b=>b.dataset.v==show3);if(show3=='mu'){$('lvbox').innerHTML=`<p>${L.length?'En rojo, lo que has trabajado esta semana.':'Aquí se enciende en rojo lo que entrenes.'}</p>`;return}
  $('lvbox').innerHTML=`<h2>${title(lv)}</h2>${xbar(x,lv)}<p>${lv<TOP?`${toGo(lv+1,x)} para el nivel ${lv+1}. ${weeks(x)} para Leyenda.`:P<PMAX?'Llegaste a lo más alto con un año completo.':'Prestigio 10. No hay nada más arriba.'}</p>${lv>=TOP&&P<PMAX?`<button class="btn" id="pgo">Entrar a Prestigio ${P+1}</button>`:''}`;
  if($('pgo'))$('pgo').onclick=ask};
 const ask=()=>{$('lvbox').innerHTML=`<h2>${badge(P+1)}Prestigio ${P+1}</h2><p>Vuelves al nivel 1 y ganas la insignia y tenis nuevos. Tu historial y tus puntos se quedan. No se puede deshacer.</p><div class="two"><button class="btn ghost" id="pn">Todavía no</button><button class="btn" id="py">Sí, entrar</button></div>`;$('py').focus({preventScroll:true});$('pn').onclick=()=>box();
  $('py').onclick=()=>{S.pr=[...S.pr,Date.now()];save(1);toast(`¡Prestigio ${S.pr.length}!`);put('home');draw()}};
 $('s3').onclick=e=>{const b=e.target.closest('button');if(b){show3=b.dataset.v;box();look()}};box();look()}

/* ---------- entrenar ---------- */
let end=0,tot=REST,tick=0,ac=null,lock=null,panel='';
const count=c=>Object.values(c.s).flat().filter(x=>x.ok).length;
function start(k,n,l){if(S.cur&&count(S.cur)&&S.cur.k!==(k||null)&&!start.ok){start.ok=1;setTimeout(()=>start.ok=0,4000);toast(`Tienes ${S.cur.n} a la mitad. Toca otra vez para cambiarla.`);return}
 start.ok=0;if(!(S.cur&&k&&S.cur.k==k))S.cur={k:k||null,n:n||RU[k][0],l:[...(l||RU[k][2])],i:0,s:{},t:Date.now()};save();resume()}
function resume(){if($('sheet').open)$('sheet').close();$('done')?.remove();for(const i of['gfig','gbody','gfoot'])$(i).hidden=false;$('gend').hidden=false;const d=$('gym');if(!d.open)d.showModal();put('gfig');panel='';gd();navigator.wakeLock?.request('screen').then(x=>d.open?lock=x:x.release()).catch(()=>{})}
/* lo que le conviene a esta persona: pesos.js */
const sug=k=>sugiere(k,S.log,S),kilos=(k,w)=>`${show(w)} ${S.unit}`,fresh=()=>{const c=S.cur;if(c)for(const k in c.s)if(!c.s[k].some(x=>x.ok||x.e))delete c.s[k]};
function rec(k){const g=sug(k),f=FZ[k],p=lastOf(k);if(!g)return`<button class="rec ask" data-datos><b>¿Con cuánto peso empiezo?</b><span>Dinos tu peso y tu estatura y te lo calculamos.</span></button>`;
 const r=`${g.r} ${secs(k)?'segundos':'repeticiones'}`;let n=g.t;if(f&&!p){if(f[1]=='b'&&g.w<21)n=`Eso pesa la barra sola. Si es mucho, toca "Está ocupada" y escoge una máquina.`;else if(f[1]=='m')n+=' Cada máquina es distinta.'}
 return`<div class="rec"><b>Para ti: ${g.w==null?r:`${kilos(k,g.w)}${f[1]=='d'?' por mano':''}, ${g.r} ${secs(k)?'segundos':'veces'}`}</b><span>${n}</span></div>`}
const sets=k=>{const c=S.cur;if(!c.s[k]){const p=lastOf(k),g=sug(k);if(g)return c.s[k]=Array.from({length:SETS},()=>({w:g.w,r:g.r,ok:0}));c.s[k]=Array.from({length:SETS},(_,j)=>{const x=p&&(p[j]||p[p.length-1]);return{w:x?x.w:null,r:x?x.r:null,ok:0}})}return c.s[k]};
function bar(){const c=S.cur;$('gbar').innerHTML=c.l.map((k,j)=>{const n=(c.s[k]||[]).filter(x=>x.ok).length;return`<button class="${n>=SETS?'f':n?'p':''}" data-i="${j}" aria-label="${j+1}. ${EX[k][0]}"${j==c.i?' aria-current="step"':''}></button>`}).join('');$('gp').disabled=!c.i;$('gnx').textContent=c.i<c.l.length-1?'Siguiente ejercicio':'Terminar'}
function gd(){const c=S.cur,k=c.l[c.i],e=EX[k],s=sets(k),nw=e[6]=='casa',p=lastOf(k),top=e[1].match(/a (\d+)/)?.[1]||'';bar();noGL($('gfig'),k);demo(k);if(guy)setTimeout(()=>c.l.forEach(guy.pre),1500); // toda la rutina, por si en el gym no hay señal
 $('gbody').innerHTML=`<p class="sub">${c.i+1} de ${c.l.length}: ${join(musN(e[4]))}</p><h2 id="gn">${e[0]}</h2><p>${reps(k)}${secs(k)?'':' repeticiones'}</p>${S.log.length||count(c)?'':`<div id="tip"><b>Así se usa</b>Haz el movimiento como el personaje, anota lo que hiciste y toca la palomita. Eso es una serie. Haz ${SETS}.</div>`}${rec(k)}
 <div class="set hd${nw?' nw':''}"><span>Serie</span>${nw?'':`<span>Peso (${S.unit})</span>`}<span>${secs(k)?'Segundos':'Repeticiones'}</span><span>Hecha</span></div>
 ${s.map((x,j)=>`<div class="set${nw?' nw':''}${x.ok?' ok':''}" data-j="${j}"><b>${j+1}</b>${nw?'':`<input id="w${j}" inputmode="decimal" aria-label="Peso de la serie ${j+1}" placeholder="0" value="${show(x.w)}" maxlength="6">`}<input id="r${j}" inputmode="numeric" aria-label="${secs(k)?'Segundos':'Repeticiones'} de la serie ${j+1}" placeholder="${top}" value="${x.r??''}" maxlength="4"><button class="ck" id="c${j}" aria-pressed="${!!x.ok}" aria-label="Serie ${j+1} hecha">${ic('ck')}</button></div>`).join('')}
 ${p&&p.some(x=>x.w)?`<p class="last">La vez pasada: ${p.map(x=>`${show(x.w)||0} × ${x.r||'?'}`).join(', ')}</p>`:''}
 <div class="two"><button class="btn ghost" id="bh" aria-expanded="${panel=='h'}">Cómo se hace</button><button class="btn ghost" id="bs" aria-expanded="${panel=='s'}">Está ocupada</button></div><div id="more"></div>`;
 more();$('bh').onclick=()=>{panel=panel=='h'?'':'h';more(1)};$('bs').onclick=()=>{panel=panel=='s'?'':'s';more(1)};$('gbody').scrollTop=0}
function more(sc){const c=S.cur,k=c.l[c.i];$('bh').setAttribute('aria-expanded',panel=='h');if(guy&&panel!='h')guy.show('good');$('bs').setAttribute('aria-expanded',panel=='s');$('more').innerHTML=panel=='h'?how(k,1):panel=='s'?`<h3 style="margin-bottom:4px">Cámbialo por uno de estos</h3>${swaps(k).filter(x=>!c.l.includes(x)).map(x=>row(x,' data-swap="1"')).join('')||'<p class="sub">Los parecidos ya están en tu rutina. Haz otro y regresa a este.</p>'}`:'';forms();if(sc&&panel)$('bh').scrollIntoView({block:'start',behavior:still?'auto':'smooth'})}
$('gbody').addEventListener('click',e=>{const w=e.target.closest('[data-swap]');if(w){const c=S.cur;c.l[c.i]=w.dataset.ex;save();panel='';gd();return}
 const b=e.target.closest('.ck');if(!b)return;const d=b.closest('.set'),j=+d.dataset.j,c=S.cur,k=c.l[c.i],s=sets(k),x=s[j];x.ok=x.ok?0:1;
 if(x.ok){if(x.r==null){x.r=+(EX[k][1].match(/a (\d+)/)?.[1]||0)||null;$('r'+j).value=x.r??''}const g=siguiente(k,x,S.unit),w=g?g.w:x.w;let n=0;if(w!=null)for(let i=j+1;i<s.length;i++)if(!s[i].ok&&!(s[i].e&1)){n=1;s[i].w=w;if($('w'+i))$('w'+i).value=show(w)}
  if(g&&n)toast(`${g.d>0?'Te salió fácil. Sube':'Estuvo pesado. Baja'} a ${kilos(k,w)}.`)}
 d.classList.toggle('ok',!!x.ok);b.setAttribute('aria-pressed',!!x.ok);save();bar();$('tip')?.remove();try{ac??=new AudioContext();ac.resume()}catch{}
 if(x.ok&&count(c)<c.l.length*SETS){tot=secs(k)?60:REST;end=Date.now()+tot*1e3;rest()}else stop();
 if(x.ok&&s.every(y=>y.ok))$('gnx').focus({preventScroll:true})});
$('gbody').addEventListener('input',e=>{const m=e.target.id.match(/^([wr])(\d)$/);if(!m)return;const c=S.cur,x=sets(c.l[c.i])[m[2]];if(m[1]=='w')x.w=read(e.target.value);else{const n=parseInt(e.target.value,10);x.r=n>0&&n<1000?n:null}x.e|=m[1]=='w'?1:2;save()});
$('gbar').onclick=e=>{const b=e.target.closest('button');if(b){S.cur.i=+b.dataset.i;panel='';save();gd()}};
const stop=()=>{clearInterval(tick);tick=0;$('rest').hidden=true};
function rest(){$('rest').hidden=false;clearInterval(tick);const f=()=>{const ms=end-Date.now(),s=Math.ceil(ms/1e3);if(s<=0){stop();navigator.vibrate?.([200,100,200]);if(ac)[0,.25].forEach(t=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=880;g.gain.value=.15;o.connect(g).connect(ac.destination);o.start(ac.currentTime+t);o.stop(ac.currentTime+t+.15)});toast('Listo, sigue la próxima serie');return}
 $('rt').textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;$('rfill').style.transform=`scaleX(${min(1,ms/1e3/tot)})`};f();if(end>Date.now())tick=setInterval(f,200)}
$('rm').onclick=()=>{end-=15e3;rest()};$('rp').onclick=()=>{end+=15e3;tot=max(tot,(end-Date.now())/1e3);rest()};$('rs').onclick=stop;
$('gp').onclick=()=>{S.cur.i--;panel='';save();gd()};$('gnx').onclick=()=>{const c=S.cur;if(c.i<c.l.length-1){c.i++;panel='';save();gd()}else finish()};
$('gend').onclick=()=>finish();$('gx').onclick=()=>$('gym').close();
function finish(){const c=S.cur,ex={};stop();for(const k in c.s){const a=c.s[k].filter(x=>x.ok).map(x=>({w:x.w,r:x.r}));if(a.length)ex[k]=a}const n=Object.values(ex).flat().length;
 if(!n){toast('Marca al menos una serie, o sal con la flecha.');return}
 const m=max(1,min(240,round((Date.now()-c.t)/6e4))),vol=Object.values(ex).flat().reduce((a,s)=>a+(s.w||0)*(s.r||0),0);
 const up=Object.keys(ex).filter(k=>{const b=max(0,...S.log.flatMap(l=>(l.ex[k]||[]).map(s=>s.w||0))),w=max(0,...ex[k].map(s=>s.w||0));return b&&w>b});
 const x0=xpAll(),l0=level();
 S.log.push({t:Date.now(),n:c.n,k:c.k,m,g:S.days,ex});if(c.k&&c.k==nextK())S.pos=(S.pos+1)%S.days;S.cur=null;save(1);const nx=Object.keys(ex).map(k=>[k,sug(k)]).filter(a=>a[1]?.w&&a[1].d).slice(0,3);const x1=xpAll(),e1=daysIn(),l1=levelOf(e1);
 for(const i of['gfig','gbody','gfoot'])$(i).hidden=true;$('gend').hidden=true;$('gbar').innerHTML='';
 const d=document.createElement('div');d.id='done';d.innerHTML=`<div class="stage slot" id="dfig"></div><div><h2>${l1>l0?l1==TOP?'¡Ya eres Leyenda!':`¡Subiste a nivel ${l1}!`:'Entrenamiento hecho'}</h2><p class="lv"><b>+${x1-x0} puntos</b><span>${title(l1)}</span></p>${xbar(e1,l1)}<dl class="nums"><div><dd>${n}</dd><dt>series</dt></div><div><dd>${m}</dd><dt>min</dt></div>${vol?`<div><dd>${num(round(S.unit=='kg'?vol:vol*LB))}</dd><dt>${S.unit} en total</dt></div>`:''}</dl>${up.length?`<p><b>Subiste de peso en ${up.map(k=>EX[k][0].toLowerCase()).join(', ')}.</b></p>`:''}${nx.length?`<div class="rec"><b>Para la próxima vez</b>${nx.map(([k,g])=>`<span>${EX[k][0]}: ${g.d>0?'sube':'baja'} a ${kilos(k,g.w)}</span>`).join('')}</div>`:''}<p class="sub">La próxima te toca ${RU[nextK()][0].toLowerCase()}.</p>${ACC&&!user?`<button class="btn" id="ds">Guardar mi progreso</button><p class="sub">Crea tu cuenta para no perderlo si cambias de celular.</p>`:''}<button class="btn${ACC&&!user?' ghost':''}" id="dp">Ver mi progreso</button></div>`;$('gym').firstElementChild.append(d);
 put('dfig');if(guy){guy.move(null);guy.face(FR);guy.light([]);}
 $('dp').onclick=()=>{$('gym').close();location.hash='progreso'};if($('ds'))$('ds').onclick=()=>account();$('d'+(ACC&&!user?'s':'p')).focus({preventScroll:true})}
$('gym').addEventListener('close',()=>{stop();lock?.release();lock=null;if(where=='dfig')put('home');$('done')?.remove();draw()});

/* ---------- cuenta ---------- */
/* Todo funciona sin cuenta. Con cuenta, lo de este dispositivo se junta con lo guardado y se sube solo. */
let user=null,api=null,busy=0,later=0,state='';
const app=()=>api??=import('./account.js').then(a=>{let first;const ready=new Promise(y=>first=y);a.watch(async u=>{user=u;me();try{if(u)await sync()}catch(e){console.error(e);state='mal'}first();me();if(!$('gym').open)draw();if($('acct').open&&u)account()});return ready.then(()=>a)}).catch(e=>{api=null;throw e});
function join2(r){if(!r||!Array.isArray(r.log))return;if(S.uid&&S.uid!=user.uid)S={...D0,unit:S.unit};
 const w=max(S.wiped||0,r.wiped||0),m=new Map;for(const l of[...r.log,...S.log])if(l&&l.t>w&&l.ex)m.set(l.t,l);
 const n=(r.at||0)>(S.at||0)||(!S.log.length&&r.log.length)?r:S,o={};for(const k of['days','pos','unit','place','lvl','set'])if(n[k]!=null)o[k]=n[k];
 const z=n==r?S:r,b=n.kg||!z.kg?n:z;for(const k of['kg','cm','sex'])o[k]=b[k]??null;
 S={...S,...o,nick:r.nick??S.nick,wiped:w,pr:[r.pr||[],S.pr].map(a=>a.filter(t=>t>w)).sort((a,b)=>b.length-a.length)[0],log:[...m.values()].sort((a,b)=>a.t-b.t)};S.log.forEach(l=>l.g??=S.days);fresh()}
async function sync(){if(!user)return;if(busy){later=1;return}busy=1;state='';try{const a=await app0();const other=S.uid&&S.uid!=user.uid;const r=await a.load();if(!r&&other)S={...D0,unit:S.unit};join2(r);S.uid=user.uid;if(PLAN[S.days]==null)S.days=3;keep();
  const{cur:_,uid:__,...d}=S;await a.store(d);if(S.nick)await a.publish(day(monday()),rankRow(),xpWeek());state='ok'}catch(e){state='mal';throw e}finally{busy=0;if(later){later=0;push()}}}
const app0=()=>import('./account.js'),push=()=>{if(user){clearTimeout(push.t);push.t=setTimeout(()=>sync().catch(console.error).then(me),1200)}};
addEventListener('online',()=>state=='mal'&&push());
function me(){const b=$('me');b.hidden=!ACC;b.className=user?'in':'btn';b.innerHTML=user?(S.nick||user.email)[0].toUpperCase():'Entrar';b.setAttribute('aria-label',user?'Tu cuenta':'Entrar o crear cuenta')}
$('me').onclick=()=>account();$('ax').onclick=()=>$('acct').close();$('acct').addEventListener('click',e=>{if(e.target==$('acct'))$('acct').close()});
const ERR={'auth/email-already-in-use':'Ya hay una cuenta con ese correo. Toca "Ya tengo cuenta".','auth/invalid-credential':'El correo o la contraseña no coinciden.','auth/wrong-password':'El correo o la contraseña no coinciden.','auth/user-not-found':'El correo o la contraseña no coinciden.','auth/weak-password':'Usa una contraseña de 8 letras o números, o más.','auth/invalid-email':'Revisa el correo.','auth/too-many-requests':'Muchos intentos. Espera unos minutos.','auth/network-request-failed':'No hay internet. Intenta otra vez.','auth/popup-blocked':'Tu navegador bloqueó la ventana de Google. Permítela o usa tu correo.','auth/user-mismatch':'Escoge la misma cuenta de Google con la que entraste.'};
const fail=e=>{if(/popup-closed|cancelled-popup/.test(e.code))return'';console.error(e);return ERR[e.code]||'No se pudo. Intenta otra vez.'};
const inApp=/Instagram|FBAN|FBAV|TikTok|musical_ly|BytedanceWebview|; wv\)/i.test(navigator.userAgent);
const GO='<svg viewBox="0 0 48 48" aria-hidden="true" style="stroke:none"><path fill="#EA4335" d="M24 9.5c3.500 0 6.700 1.200 9.200 3.600l6.900-6.900C35.900 2.400 30.500 0 24 0 14.600 0 6.500 5.400 2.600 13.200l8 6.200C12.400 13.700 17.700 9.500 24 9.500z"/><path fill="#4285F4" d="M47 24.500c0-1.600-.2-3.100-.4-4.500H24v9h12.900c-.6 3-2.200 5.500-4.800 7.200l7.700 6C44.400 38 47 31.800 47 24.500z"/><path fill="#FBBC05" d="M10.500 28.600a14.500 14.500 0 0 1 0-9.200l-8-6.200a24 24 0 0 0 0 21.600z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z"/></svg>';
function account(mode='new'){const d=$('acct'),B=$('abody'),neu=mode=='new';if(!d.open)d.showModal();app().catch(()=>0);
 const run=async(b,f)=>{const m=$('am');m.textContent='';b.disabled=true;try{await f(await app0())}catch(e){m.textContent=fail(e)}b.disabled=false};
 if(user&&S.kg==null)return datos(1);
 if(user){B.innerHTML=`<h2 id="ah">Tu cuenta</h2><p class="sub" id="ae"></p><p class="ok">${state=='mal'?'Sin conexión. Se guarda en cuanto regrese el internet.':'Tus entrenamientos y tu nivel están guardados.'}</p>${nickForm()}<p id="am" role="alert"></p><button class="btn ghost" data-datos>Mi nivel, peso y estatura</button><button class="btn ghost" id="ao">Cerrar sesión</button><button class="quiet" id="ad">Borrar mi cuenta</button>`;$('ae').textContent=user.email;nickWire(B);
  $('ao').onclick=e=>run(e.target,async a=>{clearTimeout(push.t);await sync();await a.logOut();S={...D0,unit:S.unit};save();d.close();location.hash='inicio';draw();toast('Cerraste sesión. Todo sigue en tu cuenta.')});
  $('ad').onclick=()=>{B.innerHTML=`<h2 id="ah">Borrar mi cuenta</h2><p>Se borran tus entrenamientos, tu nivel y tu lugar en el ranking. También se borra tu cuenta de Narra TV, porque es la misma. No se puede deshacer.</p><form id="af">${user.pw?'<label>Tu contraseña<input type="password" id="ap" autocomplete="current-password" required></label>':''}<p id="am" role="alert"></p><button class="btn">Borrar para siempre</button></form><button class="btn ghost" id="an">No, regresar</button>`;$('an').onclick=()=>account();
   $('af').onsubmit=e=>{e.preventDefault();run(e.submitter,async a=>{clearTimeout(push.t);await a.remove(user.pw?$('ap').value:'',[...new Set(S.log.map(l=>day(monday(l.t)))),day(monday())]);S={...D0,unit:S.unit};save();d.close();location.hash='inicio';draw();toast('Tu cuenta se borró')})}};return}
 B.innerHTML=`<h2 id="ah">${neu?'Guarda tu progreso':'Entra a tu cuenta'}</h2><p class="sub">Tu nivel, tus pesos y tu personaje te siguen en cualquier celular o compu. Es la misma cuenta de Narra TV.</p>${ACC.google?inApp?'<p class="ok">Para entrar con Google, abre esta página en Chrome o Safari. Aquí puedes usar tu correo.</p>':`<button class="btn goog" id="ag">${GO}Continuar con Google</button><div class="or">o con tu correo</div>`:''}<form id="af"><label>Correo<input type="email" id="ac" autocomplete="email" required></label><label>Contraseña<input type="password" id="ap" autocomplete="${neu?'new':'current'}-password" minlength="${neu?8:1}" required></label><p id="am" role="alert"></p><button class="btn${ACC.google&&!inApp?' ghost':''}">${neu?'Crear cuenta':'Entrar'}</button></form><div class="alt"><button class="quiet" id="as">${neu?'Ya tengo cuenta':'Crear una cuenta nueva'}</button>${neu?'':'<button class="quiet" id="ar">Olvidé mi contraseña</button>'}</div>`;
 if($('ag'))$('ag').onclick=e=>{const b=e.currentTarget;run(b,a=>a.withGoogle())};
 $('as').onclick=()=>account(neu?'in':'new');$('af').onsubmit=e=>{e.preventDefault();run(e.submitter,a=>(neu?a.signUp:a.logIn)($('ac').value.trim(),$('ap').value))};
 if($('ar'))$('ar').onclick=e=>{const c=$('ac').value.trim();if(!c){$('am').textContent='Escribe tu correo arriba y toca otra vez.';$('ac').focus();return}run(e.target,async a=>{await a.reset(c);$('am').textContent='Si hay una cuenta con ese correo, te llegó un mensaje para cambiar la contraseña. Revisa también el spam.'})}}

/* nivel, peso y estatura: sale al crear la cuenta y se puede cambiar después. S.kg es null si no se ha preguntado y 0 si dijo que ahora no */
function datos(first){const d=$('acct'),B=$('abody');let lv=S.lvl,u=S.unit,sx=S.sex;if(!d.open)d.showModal();
 B.innerHTML=`<h2 id="ah">${first?'Último paso: tus datos':'Tus datos'}</h2><p class="sub">Con esto te decimos cuánto peso usar en cada ejercicio. Después lo ajustamos con lo que vayas anotando. Solo tú los ves.</p><form id="df" novalidate>${seg('dl','Tu nivel',LV,lv)}<div class="duo"><label for="dk">Tu peso</label><div class="seg" id="du" role="group" aria-label="Unidad">${['kg','lb'].map(x=>`<button type="button" data-v="${x}" aria-pressed="${x==u}">${x}</button>`).join('')}</div><input id="dk" inputmode="decimal" autocomplete="off" maxlength="6" placeholder="${u=='kg'?'Ejemplo: 75':'Ejemplo: 165'}"></div><label>Tu estatura en metros<input id="dc" autocomplete="off" inputmode="decimal" maxlength="8" placeholder="Ejemplo: 1.70"></label>${seg('dx','Sexo (opcional)',[['h','Hombre'],['m','Mujer']],sx)}<p class="sub">Si no lo pones, empezamos con menos peso.</p><p id="dm" role="alert"></p><button class="btn">Guardar</button></form>${first?'<button class="quiet" id="dn">Ahora no</button>':''}`;
 const K=$('dk'),C=$('dc'),val=()=>{const n=parseFloat(K.value.replace(',','.'));return u=='kg'?n:n/LB};B.querySelectorAll('.seg button').forEach(b=>b.type='button');
 if(S.kg)K.value=round((u=='kg'?S.kg:S.kg*LB)*10)/10;if(S.cm)C.value=(S.cm/100).toFixed(2);
 const pick=(id,f)=>$(id).onclick=e=>{const b=e.target.closest('button');if(!b)return;const v=f(b.dataset.v);press($(id),x=>x.dataset.v==v)};
 pick('dl',v=>lv=v);pick('dx',v=>sx=sx==v?null:v);pick('du',v=>{const n=val();u=v;if(n)K.value=round((u=='kg'?n:n*LB)*10)/10;K.placeholder=u=='kg'?'Ejemplo: 75':'Ejemplo: 165';return u});
 const end=()=>{if(first&&user)return account();d.close();if(!$('gym').open)draw()},bad=(i,t)=>{$('dm').textContent=t;for(const x of[K,C])x.setAttribute('aria-invalid',x==i);i.focus()};
 $('df').onsubmit=e=>{e.preventDefault();const kg=val(),cm=estatura(C.value);if(!(kg>=30&&kg<=250))return bad(K,K.value.trim()?`Revisa tu peso. ¿Está en ${u=='kg'?'kilos':'libras'}?`:'Escribe tu peso.');if(!cm)return bad(C,C.value.trim()?'Revisa tu estatura. Escríbela así: 1.70':'Escribe tu estatura.');
  const a=plan().join();S.lvl=lv;S.unit=u;S.kg=round(kg*10)/10;S.cm=cm;S.sex=sx;if(plan().join()!=a)S.pos=0;fresh();save(1);toast('Listo. Tus pesos ya están calculados.');if($('gym').open&&S.cur)gd();if($('sheet').open&&sheet.k&&!sheet.ma)openEx(sheet.k);end()};
 if(first)$('dn').onclick=()=>{S.lvl=lv;S.kg=0;save(1);end()}}
document.addEventListener('click',e=>{if(e.target.closest('[data-datos]'))datos()});

/* ---------- ranking ---------- */
// por palabra, para no rechazar nombres reales como Maricela, Vergara o Ignacio
const BAD=/\b(put[ao]s?|vergas?|culer[ao]s?|joto|marica|maricon|nazi|shit|dick|cunt|porn[o]?|sexo)\b|pendej|mierd|ching(a|ue)|hitler|fuck|nigg|faggot|bitch/i;
/* el formulario puede estar dos veces, en la cuenta y en el ranking, por eso se busca dentro de su caja y no por id */
const nickForm=()=>`<form class="nf" novalidate><label>Tu apodo en el ranking<input name="nick" autocomplete="off" placeholder="Ejemplo: Toro88"></label><p class="sub">Puede ser tu nombre o uno inventado, de 3 a 16 letras o números. Los demás solo ven esto, tu nivel y tus puntos.</p><p class="nm" role="alert"></p><button class="btn${S.nick?' ghost':''}">${S.nick?'Cambiar apodo':'Entrar al ranking'}</button>${S.nick?'<button type="button" class="quiet nx">Salir del ranking</button>':''}</form>`;
const clean=v=>v.normalize('NFC').replace(/[-'’´`,]+/g,' ').replace(/\s+/g,' ').trim();
function nickErr(v){const n=v.length;return!n?'Escribe un apodo.':/[^A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ_. ]/.test(v)?'Usa solo letras, números, espacios, puntos o guion bajo.':n<3?'Muy corto. Usa 3 letras o más.':n>16?`Muy largo. Tiene ${n} letras y caben 16. Prueba solo con tu nombre.`:BAD.test(norm(v))?'Ese apodo no se puede usar. Prueba otro.':''}
function nickWire(box){const f=box.querySelector('.nf'),i=f.nick,m=f.querySelector('.nm'),x=f.querySelector('.nx');i.value=S.nick;const say=t=>{m.textContent=t;i.setAttribute('aria-invalid',!!t)};
 i.oninput=()=>{const t=nickErr(clean(i.value));say(m.textContent||clean(i.value).length>16?t:'')};
 f.onsubmit=async e=>{e.preventDefault();const v=clean(i.value),t=nickErr(v);say(t);if(t){i.focus();return}
  const old=S.nick,b=f.querySelector('.btn'),l=b.textContent;b.disabled=true;b.textContent='Guardando…';try{await setNick(v);toast('Ya estás en el ranking');$('acct').close();location.hash=='#ranking'?rank():location.hash='ranking'}catch(x){S.nick=old;keep();say(fail(x));b.disabled=false;b.textContent=l}};
 if(x)x.onclick=async()=>{const old=S.nick;try{await setNick('');toast('Saliste del ranking');$('acct').close();draw()}catch(e){S.nick=old;keep();say(fail(e))}}}
async function setNick(n){const a=await app0();while(busy)await new Promise(y=>setTimeout(y,100));clearTimeout(push.t);S.nick=n;keep();const{cur:_,uid:__,...d}=S;await a.store(d);if(n)await a.publish(day(monday()),rankRow(),xpWeek());else await a.unpublish(day(monday()))}
let rw='w',rn=0;
async function rank(){const V=$('v-ranking'),x=xpAll();
 if(!user||!S.nick){V.innerHTML=`<h1>Ranking</h1><div class="card join"><div class="pics">${pic}</div><div><h2>Compite con los demás</h2><p>Ganas 50 puntos cada día que entrenas y 10 por cada serie. Cada lunes todos empiezan de cero.</p>${user?nickForm():'<button class="btn" id="rj">Entrar para competir</button>'}</div></div>`;if(user)nickWire(V);else $('rj').onclick=()=>account();return}
 V.innerHTML=`<h1>Ranking</h1><div class="tools"><div class="seg" id="rw" role="group" aria-label="Periodo"><button data-v="w">Esta semana</button><button data-v="t">Desde siempre</button></div></div><div class="card box" id="rl" aria-live="polite"><p class="sub">Cargando…</p></div><p class="sub">50 puntos por entrenar y 10 por cada serie, hasta 350 al día. El de la semana empieza de cero cada lunes.</p>`;
 press($('rw'),b=>b.dataset.v==rw);$('rw').onclick=e=>{const b=e.target.closest('button');if(b){rw=b.dataset.v;rank()}};
 const w=rw=='w',my=w?xpWeek():x,n=++rn;try{const a=await app0(),{list,pos}=await a.top(w?day(monday()):'',my);if(n!=rn)return;
  const row=(r,i)=>`<li class="${r.me?'me':''}"><em>${i}</em><span class="pf"></span><div><b></b><span>${title(max(1,min(TOP,r.l|0)),max(0,min(PMAX,r.p|0)))}</span></div><strong>${num(r.x|0)}</strong></li>`;
  const all=[...list];let h=list.map((r,i)=>row(r,i+1)).join('');if(pos){const r={...rankRow(),me:1,x:my};all.push(r);h+=row(r,pos)}
  $('rl').innerHTML=(h?`<ol class="rk">${h}</ol>`:'')+(my?'':`<p class="sub" style="padding:10px 0">Entrena ${w?'esta semana ':''}para aparecer aquí.</p>`);[...$('rl').querySelectorAll('li b')].forEach((b,i)=>{b.textContent=all[i].n+(all[i].me?' (tú)':'');b.closest('li').querySelector('.pf').textContent=all[i].n[0].toUpperCase()})}
 catch(e){console.error(e);if(n==rn){$('rl').innerHTML='<p class="sub">No se pudo cargar. Revisa tu internet.</p><button class="btn ghost" id="rr" style="margin-top:12px">Intentar otra vez</button>';$('rr').onclick=rank}}}

/* ---------- navegación ---------- */
const NAV=[['inicio','Hoy','ini'],['ejercicios','Ejercicios','ej'],['progreso','Progreso','pr'],...(ACC?[['ranking','Ranking','rk']]:[])];
$('nav').innerHTML=NAV.map(n=>`<a href="#${n[0]}">${n[1]}</a>`).join('');$('tabs').innerHTML=NAV.map(n=>`<a href="#${n[0]}">${ic(n[2])}${n[1]}</a>`).join('');
let view='';
function draw(){let h=location.hash.slice(1),r=h.match(/^rutina-(\w+)$/)?.[1];if(r&&!RU[r]){r=0;h='rutinas'}W=h=='maquinas'?'ma':'ej';
 const v=r?'rutina':h=='maquinas'?'ejercicios':h=='rutinas'||NAV.some(n=>n[0]==h)?h:'inicio',nv=v!=view||r;const old=view;view=v;
 if(where=='heat')put('home');
 for(const n of['inicio','ejercicios','rutinas','rutina','progreso','ranking'])$('v-'+n).hidden=n!=v;
 const at=v=='rutina'||v=='rutinas'?'inicio':v;for(const a of document.querySelectorAll('#nav a,#tabs a'))a.getAttribute('href')=='#'+at?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');
 if(guy)guy.wear(PC[S.pr.length]);hoy();if(v=='ejercicios')lib();if(v=='rutinas')ruts();if(v=='rutina')rut(r);if(v=='ranking')rank();if(v=='progreso')prog();else stage3d();return nv}
addEventListener('hashchange',()=>{for(const d of[$('sheet'),$('gym'),$('acct')])if(d.open)d.close();if(draw())scrollTo(0,0)});

$('tabs').style.gridTemplateColumns=`repeat(${NAV.length},1fr)`;$('rrail').innerHTML=Object.entries(RU).map(rTile).join('');$('mrail').innerHTML=MA.map(maTile).join('');
if(VIDEOS.length){$('videos').hidden=false;$('vrail').classList.toggle('one',VIDEOS.length==1);$('vrail').innerHTML=VIDEOS.map(v=>`<article class="tile"><video src="${v.src}" poster="${v.cover}" controls playsinline preload="none" aria-label="${v.t}" style="width:100%;aspect-ratio:9/16;object-fit:cover"></video><div><b>${v.t}</b>${v.r?`<p class="sub">${RU[v.r][0]}, ${RU[v.r][2].length} ejercicios.</p><a class="btn ghost" href="#rutina-${v.r}">Ver la rutina</a>`:''}</div></article>`).join('')}
for(const n in SOCIAL)if(SOCIAL[n]){const a=document.createElement('a');a.href=SOCIAL[n];a.textContent=n;$('soc').append(a)}
me();draw();if(ACC&&S.uid)app().catch(console.error);
/* el personaje pesa más que todo lo demás, por eso llega después de la página */
Promise.all(['three.min.js','guy.js','cara.js','guy3d.js'].map(js)).then(()=>{guy=makeGuy($('cv'));guy.wear(PC[S.pr.length]);wire();document.body.classList.add('g3');for(const i of['sfig','gfig'])$(i).style.background='';
 if($('done')){put('dfig')}else if($('gym').open){put('gfig');demo(S.cur.l[S.cur.i])}else if($('sheet').open){put('sfig');demo(sheet.k)}else stage3d()}).catch(e=>{console.error(e);$('cv').hidden=true;document.body.classList.add('no3')});
if(location.hostname=='hndrxtech.com'&&'serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
}
