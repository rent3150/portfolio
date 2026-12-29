/* ぽとり：ページと火のつなぎ役 */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ss=x=>{x=cl(x);return x*x*(3-2*x)};
const make=$('.make'),track=$('.track'),mata=$('.mata'),tozai=$('.tozai'),imgW=$('.nishi img'),imgE=$('.higashi img'),red=$('.shina'),foot=$('.foot');
let F=null;try{F=window.Fire&&Fire($('#hi'))}catch(e){console.error(e)}
if(F)root.classList.add('gl');
const S=F&&F.S;
let W=0,H=0,VH=0,Y=0,top={},stages=[],words=[],ring=null,cw=0;

// 「ぽ」の丸だけの型。大きく描いて丸を見つけ、どの大きさの文字からも同じ場所を抜く
let maru=null;
const PAD=.14;
function findMaru(){
  const px=600,p=px*PAD,n=px+2*p,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d',{willReadFrequently:true});
  x.font=px+'px "Zen Antique",serif';x.textBaseline='alphabetic';x.fillText('ぽ',p,p+px*.88);
  const im=x.getImageData(0,0,n,n),d=im.data,seen=new Int32Array(n*n);let id=0,b=null;
  for(let s=0;s<n*n;s++){if(seen[s]||d[s*4+3]<40)continue;id++;const st=[s];let x0=n,x1=0,y0=n,y1=0,a=0;seen[s]=id;
    while(st.length){const k=st.pop(),X=k%n,Yy=k/n|0;a++;if(X<x0)x0=X;if(X>x1)x1=X;if(Yy<y0)y0=Yy;if(Yy>y1)y1=Yy;for(const m of[k-1,k+1,k-n,k+n])if(m>=0&&m<n*n&&!seen[m]&&d[m*4+3]>=40){seen[m]=id;st.push(m)}}
    const w=x1-x0,h=y1-y0;if(a>400&&Math.abs(w-h)<.2*h&&w<px*.35&&w>px*.07&&(!b||x1>b.x1))b={id,x0,x1,y0,y1}}
  if(!b){maru={x:.86,y:.12,r:.09,mask:null};return}
  for(let k=0;k<n*n;k++)d[k*4+3]=seen[k]===b.id?255:0;x.putImageData(im,0,0);
  const m=document.createElement('canvas');m.width=m.height=n;const y=m.getContext('2d');for(let i=0;i<16;i++)y.drawImage(c,6*Math.cos(i*.3927),6*Math.sin(i*.3927));
  maru={x:((b.x0+b.x1)/2-p)/px,y:((b.y0+b.y1)/2-p)/px,r:(b.x1-b.x0)/2/px,mask:m}}
// 文字を1つずつ描く
function glyph(ch,px,cut){
  px=Math.round(px);const p=Math.round(px*PAD),c=document.createElement('canvas');c.width=c.height=px+2*p;const n=c.width,x=c.getContext('2d');
  x.font=px+'px "Zen Antique",serif';x.textBaseline='alphabetic';x.fillStyle='#fff';x.fillText(ch,p,p+px*.88);let ring=null;
  if(cut){if(!maru)findMaru();if(maru.mask){x.globalCompositeOperation='destination-out';x.drawImage(maru.mask,0,0,n,n)}ring={x:maru.x*px,y:maru.y*px,r:maru.r*px,px}}
  return{c,p,px,ring}}

function mark(){const c=$('.mark canvas'),d=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(!w)return;c.width=w*d;c.height=h*d;const g=c.getContext('2d'),col=getComputedStyle(c).color;g.scale(d,d);g.fillStyle=col;
  const z=h*.86;[...'ぽとり'].forEach((ch,i)=>{const G=glyph(ch,z*d*2,!i),k=z/G.px,x=1+i*z*.90,x2=G.c.getContext('2d');x2.globalCompositeOperation='source-in';x2.fillStyle=col;x2.fillRect(0,0,G.c.width,G.c.height);g.drawImage(G.c,x-G.p*k,h*.07-G.p*k,G.c.width*k,G.c.height*k);
    if(G.ring){g.fillStyle='#ff7a1c';g.beginPath();g.arc(x+G.ring.x*k,h*.07+G.ring.y*k,G.ring.r*k,0,7);g.fill()}})}

let dpr=1,q=1;
function layout(){
  const c=$('#hi');W=root.clientWidth;H=F?c.clientHeight:innerHeight;VH=$('.hero').offsetHeight;
  const at=e=>{const r=e.getBoundingClientRect();return{x:r.left,y:r.top+scrollY,w:r.width,h:r.height}};
  top={make:at(make),mata:at(mata),tozai:at(tozai),red:at(red),foot:at(foot),fall:at($('.fall'))};
  stages=$$('.st').map(e=>{const a=at(e);return a.y+a.h*.5});
  cw=track.offsetWidth;mark();
  const mw=$('.mark').getBoundingClientRect().right;moji=$$('.lit span,.st p,.tozai h2,.tozai div,.shina h2,.shina article>div,.tori,.ask,.owari,.foot dl,.note').map(at).filter(a=>a.x<mw&&a.w);
  if(!F)return;
  const cap=W<760?1.9e6:3.1e6;dpr=Math.min(devicePixelRatio||1,Math.sqrt(cap/(W*H)),2)*q;F.size(W,H,dpr);
  const old=words;words=[];
  $$('.hero .lit span,.st .lit span,.hotori span').forEach(e=>{const a=at(e),s=a.w,o=old.find(w=>w.el===e&&Math.abs(w.s-s)<.5&&w.d===dpr);
    let w=o;if(!o){const g=glyph(e.textContent,Math.min(900,s*Math.max(1,dpr)),'ring' in e.dataset),k=s/g.px;w={el:e,s,d:dpr,foot:!!e.closest('.foot'),tex:F.word(g.c),pad:g.p*k,w:g.c.width*k,h:g.c.height*k,ring:g.ring&&{x:g.ring.x*k,y:g.ring.y*k,r:g.ring.r*k}}}
    w.px=a.x-w.pad;w.py=a.y-w.pad;if(w.ring)ring={x:a.x+w.ring.x,y:a.y+w.ring.y,r:w.ring.r};words.push(w)});
  old.forEach(w=>{if(!words.includes(w))F.drop(w.tex)});
}

// 数えの漢数字（火で照らされる大きな数）
const KAN='〇一二三四五六七八九';const kan=n=>n<10?KAN[n]:(n<20?'':KAN[n/10|0])+'十'+(n%10?KAN[n%10]:'');
let cnt=[],cntN=-1;
function setCount(n){if(n===cntN)return;cntN=n;cnt.forEach(w=>F.drop(w.tex));cnt=[];if(n<0)return;const t=[...kan(n)],s=Math.min(W*(W<760?.46:.30),VH*(W<760?.28:.62)),v=W<760;
  t.forEach((ch,i)=>{const g=glyph(ch,Math.min(700,s*dpr)),k=s/g.px;const m=(i-(t.length-1)/2)*s*(v?1.0:1.06),X=n?W/2:W*.72,Yy=n?VH*.52:VH*(v?.245:.47);cnt.push({tex:F.word(g.c),dx:(v?X:X+m)-s/2-g.p*k,dy:(v?Yy+m:Yy)-s/2-g.p*k,w:g.c.width*k,h:g.c.height*k})})}

// 火の位置は、ばねでついてくる
const b={x:0,y:0,vx:0,vy:0,init:false};let lastY=0,born=0,ph=0,drops=0;
/* 上の和紙：送ると揺れ、いまいる場面の1本が長い。ロゴは、下へ送るあいだ隠れる */
const himo=$('#himo'),hs=$$('#himo i'),noren=$('#noren');let kuY=0,sway=0,swv=0,iro='',moji=[];noren.inert=true;
function ue(dt,t,sv){
  swv+=((cl(-sv/Math.max(dt,.001)*.0045,-13,13)-sway)*70-swv*7)*dt;sway+=swv*dt;
  const cur=Y<top.make.y?0:Y<top.tozai.y-VH*.5?1:Y<top.red.y-VH*.5?2:Y<top.mata.y-VH*.5?3:4;
  hs.forEach((e,i)=>{e.style.setProperty('--r',(sway*(1+.22*i)+(calm?0:Math.sin(t*.0013+i*1.4)*.9)).toFixed(2)+'deg');e.style.setProperty('--s',cur===i?1.34:1)});
  if(Math.abs(Y-kuY)>8){root.classList.toggle('kudari',Y>kuY);kuY=Y}
  root.classList.toggle('kabu',moji.some(a=>a.y<Y+66&&a.y+a.h>Y+14));
  const ir=root.classList.contains('red')?'r':root.classList.contains('day')?'d':'n';if(ir!==iro){iro=ir;mark()}}

const game={on:false,t:0,ax:0,ay:0,strain:0,fall:0,fy:0,done:true,px:0,py:0};
function step(dt,t){
  Y=scrollY;const sv=Y-lastY;lastY=Y;
  // 昼：一本を端から端まで
  const mk=Y-top.make.y,burnLen=VH*.95,trav=cl((mk-burnLen*1.12)/(top.make.h-VH-burnLen*1.12));
  if(mk>-VH&&mk<top.make.h)track.style.transform=`translate3d(${(-(cw-W)*trav).toFixed(1)}px,0,0)`;
  const tz=(Y+VH-top.tozai.y)/(top.tozai.h+VH);if(tz>-.1&&tz<1.2&&!calm){const am=W<=900?.09:.34;imgW.style.transform=`translate3d(0,${((.5-tz)*VH*am).toFixed(1)}px,0)`;imgE.style.transform=`translate3d(0,${((tz-.5)*VH*am).toFixed(1)}px,0)`}
  const head=Y+36;root.classList.toggle('past',Y>VH*.7);root.classList.toggle('red',head>top.red.y&&head<top.mata.y);
  const day=head>top.make.y+burnLen*.62&&head<top.red.y;root.classList.toggle('day',day);ue(dt,t,sv);
  if(!F)return;
  const n1=mk<burnLen,n2=Y+H>top.mata.y;S.clip=0;S.burn=0;
  $('#hi').style.visibility=n1||n2?'visible':'hidden';if(!n1&&!n2){b.init=false;return}
  let tx,ty,R,cord=1;
  if(n1){
    const go=ss((Y-VH*.05)/(VH*.75)),cx=W*.5,cy=VH*(W<760?.42:.40);
    tx=mix(ring.x,cx,go);ty=mix(ring.y-Y,cy,go);R=mix(ring.r*.92,W<760?19:cl(W*.021,22,34),go);
    // どの段階か
    let p=0;const mid=Y+VH*.5;if(mid>=stages[0]){p=4;for(let i=0;i<4;i++)if(mid<stages[i+1]){p=i+(mid-stages[i])/(stages[i+1]-stages[i]);break}}
    const age=(t-born)/1000,op=Math.min(ss(age/5.2)*2,2)-(age>9?.45*(.5-.5*Math.cos((age-9)*.42)):0);
    ph=mix(op,p,ss((Y-VH*.12)/(VH*.6)));S.phase=ph;
    S.lit=ss((age-.25)/1.6)*1.0;S.fire=ss((age-.1)/.9);S.quiet=age>1.1;
    // 落ちる
    const fl=cl((Y-(top.fall.y-VH*.45))/(top.make.y-top.fall.y+VH*.42)),dr=cl((fl-.45)/.55);
    if(fl>.12)S.quiet=false;
    if(dr>0){ty=mix(ty,H*.86,dr*dr);S.fire=1-ss((mk/burnLen-.02)/.10);S.lit*=mix(1,.55,dr);cord=1}
    S.dropY=dr>0?cy+R*.2:0;
    S.burn=mk>0?Math.pow(cl(mk/burnLen),1.5)*(Math.hypot(W,H)*1.02+260)+4*ss(mk/40):0;S.burnX=tx;S.burnY=H*.88;
    S.amb=.05;S.drip=0;S.scroll=Y;S.words=words.filter(w=>!w.foot).map(w=>({tex:w.tex,x:w.px,y:w.py-Y,w:w.w,h:w.h}));
    S.ax=tx-R*.9;S.ay=-70;S.H=cl(W*.024,16,36);S.hl=S.H*2.05;
  }else{
    const tp=top.mata.y-Y;S.clip=Math.max(0,tp);const pinY=Math.max(tp,Math.min(0,top.foot.y-Y-VH));R=W<760?19:cl(W*.021,22,34);
    const hx=W*.72,hy=pinY+VH*(W<760?.245:.47);S.burn=0;S.dropY=0;
    if(game.on){game.t+=dt;const k=1-Math.exp(-dt*9);game.ax=mix(game.ax,game.px,k);game.ay=mix(game.ay,game.py,k);tx=game.ax;ty=pinY+game.ay}
    else if(game.hold){tx=game.ax;ty=pinY+game.ay}else{tx=hx;ty=hy}
    const g=game.t,T=[0,5,14,28,35,40];let p=0;for(let i=0;i<5;i++)if(g>=T[i])p=Math.min(4,i+(i<4?(g-T[i])/(T[i+1]-T[i]):0));
    S.phase=p;if(cntN<0)setCount(0);S.words=words.filter(w=>w.foot).map(w=>({tex:w.tex,x:w.px,y:w.py-Y,w:w.w,h:w.h})).concat(cnt.map(w=>({tex:w.tex,x:w.dx,y:w.dy+pinY,w:w.w,h:w.h})));S.scroll=Y;S.ax=tx-R*.9;S.ay=S.clip-70;S.amb=.15;S.drip=tp>0?1:.001;S.H=cl(W*.024,16,36);S.hl=S.H*2.05;
    if(game.on&&!game.fall){S.fire=ss(g/.8);S.lit=ss(g/1.2);S.quiet=g>1.2;setCount(Math.floor(g));
      const hv=game.qx==null||g<.7?0:Math.hypot(game.ax-game.qx,game.ay-game.qy)/Math.max(dt,.004);game.qx=game.ax;game.qy=game.ay;
      const sp=Math.max(Math.hypot(b.vx,b.vy),hv*.8);game.strain=Math.max(0,game.strain+(cl(W<760?(sp-120)/620:(sp-190)/1500,0,1.2)*3.2-.55)*dt);S.tremMul=1+game.strain*5;
      if(game.strain>1||g>=40){game.fall=1e-4;S.quiet=false;game.fy=0;game.end=g;game.st=Math.min(4,Math.floor(p))}}
    else if(game.fall){game.fall+=dt;game.fy+=dt*1900;S.dropOff=(S.dropOff||0)+game.fy*dt;S.quiet=false;S.lit=Math.max(0,S.lit-dt*.9);if(S.dropOff>H*.75)S.fire=Math.max(0,S.fire-dt*6);if(game.fall>1.5)finish()}
    else{S.fire=Math.max(0,S.fire-dt*3);S.lit=Math.max(0,S.lit-dt*2);if(!S.fire)S.quiet=false}
    if(!game.fall)S.dropOff=0;
  }
  // ばね
  if(!b.init||!isFinite(b.x)){b.x=tx;b.y=ty;b.vx=b.vy=0;b.init=true}
  const kk=game.on?150:120,cc=game.on?13:11;for(let i=0;i<3;i++){const h=dt/3;b.vx+=((tx-b.x)*kk-b.vx*cc)*h;b.vy+=((ty-b.y)*kk*1.6-b.vy*cc*1.3)*h;b.x+=b.vx*h;b.y+=b.vy*h}
  if(n1&&(S.dropY||mk>0)){b.y=ty;b.vy=0}
  const lim=n1&&Y<VH*.05?.0:1;const off=R*3.2;const ex=cl(b.x-tx,-off,off)*(lim||.4),ey=cl(b.y-ty,-off,off)*(lim||.4);if(!lim){b.vx*=.9;b.vy*=.9}
  S.x=tx+ex+(calm?0:Math.sin(t*.0009)*1.2);S.y=ty+ey;S.R=R;
  // 糸の先は、玉が落ちたあともその場に残る
  if(S.dropY){S.cx=S.x;S.cy=S.dropY}else if(game.fall){S.cx=S.x;S.cy=S.y;S.y+=S.dropOff||0}else{S.cx=S.x;S.cy=S.y}
  S.bx=mix(S.ax,S.cx,.7)-b.vx*.02;S.by=mix(S.ay,S.cy,.5);S.cord=1;S.smoke=calm?0:1;
}
function finish(){const s=Math.floor(game.end),nm=['蕾','牡丹','松葉','柳','散り菊'][game.st||0];
  $('.kekka').textContent=s>=40?'四十秒。落とさずに、燃やしきりました。':s<1?'つけたとたんに、落ちました。':`${kan(s)}秒。${nm}で、落ちました。`;
  $('#tsuke').textContent='もう一本つける';$('#h-mata').innerHTML='もう一本、<br>つけますか。';game.on=false;game.hold=true;game.fall=0;game.t=0;S.dropOff=0;
  setTimeout(()=>{game.hold=false;root.classList.remove('on');setCount(0);if(Math.abs($('.mata .pin').getBoundingClientRect().top)<VH*.5)$('#tsuke').focus({preventScroll:true})},2600)}
$('#tsuke').addEventListener('click',e=>{if(!F||game.on||game.hold)return;const r=$('.mata .pin').getBoundingClientRect();if(Math.abs(r.top)>4)scrollTo({top:top.mata.y+2,behavior:'instant'});
  Object.assign(game,{on:true,t:0,strain:0,fall:0,end:0,qx:null});game.px=game.ax=W<760?W*.5:W*.5;game.py=game.ay=VH*(W<760?.30:.36);b.init=false;$('.kekka').textContent='';root.classList.add('on');e.target.blur()});
addEventListener('pointermove',e=>{if(!game.on)return;const r=$('.mata .pin').getBoundingClientRect();
  if(game.t<.7&&e.pointerType==='mouse'){game.ox=e.clientX-game.px;game.oy=e.clientY-r.top-game.py;return}
  if(e.pointerType==='mouse'){game.px=cl(e.clientX-(game.ox||0),20,W-20);game.py=cl(e.clientY-r.top-(game.oy||0),60,VH-40)}
  else if(game.lx!=null){game.px=cl(game.px+e.clientX-game.lx,20,W-20);game.py=cl(game.py+e.clientY-game.ly,60,VH-40);game.lx=e.clientX;game.ly=e.clientY}},{passive:true});
addEventListener('pointerdown',e=>{game.lx=e.clientX;game.ly=e.clientY;if(F&&!game.on&&scrollY<VH*.4&&!e.target.closest('a,button'))F.burst(7)},{passive:true});
addEventListener('pointerup',()=>{game.lx=null},{passive:true});
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(root.classList.contains('aki')){aki(false);himo.focus({preventScroll:true})}else if(game.on)game.strain=9});

// のれん：上の和紙を引くと5本が降りる
const aki=on=>{root.classList.toggle('aki',on);himo.setAttribute('aria-expanded',on);himo.setAttribute('aria-label',on?'とじる':'メニュー');noren.inert=!on;if(on)setTimeout(()=>$('a',noren).focus({preventScroll:true}),60)};
himo.addEventListener('click',()=>{if(!game.on)aki(!root.classList.contains('aki'))});
const goY=h=>h==='#hiru'?top.make.y+VH*1.06:h==='#mata'?top.mata.y+4:$(h).getBoundingClientRect().top+scrollY;
$$('.noren a').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();goal=null;scrollTo({top:goY(a.hash),behavior:'instant'});b.init=false;setTimeout(()=>{aki(false);const s=$(a.hash);s.tabIndex=-1;s.style.outline='none';s.focus({preventScroll:true})},calm?0:90)}));
$('.mark').addEventListener('click',e=>{e.preventDefault();goal=null;scrollTo({top:0,behavior:calm||scrollY>VH*2?'instant':'smooth'})});

// 音（はじめは切ってある）。火花1つごとに短い「ぱちっ」を合成する
let ac=null,nz=null,out=null;
$('#oto').addEventListener('click',e=>{const on=e.currentTarget.getAttribute('aria-pressed')!=='true';e.currentTarget.setAttribute('aria-pressed',on);
  if(on&&!ac){ac=new(window.AudioContext||webkitAudioContext)();nz=ac.createBuffer(1,ac.sampleRate*.25,ac.sampleRate);const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1);out=ac.createGain();out.connect(ac.destination)}
  if(ac){out.gain.value=on?.5:0;on?ac.resume():ac.suspend()}});
if(F){let last=0;S.onSpark=L=>{if(!ac||ac.state!=='running')return;const t=ac.currentTime;if(t-last<.018)return;last=t;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),p=ac.createStereoPanner();s.buffer=nz;f.type='bandpass';f.frequency.value=2400+Math.random()*4800;f.Q.value=1.4;p.pan.value=Math.random()*1.4-.7;const v=.10+.22*Math.min(1.4,L)*Math.random();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0004,t+.022+.05*Math.random());s.connect(f).connect(g).connect(p).connect(out);s.start(t,Math.random()*.12,.1)};
  if(calm)F.calm()}

// 取り置き
const items=$$('.shina article').map(a=>{const n=document.createElement('div');n.className='num';n.setAttribute('role','group');n.setAttribute('aria-label',a.dataset.name+'の数');n.innerHTML='<button type="button" aria-label="減らす">−</button><output>0</output><button type="button" aria-label="増やす">＋</button>';$('div',a).append(n);const o={name:a.dataset.name,yen:+a.dataset.yen,q:0};const[m,p]=$$('button',n);const set=d=>{o.q=cl(o.q+d,0,9);$('output',n).textContent=o.q;sum()};m.onclick=()=>set(-1);p.onclick=()=>set(1);return o});
function sum(){const y=items.reduce((s,o)=>s+o.q*o.yen,0),l=items.filter(o=>o.q).map(o=>`${o.name}を${o.q}箱`).join('、');$('#sum').textContent=y?`${l}。${y.toLocaleString()}円。`:'数を選ぶと、取り置きできます。';$('.tori button').disabled=!y}
$('.tori').addEventListener('submit',e=>{e.preventDefault();$('#sum').textContent='見本のページなので、ここから先は送られません。'});

// ホイールの動きに重さを出す（指の操作・キー・スクロールバーはそのまま）
let goal=null,cur=0;
if(!calm)addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;e.preventDefault();if(game.on||game.hold||root.classList.contains('aki'))return;
  const max=root.scrollHeight-innerHeight;if(goal===null){goal=cur=scrollY}goal=cl(goal+e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?innerHeight:1),0,max)},{passive:false});
const stopGlide=()=>{goal=null};addEventListener('keydown',stopGlide);addEventListener('pointerdown',stopGlide);addEventListener('touchstart',stopGlide,{passive:true});
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',stopGlide));
function glide(dt){if(goal===null)return;if(Math.abs(scrollY-cur)>6){goal=null;return}cur+=(goal-cur)*(1-Math.exp(-dt*5.2));if(Math.abs(goal-cur)<.6){cur=goal;goal=null}scrollTo({top:cur,behavior:'instant'})}
let l=0,slow=0,cntF=0;
function loop(t){const raw=t-l,dt=cl(raw/1000,.001,.05);l=t;if(t-born>1900||scrollY>40)root.classList.remove('tsuku');if(game.on&&!game.fall)game.t+=cl(raw/1000-dt,0,.5);glide(dt);step(dt,t);if(F&&$('#hi').style.visibility!=='hidden'){F.frame(dt);
    // 重い機械では、描く細かさを自動で下げる
    if(t-born>2500){cntF++;slow+=raw;if(cntF===50){const a=slow/50;if(a>23&&q>.5){q*=.8;layout()}cntF=0;slow=0}}}
  requestAnimationFrame(loop)}
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(W<760&&root.clientWidth===W&&F)return;layout()},120)});
const fonts=Promise.all([document.fonts.load('100px "Zen Antique"','ぽほとり蕾牡丹松葉柳散り菊〇一二三四五六七八九十')]).catch(()=>{});
Promise.race([fonts,new Promise(r=>setTimeout(r,3500))]).then(()=>{layout();born=performance.now();l=born;lastY=scrollY;if(scrollY>40)born-=9000;requestAnimationFrame(loop)});
addEventListener('load',()=>setTimeout(layout,60));document.fonts.ready.then(()=>setTimeout(()=>W&&layout(),60));
window.__potori={F,game,get b(){return b},layout,get t(){return top},get VH(){return VH},goY};
})();
