import{VSU,GL,prog,setup}from'./hikari.js?v=dc5274ef';
// 絹のひも：細い糸を束ねた3本を、本当によった形で描く。先は金糸で巻いて、房にする
const TAU='6.2831853';
const NAWA=`#version 300 es
precision highp float;precision highp int;
in vec3 aV;uniform highp sampler2D uPath;uniform int uRow,uN;uniform float uR,uFrom,uTo,uTail;
out vec3 vP,vN,vF;out vec3 vQ;out float vW;
${VSU}
vec4 g(int i){return texelFetch(uPath,ivec2(clamp(i,0,uN-1),uRow),0);}
void main(){int i=int(aV.x);vec4 a=g(i-2),b=g(i+2),c=g(i);vec3 T=normalize(b.xyz-a.xyz);float s=c.w;
 vec3 N=normalize(vec3(-T.y,T.x,0.)+vec3(1e-5)),B=cross(T,N);if(B.z<0.)B=-B;
 float e=uTail>0.?uTo-s:s-uFrom;float w=smoothstep(uR*2.35,uR*2.15,e);                  // 先は巻いた所
 float pitch=uR*5.6,ph=s/pitch*${TAU}+aV.y*${TAU}/3.,mu=sin(s/uR*.83+aV.y*2.4)*.022+sin(s/uR*2.1+aV.y*4.1)*.014,R1=uR*.52*(1.-w),A=mix(uR*(.492+mu),uR*(.98+.05*sin(e/uR*7.)),w);
 vec3 E=cos(ph)*N+sin(ph)*B,Ts=normalize(T*pitch/${TAU}+R1*(-sin(ph)*N+cos(ph)*B)),F=cross(Ts,E);
 float th=aV.z*${TAU};vec3 n=cos(th)*E+sin(th)*F;vP=c.xyz+E*R1+n*A;vN=n;vF=Ts;vQ=vec3(s/uR,th,aV.y);vW=w;gl_Position=utsu(vP);
 float d=min(s-uFrom,uTo-s);if(d<-uR*4.)gl_Position=vec4(2.,2.,2.,1.);}`;
const FUSA=`#version 300 es
precision highp float;precision highp int;
in vec3 aV;uniform vec3 uE,uET;uniform float uR,uLen;out vec3 vP,vN,vF;out vec3 vQ;out float vW;
${VSU}
float h(float n){return fract(sin(n*127.1)*43758.5453);}
void main(){float k=float(gl_InstanceID),v=aV.y,al=h(k+.3)*${TAU},ro=sqrt(h(k+7.7)),L=uLen*(.90+.10*h(k+3.1));
 vec3 n1=normalize(vec3(-uET.y,uET.x,0.)+vec3(1e-5)),n2=vec3(0,0,1);
 vec3 p=vec3(0.),q;for(int j=0;j<2;j++){float t=v+float(j)*.03;float rad=uR*(.62+.62*smoothstep(0.,.35,t)-.10*t);
  vec3 o=uE+L*(uET*(t-.42*t*t)+vec3(0.,.52,0.)*t*t)+(cos(al)*n1+sin(al)*n2)*ro*rad+n1*sin(t*7.+k*1.7)*uR*.05*t;if(j==0)p=o;else q=o;}
 vec3 T=normalize(q-p),S=normalize(vec3(-T.y,T.x,0.)+vec3(1e-5));float x=aV.x;vP=p+S*x*uR*.075;vN=normalize(S*x*.9+(cos(al)*n1+sin(al)*n2)*.8*ro+vec3(0,0,.55));vF=T;vQ=vec3(v*20.,k,3.);vW=0.;gl_Position=utsu(vP);}`;
const KE=`#version 300 es
precision highp float;precision highp int;
in vec3 aV;uniform highp sampler2D uPath;uniform int uRow,uN;uniform float uR,uFrom,uTo,uTail;out float vA;out vec3 vP;
${VSU}
float h(float n){return fract(sin(n*91.7)*43758.5453);}
vec4 g(int i){return texelFetch(uPath,ivec2(clamp(i,0,uN-1),uRow),0);}
void main(){float k=float(gl_InstanceID)+float(uRow)*5000.;int i=int(h(k)*float(uN));vec4 a=g(i-2),b=g(i+2),c=g(i);vec3 T=normalize(b.xyz-a.xyz),N=normalize(vec3(-T.y,T.x,0.)+vec3(1e-5)),B=vec3(0,0,1);
 float al=h(k+.7)*6.2832,v=aV.y,l=uR*(.18+.55*h(k+2.)*h(k+5.));vec3 r=cos(al)*N+sin(al)*B;vec3 d=normalize(T*(h(k+9.)-.5)*2.6+r*.55);
 vec3 p=c.xyz+r*uR*.94+d*l*v+T*sin(v*3.+k)*l*.22+N*cos(v*2.6+k*3.)*l*.14;vec2 s=normalize(vec2(-d.y,d.x)+1e-4);p.xy+=s*aV.x*.30;vP=p;vA=(1.-v*.75)*step(uFrom+uR*2.6,c.w)*step(c.w,uTo-uR*2.6);gl_Position=utsu(p);}`;
const NONE=`#version 300 es
precision highp float;in vec3 vQ;uniform float uR,uFrom,uTo;void main(){float s=vQ.x*uR;if(vQ.z<2.5&&(s<uFrom||s>uTo))discard;}`;
const ITO=`#version 300 es
precision highp float;in vec3 vP,vN,vF;in vec3 vQ;in float vW;uniform float uR,uFrom,uTo;uniform vec3 uCo,uTsu;out vec4 o;
${GL}
void main(){float s=vQ.x*uR;if(vQ.z<2.5&&(s<uFrom||s>uTo))discard;
 vec3 N=normalize(vN),F=normalize(vF),e=normalize(cross(N,F));float px=uR*uQ,fine=smoothstep(7.,17.,px);
 vec3 al=uCo,sc=uTsu;float ao=1.,ha=1.;
 if(vW>.5){ // 金糸：細い輪を重ねて巻く
  float f=fract(vQ.x*7.)-.5;N=normalize(N+F*f*1.5);al=vec3(.36,.20,.055);sc=vec3(1.,.70,.30);ao=1.-smoothstep(.28,.5,abs(f))*.6;F=e;}
 else if(vQ.z<2.5){ // 木綿：1本の中に、ゆるくよった9本の糸。糸は細いせんいの束で、つやがない
  float x=vQ.x,k=vQ.y/${TAU}*9.+x*1.05,f=fract(k)-.5,id=mod(floor(k),9.)+vQ.z*9.,b=smoothstep(12.,26.,px);
  float s0=n1(vec2(k*2.6+x*1.3,x*.8+id*5.))-.5,s1=n1(vec2(k*6.+x*3.,x*1.5+id*9.))-.5,s2=n1(vec2(k*15.+x*7.,x*2.6))-.5,s3=n1(vec2(x*.55+vQ.z*9.,vQ.y*.6))-.5;
  float se=s0*.55+s1*.75*fine+s2*.60*b;
  N=normalize(N+e*(f*.62+s0*.40+s1*.85*fine+s2*.75*b)+F*(s1*.25));F=normalize(F-e*.30);
  ao=1.-smoothstep(.22,.5,abs(f))*.30;al*=(1.+se*.85+s3*.22)*mix(.93,1.07,h1(vec2(id,2.)));al=mix(al,al+uTsu*.10,smoothstep(.12,.42,se)*fine);ha=.5;}
 else{al*=.72+.5*h1(vec2(vQ.y,1.));ha=.6+.8*h1(vec2(vQ.y,4.));}
 vec3 p=vP+normalize(vN)*1.4;vec3 E,B;float op=sora(p,N,1.2,2.4,E,B);float v=kagi(p,uR*.22,1.4,5);
 float nl=dot(N,uL);vec3 H=normalize(uL+vec3(0,0,1)),key=vec3(1.10,1.02,.93)*v;E*=mix(vec3(1.),hane(op*ao,al),.62);
 vec3 c=al*(E*1.08*ao+key*mix(max(nl,0.),max(nl*.8+.2,0.),.55)*mix(1.,ao,.5)*.98+vec3(.80,.50,.46)*.10*(1.2-N.z)*op);
 float t=dot(F,H),sn=sqrt(max(0.,1.-t*t)),g=smoothstep(-.15,.5,nl);
 if(vW>.5){vec3 sp=sc*(pow(sn,90.)*.42+pow(sn,14.)*.13)*g*key;for(int i=0;i<${16};i+=2){vec3 h=normalize(uD[i]+vec3(0,0,1));float q=dot(F,h);sp+=sc*uC[i]*pow(max(0.,1.-q*q),18.)*.30*max(dot(N,uD[i])+.15,0.)*op;}c=(c+sp*2.1)*ao;}
 else{c+=sc*key*g*pow(sn,10.)*.030*ha;c+=mix(sc,vec3(1.),.25)*pow(1.-max(N.z,0.),2.6)*(E*.085+key*g*.05)*op;} // 木綿のうぶ毛が、ふちで光をふくむ
 o=vec4(gen(c),1.);}`;
const KEF=`#version 300 es
precision highp float;in float vA;in vec3 vP;uniform vec3 uTsu,uCo;out vec4 o;
${GL}
void main(){if(vA<.01)discard;float v=kagi(vP,2.,2.,3);o=vec4(gen((uCo*1.1+uTsu*.16)*(.45+.75*v)),vA*.42);}`;
export function himo(gl,N){
  const AT=['aV'],A={m:prog(gl,NAWA,ITO,AT),z:prog(gl,NAWA,NONE,AT)},T={m:prog(gl,FUSA,ITO,AT),z:prog(gl,FUSA,NONE,AT)},K=prog(gl,KE,KEF,AT);
  const buf=(v,ix)=>{const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(ix),gl.STATIC_DRAW);gl.bindVertexArray(null);return{a,n:ix.length}};
  const M=12,v=[],ix=[];for(let k=0;k<3;k++){const o=v.length/3;for(let i=0;i<N;i++)for(let j=0;j<=M;j++)v.push(i,k,j/M);for(let i=0;i<N-1;i++)for(let j=0;j<M;j++){const a=o+i*(M+1)+j,b=a+M+1;ix.push(a,b,a+1,a+1,b,b+1)}}
  const nawa=buf(v,ix),st=n=>{const v=[],ix=[];for(let i=0;i<=n;i++)v.push(-1,i/n,0,0,i/n,0,1,i/n,0);for(let i=0;i<n;i++)for(let k=0;k<2;k++){const a=i*3+k;ix.push(a,a+1,a+3,a+1,a+4,a+3)}return buf(v,ix)},fusa=st(12),ke=st(4);
  const tx=gl.createTexture(),px=new Float32Array(N*2*4);gl.bindTexture(gl.TEXTURE_2D,tx);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32F,N,2);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
  let H=[];
  return{
    // c=[道A,道B]、e=0〜1 のび具合
    okuru(cs,e,r,zs){H=[];cs.forEach((c,k)=>{const p=c.p;let s=0;for(let i=0;i<N;i++){const o=(k*N+i)*4,z=p[i*3+2]*zs;if(i)s+=Math.hypot(p[i*3]-p[i*3-3],p[i*3+1]-p[i*3-2],z-p[i*3-1]*zs);px[o]=p[i*3];px[o+1]=p[i*3+1];px[o+2]=z;px[o+3]=s}
        const h={k,s,from:k?s*(1-e):-r*3,to:k?s+r*3:s*e,tail:k?-1:1},w=k?h.from:h.to;let i=0;while(i<N-2&&px[(k*N+i+1)*4+3]<w)i++;const o=(k*N+i)*4,q=(k*N+Math.max(0,Math.min(N-1,k?i+6:i-6)))*4,d=[px[o]-px[q],px[o+1]-px[q+1],px[o+2]-px[q+2]],l=Math.hypot(...d)||1;h.e=[px[o],px[o+1],px[o+2]];h.d=d.map(a=>a/l);h.on=e>.004;H.push(h)});
      gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,tx);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,N,2,gl.RGBA,gl.FLOAT,px)},
    egaku(E,z,r,iro,q){for(const h of H){if(!h.on)continue;
        for(const[P,m,n]of[[z?A.z:A.m,nawa,0],[z?T.z:T.m,fusa,150]]){gl.useProgram(P.p);const u=P.u;setup(gl,u,E);gl.uniform1f(u.uR,r);if(u.uFrom)gl.uniform1f(u.uFrom,h.from);if(u.uTo)gl.uniform1f(u.uTo,h.to);
          if(!n){gl.uniform1i(u.uPath,2);gl.uniform1i(u.uRow,h.k);gl.uniform1i(u.uN,N);gl.uniform1f(u.uTail,h.tail)}else{gl.uniform3fv(u.uE,h.e);gl.uniform3fv(u.uET,h.d);gl.uniform1f(u.uLen,r*(E.H>E.W*1.16?3.2:4.4))}
          if(!z){gl.uniform3fv(u.uCo,iro[h.k][0]);gl.uniform3fv(u.uTsu,iro[h.k][1]);gl.uniform1f(u.uQ,q)}
          gl.bindVertexArray(m.a);n?gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0,n):gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)}}gl.bindVertexArray(null)},
    // ほつれた細い毛
    kewa(E,r,iro){gl.useProgram(K.p);const u=K.u;setup(gl,u,E);gl.uniform1i(u.uPath,2);gl.uniform1i(u.uN,N);gl.uniform1f(u.uR,r);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.bindVertexArray(ke.a);
      for(const h of H){if(!h.on)continue;gl.uniform1i(u.uRow,h.k);gl.uniform1f(u.uFrom,h.from);gl.uniform1f(u.uTo,h.to);gl.uniform3fv(u.uCo,iro[h.k][0]);gl.uniform3fv(u.uTsu,iro[h.k][1]);gl.drawElementsInstanced(gl.TRIANGLES,ke.n,gl.UNSIGNED_INT,0,1500)}
      gl.bindVertexArray(null);gl.depthMask(true);gl.disable(gl.BLEND)}}}
