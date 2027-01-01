/* 2026-12-26-nobi/bane.js の写し。背景が透けるように tools/utsusu.py で変えた物 */
/* のび — ばねだけで場面を作る立体描画（WebGL2、部品なし）
   どのばねも「向きの並び θ(s)」で持つ。並びを混ぜると、長さを保ったまま形が変わる。 */
(() => {
const N = 160, TAU = Math.PI * 2;
const mix = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = x => { x = cl(x); return x * x * (3 - 2 * x) };
// 線を通る点 → なめらかな線 → 等間隔 → 向き
function stroke(pts, z = () => 0) {
  const P = [], n = pts.length, g = i => pts[cl(i, 0, n - 1)];
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < 40; k++) {
    const t = k / 40, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), q = [0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)); P.push(q);
  }
  P.push(pts[n - 1]);
  const D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const L = D.at(-1), at = s => { const d = s * L; let i = 1; while (i < D.length - 1 && D[i] < d) i++; const t = (d - D[i - 1]) / (D[i] - D[i - 1] || 1); return [mix(P[i - 1][0], P[i][0], t), mix(P[i - 1][1], P[i][1], t)] };
  let th = new Float32Array(N), last = 0;
  for (let i = 0; i < N; i++) { const a = at(i / N), b = at((i + 1) / N); let v = Math.atan2(b[1] - a[1], b[0] - a[0]); while (v - last > Math.PI) v -= TAU; while (v - last < -Math.PI) v += TAU; th[i] = last = v; }
  for (let k = 0; k < 3; k++) { const o = th.slice(); for (let i = 1; i < N - 1; i++) th[i] = (o[i - 1] + 2 * o[i] + o[i + 1]) / 4; }
  const Z = new Float32Array(N + 1); for (let i = 0; i <= N; i++) Z[i] = z(i / N);
  return { th, L, z: Z, x0: pts[0][0], y0: pts[0][1] };
}
const NO = stroke([[.13, .74], [.06, .22], [-.16, -.30], [-.50, -.62], [-.88, -.50], [-1.02, .02], [-.74, .56], [-.14, .84], [.52, .74], [.98, .28], [.98, -.28], [.64, -.70], [.14, -.92]], s => mix(-.40, .12, ss(s * 3.2)));
const BI = stroke([[-1.02, .50], [-.72, .60], [-.40, .64], [-.44, .36], [-.72, -.10], [-.74, -.56], [-.42, -.86], [.06, -.80], [.36, -.36], [.44, .22], [.42, .70], [.56, .42], [.76, .08], [1.02, -.14]], () => 0);
const flat = (L, th = 0) => ({ th: new Float32Array(N).fill(th), L, z: new Float32Array(N + 1), x0: 0, y0: 0 });
const TEN = stroke([[-.10, .17], [0, 0], [.12, -.18]]);

const VS = `#version 300 es
precision highp float;layout(location=0)in vec2 a;uniform highp sampler2D uC;uniform mat4 uVP;uniform vec4 uS;/*巻き数,半径,線,列*/uniform vec4 uE;/*出始め,出終わり,端の輪,*/uniform mat4 uK,uD;
out vec3 vP,vN;out vec4 vk,vd;out float vI,vU;
void main(){float M=uE.z;float u=a.x;float s=mix(uE.x,uE.y,u);float nn=float(textureSize(uC,0).x-1);
 vec4 c0=textureLod(uC,vec2((s*nn+.5)/(nn+1.),(uS.w*2.+.5)/32.),0.);vec4 n0=textureLod(uC,vec2((s*nn+.5)/(nn+1.),(uS.w*2.+1.5)/32.),0.);
 float e=.5/nn;vec3 c1=textureLod(uC,vec2(((s+e)*nn+.5)/(nn+1.),(uS.w*2.+.5)/32.),0.).xyz,c2=textureLod(uC,vec2(((s-e)*nn+.5)/(nn+1.),(uS.w*2.+.5)/32.),0.).xyz;
 vec3 dC=(c1-c2)/(2.*e);vec3 T=normalize(dC),Nn=normalize(n0.xyz-T*dot(n0.xyz,T)),B=cross(T,Nn);
 float R=uS.y*c0.w,ph=6.2831853*uS.x*s,cp=cos(ph),sp=sin(ph);vec3 E=cp*Nn+sp*B;vec3 t=normalize(dC+6.2831853*uS.x*R*(-sp*Nn+cp*B));vec3 b=cross(t,E);
 float cap=min(u,1.-u)*M;float k=cap<1.?sqrt(max(0.,1.-(1.-cap)*(1.-cap))):1.;float th=a.y*6.2831853;vec3 n=cos(th)*E+sin(th)*b;
 vec3 P=c0.xyz+R*E+n*uS.z*k;if(cap<1.)n=normalize(n*k+t*(u<.5?-1.:1.)*(1.-cap));
 vP=P;vN=n;vI=dot(n,E);vU=s;gl_Position=uVP*vec4(P,1);vk=uK*vec4(P,1);vd=uD*vec4(P,1);}`;
const VG = `#version 300 es
precision highp float;layout(location=0)in vec2 a;uniform mat4 uVP,uK,uD;uniform vec4 uB;/*玉*/uniform vec3 uR;/*奥行き,曲がり*/uniform highp int uM;out vec3 vP,vN;out vec4 vk,vd;out float vI,vU;
void main(){vec3 P,n;if(uM==1){float t=a.x*3.14159265,f=a.y*6.2831853;n=vec3(sin(t)*cos(f),cos(t),sin(t)*sin(f));P=uB.xyz+n*uB.w;}
 else{float w=(a.y-.5)*160.,l=a.x;float r=uR.y,z0=uR.x;if(l<.5){float q=l/.5;P=vec3(w,0,mix(40.,-z0+r,q));n=vec3(0,1,0);}else if(l<.75){float q=(l-.5)/.25*1.5707963;P=vec3(w,r-r*cos(q),-z0+r-r*sin(q));n=vec3(0,cos(q),sin(q));}else{float q=(l-.75)/.25;P=vec3(w,mix(r,70.,q),-z0);n=vec3(0,0,1);}}
 vP=P;vN=n;vI=1.;vU=0.;gl_Position=uVP*vec4(P,1);vk=uK*vec4(P,1);vd=uD*vec4(P,1);}`;
const FS = `#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 vP,vN;in vec4 vk,vd;in float vI,vU;out vec4 o;
uniform sampler2DShadow uKm,uDm;uniform vec3 uEye,uG,uSh,uCol,uL,uDl;uniform highp int uM;uniform vec4 uJ;/*枚数,乱れ,ぼけ,ぼけ2*/uniform vec4 uHi;/*色替え 始め 終わり*/uniform vec3 uCol2;uniform vec2 uRes;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float sh(sampler2DShadow m,vec4 c,float r,float bias,int n){vec3 q=c.xyz/c.w*.5+.5;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 1.;q.z-=bias;float a=ign(gl_FragCoord.xy+uJ.y*5.588)*6.2831853,v=0.;
 for(int i=0;i<n;i++){float f=(float(i)+.5)/float(n);float g=a+float(i)*2.399963;v+=texture(m,vec3(q.xy+vec2(cos(g),sin(g))*sqrt(f)*r,q.z));}return v/float(n);}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
float box(vec3 r,vec3 n,vec3 u,vec3 v,float w,float h,float e){float d=dot(r,n);if(d<=0.)return 0.;vec2 q=vec2(dot(r,u),dot(r,v))/d;return smoothstep(w+e,w-e,abs(q.x))*smoothstep(h+e,h-e,abs(q.y));}
vec3 env(vec3 r,vec3 G){vec3 c=mix(G*.62,G*1.02,smoothstep(-.9,.2,r.y));c=mix(c,vec3(.52,.50,.52),smoothstep(.15,.95,r.y)*.55);
 vec3 k=normalize(uL);vec3 u=normalize(cross(vec3(0,1,0),k)),v=cross(k,u);c+=vec3(11.,10.7,10.4)*box(r,k,u,v,.30,.52,.035)*(1.-.85*smoothstep(.012,.0,abs(dot(r,u)/max(dot(r,k),.01))));c*=1.-.55*smoothstep(.10,.0,abs(r.y-.04));
 vec3 k2=normalize(vec3(.95,.25,.45));vec3 u2=normalize(cross(vec3(0,1,0),k2)),v2=cross(k2,u2);c+=vec3(3.4,3.5,3.7)*box(r,k2,u2,v2,.10,.95,.03);
 return c;}
void main(){int kn=uJ.x>1.5?6:16,dn=uJ.x>1.5?6:20;vec3 n=normalize(vN),V=normalize(uEye-vP),G=lin(uG);
 if(uM==0){o=vec4(0.);return;}if(uM==8){float a=sh(uKm,vk,uJ.z,.0012,kn),b=sh(uDm,vd,uJ.w,.0035,dn);float al=(1.-.6*a-.4*b)*.52*smoothstep(26.,8.,length(vP.xz*vec2(.6,1.)));o=vec4(uSh*al,al);return;}/* 影だけを、透けたまま下のページに落とす */if(uM==9){float a=sh(uKm,vk,uJ.z,.0012,kn),b=sh(uDm,vd,uJ.w,.0035,dn);
  float lk=mix(.985,1.,n.y);float vis=.60*a+.40*b;float far=smoothstep(30.,6.,length(vP.xz-vec2(0,-1)));
  vec3 c=mix(lin(uSh),G,vis);c*=mix(.97,1.03,smoothstep(0.,7.,vP.y))*mix(.96,1.,far)*lk;
  o=vec4(pow(c,vec3(1./2.2)),1);o.rgb+=(ign(gl_FragCoord.xy+uJ.y*3.)-.5)/200.;return;}
 vec3 base=lin(uCol);if(uM==2)base=mix(base,lin(uCol2),smoothstep(uHi.x-.004,uHi.x+.004,vU)*smoothstep(uHi.y+.004,uHi.y-.004,vU));
 vec3 L=normalize(uL);float nl=dot(n,L);float a=nl>-.1?sh(uKm,vk,uJ.z*.55,.0016,kn):0.;float b=sh(uDm,vd,uJ.w*.6,.005,dn);
 float ao=uM==2?mix(.42,1.,smoothstep(-1.,.65,vI)):1.;float flo=smoothstep(0.,.5,vP.y);
 vec3 sky=mix(G*.9,vec3(1.,.98,.98),smoothstep(-.6,.9,n.y));vec3 dif=base*(sky*.50*ao*mix(.50,1.,b)*mix(.75,1.,flo)+vec3(1.86,1.80,1.72)*smoothstep(-.12,1.,nl)*a);
 dif+=base*base*.10*ao;/* 塗りの中での照り返し */
 float f0=uM==1?.035:.045;float fr=f0+(1.-f0)*pow(1.-max(0.,dot(n,V)),5.);vec3 r=reflect(-V,n);vec3 sp=env(r,G)*fr*mix(.35,1.,ao*mix(.5,1.,a));
 if(uM==1)sp*=.55;
 vec3 c=dif+sp;c=c*(1.+c*.10)/(1.+c*.32);c=pow(max(c,0.),vec3(1./2.2));o=vec4(c,1);}`;
const VQ = `#version 300 es
layout(location=0)in vec2 a;out vec2 v;void main(){v=a;gl_Position=vec4(a*2.-1.,0,1);}`;
const FQ = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D t;uniform float k;void main(){o=texture(t,v)*k;}`;

// 行列（列優先）
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s } return o };
const nrm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l) }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const look = (e, t, up = [0, 1, 0]) => { const z = nrm([e[0] - t[0], e[1] - t[1], e[2] - t[2]]), x = nrm(crs(up, z)), y = crs(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dt(x, e), -dt(y, e), -dt(z, e), 1]) };
const ortho = (w, n, f, cx = 0, cy = 0) => new Float32Array([1 / w, 0, 0, 0, 0, 1 / w, 0, 0, 0, 0, -2 / (f - n), 0, -cx / w, -cy / w, -(f + n) / (f - n), 1]);
const persp = (f, as, n, fr, ox, oy) => { const t = 1 / Math.tan(f / 2); return new Float32Array([t / as, 0, 0, 0, 0, t, 0, 0, -ox * 2, -oy * 2, (fr + n) / (n - fr), -1, 0, 0, 2 * fr * n / (n - fr), 0]) };

// 影の比べ方（sampler2DShadow）が動かない端末では、全部が影になる。最初に1点だけ描いて確かめ、だめなら自分で比べる式に替える
let kageOk; const kageMiru = () => { if (kageOk !== undefined) return kageOk; kageOk = true; try {
  const g = document.createElement('canvas').getContext('webgl2'), p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, 'void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0,1);}'], [g.FRAGMENT_SHADER, 'precision highp float;precision highp sampler2DShadow;uniform sampler2DShadow m;out vec4 o;void main(){o=vec4(texture(m,vec3(.5,.5,.3)));}']]) { const h = g.createShader(t); g.shaderSource(h, '#version 300 es\n' + s); g.compileShader(h); g.attachShader(p, h) } g.linkProgram(p);
  g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.DEPTH_COMPONENT24, 4, 4, 0, g.DEPTH_COMPONENT, g.UNSIGNED_INT, null); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE], [g.TEXTURE_COMPARE_FUNC, g.LEQUAL]]) g.texParameteri(g.TEXTURE_2D, k, v);
  g.bindFramebuffer(g.FRAMEBUFFER, g.createFramebuffer()); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, g.getParameter(g.TEXTURE_BINDING_2D), 0); g.drawBuffers([g.NONE]); g.clearDepth(.5); g.clear(g.DEPTH_BUFFER_BIT); g.bindFramebuffer(g.FRAMEBUFFER, null); g.useProgram(p); g.drawArrays(g.TRIANGLES, 0, 3);
  const a = new Uint8Array(4); g.readPixels(9, 9, 1, 1, g.RGBA, g.UNSIGNED_BYTE, a); if (!g.getError() && g.getProgramParameter(p, g.LINK_STATUS)) kageOk = a[0] > 127; g.getExtension('WEBGL_lose_context')?.loseContext() } catch { } return kageOk };

function Bane(cv, dry) {
  const gl = cv.getContext('webgl2', { antialias: false, alpha: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const fl = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'); gl.getExtension('OES_texture_float_linear');
  const linF = !!gl.getExtension('OES_texture_float_linear');
  const WM = cv._w || (cv._w = new Map()), prog = (v, f) => { let p = WM.get(v + f); if (!p) { p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h) } gl.linkProgram(p); WM.set(v + f, p) } if (dry) return { p, u: {} }; if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a) } return { p, u } };
  const ko = kageMiru(), Fs = ko ? FS : FS.replaceAll('sampler2DShadow', 'sampler2D').replace('v+=texture(m,vec3(q.xy+vec2(cos(g),sin(g))*sqrt(f)*r,q.z));', 'v+=step(q.z,texture(m,q.xy+vec2(cos(g),sin(g))*sqrt(f)*r).r);');
  const pS = prog(VS, Fs), pG = prog(VG, Fs), pQ = prog(VQ, FQ), FD = '#version 300 es\nprecision highp float;void main(){}', dS = prog(VS, FD), dG = prog(VG, FD); if (dry) return () => dekita(gl, WM);
  const grid = (m, k) => { const V = new Float32Array((m + 1) * (k + 1) * 2), I = new Uint32Array(m * k * 6); let q = 0; for (let i = 0; i <= m; i++) for (let j = 0; j <= k; j++) { V[q++] = i / m; V[q++] = j / k } q = 0; for (let i = 0; i < m; i++) for (let j = 0; j < k; j++) { const a = i * (k + 1) + j, b = a + k + 1; I[q++] = a; I[q++] = b; I[q++] = a + 1; I[q++] = a + 1; I[q++] = b; I[q++] = b + 1 } const va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, V, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW); gl.bindVertexArray(null); return { va, n: I.length, m, k } };
  const gBig = grid(1100, 12), gSml = grid(260, 14), gBall = grid(40, 56), gFl = grid(48, 1), gQ = grid(1, 1);
  const tex = (w, h, i, f, t, flt) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, i, w, h, 0, f, t, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, flt], [gl.TEXTURE_MAG_FILTER, flt], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return x };
  const SN = 512, cT = tex(SN, 32, linF ? gl.RGBA32F : gl.RGBA16F, gl.RGBA, linF ? gl.FLOAT : gl.FLOAT, gl.LINEAR), cA = new Float32Array(SN * 32 * 4);
  const smap = n => { const t = tex(n, n, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, ko ? gl.LINEAR : gl.NEAREST); if (ko) gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); return { t, f, n } };
  const K = smap(2048), D = smap(1024);
  const S = { springs: [], ball: null, balls: [], yaw: 0, pitch: .08, dist: 30, fov: .30, tx: 0, ty: 1.2, tz: 0, ox: 0, oy: 0, ground: [.98, .62, .69], shade: [.80, .30, .40], light: [-.62, .78, .80], span: 6.5, wall: 2.6, cove: 2.2, soft: 1 };
  let W = 0, H = 0, ms, msD, rf, rt, af, at, n = 0, VP = null, eye = [0, 0, 1];
  function size(w, h) {
    if (w === W && h === H) return; W = w; H = h; cv.width = w; cv.height = h; for (const x of [ms && gl.deleteRenderbuffer(ms), msD && gl.deleteRenderbuffer(msD), rt && gl.deleteTexture(rt), at && gl.deleteTexture(at)]);
    ms = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, ms); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, 4, gl.RGBA8, w, h); msD = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, msD); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, 4, gl.DEPTH_COMPONENT24, w, h);
    S.f0 = S.f0 || gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, S.f0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, ms); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, msD);
    rt = tex(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR); rf = rf || gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, rf); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, rt, 0);
    if (fl) { at = tex(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.LINEAR); af = af || gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, af); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, at, 0) }
    n = 0;
  }
  // ばね1本：th(向き)、L(長さ)、place で置く。返り値は中心線
  const P = new Float32Array((N + 1) * 3);
  function line(sp) {
    const { th, L, z } = sp, h = L / N; let x = sp.x || 0, y = sp.y || 0, st = sp.stretch; P[0] = x; P[1] = y; P[2] = (z ? z[0] : 0) + (sp.zz || 0);
    for (let i = 0; i < N; i++) { const d = h * (st ? st[i] : 1); x += Math.cos(th[i]) * d; y += Math.sin(th[i]) * d; P[i * 3 + 3] = x; P[i * 3 + 4] = y; P[i * 3 + 5] = (z ? z[i + 1] : 0) + (sp.zz || 0) }
    let a = 1e9, b = -1e9, c = 1e9, e = -1e9; for (let i = 0; i <= N; i++) { a = Math.min(a, P[i * 3]); b = Math.max(b, P[i * 3]); c = Math.min(c, P[i * 3 + 1]); e = Math.max(e, P[i * 3 + 1]) }
    let dx = 0, dy = 0; if (sp.cx !== undefined) dx = sp.cx - mix((a + b) / 2, P[Math.round((sp.pin ?? .5) * N) * 3], sp.pinw || 0); if (sp.by !== undefined) dy = sp.by - c; if (sp.cy !== undefined) dy = sp.cy - (c + e) / 2;
    for (let i = 0; i <= N; i++) { P[i * 3] += dx; P[i * 3 + 1] += dy }
    sp.head = [P[N * 3], P[N * 3 + 1], P[N * 3 + 2]]; sp.tail = [P[0], P[1], P[2]]; sp.dir = th[N - 1]; sp.box = [a + dx, c + dy, b + dx, e + dy];
    return P;
  }
  function upload() {
    S.springs.forEach((sp, k) => { line(sp); for (let i = 0; i < SN; i++) { const f = i / (SN - 1) * N, j = Math.min(N - 1, f | 0), t = f - j, a = j * 3, o = (k * 2 * SN + i) * 4, o2 = ((k * 2 + 1) * SN + i) * 4;
      const g = (m, c) => P[cl(m, 0, N) * 3 + c], cr = c => { const p = g(j - 1, c), q = g(j, c), r = g(j + 1, c), s = g(j + 2, c); return .5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t * t * t) };
      cA[o] = cr(0); cA[o + 1] = cr(1); cA[o + 2] = cr(2); const s = i / (SN - 1); cA[o + 3] = sp.rad ? sp.rad(s) : 1; cA[o2] = 0; cA[o2 + 1] = 0; cA[o2 + 2] = 1; } });
    gl.bindTexture(gl.TEXTURE_2D, cT); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, SN, 32, gl.RGBA, gl.FLOAT, cA);
  }
  const m4 = (u, m) => u && gl.uniformMatrix4fv(u, false, m);
  function draw(p, g, vp, km, dm, depth) {
    gl.useProgram(p.p); m4(p.u.uVP, vp); m4(p.u.uK, km); m4(p.u.uD, dm); gl.uniform1i(p.u.uC, 0);
    S.springs.forEach((sp, k) => { if (sp.off) return; const q = sp.small ? gSml : gBig; gl.bindVertexArray(q.va); gl.uniform4f(p.u.uS, sp.turns, sp.R, sp.r, k); const e0 = sp.from || 0, e1 = sp.to ?? 1, wire = Math.hypot(sp.L, TAU * sp.R * sp.turns); gl.uniform4f(p.u.uE, e0, e1, Math.max(8, wire * (e1 - e0) / sp.r), 0);
      if (!depth) { gl.uniform3fv(p.u.uCol, sp.col); gl.uniform3fv(p.u.uCol2, sp.col2 || sp.col); gl.uniform4f(p.u.uHi, sp.hi ? sp.hi[0] : 2, sp.hi ? sp.hi[1] : 2, 0, 0); gl.uniform1i(p.u.uM, 2) }
      gl.drawElements(gl.TRIANGLES, q.n, gl.UNSIGNED_INT, 0) });
    gl.useProgram(g.p); m4(g.u.uVP, vp); m4(g.u.uK, km); m4(g.u.uD, dm); gl.uniform3f(g.u.uR, S.wall, S.cove, 0); gl.uniform1i(g.u.uM, 1); gl.bindVertexArray(gBall.va);
    for (const b of S.balls) { if (!b || b.r <= 0) continue; gl.uniform4f(g.u.uB, b.x, b.y, b.z || 0, b.r); if (!depth) gl.uniform3fv(g.u.uCol, b.col); gl.drawElements(gl.TRIANGLES, gBall.n, gl.UNSIGNED_INT, 0) }
    if (!depth) { gl.uniform1i(g.u.uM, S.kage ? 8 : 0); gl.bindVertexArray(gFl.va); gl.drawElements(gl.TRIANGLES, gFl.n, gl.UNSIGNED_INT, 0) }
  }
  const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b) } return r };
  function frame(still) {
    if (!still) n = 0; const i = n + 1; const T = [S.tx, S.ty, S.tz], cp = Math.cos(S.pitch), sp = Math.sin(S.pitch);
    if (!n) upload();
    eye = [T[0] + S.dist * cp * Math.sin(S.yaw), T[1] + S.dist * sp, T[2] + S.dist * cp * Math.cos(S.yaw)];
    const jx = n ? (halton(i, 2) - .5) / W : 0, jy = n ? (halton(i, 3) - .5) / H : 0;
    VP = mul(persp(S.fov, W / H, 2, 320, S.ox + jx, S.oy + jy), look(eye, T));
    // 主な光：広い窓。止まっている間は窓の中の別の点から当て、重ねて本物のぼけにする
    const L = nrm(S.light), u = nrm(crs([0, 1, 0], L)), v = crs(L, u), a = halton(i, 2) * TAU, q = Math.sqrt(halton(i, 3)) * .105 * S.soft * (n ? 1 : 0), Lj = nrm([0, 1, 2].map(k => L[k] + u[k] * Math.cos(a) * q + v[k] * Math.sin(a) * q));
    const c = [S.tx, S.sy ?? 1.6, 0], sp2 = S.span, far = 40; const KM = mul(ortho(sp2, 1, 2 * far), look([c[0] + Lj[0] * far, c[1] + Lj[1] * far, c[2] + Lj[2] * far], c));
    let dl; if (n) { const a = halton(i, 5) * TAU, r = Math.sqrt(halton(i, 7) * .94); dl = [Math.cos(a) * r, Math.sqrt(1 - r * r), Math.sin(a) * r * .8 + .25] } else dl = [.02, 1, .30];
    const DM = mul(ortho(sp2, 1, 2 * far), look([c[0] + dl[0] * far, c[1] + dl[1] * far, c[2] + dl[2] * far], c, [0, 0, -1]));
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, cT); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, null);
    for (const [m, vp] of [[K, KM], [D, DM]]) { gl.bindFramebuffer(gl.FRAMEBUFFER, m.f); gl.viewport(0, 0, m.n, m.n); gl.clear(gl.DEPTH_BUFFER_BIT); draw(dS, dG, vp, KM, DM, true) }
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, K.t); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, D.t); gl.activeTexture(gl.TEXTURE0);
    for (const p of [pS, pG]) { gl.useProgram(p.p); gl.uniform1i(p.u.uKm, 1); gl.uniform1i(p.u.uDm, 2); gl.uniform3fv(p.u.uEye, eye); gl.uniform3fv(p.u.uG, S.ground); gl.uniform3fv(p.u.uSh, S.shade); gl.uniform3fv(p.u.uL, L); gl.uniform4f(p.u.uJ, i, n % 32, (n ? .35 : 2.1) / sp2 * .062 * S.soft, (n ? .6 : 5.5) / sp2 * .1) }
    gl.bindFramebuffer(gl.FRAMEBUFFER, S.f0); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); draw(pS, pG, VP, KM, DM, false);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, S.f0); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, rf); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.disable(gl.DEPTH_TEST); gl.useProgram(pQ.p); gl.uniform1i(pQ.u.t, 0); gl.bindVertexArray(gQ.va);
    const quad = (t, k, f) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, W, H); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1f(pQ.u.k, k); gl.drawElements(gl.TRIANGLES, gQ.n, gl.UNSIGNED_INT, 0) };
    if (fl) { gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, 1 / i); gl.blendFunc(gl.ONE, gl.ONE_MINUS_CONSTANT_ALPHA); quad(rt, 1 / i, af); gl.disable(gl.BLEND); quad(at, 1, null) } else quad(rt, 1, null);
    n++; return n;
  }
  const project = (x, y, z = 0) => { const v = VP; if (!v) return [0, 0]; const w = v[3] * x + v[7] * y + v[11] * z + v[15]; return [((v[0] * x + v[4] * y + v[8] * z + v[12]) / w * .5 + .5), (.5 - (v[1] * x + v[5] * y + v[9] * z + v[13]) / w * .5)] };
  const unproject = (sx, sy) => { // 画面の点 → z=0 の面
    const f = 1 / Math.tan(S.fov / 2), as = W / H, X = (sx * 2 - 1 - S.ox * 2) / f * as, Y = (1 - sy * 2 - S.oy * 2) / f, T = [S.tx, S.ty, S.tz], z = nrm([eye[0] - T[0], eye[1] - T[1], eye[2] - T[2]]), x = nrm(crs([0, 1, 0], z)), y = crs(z, x), d = [0, 1, 2].map(k => x[k] * X + y[k] * Y - z[k]), t = -eye[2] / d[2]; return [eye[0] + d[0] * t, eye[1] + d[1] * t] };
  return { S, size, frame, project, unproject, line, gl, get n() { return n }, fl: !!fl };
}
Object.assign(window, { Bane, Kata: { N, NO, BI, TEN, flat, stroke, mix, cl, ss, TAU } });
})();
