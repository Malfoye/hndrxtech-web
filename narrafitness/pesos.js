/* ===== Pesos y repeticiones a la medida =====
   Punto de partida: fuerza típica para el nivel, ajustada a peso, estatura y sexo. Son estimaciones prudentes.
   Después manda lo que la persona anotó: si pasa del rango sube, si no llega baja (de 2 a 10%, como recomienda el ACSM). */
// Lo que levanta UNA vez un hombre intermedio de 80 kg y 1.75 m: [kg, tipo de peso, p = pierna]
// b = barra de 20 kg, c = barra corta, d = mancuerna en cada mano, u = una sola mancuerna, m = máquina o polea
const FZ={inclinado:[24,'d'],plano:[66,'b'],pressmaq:[60,'m'],pecdeck:[52,'m'],cruce:[18,'m'],militar:[19,'d'],hombromaq:[46,'m'],lateral:[9,'d'],lateralp:[9,'m'],pajaros:[9,'d'],facepull:[32,'m'],encoge:[32,'d'],
 jalon:[60,'m'],remo:[26,'d'],remop:[60,'m'],remob:[28,'d'],curlbarra:[32,'c'],curlinc:[13,'d'],martillo:[17,'d'],curlpolea:[29,'m'],triarriba:[20,'u'],tripolea:[32,'m'],caminata:[26,'d'],crunch:[42,'m'],
 sentadilla:[88,'b','p'],goblet:[25,'u','p'],prensa:[150,'m','p'],extension:[62,'m','p'],femoral:[52,'m','p'],abductora:[58,'m','p'],rumano:[80,'b','p'],hipthrust:[92,'b','p'],bulgara:[16,'d','p'],desplante:[16,'d','p'],pantorrilla:[90,'m','p'],pantsent:[52,'m','p']};
const NIV={nuevo:['Principiante',.6,2],sabe:['Intermedio',1,1],avanzado:['Avanzado',1.35,0]};
const rango=k=>{const m=EX[k][1].match(/(\d+) a (\d+)/);return[+m[1],+m[2]]};
const una=(w,r)=>w*(1+min30(r)/30),min30=r=>Math.max(1,Math.min(20,r)); // peso máximo aproximado a partir de una serie
const deUna=(x,r)=>x/(1+(min30(r)+2)/30); // peso para r repeticiones dejando dos de reserva
// el siguiente peso que existe en el gym, en kg
const LBS=2.20462;
function paso(k,w,u){const t=FZ[k]?.[1],lb=u=='lb',v=lb?w*LBS:w;const s=lb?(t=='d'&&v<20?2.5:5):t=='m'?(v<30?2.5:5):t=='b'||t=='c'?2.5:v<10?1:2;return lb?s/LBS:s}
const piso=(k,u)=>({b:u=='lb'?45/LBS:20,c:u=='lb'?20/LBS:10,m:u=='lb'?5/LBS:2.5,d:u=='lb'?2.5/LBS:1,u:u=='lb'?5/LBS:2})[FZ[k][1]];
function ajusta(k,w,u){const s=paso(k,w,u);return Math.max(piso(k,u),Math.floor(w/s+1e-6)*s)}
const sube=(k,w,u)=>{const s=paso(k,w+1e-6,u);return(Math.floor(w/s+1e-6)+1)*s},baja=(k,w,u)=>{const s=paso(k,w-1e-6,u);return Math.max(piso(k,u),(Math.ceil(w/s-1e-6)-1)*s)};
// fuerza de partida (una repetición) según el cuerpo
function base(k,p){const f=FZ[k];if(!f||!p.kg)return 0;const h=(p.cm||(p.sex=='m'?160:172))/100,ideal=24*h*h,kg=Math.min(p.kg,ideal)+Math.max(0,p.kg-ideal)*.3; // el peso de más cuenta menos
 const sx=p.sex=='h'?1:p.sex=='m'?(f[2]?.72:.58):(f[2]?.82:.72);return f[0]*(NIV[p.lvl]||NIV.nuevo)[1]*sx*Math.max(.5,Math.min(1.45,(kg/73.5)**.75))}
const ultima=(log,k)=>{for(let i=log.length-1;i>=0;i--)if(log[i].ex[k]?.length)return log[i];return null};
// qué tanto más o menos fuerte es de lo estimado, según lo que ya anotó en otros ejercicios
function propio(log,p){const a=[],v={};for(let i=log.length-1;i>=0&&a.length<8;i--)for(const k in log[i].ex){if(v[k]||!FZ[k])continue;const b=base(k,p),x=Math.max(0,...log[i].ex[k].filter(s=>s.w&&s.r).map(s=>una(s.w,s.r)));if(b&&x){v[k]=1;a.push(x*1.07/b)}}
 if(!a.length)return 1;a.sort((x,y)=>x-y);const m=a[a.length>>1],n=Math.min(1,a.length/3);return Math.max(.4,Math.min(2.2,1+(m-1)*n))}
/* devuelve {w: kg o null, r: repeticiones, t: por qué, d: 1 sube, -1 baja, 0 igual} */
function sugiere(k,log,p,now=Date.now()){const[lo,hi]=rango(k),u=p.unit||'kg',seg=/s$/.test(EX[k][1]),f=FZ[k],n=(NIV[p.lvl]||NIV.nuevo)[2],l=ultima(log,k),q=seg?5:1;
 const s=l?l.ex[k].filter(x=>x.r):[],cw=s.filter(x=>x.w);
 const r0=seg?(n?lo:Math.round((lo+hi)/2)):f?(n==2?hi:n?Math.round((lo+hi)/2):lo):(n==2?lo:n?Math.round((lo+hi)/2):hi);
 if(f&&!cw.length){const b=base(k,p);if(!b)return null;const c=propio(log,p),w=ajusta(k,deUna(b*c,seg?14:r0),u);return{w,r:r0,d:0,t:c!=1?'Según lo que levantas en otros ejercicios. Cámbialo si es mucho o poco.':'Según tu cuerpo y tu nivel. Cámbialo si es mucho o poco.'}}
 if(!s.length)return{w:null,r:r0,d:0,t:'Para empezar.'};
 const a=f?cw:s,W=f?Math.max(...a.map(x=>x.w)):null,z=f?a.filter(x=>x.w>=W-.01):a,avg=z.reduce((x,y)=>x+y.r,0)/z.length,low=Math.min(...z.map(x=>x.r)),sem=Math.floor((now-l.t)/6048e5);
 if(sem>=3)return f?{w:Math.min(W,ajusta(k,W*.9,u)),r:Math.max(lo,Math.min(hi,Math.floor(avg))),d:-1,t:`Llevas ${sem} semanas sin hacerlo. Regresa con un poco menos.`}:{w:null,r:lo,d:-1,t:`Llevas ${sem} semanas sin hacerlo. Regresa con menos.`};
 if(!f){if(low>=hi)return{w:null,r:hi,d:0,t:seg?'Ya aguantas todo el rango. Hazlo sin mover la cadera.':'Ya haces todas. Bájalas en tres segundos para que cuesten más.'};if(avg<lo)return{w:null,r:lo,d:0,t:`Intenta llegar a ${lo}.`};return{w:null,r:Math.min(hi,Math.floor((avg+q)/q)*q),d:1,t:`La vez pasada hiciste ${Math.round(avg)}. Intenta un poco más.`}}
 if(low>=hi){const g=paso(k,W,u),t=low>=hi+2?Math.floor(Math.min(W*1.1,deUna(una(W,low)*1.07,lo+1))/g+1e-6)*g:0,w=Math.max(sube(k,W,u),t);return{w,r:Math.max(lo,Math.min(hi,seg?lo:lo+(w/W>1.12?0:1))),d:1,t:`Hiciste ${low} o más en todas. Toca subir.`}}
 if(avg<lo){const w=Math.min(W,Math.max(ajusta(k,W*.85,u),Math.min(baja(k,W,u),ajusta(k,deUna(una(W,avg)*1.07,lo+1),u))));return w<W-.01?{w,r:Math.min(hi,lo+q),d:-1,t:`La vez pasada no llegaste a ${lo}. Baja un poco y hazlas completas.`}:{w,r:lo,d:0,t:`Ya es el peso más bajo. Intenta llegar a ${lo}.`}}
 return{w:W,r:Math.min(hi,Math.floor((avg+q)/q)*q),d:0,t:`Mismo peso. Cuando hagas ${hi} en todas, lo subimos.`}}
/* después de cada serie: el peso de la siguiente */
function siguiente(k,x,u){const[lo,hi]=rango(k);if(!FZ[k]||!x.w||!x.r)return null;if(x.r>=hi+2)return{w:sube(k,x.w,u),d:1};if(x.r<lo-(lo>5?1:0)){const w=baja(k,x.w,u);return w<x.w-.01?{w,d:-1}:null}return null}
// lo que escribe la persona: 175, 1.75 o 5'9
function estatura(v){v=String(v).trim().replace(',','.');const f=v.match(/^(\d)\s*(?:'|’|ft|pies)\s*(\d{1,2})?/);const n=f?(+f[1]*12+ +(f[2]||0))*2.54:parseFloat(v)<3?parseFloat(v)*100:parseFloat(v);return n>=120&&n<=230?Math.round(n):null}
