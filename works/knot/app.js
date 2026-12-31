import{hana}from'./hana.js?v=dc5274ef';import{himo}from'./himo.js?v=dc5274ef';import{taba,chiru,mau}from'./taba.js?v=dc5274ef';import{NS,L0,SORA,GL,setup,prog,kage}from'./hikari.js?v=dc5274ef';
// 2本の絹のひもが名前を書き、真ん中で花束を結ぶ。ひもは「中心線＋太さ」を毎コマ計算し、よりの陰影と重なりの影は GPU で付ける（WebGL2、外部の部品なし）
const cv=document.getElementById('c'),R=document.documentElement,gl=cv.getContext('webgl2',{antialias:true,alpha:false});
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mx=(a,b,t)=>a+(b-a)*t;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// 1画書きの字（基線0・小文字の高さ1）。x, y, z（あとの線が上に重なる）
const JI={
 e:{w:.98,p:[[.02,.03,-.6],[.40,.24,-.6],[.76,.66,-.2],[.66,1.0,0],[.40,1.0,.2],[.22,.60,.5],[.32,.14,.8],[.66,.0,.5]]},
 l:{w:.92,p:[[.02,.03,-.6],[.36,.36,-.7],[.72,1.30,-.3],[.72,2.18,0],[.46,2.40,.1],[.27,1.86,.3],[.21,.90,.7],[.30,.16,.8],[.60,.0,.4]]},
 a:{w:1.36,p:[[.04,.05,-.6],[.40,.50,-.8],[.80,.93,-.6],[.52,1.05,-.2],[.19,.74,.1],[.16,.26,.3],[.44,.0,.4],[.80,.26,.5],[1.0,.82,.6],[.98,1.16,.8],[.80,1.10,1.],[.78,.56,1.1],[.93,.10,.9],[1.22,.0,.3]]},
 o:{w:1.16,p:[[.02,.05,-.6],[.36,.60,-.8],[.72,1.0,-.4],[.38,.98,0],[.13,.56,.2],[.30,.05,.4],[.70,.06,.4],[.92,.52,.5],[.74,.95,.8],[.62,.74,1.],[.92,.62,.6]]}};
function tane(w,x,y,s){const o=[];for(const c of w){for(const[a,b,z]of JI[c].p)o.push([x+a*s,y-b*s,z]);x+=JI[c].w*s}return[o,x]}
function nami(P,n){ // 通る点をなめらかにつなぎ、等しい間隔で n 点に並べ直す
  const Q=[];const L=P.length;const at=i=>P[cl(i,0,L-1)];
  for(let i=0;i<L-1;i++){const[a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)];
    const t1=Math.pow(Math.hypot(b[0]-a[0],b[1]-a[1])||1,.5),t2=Math.pow(Math.hypot(c[0]-b[0],c[1]-b[1])||1,.5),t3=Math.pow(Math.hypot(d[0]-c[0],d[1]-c[1])||1,.5);
    for(let k=0;k<22;k++){const u=k/22,o=[0,0,0];for(let j=0;j<3;j++){
      const m1=i?((b[j]-a[j])/t1-(c[j]-a[j])/(t1+t2)+(c[j]-b[j])/t2)*t2:(c[j]-b[j]),m2=i<L-2?((c[j]-b[j])/t2-(d[j]-b[j])/(t2+t3)+(d[j]-c[j])/t3)*t2:(c[j]-b[j]);
      o[j]=(2*b[j]-2*c[j]+m1+m2)*u*u*u+(-3*b[j]+3*c[j]-2*m1-m2)*u*u+m1*u+b[j]}Q.push(o)}}
  Q.push(P[L-1]);const D=[0];for(let i=1;i<Q.length;i++)D.push(D[i-1]+Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]));
  const T=D[D.length-1],o=new Float32Array(n*3);let k=0;for(let i=0;i<n;i++){const s=T*i/(n-1);while(k<D.length-2&&D[k+1]<s)k++;const u=(s-D[k])/(D[k+1]-D[k]||1);for(let j=0;j<3;j++)o[i*3+j]=mx(Q[k][j],Q[k+1][j],u)}
  return{p:o,len:T}}
// 本結び：左のひもの輪と右のひもの輪が、たがいをくぐる。t=0 ゆるい、1 しまった形
function musubi(cx,cy,r,t,side,tail){
  const c=r*mx(6.8,4.0,t),W=r*mx(4.6,3.05,t),s=r*mx(1.6,1.04,t),o=[];
  const f=x=>mx(s,W,sm(-c*.62,c*.62,x)),z=x=>-Math.cos(Math.PI*x/c)*1.25;
  for(const x of[-c*1.5,-c,-c*.62,-c*.3,0,c*.3,c*.58])o.push([x,-f(x)*(x<-c*1.2?.8:1),z(cl(x,-c,c))]);
  o.push([c*.90,-W*.70,.9],[c*1.06,0,1.25],[c*.90,W*.70,.9]);
  for(const x of[c*.58,c*.3,0,-c*.3,-c*.62,-c])o.push([x,f(x),z(x)]);
  const l=tail*mx(.62,1,t);
  o.push([-c*1.22-l*.12,s*1.5+l*.10,.7],[-c*1.22-l*.30,s*1.5+l*.42,.4],[-c*1.22-l*.26,s*1.5+l*.80,.2],[-c*1.22-l*.10,s*1.5+l*1.12,.1]);
  return o.map(([x,y,k])=>side<0?[cx+x,cy+y,k]:[cx-x,cy+y,-k])}
let W=1,H=1,q=1,r=16,mob=false,N=1100,mu=[0,0,100],F,maku=[]; // mu=結び目の x, y と花束の大きさ
function katachi(t){ // 画面の形ごとの、2本のひもの通り道
  let A,B;const tr=Math.sin(now*.7)*(calm?0:1);
  if(!mob){
    const s=Math.min(W*.092,H*.205,(H*.60-58)/2.42),y0=H*.60,wA=4.03*s,cx=W*.5+s*.44,k=r*mx(6.8,4.0,t)*1.45+s*.22,g=Math.max(r*2,(W-2*k-wA-(.92+.98+1.16)*s)/2),cy=y0+r*1.0;mu=[cx,cy,Math.min(s*1.04,cy/4.2)];
    const xa=cx-k-wA-r*.6;const[a]=tane('ella',xa,y0,s);
    A=[[-60,y0-s*.4,0],[xa-g*.5,y0+s*.10,0],...a,...musubi(cx,cy,r,t,-1,s*.98)];
    const xb=cx+k+r*.4;const[b,xe]=tane('leo',xb,y0,s);
    B=[...musubi(cx,cy,r,t,1,s*.98).reverse(),...b,[xe+g*.5,y0-s*.72,0],[W+60,y0-s*.30,0]];
  }else{
    // 縦の画面：ひもは右へ出て、左から戻ってくる（つながりは画面の外を回る）
    const s=Math.min(W*.196,(H-306)/7.5),top=100+s*2.42,cx=W*.5,yb=H-(W>760?172:190),cy=yb-2.80*s,wa=4.03*s,xa=(W-wa)/2-s*.02,o=90;mu=[cx,cy,Math.min(W*.168,(cy-top+s*.7)/3.0)];
    const[a]=tane('ella',xa,top,s);
    A=[[-50,top-s*.4,0],...a,[W+o,top-s*.3,0],[W+o,-o*2,0],[-o,-o*2,0],[-o,cy-r*1.6,0],[W*.12,cy-r*2.2,0],...musubi(cx,cy,r,t,-1,s*.36)];
    const wb=3.06*s,xb=(W-wb)/2-s*.70,[b,xe]=tane('leo',xb,yb,s);
    B=[...musubi(cx,cy,r,t,1,s*.36).reverse(),[W*.88,cy-r*2.2,0],[W+o,cy-r*1.6,0],[W+o,H+o*2,0],[-o,H+o*2,0],[-o,yb-s*.2,0],...b,[W+50,yb-s*.9,0]];
  }
  return[nami(A,N),nami(B,N)]}
const KABE_V=`#version 300 es
in vec2 aP;out vec2 vP;uniform vec2 uRes;uniform float uZ;void main(){vP=(aP*.5+.5)*uRes;vP.y=uRes.y-vP.y;gl_Position=vec4(aP,.9999,1.);}`;
// 壁：手でぬった、つやのない漆喰
const KABE_F=`#version 300 es
precision highp float;in vec2 vP;uniform vec2 uRes;uniform float uZ;uniform vec3 uKa;out vec4 o;
${GL}
float f3(vec2 p){return n1(p)*.5+n1(p*2.1+7.)*.27+n1(p*4.3+3.)*.15+n1(p*9.1)*.08;}
void main(){vec3 p=vec3(vP,uZ);vec2 q=vP/uS;mat2 R=mat2(.86,.5,-.5,.86);
 float a=f3(R*q*vec2(1.1,2.3)),e=.02,ax=f3(R*(q+vec2(e,0))*vec2(1.1,2.3))-a,ay=f3(R*(q+vec2(0,e))*vec2(1.1,2.3))-a;
 float b=n1(vP*.55),bx=n1(vP*.55+vec2(.5,0))-b,by=n1(vP*.55+vec2(0,.5))-b;
 vec3 N=normalize(vec3(-ax*1.6-bx*.055,-ay*1.6-by*.055,1.));
 vec3 E,B;float op=sora(p,N,1.5,uS*.36,E,B);float s=kagi(p,uS*.15,2.,9);
 float hi=smoothstep(1.35,.1,length((vP/uRes-vec2(.22,.10))*vec2(1.,.85)));
 vec3 al=uKa*(.955+.09*a);
 vec3 c=al*(E*mix(.80,1.12,hi)+vec3(1.10,1.02,.93)*max(dot(N,uL),0.)*s*mix(.62,1.08,hi)*.98+vec3(.80,.50,.46)*.05*(1.-op));
 o=vec4(gen(c),1.);}`;
let pk,quad,Hm,KG,E;
const kami=new Promise((o,x)=>{const i=new Image();i.onload=()=>o(i);i.onerror=x;i.src='img/kami.webp?v=dc5274ef'});
function gpu(img){
  pk=prog(gl,KABE_V,KABE_F,['aP']);quad=gl.createVertexArray();gl.bindVertexArray(quad);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null);
  F=hana(gl,img);Hm=himo(gl,N);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL)}
let now=0,last=0,t0=calm?9:0,mxx=-999,myy=-999,px=-999,py=-999,push=0,kiss=0,kissT=0,pv=0;
const L=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2)),COL=[[L('#22348f'),L('#8c9fe6')],[L('#efe4cf'),L('#fff6e4')]],KABE=L('#e09a9a'),ZS=3.1; // ZS=重なりの高さ（ひもの太さ×）
function hakaru(){W=innerWidth;H=innerHeight;mob=W<=760&&H>W||W/H<.86;q=Math.max(Math.min(Math.max(devicePixelRatio||1,1.8),2,Math.sqrt(4.2e6/(W*H)))*ga,.75);cv.width=W*q;cv.height=H*q;r=mob?Math.min(W*.0262,H*.0142):Math.min(W*.0118,H*.0215)}
function yure(c,k){ // 風のゆれと、指で押された所
  const p=c.p,R2=(mob?90:150);for(let i=0;i<N;i++){const x=p[i*3],y=p[i*3+1];
    if(!calm){p[i*3]+=Math.sin(now*.8+y*.009+k)*1.6;p[i*3+1]+=Math.sin(now*1.05+x*.006+k*2.)*2.6}
    const dx=x-px,dy=y-py,d=Math.hypot(dx,dy);if(d<R2){const f=Math.pow(1-d/R2,2)*push*(mob?22:34);p[i*3]+=dx/(d+8)*f;p[i*3+1]+=dy/(d+8)*f}}}
function egaku(){
  const w1=cl(t0/1.75),ease=w1<.5?2*w1*w1:1-Math.pow(-2*w1+2,2)/2;                          // 0〜1.75秒：両はしから名前を書いて、輪でからむ
  const g=t0<1.55?0:1-Math.exp(-(t0-1.55)*5.2)*Math.cos((t0-1.55)*9.5);                    // そのあと、きゅっとしまる
  const T=cl(g*.86+kiss*.16-.05*push*0,0,1.06),[A,B]=katachi(T);yure(A,0);yure(B,2);
  const[mxs,mys,S]=mu,oku=mob?-.62:0,Fl=taba(mxs,mys,S,t0-.75,now,[px,py,push],calm,H,oku).concat(maku),zb=(oku-1.30)*S;
  Hm.okuru([A,B],ease,r,r*ZS);
  // 影の地図：画面より一回り広く。空の16枚は、動きが落ち着いたら1コマに1枚ずつ描きかえる
  const mg=1.5*S,z0=zb*.5,zr=Math.max(-zb*.5+S*1.6,S*2.4);
  E={W,H,S,box:[-mg,-mg,W+mg*2,H+mg*2],z0,zr,pass:0,t:[0,0],D:DD,C:CC,ma:[mxs+S*(mob?1.2:.2),mys-S*(mob?1.2:.6),MADO]};
  if(!KG||KG.a!==(W>H)){KG&&KG.del();gl.activeTexture(gl.TEXTURE0);const g=Math.max(E.box[2],E.box[3]),f=gl.getParameter(gl.MAX_TEXTURE_SIZE)>=4096?2560:2048,n=mob?896:1152,x=E.box[2]/g,y=E.box[3]/g;KG=kage(gl,Math.round(f*x),Math.round(f*y),Math.round(n*x),Math.round(n*y));KG.a=W>H;sn=0;zen=true}
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D_ARRAY,null);gl.disable(gl.BLEND);gl.depthMask(true);gl.clearDepth(1);
  const chizu=(i,d,w,h)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,KG.F[i]);gl.viewport(0,0,w,h);gl.clear(gl.DEPTH_BUFFER_BIT);const e={...E,pass:1,t:[d[0]/d[2],d[1]/d[2]]};F.egaku(Fl,e,true,i?1:0);Hm.egaku(e,true,r,COL,q)};
  chizu(0,L0,KG.w,KG.h);const nn=zen||calm?NS:t0<3.6||maku.length?4:1;for(let i=0;i<nn;i++){sn=(sn+5)%NS;chizu(sn+1,SORA[sn].d,KG.sw,KG.sh)}zen=false;
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,KG.key);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D_ARRAY,KG.sky);
  gl.colorMask(false,false,false,false);F.egaku(Fl,E,true);Hm.egaku(E,true,r,COL,q);gl.colorMask(true,true,true,true);     // 先に奥行きだけ描き、見える所だけに色をぬる
  Hm.egaku(E,false,r,COL,q);F.egaku(Fl,E,false);
  gl.useProgram(pk.p);setup(gl,pk.u,E);gl.uniform1f(pk.u.uZ,zb);gl.uniform3fv(pk.u.uKa,KABE);gl.bindVertexArray(quad);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null);
  Hm.kewa(E,r,COL)}
const DD=new Float32Array(SORA.flatMap(o=>o.d)),CC=new Float32Array(SORA.flatMap(o=>o.c.map(v=>v*1.0)));let sn=0,zen=true;const MADO=/[?&]mado=0/.test(location.search)?0:1;
function loop(ts){requestAnimationFrame(loop);if(document.hidden){last=0;return}const dt=last?Math.min((ts-last)/1000,.05):.016;last=ts;now+=dt;if(!calm){t0+=dt;mau(maku,dt,H);hakari(dt)}
  const e=Math.min(1,dt*9);px+=(mxx-px)*e;py+=(myy-py)*e;const sp=Math.hypot(mxx-px,myy-py);push+=((mxx>-900?1:0)-push)*Math.min(1,dt*5);
  pv+=((kissT-kiss)*150-pv*13)*dt;kiss+=pv*dt;R.style.setProperty('--k',t0>1.5?1:0);if(calm&&!dirty)return;egaku();dirty=false}
// 重い機械では、画質を少しずつ下げる。下げても速くならなければ元に戻して止める
let ga=1,kn=0,km=0,mae=0,tome=false;
function hakari(dt){if(tome||t0<3.4)return;kn++;km+=dt;if(kn<45)return;const m=km/kn;kn=km=0;
  if(mae){if(m>mae*.88){ga=Math.min(1,ga/.75);tome=true;hakaru()}mae=0;if(tome)return}
  if(m>.021&&ga>.45){mae=m;ga*=.75;hakaru()}}
let dirty=true;
let yes=false;document.getElementById('f').addEventListener('submit',e=>{e.preventDefault();yes=!yes;kissT=yes?1:0;dirty=true;if(yes&&!calm&&R.classList.contains('gl'))maku=chiru(64,...mu);e.target.querySelector('button').textContent=yes?'Actually, we can’t':'We’ll be there';document.getElementById('a').textContent=yes?'See you on the 12th':'Tell us by 1 May'});
if(gl)try{gpu(await Promise.race([kami,new Promise((o,x)=>setTimeout(()=>x(new Error('kami')),9000))]));R.classList.add('gl');R.style.setProperty('--k',calm?1:0);hakaru();addEventListener('resize',()=>{hakaru();dirty=true});
  addEventListener('pointermove',e=>{if(mxx<-900){px=e.clientX;py=e.clientY}mxx=e.clientX;myy=e.clientY;dirty=true},{passive:true});
  document.addEventListener('pointerleave',()=>{mxx=myy=-999});addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')mxx=myy=-999});
  for(const n of['pointerdown','keydown'])addEventListener(n,()=>{if(!calm&&t0<3.4)t0=3.4});
  if(/[?&]k\b/.test(location.search))window.K={get t(){return t0},set t(v){t0=v;dirty=true},egaku,get mu(){return mu},set shi(v){tome=true;ga=v;hakaru();dirty=true}};requestAnimationFrame(loop)}catch(e){console.warn('knot',e.message);R.classList.remove('gl');R.classList.add('nogl')}
else R.classList.add('nogl');
