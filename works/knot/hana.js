import{VSU,GL,prog,setup}from'./hikari.js?v=dc5274ef';import{NU,NV,MAI,TW,TH,HABA,KATACHI}from'./kami.js?v=dc5274ef';
// 花束：花びら・葉・茎を1枚ずつ面で描く（WebGL2、外部の部品なし）。座標は画面のピクセル（右が x、下が y、手前が z）
// 花びらの形と表面、葉の形と色は、本物の写真から起こした型紙（kami.js・img/kami.webp）を使う
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mx=(a,b,t)=>a+(b-a)*t;
const GA=2.399963;
function ran(s){let a=s*7919+13;return()=>{a=(a*1664525+1013904223)>>>0;return a/4294967296}}
const c3=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2));

/* ---- 1枚＝[向き,起き上がり,長さ,幅 | 丸み,反り,乱数,層 | 位置xyz,形 | 順,型紙の番号,かたむきx,かたむきy]
   形 0花びら（計算） 1葉（型紙） 2茎 3しべ 4細い花びら 5巻く花びら 6花びら（型紙）。層>1 は、まん中の色 */
const HB=i=>i%5; // 花びらの型紙は 0〜4
// 枝の通り道：上（-y）へのびて、mag だけ曲がる
function michi(n,mag,oku){const P=[[0,0,0]];for(let i=1;i<=n;i++){const a=mag*Math.pow((i-.5)/n,1.25),p=P[i-1];P.push([p[0]+Math.sin(a)/n,p[1]-Math.cos(a)/n,oku*Math.sin(i/n*2.6)])}return P}
function kuki(o,P,w0,w1,R){for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],t=i/(P.length-1),dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz);o.push([Math.atan2(dy,dx),Math.asin(dz/l),l*1.05,mx(w0,w1,t),0,0,R,1.5,...a,2,t,-1,0,0])}}
export const KATA={
 // 幾重にも重なる花（ラナンキュラス・しゃくやく）。1列ずつ軸のまわりに巻く。幅は角度（ラジアン）
 kasane(){const R=ran(3),o=[],G=[3,4,5,5,6,6,7,7,8];G.forEach((n,j)=>{const t=j/(G.length-1),q=j*.9+R();for(let i=0;i<n;i++)
   o.push([q+i*6.2832/n+R()*.16,mx(1.02,.05,Math.pow(t,.85)),mx(.40,1.02,Math.pow(t,.9))*(1-R()*.05),5.2/n+R()*.10,mx(.02,.075,t),mx(1.55,.42,Math.pow(t,.8))-(t>.8?.35:0)*R(),R(),t,0,0,0,5,0,HB(i*2+j),0,0])});return o},
 // 白い花に、紺のまん中（アネモネ）
 anemone(){const R=ran(8),o=[];for(let k=0;k<2;k++)for(let i=0;i<6;i++)o.push([i*Math.PI/3+k*.52+R()*.16,k?.16:.36,(k?1.02:.88)*(1-R()*.07),k?.52:.44,.62,(k?.20:.42)+R()*.16,R(),k?.95:.55,0,0,k?-.03:0,6,0,HB(i+k*2),0,0]);
   for(let i=0;i<46;i++){const a=i*GA;o.push([a,mx(.95,.35,(i%5)/4)+R()*.2,.30+R()*.08,.026,.2,.35,R(),1.3,0,0,.03,3,0,-1,0,0])}
   for(let i=0;i<26;i++){const t=i/26;o.push([i*GA,mx(1.5,.7,t),.17,.06,1.2,.5,R(),1.6,0,0,.05,0,0,-1,0,0])}
   return o},
 // 大きくうすい花びら（アイスランドポピー）
 poppy(){const R=ran(21),o=[];for(let k=0;k<2;k++)for(let i=0;i<3;i++)o.push([i*2.094+k*1.047+R()*.2,k?.24:.56,k?1.02:.94,k?.80:.74,.50,k?.42:.55,R(),k?.95:.5,0,0,k?-.02:.02,6,0,HB(i*2+k),0,0]);
   for(let i=0;i<64;i++)o.push([i*GA,mx(1.2,.50,(i%6)/5)+R()*.15,.24+R()*.10,.020,.2,.2,R(),1.3,0,0,.03,3,0,-1,0,0]);
   for(let i=0;i<14;i++)o.push([i*GA,mx(1.5,.9,i/14),.15,.07,1.2,.4,R(),1.7,0,0,.04,0,0,-1,0,0]);
   return o},
 // 細い花びらの花（ガーベラ・マーガレット）
 kiku(){const R=ran(5),o=[],n=15;for(let k=0;k<2;k++)for(let i=0;i<n;i++)o.push([(i+k*.5)*6.2832/n+R()*.09,k?.10:.26,(k?1:.92)-R()*.07,.155,.55,mx(-.25,.2,R()),R(),k?.95:.7,0,0,k?-.02:0,4,0,HB(i),0,0]);
   for(let i=0;i<70;i++){const t=Math.sqrt((i+.5)/70);o.push([i*GA,1.35-t*.3,.10,.035,1.,.3,R(),1.3+t*.3,Math.cos(i*GA)*t*.20,Math.sin(i*GA)*t*.20,.05*(1-t*t),0,0,-1,0,0])}
   return o},
 // デルフィニウムの穂：下から順に咲き、先はつぼみ。花は軸のまわりに向きを変えてつく
 ho(sd=1,n=17,mag=.35){return()=>{const R=ran(sd*17+3),o=[],P=michi(10,mag,.10);kuki(o,P,.013,.005,.4);
   const at=t=>{const x=cl(t,0,.999)*10,i=x|0,f=x-i;return[0,1,2].map(k=>mx(P[i][k],P[i+1][k],f))};
   for(let j=0;j<n;j++){const t=.36+.64*Math.pow(j/(n-1),.86),c=at(t),saki=t<.78,s=saki?mx(.150,.104,(t-.36)/.42)*(.92+R()*.16):mx(.085,.034,(t-.78)/.22),a=1.571+((j*.618+sd*.37)%1-.5)*4.5,ex=Math.cos(a),ez=Math.sin(a),r=saki?.085+R()*.035:s*.95,
     p=[c[0]+ex*r,c[1]-r*(saki?.35:.8),c[2]+(ez*.9+.25)*r],d=p.map((v,k)=>v-c[k]),l=Math.hypot(...d);
     o.push([Math.atan2(d[1],d[0]),Math.asin(d[2]/l),l,mx(.0075,.004,t),0,0,R(),1.5,...c,2,t,-1,0,0]);
     const lean=Math.acos(cl(ez*.85+.12,-.2,1)),u=[ex*lean*.86,saki?-.12+R()*.3:-.55-R()*.3],q=R()*6.28;
     if(saki){for(let i=0;i<5;i++){const h=HB(i+j);o.push([q+i*1.2566+R()*.10,.10+R()*.22,s*(1-R()*.08),s*HABA[h]*1.16,.55,.16-R()*.45,R(),.35,...p,6,t,h,...u])}
       for(let i=0;i<5;i++)o.push([q+.6+i*1.2566,.95+R()*.3,s*.30,s*.105,1.1,.5,R(),1.75,...p,0,t,-1,...u]);
       for(let i=0;i<6;i++)o.push([i*GA,1.25,s*.20,s*.030,0,0,R(),1.3,...p,3,t,-1,...u])}
     else for(let i=0;i<4;i++)o.push([q+i*1.571,.62,s,s*.58,1.5,1.75,R(),.95-t*.6,...p,6,t,HB(i+j),...u])}
   return o}},
 // 茎の束。1本ずつ少しずつ角度をずらして組むので、互いに突き抜けない（花屋のらせん組み）
 taba(n=23){const R=ran(44),o=[];for(let i=0;i<n;i++){const f=i/n*6.2832,g=f+1.15,l=1.42+R()*.30,k=.62+R()*.34,w=.026+R()*.017,P=[];
   for(let j=0;j<=9;j++){const y=j/9*2.5-1.05,t=y/l,b=Math.max(t,0),m=y<0?-y*.55:0;P.push([Math.cos(f)*(.17+m*.5)*(1-b)+Math.cos(g)*k*b*(1+.12*b)+Math.sin(i*7.)*.02*Math.sin(y*3.),y,Math.sin(f)*(.17+m*.35)*(1-b)+Math.sin(g)*.30*b]);if(t>=1)break}
   const c=R();for(let j=0;j<P.length-1;j++){const a=P[j],b=P[j+1],d=b.map((v,q)=>v-a[q]),L=Math.hypot(...d),th=Math.atan2(d[1],d[0]),el=Math.asin(d[2]/L);o.push([th,el,L*1.015,w,R()<.24?.32:0,0,c,1.9,...a,2,0,-1,j/9,0]);
     if(j===P.length-2)o.push([th,el,L,w*1.02,0,0,c,1.95,...b,7,0,-1,0,0])}}return o},
 // 葉の枝。lay=型紙の番号、len・haba=葉の長さと幅の倍率、kaku=枝との角度、tsui=2枚ずつ向かい合う
 eda({n=9,mag=.3,len=.24,haba=1,kaku=.8,lay=[9],tsui=true,sd=1,futo=.012,tare=0,hajime=1}){return()=>{const R=ran(sd*31+5),o=[],P=michi(n,mag,.07);kuki(o,P,futo,futo*.42,.5);
   const ha=(p,th,el,l,t,ro)=>{const h=lay[(R()*lay.length)|0];o.push([th,el,l,l*HABA[h]*haba,.16+R()*.30,-.12-tare-R()*.42+.30*R(),R(),.5+R()*.4,...p,1,t,h,ro,0])};
   for(let i=hajime;i<n;i++){const a=P[i],b=P[i+1],t=i/n,k=Math.atan2(b[1]-a[1],b[0]-a[0]),l=len*(.80+.34*Math.sin(Math.min(1,t*1.25)*2.6))*mx(1,.52,t*t*t);
     for(const s of tsui?[-1,1]:[i%2?1:-1]){const mae=tsui&&(i%2)?s*.42:0; // 1段おきに、手前と奥へ
       ha(a,k+s*(kaku*mx(1.08,.66,t)+(R()-.5)*.26),(.10+mae+(R()-.5)*.30)*cl(t*3-1),l*(.88+R()*.24),t,(R()-.5)*.9-s*.12)}}
   const a=P[n-1],b=P[n],k=Math.atan2(b[1]-a[1],b[0]-a[0]);for(const s of[0,-.42,.38])ha(b,k+s,.1+R()*.2,len*(s?.40:.56),1,(R()-.5)*.6);
   return o}}
};
// 花屋の花束の色。原色をさけ、えんじ・珊瑚・うす桃・生成り・バターに、ひもと同じ藍を少し。[もと, なか, さき, しべ1, しべ2]
export const IRO={
 enji:['#4e0614','#a0142c','#d2445a','#2a0610','#e0a860'],
 sango:['#b8321f','#e06a4c','#f5b396','#7a2212','#f0bd6a'],
 usu:['#d1607a','#f29fae','#fdd6d3','#8a3a3a','#e9b566'],
 kinari:['#cdb98c','#f3e7cf','#fffaf0','#12143c','#0a0b26'],
 bata:['#d68a1e','#f2c55c','#fcebb4','#b0641c','#8a8a3a'],
 ai:['#2b3aa6','#4259cc','#7f97ec','#56713a','#f6efd8'],
 budo:['#43103a','#8c2f6c','#cb7cab','#2a0a22','#d9a860'],
};
for(const k in IRO)IRO[k]=IRO[k].map(c3).flat();
// 葉の色：[写真の色にかける値, 寄せる色, （寄せる強さ, つや, 粉をふいた白さ）, 茎の暗い色, 茎の明るい色]
const HA=(a,b,c,d,e)=>[...a,...c3(b),...c,...c3(d),...c3(e)];
Object.assign(IRO,{
 ha:HA([.86,.92,.95],'#4a6a3c',[.35,.16,.0],'#2c3f1e','#6f8a48'),
 oribu:HA([.95,.95,1.1],'#74865f',[.72,.07,.10],'#4a4a35','#8b8f6c'),
 yuki:HA([1,1,1],'#7d9a8c',[.86,.045,.20],'#6d4a3e','#a98a76'),
 haba:HA([.80,.90,.90],'#3f6238',[.30,.10,.0],'#2c3f1e','#6f8a48')});

const VS=`#version 300 es
precision highp float;precision highp int;
in vec2 aG;in vec4 iA,iB,iC,iE;
uniform vec3 uCen;uniform mat3 uRot;uniform float uSc,uOpen,uRuf,uKind;uniform highp sampler2DArray uKat;
out vec3 vN,vP,vT,vK;out vec2 vG;out vec4 vI;out float vO;
${VSU}
vec2 kt(ivec2 g){return texelFetch(uKat,ivec3(clamp(g,ivec2(0),ivec2(${NU},${NV})),int(iE.y)),0).xy;}
mat3 katamuki(vec2 a){float l=length(a);if(l<1e-4)return mat3(1.);vec2 x=a/l;l=min(l,1.5);float c=cos(l),s=sin(l),C=1.-c,m=-x.y,n=x.x;
 return mat3(c+m*m*C,m*n*C,-n*s,m*n*C,c+n*n*C,m*s,n*s,-m*s,c);}
// 型紙の面：点の位置を、反りと丸みのある面にはる
vec3 yak(ivec2 gi,float op,float el,float L,float W){
 vec2 g=kt(gi);float u=g.x,v=g.y,c=iB.y*op;if(abs(c)<.02)c=.02;float e=el+c*v,r=L*(sin(e)-sin(el))/c,z=L*(cos(el)-cos(e))/c;
 vec2 d=vec2(cos(iA.x),sin(iA.x));vec3 D=vec3(d,0.),T=vec3(-d.y,d.x,0.),Z=vec3(0,0,1),Nn=-sin(e)*D+cos(e)*Z,p=D*r+Z*z;
 if(iC.w<1.5){float ro=iE.z+(iB.z-.5)*1.3*v,f=iB.x*(1.-.35*v),a=abs(u);vec3 T2=T*cos(ro)+Nn*sin(ro),N2=Nn*cos(ro)-T*sin(ro); // 葉：主脈で折れ、先へ少しねじれる
  return p+(T2*u*cos(f)+N2*(a*sin(f)*(1.-.4*a)+sin(v*7.+iB.z*40.+sign(u)*1.3)*.075*a*a))*W;}
 float cu=max(iB.x*1.5,.02),a=u*cu,nami=uRuf*v*v*(sin(u*3.4+iB.z*31.)*.10+sin(u*7.3+v*4.+iB.z*57.)*.055*abs(u));
 return p+T*(sin(a)/cu)*W+Nn*((1.-cos(a))/cu+nami)*W;}
vec3 men(float u,float v,float op,float el,float L,float W){
 if(iC.w>6.5){vec3 d=vec3(cos(iA.x)*cos(iA.y),sin(iA.x)*cos(iA.y),sin(iA.y)),t=normalize(vec3(-d.y,d.x,0.));float a=u*3.14159;return(t*cos(a)+normalize(d*.95-vec3(0,0,.55))*1.75*sin(a))*v*W+vec3(0,0,W*.9);}
 float c=iB.y*op;if(abs(c)<.02)c=.02;float k=iC.w;v*=k>4.5?1.-.60*pow(abs(u),2.5):k<.5?1.-.50*pow(abs(u),2.8):1.;float e=el+c*v;
 // ふちへ行くほど短くする。先の折り返しが、角にならずにふちへ消える
 float r=L*(sin(e)-sin(el))/c,z=L*(cos(el)-cos(e))/c;
 float w=k<.5?pow(max(v,0.),.58)*1.36+.16*(1.-v):k<2.5?1.:k<3.5?mix(.28,1.25,smoothstep(.74,.84,v))*sqrt(max(0.,1.-pow(v,14.))):pow(max(v,0.),.36)*sqrt(max(0.,1.-pow(v,9.)))*.98+.14*(1.-v);
 r*=k<.5?1.-.035*sin(u*7.+iB.z*40.)*smoothstep(.75,1.,v):1.;
 vec2 d=vec2(cos(iA.x),sin(iA.x));vec3 D=vec3(d,0.),T=vec3(-d.y,d.x,0.),Z=vec3(0,0,1),Nn=-sin(e)*D+cos(e)*Z;
 if(k>4.5){ // 巻く花びら：片方のふちが上、もう片方が下に入る
  float hw=pow(max(v,0.),.30)*1.12;float ph=iA.x+u*W*hw;vec3 Q=vec3(cos(ph),sin(ph),0.);
  float rr=.03+r,nm=u*iB.x*L+uRuf*v*v*v*(sin(u*5.+iB.z*31.)*.030+sin(u*11.+iB.z*57.)*.012)*L;
  return Q*(rr-sin(e)*nm)+vec3(0,0,1)*(z+cos(e)*nm);}
 float cu=max(iB.x*1.5,.02),a=u*cu,la=sin(a)/cu,li=(1.-cos(a))/cu;
 float nami=uRuf*v*v*(sin(u*4.6+iB.z*31.)*.12+sin(u*8.7+v*4.+iB.z*57.)*.05+(k<.5?sin(u*15.+v*9.+iB.z*83.)*.028*v:0.));
 if(k>1.5&&k<2.5)return D*cos(el)*L*v+Z*sin(el)*L*v+T*u*W*(1.+iB.x*exp(-pow((v-.5)*9.,2.)));
 return D*r+Z*z+T*la*W*w+Nn*(li*W*w+nami*W);}
void main(){
 float k=iC.w;bool eda=uKind>.5,ki=k>.5&&k<2.5,kiri=k>6.5,yk=(k>5.5&&!kiri)||(k>.5&&k<1.5);
 float op=eda?clamp(uOpen*1.7-iE.x*.7,0.,1.):smoothstep(0.,1.,clamp(uOpen*1.7-(1.-min(iB.w,1.))*.7,0.,1.));
 float el=ki||kiri?iA.y:mix(1.46,iA.y,op),L=iA.z*(eda?op:mix(.45,1.,op)),W=iA.w*(eda?sqrt(op):mix(.5,1.,op));
 vec3 O=iC.xyz*(uKind>1.5?1.:eda?mix(.10,1.,smoothstep(.18,.80,uOpen)):mix(.5,1.,op)),p,N,T;float v;
 if(yk){ivec2 g=ivec2(int(round((aG.x+1.)*${NU/2}.)),int(round(aG.y*${NV}.))),m=ivec2(g.x,clamp(g.y,1,${NV-1}));
  p=yak(g,op,el,L,W);v=kt(g).y;T=yak(m+ivec2(1,0),op,el,L,W)-yak(m-ivec2(1,0),op,el,L,W);N=cross(yak(m+ivec2(0,1),op,el,L,W)-yak(m-ivec2(0,1),op,el,L,W),T);vK=vec3(aG.x*.5+.5,aG.y,iE.y);}
 else{v=mix(aG.y,1.-(1.-aG.y)*(1.-aG.y),.8);float vm=clamp(v,.03,.965);p=men(aG.x,v,op,el,L,W);T=men(aG.x+.03,vm,op,el,L,W)-men(aG.x-.03,vm,op,el,L,W);
  N=cross(men(aG.x,vm+.03,op,el,L,W)-men(aG.x,vm-.03,op,el,L,W),T);if(ki){vec2 d=vec2(cos(iA.x),sin(iA.x));N=vec3(-d.y*aG.x,d.x*aG.x,sqrt(max(0.,1.-aG.x*aG.x)));}if(kiri){v=aG.y;N=vec3(cos(iA.x)*.5,sin(iA.x)*.5,.86);T=vec3(1,0,0);}vK=vec3(aG.x*.5+.5,v,iE.y);}
 mat3 Q=ki?uRot:uRot*katamuki(iE.zw);
 vN=Q*normalize(N+vec3(0,0,1e-6));vT=Q*(T+vec3(1e-6));
 vec3 q=(Q*p+uRot*O)*uSc,w=uCen+q;w.xy=uCen.xy+q.xy*(1.+q.z/(uSc*9.));
 vP=w;vG=vec2(aG.x,v);vI=vec4(iB.z,iB.w,k,iA.z);vO=op;
 // 見える順番だけは1輪ずつ薄く重ねる。となりの花が食い込んでも、切れはしが出ない（影は本当の奥行きのまま）
 gl_Position=utsu(uPass>.5||uKind>1.5?w:vec3(w.xy,uCen.z+(w.z-uCen.z)*.20));}`;
const ZS=`#version 300 es
precision highp float;in float vO;void main(){if(vO<.004)discard;}`;
const FS=`#version 300 es
precision highp float;
in vec3 vN,vP,vT,vK;in vec2 vG;in vec4 vI;in float vO;out vec4 o;uniform vec3 uCo[5];uniform float uKind,uTone,uSeed;uniform mediump sampler2DArray uKam;
${GL}
float su(vec2 q){return texture(uKam,vec3(q,vK.z)).g;}
void main(){
 if(vO<.004)discard;
 vec3 N=normalize(vN);float ura=0.;if(N.z<0.){N=-N;ura=1.;}
 float u=vG.x,v=vG.y,k=vI.z,ha=step(.5,k)*step(k,1.5),kiri=step(6.5,k),kuki=max(step(1.5,k)*step(k,2.5),kiri),shibe=step(1.01,vI.y)*(1.-ha)*(1.-kuki),hana=(1.-ha)*(1.-kuki)*(1.-shibe);
 vec3 T=normalize(vT-N*dot(vT,N)),Y=cross(T,N),c;vec2 uv=vK.xy;float sha=1.,abura=0.,sho=0.;
 if(vK.z>-.5){ // 写真の表面：すじの明暗を、色と、面のこまかい凹凸の両方に使う
  vec3 t=texture(uKam,vec3(uv,vK.z)).rgb;vec2 e=vec2(1.5/${TW}.,1.5/${TH}.);float dx=su(uv+vec2(e.x,0))-su(uv-vec2(e.x,0)),dy=su(uv+vec2(0,e.y))-su(uv-vec2(0,e.y));
  N=normalize(N-(T*dx*mix(2.2,-1.3,ha)+Y*dy*mix(1.1,-.9,ha)));
  if(ha>.5){vec3 f=lin(t);float l=dot(f,vec3(.3,.6,.1));c=mix(f*uCo[0],uCo[1]*(.30+.70*l/.10),uCo[2].x);c*=.74+.52*vI.x;abura=uCo[2].y;sho=uCo[2].z;
   c=mix(c,c*vec3(1.05,1.12,1.10)*1.25+vec3(.012,.016,.012),ura*.8);}
  else{float d=pow(t.g,2.2)*2.;sha=mix(1.,d,.92);}}
 if(hana>.5){float s1=sha-1.;
  float g=k>4.5&&k<5.5?smoothstep(.40,1.02,v*.86+abs(u)*.10+s1*.22+(vI.x-.5)*.16):smoothstep(.02,1.,v+s1*.26+(vI.x-.5)*.30);
  if(k>4.5&&k<5.5){c=mix(uCo[0],uCo[1],smoothstep(0.,.55,g+vI.y*.18));c=mix(c,uCo[2],smoothstep(.48,1.05,g)*(.45+.55*vI.y));}
  else{c=mix(uCo[0],uCo[1],smoothstep(0.,.55,g));c=mix(c,uCo[2],smoothstep(.42,1.05,g)*.85);}
  if(uKind>.5){c=mix(c,c*vec3(1.45,.86,1.02),smoothstep(.35,1.,vI.x)*.75);c=mix(c,uCo[4],smoothstep(.21,.09,v)*.85);} // 穂の花：青からすみれ色へ、まん中は白
  c*=mix(vec3(1.),vec3(1.05,.97,.95),(vI.x-.5)*1.2)*mix(vec3(1.),vec3(sha),vec3(.62,.80,.72));c=mix(c,c*vec3(.90,.93,.88)+vec3(.02,.03,.01),ura*.5);}
 if(kuki>.5){float a=n1(vec2(v*9.+vI.x*40.,u*2.)),b=n1(vec2(u*7.+vI.x*20.,v*1.5));c=uKind>.5?mix(uCo[3],uCo[4],(.25+.45*a+.2*b)*(uCo[4].b>.5?.12:1.)):mix(uCo[0],uCo[1],.35+.5*a);
  if(vI.y>1.85){float r=vI.x,s=n1(vec2(u*5.+r*60.,vP.y/uS*3.+r*9.))-.5,q=n1(vec2(u*11.+r*30.,vP.y/uS*8.))-.5,m=n1(vec2(vP.y/uS*1.7+r*40.,r*9.)); // 茎：1本ずつちがう緑。日の当たる側はうす茶や赤みがさす
   c=mix(vec3(.060,.135,.030),vec3(.200,.290,.085),fract(r*7.3)*.75+.25*m);c=mix(c,vec3(.260,.120,.070),smoothstep(.62,1.,fract(r*3.7+.1))*.65*smoothstep(.2,.8,m+.25));c*=1.+s*.55+q*.45;abura=.10;}
  if(kiri>.5){c=mix(vec3(.62,.66,.36),vec3(.40,.50,.20),smoothstep(.35,.80,v));c=mix(c,vec3(.10,.17,.05),smoothstep(.84,.94,v));abura=.03;}}
 if(shibe>.5){c=vI.y>1.85?mix(uCo[0],uCo[1],.55+.4*v):vI.y>1.55?uCo[4]:uCo[3];c*=.7+.6*smoothstep(.4,1.,v);}
 vec3 E,B;float op=sora(vP+N*1.6,N,1.4,3.,E,B),s=kagi(vP+N*1.6,uS*.035,1.6,5);
 float nl=dot(N,uL);
 vec3 key=vec3(1.10,1.02,.93);
 // うすい花びらを通りぬける光。色が濃くなる
 vec3 su3=pow(max(c,0.),vec3(1.35))*(max(-nl,0.)*.85+.16)*mix(.25,1.,s)*(hana*.75+ha*.45);
 E*=hane(op,c);vec3 mawari=mix(c,vec3(.80,.50,.46),.45)*(1.-op)*.20*c;                                   // となりの花びらの照り返し
 vec3 di=mix(vec3(clamp(nl,0.,1.)),pow(clamp(vec3(nl*.75+.25),0.,1.),vec3(.9,1.25,1.35)),hana*.65);
 vec3 col=c*(E*1.05+B*.35*(hana+ha*.4)+key*di*s*.98)+su3*key*.55+mawari;
 vec3 H=normalize(uL+vec3(0,0,1));float nh=max(dot(N,H),0.);
 col+=key*s*(pow(nh,mix(9.,22.,max(ha,kuki)))*mix(.035,abura,max(ha,kuki))+pow(1.-max(N.z,0.),3.)*.045*hana)*(1.-shibe);
 if(ha>.5){for(int i=0;i<${16};i+=3){vec3 h=normalize(uD[i]+vec3(0,0,1));col+=uC[i]*pow(max(dot(N,h),0.),30.)*abura*.9*op;}col=mix(col,vec3(dot(col,vec3(.3,.6,.1)))*vec3(1.02,1.06,1.10)+.02,sho*(.6+.8*vI.x)*.5);} // 葉のつやと、白い粉
 o=vec4(gen(col*uTone),1.);}`;

export function hana(gl,img){
  const AT=['aG','iA','iB','iC','iE'],A=prog(gl,VS,FS,AT),Z=prog(gl,VS,ZS,AT);
  // 型紙：形（点の位置）と、表面（写真）
  gl.activeTexture(gl.TEXTURE5);const tk=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,tk);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,1,gl.RG32F,NU+1,NV+1,MAI);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,0,NU+1,NV+1,MAI,gl.RG,gl.FLOAT,KATACHI);
  for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D_ARRAY,k,gl.NEAREST);
  gl.activeTexture(gl.TEXTURE4);const tm=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,tm);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,8,gl.RGBA8,TW,TH,MAI);
  {const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0);const n=img.width/TW;for(let i=0;i<MAI;i++)gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,TW,TH,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(x.getImageData(i%n*TW,(i/n|0)*TH,TW,TH).data.buffer))}
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D_ARRAY,k,v);
  {const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D_ARRAY,e.TEXTURE_MAX_ANISOTROPY_EXT,4)}gl.activeTexture(gl.TEXTURE0);
  // 面のもと（横 nu × 縦 nv）。大きい花びら用・小さい花びらと葉用・しべと茎用
  const ami=(nu,nv)=>{const v=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)v.push(i/nu*2-1,j/nv);for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i;ix.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}
    // 空の影（ぼけて見える分）は、同じ点を1つとばしにした粗い網で描く
    const jx=[],R=n=>{const o=[];for(let i=0;i<n;i+=2)o.push(i);o.push(n);return o},X=R(nu),Y=R(nv);for(let j=0;j<Y.length-1;j++)for(let i=0;i<X.length-1;i++){const w=nu+1,a=Y[j]*w+X[i],c=Y[j]*w+X[i+1],d=Y[j+1]*w+X[i],e=Y[j+1]*w+X[i+1];jx.push(a,c,d,c,e,d)}
    const b=gl.createBuffer(),e=gl.createBuffer();gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);return{b,e,ix:new Uint16Array(ix),jx:new Uint16Array(jx)}};
  const AMI=[ami(NU,NV),ami(NU/2,NV/2),ami(4,7)];
  const tab={};
  function kata(name,list,kind=0){const G=[[],[],[]];for(const p of list){const s=p[11],f=s===1||s===6||s===7?(kind?1:0):s===3||s===2||p[2]<.31?2:0;G[f].push(...p)}
    tab[name]={kind,g:G.map((d,k)=>{if(!d.length)return null;const m=AMI[k],b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);
     const tsukuru=ix=>{const va=gl.createVertexArray();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
      gl.bindBuffer(gl.ARRAY_BUFFER,b);
      for(let i=0;i<4;i++){gl.enableVertexAttribArray(1+i);gl.vertexAttribPointer(1+i,4,gl.FLOAT,false,64,i*16);gl.vertexAttribDivisor(1+i,1)}
      const e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);gl.bindVertexArray(null);return{va,n:ix.length}};
      return{c:d.length/16,a:[tsukuru(m.ix),tsukuru(m.jx)]}})}}
  for(const k of['kasane','anemone','poppy','kiku'])kata(k,KATA[k]());
  kata('ho1',KATA.ho(1,18,.30)(),1);kata('ho2',KATA.ho(2,16,-.38)(),1);kata('ho3',KATA.ho(3,15,.55)(),1);
  // オリーブ：細くて灰色がかった葉が向かい合う。ユーカリ：丸い葉。月桂樹：つやのある濃い葉。大きい葉：花の下にしく
  const OR={lay:[9,10,12,15,16],len:.215,haba:.62,kaku:.80,futo:.0085};
  kata('oribu1',KATA.eda({...OR,n:13,mag:.55,sd:1,hajime:4})(),1);kata('oribu2',KATA.eda({...OR,n:12,mag:-.60,sd:2,hajime:4})(),1);
  const YU={lay:[11,11,13,10],len:.185,haba:1.42,kaku:1.12,futo:.0095};
  kata('yukari1',KATA.eda({...YU,n:10,mag:.50,sd:3,tare:.1,hajime:3})(),1);kata('yukari2',KATA.eda({...YU,n:9,mag:-.62,sd:4,tare:.1,hajime:3})(),1);
  kata('laurel',KATA.eda({lay:[9,10,12,14],len:.34,haba:1,kaku:.72,futo:.012,n:8,mag:.35,tsui:false,sd:5})(),1);
  kata('ooba',KATA.eda({lay:[5,6,7,8],len:.40,haba:1,kaku:1.0,futo:.014,n:6,mag:.2,tsui:false,sd:6})(),1);
  kata('taba',KATA.taba(),1);
  // 1枚だけの花びら（散る花びら）
  kata('hira',[[-1.5708,.1,1,.44,.5,.7,.4,.9,0,.5,.5,6,0,2,0,0]],0);
  // 花の向き：かたむき（右 rx・下 ry へ倒す）と回転 rz
  const muki=(rx,ry,rz)=>{const l=Math.hypot(rx,ry)||1e-6,a=Math.min(l,1.35),x=rx/l,y=ry/l,c=Math.cos(a),s=Math.sin(a),C=1-c,ax=-y,ay=x; // 軸(ax,ay,0)のまわりに a 回す
    const M=[c+ax*ax*C,ax*ay*C,-ay*s, ax*ay*C,c+ay*ay*C,ax*s, ay*s,-ax*s,c],cz=Math.cos(rz),sz=Math.sin(rz);
    const o=new Float32Array(9);for(let r=0;r<3;r++){o[r]=M[r]*cz+M[3+r]*sz;o[3+r]=-M[r]*sz+M[3+r]*cz;o[6+r]=M[6+r]}return o};
  return{kata,
    // z=true は奥行きだけ（影と、重ね描きをへらす下描き）
    egaku(L,E,z,ara=0){const P=z?Z:A,u=P.u;gl.useProgram(P.p);setup(gl,u,E);gl.uniform1i(u.uKat,5);gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D_ARRAY,tk);if(!z){gl.uniform1i(u.uKam,4);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D_ARRAY,tm)}
      for(const f of L){const t=tab[f.k];if(!t||f.open<=.004||f.s<.5)continue;
        gl.uniform3f(u.uCen,f.x,f.y,f.z);gl.uniformMatrix3fv(u.uRot,false,muki(f.rx||0,f.ry||0,f.rz||0));gl.uniform1f(u.uSc,f.s);gl.uniform1f(u.uOpen,f.open);gl.uniform1f(u.uKind,f.k==='taba'?2:t.kind);gl.uniform1f(u.uRuf,f.ruf??1);
        if(!z){gl.uniform3fv(u.uCo,IRO[f.c]);gl.uniform1f(u.uTone,f.tone??1);if(u.uSeed)gl.uniform1f(u.uSeed,(f.rz||0)*3.)}
        for(const g of t.g)if(g){const m=g.a[ara];gl.bindVertexArray(m.va);gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0,g.c)}}gl.bindVertexArray(null)}}}
