// 泡だらけの窓。ゴムべらが通った所だけ、うしろの看板の字と空が見える（WebGL2、外部の部品なし）
const $=s=>document.querySelector(s),cv=$('#c'),R=document.documentElement,gl=cv.getContext('webgl2',{antialias:false,alpha:false});
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mx=(a,b,t)=>a+(b-a)*t;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const VS=`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
const FS=`#version 300 es
precision highp float;uniform vec2 uRes;uniform vec4 uWin;uniform float uT,uQ;uniform sampler2D uM,uL;out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec2 h2(vec2 p){return vec2(h(p),h(p+19.19));}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.1+3.)*.28+n(p*4.3+7.)*.17;}
vec3 sora(vec2 p){ // 洗剤の箱のような放射の空
 vec2 c=vec2(uWin.z*.5,uWin.w*1.02);vec2 d=p-c;float a=atan(d.x,d.y)+uT*.022,r=length(d)/uRes.y;
 float s=sin(a*17.),w=fwidth(a*17.)*1.1;if(w>1.)w=.02;float k=smoothstep(-w,w,s);
 vec3 A=mix(vec3(.05,.42,.93),vec3(.02,.25,.80),smoothstep(.1,1.25,r)),B=mix(vec3(.30,.72,1.),vec3(.08,.47,.95),smoothstep(.1,1.25,r));
 return mix(mix(A,B,k),vec3(.80,.94,1.),.75*smoothstep(.62,.0,r));}
vec3 ushiro(vec2 p){vec3 c=sora(p);vec4 t=texture(uL,p/uRes);return c*(1.-t.a)+t.rgb;}
// 泡の1段。細かさごとに、いちばん手前の1つを丸い玉として塗る
void tama(vec2 p,float sc,float dens,float amt,inout vec3 c,inout float al){
 vec2 g=p*sc,i=floor(g);float best=0.;vec2 bo;float br=1.,bi=0.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 j=i+vec2(x,y);float e=h(j+sc);if(e>dens)continue;
  vec2 q=j+.5+(h2(j+sc*2.)-.5)*.8+.05*sin(uT*.7+e*40.+vec2(0.,1.6));float r=mix(.30,.72,h(j+sc*3.))*smoothstep(e*.55,e*.55+.35,amt);
  if(r<.02)continue;vec2 d=g-q;float k=1.-length(d)/r;if(k>best){best=k;bo=d/r;br=r;bi=e;}}
 if(best>0.){float l=length(bo),z=sqrt(max(0.,1.-l*l));vec3 N=vec3(bo,z);
  float rim=smoothstep(.55,.98,l),aa=smoothstep(0.,.10,best);
  vec3 b=mix(c*vec3(.945,.975,1.),vec3(1.),rim*.66);
  b*=1.-(sc>50.?.09:.15)*smoothstep(-.2,.9,dot(N,normalize(vec3(.45,.75,.1))))*(1.-rim*.4);
  b+=(.5+.5*cos(6.283*(vec3(0.,.33,.67)+l*1.3+bi*3.+bo.y*.35))-.5)*.20*smoothstep(.35,.9,l);
  b+=1.1*smoothstep(.20,.06,length(bo-vec2(-.38,-.46)))+.5*smoothstep(.13,.04,length(bo-vec2(.40,.48)));
  c=mix(c,min(b,1.04),aa);al=max(al,aa);}
}
float awaM(vec2 p){return texture(uM,p/uRes).r;}
void main(){
 vec2 p=vec2(gl_FragCoord.x,uRes.y*uQ-gl_FragCoord.y)/uQ;vec2 u=p/uRes.y;
 float m=awaM(p);float fz=fb(u*9.)*.62+n(u*46.)*.38;
 float a=smoothstep(.40,.50,m+(fz-.5)*.55);
 // ガラスのしずく（うしろの絵が、さかさに小さく映る）
 vec2 off=vec2(0.);float hl=0.;{vec2 g=u*17.,i=floor(g);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 j=i+vec2(x,y);float e=h(j+4.);if(e>.13)continue;vec2 q=j+.5+(h2(j+8.)-.5)*.7;float r=.07+.17*h(j+5.);vec2 d=(g-q)*vec2(1.,.84);float l=length(d)/r;if(l<1.){off=-d/r*sqrt(1.-l*l)*0.+d*(-2.4)*46./17.;hl=smoothstep(.45,.1,length(d/r-vec2(-.35,-.4)))*.9-.20*smoothstep(.55,1.,l);}}}
 vec3 c=ushiro(p+off*uRes.y*.012);c+=hl;
 float film=smoothstep(.02,.36,m);c=mix(c,vec3(.90,.96,1.),film*(.18+.34*n(vec2(u.x*7.,u.y*70.))));
 // ふいたガラスの斜めの照り
 float sj=u.x*.86+u.y*.5;float teri=smoothstep(.0,.006,fract(sj*.62+.1)-.34)*smoothstep(.0,.006,.50-fract(sj*.62+.1))+.6*smoothstep(.0,.006,fract(sj*.62+.1)-.525)*smoothstep(.0,.006,.555-fract(sj*.62+.1));
 c+=teri*.075;
 float sh=smoothstep(.36,.56,awaM(p-vec2(.006,.012)*uRes.y)+(fz-.5)*.55);c*=1.-.36*sh*vec3(1.,.72,.38)*(1.-a);
 if(a>.002){
  float th=smoothstep(.44,.95,m+(fz-.5)*.4);
  float mk=fb(u*4.2+2.),mk2=fb(u*4.2+2.+vec2(.05,.09));vec3 f=mix(vec3(.80,.905,1.),vec3(1.),clamp(.55+.6*mk+(mk-mk2)*3.4,0.,1.));float al=0.;
  float amt=clamp(th*1.25+.12,0.,1.);
  tama(u,62.,.96,1.,f,al);tama(u+3.,31.,.62,amt,f,al);tama(u+7.,15.,.40,amt,f,al);tama(u+11.,7.6,.26,amt*.92,f,al);
  f*=(1.-.16*(1.-smoothstep(.0,.55,th)))*(.93+.10*smoothstep(.2,.75,mk));
  c=mix(c,f,a);}
 // 白い窓わく
 float d=min(min(p.x-uWin.x,uWin.z-p.x),min(p.y-uWin.y,uWin.w-p.y));
 c*=1.-.34*(1.-smoothstep(0.,uRes.y*.038,p.y-uWin.y))*step(0.,d)*vec3(1.,.8,.5);c*=1.-.22*(1.-smoothstep(0.,uRes.y*.012,p.x-uWin.x))*step(0.,d);
 if(d<0.){float e=-d/max(uWin.x,1.);c=mix(vec3(.80,.87,.94),vec3(1.),smoothstep(.0,.22,e));if(p.y<uWin.y||p.x<uWin.x)c*=.965;}
 o=vec4(clamp(c,0.,1.),1.);}`;
let W=1,H=1,q=1,wk=14,dai=112,wh=1,mob=false,U={},tM,tL;
const M=document.createElement('canvas'),m=M.getContext('2d',{alpha:false}),L=document.createElement('canvas'),l=L.getContext('2d');let ms=.5;
function moji(){ // 洗剤の箱の字：厚み・ふち・黄色の面・水のような照り
  const k=Math.min(q,2);L.width=W*k;L.height=H*k;l.setTransform(k,0,0,k,0,0);l.clearRect(0,0,W,H);
  const F=s=>`400 ${s}px Shrikhand`,ww=W-wk*2;l.font=F(100);const a=l.measureText('Squeaky').width/100,b=l.measureText('Clean').width/100;
  let s1=Math.min(ww*(mob?.90:.80)/a,(wh-wk)*.47),s2=mob?Math.min(ww*.77/b,(wh-wk)*.4):s1*1.02;const kat=mob?-.10:-.075;
  const cy=wk+(wh-wk)*.5,put=[['Squeaky',W*.5-(mob?ww*.45:s1*a*.54),cy-s1*(mob?.18:.06),s1],['Clean',mob?W-wk-ww*.04-s2*b:W*.5-s1*a*.54+s1*a*1.05-s2*b,cy+s2*(mob?.80:.80),s2]];
  l.save();l.translate(W*.5,cy);l.rotate(kat);l.translate(-W*.5,-cy);l.lineJoin='round';l.textBaseline='alphabetic';
  const each=f=>{for(const[t,x,y,s]of put){l.font=F(s);f(t,x,y,s)}};
  each((t,x,y,s)=>{l.strokeStyle=l.fillStyle='#071547';l.lineWidth=s*.115;for(let i=Math.round(s*.085);i>=0;i--)l.strokeText(t,x+i*.72,y+i)});
  each((t,x,y,s)=>{l.strokeStyle='#fff';l.lineWidth=s*.052;l.strokeText(t,x,y)});
  each((t,x,y,s)=>{const g=l.createLinearGradient(0,y-s*.74,0,y+s*.1);g.addColorStop(0,'#fff27a');g.addColorStop(.42,'#ffd91f');g.addColorStop(1,'#ff9d00');l.fillStyle=g;l.fillText(t,x,y)});
  // 照り：字の形に切り抜いた白い波
  const S=document.createElement('canvas');S.width=L.width;S.height=L.height;const c=S.getContext('2d');c.setTransform(l.getTransform());c.textBaseline='alphabetic';
  for(const[t,x,y,s]of put){c.font=F(s);c.fillStyle='#fff';c.fillText(t,x,y)}
  c.globalCompositeOperation='destination-out';for(const[t,x,y,s]of put){c.font=F(s);c.fillText(t,x+s*.022,y+s*.034)}
  l.setTransform(1,0,0,1,0,0);l.globalAlpha=.92;l.drawImage(S,0,0);l.globalAlpha=1;l.restore();
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tL);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,L);
}
function gpu(){
  const S=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
  const p=gl.createProgram();gl.attachShader(p,S(gl.VERTEX_SHADER,VS));gl.attachShader(p,S(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  for(const n of['uRes','uWin','uT','uQ','uM','uL'])U[n]=gl.getUniformLocation(p,n);
  const T=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t};tM=T();tL=T();gl.uniform1i(U.uM,0);gl.uniform1i(U.uL,1);
}
// ゴムべら
const he=$('#hera');let B=200,hx=0,hy=0,ha=0,ho=0,pX=0,pY=0,pA=0,vx0=1,vy0=0;
function hera(){const b=B,g=b*.055;he.innerHTML=`<svg style="left:0;top:0"><defs>
 <linearGradient id="a" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8fa1b5"/><stop offset=".25" stop-color="#fff"/><stop offset=".6" stop-color="#b9c7d6"/><stop offset="1" stop-color="#7488a0"/></linearGradient>
 <linearGradient id="d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a5c"/><stop offset=".45" stop-color="#ef3e2c"/><stop offset="1" stop-color="#a81d18"/></linearGradient></defs>
 <path d="M${-g*3.2} ${-g*.62} L${-g*8.5} ${-g*.5} Q${-g*9.4} ${-g*.9} ${-g*10.4} ${-g*.78} L${-g*19} ${-g*.95} Q${-g*20.6} 0 ${-g*19} ${g*.95} L${-g*10.4} ${g*.78} Q${-g*9.4} ${g*.9} ${-g*8.5} ${g*.5} L${-g*3.2} ${g*.62}Z" fill="url(#d)"/>
 <path d="M${-g*18.2} ${-g*.36} L${-g*10.6} ${-g*.3}" stroke="#ffb3a0" stroke-width="${g*.2}" stroke-linecap="round"/>
 <path d="M${-g*1.2} ${-g*3.4} L${-g*3.8} ${-g*.9} L${-g*3.8} ${g*.9} L${-g*1.2} ${g*3.4}Z" fill="#c9d5e2" stroke="#8a9cb1" stroke-width="1"/>
 <rect x="${-g*1.5}" y="${-b/2}" width="${g*1.15}" height="${b}" rx="${g*.3}" fill="url(#a)"/>
 <rect x="${-g*.4}" y="${-b/2-g*.12}" width="${g*.5}" height="${b+g*.24}" rx="${g*.18}" fill="#141a2b"/></svg>`}
// 始まり・ひとりでにふく時の道：上から下へ、右左右
function michi(u){const n=mob?5:3,top=wk,ht=wh-wk,lane=ht/n,k=cl(u)*(n)-1e-6,i=Math.min(n-1,Math.floor(k)),f=k-i,dir=i%2?-1:1;
  const e=f<.5?2*f*f:1-Math.pow(-2*f+2,2)/2,x0=wk-B*.35,x1=W-wk+B*.35;const x=dir>0?mx(x0,x1,e):mx(x1,x0,e);
  const y=top+lane*(i+.5)+ (i<n-1?sm(.86,1,f)*lane*.5:0)-(i>0?(1-sm(0,.14,f))*lane*.5:0);return[x,y,dir>0?0:Math.PI]}
const D=[];let now=0,last=0,t0=0,fuku=calm?9:-.45,mode='auto',idle=0,cnt=0,ux=0,uy=0,uin=false,amount=1,kaeru=0,shiri=0;
function fuki(ax,ay,aa,bx,by,ba){ // 前の位置と今の位置のあいだの面をふき取る
  const h=B/2,P=(x,y,a,s)=>[x-Math.sin(a)*h*s,y+Math.cos(a)*h*s],[a1,a2,b2,b1]=[P(ax,ay,aa,-1),P(ax,ay,aa,1),P(bx,by,ba,1),P(bx,by,ba,-1)];
  const d=Math.hypot(bx-ax,by-ay);if(d<.4)return;
  m.fillStyle='#000';m.beginPath();m.moveTo(...a1);m.lineTo(...a2);m.lineTo(...b2);m.lineTo(...b1);m.closePath();m.fill();m.strokeStyle='#000';m.lineWidth=3;m.stroke();
  for(const[p0,p1]of(mode==='auto'?[a1[1]>a2[1]?[a1,b1]:[a2,b2]]:[[a1,b1],[a2,b2]])){const g=6+Math.random()*9;for(let k=0;k<2;k++){const u=Math.random(),x=mx(p0[0],p1[0],u)+(Math.random()-.5)*8,y=mx(p0[1],p1[1],u)+(Math.random()-.5)*8,r=g*(1+Math.random());const c=m.createRadialGradient(x,y,0,x,y,r);c.addColorStop(0,'rgba(255,255,255,.55)');c.addColorStop(1,'rgba(255,255,255,0)');m.fillStyle=c;m.fillRect(x-r,y-r,r*2,r*2)}}
  if(Math.random()<d/260&&D.length<26){const u=Math.random(),low=b1[1]>b2[1]?b1:b2;D.push({x:mix2(a1[0],b2[0],u),y:Math.max(low[1],ay)-Math.random()*B*.3,v:20,g:60+Math.random()*wh*.42,r:1.6+Math.random()*2.6,w:0})}
}
const mix2=(a,b,u)=>a+(b-a)*u;
function tare(dt){for(let i=D.length-1;i>=0;i--){const d=D[i];d.w-=dt;if(d.w<0){d.v=d.v>40&&Math.random()<.02?8:Math.min(230,d.v+dt*190*Math.random());}const s=d.v*dt;m.strokeStyle='#000';m.lineCap='round';m.lineWidth=d.r*2;m.beginPath();m.moveTo(d.x,d.y);d.x+=(Math.random()-.5)*.9;d.y+=s;m.lineTo(d.x,d.y);m.stroke();d.g-=s;if(d.g<0||d.y>wh+20)D.splice(i,1)}}
function nokoru(a){ // すみに残る泡
  m.save();const cx=W*.5,cy=wk+(wh-wk)*.49;m.translate(cx,cy);m.scale(W*.5,(wh-wk)*.5);
  const r=m.createRadialGradient(0,0,mob?.98:.90,0,0,1.42);r.addColorStop(0,'rgba(255,255,255,0)');r.addColorStop(1,`rgba(255,255,255,${a})`);m.fillStyle=r;m.fillRect(-1.05,-1.05,2.1,2.1);m.restore();
  const h=(wh-wk)*.10,b=m.createLinearGradient(0,wh-h,0,wh+h*.2);b.addColorStop(0,'rgba(255,255,255,0)');b.addColorStop(1,`rgba(255,255,255,${a})`);m.fillStyle=b;m.fillRect(0,wh-h,W,h*1.5)}
function hakaru(first){W=innerWidth;H=innerHeight;mob=W<=760;const cs=getComputedStyle(R);wk=parseFloat(cs.getPropertyValue('--wk'));dai=$('.dai').offsetHeight;wh=H-dai+4;
  q=Math.min(devicePixelRatio||1,W>1500?1.5:2)*qk;cv.width=Math.round(W*q);cv.height=Math.round(H*q);ms=Math.min(1,900/W);
  const keep=document.createElement('canvas');if(!first){keep.width=M.width;keep.height=M.height;keep.getContext('2d').drawImage(M,0,0)}
  M.width=Math.round(W*ms);M.height=Math.round(H*ms);m.fillStyle='#fff';m.fillRect(0,0,M.width,M.height);if(!first)m.drawImage(keep,0,0,M.width,M.height);m.setTransform(ms,0,0,ms,0,0);
  B=mob?(wh-wk)/5*1.34:(wh-wk)/3*1.26;hera();moji()}
let qk=1,slow=16,sc=0,hako=0,mae=0,tome=false; // 下げても速くならなければ（30コマ上限の環境）元に戻す
function awadatsu(k){m.fillStyle=`rgba(255,255,255,${k})`;m.fillRect(0,0,W,H)}
function loop(ts){requestAnimationFrame(loop);if(document.hidden){last=0;return}
  const dt=last?Math.min((ts-last)/1000,.05):.016;if(last&&ts-last<200){slow=slow*.94+(ts-last)*.06;if(++sc>50&&!tome){if(mae&&slow>mae*.88){qk=1;tome=true;hakaru()}else if(slow>24&&qk>.5){mae=slow;qk*=.8;sc=0;hakaru()}else mae=0}}last=ts;now+=dt;
  if(mode==='auto'){fuku+=dt/(mob?3.0:2.3);const u=fuku;
    if(u<0){[hx,hy,ha]=michi(0);pX=hx;pY=hy;pA=ha;ho+=(1-ho)*Math.min(1,dt*14)}
    else if(u<1){const n=4;ho=1;for(let i=1;i<=n;i++){const[x,y,a]=michi(u-dt/(mob?3.0:2.3)*(1-i/n));let d=a-ha;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;ha+=d*Math.min(1,dt/n*20);hx=x;hy=y;fuki(pX,pY,pA,hx,hy,ha);pX=hx;pY=hy;pA=ha}}
    else{mode='rest';idle=0}}
  else{idle+=dt;const act=uin&&shiri<4;shiri+=dt;
    if(act){const e=Math.min(1,dt*16),x=hx+(ux-hx)*e,y=hy+(uy-hy)*e,dx=x-hx,dy=y-hy,s=Math.hypot(dx,dy);if(s>.6){vx0=mx(vx0,dx/s,.25);vy0=mx(vy0,dy/s,.25)}const ta=Math.atan2(vy0,vx0);let d=ta-ha;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;ha+=d*Math.min(1,dt*11);hx=x;hy=y;ho+=(1-ho)*Math.min(1,dt*10);fuki(pX,pY,pA,hx,hy,ha);pX=hx;pY=hy;pA=ha}
    else{ho+=(0-ho)*Math.min(1,dt*5)}
    if(!calm){if(kaeru>0){kaeru-=dt;awadatsu(.028);if(kaeru<=0&&!act){mode='auto';fuku=-.35;[hx,hy,ha]=michi(0);pX=hx;pY=hy;pA=ha}}
      else if(idle>(act?7:11)){idle=0;kaeru=1.9}
      else if(kaeru<=0&&++hako%14===0)nokoru(.24)}}
  tare(dt);he.style.opacity=ho.toFixed(3);he.style.transform=`translate(${hx.toFixed(1)}px,${hy.toFixed(1)}px) rotate(${ha.toFixed(4)}rad)`;
  egaku()}
function egaku(){gl.viewport(0,0,cv.width,cv.height);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tM);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,M);
  gl.uniform2f(U.uRes,W,H);gl.uniform4f(U.uWin,wk,wk,W-wk,wh);gl.uniform1f(U.uT,calm?0:now);gl.uniform1f(U.uQ,cv.height/H);gl.drawArrays(gl.TRIANGLES,0,3)}
if(gl)try{gpu();R.classList.add('gl');
  document.fonts.load('400 100px Shrikhand').finally(()=>{hakaru(true);addEventListener('resize',()=>hakaru());
    if(calm){m.fillStyle='#000';m.fillRect(0,0,W,H);nokoru(.95);egaku();addEventListener('resize',()=>{m.fillStyle='#000';m.fillRect(0,0,W,H);nokoru(.95);egaku()});return}
    const mv=e=>{const inn=e.target===cv;if(inn&&!uin&&mode!=='auto'){hx=pX=e.clientX;hy=pY=e.clientY;pA=ha}uin=inn;ux=e.clientX;uy=Math.min(e.clientY,wh-B*.1);shiri=0;if(kaeru>0&&kaeru<1.2)kaeru=0};
    addEventListener('pointermove',mv,{passive:true});addEventListener('pointerdown',e=>{if(mode==='auto'&&fuku<.98&&t0===0){t0=1}mv(e)});
    addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')uin=false});document.addEventListener('pointerleave',()=>uin=false);
    requestAnimationFrame(loop)});
}catch(e){console.warn('squeaky',e.message)}
$('#b').addEventListener('click',e=>{e.target.textContent=e.target.textContent==='Book a clean'?'Booked for Monday':'Book a clean'});
