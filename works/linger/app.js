import {kaku,haba,CAP} from './moji.js?v=58e9fabb';
import {tsukuru} from './kori.js?v=58e9fabb';
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],R=document.documentElement;
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mx=(a,b,t)=>a+(b-a)*t,m3=(a,b,t)=>a.map((v,i)=>mx(v,b[i],t));
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const RED=hex('#c92a14'),ICE=hex('#f5f1e6'),PALE=hex('#dbe6e3'),THIN=hex('#eb8f70'),DARK=hex('#2a0806');
const KIND={
  cube:{w:'CUBE',bg:hex('#c92a14'),h:[.40,.40,.40],r:.036,sph:0,rot:[.46,.72,0],a:'For a Negroni.',b:'Sits square in a rocks glass.',n:12,p:24,u:['box of cubes','boxes of cubes']},
  ball:{w:'BALL',bg:hex('#8d4708'),h:[.44,.44,.44],r:.2,sph:1,rot:[.3,.4,.1],a:'For whisky.',b:'No shape has less surface to melt.',n:8,p:26,u:['box of balls','boxes of balls']},
  spear:{w:'SPEAR',bg:hex('#17603f'),h:[.155,.63,.155],r:.03,sph:0,rot:[.22,.62,.30],a:'For a mojito.',b:'Fills a highball from the bottom to the rim.',n:10,p:28,u:['box of spears','boxes of spears']}};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cv=$('#gl'),tx=document.createElement('canvas'),g=tx.getContext('2d',{alpha:false});
let K=null;try{K=tsukuru(cv,tx)}catch(e){console.warn('ice',e.message)}
if(K)R.classList.add('gl');
$$('.rule a').forEach(a=>a.style.setProperty('--at',a.dataset.at));

let W=1,H=1,asp=1,q=Math.max(1.5,Math.min(devicePixelRatio||1,2)),sec={},ruleW=1,mob=false;
function hakaru(){
  W=innerWidth;H=cv.clientHeight||innerHeight;asp=W/H;mob=W<=760;
  cv.width=Math.round(W*q);cv.height=Math.round(H*q);const t=Math.min(q,2200/W);tx.width=Math.round(W*t);tx.height=Math.round(H*t);
  for(const id of['top','ice','clear','order','notes','end']){const e=$('#'+id);sec[id]=[e.offsetTop,e.offsetHeight]}
  ruleW=$('.rule').clientWidth;dirty=true;
}
let dirty=true;
// 場面の進み：0 で止まり始め、1 で次の場面へ流れ出す
const hold=id=>{const[a,h]=sec[id];return(sy-a)/(h-H)};
let sy=0,t0=0,now=0,last=0,intro=calm?9:0,rip=2,ripC=[0,0],landed=calm;
let kind='cube',mixK=1,from=KIND.cube,to=KIND.cube,boxes=1;
let mxp=0,myp=0,tmx=0,tmy=0,dragX=0,dragY=0,vx=0,vy=0,spin=0;

const rot=(a,b,c)=>{ // 世界→氷。X→Y→Z の順の回転を転置して渡す（列ごと）
  const[sa,ca,sb,cb,sc,cc]=[Math.sin(a),Math.cos(a),Math.sin(b),Math.cos(b),Math.sin(c),Math.cos(c)];
  const mul=(A,B)=>A.map((r,i)=>B[0].map((_,j)=>r[0]*B[0][j]+r[1]*B[1][j]+r[2]*B[2][j]));
  const X=[[1,0,0],[0,ca,-sa],[0,sa,ca]],Y=[[cb,0,sb],[0,1,0],[-sb,0,cb]],Z=[[cc,-sc,0],[sc,cc,0],[0,0,1]];
  const M=mul(Z,mul(X,Y));return new Float32Array([M[0][0],M[0][1],M[0][2],M[1][0],M[1][1],M[1][2],M[2][0],M[2][1],M[2][2]]);
};

// LINGER を画面いっぱいに積む。下の段ほど、とけている
function dan(p,frz){
  const mar=Math.max(16,W*.022),wd=haba('LINGER'),size=(W-2*mar)/(wd-.05),cap=size*CAP;
  const top=mob?62:70,bot=mob?98:112,av=H-top-bot,gap=cap*(mob?.13:.11),n=Math.max(2,Math.round((av+gap)/(cap+gap)));
  const syy=cl((av-(n-1)*gap)/n/cap,.7,1.5),st=cap*syy+gap;
  for(let i=0;i<n;i++){
    const f=n>1?i/(n-1):0,base=.99*Math.pow(f,1.12);
    kaku(g,'LINGER',mar-size*.024,top+cap*syy+i*st,size,syy,k=>{
      let m=base+(calm?0:.035*Math.sin(now*.6+i*.9+k*.8)*(i?1:.4));
      m=Math.max(m,0)+sm(.05+.32*(1-f),.62+.36*(1-f),p-k*.012)*1.5;                     // 送ると、下の段から水になる
      const z=cl((frz-(1-f)*.0-.1*(n-1-i)/n*5*.6-k*.03)/.75);                            // 始まりは、下から順に凍る
      return m+(1-z*z*(3-2*z))*1.5;
    });
  }
}
function oo(w,m,lim=.92,hh=.42,cy=.5,lag=.05){ // 1語を真ん中に大きく
  const wd=haba(w);let size=W*lim/wd;const c0=size*CAP;let s=cl(H*hh/c0,.6,2.15);
  if(c0*s>H*hh)size*=H*hh/(c0*s);
  kaku(g,w,(W-wd*size)/2,H*cy+size*CAP*s/2,size,s,k=>m+lag*k*(m>0&&m<1.35?1:0));
}
const cap=(e,o,d)=>{e.style.setProperty('--o',o.toFixed(3));e.style.setProperty('--d',d.toFixed(1));e.style.visibility=o<.01?'hidden':''};
const C1=$$('.s1 .cap'),C2=$$('.s2 .cap'),mark=$('.mark'),em=$('.mark em'),strip=$('.strip'),links=$$('.rule a');
let inkNow='',frame=0,slow=16,cnt=0,mae=0,tome=false;const q0=q; // 解像度を下げても速くならなければ（30コマ上限の環境）元に戻す

function egaku(){
  const p0=hold('top'),p1=hold('ice'),p2=hold('clear'),p3=(sy-sec.order[0])/H,pn=(sy-sec.notes[0])/H,pe=(sy-sec.end[0])/H;
  // 1 文字の幕
  g.fillStyle='#000';const k=tx.width/W;g.setTransform(1,0,0,1,0,0);g.fillRect(0,0,tx.width,tx.height);g.setTransform(k,0,0,k,0,0);g.fillStyle='#fff';
  const frz=calm?9:intro*1.05+.3;
  if(p0<1.05)dan(p0,frz);
  const e1=sm(-.62,-.18,p1),sp=sm(.20,.62,p1),o24=1.4*(1-e1)+1.4*sm(.24,.46,p1),o48=1.4*(1-sm(.42,.66,p1))+.62*sm(.62,1.05,p1)+.9*sm(1.05,1.4,p1);
  if(p1>-.8&&p1<1.5){if(o24<1.38)oo('24',o24,mob?.92:.84,mob?.32:.56,mob?.575:.46);if(o48<1.38&&p1>.4)oo('48',o48,mob?.92:.84,mob?.32:.56,mob?.575:.46)}
  const e2=sm(-.42,-.08,p2),x2=sm(1.02,1.34,p2);
  if(p2>-.5&&p2<1.5)oo('CLEAR',1.4*(1-e2)+1.4*x2,.92,mob?.27:.40,mob?.42:.47,.03);
  const e3=sm(-.34,.0,p3),x3=sm(.42,.8,p3);
  if(p3>-.4&&p3<.9){const kk=mixK;oo(from.w,1.4*(1-e3)+1.4*x3+(from===to?0:1.4*sm(0,.5,kk)),.92,mob?.25:.44,mob?.36:.43);if(from!==to)oo(to.w,1.4*(1-e3)+1.4*x3+1.4*(1-sm(.4,1,kk)),.92,mob?.25:.44,mob?.36:.43)}
  if(pe>-1.05){const q=cl(pe+1),s=sm(.35,1,q);oo('LINGER',1.4-.47*s,.956,mob?.27:.36,mob?.40:.42,.04)}
  K.moji();

  // 2 飲み物の色と水面
  let A=RED,B=RED,iA=ICE,iB=ICE,lv=-1.4;
  const thin=sm(.5,1.02,p1);A=m3(RED,THIN,thin*.86);iA=m3(ICE,m3(ICE,[1,1,1],.6),thin);
  if(p2>-1){const d=sm(-.62,-.06,p2);lv=mx(-1.25,1.25,d);B=PALE;iB=RED;if(p2>0){A=PALE;iA=RED;lv=-1.4}}
  const col=m3(from.bg,to.bg,sm(.1,.8,mixK));
  if(p3>-1){A=PALE;iA=RED;B=col;iB=ICE;lv=mx(-1.25,1.25,sm(-.72,-.1,p3))}
  if(pn>-1){A=PALE;B=PALE;const d=(pn+1);A=PALE;iA=RED;B=col;iB=ICE;lv=mx(1.25,-1.25,sm(.12,.86,d))}
  if(pe>-1){A=PALE;B=RED;iA=RED;iB=ICE;lv=mx(-1.25,1.25,sm(.1,.86,pe+1))}

  // 3 氷
  const S=mob?Math.min(1,asp*1.52):1;
  let pos=[0,mob?.06:.04,0],h=[.44,.44,.44],rn=.036,sph=0,split=0,cut=0,cutY=-.12,drop=0,cloud=0,topf=0,r=[.52,.74,.0],crack=1,free=1;
  const b1=sm(.6,1.1,p0);if(p0<1.2){pos[1]=mob?.12:mx(-.165,.06,b1);pos[0]=mob?0:.07;if(!mob)h=h.map(v=>v*mx(.83,1,b1))} // 1段目の名前がぜんぶ読める大きさと高さ
  pos[0]*=1-b1;r=[mx(.52,.42,b1),mx(.74,.78,b1),0];
  if(p1>-.4){split=sm(.2,.86,p1)*(mob?.36:.50);const back=sm(-.9,-.42,p2);split*=1-back;r[1]+=.5*sp;pos[1]=.08+(mob?.0:.07)*sp*(1-back)+(mob?.30*sm(-.5,-.05,p1)*(1-sm(-.55,-.12,p2)):0);pos[0]-=(mob?.02:.20)*sp*(1-back)}
  const sl=sm(-.55,-.12,p2);
  if(sl>0){const wide=mob?Math.min(.98,asp*.92/S/1.0):Math.min(1.22,asp*.70);h=m3([.44,.44,.44],[wide,mob?.50:.47,.30],sl);r=[mx(.42,.13,sl),mx(1.28,-.16,sl),mx(0,-.015,sl)];cloud=sl;topf=sm(.12,.46,p2);cut=sm(.56,.62,p2);drop=2.6*Math.pow(cl((p2-.60)/.30),1.9);cutY=-.17;pos[1]=mx(.08,mob?.16:.06,sl);crack=1-sl;free=1-sl*.75;rn=mx(.036,.026,sl)}
  const e=sm(-.72,-.1,p3);
  if(e>0){const T=k=>m3(from[k],to[k],sm(0,1,mixK));const f=sm(.05,.95,mixK);h=m3(h,T('h'),e);if(e>.02)cut=0;cloud=0;rn=mx(rn,mx(from.r,to.r,f),e);sph=mx(from.sph,to.sph,f)*e;r=m3(r,m3(from.rot,to.rot,f),e);r[1]+=Math.PI*(f-(from===to?0:0))*(from===to?0:1);{const bl=mob?0:e*mx(from.sph,to.sph,f);pos=[.52*bl,mx(pos[1],mob?.26:.15,e)-.17*bl,0]};crack=e;free=1}
  let on=1;
  if(pn>-1){const d=sm(.0,.9,pn+1);pos[1]+=d*2.4*1;if(d>.98)on=0}                     // 送ると上へ抜ける
  if(pe>-1){const d=sm(.3,1,pe+1);on=d>.01?1:0;h=[.40,.40,.40];rn=.036;sph=0;pos=[mob?0:0,mx(-1.9,mob?.2:.14,d),0];r=[.52,.74+(1-d)*1.6,0]}
  // 始まり：上から落ちて、字の水面をゆらす
  if(!calm&&p0<.3){const a=intro-1.02;if(a<0)on=0;else{const T=.46,z=a/T;let y=z<1?(1-z*z)*2.3:0;if(z>=1){const w=a-T;y=-.10*Math.exp(-w*4.2)*Math.sin(w*10.5)}pos[1]+=y;r[0]+=Math.max(0,1-z)*1.1+.10*Math.exp(-Math.max(0,a-T)*4)*Math.sin((a-T)*9)*(z>1);r[2]+=Math.max(0,1-z)*.7;if(z>=1&&!landed){landed=true;rip=0;ripC=[pos[0],pos[1]-.1]}}}
  const z=(calm?0:now);
  r[0]+=(myp*.22+dragY)*free;r[1]+=(mxp*.42+dragX+spin)*free;r[2]+=(calm?0:.03*Math.sin(z*.5))*free;
  h=h.map(v=>v*S);rn*=S;const sr=.46*S*(e>0?1:1);
  const bound=Math.hypot(...h)*(1+split*1.9)+.05+(drop>0?drop*1.0:0)+(split>0?.1:0);
  K.egaku({uT:z%600,uRnd:rn,uSph:sph,uSphR:sr,uSplit:split,uCut:cut,uCutY:cutY*S,uDrop:drop*S,uCloud:cloud,uTop:topf,uLevel:lv,uRip:rip,uRipC:ripC,uBound:bound,uOn:on,uCrack:crack,uR:rot(...r),uPos:pos,uHalf:h,uBgA:A,uBgB:B,uInkA:iA,uInkB:iB});

  // 4 文の出入り・上のものさし
  strip.style.setProperty('--st',(calm?1-sm(.1,.4,p0):sm(1.75,2.3,intro)*(1-sm(.08,.34,p0))).toFixed(3));strip.style.visibility=p0>.4?'hidden':'';
  const io=(a,b,c,d,x)=>sm(a,b,x)*(1-sm(c,d,x));
  cap(C1[0],io(-.22,-.04,.26,.38,p1),20*(1-sm(-.22,-.04,p1)));cap(C1[1],io(.58,.74,1.12,1.3,p1),20*(1-sm(.58,.74,p1)));
  cap(C2[0],io(-.16,.0,.14,.24,p2),20*(1-sm(-.16,0,p2)));cap(C2[1],io(.27,.38,.54,.62,p2),20*(1-sm(.27,.38,p2)));cap(C2[2],io(.78,.90,1.12,1.3,p2),20*(1-sm(.78,.9,p2)));
  const pr=cl(sy/Math.max(1,document.body.scrollHeight-H)),stops=[[0,0],[sec.ice[0],8],[sec.clear[0],16],[sec.order[0],24],[sec.end[0]+sec.end[1]-H,30]];
  let mi=30;for(let i=0;i<4;i++)if(sy<=stops[i+1][0]){mi=mx(stops[i][1],stops[i+1][1],cl((sy-stops[i][0])/(stops[i+1][0]-stops[i][0])));break}
  if(!calm&&intro<2.1)mi=Math.max(mi,30*(1-sm(.05,1.5,intro)));                          // 始まりは時間が巻きもどる
  mark.style.setProperty('--mx',(mi/30*ruleW).toFixed(1));const ex=mi/30*ruleW,eh=mob?24:0;mark.style.setProperty('--ex',(mob?cl(ex,eh-8,ruleW-eh+2)-ex:0).toFixed(1));mark.style.setProperty('--ms',mx(1,.42,mi/30).toFixed(3));
  const tt=Math.round(mi)+' min';if(em.textContent!==tt)em.textContent=tt;
  let near=9;links.forEach((a,i)=>{const d=Math.abs(mi-a.dataset.at);near=Math.min(near,d);a.classList.toggle('on',mi>=a.dataset.at-.4&&(i===2||mi<+links[i+1].dataset.at-.4))});
  mark.style.setProperty('--mo',mob?1:sm(1.6,3,near).toFixed(2));
  const lo=sm(.55,.8,p0);R.style.setProperty('--lo',lo.toFixed(3));$('.logo').style.setProperty('--y',Math.round(mx(1979,2050,pr)));
  // 文字の色は、その場所の液の色に合わせる
  const lvTop=lv>.93,lvLow=lv>-.72,dkA=A===PALE||(thin>.42&&p2<0),hd=lvTop?(B===PALE):dkA,ft=lvLow?(B===PALE):dkA;
  const key=hd+'|'+ft;if(key!==inkNow){inkNow=key;R.style.setProperty('--ink',ft?'var(--dark)':'var(--ice)');$('#head').style.color=hd?'var(--dark)':'var(--ice)'}
}

function loop(ts){
  requestAnimationFrame(loop);if(document.hidden){last=0;return}
  const dt=last?Math.min((ts-last)/1000,.05):.016;
  if(last&&ts-last<200){slow=slow*.94+(ts-last)*.06;if(++cnt>50&&!tome){if(mae&&slow>mae*.88){q=q0;tome=true;hakaru()}else if(slow>24&&q>.8){mae=slow;q=Math.max(.8,q*.8);cnt=0;hakaru()}else mae=0}}
  last=ts;now+=dt;sy=scrollY;if(!calm)intro+=dt;if(rip<1.2)rip+=dt*.62;
  mxp+=(tmx-mxp)*Math.min(1,dt*4);myp+=(tmy-myp)*Math.min(1,dt*4);
  if(!hold_){dragX+=vx*dt;dragY+=vy*dt;vx*=Math.exp(-dt*2.2);vy*=Math.exp(-dt*3);dragY*=Math.exp(-dt*1.1)}
  if(!calm)spin+=dt*.055;
  if(mixK<1){mixK=Math.min(1,mixK+dt/(calm?.01:.95));if(mixK===1)from=to}
  const idle=calm&&Math.abs(sy-psy)<.1&&!dirty&&mixK===1&&!hold_;
  if(!idle){egaku();dirty=false}psy=sy;
}
let psy=-1,hold_=false,lx=0,ly=0;
if(K){
  hakaru();addEventListener('resize',hakaru);document.fonts?.ready.then(hakaru);addEventListener('load',hakaru);
  addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){tmx=e.clientX/W*2-1;tmy=e.clientY/H*2-1}
    if(hold_){const d=e.clientX-lx,f=e.clientY-ly;dragX+=d*.009;if(e.pointerType==='mouse')dragY+=f*.007;vx=d*.45;vy=e.pointerType==='mouse'?f*.3:0;lx=e.clientX;ly=e.clientY;dirty=true}},{passive:true});
  addEventListener('pointerdown',e=>{if(e.target.closest('a,button,label,input,dl'))return;hold_=true;lx=e.clientX;ly=e.clientY;vx=vy=0;if(e.pointerType==='mouse')R.style.cursor='grabbing'});
  for(const n of['pointerup','pointercancel'])addEventListener(n,()=>{hold_=false;R.style.cursor=''});
  document.addEventListener('selectstart',e=>{if(hold_)e.preventDefault()});
  const tobu=()=>{if(!calm&&intro<1.5&&intro>.15)intro=1.5};for(const n of['pointerdown','keydown','wheel','touchmove'])addEventListener(n,tobu,{passive:true});
  if(scrollY>H*.3){intro=9;landed=true}
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();R.classList.remove('gl')});
  requestAnimationFrame(loop);
}
// 注文
const what=$('#what'),per=$('#per'),sum=$('#sum'),nn=$('#n'),done=$('#done');
function kau(){const k=KIND[kind];what.innerHTML=`<b>${k.a}</b> ${k.b}`;per.textContent=`${k.n} in a box`;nn.textContent=boxes;sum.textContent='$'+k.p*boxes;done.textContent='';dirty=true}
$$('.kinds input').forEach(i=>i.addEventListener('change',()=>{kind=i.value;from=mixK<.5?from:to;to=KIND[kind];mixK=from===to?1:0;kau()}));
$$('.step button').forEach(b=>b.addEventListener('click',()=>{boxes=cl(boxes+ +b.dataset.n,1,12);kau()}));
$('#box').addEventListener('submit',e=>{e.preventDefault();const k=KIND[kind];done.textContent=`${boxes} ${k.u[boxes>1?1:0]}, $${k.p*boxes}. This is a concept shop, so nothing ships.`});
const c0=$('.kinds input:checked');if(c0&&c0.value!=='cube'){kind=c0.value;from=to=KIND[kind]}kau();
