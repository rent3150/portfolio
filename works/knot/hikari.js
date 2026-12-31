// 光：窓のような主光1つ＋空からの16方向の光。どちらも本当に影を計算するので、花びらや糸のすき間が自然に暗くなる。
// 影は「光の向きに沿って壁の面へずらす」だけの投影。座標は画面のピクセル、手前が z。
export const NS=16;
export const L0=(()=>{const v=[-.36,-.56,1],l=Math.hypot(...v);return v.map(a=>a/l)})();
// 空の光の向き。左上（窓のある方）を強く、右下はうす暗い部屋の照り返し
export const SORA=(()=>{const o=[];let W=0;for(let i=0;i<NS;i++){const z=.40+.57*((i*7%NS)+.5)/NS,a=i*2.399963+.4,r=Math.sqrt(1-z*z),d=[Math.cos(a)*r,Math.sin(a)*r,z];
  const m=Math.max(0,(-.52*d[0]-.66*d[1]+.54*d[2])),k=.20+1.55*m*m;W+=k*z;o.push({d,k,m})}
  return o.map(({d,k,m})=>({d,c:[k*(1.04-.06*m),k*(.93+.06*m),k*(.90+.13*m)].map(v=>v/W)}))})();
export const VSU=`uniform float uPass;uniform vec2 uRes,uT;uniform vec4 uBox;uniform float uZ0,uZR;invariant gl_Position;
vec4 utsu(vec3 w){if(uPass>.5){vec2 s=(w.xy-uT*(w.z-uZ0)-uBox.xy)/uBox.zw;return vec4(s*2.-1.,-(w.z-uZ0)/uZR,1.);}return vec4(w.x/uRes.x*2.-1.,1.-w.y/uRes.y*2.,-(w.z-uZ0)/uZR,1.);}
`;
export const GL=`uniform highp sampler2DShadow uKey;uniform highp sampler2DArrayShadow uSky;uniform vec4 uBox;uniform float uZ0,uZR,uS,uQ;uniform vec3 uL,uD[${NS}],uC[${NS}],uMa;
float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
// となり合う2×2の画素で、ちがう場所を4つずつ調べて平均する。ざらつきを出さずに、4倍の細かさで影をぼかせる
vec2 px2(){return mod(floor(gl_FragCoord.xy),2.);}
float hei(float v){vec2 q=px2()-.5;v-=dFdx(v)*q.x;return v-dFdy(v)*q.y;}
vec3 hei(vec3 v){vec2 q=px2()-.5;v-=dFdx(v)*q.x;return v-dFdy(v)*q.y;}
vec2 oto(vec3 p,vec3 d){return(p.xy-d.xy/d.z*(p.z-uZ0)-uBox.xy)/uBox.zw;}
// 窓：主光は、桟のある窓を通って斜めに入る。ふちは壁に近いほど、はっきりする
float mado(vec3 p){vec2 q=(p.xy-uL.xy/uL.z*(p.z-uZ0)-uMa.xy)/uS;q=vec2(q.x*.95+q.y*.42,q.y);float e=.34;
 float x=smoothstep(-6.0-e,-6.0+e,q.x)*(1.-smoothstep(5.3-e,5.3+e,q.x)),k=smoothstep(.02,.30,abs(q.x+1.9))*smoothstep(.02,.30,abs(q.x-1.95));
 float y=smoothstep(-6.,-5.2,q.y)*(1.-smoothstep(2.0,2.9,q.y+q.x*.10));return mix(1.,mix(.40,1.10,x*y*mix(.62,1.,k)),uMa.z);}
float kagi(vec3 p,float rad,float bias,int n){vec2 s=oto(p,uL),k=px2();float z=.5-(p.z+bias-uZ0)/uZR*.5,a=0.,q=k.x+k.y*2.;for(int i=0;i<n;i++){float j=float(i)*4.+q,t=sqrt((j+.5)/float(n*4)),g=j*2.399963;a+=texture(uKey,vec3(s+vec2(cos(g),sin(g))*t*rad/uBox.zw,z));}return hei(a/float(n))*mado(p);}
// n=面の向き。e=表に当たる光、b=うらから当たる光、返り値=空の開け具合
float sora(vec3 p,vec3 n,float bias,float rad,out vec3 e,out vec3 b){e=vec3(0.);b=vec3(0.);float o=0.,w=0.;vec2 k=px2();float q=k.x+k.y*2.;
 for(int i=0;i<${NS};i++){vec3 d=uD[i];float a=float(i)*2.399963+q*1.5708;vec2 j=vec2(cos(a),sin(a))*rad*(.45+.55*fract(float(i)*.618+q*.25))/uBox.zw;float v=texture(uSky,vec4(oto(p,d)+j,float(i),.5-(p.z+bias-uZ0)/uZR*.5));float c=dot(n,d);e+=uC[i]*max(c,0.)*v;b+=uC[i]*max(-c,0.)*v;o+=v*d.z;w+=d.z;}e=hei(e);b=hei(b);return hei(o/w);}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
// せまいすき間の中で、光が何度もはね返る分。影は黒でなく、その物の色の濃い影になる（o=空の開け具合、a=物の色）
vec3 hane(float o,vec3 a){o=clamp(o,.03,1.);vec3 q=((o*(2.0404*a-.3324)+(-4.7951*a+.6417))*o+(2.7552*a+.6903));return clamp(q,vec3(1.),vec3(3.2));}
vec3 gen(vec3 c){ // 明るい所をやわらかく丸める写真の階調
 c*=.86;vec3 x=max(c-.004,0.);c=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));c=mix(vec3(dot(c,vec3(.25,.65,.10))),c,1.13);
 return c+(h1(gl_FragCoord.xy*.731)-.5)*.011;}
`;
export function setup(gl,u,E){ // どの描き方にも共通の値
  gl.uniform2f(u.uRes,E.W,E.H);gl.uniform4fv(u.uBox,E.box);gl.uniform1f(u.uZ0,E.z0);gl.uniform1f(u.uZR,E.zr);gl.uniform1f(u.uPass,E.pass);gl.uniform2f(u.uT,E.t[0],E.t[1]);
  if(E.pass<.5&&u.uL){gl.uniform3fv(u.uL,L0);gl.uniform3fv(u.uD,E.D);gl.uniform3fv(u.uC,E.C);gl.uniform1i(u.uKey,0);gl.uniform1i(u.uSky,1);gl.uniform1f(u.uS,E.S);if(u.uMa)gl.uniform3fv(u.uMa,E.ma)}}
export function prog(gl,v,f,at){const S=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error('knot '+gl.getShaderInfoLog(o));return o};
  const p=gl.createProgram();gl.attachShader(p,S(gl.VERTEX_SHADER,v));gl.attachShader(p,S(gl.FRAGMENT_SHADER,f));at.forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('knot '+gl.getProgramInfoLog(p));
  const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a.replace('[0]','')]=gl.getUniformLocation(p,a)}return{p,u}}
export function kage(gl,w,h,sw,sh){ // 影の地図：主光1枚と、空の16枚
  const mk=(T,a,b,n,f)=>{const t=gl.createTexture();gl.bindTexture(T,t);n?gl.texStorage3D(T,1,f,a,b,n):gl.texStorage2D(T,1,f,a,b);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(T,k,v);return t};
  const key=mk(gl.TEXTURE_2D,w,h,0,gl.DEPTH_COMPONENT24),sky=mk(gl.TEXTURE_2D_ARRAY,sw,sh,NS,gl.DEPTH_COMPONENT16),F=[];
  for(let i=-1;i<NS;i++){const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);i<0?gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,key,0):gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,sky,0,i);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);F.push(f)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  return{key,sky,F,w,h,sw,sh,del(){gl.deleteTexture(key);gl.deleteTexture(sky);F.forEach(f=>gl.deleteFramebuffer(f))}}}
