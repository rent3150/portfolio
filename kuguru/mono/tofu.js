/* 2026-12-26-kado/tofu.js の写し。背景が透けるように tools/utsusu.py で変えた物 */
// 豆腐を描く自作の道具（WebGL2 だけで動く。部品は使わない）
// 長さの単位は 1 = およそ1cm。豆腐は 横16 × 奥8 × 高さ4。x方向に7か所、z方向に3か所まで切れる
window.Tofu = function (cv, dry) {
  const gl = cv.getContext('webgl2', { antialias: false, alpha: true, powerPreference: 'high-performance' });
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) return null;
  const NX = 8, NZ = 4, BX = 8, BZ = 4, NB = 12;
  const S = {
    H: 4, dep: .55, fill: 0, lev: .40, gx: new Float32Array(NX - 1), gz: new Float32Array(NZ - 1),
    h: new Float32Array(NX * NZ).fill(4), sx: new Float32Array(NX * NZ), sz: new Float32Array(NX * NZ), kind: new Float32Array(NX * NZ), lift: new Float32Array(NX * NZ),
    yaw: 0, pitch: 1.5, dist: 60, fov: 18, roll: 0, tx: 0, ty: 0, tz: 0, ox: 0, oy: 0,
    sun: [-.55, .62, -.42], win: [-7.6, -7.0, 4.6, 4.4], negi: 0, negiY: 0, noren: 0, ground: [.155, .52, .76], keep: 99, poke: [0, 0, 0, 2.4], decal: null, wet: 1, bites: [], knife: [0, 9, 0, 0], water: 0, time: 0, yt: 0, glyph: 1, scale: 1, sharp: 0
  };

  const HEAD = `#version 300 es
precision highp float;precision highp sampler2D;`;
  const VS = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
  const FS = HEAD + `
uniform vec2 uR,uJ,uOff;uniform mat3 uM;uniform vec3 uO,uSun,uGr;uniform float uF,uH,uDep,uFill,uLev,uNegi,uNegiY,uVar,uGl,uNor,uT;
uniform sampler2D uG,uL,uC,uK;uniform vec4 uBt[${NB}];uniform int uNb;uniform vec2 uNP;uniform vec4 uWin,uKn,uPk,uDa,uDb;uniform vec2 uDc;uniform vec3 uDk;uniform float uGw,uTp,uPo,uKe,uJt;uniform sampler2D uD;uniform float uWat,uYT;
out vec4 o;
const float RAD=.085;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float h3(vec3 p){p=fract(p*.3183099+vec3(.1,.2,.3));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec4 LX(float x){return texelFetch(uL,ivec2(int(clamp((x+20.)*51.2,0.,2047.)),0),0);}
vec4 LZ(float x){return texelFetch(uL,ivec2(int(clamp((x+20.)*51.2,0.,2047.)),1),0);}
float smax(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return max(a,b)+h*h*k*.25;}
vec4 gW;
struct Hit{vec4 a,b,c,k;vec3 q;float d;vec2 t;};
// いちばん近い一切れの箱。q は一切れの中の座標、t は切る前の豆腐での場所
float boxd(vec3 p,out Hit s){
  s.a=LX(p.x);s.b=LZ(p.z);ivec2 id=ivec2(int(s.a.w),int(s.b.w));s.c=texelFetch(uC,id,0);s.k=texelFetch(uK,id,0);
  vec3 q=vec3(p.x-s.a.x,p.y-s.k.y,p.z-s.b.x);float y=clamp(q.y/s.c.x,0.,1.2);q.xz-=s.c.yz*y*(.35+.65*y);
  s.t=q.xz+vec2(s.a.y,s.b.y);if(uPk.z!=0.){vec2 k=s.t-uPk.xy;q.y+=uPk.z*exp(-dot(k,k)/uPk.w)*smoothstep(.0,1.,q.y/s.c.x);}s.q=q;{vec2 c=vec2(fract(s.a.w),fract(s.b.w))*16.,l=p.xz-vec2(s.a.x,s.b.x);gW=vec4(c-l,c+l);}
  vec3 e=vec3(s.a.z,s.c.x*.5,s.b.z)-RAD;vec3 w=abs(q-vec3(0.,s.c.x*.5,0.))-e;
  return length(max(w,0.))+min(max(w.x,max(w.y,w.z)),0.)-RAD;}
vec2 gly(vec2 t){return texture(uG,t*vec2(.0625,.125)+.5).rg;}
vec2 gln(vec2 t){return texture(uG,t*vec2(.0625,.125)+.5).ba;}
float bites(vec3 p,float d){for(int i=0;i<uNb;i++){vec4 b=uBt[i];if(b.w<=0.)continue;vec3 q=(p-b.xyz)/vec3(1.18,1.,1.);float e=b.w-length(q);if(abs(e)<.5)e+=(ns(p*1.9)-.5)*.16+(ns(p*5.3)-.5)*.05;d=smax(d,e,.10);}return d;}
float tofu(vec3 p,out Hit s){
  float d=boxd(p,s);
  if(uGl>.5&&d<.8){float top=s.c.x;if(s.q.y>top-1.2){vec2 g=gly(s.t);d=smax(d,-max(g.x,top-uDep*uGl-s.q.y),.09);}}
  if(uNb>0){d=bites(p,d);if(uKe<30.)d=smax(d,length((p-vec3(8.,2.,4.))*vec3(.92,1.,1.08))-uKe,.25);}
  return d;}
float soy(vec3 p,Hit s){
  if(uFill<=0.||uGl<.5)return 1e3;vec2 g=gly(s.t);float f=smoothstep(0.,.07,uFill*1.1-g.y);if(f<=0.)return 1e3;
  float top=s.c.x-uDep+uLev*f+.05*exp(min(g.x,0.)*9.)*f;
  vec2 w=abs(s.q.xz)-vec2(s.a.z,s.b.z)+.02;float d=max(max(g.x-.015,s.q.y-top),max(max(w.x,w.y),s.c.x-uDep-.1-s.q.y));if(uNb>0){d=bites(p,d);if(uKe<30.)d=max(d,length((p-vec3(8.,2.,4.))*vec3(.92,1.,1.08))-uKe);}return d;}
// 包丁（uKn: 場所, 刃先の高さ, 向き0/1, 出す）
float knife(vec3 p){if(uKn.w<.5)return 1e3;vec3 q=uKn.z<.5?p:vec3(p.z,p.y,-p.x);q.x-=uKn.x;q.y-=uKn.y;
  float th=.012+.028*clamp(q.y/1.6,0.,1.);float bl=max(abs(q.x)-th,max(-q.y-.018*max(q.z-5.,0.)*max(q.z-5.,0.)*.2,q.y-5.4));bl=max(bl,abs(q.z+1.)-11.5);
  vec3 h=q-vec3(0.,4.6,13.6);vec3 w=abs(h)-vec3(.34,.62,4.2)+.25;float ha=length(max(w,0.))+min(max(w.x,max(w.y,w.z)),0.)-.25;return min(bl,ha);}
// 刻みねぎ（切れ目の交差点に立つ）
float negi(vec3 p,Hit s,out float g){
  float cx=fract(s.a.w)*16.,cz=fract(s.b.w)*16.;vec2 l=p.xz-vec2(s.a.x,s.b.x);vec2 sg=vec2(l.x<0.?-1.:1.,l.y<0.?-1.:1.);
  vec2 cid=vec2(floor(s.a.w),floor(s.b.w))+max(sg,0.);float r=h1(cid+3.7);g=r;
  if(r<1.-uNegi)return 1e3;
  vec2 c=l-sg*vec2(cx,cz);float hh=.5+1.25*h1(cid+9.1)*h1(cid+2.2)+.35*h1(cid+9.1),rr=.17+.17*h1(cid+5.3);float y=p.y-uNegiY*(1.+2.*r)-hh*.5;
  float ang=h1(cid)*6.28;vec2 di=vec2(cos(ang),sin(ang));c+=di*.13*p.y;float yy=y+dot(c,di)*.34*step(0.,y);
  vec2 cc=c*mat2(.95,.31,-.31,.95)*vec2(1.,1.16);float l0=length(cc);
  vec2 w=abs(vec2(l0-rr,yy))-vec2(.022,hh*.5-.02);float d=length(max(w,0.))+min(max(w.x,w.y),0.)-.020;
  l0=length(cc-di.yx*.025);w=abs(vec2(l0-rr*.60,yy+.04))-vec2(.016,hh*.5-.02);d=min(d,length(max(w,0.))+min(max(w.x,w.y),0.)-.016);return d*.9;}
float noren(vec3 p){ // 店ののれん（三丁目の角の一切れの、手前の面）
  if(uNor<=0.)return 1e3;vec3 q=p-vec3(uNP.x,1.62-.5*(1.-uNor),uNP.y);q.z-=.05*sin(q.x*9.)*smoothstep(.5,-.5,q.y)+.05;
  float d=max(max(abs(q.x)-.78,abs(q.y)-.42*uNor),abs(q.z)-.02);float sl=max(.018-abs(abs(q.x)-.26),q.y-.18);return max(d,sl);}
vec2 map(vec3 p){Hit s;float d=tofu(p,s);vec2 r=vec2(d,1.);
  float e=soy(p,s);if(e<r.x)r=vec2(e,2.);
  if(uNegi>0.){float g;e=negi(p,s,g);if(e<r.x)r=vec2(e,4.);}
  e=noren(p);if(e<r.x)r=vec2(e,5.);
  e=knife(p);if(e<r.x)r=vec2(e,6.);
  return r;}
float wall(vec3 d){vec2 a=vec2(d.x>0.?gW.x:gW.z,d.z>0.?gW.y:gW.w)/max(abs(d.xz),1e-4);return max(min(a.x,a.y),0.)+.012;}
float mapd(vec3 p){return map(p).x;}
vec3 nor(vec3 p,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*mapd(p+k.xyy*e)+k.yyx*mapd(p+k.yyx*e)+k.yxy*mapd(p+k.yxy*e)+k.xxx*mapd(p+k.xxx*e));}
float shadow(vec3 p,vec3 l){float r=1.,t=.05,jj=uJt>1.5?fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+uJt*1.7)*43758.5453):.5;for(int i=0;i<36;i++){float y=p.y+l.y*t;if(y>uYT)break;float h=mapd(p+l*t);r=min(r,9.*h/t);if(r<.004)break;t+=min(clamp(h,.035,.9)*(.62+.76*jj),wall(l)+.10*jj*step(1.5,uJt));}r=clamp(r,0.,1.);return r*r*(3.-2.*r);}
float occ(vec3 p,vec3 n){float a=0.,w=1.;for(int i=1;i<5;i++){float h=.09*float(i*i);a+=w*max(h-mapd(p+n*h),0.);w*=.55;}return exp(-a*.95);}
vec3 env(vec3 p,vec3 d,float soft){ // 朝の台所。頭の上に桟のある窓。場所によって映る所が変わる
  vec3 c=mix(vec3(.50,.66,.76),vec3(.36,.52,.64),clamp(d.y,0.,1.));
  if(d.y>.02){vec2 w=p.xz+d.xz/d.y*(15.-p.y)-uWin.xy;w=mat2(.94,-.34,.34,.94)*w;float e=.05+soft*(1.+.05*length(d.xz/d.y)*15.);
    vec2 a=abs(w),b=smoothstep(uWin.zw+e,uWin.zw-e,a);vec2 q=vec2(w.x*3./(2.*uWin.z)+1.5,w.y*2./(2.*uWin.w)+1.),m=abs(fract(q+.5)-.5)/vec2(3./(2.*uWin.z),2./(2.*uWin.w));
    float bar=smoothstep(.16,.16+e*1.5,m.x)*smoothstep(.16,.16+e*1.5,m.y);c+=vec3(8.6,8.4,7.9)*b.x*b.y*mix(bar,.85,clamp(soft*.9,0.,1.))*(.16+.84*smoothstep(-uWin.w*.9,uWin.w*1.1,-w.y+w.x*.35));}
  return c;}
bool march(vec3 ro,vec3 rd,float t0,float t1,int n,out float t,out float m){t=t0;m=0.;
  for(int i=0;i<n;i++){vec2 h=map(ro+rd*t);if(h.x<.0007*t*.06+.0012){m=h.y;return true;}t+=min(h.x*.94,wall(rd));if(t>t1)break;}return false;}
float thick(vec3 q,vec3 e,vec3 l){vec3 k=(sign(l)*e-q)/l;return max(min(k.x,min(k.y,k.z)),0.);}
vec3 shadeTofu(vec3 p,vec3 n,vec3 rd,Hit s,float sh,float ao,float fine){
  float age=s.k.x; // 0 豆腐 1 厚揚げ
  vec3 alb=mix(vec3(.930,.912,.862),vec3(.70,.37,.10)*(.7+.6*ns(p*2.3)),age);
  float a=ns(p*5.),b=ns(p*19.);
  vec3 g=vec3(ns(p*1.3+3.),ns(p*1.3+17.),ns(p*1.3+31.))-.5;vec3 n2=normalize(n+g*.05+(vec3(ns(p*27.),ns(p*27.+7.),ns(p*27.+13.))-.5)*.035*fine);
  alb*=1.-.022*a-.05*smoothstep(.80,.94,b)*fine;
  vec3 L=normalize(uSun);float nl=dot(n2,L);
  vec3 q=s.q-vec3(0.,s.c.x*.5,0.);float th=thick(q,vec3(s.a.z,s.c.x*.5,s.b.z)+.02,L);
  vec3 sss=vec3(1.,.90,.70)*exp(-th*vec3(.42,.62,.95))*.62*(1.-age);
  float w=clamp((nl+.22)/1.22,0.,1.);
  vec3 sun=vec3(1.30,1.22,1.08)*w*mix(sh,1.,.05);
  vec3 sky=mix(vec3(.42,.60,.76),vec3(.60,.72,.84),n.y*.5+.5)*mix(ao,1.,.15);
  vec3 bounce=uGr*.85*clamp(.5-n.y,0.,1.)*exp(-max(p.y,0.)*.42)*mix(ao,1.,.3);
  vec3 c=alb*(sun*.70+sky*.44+sss*(1.-sh*max(nl,0.)*.75)*ao+bounce);
  vec3 r=reflect(rd,n2);float f=.026+.60*pow(1.-max(dot(n2,-rd),0.),5.);
  c+=env(p,r,.55)*f*.62*ao*(1.-age*.6);
  return c;}
vec3 shadeSoy(vec3 p,vec3 rd,Hit s,float sh){
  vec2 g=gly(s.t),dg=gln(s.t);vec3 n=normalize(vec3(ns(vec3(s.t*.7,1.))-.5,40.,ns(vec3(s.t*.7+9.,1.))-.5));
  n=normalize(n-vec3(dg.x,0.,dg.y)*exp(min(g.x,0.)*7.)*.62);
  float edge=exp(g.x*9.);vec3 body=mix(vec3(.0085,.0032,.0020),vec3(.16,.036,.006),edge*edge*.9)*(.45+.7*sh);
  vec3 r=reflect(rd,n);float f=.030+.97*pow(1.-max(dot(n,-rd),0.),5.);vec3 e=env(p,r,.02);return body+(max(e-1.2,0.)*1.7+min(e,1.2)*.22)*f;}
void main(){
  vec2 uv=(gl_FragCoord.xy+uJ-uR*.5)/uR.y+uOff;vec3 rd=uM*normalize(vec3(uv,uF)),ro=uO;vec3 L=normalize(uSun);
  float ymax=uYT+.2;float t0=rd.y<0.?max((ymax-ro.y)/rd.y,0.):0.;float tg=rd.y<0.?-ro.y/rd.y:1e4;
  float t,m;vec3 c=vec3(0.);float al=0.;bool hit=march(ro,rd,t0,tg,96,t,m);
  if(hit){al=1.;vec3 p=ro+rd*t;Hit s;float d=boxd(p,s);
    if(m>5.5){vec3 n=nor(p,.004);vec3 q=uKn.z<.5?p:vec3(p.z,p.y,-p.x);if(q.z>10.6){c=vec3(.33,.17,.07)*(.8+.5*ns(q*vec3(6.,6.,.7)))*(vec3(1.3,1.2,1.1)*max(dot(n,L),0.)+vec3(.5,.6,.7)*.7);}else{n=normalize(n+vec3(0.,(ns(vec3(q.y*40.,q.z*.4,1.))-.5)*.10,0.));vec3 rr=reflect(rd,n);float lo=q.y-uKn.y;c=mix(vec3(.27,.33,.38),vec3(.62,.70,.74),smoothstep(-9.,8.,q.z+lo*1.6+ns(vec3(q.z*.35,lo*.5,2.))*5.));c=mix(c,vec3(.84,.89,.91),smoothstep(.62,.50,lo+.05*sin(q.z*1.4)+.03*sin(q.z*3.7))*.7);c*=mix(.82,1.,shadow(p+n*.03,L));c+=min(env(p,rr,.5),vec3(4.))*.06;}}
    else if(m<1.5||m>4.5){vec3 n=nor(p,.006);float sh=shadow(p+n*.02,L),ao=occ(p,n);
      if(m>4.5){vec2 u=vec2(p.x-uNP.x,p.y-1.62);vec3 ink=vec3(.035,.10,.30);vec2 gq=vec2(u.x/1.42,-(u.y+.03)/.71);vec2 tq=gq+.5;if(uPo>.5){float sg=gq.x<0.?-1.:1.;tq=vec2(.5+(sg<0.?-.198:.222)+gq.y/.66*.35,.5-(gq.x-sg*.165)/.33*.70);}float wr=smoothstep(.01,-.01,texture(uG,tq).r);if(abs(gq.x)>.5||abs(gq.y)>.5)wr=0.;ink=mix(ink,vec3(.93),wr);c=ink*(vec3(1.3,1.22,1.1)*max(dot(n,L)*.8+.2,0.)*sh+vec3(.55,.66,.76)*ao*.8);}
      else c=shadeTofu(p,n,rd,s,sh,ao,smoothstep(60.,18.,t*(18./(uF*7.))));}
    else if(m<2.5){float sh=shadow(p+vec3(0,.03,0),L);c=shadeSoy(p,rd,s,sh);}
    else{vec3 n=nor(p,.004);float g;negi(p,s,g);float sh=shadow(p+n*.02,L),ao=occ(p,n);
      float cx=fract(s.a.w)*16.,cz=fract(s.b.w)*16.;vec2 l=p.xz-vec2(s.a.x,s.b.x);l-=sign(l)*vec2(cx,cz);
      vec3 gr=mix(vec3(.10,.34,.035),vec3(.42,.68,.16),h1(vec2(g,3.)));float hh=h1(vec2(g*7.,1.));gr=mix(vec3(.055,.27,.020),vec3(.20,.46,.055),hh);gr*=.80+.40*ns(vec3(atan(l.x,l.y)*9.,p.y*.7,g*9.));gr=mix(gr,vec3(.62,.80,.40),smoothstep(.55,-.05,p.y-uNegiY)*.55);gr=mix(gr,vec3(.70,.86,.42),smoothstep(.4,.95,n.y)*.8);
      c=gr*(vec3(1.32,1.24,1.1)*(max(dot(n,L),0.)*.8+.22)*mix(.25,1.,sh)+vec3(.55,.66,.76)*ao*.7)+env(p,reflect(rd,n),.4)*.05;}
  }else if(uF<0.){
    vec3 p=ro+rd*tg;vec3 n=vec3(0,1,0);float sh=shadow(p+n*.01,L),ao=occ(p,n);
    n=normalize(n+vec3(ns(p*1.1)-.5,0.,ns(p*1.1+5.)-.5)*.0025);
    vec3 r=reflect(rd,n);float f=.03+.75*pow(1.-max(dot(n,-rd),0.),5.);
    vec3 gr=uGr;if(uDc.x>.003){vec2 k=p.xz-uDa.xy;float ca=cos(uDa.w),sa=sin(uDa.w);k=vec2(ca*k.x-sa*k.y,sa*k.x+ca*k.y)/vec2(uDa.z,uDc.y);if(abs(k.x)<.992&&abs(k.y)<.985)gr=mix(gr,uDk,textureLod(uD,mix(uDb.xy,uDb.zw,k*.5+.5),log2(max(1.,uTp*tg/(uF*uR.y)))).r*uDc.x);}
    c=gr*(vec3(1.30,1.22,1.08)*L.y*sh*.80+vec3(.50,.64,.78)*ao*.52);
    // 豆腐を通りぬけた光で、影の中がすこし明るい
    c+=gr*vec3(1.,.95,.85)*(1.-sh)*.05;
    float tr,mr;vec3 rc=env(p,r,.25);if(march(p,r,.03,14.,26,tr,mr)){vec3 pp=p+r*tr;Hit s;boxd(pp,s);vec3 e=vec3(.8,.79,.75);if(mr>1.5&&mr<2.5)e=vec3(.03);if(mr>3.5&&mr<4.5)e=vec3(.3,.5,.12);if(mr>4.5)e=vec3(.05,.12,.33);rc=mix(e,e*vec3(.8,.9,1.),.5);}
    c=mix(c,min(rc,vec3(3.)),f*uGw);
  }
  if(uWat>.01&&rd.y<0.){float tw=(uWat-ro.y)/rd.y;float te=hit?t:tg;if(te>tw){vec3 p=ro+rd*tw;float de=(te-tw);
    vec3 n=normalize(vec3(ns(vec3(p.xz*.9,uT*.5))-.5,16.,ns(vec3(p.xz*.9+7.,uT*.5))-.5));
    vec3 tint=exp(-de*vec3(.34,.105,.055));c=c*tint*vec3(.93,.98,1.)+vec3(.06,.44,.70)*(1.-tint)*.62;
    vec3 r=reflect(rd,n);float f=.02+.9*pow(1.-max(dot(n,-rd),0.),5.);vec3 rc=env(p,r,.10);float tr,mr;if(march(p,r,.03,12.,30,tr,mr)&&mr<1.5){vec3 pp=p+r*tr;rc=vec3(.80,.86,.88);}
    c+=min(rc,vec3(7.))*f*1.05;Hit s;float ds=tofu(p,s);c=mix(c,vec3(.97,1.,1.),smoothstep(.10,.0,ds)*.75);}}
  o=vec4(c,al);}`;
  const ACC = HEAD + `uniform sampler2D uA,uB;uniform float uK;out vec4 o;void main(){ivec2 p=ivec2(gl_FragCoord.xy);o=mix(texelFetch(uB,p,0),texelFetch(uA,p,0),uK);}`;
  const OUT = HEAD + `uniform sampler2D uA;uniform vec2 uR;uniform float uX;out vec4 o;
vec3 tm(vec3 c){c=max(c,0.)*1.06;vec3 a=mix(c,1.-exp(-(c-.55)/.45)*.45,step(.55,c));return pow(clamp(a,0.,1.),vec3(1./2.2));}
vec4 at(vec2 p){vec4 q=texture(uA,p/uR);return vec4(tm(q.rgb/max(q.a,.002))*q.a,q.a);}float lu(vec4 c){return dot(c.rgb,vec3(.299,.587,.114))*.5+c.a*.5;}
void main(){vec2 p=gl_FragCoord.xy;vec4 c=at(p);
  if(uX>.5){float a=lu(at(p+vec2(-1,-1))),b=lu(at(p+vec2(1,-1))),d=lu(at(p+vec2(-1,1))),e=lu(at(p+vec2(1,1))),m=lu(c);float lo=min(m,min(min(a,b),min(d,e))),hi=max(m,max(max(a,b),max(d,e)));
    if(hi-lo>.035){vec2 r=vec2(-((a+b)-(d+e)),(a+d)-(b+e));float q=max((a+b+d+e)*.03125,.0078);r=clamp(r/(min(abs(r.x),abs(r.y))+q),-8.,8.);vec4 A=.5*(at(p+r*(1./3.-.5))+at(p+r*(2./3.-.5))),B=A*.5+.25*(at(p-r*.5)+at(p+r*.5));float l=lu(B);c=(l<lo||l>hi)?A:B;}}
  o=c;}`;

  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x };
  const WM = cv._w || (cv._w = new Map()), prog = f => { let p = WM.get(f); if (!p) { p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); WM.set(f, p) } if (dry) return { p, u: {} }; if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const k = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[k] = gl.getUniformLocation(p, k) } return { p, u } };
  const P = prog(window.TofuHook ? window.TofuHook(FS) : FS), A = prog(ACC), O = prog(OUT); if (dry) return () => dekita(gl, WM);
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = (w, h, f, d, lin) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, f, w, h, 0, gl.RGBA, gl.FLOAT, d); const l = lin ? gl.LINEAR : gl.NEAREST; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, l); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, l); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t };
  const fbo = t => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return f };
  const lut = new Float32Array(2048 * 2 * 4), tL = tex(2048, 2, gl.RGBA32F, lut), cel = new Float32Array(NX * NZ * 4), tC = tex(NX, NZ, gl.RGBA32F, cel), kin = new Float32Array(NX * NZ * 4), tK = tex(NX, NZ, gl.RGBA32F, kin);
  let tG = tex(1, 1, gl.RGBA16F, new Float32Array([9, 9, 0, 0]), 1);
  let tD = null, dW = 1, dH = 1;
  // 地面の文字：canvas の白黒をそのまま使う
  function words(c) { tD = tD || gl.createTexture(); dW = c.width; dH = c.height; gl.bindTexture(gl.TEXTURE_2D, tD); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); key = '' }
  let W = 0, H = 0, T = [], B = [], n = 0, key = '';
  function size(w, h) { w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h)); if (w === W && h === H) return; W = w; H = h; cv.width = w; cv.height = h; T.forEach(t => gl.deleteTexture(t)); B.forEach(b => gl.deleteFramebuffer(b)); T = [0, 1, 2].map(() => tex(w, h, gl.RGBA16F, null, 1)); B = T.map(fbo); n = 0; key = '' }

  // 店名の型：文字の縁までの距離と、醤油が流れて届く順番を作る
  function edt(f, w, h) { const INF = 1e12, d = new Float64Array(Math.max(w, h)), v = new Int32Array(Math.max(w, h)), z = new Float64Array(Math.max(w, h) + 1); const g = new Float64Array(Math.max(w, h)); const one = m => { let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF; for (let q = 1; q < m; q++) { let s; do { const r = v[k]; s = ((g[q] + q * q) - (g[r] + r * r)) / (2 * q - 2 * r) } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF } k = 0; for (let q = 0; q < m; q++) { while (z[k + 1] < q) k++; const r = v[k]; d[q] = (q - r) * (q - r) + g[r] } }; for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++)g[y] = f[y * w + x]; one(h); for (let y = 0; y < h; y++)f[y * w + x] = d[y] } for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++)g[x] = f[y * w + x]; one(w); for (let x = 0; x < w; x++)f[y * w + x] = d[x] } return f }
  function glyph(draw) {
    const w = 832, h = 416, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; draw(x, w, h);
    const im = x.getImageData(0, 0, w, h).data, N = w * h, a = new Float64Array(N), b = new Float64Array(N), m = new Uint8Array(N);
    for (let i = 0; i < N; i++) { const v = im[i * 4 + 3] / 255; m[i] = v > .5 ? 1 : 0; a[i] = v >= 1 ? 0 : v <= 0 ? 1e12 : Math.pow(Math.max(0, .5 - v), 2); b[i] = v <= 0 ? 0 : v >= 1 ? 1e12 : Math.pow(Math.max(0, v - .5), 2) }
    edt(a, w, h); edt(b, w, h);
    const fl = new Float32Array(N).fill(-1), comps = []; for (let i = 0; i < N; i++)if (m[i] && fl[i] < 0) { let q = [i]; fl[i] = 0; const all = [i]; while (q.length) { const r = []; for (const j of q) for (const k of [j - 1, j + 1, j - w, j + w]) if (k >= 0 && k < N && m[k] && fl[k] < 0) { fl[k] = 0; r.push(k); all.push(k) } q = r } comps.push(all) }
    // 画ごとに、いちばん左上から流しこむ
    comps.forEach((all, ci) => { let s = all[0], best = 1e9; for (const j of all) { const e = (j % w) + (j / w | 0) * 1.3 - Math.sqrt(b[j]) * 2; if (e < best) { best = e; s = j } } for (const j of all) fl[j] = -1; let q = [s], d = 0, mx = 1; fl[s] = 0; while (q.length) { const r = []; d++; for (const j of q) for (const k of [j - 1, j + 1, j - w, j + w]) if (k >= 0 && k < N && m[k] && fl[k] < 0) { fl[k] = d; r.push(k) } q = r } mx = d; const o = (s % w) / w * .45, sp = .5; for (const j of all) fl[j] = o + (Math.max(0, fl[j]) / Math.max(mx, 390)) * sp });
    // 外側へにじませて、端で値が飛ばないようにする
    for (let k = 0; k < 9; k++) { const c2 = fl.slice(); for (let y = 1; y < h - 1; y++)for (let X = 1; X < w - 1; X++) { const i = y * w + X; if (c2[i] < 0) { let v = -1; for (const j of [i - 1, i + 1, i - w, i + w]) if (c2[j] >= 0) v = Math.max(v, c2[j]); if (v >= 0) fl[i] = v } } }
    const D = new Float32Array(N * 4), k = 16 / w; let s0 = new Float32Array(N); for (let i = 0; i < N; i++)s0[i] = (Math.sqrt(a[i]) - Math.sqrt(b[i])) * k; let sd;
    const blur = (R) => { const o = new Float32Array(N); for (let y = 0; y < h; y++) { let s = 0; for (let X = -R; X <= R; X++)s += s0[y * w + Math.min(w - 1, Math.max(0, X))]; for (let X = 0; X < w; X++) { o[y * w + X] = s / (2 * R + 1); s += s0[y * w + Math.min(w - 1, X + R + 1)] - s0[y * w + Math.max(0, X - R)] } } const o2 = new Float32Array(N); for (let X = 0; X < w; X++) { let s = 0; for (let y = -R; y <= R; y++)s += o[Math.min(h - 1, Math.max(0, y)) * w + X]; for (let y = 0; y < h; y++) { o2[y * w + X] = s / (2 * R + 1); s += o[Math.min(h - 1, y + R + 1) * w + X] - o[Math.max(0, y - R) * w + X] } } s0 = o2 };
    const R = Math.round(w / 190); blur(2); blur(2); sd = s0.slice(); blur(R); blur(R); blur(R);
    for (let y = 0; y < h; y++)for (let X = 0; X < w; X++) { const i = y * w + X; D[i * 4] = sd[i]; D[i * 4 + 1] = fl[i] < 0 ? 9 : fl[i]; D[i * 4 + 2] = (s0[y * w + Math.min(w - 1, X + 1)] - s0[y * w + Math.max(0, X - 1)]) / (2 * k); D[i * 4 + 3] = (s0[Math.min(h - 1, y + 1) * w + X] - s0[Math.max(0, y - 1) * w + X]) / (2 * k) }
    gl.deleteTexture(tG); tG = tex(w, h, gl.RGBA16F, D, 1); key = ''
  }

  // 切れ目の開き具合から、一切れごとの場所の表を作る
  function pieces(g, N, half) { const u = half * 2 / N, out = []; let s = 0; const tot = g.reduce((a, b) => a + Math.max(0, b), 0); let off = -tot / 2, st = 0; for (let i = 0; i < N; i++) { const last = i === N - 1, cut = last || g[i] > .002; if (cut) { const a = -half + st * u, b = -half + (i + 1) * u; out.push({ c: (a + b) / 2 + off, t: (a + b) / 2, h: (b - a) / 2, id: st, n: i + 1 - st }); if (!last) off += Math.max(0, g[i]); st = i + 1 } } return out }
  let PX = [], PZ = [];
  function table() {
    PX = pieces(S.gx, NX, BX); PZ = pieces(S.gz, NZ, BZ);
    [PX, PZ].forEach((L, r) => { let k = 0; for (let i = 0; i < 2048; i++) { const x = (i + .5) / 51.2 - 20; while (k < L.length - 1 && x > ((L[k].c + L[k].h) + (L[k + 1].c - L[k + 1].h)) / 2) k++; const p = L[k], o = (r * 2048 + i) * 4; const right = x > p.c; const nb = L[right ? k + 1 : k - 1]; const ch = nb ? Math.abs(nb.c - p.c) - nb.h - p.h : .9; lut[o] = p.c; lut[o + 1] = p.t; lut[o + 2] = p.h; lut[o + 3] = p.id + Math.min(.99, (p.h + ch / 2) / 16) } });
    for (const z of PZ) for (const x of PX) { let hh = 0, a = 0, b = 0, k = 0, l = 0, c = 0; for (let j = z.id; j < z.id + z.n; j++)for (let i = x.id; i < x.id + x.n; i++) { const q = j * NX + i; hh += S.h[q]; a += S.sx[q]; b += S.sz[q]; k += S.kind[q]; l += S.lift[q]; c++ } const o = (z.id * NX + x.id) * 4; cel[o] = hh / c; cel[o + 1] = a / c; cel[o + 2] = b / c; kin[o] = k / c; kin[o + 1] = l / c }
    gl.bindTexture(gl.TEXTURE_2D, tL); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 2048, 2, gl.RGBA, gl.FLOAT, lut);
    gl.bindTexture(gl.TEXTURE_2D, tC); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, NX, NZ, gl.RGBA, gl.FLOAT, cel);
    gl.bindTexture(gl.TEXTURE_2D, tK); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, NX, NZ, gl.RGBA, gl.FLOAT, kin)
  }
  // 一切れの中央の場所（画面の外の計算にも使う）
  const place = (i, j) => { const x = PX.find(p => i >= p.id && i < p.id + p.n), z = PZ.find(p => j >= p.id && j < p.id + p.n); return x && z ? [x.c + ((i + .5) * 2 - 8 - x.t), z.c + ((j + .5) * 2 - 4 - z.t), x, z] : [0, 0] };

  // 切れ目 i の、いまの場所
  const cutAt = (z, i) => { const L = z ? PZ : PX, k = L.findIndex(p => i >= p.id && i < p.id + p.n); if (k < 0) return 0; const p = L[k]; if (i < p.id + p.n - 1) return p.c + ((i + 1) * 2 - (z ? BZ : BX) - p.t); const q = L[k + 1]; return q ? (p.c + p.h + q.c - q.h) / 2 : p.c + p.h };
  function cam() {
    const cp = Math.cos(S.pitch), sp = Math.sin(S.pitch), cy = Math.cos(S.yaw), sy = Math.sin(S.yaw);
    const o = [S.tx + sy * cp * S.dist, S.ty + sp * S.dist, S.tz + cy * cp * S.dist], f = [-sy * cp, -sp, -cy * cp];
    let r = [cy, 0, -sy], u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]]; const cr = Math.cos(S.roll), sr = Math.sin(S.roll);
    const r2 = r.map((v, i) => v * cr + u[i] * sr), u2 = u.map((v, i) => u[i] * cr - r[i] * sr); return { o, r: r2, u: u2, f, F: .5 / Math.tan(S.fov * Math.PI / 360) }
  }
  // 立体の場所 → 画面の割合（左上が0,0）
  function project(p) { const c = cam(), d = p.map((v, i) => v - c.o[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], z = dot(d, c.f); return [((dot(d, c.r) / z * c.F - S.ox) * H / W) + .5, .5 - (dot(d, c.u) / z * c.F - S.oy)] }
  // 画面の割合 → 高さ y の面での場所
  function pick(x, y, h) { const c = cam(), a = (x - .5) * W / H + S.ox, b = .5 - y + S.oy, d = [0, 1, 2].map(i => c.r[i] * a + c.u[i] * b + c.f[i] * c.F), t = (h - c.o[1]) / d[1]; return [c.o[0] + d[0] * t, c.o[2] + d[2] * t] }

  const use = (p, f, w, h) => { gl.useProgram(p.p); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, w, h) }, bind = (u, i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, i) };
  let cur = 1; const hal = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b) } return r };
  // 止まっている間は同じ場面を重ねて、縁をなめらかにする。32回重ねたら描くのをやめる
  function frame(t) {
    if (!W || gl.isContextLost()) return false;
    const k = [S.yaw, S.pitch, S.dist, S.fov, S.roll, S.tx, S.ty, S.tz, S.ox, S.oy, S.fill, S.lev, S.water, S.time, S.yt, ...S.knife, ...S.poke, S.wet, S.keep, ...(S.decal ? [S.decal.x, S.decal.z, S.decal.w, S.decal.a || 0, S.decal.o, ...S.decal.r, ...(S.decal.c || [])] : [0]), S.dep, S.negi, S.negiY, S.noren, S.glyph].map(v => v.toFixed(5)).join() + '|' + [S.gx, S.gz, S.h, S.sx, S.sz, S.kind, S.lift].map(a => { let s = 0; for (let i = 0; i < a.length; i++)s += a[i] * (i * 1.37 + 1); return s.toFixed(4) }).join() + '|' + S.bites.map(b => b.map(v => v.toFixed(3)).join()).join() + S.ground.join() + S.sun.join() + S.win.join();
    if (k !== key) { key = k; n = 0 } if (n >= 32) return false; n++;
    table(); const c = cam(); let hm = 0; for (let i = 0; i < S.h.length; i++)hm = Math.max(hm, S.h[i] + S.lift[i]); let va = 0; for (let i = 1; i < S.h.length; i++)va = Math.max(va, Math.abs(S.h[i] - S.h[0]), Math.abs(S.lift[i] - S.lift[0]));
    use(P, B[0], W, H); const u = P.u; gl.uniform2f(u.uR, W, H); gl.uniform2f(u.uJ, n > 1 ? hal(n, 2) - .5 : 0, n > 1 ? hal(n, 3) - .5 : 0); gl.uniform2f(u.uOff, S.ox, S.oy); gl.uniformMatrix3fv(u.uM, false, [...c.r, ...c.u, ...c.f]); gl.uniform3fv(u.uO, c.o); gl.uniform3fv(u.uSun, S.sun); gl.uniform3fv(u.uGr, S.ground); gl.uniform4fv(u.uWin, S.win);
    gl.uniform1f(u.uF, c.F); gl.uniform1f(u.uH, hm); gl.uniform1f(u.uDep, S.dep); gl.uniform1f(u.uFill, S.fill); gl.uniform1f(u.uLev, S.lev); gl.uniform1f(u.uNegi, S.negi); gl.uniform1f(u.uNegiY, S.negiY); gl.uniform1f(u.uVar, va > .02 ? 1 : 0); gl.uniform1f(u.uGl, S.glyph); gl.uniform1f(u.uNor, S.noren); gl.uniform1f(u.uT, S.time); gl.uniform4fv(u.uKn, S.knife); gl.uniform1f(u.uWat, S.water); gl.uniform1f(u.uYT, S.yt || (S.knife[3] ? Math.max(hm, S.knife[1] + 5.6) : S.negi > 0 ? Math.max(hm, S.negiY * 3 + 1.2) : hm) + .3);
    const q = place(NX - 1, NZ - 1); gl.uniform2f(u.uNP, q[0], q[1] + 1); const bt = new Float32Array(NB * 4); S.bites.slice(0, NB).forEach((b, i) => bt.set(b, i * 4)); gl.uniform4fv(u.uBt, bt); gl.uniform1i(u.uNb, Math.min(NB, S.bites.length));
    bind(u.uG, 0, tG); bind(u.uL, 1, tL); bind(u.uC, 2, tC); bind(u.uK, 3, tK); gl.uniform4fv(u.uPk, S.poke); gl.uniform1f(u.uGw, S.wet); gl.uniform1f(u.uKe, S.keep); gl.uniform1f(u.uJt, n); gl.uniform1f(u.uPo, S.port ? 1 : 0); const D = S.decal; if (D && tD) { bind(u.uD, 4, tD); gl.uniform4f(u.uDa, D.x, D.z, D.w, D.a || 0); gl.uniform4fv(u.uDb, D.r); gl.uniform2f(u.uDc, D.o, D.w * (D.r[3] - D.r[1]) * dH / ((D.r[2] - D.r[0]) * dW)); gl.uniform1f(u.uTp, (D.r[2] - D.r[0]) * dW / (2 * D.w)); gl.uniform3fv(u.uDk, D.c || [.95, .97, .96]) } else gl.uniform2f(u.uDc, 0, 1); gl.drawArrays(gl.TRIANGLES, 0, 3);
    const nx = cur === 1 ? 2 : 1; use(A, B[nx], W, H); bind(A.u.uA, 0, T[0]); bind(A.u.uB, 1, T[cur]); gl.uniform1f(A.u.uK, 1 / n); gl.drawArrays(gl.TRIANGLES, 0, 3); cur = nx;
    use(O, null, W, H); bind(O.u.uA, 0, T[cur]); gl.uniform2f(O.u.uR, W, H); gl.uniform1f(O.u.uX, n < 6 ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3); return true
  }
  return { S, size, glyph, words, cutAt, main: P.p, frame, project, pick, place, NX, NZ, table, gl, get n() { return n } }
};
