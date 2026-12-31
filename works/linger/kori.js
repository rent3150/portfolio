// 透明な氷。光の線を1本ずつ曲げて、うしろの大きな字をゆがめて見せる（WebGL 1、外部の部品なし）
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS=`precision highp float;
uniform vec2 uRes;uniform sampler2D uTex;uniform float uT,uRnd,uSph,uSphR,uSplit,uCut,uCutY,uDrop,uCloud,uTop,uLevel,uRip,uBound,uOn,uCrack;
uniform mat3 uR;uniform vec3 uPos,uHalf,uBgA,uBgB,uInkA,uInkB;uniform vec2 uRipC;
const float D=5.,B=1.05;
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float ami(vec2 p,float t){ // 水ごしの光の網
 vec2 q=p;float s=0.;for(int i=0;i<3;i++){float k=float(i);q+=.55*vec2(sin(q.y*1.7+t*.31+k*1.9),cos(q.x*1.5-t*.27+k*2.3));s+=1./(.35+abs(sin(q.x*1.6+k)+cos(q.y*1.8-k)));}
 return s/3.;}
float bx(vec3 p,vec3 h){vec3 q=abs(p)-(h-uRnd);return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-uRnd;}
float map(vec3 p){
 p+=.0065*sin(p.yzx*8.3+vec3(1.,2.3,.4))+.0025*sin(p.zxy*21.+vec3(.3,1.1,2.));
 float d;
 if(uSplit>.0005){
  vec3 s=sign(p),q=abs(p)-uHalf*(.5+uSplit*.62);
  float a=uSplit*(.55+.35*s.x*s.y+.2*s.z),b=uSplit*(.4-.5*s.y*s.z);
  float c=cos(a),e=sin(a);q.xy=mat2(c,-e,e,c)*q.xy;c=cos(b);e=sin(b);q.yz=mat2(c,-e,e,c)*q.yz;
  d=bx(q,uHalf*.5*(1.-uSplit*.05));
 }else if(uCut>.0005){
  float t=uHalf.y,u=(t-uCutY)*.5,l=(uCutY+t)*.5;
  d=bx(p-vec3(0.,uCutY+u,0.),vec3(uHalf.x,u-.004*uCut,uHalf.z));
  vec3 q=p-vec3(uDrop*.12,uCutY-l-uDrop,0.);float a=uDrop*.22,c=cos(a),e=sin(a);q.xy=mat2(c,-e,e,c)*q.xy;
  d=min(d,bx(q,vec3(uHalf.x,l-.004*uCut,uHalf.z)));
 }else d=bx(p,uHalf);
 if(uSph>.0005)d=mix(d,length(p)-uSphR,uSph);
 return d;}
vec3 nrm(vec3 p){vec2 e=vec2(.0012,-.0012);
 vec3 n=normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));
 vec3 q=p*4.3;float a=vn(q),b=vn(q+5.2),c=vn(q+9.7);vec3 r=p*15.;
 return normalize(n+.085*(vec3(a,b,c)-.5)+.03*(vec3(vn(r),vn(r+3.),vn(r+7.))-.5));}
float dep(){return 0.;}
vec3 ura(vec2 s){ // うしろの幕（s は画面の位置、-1〜1、縦が1）
 float asp=uRes.x/uRes.y;vec2 q=s;
 if(uRip>0.&&uRip<1.){vec2 d=s-uRipC;float r=length(d),w=uRip*2.6;float k=exp(-pow((r-w)*5.,2.))*(1.-uRip);q+=d/(r+.001)*k*.075*sin((r-w)*26.);}
 float nami=uLevel+.018*sin(s.x*3.1+uT*1.3)+.011*sin(s.x*7.3-uT*1.9);
 float b=smoothstep(nami+.004,nami-.004,q.y);
 vec3 c=mix(uBgA,uBgB,b),ink=mix(uInkA,uInkB,b);
 float am=ami(q*2.1+vec2(0.,uT*.02),uT);
 c*=1.-.15*smoothstep(.9,-1.1,q.y);c+=c*(.20*smoothstep(.9,2.6,am)-.035);
 c+=(1.-c)*.28*smoothstep(.02,0.,abs(q.y-nami))*step(-1.2,uLevel)*step(uLevel,1.2);
 vec2 uv=vec2(q.x/asp,q.y)*.5+.5;float m=texture2D(uTex,clamp(uv,0.,1.)).r;
 return mix(c,ink*(1.-.05*smoothstep(1.,-1.,q.y)),m);}
vec3 env(vec3 d,float k){ // 部屋の明かり：左上の窓、右の細い明かり、下は飲み物の色
 vec3 bg=mix(uBgA,uBgB,step(-.2,uLevel));
 vec3 c=mix(bg*.62,bg*1.1+.10,smoothstep(-.8,.7,d.y));c=mix(c,vec3(.93,.96,.95),.34*smoothstep(.25,1.,d.y));
 vec2 w=vec2(dot(d,normalize(vec3(.8,.0,.55))),dot(d,normalize(vec3(-.1,.92,.3))));
 float win=smoothstep(.62,.70,dot(d,normalize(vec3(-.55,.62,.56))))*(1.-.75*smoothstep(.022,.012,abs(dot(d,normalize(vec3(.75,.0,.66))))));
 float bar=smoothstep(.9,.95,dot(normalize(vec3(d.x,d.y*.22,d.z)),normalize(vec3(.83,.0,.52))));
 return c+vec3(1.,.985,.95)*(win*6.5+bar*2.6)*k;}
float kage(vec3 P){ // 幕に落ちる影（やわらかく）
 vec3 L=normalize(vec3(-.42,.62,.95));float m=1.;
 vec3 o=P-uPos;float b=dot(o,L),cc=dot(o,o)-uBound*uBound*1.5;if(b*b-cc<0.)return 0.;
 float t=max(-b-uBound*1.1,.05);
 for(int i=0;i<9;i++){vec3 q=uR*(P+L*t-uPos);float d=map(q);m=min(m,d/.17+.35);t+=clamp(d,.05,.4);if(t>-b+uBound*1.2)break;}
 return 1.-smoothstep(0.,1.,m);}
float kumo(vec3 p){ // 白くにごった所：ふつうの氷は真ん中、上から凍らせた氷は底
 vec3 q=p/uHalf;float n=vn(p*vec3(11.,3.,11.)+3.)*.5+vn(p*vec3(44.,7.,44.))*.5;
 float core=smoothstep(1.08,.42,length(q*vec3(.90,.98,.8))+n*.62-.1);
 float bot=smoothstep(.10,-.16,(p.y-uCutY)/uHalf.y+(n-.5)*.42);
 return mix(core,bot,uTop)*(.12+2.1*n*n);}
void main(){
 float asp=uRes.x/uRes.y;vec2 s=(gl_FragCoord.xy/uRes*2.-1.)*vec2(asp,1.);
 vec3 col=ura(s);
 if(uOn<.5){gl_FragColor=vec4(col,1.);return;}
 vec3 ro=vec3(0.,0.,D),rd=normalize(vec3(s,-D));
 vec3 P=vec3(s*(D+B)/D,-B);
 float k=kage(P);
 if(k>.001){float a=ami(P.xy*5.2+uPos.xy*2.,uT*.7);col*=mix(vec3(1.),mix(vec3(.80,.62,.58),vec3(.72,.80,.82),step(.7,dot(uBgA,vec3(.33)))*step(uLevel,0.)),k);col+=(col+.12)*k*smoothstep(1.15,3.2,a)*.95;}
 vec3 oc=ro-uPos;float b=dot(oc,rd),c=dot(oc,oc)-uBound*uBound,h=b*b-c;
 if(h>0.){
  h=sqrt(h);float t=-b-h,far=-b+h;bool hit=false;vec3 o=uR*oc,d=uR*rd,p;
  float mn=1.;
  for(int i=0;i<72;i++){p=o+d*t;float e=map(p);mn=min(mn,e);if(e<.0009){hit=true;break;}t+=e*.86;if(t>far)break;}
  if(hit){
   vec3 n=nrm(p);float co=clamp(dot(-d,n),0.,1.);float F=.02+.98*pow(1.-co,5.);
   vec3 rf=env(reflect(d,n)*uR,1.);
   vec3 q=refract(d,n,1./1.31);vec3 x=p-n*.006;float path=0.,fog=0.;vec3 N=n;vec3 ex=q;bool out_=false;
   vec3 g1=normalize(vec3(.5,.35,.8)),g2=normalize(vec3(-.75,.2,.6));float hibi=0.;
   for(int j=0;j<4;j++){
    vec3 st=x;float e=0.;
    for(int i=0;i<34;i++){float m=-map(x);if(m<.0009&&e>.004)break;float w=max(m*.9,.004);x+=q*w;e+=w;if(e>5.)break;}
    if(uCloud>.01){float w=e/9.;for(int i=0;i<9;i++)fog+=kumo(st+q*w*(float(i)+.5))*w;}
    if(uCrack>.01){float z=dot(q,g1);float u=(.05-dot(st,g1))/z;if(u>0.&&u<e){vec3 v=st+q*u;float f=vn(v*7.);hibi+=smoothstep(.5,.62,f)*smoothstep(.75,.63,f)*smoothstep(.42,.1,length(v-vec3(.12,-.1,0.)));}
     z=dot(q,g2);u=(.14-dot(st,g2))/z;if(u>0.&&u<e){vec3 v=st+q*u;float f=vn(v*9.+4.);hibi+=smoothstep(.55,.66,f)*smoothstep(.8,.68,f)*smoothstep(.36,.05,length(v+vec3(.2,.0,0.)));}}
    path+=e;N=nrm(x);vec3 r=refract(q,-N,1.31);
    if(dot(r,r)>.01){ex=r;out_=true;break;}
    q=reflect(q,-N);x+=-N*.006;}
   vec3 w=x*uR+uPos;vec3 T;
   vec3 wd=normalize(ex*uR);
   vec3 lens=vec3(0.);
   for(int ch=0;ch<3;ch++){
    vec3 r=refract(q,-N,1.305+.005*float(ch));vec3 z=dot(r,r)>.01?normalize(r*uR):wd;
    vec3 cc;
    if(z.z<-.06){vec2 a=(w+z*(w.z+B)/(-z.z)).xy*D/(D+B);cc=mix(ura(a),env(z,.09),smoothstep(1.1,1.7,max(abs(a.x)/asp,abs(a.y))));
      float kk=smoothstep(-.06,-.3,z.z);cc=mix(env(z,.09),cc,kk);}
    else cc=env(z,.09);
    if(ch==0)lens.r=cc.r;else if(ch==1)lens.g=cc.g;else lens.b=cc.b;}
   lens*=exp(-path*vec3(.20,.085,.06));lens+=vec3(.018,.026,.028)*path;
   lens+=vec3(.9,.96,1.)*min(hibi,1.)*.30*uCrack;
   if(uCloud>.01){float a=1.-exp(-fog*uCloud*13.);float hz=vn(p*vec3(30.,5.,30.))*.6+vn(p*vec3(70.,16.,70.))*.4;lens=mix(lens,mix(vec3(.80,.87,.89),vec3(.97,.985,.98),hz)*(.80+.24*clamp(dot(n*uR,normalize(vec3(-.4,.8,.5))),0.,1.)),a*.96);}
   vec3 ice=mix(lens,rf,clamp(F,0.,1.));
   ice+=max(rf-1.,0.)*mix(.05,.022,uSph);
   float rim=pow(1.-co,2.4);ice=mix(ice,vec3(.94,.975,.98),rim*.26);
   vec3 pw=n*uR;ice+=.055*smoothstep(.2,.95,pw.y)*(.6+.8*vn(p*6.));
   col=ice;
  }else{col*=1.-.10*smoothstep(.03,0.,mn);}
 }
 col+=(h1(vec3(gl_FragCoord.xy,uT))-.5)*.012;
 gl_FragColor=vec4(clamp(col,0.,1.),1.);}`;
export function tsukuru(cv,tex){
  const gl=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false});if(!gl)return null;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'a');const la=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(la);gl.vertexAttribPointer(la,2,gl.FLOAT,false,0,0);
  const U={},loc=n=>U[n]??(U[n]=gl.getUniformLocation(pr,n));
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  return{gl,moji(){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tex)},
    egaku(u){gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(loc('uRes'),cv.width,cv.height);
      for(const k in u){const v=u[k];typeof v==='number'?gl.uniform1f(loc(k),v):v.length===2?gl.uniform2fv(loc(k),v):v.length===3?gl.uniform3fv(loc(k),v):gl.uniformMatrix3fv(loc(k),false,v)}
      gl.drawArrays(gl.TRIANGLES,0,3)}};
}
