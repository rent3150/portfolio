/* くぐる 2/3 — 光と色（布・物・影・床・仕上げの計算） */
window.Hikari = (() => {
const FL = Kuguru.FLOOR.toFixed(2), HM = Kuguru.HEM.toFixed(2);
const H0 = `#version 300 es
precision highp float;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
vec3 enc(vec3 c){c=max(c,0.);c=mix(c,1.-exp(-(c-.62)/.38)*.38,step(.62,c));return pow(clamp(c,0.,1.),vec3(1./2.2));}
`;
const V_C = `#version 300 es
precision highp float;layout(location=0)in vec3 a;layout(location=1)in vec3 n;layout(location=2)in float c;layout(location=3)in vec4 r;
uniform mat4 uVP;uniform float uZ,uMir;out vec3 vP,vN;out float vC;out vec4 vR;
void main(){vec3 p=a+vec3(0,0,uZ);vP=p;vN=n;vC=c;vR=r;if(uMir>.5)p.y=2.*(${FL})-p.y;gl_Position=uVP*vec4(p,1);}`;
const F_C = H0 + `in vec3 vP,vN;in float vC;in vec4 vR;out vec4 o;
uniform sampler2D uJi,uOr,uSh;uniform vec3 uEye,uDye,uInk,uBack,uKey,uAmb;uniform vec4 uMap;/* 型紙の広さ 横 縦, 大きさ, 高さ */
uniform float uWet,uMir,uLit,uBk;uniform vec4 uFire;uniform vec3 uFc,uFog;uniform float uYu;uniform sampler2D uPg;uniform vec4 uPj;/* 染まりぐあい, 布の幅, 段の数, ページの上端 */
void main(){
 if(uMir>.5&&vP.y<${FL})discard;
 vec2 r=vR.xy;vec3 V=normalize(uEye-vP),n=normalize(vN);if(dot(n,V)<0.)n=-n;
 // 織り目
 vec2 w=r*1.42;vec3 t=texture(uOr,w).rgb;vec3 t2=texture(uOr,w*.37+.31).rgb;float th=t.r-.5;
 n=normalize(n+vec3((t.g-.5)*.55,(t.b-.5)*-.55,0.));
 // 染めの型。糸にそって、ほんの少しにじむ
 float slub=(vn(vec2(r.x*3.,r.y*190.))+vn(vec2(r.x*190.,r.y*3.)))*.5-.5;
 vec2 m=vec2(r.x/uMap.x,-(r.y-uMap.w)/uMap.y)/uMap.z+.5;vec2 jt=vec2(vn(r*95.)-.5,vn(r*95.+7.)-.5)*.0008;
 float j=0.;if(m.x>0.&&m.x<1.&&m.y>0.&&m.y<1.)j=texture(uJi,m+jt).r;j=smoothstep(.34,.66,j+th*.16+slub*.14);
 vec3 dye=uDye*(1.+slub*.16+(fb(r*1.3)-.5)*.12),ink=uInk*(1.+slub*.10);
 vec3 base=mix(dye,ink,j);
 // 下から染まっていく（ローディング）
 if(uWet<1.){float h=(r.y-(${HM}))/3.;float e=(fb(vec2(r.x*1.5,r.y*.7)+3.)-.5)*.26+(fb(vec2(r.x*8.,r.y*2.2)+9.)-.5)*.13+slub*.035;float k=uWet*1.52-.20-h+e;
  vec3 raw=vec3(.80,.785,.745)*(1.+slub*.10);float on=smoothstep(-.016,.034,k);float rim=smoothstep(.0,.030,k)*smoothstep(.13,.03,k);
  vec3 damp=raw*mix(1.,.86,smoothstep(-.16,.0,k));base=mix(damp,base*(1.-.30*rim*(1.-j)),on);}
 if(uPj.x>0.){float q=r.x/uPj.y,s=floor(q),pw=uPj.z>1.5?.74:min(uPj.y,1.336),u=(q-s-.5)*uPj.y/pw+.5,v=(uPj.w-r.y)/(1.856*pw);vec2 gx=dFdx(vec2(u*.25,v)),gy=dFdy(vec2(u*.25,v));float sl=s+2.,of=abs(s+.6)*.24;
  if(uPj.z>1.5){float rw=step(.903,v);v-=rw*.903;sl=rw>.5?s+2.:(s+1.)*3.;of=(s+1.)*.16;}
  if(sl>-.5&&sl<3.5){float ou=max(0.,-v),m0=mix(.004,.05,min(1.,ou*20.));float bl=1.+min(ou*400.,14.);vec2 c=vec2((sl+clamp(u,m0,1.-m0))*.25,clamp(v,.002,.998));
   vec3 pg=pow(textureGrad(uPg,c,gx*bl,gy*bl).rgb,vec3(2.2))*(1.+slub*.10);
   float h=(r.y-(${HM}))/3.,e=(fb(vec2(r.x*1.5,r.y*.7)+3.+s)-.5)*.26+(fb(vec2(r.x*8.,r.y*2.2)+9.)-.5)*.13+slub*.035,k=clamp(uPj.x*1.42-of,0.,1.)*1.52-.20-h+e;
   float on=smoothstep(-.016,.034,k),rim=smoothstep(.0,.030,k)*smoothstep(.16,.03,k);base=mix(base*(1.-.22*smoothstep(-.14,.0,k)),pg*(1.-.34*rim),on);}
 }
 base*=(1.+th*.52)*(1.+(t2.r-.5)*.16);
 // 縁の折り返しと縫い目
 float ed=vR.z,hm=vR.w;float hem=max(smoothstep(.052,.049,ed),smoothstep(.105,.102,hm));
 float l=min(abs(ed-.044),abs(hm-.094));float along=abs(ed-.044)<abs(hm-.094)?r.y:r.x;float st=smoothstep(.0045,.002,l)*smoothstep(.30,.36,abs(fract(along*26.)-.5));
 float line=smoothstep(.0085,.0,abs(min(ed-.0505,hm-.1035)))*.18;
 // 光
 vec3 L=normalize(vec3(-.74,.50,.52));float d=dot(n,L);float wr=max(0.,(d+.18)/1.18);
 float ao=clamp(exp(-max(vC,0.)*17.)*(1.-min(0.,vC)*3.),.35,1.22);
 vec2 s=vec2(vP.x/uMap.x+.5,(vP.y-.6)/uMap.y+.5);float sh=1.;
 if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.){float a=0.;for(int i=0;i<6;i++){float g=float(i)*1.047+1.;a+=textureLod(uSh,s+vec2(cos(g),sin(g)*uMap.x/uMap.y)*.012,2.7).r;}sh=1.-a/6.*.80;}
 vec2 pc=vP.xy-vec2(-.35,.55);float sp=exp(-dot(pc,pc)*.13);sp=mix(sp,.62+.38*sp,clamp(uPj.x*1.3,0.,1.));
 vec3 key=uKey*(.22+1.02*sp)*uLit;
 vec3 c=base*(key*wr*sh*1.62*ao+uAmb*mix(.72,1.,ao)*(.72+.28*sp));
 // うしろの部屋の光が、布を通ってくる
 c+=base*uBack*uBk*(1.-.52*hem)*(1.+th*.9)*(.75+.25*wr);
 // けば
 float fr=pow(1.-max(0.,dot(n,V)),3.);c+=(base*.6+.03)*key*fr*.34*sh;
 c*=1.-.16*hem;c*=1.-line;c=mix(c,c*1.55+.012,st*.55);
 if(uFire.w>0.){vec3 q=uFire.xyz-vP;float dd=dot(q,q);c+=base*uFc*uFire.w*max(0.,dot(n,normalize(q))*.85+.15)/(.35+dd*1.25);}
 {float ds=-vP.z;float eg=max(smoothstep(3.6,5.4,abs(vP.x)),smoothstep(1.2,2.3,vP.y));c=mix(c,uFog,max(smoothstep(9.,24.,ds)*.8,max(uYu,eg*smoothstep(6.5,11.,ds))));}
 o=vec4(enc(c)+(h2(gl_FragCoord.xy)-.5)/170.,1.);}`;
const V_O = `#version 300 es
precision highp float;layout(location=0)in vec2 a;uniform mat4 uVP,uM;uniform float uMir;out vec2 v;out vec3 vP;
void main(){v=a;vec4 p=uM*vec4(a-.5,0,1);vP=p.xyz;if(uMir>.5)p.y=2.*(${FL})-p.y;gl_Position=uVP*p;}`;
const F_O = `#version 300 es
precision highp float;in vec2 v;in vec3 vP;out vec4 o;uniform sampler2D uT;uniform float uA,uAdd,uMir;uniform vec4 uUv;uniform vec3 uTint,uRo;
void main(){if(uMir>.5&&vP.y<${FL})discard;vec4 c=texture(uT,uUv.xy+vec2(v.x,1.-v.y)*uUv.zw);c.rgb*=uTint;c.rgb*=mix(vec3(1.),.42+.82*uRo,uRo.r<0.?0.:.62*pow(1.-v.y,1.5));o=vec4(c.rgb*uA,c.a*uA*(1.-uAdd));}`;
const V_S = `#version 300 es
precision highp float;layout(location=0)in vec2 a;uniform vec4 uR,uMap;uniform float uRot;out vec2 v;
void main(){v=a;vec2 p=(a-.5)*uR.zw;float c=cos(uRot),s=sin(uRot);p=vec2(c*p.x-s*p.y,s*p.x+c*p.y)+uR.xy;gl_Position=vec4(p.x/uMap.x*2.,(p.y-.6)/uMap.y*2.,0,1);}`;
const F_S = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D uT;uniform float uA;void main(){o=vec4(texture(uT,vec2(v.x,1.-v.y)).a*uA);}`;
const V_F = `#version 300 es
precision highp float;layout(location=0)in vec2 a;uniform mat4 uVP;out vec3 vP;void main(){vP=vec3((a.x-.5)*44.,${FL},1.-a.y*46.);gl_Position=uVP*vec4(vP,1);}`;
const F_F = H0 + `in vec3 vP;out vec4 o;uniform sampler2D uRf;uniform vec3 uEye,uC[5];uniform float uB[4];uniform vec2 uRes;uniform vec4 uOb[8];uniform vec4 uFire;uniform vec3 uFc,uFog;uniform float uLit;uniform vec3 uKi;/* 外の霧：山の場所, 部屋のさかい目, 時間 */
void main(){vec3 c=uC[0];for(int i=0;i<4;i++)c=mix(c,uC[i+1],smoothstep(.10,-.10,vP.z-uB[i]));
 vec3 V=normalize(uEye-vP);float f=.10+.80*pow(1.-max(V.y,0.),3.4);
 vec2 s=gl_FragCoord.xy/uRes;float gr=fb(vP.xz*vec2(2.2,5.));vec2 jt=(vec2(vn(vP.xz*38.),vn(vP.xz*38.+9.))-.5)*.006;
 float near=1e3;for(int i=0;i<4;i++)near=min(near,abs(vP.z-uB[i]));float ro=1.6+min(near,2.4)*.9+gr*.6;
 vec3 r=vec3(0.);for(int i=0;i<5;i++){float y=(float(i)-2.)*.006*(1.+ro*.5);r+=textureLod(uRf,s+jt+vec2(0.,y),ro).rgb;}r=pow(r/5.,vec3(2.2));
 float sh=1.;for(int i=0;i<8;i++){vec4 b=uOb[i];if(b.w<=0.)continue;vec2 q=(vP.xz-b.xy)/vec2(b.z,b.z*.42);sh*=1.-b.w*exp(-dot(q,q)*1.6);}
 float pool=exp(-vP.x*vP.x*.05);
 vec3 a=c*(.40+.46*pool)*(.92+.16*gr)*sh*uLit;if(uFire.w>0.){vec3 q=uFire.xyz-vP;a+=c*uFc*uFire.w*.5/(.5+dot(q,q));}
 a=mix(a,r*(.72+.28*sh),f*.78);a=mix(a,uFog,smoothstep(10.,22.,-vP.z));
 if(uKi.x<0.){float d=vP.z-uKi.x,n=fb(vec2(vP.x*.34-uKi.z*.035,vP.z*.8+uKi.z*.01)+3.);float k=mix(.46+.42*smoothstep(.30,.75,n),1.,smoothstep(3.4,.2,d))*smoothstep(.15,-.5,vP.z-uKi.y);a=mix(a,vec3(.62,.665,.655),k);}
 o=vec4(enc(a)+(h2(gl_FragCoord.xy)-.5)/170.,1.);}`;
const V_Q = `#version 300 es
layout(location=0)in vec2 a;out vec2 v;void main(){v=a;gl_Position=vec4(a*2.-1.,0,1);}`;
const F_Q = H0 + `in vec2 v;out vec4 o;uniform sampler2D uT;uniform vec2 uRes,uCe;uniform float uSp,uSeed,uDark;
void main(){vec3 c;vec2 d=v-uCe;float q=length(d*vec2(uRes.x/uRes.y,1.));
 if(uSp>.004){c=vec3(0.);float w=0.,j=h2(gl_FragCoord.xy+uSeed);for(int i=0;i<14;i++){float t=(float(i)+j)/14.;float k=1.-t*uSp*smoothstep(.02,.75,q);vec2 u=uCe+d*k;float e=1.-t*.35;c+=vec3(texture(uT,u+d*uSp*.012).r,texture(uT,u).g,texture(uT,u-d*uSp*.012).b)*e;w+=e;}c/=w;}
 else c=texture(uT,v).rgb;
 vec2 g=v-.5;c*=1.-dot(g,g)*uDark;c+=(h2(gl_FragCoord.xy*1.31+uSeed)-.5)*.018;o=vec4(c,1.);}`;
const V_Y = `#version 300 es
precision highp float;layout(location=0)in vec2 a;uniform mat4 uVP;uniform vec4 uQ;uniform float uZ,uMir;out vec2 v;out vec2 w;
void main(){v=a;vec3 p=vec3(uQ.x+(a.x-.5)*uQ.z,uQ.y+a.y*uQ.w,uZ);w=p.xy;if(uMir>.5)p.y=2.*(${FL})-p.y;gl_Position=uVP*vec4(p,1);}`;
const F_Y = H0 + `in vec2 v,w;out vec4 o;uniform sampler2D uP,uJi;uniform vec4 uUv,uJr;uniform float uT,uZ;uniform vec3 uFog;
void main(){vec2 t=vec2(v.x,1.-v.y)*uUv.xy+uUv.zw;vec3 c=pow(texture(uP,t).rgb,vec3(2.2));float l=dot(c,vec3(.3,.59,.11));c*=1.12;
 // 流れる霧（近い霧と、遠い霧）
 float a=fb(vec2(w.x*.55-uT*.030,w.y*1.2+uT*.006)+4.),b=fb(vec2(w.x*1.1+uT*.021,w.y*2.0)+a*1.4+11.);float m=smoothstep(.34,.86,a*.62+b*.50);
 vec3 fg=vec3(.62,.665,.655);
 // 字：木の向こう。霧が濃い所では、うすくなる
 vec2 q=vec2((w.x-uJr.x)/uJr.z,-(w.y-uJr.y)/uJr.w)+.5;float j=0.;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)j=smoothstep(.30,.70,texture(uJi,q).r);
 // 空では濃い字、暗い木の上では白い霧の字。1つの字の中で入れかわる
 float ue=smoothstep(.045,.24,l);c=mix(c,mix(fg*.98,vec3(.030,.070,.062),ue),j*mix(.50*smoothstep(.004,.05,l)+.16,.94-.42*m,ue));
 float lo=smoothstep(1.4,-1.1,w.y);c=mix(c,fg,m*(.16+.42*lo)*(1.-.55*j));c=mix(c,fg,smoothstep(-.28,-1.08,w.y+(a-.5)*.7));
 float ds=-uZ;float e=max(smoothstep(.27,.47,abs(v.x-.5)),smoothstep(.62,.95,v.y));c=mix(c,uFog,max(smoothstep(10.,26.,ds)*.72,e*smoothstep(7.1,9.6,ds)));
 o=vec4(enc(c)+(h2(gl_FragCoord.xy)-.5)/170.,1.);}`;
return { soto: [V_Y, F_Y], nuno: [V_C, F_C], mono: [V_O, F_O], kage: [V_S, F_S], yuka: [V_F, F_F], shiage: [V_Q, F_Q] };
})();
