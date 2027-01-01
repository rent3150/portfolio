/* 2026-12-29-potori3/fire.js の写し。背景が透けるように tools/utsusu.py で変えた物 */
/* ぽとり：線香花火の火と、その光だけで見える文字。
   火花は実物の仕組みどおり「しずくが飛ぶ → 空中で割れる → 割れた先でまた割れる」で作る（九州大・井上智博の研究を参照）。
   外部の部品は使っていない。 */
(function(){
'use strict';
const V=`#version 300 es
in vec2 a;out vec2 uv;void main(){uv=a*.5+.5;gl_Position=vec4(a,0.,1.);}`;
const NOISE=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}
vec3 bb(float T){float x=T/100.;float g=clamp(.39*log(x)-.632,0.,1.);float b=x<19.?0.:clamp(.543*log(x-10.)-1.196,0.,1.);return vec3(1.,pow(g,2.2),pow(b,2.2));}`;
// 壁（塗り壁と和紙の繊維）の凹凸。起動時に1回だけ描く
const F_WALL=`#version 300 es
precision highp float;in vec2 uv;out vec4 o;${NOISE}
float wv(vec2 p,float n){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 #define H(q) h21(mod(q,n))
 return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
float H2(vec2 u){float s=0.,a=.5,n=6.;for(int i=0;i<7;i++){s+=a*wv(u*n+float(i)*3.,n);n*=2.;a*=.56;}
 float f=0.;for(int k=0;k<5;k++){float an=float(k)*1.31+.3;vec2 q=u*vec2(8.);float w=wv(q+float(k)*9.,8.);vec2 d=vec2(cos(an),sin(an));
  float l=abs(fract(dot(u,vec2(floor(d.x*22.),floor(d.y*22.)))+w*.55)-.5);f+=smoothstep(.022,.0,l)*smoothstep(.45,.75,wv(u*16.+float(k)*5.,16.));}
 float tr=0.;{vec2 q=u*vec2(3.,5.);float w=wv(u*4.+2.,4.);tr=smoothstep(.0,1.,abs(fract(q.y+w*1.6+.35*wv(u*8.,8.))-.5)*2.);}
 return s+f*.012+tr*.055;}
void main(){float e=1./1024.;float a=H2(uv);vec2 g=vec2(H2(uv+vec2(e,0))-a,H2(uv+vec2(0,e))-a);o=vec4(clamp(g*9.+.5,0.,1.),a,1.);}`;
// 文字を「今の画面の位置」に描く（R=文字の形）
const V_Q=`#version 300 es
in vec2 a;uniform vec4 r;uniform vec2 res;out vec2 uv;void main(){uv=a*.5+.5;vec2 p=r.xy+uv*r.zw;uv.y=uv.y;gl_Position=vec4(p/res*2.-1.,0.,1.);gl_Position.y*=-1.;}`;
const F_Q=`#version 300 es
precision highp float;in vec2 uv;uniform sampler2D t;uniform float k;out vec4 o;void main(){o=vec4(texture(t,uv).a*k,0,0,1);}`;
// 火花の1本1本
const V_S=`#version 300 es
in vec2 a;in vec4 i0;in vec4 i1;in vec4 i2;uniform vec2 res,ball;uniform float R,now;out vec2 q;out float vL,vW;flat out vec4 vT;flat out float vH;
vec3 pr(vec3 p){float z=1./(1.+p.z*.045);return vec3(ball+vec2(p.x,p.y)*R*z,z);}
void main(){vec3 A=pr(i0.xyz),B=pr(i1.xyz);float bl=abs((i0.z+i1.z)*.5);
 float w=max(i2.y*R*A.z*.055,.62);float bw=sqrt(w*w+pow(max(0.,bl-3.)*R*.0052,2.));
 vec2 d=B.xy-A.xy;float L=max(length(d),.001);d/=L;vec2 n=vec2(-d.y,d.x);float e=bw*3.2;
 vec2 p=mix(A.xy-d*e,B.xy+d*e,a.x*.5+.5)+n*a.y*e;q=vec2((a.x*.5+.5)*(L+2.*e)-e,a.y*e);vL=L;vW=bw;
 vT=vec4(i0.w,i1.w,i2.x,i2.z);vH=w/bw*i2.w;
 float dead=step(i1.w+i2.z*6.,now);gl_Position=vec4(p/res*2.-1.,0.,1.);gl_Position.y*=-1.;if(dead>.5||now<i0.w)gl_Position=vec4(9.);}`;
const F_S=`#version 300 es
precision highp float;in vec2 q;in float vL,vW;flat in vec4 vT;flat in float vH;uniform float now;out vec4 o;${NOISE}
void main(){float u=clamp(q.x/vL,0.,1.);float t=mix(vT.x,vT.y,u);if(t>now)discard;float age=now-t;
 float dx=max(max(-q.x,q.x-vL),0.);float d=length(vec2(dx,q.y))/vW;float c=exp(-d*d*1.15);
 float f=exp(-age/vT.w);float T=vT.z*mix(.70,1.,exp(-age/(vT.w*1.6)));
 float hd=exp(-pow((now-t)/.012,2.))*1.6;
 o=vec4(bb(T)*pow(T/1700.,5.)*c*(f+hd)*vH,1.);}`;
// 火の玉
const F_B=`#version 300 es
precision highp float;in vec2 uv;uniform float now,heat,tr;out vec4 o;${NOISE}
float prof(float y){float s=1.-y*y;float a=s>0.?sqrt(s):0.;float n=mix(.30,.62,smoothstep(-1.75,-.62,y));float k=smoothstep(-.95,-.45,y);return mix(n,a,k)*step(-1.9,y);}
void main(){vec2 p=(uv*2.-1.)*2.2;p.y=p.y;
 p.x+=tr*(.035*sin(now*31.+p.y*2.)+.02*sin(now*53.));p*=1.+tr*.03*sin(now*23.+atan(p.x,p.y)*3.);
 float r=prof(p.y);float x=p.x/max(r,.001);float al=smoothstep(1.03,.95,abs(x))*step(p.y,1.02)*smoothstep(-1.9,-1.15,p.y+.12*sin(p.x*9.));if(al<=0.||r<=0.){o=vec4(0);return;}
 float nz=sqrt(max(0.,1.-x*x));float yy=clamp(p.y,-1.,1.);vec2 s=vec2(asin(clamp(x,-1.,1.))*.9,yy*1.1);
 float t=now*.55;vec2 w=vec2(fbm(s*2.2+vec2(t*.4,t)),fbm(s*2.2+vec2(5.2,-t*.8)));
 float m=fbm(s*2.6+w*2.4+vec2(0.,t*.7));float cr=smoothstep(.40,.66,m);
 float bub=0.;for(int i=0;i<4;i++){float f=float(i);float ph=fract(now*(.9+.23*f)+f*.37);vec2 c=vec2(sin(f*4.1+floor(now*(.9+.23*f)+f*.37)*2.3)*.6,cos(f*2.7+floor(now*(.9+.23*f)+f*.37)*1.7)*.55);float dd=length(vec2(x,yy)-c);bub+=smoothstep(.05,.0,abs(dd-ph*.22))*(1.-ph)*.8;}
 float T=mix(1500.,2080.,cr)+260.*pow(1.-nz,2.)+bub*380.;T*=mix(.62,1.,heat);T*=mix(.72,1.,smoothstep(-1.7,-.5,p.y));
 float I=pow(T/1700.,5.)*2.6*heat;o=vec4(bb(T)*I*al,al);}`;
const F_D=`#version 300 es
precision highp float;in vec2 uv;uniform sampler2D t;uniform vec2 px;out vec4 o;void main(){vec3 s=texture(t,uv).rgb*4.;
 s+=texture(t,uv+px*vec2(-1,-1)).rgb+texture(t,uv+px*vec2(1,-1)).rgb+texture(t,uv+px*vec2(-1,1)).rgb+texture(t,uv+px).rgb;
 s+=2.*(texture(t,uv+px*vec2(0,-1.3)).rgb+texture(t,uv+px*vec2(0,1.3)).rgb+texture(t,uv+px*vec2(1.3,0)).rgb+texture(t,uv+px*vec2(-1.3,0)).rgb);o=vec4(min(s/16.,60.),1);}`;
const F_U=`#version 300 es
precision highp float;in vec2 uv;uniform sampler2D t;uniform vec2 px;uniform float k;out vec4 o;void main(){vec3 s=vec3(0);
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){float w=(2.-abs(float(x)))*(2.-abs(float(y)));s+=w*texture(t,uv+px*vec2(x,y)).rgb;}o=vec4(s/16.*k,1);}`;
// 仕上げ：壁・文字・紙縒り・煙・焼け穴
const F_C=`#version 300 es
precision highp float;in vec2 uv;out vec4 o;
uniform sampler2D E,B,I,M,W;uniform vec2 res,ball,anc,bend,ce0;uniform float drip,R,now,scr,lit,H,hl,amb,dpr,clipT,burn,cordK,smk;uniform vec2 burnC;uniform vec3 wallC,inkC,ambC;
${NOISE}
float mk(vec2 p,float l){vec2 u=p/res;u.y=1.-u.y;return textureLod(M,u,l).r;}
vec3 dye(float s){ // 長手牡丹の染め分け：先から 赤・黄・緑・青・桃
 vec3 r=vec3(.62,.035,.03),y=vec3(.80,.46,.02),g=vec3(.03,.30,.09),b=vec3(.02,.09,.42),k=vec3(.72,.03,.26);
 return s<.2?r:s<.36?mix(r,y,smoothstep(.2,.36,s)):s<.52?mix(y,g,smoothstep(.40,.52,s)):s<.68?mix(g,b,smoothstep(.56,.68,s)):mix(b,k,smoothstep(.72,.86,s));}
void main(){float ca=0.;vec2 p=vec2(uv.x,1.-uv.y)*res;
 if(p.y<clipT){o=vec4(0);return;}
 vec2 wp=(p+vec2(0.,scr))/760.;vec3 w=texture(W,wp).xyz;vec2 g=(w.xy-.5)*2.;
 vec3 N=normalize(vec3(-g*1.35,1.));
 vec2 d=ball-p;float D=length(d);
 float m=mk(p,0.);
 // 灯りを受ける面（壁は高さ0、文字の表は高さH）
 vec3 Lw=vec3(d,hl);float lw=dot(Lw,Lw);vec3 lwn=Lw/sqrt(lw);
 float ndw=max(dot(vec3(N.x,N.y,N.z),vec3(lwn.x,lwn.y,lwn.z)),0.);
 // 立体の文字が落とす影。火の玉に近い側から遠い側へ、壁の点と灯りを結ぶ線が文字の厚みを通るか
 float sh=0.;float jit=h21(p+fract(now)*61.)-.5;
 for(int i=0;i<12;i++){float hh=H*(float(i)+.5+jit)/12.;float k=hh/hl;vec2 q=p+d*k;float pen=log2(1.+length(d)*k*.055*(R/26.));sh=max(sh,mk(q,clamp(pen,0.,5.)));}
 float wallL=ndw*(1.-smoothstep(.12,.88,sh));
 vec3 Lf=vec3(d,max(hl-H,10.));float lf=dot(Lf,Lf);vec2 bv=vec2(mk(p-vec2(3.5,0.),2.6)-mk(p+vec2(3.5,0.),2.6),mk(p-vec2(0.,3.5),2.6)-mk(p+vec2(0.,3.5),2.6));vec3 Nf=normalize(vec3(-g*.30-bv*2.4,1.));float ndf=max(dot(Nf,normalize(vec3(d,max(hl-H,10.)+D*.16))),0.);
 vec2 e=vec2(1.4,0.);vec2 gr=vec2(mk(p-e.xy,1.)-mk(p+e.xy,1.),mk(p-e.yx,1.)-mk(p+e.yx,1.));
 float rim=max(dot(gr,d/max(D,1.)),0.)*step(.02,m);
 float K=hl*hl*(1.+R/18.);
 vec3 lc=bb(1720.)*lit;
 float aw=pow(K/lw,.66)*1.25,af=pow(K/lf,.74)*1.15;
 vec3 irr=texture(I,uv).rgb;
 float shS=1.-.55*smoothstep(.1,.9,sh);
 vec3 wall=wallC*(.70+.60*w.z)*(lc*wallL*aw*2.9+irr*1.9*shS*(.55+.9*max(dot(N.xy,d/max(D,1.))*1.2+.5,0.)));
 vec3 face=inkC*(.93+.12*w.z)*(lc*(ndf*af*1.7+rim*sqrt(aw)*1.1)+irr*3.4);
 float ms=mk(p-vec2(H*.8,H*1.15),2.6);wall+=wallC*ambC*amb*(.80+.9*N.x+.6*N.y)*(1.-.72*ms);face+=inkC*ambC*amb*(1.9-clamp(dot(bv,vec2(.6,.8))*1.5,-1.1,1.0));
 vec3 c=mix(wall,face,smoothstep(.35,.65,m));
 // 紙縒り（こより）
 vec2 A=anc,C=ce0+vec2(0.,-R*1.55);float tt=clamp((p.y-A.y)/(C.y-A.y),0.,1.);vec2 ce=mix(mix(A,bend,tt),mix(bend,C,tt),tt);
 if(cordK>0.&&p.y<C.y+R*.4){float slen=(C.y-p.y)/R;float cw=R*mix(.27,.40,smoothstep(0.,2.4,slen))*(1.+.05*sin(slen*7.));cw*=mix(1.,.92,smoothstep(3.,9.,slen));float dy0=p.y-clipT;cw*=1.+drip*(1.9*exp(-dy0/(R*.42))+.35*exp(-dy0/(R*2.4)));
  float v=(p.x-ce.x)/cw;float av=abs(v);if(av<1.12){float al=smoothstep(1.06,.94,av);float nz=sqrt(max(0.,1.-v*v));
   float ph=slen*.92+asin(clamp(v,-1.,1.))*.36+fbm(vec2(slen*.7,3.))*1.1;float fp=fract(ph);float rd=abs(fp-.5)*2.;float ridge=smoothstep(.98,.55,rd)*(.7+.3*smoothstep(0.,.5,fp));
   float fb=fbm(vec2(ph*6.,slen*3.+v*3.));vec3 cn=normalize(vec3(v*.95,(.5-fp)*1.1+(fb-.5)*.7,nz+.15));
   vec2 dd=ball-p;vec3 Lc=normalize(vec3(dd,R*.9));float lamb=max(dot(cn,vec3(Lc.x,Lc.y,Lc.z)),0.)+.12;float at=1./(1.+dot(dd,dd)/(R*R*8.));
   float ch=smoothstep(3.4,1.1,slen+fb*1.3)*step(.3,cordK);al*=smoothstep(-.35,.25,slen);vec3 al2=mix(dye(drip>0.?0.:clamp(slen/46.,0.,1.))*(.45+.8*fb),vec3(.012,.010,.009),ch);
   vec3 cc=al2*(lc*lamb*at*3.4*(.35+.65*ridge)+irr*3.2+ambC*amb*2.);
   cc+=bb(1250.)*smoothstep(.75,.0,slen+fb*.5)*.8*lit*exp(-max(length(ball-ce0)/R-1.,0.)*.9);if(drip>0.)cc=mix(cc,vec3(.84,.024,.036)*1.15,smoothstep(R*4.2,0.,dy0)*(.9+.1*ridge)*step(.5,drip));c=mix(c,cc,al*cordK);ca=al*cordK*smoothstep(-.2,.4,slen);}
 }
 // 煙：玉の上へゆらぐ薄い煙が光を受ける
 if(smk>0.){vec2 s=(p-ball)/R;s.x+=sin(s.y*.35+now*.8)*(-s.y)*.12;float den=fbm(vec2(s.x*.55,s.y*.28+now*.9)+fbm(s*.3+now*.2)*1.4);den=smoothstep(.42,.9,den)*exp(-abs(s.x)/(1.5+max(-s.y,0.)*.42))*smoothstep(1.,-3.,s.y)*exp(s.y*.055);c+=lc*den*.055*smk/(1.+dot(s,s)*.012);}
 vec4 em=texture(E,uv);c=mix(c,vec3(0.),em.a>1.5?0.:0.);
 c+=em.rgb+texture(B,uv).rgb*.085;
 // 明るい所は橙 → 黄 → 白へ（フィルムのように）
 c*=1.12;vec3 x=1.-exp(-c);float mx=max(max(c.r,c.g),c.b);x=mix(x,vec3(1.-exp(-mx*.55)),smoothstep(2.2,14.,mx)*.55);
 x=pow(x,vec3(1./2.2));
 float al=1.;
 if(burn>0.){vec2 bp=p-burnC;float n=fbm(p/210.+3.)+fbm(p/62.)*.40+fbm(p/19.+5.)*.15+fbm(p/6.)*.045;float bd=length(bp*vec2(1.,1.12))+(n-.80)*210.*smoothstep(0.,300.,burn);float s=bd-burn;
  al=smoothstep(-1.,.5,s);float n2=fbm(p/11.+9.),n3=fbm(p/4.+2.);float w=9.+16.*fbm(p/70.+1.);
  float ch=smoothstep(w*7.5,w*.5,s+n2*40.-14.);x*=1.-.97*ch; // 焦げ
  float fl=.35+1.1*fbm(p/26.+vec2(now*.7,-now*1.3));
  float li=exp(-max(s,0.)/2.2)*(.25+1.5*fl*fl);float gl=smoothstep(.56,.80,fbm(p/9.+vec2(now*.35,now*-.6)))*exp(-max(s,0.)/w)*fl; // ふちの火と、点々と残る熾火
  vec3 em2=bb(1900.)*li*3.4+bb(1350.)*gl*5.5*n3*1.8+bb(1500.)*exp(-max(s,0.)/60.)*.030;x+=pow(1.-exp(-em2),vec3(1./2.2))*step(-1.2,s)*(1.-x);
  float ash=smoothstep(3.,0.,s)*smoothstep(-1.,1.,s);}
 {vec2 e=min(uv,1.-uv);float w=smoothstep(0.,.16,e.x)*smoothstep(0.,.10,e.y);x=max(x-.012,0.)*mix(w,1.,ca);float l=max(x.r,max(x.g,x.b));o=vec4(clamp(x,0.,1.),max(ca,smoothstep(.10,.80,l)*.96));}}`;

const rnd=Math.random;
const PH=[ // 蕾・牡丹・松葉・柳・散り菊
 {rate:2.6,L:2.2,gens:1,kids:3,k:.5,r:.42,droop:.02,tau:.10,T:1780,w:.75,trem:1.15,heat:.88,lit:.80},
 {rate:8,  L:8.6,gens:2,kids:7.5,k:.30,r:.36,droop:.03,tau:.24,T:2420,w:1.2,trem:.75,heat:1.0,lit:1.0},
 {rate:125,L:10.5,gens:2,kids:7,k:.40,r:.30,droop:.04,tau:.19,T:2850,w:.86,trem:.5,heat:1.10,lit:1.25},
 {rate:64, L:12,gens:1,kids:1.6,k:1.5,r:.16,droop:1.0,tau:.27,T:1860,w:.72,trem:.3,heat:.92,lit:.85},
 {rate:13, L:5.8,gens:1,kids:5.5,k:.12,r:.24,droop:.16,tau:.26,T:1700,w:.66,trem:.18,heat:.78,lit:.62}];
const mixP=x=>{x=Math.max(0,Math.min(4,x));const i=Math.min(3,x|0),f=x-i,o={};for(const k in PH[0])o[k]=PH[i][k]+(PH[i+1][k]-PH[i][k])*f;return o};

window.Fire=function(cv,dry){
 const gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,powerPreference:'high-performance'});
 if(!gl||!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float')))return null;
 gl.getExtension('OES_texture_float_linear');
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};
 const WM=cv._w||(cv._w=new Map()),prog=(v,f,at)=>{let p=WM.get(v+f);if(!p){p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));(at||['a']).forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);WM.set(v+f,p)}if(dry)return{p,u:{}};if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}return{p,u}};
 const P={wall:prog(V,F_WALL),q:prog(V_Q,F_Q),s:prog(V_S,F_S,['a','i0','i1','i2']),b:prog(V_Q,F_B),d:prog(V,F_D),u:prog(V,F_U),c:prog(V,F_C)};if(dry)return()=>dekita(gl,WM);
 const quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const va=gl.createVertexArray();gl.bindVertexArray(va);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const CAP=9000,ST=12,buf=new Float32Array(CAP*ST).fill(-99),ib=gl.createBuffer();let head=0,lo=1e9,hi=-1,wrap=false;
 const vs=gl.createVertexArray();gl.bindVertexArray(vs);gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferData(gl.ARRAY_BUFFER,buf,gl.DYNAMIC_DRAW);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i+1);gl.vertexAttribPointer(i+1,4,gl.FLOAT,false,48,i*16);gl.vertexAttribDivisor(i+1,1)}
 gl.bindVertexArray(null);
 const tex=(w,h,i,f,t,mip,rep)=>{const o=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,o);gl.texStorage2D(gl.TEXTURE_2D,mip||1,i,w,h);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip>1?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);const r=rep?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,r);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,r);return o};
 const fbo=(w,h,i,mip)=>{const t=tex(w,h,i,0,0,mip||1);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h}};
 const free=o=>{if(o){gl.deleteTexture(o.t);gl.deleteFramebuffer(o.f)}};
 const full=()=>{gl.bindVertexArray(va);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
 const bind=(n,t)=>{gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,t)};
 // 壁
 const W=(()=>{const n=1024;const t=tex(n,n,gl.RGBA8,0,0,11,true);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.viewport(0,0,n,n);gl.useProgram(P.wall.p);full();gl.bindTexture(gl.TEXTURE_2D,t);gl.generateMipmap(gl.TEXTURE_2D);return t})();
 let cw=0,ch=0,dpr=1,fE,fM,mips=[];
 const S={x:0,y:0,R:26,ax:0,ay:-40,bx:0,by:0,scroll:0,lit:0,H:34,hl:70,amb:.05,phase:1,clip:0,burn:0,burnX:0,burnY:0,cord:1,smoke:1,fire:1,
  wall:[.115,.098,.078],ink:[.86,.80,.68],ambC:[.36,.62,.92],words:[],quiet:1,onSpark:null,tremMul:1};
 let calmF=false,now=0,acc=0,flick=1,flT=1;
 function seg(p0,p1,t0,t1,T,w,tau,I){const o=head*ST;buf.set([p0[0],p0[1],p0[2],t0,p1[0],p1[1],p1[2],t1,T,w,tau,I],o);if(head<lo)lo=head;if(head>hi)hi=head;head=(head+1)%CAP;if(head===0)wrap=true}
 const uv3=()=>{const z=rnd()*2-1,a=rnd()*6.2832,r=Math.sqrt(1-z*z);return[r*Math.cos(a),r*Math.sin(a),z]};
 const nrm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]};
 function fly(p,d,L,dur,t,w,T,I,g,ph){ // しずく1つの飛び方
  const dr=ph.droop,n=g===0?(dr>.3?10:5):(dr>.3?3:2);let a=p,ld=d;
  const sd=nrm([d[1]+.01,-d[0],rnd()-.5]),wb=(rnd()-.5)*.055*L; // ほんの少し曲がる
  for(let i=1;i<=n;i++){const u=i/n,s=1-Math.pow(1-u,1.5);const b=wb*Math.sin(u*2.6)+(g===0?(rnd()-.5)*.02*L*u:0);
   const dy=dr*L*Math.pow(u,2.3)*.66+(g===0?.018*L*u*u:.01*L*u*u);
   const q=[p[0]+d[0]*L*s+sd[0]*b,p[1]+d[1]*L*s+sd[1]*b+dy,p[2]+d[2]*L*s];
   seg(a,q,t+dur*(i-1)/n,t+dur*u,T*(1-.09*u),w*(g===0?(1-.42*u):(1-.55*u)),ph.tau*(.7+.6*rnd()),I*(g===0?(.55+.45*u):1));ld=nrm([q[0]-a[0],q[1]-a[1],q[2]-a[2]]);a=q}
  if(g>=ph.gens)return;
  if(g===0||rnd()<.30){const f=g===0?1:.62;let k=Math.max(3,Math.round(ph.kids*f*(.65+rnd()*.75)));if(ph.kids<2)k=rnd()<.7?2:0;if(g===0&&ph.rate>90&&rnd()<.22)k=0;
   const base=L*ph.r*(.6+rnd()*.75)*(g===0?1:.95);
   for(let i=0;i<k;i++){const r=uv3();const nd=nrm([ld[0]*ph.k+r[0],ld[1]*ph.k+r[1],ld[2]*ph.k+r[2]*.8]);
    fly(a,nd,base*(.55+.6*rnd()),Math.max(.014,dur*(.34+.2*rnd())),t+dur+rnd()*.006,w*.60,T*(.99-.03*rnd()),I*(g===0?.95:.8),g+1,ph)}}
  if(S.onSpark&&g===0)S.onSpark(L/12)
 }
 function tree(t,ph){let d=uv3();d[1]*=.92;d=nrm(d);if(d[1]<-.86&&rnd()<.8)d[1]*=-1;const L=ph.L*(.34+Math.pow(rnd(),1.7)*1.25)*(rnd()<.05?1.35:1);
  fly([d[0]*.95,d[1]*.95,d[2]*.95],d,L,.030+.0052*L*(.7+.6*rnd()),t,ph.w*(.75+.5*rnd()),ph.T*(.95+.1*rnd()),.95+.5*rnd(),0,ph);flT+=ph.rate>90?.05:.20+L*.012}
 const api={S,PH,gl,calm(){PH.forEach(p=>{p.rate*=.35;p.trem*=.2});calmF=true},buf,get head(){return head},
  size(w,h,dp){dpr=dp;const W2=Math.round(w*dp),H2=Math.round(h*dp);if(W2===cw&&H2===ch)return;cw=W2;ch=H2;cv.width=cw;cv.height=ch;free(fE);free(fM);mips.forEach(free);
   fE=fbo(cw,ch,gl.RGBA16F);fM=fbo(cw,ch,gl.R8,Math.floor(Math.log2(Math.max(cw,ch)))+1);gl.bindTexture(gl.TEXTURE_2D,fM.t);mips=[];let a=cw,b=ch;for(let i=0;i<7;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);mips.push(fbo(a,b,gl.RGBA16F))}},
  word(c){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t},
  drop(t){gl.deleteTexture(t)},
  burst(n){const ph=mixP(2);for(let i=0;i<n;i++)tree(now+rnd()*.05,ph)},
  frame(dt){now+=dt;const ph=mixP(S.phase);const on=S.fire;
   if(on>.55&&S.quiet){acc+=dt*ph.rate*(ph.rate>20?(.72+.55*Math.sin(now*2.1)*Math.sin(now*5.3+1)):1);while(acc>0){acc-=-Math.log(1-rnd()*.999);tree(now,ph)}}
   flick+=(flT-flick)*Math.min(1,dt*26);flT+=(1-flT)*Math.min(1,dt*13);flT=Math.min(flT,2.3);
   const heat=ph.heat*on,jx=(Math.sin(now*37)+Math.sin(now*59.3))*.012*S.R*ph.trem,x=S.x+jx,y=S.y+Math.sin(now*43)*.010*S.R*ph.trem;
   const lit=S.lit*on*ph.lit*(.93+.07*Math.sin(now*17)*Math.sin(now*7.7))*(calmF?1:.62+.38*flick);
   gl.disable(gl.BLEND);
   // 文字
   gl.bindFramebuffer(gl.FRAMEBUFFER,fM.f);gl.viewport(0,0,cw,ch);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendEquation(gl.MAX);gl.blendFunc(gl.ONE,gl.ONE);
   gl.useProgram(P.q.p);gl.uniform2f(P.q.u.res,cw/dpr,ch/dpr);gl.uniform1i(P.q.u.t,0);let any=0;for(const w of S.words){if(w.y>ch/dpr+40||w.y+w.h<-40||!w.tex)continue;any=1;bind(0,w.tex);gl.uniform4f(P.q.u.r,w.x,w.y,w.w,w.h);gl.uniform1f(P.q.u.k,w.k==null?1:w.k);full()}
   gl.blendEquation(gl.FUNC_ADD);bind(0,fM.t);gl.generateMipmap(gl.TEXTURE_2D);
   // 光るもの
   gl.bindFramebuffer(gl.FRAMEBUFFER,fE.f);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.blendFunc(gl.ONE,gl.ONE);
   if(on>.01){gl.useProgram(P.b.p);const r=S.R*2.2;gl.uniform4f(P.b.u.r,x-r,y-r,r*2,r*2);gl.uniform2f(P.b.u.res,cw/dpr,ch/dpr);gl.uniform1f(P.b.u.now,now);gl.uniform1f(P.b.u.heat,heat);gl.uniform1f(P.b.u.tr,ph.trem*S.tremMul);full()}
   if(hi>=0){gl.bindBuffer(gl.ARRAY_BUFFER,ib);if(wrap)gl.bufferSubData(gl.ARRAY_BUFFER,0,buf);else gl.bufferSubData(gl.ARRAY_BUFFER,lo*48,buf,lo*ST,(hi-lo+1)*ST);lo=1e9;hi=-1;wrap=false}
   gl.useProgram(P.s.p);gl.uniform2f(P.s.u.res,cw/dpr,ch/dpr);gl.uniform2f(P.s.u.ball,x,y);gl.uniform1f(P.s.u.R,S.R);gl.uniform1f(P.s.u.now,now);gl.bindVertexArray(vs);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,CAP);
   gl.disable(gl.BLEND);
   // にじみ
   gl.useProgram(P.d.p);gl.uniform1i(P.d.u.t,0);let src=fE;for(const m of mips){gl.bindFramebuffer(gl.FRAMEBUFFER,m.f);gl.viewport(0,0,m.w,m.h);bind(0,src.t);gl.uniform2f(P.d.u.px,1/src.w,1/src.h);full();src=m}
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.useProgram(P.u.p);gl.uniform1i(P.u.u.t,0);
   for(let i=mips.length-1;i>0;i--){const a=mips[i],b=mips[i-1];gl.bindFramebuffer(gl.FRAMEBUFFER,b.f);gl.viewport(0,0,b.w,b.h);bind(0,a.t);gl.uniform2f(P.u.u.px,1/a.w,1/a.h);gl.uniform1f(P.u.u.k,.92);full()}
   gl.disable(gl.BLEND);
   // 仕上げ
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cw,ch);const c=P.c,u=c.u;gl.useProgram(c.p);bind(0,fE.t);bind(1,mips[0].t);bind(2,mips[4].t);bind(3,fM.t);bind(4,W);
   gl.uniform1i(u.E,0);gl.uniform1i(u.B,1);gl.uniform1i(u.I,2);gl.uniform1i(u.M,3);gl.uniform1i(u.W,4);
   gl.uniform2f(u.res,cw/dpr,ch/dpr);gl.uniform2f(u.ball,x,y);gl.uniform2f(u.anc,S.ax,S.ay);gl.uniform2f(u.ce0,(S.cx==null?S.x:S.cx)+jx,S.cy==null?S.y:S.cy);gl.uniform2f(u.bend,S.bx,S.by);gl.uniform1f(u.R,S.R);gl.uniform1f(u.now,now%1000);gl.uniform1f(u.scr,S.scroll);gl.uniform1f(u.lit,lit);gl.uniform1f(u.H,S.H);gl.uniform1f(u.hl,S.hl);gl.uniform1f(u.amb,S.amb);gl.uniform1f(u.dpr,dpr);gl.uniform1f(u.clipT,S.clip);gl.uniform1f(u.drip,S.drip||0);gl.uniform1f(u.burn,S.burn);gl.uniform2f(u.burnC,S.burnX,S.burnY);gl.uniform1f(u.cordK,S.cord);gl.uniform1f(u.smk,S.smoke*on);gl.uniform3fv(u.wallC,S.wall);gl.uniform3fv(u.inkC,S.ink);gl.uniform3fv(u.ambC,S.ambC);full();
   api.light=lit*flick;return now}};
 return api};
})();
