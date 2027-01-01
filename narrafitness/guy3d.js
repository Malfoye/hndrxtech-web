// Personaje en 3D: esqueleto, músculos que se encienden, equipo y movimientos.
{
const T=THREE,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),v=a=>V(...a),{PI,min,max,abs,sin,cos}=Math,D=PI/180;
const bin=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
const mixN=(a,b,t)=>a===undefined?b:b===undefined?a:typeof a=='number'?a+(b-a)*t:a.map((x,i)=>x+(b[i]-x)*t);
const basis=(d,n)=>{const y=d.clone().normalize(),z=n.clone().addScaledVector(y,-n.dot(y)).normalize(),x=y.clone().cross(z);return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))};
const rx=a=>new T.Quaternion().setFromAxisAngle(V(1,0,0),a*D);
const mir=p=>V(-p.x,p.y,p.z);
window.makeGuy=function(cv,o={}){
 const B=GUY.b,N=GUY.bones,H=n=>V(B[n][0],B[n][1],B[n][2]),E=n=>V(B[n][3],B[n][4],B[n][5]);
 const r=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:!!o.shot});
 r.setPixelRatio(min(devicePixelRatio,2));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(24,1,.1,40),g=new T.Group();sc.add(g);
 sc.add(new T.HemisphereLight(0xf2f5ff,0x596075,1.2));
 const key=new T.DirectionalLight(0xfff8ee,2.9);key.position.set(-1.1,4.6,2.6);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.radius=6;key.shadow.bias=-.0004;key.shadow.normalBias=.02;
 Object.assign(key.shadow.camera,{left:-2.2,right:2.2,top:2.7,bottom:-1.6,near:.5,far:11});sc.add(key);
 for(const[x,z,i]of[[3,-2.5,2.2],[-3,-2.5,1.6]]){const l=new T.DirectionalLight(0xffffff,i);l.position.set(x,2,z);sc.add(l)}
 const floor=new T.Mesh(new T.CircleGeometry(6,48),new T.ShadowMaterial({opacity:.2,color:0x0a0d18}));floor.rotation.x=-PI/2;floor.receiveShadow=true;sc.add(floor);

 /* cuerpo */
 const act=new Float32Array(17),goal=new Float32Array(17),uAct={value:act};
 const bones=N.map(()=>new T.Bone());bones.forEach(b=>g.add(b));
 const inv=N.map(n=>new T.Matrix4().makeTranslation(...H(n).negate().toArray()));
 const skel=new T.Skeleton(bones,inv),pick=[],shoes=[];
 const A={p:new Int16Array(bin(GUY.p)),n:new Int8Array(bin(GUY.n)),w:new Uint8Array(bin(GUY.w)),j:new Uint8Array(bin(GUY.j)),s:new Uint8Array(bin(GUY.s)),c:new Uint8Array(bin(GUY.c)),f:new Int16Array(bin(GUY.f)),u:new Uint16Array(bin(GUY.u)),k:new Uint16Array(bin(GUY.k)),i:new Uint16Array(bin(GUY.i))};
 const nrel=new T.Vector2(1,1),map=new T.TextureLoader().load((o.base||'')+'img/guy-map.jpg?v=1798783377',()=>{dirty=1;go();o.onmap&&o.onmap()});map.flipY=false;map.colorSpace=T.NoColorSpace;map.anisotropy=4;
 const cut={value:1},uS={value:[new T.Vector4(),new T.Vector4()]},uK={value:new T.Color('#ff2417')},forms=[],SIZE=[0,.013,.016,.013,.017,.013,.013,.017,.009,.012,.018,.007,.004,.012,.017,.013,.013].map(x=>x*1.7);
 const nrm=(p,I,o)=>{o.fill(0);for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const k of[a,b,c]){o[k]+=x;o[k+1]+=y;o[k+2]+=z}}for(let i=0;i<o.length;i+=3){const l=Math.hypot(o[i],o[i+1],o[i+2])||1;o[i]/=l;o[i+1]/=l;o[i+2]/=l}return o};
 // guarda la forma original, una versión lisa y cuánto crece cada punto
 function morph(G,n,wk){const p=G.attributes.position.array.slice(),c=p.length/3,I=G.index.array.map(i=>wk[i]),W=G.attributes.aM.array,nb=Array.from({length:c},()=>new Set());
  for(let i=0;i<I.length;i+=3)for(const[a,b]of[[0,1],[1,2],[2,0]]){nb[I[i+a]].add(I[i+b]);nb[I[i+b]].add(I[i+a])}
  const flat=[],at=new Uint32Array(c+1);nb.forEach((s,i)=>{for(const x of s)flat.push(x);at[i+1]=flat.length});
  const blur=(a,q,t)=>{for(;t--;){const b=a.slice();for(let i=0;i<c;i++){const m=at[i+1]-at[i];if(!m)continue;for(let j=0;j<q;j++){let s=0;for(let k=at[i];k<at[i+1];k++)s+=b[flat[k]*q+j];a[i*q+j]=(b[i*q+j]+s/m)/2}}}return a};
  const g=new Float32Array(c*2),k=new Float32Array(c),d=blur(p.slice(),3,26);for(let i=0;i<c;i++){g[i*2]=W[i*4+1]/255;g[i*2+1]=W[i*4+3]/255;k[i]=min(1,g[i*2]+g[i*2+1])}
  blur(k,1,14);for(let i=0;i<d.length;i++)d[i]-=p[i];
  const nn=G.attributes.normal.array.slice(),m=blur(nn.slice(),3,14),J=I;const n0=nrm(p,J,new Float32Array(c*3));
  let on=null;if(n=='shorts'){on=new Uint32Array(c);const o=forms[0].b,near=[];for(let i=0;i<o.p.length/3;i++)if(o.p[i*3+1]>.6&&o.p[i*3+1]<1.12&&abs(o.p[i*3])<.32)near.push(i);
   for(let i=0;i<c;i++){let bd=9;for(const j of near){const e=(p[i*3]-o.p[j*3])**2+(p[i*3+1]-o.p[j*3+1])**2+(p[i*3+2]-o.p[j*3+2])**2;if(e<bd){bd=e;on[i]=j}}for(let j=0;j<3;j++)m[i*3+j]=o.m[on[i]*3+j]}}
  forms.push({G,n,b:{p,d,m,n:nn,n0,g,k,on,h:new Float32Array(c),blur,I:J,wk,t:new Float32Array(c*3)}})}
 const SKIN='#f3c09f',col={body:SKIN,shorts:'#171a24'};let io=0;
 for(const[n,of,ic,vc]of GUY.parts){if(!col[n]){io+=ic;continue} // la cabeza y los tenis de antes ya no se usan
  const G=new T.BufferGeometry(),S=(k,q,C,m)=>C.from(A[k].subarray(of*q,(of+vc)*q),m||(x=>x));
  G.setAttribute('position',new T.BufferAttribute(S('p',3,Float32Array,x=>x/32767*2),3));
  G.setAttribute('normal',new T.BufferAttribute(S('n',3,Float32Array,x=>x/127),3));
  if(n=='body')G.setAttribute('tangent',new T.BufferAttribute(Float32Array.from(new Int8Array(bin(GUY.t)),x=>x/127),4)),G.setAttribute('uv',new T.BufferAttribute(S('u',2,Float32Array,x=>x/65535),2));G.setAttribute('skinIndex',new T.BufferAttribute(S('j',4,Uint8Array),4));G.setAttribute('skinWeight',new T.BufferAttribute(S('s',4,Uint8Array),4,true));
  G.setAttribute('aM',new T.BufferAttribute(S('w',4,Float32Array),4));G.setAttribute('aF',new T.BufferAttribute(Float32Array.from({length:vc},(_,i)=>A.f[of+i]/100),1));G.setAttribute('aC',new T.BufferAttribute(Float32Array.from({length:vc},(_,i)=>A.c[of+i]/255),1));
  G.setIndex(new T.BufferAttribute(A.i.slice(io,io+ic),1));io+=ic;
  const m=new T.MeshStandardMaterial({color:col[n],roughness:n=='shorts'?.85:n=='body'?.58:.5});
  if(n=='body'){m.normalMap=map;m.vertexTangents=true;m.normalScale=nrel}
  if(n=='body'||n=='shorts')m.onBeforeCompile=s=>{s.uniforms.uA=uAct;s.uniforms.uC=cut;s.uniforms.uS=uS;s.uniforms.uK=uK;const B=n=='body';
   s.vertexShader='attribute vec4 aM;attribute float aF,aC;uniform float uA[17];varying float vL,vF,vC;varying vec3 vP;\n'+s.vertexShader.replace('#include <skinning_vertex>','#include <skinning_vertex>\nvP=transformed;').replace('#include <begin_vertex>','#include <begin_vertex>\nvL=max(aM.y/255.*uA[int(aM.x+.5)],aM.w/255.*uA[int(aM.z+.5)]);vF=aF;vC=aC;');
   s.fragmentShader='uniform float uC;uniform vec4 uS[2];uniform vec3 uK;varying float vL,vF,vC;varying vec3 vP;\n'+(B?s.fragmentShader.replace('#include <normal_fragment_maps>','vec3 mapN=vec3(texture2D(normalMap,vNormalMapUv).xy*2.-1.,0.);mapN.z=sqrt(max(.02,1.-dot(mapN.xy,mapN.xy)));mapN.xy*=normalScale;normal=normalize(tbn*mapN);'):s.fragmentShader).replace('#include <color_fragment>',(B?'float cv=texture2D(normalMap,vNormalMapUv).z;':'float cv=vC;')+'diffuseColor.rgb*=1.-min(.85,.75*uC)*cv*'+(B?'vec3(.55,.8,.86)':'1.')+';float st=mix(.7,.5+.5*sin(vF),smoothstep(.35,.85,vL));vec3 hot=mix(vec3(.62,.03,.016),vec3(1.,.13,.055),smoothstep(.1,.75,st));diffuseColor.rgb=mix(diffuseColor.rgb,hot*(1.-.5*cv),smoothstep(0.,.85,vL));float sp=0.;for(int i=0;i<2;i++)if(uS[i].w>0.)sp=max(sp,1.-smoothstep(uS[i].w*.45,uS[i].w,distance(vP,uS[i].xyz)));diffuseColor.rgb=mix(diffuseColor.rgb,uK*(1.-.4*cv),sp*.85);').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(.55,.05,.02)*smoothstep(.2,1.,vL)*.55;')};
  const M=new T.SkinnedMesh(G,m);M.frustumCulled=false;M.castShadow=true;M.receiveShadow=n=='body'||n=='shorts';g.add(M);M.bind(skel,new T.Matrix4());
  if(n=='body'||n=='shorts'){pick.push({G,n,M});morph(G,n,A.k.subarray(of,of+vc))}
 }
 /* la cara de El Mohicano: piezas sueltas que cuelgan de su hueso (cara.js) */
 const uW={value:0},cara={},CC={egg:[SKIN,.55],lid:[SKIN,.55],teeth:['#f7f4ea',.25],gap:['#3a0e12',.6],hair:['#0e0b0a',.5],goat:['#0e0b0a',.5],brow:['#0e0b0a',.5],pelo:['#ffffff',.42],eW:['#ffffff',.15],eI:['#4a2a12',.2],eP:['#0b0d14',.1],eS:['#ffffff',.3],ring:['#ffc24a',.25],wrist:['#ffffff',.85],tela:['#e2402f',.68],suela:['#ffffff',.5],ropa:['#ffffff',.85],hilo:['#ffffff',.75]},cmat={};
 const GL={  // detalles pintados en el material de cada pieza
  egg:['attribute vec2 aS;varying vec2 vS;varying vec3 vE;','vS=aS;vE=position;','varying vec2 vS;varying vec3 vE;vec3 h3(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453);}',`
// rapado y barba de días: sombra que se difumina, con pelitos de cerca
float px=length(fwidth(vE))*430.,nr=smoothstep(.55,1.5,px),q=clamp(vS.x*.62,0.,.9);
if(nr<1.&&vS.x>.03){vec3 p=vE*430.,c=floor(p-.5);float h=0.;for(int i=0;i<8;i++){vec3 o=c+vec3(i&1,(i>>1)&1,i>>2),r=h3(o),e=(p-o-.15-.7*r)*vec3(1.,.55,.8);h=max(h,step(r.x*.75+.12,vS.x)*(1.-smoothstep(.16,.16+.12+.5*px,length(e))));}
q=mix(max(q*.62,h*.82),q,nr);}
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.045,.037),q);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.069,.006,.008),vS.y);`],
  pelo:['uniform float uW;','float hz=max(0.,position.y-.17);transformed.x+=uW*hz*hz*6.;','',''],
  hair:['uniform float uW;','float hz=max(0.,position.y-.17);transformed.x+=uW*hz*hz*6.;','',''],
  tela:['varying vec3 vE;','vE=position;','varying vec3 vE;vec3 h3(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453);}',`
// tejido: granitos que se ven de cerca y se vuelven lisos de lejos
if(vColor.g>.95){vec3 p=vE*300.,c=floor(p-.5);float d=9.;for(int i=0;i<8;i++){vec3 o=c+vec3(i&1,(i>>1)&1,i>>2);d=min(d,distance(p,o+.15+.7*h3(o)));}
diffuseColor.rgb*=mix(mix(1.3,.38,smoothstep(.15,.85,d)),.74,smoothstep(.5,1.4,length(fwidth(p))));}`]};
 const mk=(k,o={})=>{if(cmat[k])return cmat[k];const m=cmat[k]=new T.MeshStandardMaterial({color:CC[k][0],roughness:CC[k][1],metalness:k=='ring'?.8:0,emissive:/egg|lid/.test(k)?'#3a1c12':'#000000',emissiveIntensity:.55,side:/lid|gap/.test(k)?T.DoubleSide:T.FrontSide,...o}),g=GL[k];
  if(g)m.onBeforeCompile=s=>{s.uniforms.uW=uW;s.vertexShader=g[0]+'\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+g[1]);s.fragmentShader=g[2]+'\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+g[3])};return m};
 const BA=(a,n)=>new T.BufferAttribute(a,n),hang=(M,q)=>{M.receiveShadow=true;if(q.of)cara[q.of].add(M);else bones[N.indexOf(q.b)].add(M);cara[q.n]=M;if(q.mir){const R=new T.Mesh(M.geometry,M.material);R.castShadow=M.castShadow;R.receiveShadow=true;R.scale.x=-1;bones[N.indexOf(q.b.replace('.L','.R'))].add(R)}};
 const PIV=n=>/^lid/.test(n)?[n.endsWith('R')?-.040:.040,.0831,.0810]:/^brow/.test(n)?[0,.1,.1]:null; // ojos y cejas giran sobre su propio centro
 for(const q of CARA){const G=new T.BufferGeometry(),piv=PIV(q.n);
  if(q.s){ // mechones y agujetas: tubos finos alrededor de su línea
   const P=Float32Array.from(new Int16Array(bin(q.s)),x=>x/80000),r=new Uint8Array(bin(q.q)),K=q.k,L=q.l,n=P.length/3/K,v=[],no=[],co=[],ix=[],A=V(),B=V(),C=V(),p=V(),hc=q.t?null:new T.Color();
   if(piv)for(let i=0;i<P.length;i++)P[i]-=piv[i%3];
   for(let i=0;i<n;i++){const f=hc?.55+1.5*((i*.618)%1)**2:1;for(let j=0;j<K;j++){const a=(i*K+max(0,j-1))*3,b=(i*K+min(K-1,j+1))*3,c=(i*K+j)*3;A.set(P[b]-P[a],P[b+1]-P[a+1],P[b+2]-P[a+2]).normalize();B.set(1,.13,.07);if(abs(A.x)>.8)B.set(.1,.07,1);B.cross(A).normalize();C.crossVectors(A,B);const w=(r[i*2]+(r[i*2+1]-r[i*2])*(j/(K-1))**1.5)/20000;
     for(let l=0;l<L;l++){const h=l/L*6.2832;p.copy(B).multiplyScalar(cos(h)).addScaledVector(C,sin(h));no.push(p.x,p.y,p.z);v.push(P[c]+p.x*w,P[c+1]+p.y*w,P[c+2]+p.z*w);if(hc)co.push(.0052*f,.0040*f,.0037*f);if(j){const e=(i*K+j)*L+l,g=(i*K+j)*L+(l+1)%L;ix.push(e-L,g-L,g,e-L,g,e)}}}}
   G.setAttribute('position',BA(new Float32Array(v),3));G.setAttribute('normal',BA(new Float32Array(no),3));if(hc)G.setAttribute('color',BA(new Float32Array(co),3));G.setIndex(ix);hang(new T.Mesh(G,hc?mk('pelo',{vertexColors:true}):mk('hilo')),q);continue}
  const k=q.n=='cabeza'?'egg':Object.keys(CC).find(x=>q.n.startsWith(x)),sc=q.j?2/32767:1/80000,P=Float32Array.from(new Int16Array(bin(q.p)),x=>x*sc),c=P.length/3;
  G.setAttribute('normal',BA(Float32Array.from(new Int8Array(bin(q.o)),x=>x/127),3));G.setIndex(BA(new Uint16Array(bin(q.i)),1));
  if(k=='egg'){const b=new Uint8Array(bin(q.r)),u=new Uint8Array(bin(q.u)),m=new Uint8Array(bin(q.m)),C=new Float32Array(c*3),S=new Float32Array(c*2);for(let i=0;i<c;i++){const w=b[i]/255*.75;C[i*3]=1+.14*w;C[i*3+1]=1-.22*w;C[i*3+2]=1-.24*w;S[i*2]=u[i]/255;S[i*2+1]=m[i]/255}G.setAttribute('color',BA(C,3));G.setAttribute('aS',BA(S,2))}
  else if(q.c)G.setAttribute('color',BA(Float32Array.from(new Uint8Array(bin(q.c)),x=>x/255),3));
  if(piv)for(let i=0;i<c*3;i++)P[i]-=piv[i%3];G.setAttribute('position',BA(P,3));const m=mk(k,{vertexColors:k=='egg'||!!q.c});
  if(q.j){G.setAttribute('skinIndex',BA(new Uint8Array(bin(q.j)),4));G.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(bin(q.w)),4,true));const M=new T.SkinnedMesh(G,m);M.frustumCulled=false;M.castShadow=M.receiveShadow=true;g.add(M);M.bind(skel,new T.Matrix4());continue}
  const M=new T.Mesh(G,m);if(piv)M.position.set(...piv);M.castShadow=/egg|hair|wrist|tela|suela/.test(k);hang(M,q);if(k=='egg'||k=='lid')M.receiveShadow=false;if(k=='tela')shoes.push(m)}
 // ojos redondos: blanco, iris, pupila y brillo, con las medidas de heads.py
 for(const s of[1,-1]){const E=new T.Group(),l=s>0?'L':'R',d=V(-s*.05,0,1).normalize();E.position.set(s*.040,.0831,.0810);bones[N.indexOf('head')].add(E);
  for(const[k,a,q,w,h]of[['eW',0,1,48,32],['eI',.56,.5,40,40],['eP',.83,.285,32,24],['eS',1.08,.085,12,8]]){const G=new T.SphereGeometry(.0315*q,w,h),c=d.clone().multiplyScalar(.0315*a);if(k=='eS')c.add(V(.0065,.0075,0));G.translate(c.x,c.y,c.z);
   const M=new T.Mesh(G,cmat[k]??=new T.MeshStandardMaterial({color:CC[k][0],roughness:CC[k][1],emissive:k=='eS'?'#ffffff':'#000000'}));M.receiveShadow=k=='eW';E.add(M);cara[k+l]=M}}
 /* gestos: fuerza 0 a 1 escoge la boca, baja las cejas y aprieta los ojos; ojos cerrados 0 a 1; mirada -1 a 1 */
 function gesto(f,cl=0,lk=0){const m=f<.3?0:f<.68?1:2;for(const[n,M]of Object.entries(cara)){const e=n.slice(0,-1);if(/^(egg|teeth|gap)/.test(n))M.visible=n.endsWith(m);
   else if(e=='lidU')M.rotation.x=(52*cl+9*f*(1-cl))*D;else if(e=='lidD')M.rotation.x=-(14*f+6*cl)*D;else if(/^(eI|eP|eS)$/.test(e)){M.visible=cl<.45;M.rotation.y=20*lk*D}
   else if(e=='brow'){M.position.y=.1-f*.0075;M.rotation.z=(n.endsWith('L')?1:-1)*f*.136;M.position.z=.1+.002*f}}}
 gesto(0);

 /* qué tan fuerte está: 1 es el modelo original, menos es más delgado y liso, más es más grande y marcado */
 function shape(l,by){for(const{G,n,b}of forms){const P=G.attributes.position,Q=G.attributes.normal,p=P.array,q=Q.array,W=G.attributes.aM.array;
  for(let i=0;i<P.count;i++){const a=W[i*4]|0,c=W[i*4+2]|0;b.h[i]=(b.g[i*2]*(by[a]-1)*SIZE[a]+b.g[i*2+1]*(by[c]-1)*SIZE[c])}
  b.blur(b.h,1,12);if(b.on)for(let i=0;i<P.count;i++)b.h[i]=forms[0].b.h[b.on[i]]+.012*max(0,l-1); // el short crece con la pierna que tapa

  for(let i=0;i<P.count;i++){const w=b.wk[i],k=b.k[w],g=b.h[w],s=n=='shorts'?0:k*(l<1?(1-l)*.95:(1-l)*.35);
   for(let j=0;j<3;j++)p[i*3+j]=b.p[w*3+j]+b.d[w*3+j]*s+b.m[w*3+j]*g}
  nrm(p,b.I,b.t);for(let i=0;i<P.count;i++)for(let j=0;j<3;j++){const w=b.wk[i]*3+j;q[i*3+j]=b.n[i*3+j]+b.t[w]-b.n0[w]}Q.needsUpdate=P.needsUpdate=true;G.normalizeNormals()}
 cut.value=l;nrel.setScalar(l<1?.12+.88*l:1+.25*(l-1));for(const k in cen)delete cen[k];dirty=1;go()}
 /* medidas del esqueleto */
 const len=n=>H(n).distanceTo(E(n)),L={ua:H('uarm.L').distanceTo(H('farm.L')),fa:H('farm.L').distanceTo(H('hand.L')),th:H('thigh.L').distanceTo(H('shin.L')),sh:H('shin.L').distanceTo(H('foot.L'))};
 const bind={};for(const s of'LR'){const u=H('farm.'+s).sub(H('uarm.'+s)),f=H('hand.'+s).sub(H('farm.'+s)),h=E('hand.'+s).sub(H('hand.'+s));
  const fa=E('fa.'+s).sub(H('fa.'+s)),cen=E('hand.'+s).add(E('fa.'+s)).add(E('fb.'+s)).add(E('thumb.'+s)).multiplyScalar(.25);
  const ga=h.clone().cross(fa).normalize();if(ga.dot(H('thumb.'+s).sub(H('hand.'+s).add(E('hand.'+s)).multiplyScalar(.5)))<0)ga.negate();
  const hn=u.clone().cross(f),t=H('shin.'+s).sub(H('thigh.'+s)),q=H('foot.'+s).sub(H('shin.'+s)),kn=t.clone().cross(q);if(kn.dot(V(1,0,0))<0)kn.negate();
  bind[s]={u,f,h,ga,cen:cen.sub(H('hand.'+s)),uq:basis(u,hn).invert(),fq:basis(f,hn).invert(),hq:basis(h,ga).invert(),hn,t,s:q,tq:basis(t,V(1,0,0)).invert(),sq:basis(q,V(1,0,0)).invert()}}
 const set=(n,p,q)=>{const b=bones[N.indexOf(n)];b.position.copy(p);b.quaternion.copy(q);return b};
 const rel=(n,m,p,q)=>H(n).sub(H(m)).applyQuaternion(q).add(p); // dónde queda el inicio de n si cuelga de m
 const ik=(a,c,l1,l2,pole)=>{const d=c.clone().sub(a);let L0=d.length();const mx=(l1+l2)*.998;if(L0>mx){d.multiplyScalar(mx/L0);L0=mx}const x=(l1*l1-l2*l2+L0*L0)/(2*L0),h=Math.sqrt(max(0,l1*l1-x*x)),e=d.clone().normalize(),p=pole.clone().addScaledVector(e,-pole.dot(e)).normalize();return{k:a.clone().addScaledVector(e,x).addScaledVector(p,h),e:a.clone().add(d)}};
 const out={},cen={};
 function solve(M,t){
  const q=k=>mixN(M.a[k],M.b[k],t),th=q('th')||0,pc=M.a.pc===undefined&&M.b.pc===undefined?th:q('pc')??th,hd=q('hd')??(pc*.85),sh=q('sh')||0;
  const hp=v(q('hip')),Qh=rx(th),Qc=rx(pc),Qb=rx((th+pc)/2);
  set('hips',hp,Qh);const bp=rel('belly','hips',hp,Qh);set('belly',bp,Qb);const cp=rel('chest','belly',bp,Qb);set('chest',cp,Qc);
  const np=rel('neck','chest',cp,Qc),Qn=rx((pc+hd)/2);set('neck',np,Qn);const hdP=rel('head','neck',np,Qn);set('head',hdP,rx(hd));
  out.hip=hp;out.Qc=Qc;out.th=th;out.pc=pc;out.chest=cp;out.head=hdP;out.t=t;
  for(const s of'LR'){const R=s=='R',b=bind[s],m=p=>R?mir(p):p,ov=R&&M.a.r,get=k=>ov&&M.a.r[k]!==undefined?mixN(M.a.r[k],(M.b.r||M.a.r)[k],t):q(k);
   const cl0=rel('clav.'+s,'chest',cp,Qc),c=M.a.c?x=>x.applyQuaternion(Qc):x=>x;
   let u=q('u')&&!q('h')?c(m(v(get('u')))).normalize():null,f=u?c(m(v(get('f')))).normalize():null;
   let gr=c(m(v(q('g')||[0,0,1])));if(M.a.c&&q('g')&&abs(q('g')[0])==1)gr=m(v(q('g')));
   const want=q('h')&&m(v(q('h')));
   // la clavícula acompaña al brazo
   const aim=u||want.clone().sub(rel('uarm.'+s,'chest',cp,Qc)).normalize(),loc=aim.clone().applyQuaternion(Qc.clone().invert());
   const lift=max(0,loc.y+.25)*24+sh*230,fwd=loc.z*10,sg=R?-1:1;
   const Qcl=Qc.clone().multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),lift*D*sg)).multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),-fwd*D*sg));
   set('clav.'+s,cl0,Qcl);const S=rel('uarm.'+s,'clav.'+s,cl0,Qcl);
   let el,wr,hq;const hand=f=>{let d=f.clone().addScaledVector(gr,-f.dot(gr)/gr.lengthSq());if(d.length()<.35)d.copy(f);return basis(d,gr).multiply(b.hq)};
   if(u){el=S.clone().addScaledVector(u,L.ua);wr=el.clone().addScaledVector(f,L.fa);hq=hand(f)}
   else{let ff=aim.clone();const pole=m(v(q('ep')||[1,-.5,-.5]));for(let i=0;i<4;i++){hq=hand(ff);wr=want.clone().sub(b.cen.clone().applyQuaternion(hq));const k=ik(S,wr,L.ua,L.fa,pole);el=k.k;wr=k.e;ff=wr.clone().sub(el).normalize()}u=el.clone().sub(S).normalize();f=ff}
   // giro del brazo: el codo dobla hacia donde va el antebrazo
   let n=u.clone().cross(f);const mk=M['n'+s];if(n.length()<.22&&mk)n.lerp(mk.clone(),1-n.length()/.22);if(n.length()<1e-3)n=b.hn.clone();
   const full=basis(u,n).multiply(b.uq),sw=new T.Quaternion().setFromUnitVectors(b.u.clone().normalize().applyQuaternion(Qcl),u).multiply(Qcl);
   set('uarm.'+s,S,sw.slerp(full,.6));const fq=basis(f,n).multiply(b.fq);
   // la mitad del giro de la mano la toma el antebrazo
   const tw=basis(f,gr.clone().addScaledVector(f,-gr.dot(f)).length()<.2?n:gr).multiply(basis(b.f,b.ga).invert());
   const fr=fq.clone().slerp(tw,.35),fq2=basis(f,V(0,0,1).applyQuaternion(basis(b.f,n)).length()?n:n);
   set('farm.'+s,el,fr);set('twist.'+s,rel('twist.'+s,'farm.'+s,el,fr),fq.clone().slerp(tw,.75));set('hand.'+s,wr,hq);
   for(const[x,y]of[['fa','hand'],['fb','fa'],['thumb','hand']]){const pb=bones[N.indexOf(y+'.'+s)];set(x+'.'+s,rel(x+'.'+s,y+'.'+s,pb.position,hq),hq)}
   out['S'+s]=S;out['E'+s]=el;out['W'+s]=wr;out['h'+s]=wr.clone().add(b.cen.clone().applyQuaternion(hq));out['g'+s]=b.ga.clone().applyQuaternion(hq);
   // piernas
   const hj=rel('thigh.'+s,'hips',hp,Qh),fk='f'+s.toLowerCase(),fp=q('fp'+s.toLowerCase())??q('fp')??0;let kn,an;
   if(q('tv')){kn=hj.clone().addScaledVector(m(v(q('tv'))).normalize(),L.th);an=kn.clone().addScaledVector(m(v(q('sv'))).normalize(),L.sh)}
   else{an=q(fk)?v(q(fk)):m(v(q('ft')));if(M.lift){const go=(M.b[fk][2]-M.a[fk][2])*(M.dir||1);if(go>0)an.y+=M.lift*sin(t*PI)}const k=ik(hj,an,L.th,L.sh,m(v(q('kp')||[.12,0,1])));kn=k.k;an=k.e}
   const td=kn.clone().sub(hj).normalize(),sd=an.clone().sub(kn).normalize();
   let side=td.clone().cross(sd);const ref=V(1,0,0);if(side.length()<.12)side.lerp(ref.clone().addScaledVector(td,-ref.dot(td)),1-side.length()/.12);if(side.x<0&&abs(side.x)>.3*side.length())side.negate();if(side.x<0)side.negate();
   const tq=basis(td,side).multiply(b.tq),sq=basis(sd,side).multiply(b.sq);set('thigh.'+s,hj,tq);set('shin.'+s,kn,sq);
   const yaw=Math.atan2(sd.x-0,1)*0;set('foot.'+s,an,rx(fp));
   out['H'+s]=hj;out['K'+s]=kn;out['A'+s]=an;out['fp'+s]=fp;
  }
  return out}
 function prep(M){ // plano del codo cuando el brazo está casi estirado
  if(M.ok)return;M.ok=1;const s0={};for(const t of[0,1]){const o=solve(M,t);for(const s of'LR'){const n=o['E'+s].clone().sub(o['S'+s]).normalize().cross(o['W'+s].clone().sub(o['E'+s]).normalize());if(!s0[s]||n.length()>s0[s].length())s0[s]=n}}
  for(const s of'LR')M['n'+s]=s0[s].normalize()}

 /* equipo */
 const mat={ink:new T.MeshStandardMaterial({color:'#a9b3c8',roughness:.42,metalness:.2}),steel:new T.MeshStandardMaterial({color:'#eef1f7',roughness:.25,metalness:.55}),pad:new T.MeshStandardMaterial({color:'#c92f20',roughness:.6}),plate:new T.MeshStandardMaterial({color:'#171a23',roughness:.55}),ring:new T.MeshStandardMaterial({color:'#e2402f',roughness:.5}),white:new T.MeshStandardMaterial({color:'#fffaf0',roughness:.6}),mat:new T.MeshStandardMaterial({color:'#c92f20',roughness:.9})};
 let eq=new T.Group(),ups=[];g.add(eq);
 const add=(G,m)=>{const x=new T.Mesh(G,mat[m]);x.castShadow=x.receiveShadow=true;eq.add(x);return x};
 const rbox=(w,h,d,R=.02)=>{R=min(R,w/2.01,h/2.01,d/2.01);const G=new T.BoxGeometry(w,h,d,6,6,6),p=G.attributes.position,n=G.attributes.normal,c=V(),q=V(),h2=[w/2,h/2,d/2];
  const snap=(x,H)=>{const s=Math.sign(x),a=abs(x)/H;return a>.99?s*H:a>.5?s*(H-R*.3):a>.2?s*(H-R):0};
  for(let i=0;i<p.count;i++){q.set(snap(p.getX(i),h2[0]),snap(p.getY(i),h2[1]),snap(p.getZ(i),h2[2]));c.set(max(-h2[0]+R,min(h2[0]-R,q.x)),max(-h2[1]+R,min(h2[1]-R,q.y)),max(-h2[2]+R,min(h2[2]-R,q.z)));const e=q.clone().sub(c);if(e.length()>1e-6){e.normalize();p.setXYZ(i,c.x+e.x*R,c.y+e.y*R,c.z+e.z*R);n.setXYZ(i,e.x,e.y,e.z)}}return G};
 const box=(w,h,d,m,x,y,z,R)=>{const b=add(rbox(w,h,d,R),m);b.position.set(x,y,z);return b};
 const rod=(R,m)=>{const b=add(new T.CylinderGeometry(R,R,1,14),m);b.to=(a,c)=>{const d=c.clone().sub(a);b.position.copy(a).addScaledVector(d,.5);b.scale.y=max(.001,d.length());b.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return b};return b};
 const fix=(R,m,a,c)=>rod(R,m).to(v(a),v(c));
 const post=(a,c,w=.07)=>{const A0=v(a),C=v(c),d=C.clone().sub(A0),b=add(rbox(w,d.length()+w*.6,w,.012),'ink');b.position.copy(A0).addScaledVector(d,.5);b.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return b};
 const obj=()=>{const G=new T.Group();eq.add(G);return G};
 const into=(G,m)=>{G.add(m);return m};
 const dumb=()=>{const G=obj();const y=add(new T.CylinderGeometry(.015,.015,.16,12),'steel');G.add(y);for(const s of[-1,1]){const c=add(new T.CylinderGeometry(.058,.058,.075,24),'plate');c.position.y=s*.108;G.add(c);const d=add(new T.CylinderGeometry(.046,.046,.082,24),'ring');d.position.y=s*.108;G.add(d);const e=add(new T.CylinderGeometry(.036,.036,.086,24),'plate');e.position.y=s*.108;G.add(e)}G.aim=(p,d)=>{G.position.copy(p);G.quaternion.setFromUnitVectors(V(0,1,0),d.clone().normalize())};return G};
 const stack=(x,z,h=2.1)=>{for(const s of[-1,1])post([x+s*.17,.03,z],[x+s*.17,h,z],.05);post([x-.17,h,z],[x+.17,h,z],.06);box(.46,.06,.4,'ink',x,.03,z);for(let i=0;i<9;i++)box(.27,.052,.13,i==5?'ring':'plate',x,.1+i*.058,z,.008);const c=fix(.006,'steel',[x,.6,z],[x,h,z]);return c};
 const seatAt=(p,back)=>{const w=.34;box(w,.075,.42,'pad',0,p.y-.135,p.z+.1,.03);post([0,.04,p.z+.1],[0,p.y-.17,p.z+.1],.08);if(back!==undefined){const d=V(0,cos(back*D),sin(back*D)),n=V(0,-sin(back*D),cos(back*D)),c=p.clone().addScaledVector(d,.33).addScaledVector(n,-.155);const b=box(.3,.7,.07,'pad',c.x,c.y,c.z,.03);b.quaternion.copy(rx(back));const e=p.clone().addScaledVector(d,.3).addScaledVector(n,-.21);post([0,.04,min(-.12,e.z-.02)+p.z*0],[0,max(.08,e.y),e.z],.07)}box(.5,.05,.07,'ink',0,.03,p.z+.28);box(.5,.05,.07,'ink',0,.03,p.z-.3);box(.07,.05,.62,'ink',0,.03,p.z)};
 const mid=o=>o.hL.clone().add(o.hR).multiplyScalar(.5);
 const EQ={
  db(M,o){const a=dumb(),b=dumb();ups.push(o=>{a.aim(o.hL,o.gL);b.aim(o.hR,o.gR)})},
  dbv(M,o){const a=dumb();a.scale.setScalar(1.25);ups.push(o=>{const f=o.WL.clone().sub(o.EL).add(o.WR.clone().sub(o.ER)).normalize();a.aim(mid(o).addScaledVector(f,-.03),f)})},
  dbh(M,o){const a=dumb();a.scale.setScalar(1.25);ups.push(o=>{const d=V(0,1,0).applyQuaternion(o.Qc);a.aim(mid(o).addScaledVector(d,-.02).addScaledVector(V(0,0,1).applyQuaternion(o.Qc),.02),d)})},
  bar(M,o,l,R){const G=obj();const b=add(new T.CylinderGeometry(.014,.014,l,14),'steel');b.rotation.z=PI/2;G.add(b);if(R)for(const s of[-1,1]){for(const[rr,x,w,m]of[[R,l/2-.16,.045,'plate'],[R*.72,l/2-.16,.05,'ring'],[R*.5,l/2-.16,.055,'plate'],[R*.72,l/2-.11,.03,'plate'],[.03,l/2-.08,.03,'steel']]){const c=add(new T.CylinderGeometry(rr,rr,w,36),m);c.rotation.z=PI/2;c.position.x=s*x;G.add(c)}}ups.push(o=>G.position.copy(mid(o)))},
  bench(M,o){seatAt(o.hip,o.th)},seat(M,o){seatAt(o.hip,o.th)},seat0(M,o){seatAt(o.hip)},
  benchx(){box(1.05,.11,.4,'pad',0,.36,-.5,.04);for(const s of[-1,1]){post([s*.38,.03,-.5],[s*.38,.3,-.5],.06);box(.07,.05,.45,'ink',s*.38,.03,-.5)}},
  benchb(){box(.34,.09,.5,'pad',-.1,.4,-.68,.03);post([-.1,.04,-.68],[-.1,.36,-.68]);box(.42,.05,.4,'ink',-.1,.03,-.68)},
  uprights(M,o){for(const s of[-1,1]){post([s*.52,.03,-.62],[s*.52,1.12,-.62],.06);box(.06,.05,.5,'ink',s*.52,.03,-.6);box(.05,.05,.14,'steel',s*.52,1.02,-.56,.01)}post([-.52,.25,-.62],[.52,.25,-.62],.05)},
  rack(){for(const s of[-1,1]){post([s*.6,.03,-.75],[s*.6,2.0,-.75],.07);box(.07,.05,.9,'ink',s*.6,.03,-.5);box(.05,.05,.16,'steel',s*.6,1.36,-.66,.01)}post([-.6,2.0,-.75],[.6,2.0,-.75],.06);post([-.6,.12,-.9],[.6,.12,-.9],.06)},
  cable(M,o,p,k){for(const s of[1,-1]){if(s<0&&!p[0]&&k!='rope')break;const at=V(p[0]*s,p[1],p[2]),c=rod(.006,'ink');if(s>0||p[0]>.1){const w=add(new T.CylinderGeometry(.05,.05,.03,24),'steel');w.rotation.z=PI/2;w.position.copy(at)}
    const h=k=='grip'?rod(.014,'ink'):k=='rope'?rod(.016,'white'):null;ups.push(o=>{const q=p[0]||k=='rope'?o[s>0?'hL':'hR']:mid(o);if(k=='grip')h.to(q.clone().addScaledVector(o[s>0?'gL':'gR'],-.07),q.clone().addScaledVector(o[s>0?'gL':'gR'],.07));if(k=='rope'){const j=mid(o).lerp(at.clone().setX(0),.14);h.to(q.clone().lerp(j,-.25),j);c.to(at.clone().setX(0),j)}else c.to(at,q)})}
    if(k=='v'){for(const s of'LR'){const h=rod(.014,'steel');ups.push(o=>h.to(o['h'+s].clone().addScaledVector(o['g'+s],-.07),o['h'+s].clone().addScaledVector(o['g'+s],.07)))}}},
  cable1(M,o,p){const at=v(p),c=rod(.006,'ink'),h=rod(.014,'ink'),w=add(new T.CylinderGeometry(.05,.05,.03,24),'steel');w.rotation.z=PI/2;w.position.copy(at);ups.push(o=>{c.to(at,o.hL);h.to(o.hL.clone().addScaledVector(o.gL,-.07),o.hL.clone().addScaledVector(o.gL,.07))})},
  tower2(){for(const s of[-1,1])stack(s*1.38,-.15,2.15);post([-1.38,2.15,-.15],[1.38,2.15,-.15],.06)},
  tower1(M,o,x,z=.1){if(x)stack(x-.18,z,2.1);else{stack(0,z+.12,2.3);post([0,2.3,z+.12],[0,2.3,z-.25],.05)}},
  latm(M,o){stack(0,.78,2.36);post([0,2.36,.78],[0,2.36,.12],.06);const y=o.KL.y+.11,z=o.KL.z-.1;const r=box(.5,.1,.1,'pad',0,y,z,.045);post([0,.05,.56],[0,y,.5],.05);post([0,y,.5],[0,y,z],.05);box(.07,.05,.8,'ink',0,.03,.5)},
  rowm(M,o){box(.32,.08,.62,'pad',0,o.hip.y-.14,.12,.03);post([0,.03,-.05],[0,o.hip.y-.18,-.05],.08);box(.08,.06,1.5,'ink',0,.03,.55);box(.5,.05,.08,'ink',0,.03,-.2);const p=box(.46,.3,.03,'steel',0,.33,.86,.01);p.rotation.x=-35*D;post([0,.05,.9],[0,.3,.88]);stack(0,1.45,1.7)},
  pressm(M,o){lever(o,[.36,1.75,-.2],1);stack(0,-.75,1.9);post([-.36,1.75,-.2],[.36,1.75,-.2],.06);post([0,1.75,-.2],[0,1.75,-.75],.06)},
  shoulderm(M,o){lever(o,[.42,1.0,-.62],1);stack(0,-.8,1.9);post([-.42,1.0,-.62],[.42,1.0,-.62],.06);post([0,.05,-.62],[0,1.0,-.62])},
  pec(M,o){stack(0,-.75,1.95);post([0,1.95,-.75],[0,1.95,-.02],.07);for(const s of'LR'){const x=s=='L'?1:-1,top=V(x*.2,1.95,-.02),a=rod(.025,'ink'),b=rod(.025,'ink'),p=rod(.045,'pad');ups.push(o=>{const h=o['h'+s],k=V(h.x,1.95,h.z);a.to(top,k);b.to(k,h.clone().setY(h.y+.15));p.to(h.clone().setY(h.y-.1),h.clone().setY(h.y+.16))})}post([-.2,1.95,-.02],[.2,1.95,-.02],.06)},
  mat(){box(.78,.025,1.95,'mat',0,.012,-.22,.012)},
  grips(M,o){for(const s of[1,-1]){const x=s*.34;fix(.017,'ink',[x-.08,.1,.43],[x+.08,.1,.43]);for(const e of[-1,1])fix(.012,'ink',[x+e*.08,.02,.43],[x+e*.08,.1,.43]);box(.2,.015,.1,'ink',x,.03,.43,.006)}},
  pullbar(M,o){const y=2.28;fix(.017,'steel',[-.75,y,.02],[.75,y,.02]);for(const s of[-1,1]){post([s*.75,.03,.02],[s*.75,y+.05,.02]);box(.08,.05,.9,'ink',s*.75,.03,.02)}},
  dipbars(M,o){for(const s of[-1,1]){fix(.02,'steel',[s*.33,1.08,-.35],[s*.33,1.08,.35]);for(const z of[-.35,.35])post([s*.33,.03,z],[s*.33,1.08,z],.055);box(.07,.05,.95,'ink',s*.33,.03,0)}post([-.33,.05,.42],[.33,.05,.42],.05)},
  hyper(M,o){const p=box(.42,.24,.1,'pad',0,.86,.1,.04);p.rotation.x=42*D;post([0,.05,.05],[0,.78,.06]);post([0,.3,-.62],[0,.55,-.15],.06);post([0,.05,-.62],[0,.3,-.62]);const f=box(.42,.03,.26,'steel',0,.245,-.58,.01);f.rotation.x=-30*D;const r=rod(.045,'pad').to(V(-.2,.45,-.6),V(.2,.45,-.6));box(.08,.05,1.1,'ink',0,.03,-.25);box(.55,.05,.08,'ink',0,.03,.25);box(.55,.05,.08,'ink',0,.03,-.75)},
  chestpad(M,o){const d=V(0,cos(48*D),sin(48*D)),n=V(0,-sin(48*D),cos(48*D)),c=o.hip.clone().addScaledVector(d,.3).addScaledVector(n,.185),b=box(.27,.66,.07,'pad',0,c.y,c.z,.03);b.quaternion.copy(rx(48));post([0,.04,c.z+.08],[0,c.y-.04,c.z+.03]);box(.07,.05,1.0,'ink',0,.03,.05);box(.5,.05,.07,'ink',0,.03,.5);box(.5,.05,.07,'ink',0,.03,-.42);post([0,.05,-.35],[0,c.y-.22,c.z-.2],.05)},
  legpress(M,o){const d=V(0,cos(-52*D),sin(-52*D)),n=V(0,-sin(-52*D),cos(-52*D)),c=o.hip.clone().addScaledVector(d,.36).addScaledVector(n,-.16),b=box(.44,.86,.08,'pad',0,c.y,c.z,.03);b.quaternion.copy(rx(-52));const s0=box(.42,.08,.3,'pad',0,.27,.06,.03);s0.rotation.x=-14*D;post([0,.04,.02],[0,.24,.04],.09);post([0,.04,-.5],[0,c.y-.06,c.z-.05],.07);
    for(const s of[-1,1]){post([s*.38,.1,.05],[s*.38,1.45,1.4],.055);post([s*.38,.03,1.4],[s*.38,1.42,1.38],.06);box(.07,.05,2.0,'ink',s*.38,.03,.45);fix(.016,'steel',[s*.36,.4,.02],[s*.36,.4,.22])}post([-.38,.05,-.5],[.38,.05,-.5],.06);
    const P0=box(.68,.5,.05,'steel',0,0,0,.015);P0.quaternion.copy(rx(-45));const w=[];for(const s of[-1,1])for(let i=0;i<2;i++){const c=add(new T.CylinderGeometry(.2,.2,.045,36),i?'plate':'ring');c.rotation.z=PI/2;w.push([c,s*(.46+i*.05)])}const ax=rod(.02,'steel');
    ups.push(o=>{const c=o.AL.clone().add(o.AR).multiplyScalar(.5).add(V(0,.09,.0)).addScaledVector(V(0,.707,.707),.06);P0.position.copy(c);const e=c.clone().addScaledVector(V(0,.707,.707),.1);w.forEach(([m,x])=>m.position.set(x,e.y,e.z));ax.to(V(-.55,e.y,e.z),V(.55,e.y,e.z))})},
  legext(M,o){leglever(o,1)},legcurl(M,o){leglever(o,-1);box(.5,.09,.12,'pad',0,o.KL.y+.13,o.KL.z-.1,.04);post([-.3,o.KL.y-.02,o.KL.z],[-.3,o.KL.y+.13,o.KL.z-.1],.04);post([.3,o.KL.y-.02,o.KL.z],[.3,o.KL.y+.13,o.KL.z-.1],.04)},
  abd(M,o){stack(0,-.75,1.7);handles();for(const s of'LR'){const x=s=='L'?1:-1,a=rod(.025,'ink'),p=box(.05,.17,.26,'pad',0,0,0,.022),pv=V(x*.16,.36,.12);ups.push(o=>{const k=o['K'+s],h=o['H'+s],d=k.clone().sub(h).normalize(),n=V(x*d.z,0,-x*d.x).normalize(),c=k.clone().addScaledVector(d,-.05).addScaledVector(n,.12);p.position.copy(c);p.rotation.y=Math.atan2(d.x,d.z);a.to(pv,c.clone().addScaledVector(n,.03).setY(c.y-.06))})}},
  calfm(M,o){box(.6,.1,.3,'ink',0,.05,.16,.02);stack(0,-.72,2.0);for(const s of[-1,1]){const p=box(.12,.09,.24,'pad',0,0,0,.035),a=rod(.028,'ink'),h=rod(.015,'steel');ups.push(o=>{const S=o[s>0?'SL':'SR'],y=S.y+.115;p.position.set(s*.16,y,S.z+.02);a.to(V(s*.16,1.3,-.68),V(s*.16,y+.05,S.z-.05));const q=o[s>0?'hL':'hR'];h.to(V(s*.16,y+.02,q.z),V(q.x+s*.06,q.y,q.z))})}post([-.17,1.3,-.68],[.17,1.3,-.68])},
  calfs(M,o){box(.5,.1,.24,'ink',0,.05,.56,.02);box(.08,.05,.9,'ink',0,.03,.3);post([0,.05,.78],[0,.5,.78]);const p=box(.46,.09,.15,'pad',0,0,0,.04),a=rod(.025,'ink'),h=rod(.015,'steel'),w=[1,-1].map(s=>{const c=add(new T.CylinderGeometry(.13,.13,.05,32),'plate');c.rotation.z=PI/2;return[c,s]});ups.push(o=>{const y=o.KL.y+.105,z=o.KL.z-.06;p.position.set(0,y,z);a.to(V(0,.5,.78),V(0,y+.02,z));h.to(V(-.24,y+.09,z-.02),V(.24,y+.09,z-.02));w.forEach(([c,s])=>c.position.set(s*.09,y+.02,z+.2))})}
 };
 function handles(){for(const s of[-1,1])fix(.016,'steel',[s*.32,.52,-.06],[s*.32,.52,.12]),post([s*.32,.5,.1],[s*.14,.4,.1],.03)}
 function lever(o,p){for(const s of'LR'){const x=s=='L'?1:-1,pv=V(p[0]*x,p[1],p[2]),a=rod(.026,'ink'),h=rod(.017,'steel');ups.push(o=>{const q=o['h'+s],w=q.clone();w.x+=x*.1;a.to(pv,w);h.to(q.clone().setX(q.x-x*.07),w)})}}
 function leglever(o,dir){stack(0,-.8,1.6);handles();const z=o.KL.z,y=o.KL.y;for(const s of[-1,1])post([s*.24,y,z],[s*.24,y-.1,.1],.05);const a=[1,-1].map(s=>rod(.022,'ink')),r=rod(.05,'pad');ups.push(o=>{const k=o.KL,d=o.AL.clone().sub(k).normalize(),n=V(0,d.z,-d.y).multiplyScalar(dir);const c=k.clone().addScaledVector(d,.36).addScaledVector(n,.105);[1,-1].forEach((s,i)=>a[i].to(V(s*.24,y,z),V(s*.24,c.y,c.z)));r.to(V(-.24,c.y,c.z),V(.24,c.y,c.z))})}
 const NEU={a:{hip:[0,.954,0],th:0,hd:0,u:[.160,-.177,-.099],f:[.059,-.221,.128],ft:[.17,.072,.02]},b:{}};NEU.b=NEU.a;NEU.eq=[];
 const neutral=()=>{N.forEach(n=>set(n,H(n),new T.Quaternion()))};

 /* movimientos de la biblioteca, ya puestos en este cuerpo. Cada archivo trae la forma correcta y los errores comunes */
 const PAR={belly:'hips',chest:'belly',neck:'chest',head:'neck'};for(const s of'LR')for(const[a,b]of[['clav','chest'],['uarm','clav.'],['farm','uarm.'],['twist','farm.'],['hand','farm.'],['fa','hand.'],['fb','fa.'],['thumb','hand.'],['thigh','hips'],['shin','thigh.'],['foot','shin.']])PAR[a+'.'+s]=b.endsWith('.')?b+s:b;
 const ORD=['hips','belly','chest','neck','head',...['L','R'].flatMap(s=>['clav','uarm','farm','twist','hand','fa','fb','thumb'].map(x=>x+'.'+s)),...['L','R'].flatMap(s=>['thigh','shin','foot'].map(x=>x+'.'+s))],BI=ORD.map(n=>[bones[N.indexOf(n)],PAR[n]&&bones[N.indexOf(PAR[n])],PAR[n]&&H(n).sub(H(PAR[n]))]);
 const base=o.base||'',VQ='?v=1798783377',got=new Map;
 const load=u=>{let p=got.get(u);if(!p){p=fetch(base+u+VQ).then(async r=>{if(!r.ok)throw Error(r.status+' '+u);const b=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),n=new DataView(b).getUint32(0,true);return{h:JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),b,o:n+4}});p.catch(()=>got.delete(u));got.set(u,p)}return p};
 const f32=(c,[o,n])=>new Float32Array(c.b,c.o+o,n);
 async function clip(id){const c=await load('mov/'+id+'.bin'),h=c.h;if(!c.p){c.p={};for(const k in h.p){const a=h.p[k],z=new Int16Array(c.b,c.o+a.q[0],a.q[1]),q=new Float32Array(z.length),n=a.n;for(let e=0;e<108;e++){let v=0;for(let i=0;i<n;i++){v+=z[e*n+i];q[i*108+e]=v/32767}}c.p[k]={n,q,h:f32(c,a.h)};for(const e of['bar','held','parts','rigid'])if(a[e])c.p[k][e]=f32(c,a[e])}c.d=f32(c,h.d);c.t={};for(const k in h.t)c.t[k]=f32(c,h.t[k])}
  await Promise.all([h.prop,h.st,...h.pc.map(p=>p[0]),...h.rg].filter(Boolean).map(e=>load('mov/eq/'+e+'.bin')));return c}
 const PINT={0x6f93b8:0xc92f20,0xc2553f:0xe2402f},mats={},cm=c=>mats[c]??=new T.MeshStandardMaterial({color:PINT[c]??c,roughness:c==0xd4dcde?.35:.6,metalness:c==0xd4dcde||c==0xbac1c2?.2:0,side:T.DoubleSide});
 const gear=async(n,s)=>{const c=await load('mov/eq/'+n+'.bin'),h=c.h;if(!c.G){const G=c.G=new T.BufferGeometry(),p=new Int16Array(c.b,c.o,h.v*3),io=c.o+h.v*6+0,ix=new Uint16Array(c.b.slice(io,io+h.i*2)),nn=new Int8Array(c.b,io+h.i*2,h.v*3);G.setAttribute('position',new T.BufferAttribute(Float32Array.from(p,x=>x/8000),3));G.setAttribute('normal',new T.BufferAttribute(Float32Array.from(nn,x=>x/120),3));G.setIndex(new T.BufferAttribute(ix,1));let a=0;h.c.forEach((_,i)=>{G.addGroup(a,h.n[i],i);a+=h.n[i]});G.keep=1}
  const m=new T.Mesh(c.G,h.c.map(cm));m.scale.setScalar(s);m.castShadow=m.receiveShadow=true;return m};
 const span=(m,a,i)=>{const p=V(a[i],a[i+1],a[i+2]),q=V(a[i+3],a[i+4],a[i+5]),l=p.distanceTo(q);m.visible=l>1e-4;if(!m.visible)return;m.position.lerpVectors(p,q,.5);m.scale.y=l;m.quaternion.setFromUnitVectors(V(0,1,0),q.sub(p).divideScalar(l))},pin=(m,a,i)=>{m.position.fromArray(a,i);m.quaternion.fromArray(a,i+3).normalize()};
 let clp=null,cf=0,mode='good',mix=1,from='good',tok=0,mv={},bx=null;
 async function dress(c){const h=c.h,s=h.s,G=[],one=async n=>{const m=await gear(n,s);G.push(m);return m};mv={parts:[],rigid:[],prop:[]};
  if(h.st)await one(h.st);for(const p of h.pc)pin(await one(p[0]),p,1);for(const n of h.rg)mv.rigid.push(await one(n));if(h.prop)for(let i=0;i<(h.held||1);i++)mv.prop.push(await one(h.prop));
  for(const p of h.pt){const m=new T.Mesh(p[0]==0?new T.CylinderGeometry(.5,.5,1,24):p[0]==1?new T.BoxGeometry():new T.SphereGeometry(.5,24,16),cm(p[3]));m.scale.set(p[1],1,p[2]);m.castShadow=m.receiveShadow=true;if(p.length==4)mv.parts.push(m);else span(m,p,4);G.push(m)}return G}
 const q1=new T.Quaternion(),q2=new T.Quaternion(),SPOT={up:'clav',elbows:'farm',arms:'farm',shoulders:'uarm',wrists:'hand',knees:'shin',feet:'foot',hips:'hips',back:'belly',torso:'belly',chest:'chest',neck:'neck'};
 const at=(c,k,f)=>{const P=c.p[k]||c.p.good,x=(c.t[k]||c.d)[f]*(P.n-1),i=min(x|0,P.n-2);return[P,i,x-i]},lp=(a,n,i,t,e)=>a[i*n+e]+(a[i*n+n+e]-a[i*n+e])*t;
 function pose(c,f){const A=at(c,mode,f),two=mix<1?at(c,from,f):null,w=mix*mix*(3-2*mix);
  const val=(k,n)=>{const o=new Float32Array(n);for(let e=0;e<n;e++){let v=lp(A[0][k],n,A[1],A[2],e);if(two)v=lp(two[0][k],n,two[1],two[2],e)*(1-w)+v*w;o[e]=v}return o};
  const rot=([P,i,t],b,o)=>{const a=i*108+b*4;o.fromArray(P.q,a);q2.fromArray(P.q,a+108);return o.slerp(q2,t).normalize()};
  BI.forEach(([b,p,off],i)=>{const j=N2[i];rot(A,j,b.quaternion);if(two){rot(two,j,q1);b.quaternion.copy(q1.slerp(b.quaternion,w))}if(p)b.position.copy(off).applyQuaternion(p.quaternion).add(p.position);else b.position.fromArray(val('h',3))});
  if(mv.prop.length){if(c.h.held){const v=val('held',7*c.h.held);mv.prop.forEach((m,i)=>pin(m,v,i*7))}else mv.prop[0].position.fromArray(val('bar',3))}
  if(mv.parts.length){const v=val('parts',mv.parts.length*6);mv.parts.forEach((m,i)=>span(m,v,i*6))}if(mv.rigid.length){const v=val('rigid',mv.rigid.length*7);mv.rigid.forEach((m,i)=>pin(m,v,i*7))}
  const e=mode!='good'?mode:0,r=e&&c.h.m.find(x=>x[0]==e)?.[1],n=SPOT[r];uS.value.forEach((u,i)=>{if(!n)return u.w=max(0,u.w-.02);const b=bones[N.indexOf(N.includes(n)?n:n+'.'+'LR'[i])];u.set(b.position.x,b.position.y,b.position.z,.17*w);if(n==N2n[n])u.w=.24*w})}
 const LIBB=['hips','belly','chest','neck','head',...['L','R'].flatMap(s=>['clav','uarm','farm','twist','hand','fa','fb','thumb'].map(x=>x+'.'+s)),...['L','R'].flatMap(s=>['thigh','shin','foot'].map(x=>x+'.'+s))],N2=ORD.map(n=>LIBB.indexOf(n)),N2n={hips:'hips',belly:'belly',chest:'chest'};
 const PAD={inclinado:.84,plano:.9,libre:.9,goblet:.92,hipthrust:.88,puente:.92,bulgara:.9,desplante:.88,prensa:1.3,pecdeck:1.12,abductora:1.2,pressmaq:1.14},frameOf=(c,g)=>({c:V(...g.center),w:g.width*.48*(PAD[cur]||1),h:g.height*.48*(PAD[cur]||1),y:g.from[1]/Math.hypot(g.from[0],g.from[2])}),yawOf=g=>-Math.atan2(g.from[0],g.from[2]);
 function aimAt(c,g,now){bx=frameOf(c,g);const a=yawOf(g);to=a+Math.round((ry-a)/(2*PI))*2*PI;if(now){box3={...bx,c:bx.c.clone()};ry=to;view()}go()}
 /* escena */
 let move=null,box3=null,ry=o.ry??-.35,to=ry,tz=0,zoomT=null,zc=null,t0=0,ph=0,raf=0,seen=true,drag=null,speed=1,dirty=1;
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const wipe=()=>{clp=null;bx=null;uS.value.forEach(u=>u.w=0);eq.traverse(x=>x.geometry&&!x.geometry.keep&&x.geometry.dispose());g.remove(eq);eq=new T.Group();g.add(eq);ups=[]};
 const run=t=>{if(move){const o=solve(move,t);ups.forEach(f=>f(o))}};
 /* primero intenta el movimiento de la biblioteca; si no hay internet o el navegador es viejo, usa el dibujado a mano */
 let cur=null,fin=null;const told=()=>fin&&fin(clp?clp.h.m.map(x=>[x[0],x[2]]):[]);
 function setMove(id,face=0,done){fin=done;if(!!id&&cur===id){if(clp){show('good');told()}return}cur=id;const k=++tok;
  if(!id||typeof DecompressionStream=='undefined')return oldMove(id,face);
  oldMove(null);const late=setTimeout(()=>{if(k==tok&&!clp){tok++;oldMove(id,face)}},9000);
  return clip(id).then(async c=>{const G=await dress(c);if(k!=tok)return;clearTimeout(late);wipe();clp=c;mode=from='good';mix=1;cf=0;ph=0;G.forEach(m=>eq.add(m));if(still)cf=c.h.far;pose(c,cf);aimAt(c,c.h.cam,1);told()}).catch(e=>{console.error(e);clearTimeout(late);if(k==tok)oldMove(id,face)})}
 function show(m){if(!clp||m==mode)return;from=mode;mode=m;mix=still?1:0;if(still)pose(clp,cf);aimAt(clp,clp.h.g[m]?{...clp.h.g[m],center:clp.h.cam.center.map((x,i)=>x*.6+clp.h.g[m].center[i]*.4),width:max(clp.h.g[m].width,clp.h.cam.width*.92),height:max(clp.h.g[m].height,clp.h.cam.height*.92)}:clp.h.cam)}
 function oldMove(id,face){
  wipe();move=id?MOVES[id]:null;if(id)api.face(face);ph=0;if(!move){neutral();box3={c:V(0,.92,0),r:1.0,w:.55,h:.95};view();go();return}
  prep(move);const o0=solve(move,0);for(const[k,...a]of move.eq)EQ[k](move,o0,...a);
  const b=new T.Box3();for(const t of[0,1]){run(t);bones.forEach(x=>b.expandByPoint(x.position))}
  b.min.y=max(0,b.min.y-.15);b.max.y+=.16;b.min.x-=.12;b.max.x+=.12;b.min.z-=.1;b.max.z+=.1;const e=new T.Box3().setFromObject(eq,true);if(!e.isEmpty()){b.min.lerp(e.min.min(b.min),.85);b.max.lerp(e.max.max(b.max),.8)}
  const s=b.getSize(V());box3={c:b.getCenter(V()).add(V(0,-.05,0)),w:Math.hypot(s.x,s.z)/2*.9,h:s.y/2+.1};run(0);view();go()}
 function view(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h||!box3)return;if(cv._w!=w||cv._h!=h){cv._w=w;cv._h=h;r.setSize(w,h,false)}cam.aspect=w/h;const k=Math.tan(12*D),d=max(box3.h/k,box3.w/k/cam.aspect)*1.04+box3.w*.5;cam.position.set(0,box3.c.y+d*(box3.y??.12),d);cam.lookAt(0,box3.c.y,0);cam.updateProjectionMatrix();g.position.set(0,0,0);dirty=1;go()}
 const ease=x=>x<.5?2*x*x:1-(2-2*x)**2/2;
 function phase(ms){const c=ms%3000;return c<900?ease(c/900):c<1250?1:c<2650?1-ease((c-1250)/1400):0} // sube, aprieta, baja lento
 let blink=2500,mira=0,mira2=0,miraT=3000,fz=0,hx=null,hv=0;
 const esf=()=>clp?.08+.78*sin(PI*min(1,max(0,clp.d[min(clp.d.length-1,cf|0)]||0))):0;
 function frame(t){raf=0;const dt=min(50,t-t0);t0=t;let ch=0;
  for(let i=1;i<17;i++){const d=goal[i]-act[i];if(abs(d)>.004){act[i]+=still?d:d*min(1,dt/110);ch=1}}
  if(!drag){const d=to-ry;ry+=still?d:d*min(1,dt/170);if(abs(d)>.002)ch=1}
  if(move&&speed){ph+=dt*speed;const c=ph%6000,m=move;if(m.lift){const c2=ph%1800;m.dir=c2<900?1:-1;run(c2<900?c2/900:2-c2/900)}else run(phase(ph))}
  if(clp){if(mix<1){mix=min(1,mix+dt/500);ch=1}if(speed){const fast=mode=='tempo'&&!clp.t.tempo?2:1;ph=(ph+dt/1000*clp.h.fps*speed*fast)%clp.h.f;cf=ph|0}pose(clp,cf);
   if(bx){const e=still?1:min(1,dt/220),b=box3;b.c.lerp(bx.c,e);b.w+=(bx.w-b.w)*e;b.h+=(bx.h-b.h)*e;b.y+=(bx.y-b.y)*e;if(b.c.distanceTo(bx.c)+abs(b.w-bx.w)>.002)ch=1;else bx=null;const G=raf;raf=1;view();raf=G}}
  if(!still){blink-=dt;if(blink<0)blink=2200+Math.random()*3000;miraT-=dt;if(miraT<0){mira2=clp||Math.random()<.5?0:Math.random()*1.4-.7;miraT=1400+Math.random()*2600}mira+=(mira2-mira)*min(1,dt/70);
   const H=bones[N.indexOf('head')],x=V(0,.25,0).applyQuaternion(H.quaternion).add(H.position).x;if(hx!==null&&dt){hv+=(-(x-hx)/dt*400-uW.value*.02*dt-hv*min(1,dt/180));uW.value=max(-1.6,min(1.6,uW.value*(1-min(1,dt/260))+hv*.05))}hx=x}
  {const e=clp&&speed?esf():0;fz+=(e-fz)*(still?1:min(1,dt/160));gesto(fz,still||blink>150?0:1-abs(blink-75)/75,mira)}
  g.rotation.y=ry+(still||drag||move||clp?0:sin(t/1700)*.05);
  const c=box3.c;if(c.z||c.x){g.position.set(-(c.x*cos(g.rotation.y)+c.z*sin(g.rotation.y)),0,-(-c.x*sin(g.rotation.y)+c.z*cos(g.rotation.y)))}
  g.updateMatrixWorld();r.render(sc,cam);dirty=0;api.onframe&&api.onframe();
  if(seen&&!document.hidden&&cv.isConnected&&(!still||ch||drag||((move||clp)&&speed)))go()}
 const go=()=>{if(!raf&&!o.shot)raf=requestAnimationFrame(frame)};
 const ro=new ResizeObserver(view);
 /* tocar un músculo: proyecta los vértices en vez de lanzar un rayo, así funciona con huesos */
 const pv=V(),mvp=new T.Matrix4();
 function hit(cx,cy){const R=cv.getBoundingClientRect(),mx=(cx-R.left)/R.width*2-1,my=1-(cy-R.top)/R.height*2,asp=R.width/R.height;let best=null,bd=.05**2;const sc0={};
  for(const{G,M}of pick){const P=G.attributes.position,W=G.attributes.aM.array,Nn=G.attributes.normal;for(let i=0;i<P.count;i++){pv.set(Nn.getX(i),Nn.getY(i),Nn.getZ(i)).applyQuaternion(g.quaternion);if(pv.z<.05)continue;pv.fromBufferAttribute(P,i).applyMatrix4(g.matrixWorld).project(cam);const dx=(pv.x-mx)*asp,dy=pv.y-my,d=dx*dx+dy*dy;if(d<bd)for(const j of[0,2]){const p=W[i*4+j];if(p)sc0[p]=(sc0[p]||0)+W[i*4+j+1]*(1-d/bd)**4}else if(d<bd)best=0}}
  return Object.entries(sc0).sort((a,b)=>b[1]-a[1]).filter(e=>e[1]>150).map(e=>+e[0])[0]||0}
 cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,r:ry,m:0};go()});
 addEventListener('pointermove',e=>{if(drag){const d=e.clientX-drag.x;drag.m=max(drag.m,abs(d));if(drag.m>5)ry=to=drag.r+d*.011}});
 const end=e=>{if(!drag)return;const m=drag.m;drag=null;if(e.type=='pointerup'&&m<=5&&!move&&!clp){const h=hit(e.clientX,e.clientY);if(h)api.onpick&&api.onpick(h)}api.onturn&&api.onturn();go()};
 addEventListener('pointerup',end);addEventListener('pointercancel',end);
 cv.addEventListener('keydown',e=>{const d={ArrowLeft:-.4,ArrowRight:.4}[e.key];if(d){e.preventDefault();to+=d;api.onturn&&api.onturn();go()}});
 new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;if(seen)go()}).observe(cv);document.addEventListener('visibilitychange',()=>document.hidden||go());
 // punto del músculo en pantalla, para la etiqueta
 const anchor=id=>{if(!cen[id]){let bw=0,s=V(),n=0;for(const{G}of pick){const P=G.attributes.position,W=G.attributes.aM.array;for(let i=0;i<P.count;i++)for(const j of[0,2])if(W[i*4+j]==id&&P.getX(i)>.0){const w=W[i*4+j+1];s.addScaledVector(pv.fromBufferAttribute(P,i),w);n+=w}}cen[id]=s.multiplyScalar(1/n)}
  pv.copy(cen[id]).applyMatrix4(g.matrixWorld).project(cam);return[(pv.x+1)/2*cv.clientWidth,(1-pv.y)/2*cv.clientHeight]};
 const RIP={l:1.3,m:Array(17).fill(1.3)};let form=RIP,fa=0;shape(RIP.l,RIP.m); // siempre marcado, sin importar el nivel
 const api={wear(c){for(const m of shoes)m.color.set(c);dirty=1;go()},shape(f,ms){f=f||RIP;const a=form,t1=performance.now();cancelAnimationFrame(fa);if(a===f||(a.l==f.l&&a.m.every((x,i)=>x==f.m[i])))return;const st=()=>{const k=ms&&!still?min(1,(performance.now()-t1)/ms):1,e=k*k*(3-2*k);form={l:a.l+(f.l-a.l)*e,m:a.m.map((x,i)=>x+(f.m[i]-x)*e)};shape(form.l,form.m);if(k<1)fa=requestAnimationFrame(st)};st()},light(a,b=[]){goal.fill(0);b.forEach(i=>goal[i]=.34);a.forEach(i=>goal[i]=1);go()},heat(a){for(let i=0;i<17;i++)goal[i]=a[i]||0;go()},face(a){to=a+Math.round((ry-a)/(2*PI))*2*PI;api.onturn&&api.onturn();go()},back:()=>cos(to)<0,move:setMove,show,mode:()=>mode,pre(id){clip(id).catch(()=>0)},place(el){el.append(cv);ro.disconnect();ro.observe(el);cv._w=0;view()},play(s){speed=s;go()},playing:()=>!!speed,anchor,hit,
  async snapNow(w,h){mix=1;if(bx)box3=bx,bx=null;ry=to;return api.snap(cur,w,h)},
  async snap(k,w,h,f){await setMove(k);act.set(goal);r.setPixelRatio(1);cv.style.width=w+'px';cv.style.height=h+'px';cv._w=0;if(!clp)throw k;pose(clp,cf=f==null?clp.h.far:f);gesto(esf());view();g.rotation.y=ry;const c=box3.c;g.position.set(-(c.x*cos(ry)+c.z*sin(ry)),0,-(-c.x*sin(ry)+c.z*cos(ry)));r.render(sc,cam);return cv.toDataURL('image/webp',.86)},
  // acercamiento al torso y los brazos, solo para revisar
  async near(k,w,h,f,y){await setMove(k);r.setPixelRatio(1);cv.style.width=w+'px';cv.style.height=h+'px';cv._w=0;pose(clp,cf=f==null?clp.h.far:f);gesto(esf());eq.visible=true;const q=new T.Box3();for(const n of['hand.L','hand.R','uarm.L','uarm.R','farm.L','farm.R','head'])q.expandByPoint(bones[N.indexOf(n)].position);const z=q.getSize(V()),b=box3;box3={c:q.getCenter(V()),w:Math.hypot(z.x,z.z)/2+.12,h:z.y/2+.16,y:.1};view();g.rotation.y=ry=y;const c=box3.c;g.position.set(-(c.x*cos(y)+c.z*sin(y)),0,-(-c.x*sin(y)+c.z*cos(y)));r.render(sc,cam);box3=b;return cv.toDataURL('image/webp',.86)},
  shot(t,y,w,h,bg){gesto(0);act.set(goal);r.setPixelRatio(1);cv.style.width=w+'px';cv.style.height=h+'px';cv._w=0;view();ry=to=y;run(t);g.rotation.y=y;const c=box3.c;g.position.set(-(c.x*cos(y)+c.z*sin(y)),0,-(-c.x*sin(y)+c.z*cos(y)));if(bg)r.setClearColor(bg,1);r.render(sc,cam);return cv.toDataURL('image/webp',.86)}};
 setMove(null);return api}
}
