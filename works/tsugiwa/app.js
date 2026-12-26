// つぎは、：窓の外を景色が流れ、トンネルを抜けるたびに行き先が替わる。降りると窓が画面いっぱいになる
(()=>{
const $=s=>document.getElementById(s),q=new URLSearchParams(location.search);
const SAKI=[
 {c:'#4d8dff',w:'海',n:'宮島',b:'広島',h:'潮が満ちると、鳥居は海の中に立ちます。',y:0,f:.50,k:[.10,.80],z:1.08},
 {c:'#ffce14',w:'なつやすみ',n:'綾部',b:'京都',h:'家のすぐ前まで、田んぼが続いています。',y:.55,f:.36,k:[.20,.80],z:1.02},
 {c:'#ff4a3a',w:'雪',n:'白川郷',b:'岐阜',h:'とがった屋根が、雪の中に並びます。',y:0,f:.50,k:[.10,.80],z:1.08},
 {c:'#ff6a35',w:'ふじ',n:'富士',b:'山のふもとの湖',h:'湖に立って、釣りをしている人がいます。',y:0,f:.70,k:[0,.9],z:1.05}];
const D=10,T=2.3,main=$('densha'),soto=$('soto'),shanai=$('shanai'),ana=soto.querySelector('.ana'),hi=[...ana.children],hashira=soto.querySelector('.hashira');
const e=[...soto.querySelectorAll('.kei')],s=[...shanai.querySelectorAll('img[data-s]')].slice(1),shizuka=matchMedia('(prefers-reduced-motion:reduce)').matches;
const rosen=$('rosen'),zu=rosenzu(rosen,SAKI);let tp=0,mawaru=false,DT=0;
// 窓の形（写真を幅1200としたときの位置）
const G={l:158,r:1056,t:541,b:1231,w:1200,h:1812};
let vw,vh,u,L,O,F;
function narabe(){vw=main.clientWidth;vh=main.clientHeight;const pc=vw>760&&vw>vh;
  const wp=pc?Math.min(vw*.84,vh*1.36):Math.max(vw*1.30,Math.min(vh*.60,vw*1.42));u=wp/G.w;
  const waku=(G.r-G.l)/2*u+34*u,suki=Math.max(24,vw*.028),waku2=(G.r-G.l)/2*u+56*u,cx=pc?Math.min(Math.max(vw*.632,48+270+suki+waku2),vw-waku+22*u):vw*.5,top=pc?vh*.5-(G.t+G.b)/2*u-vh*.02:(vw>760?Math.min(180,vh*.175):Math.max(150,vh*.205))-G.t*u;
  L=cx-(G.l+G.r)/2*u;O=top;F=vh*1.02;if(F*1.5<vw*1.02)F=vw*1.02/1.5;
  shanai.style.width=wp+'px';shanai.style.height=G.h*u+'px';
  const ht=Math.max(document.querySelector('header').offsetHeight+12,top+G.t*u);
  const h=$('kotoba');h.style.top=pc?ht+'px':Math.max(60,(top+G.t*u)-h.offsetHeight-26)+'px';
  if(pc){// 窓枠の金具は、ガラスの端から56u外側で始まる。路線図はそこからさらに suki だけ離す
   const col=Math.min(420,cx-waku2-suki-48),nokori=vh-124-(ht+44)-10,r=Math.max(.6,Math.min(col/360,nokori/500)),H=Math.max(500,Math.min(690,Math.round(nokori/r)));zu.tsukuru('pc',H);main.style.setProperty('--r',r);main.style.setProperty('--h',H);main.style.setProperty('--col',Math.min(col,Math.max(270,360*r))+'px')}else zu.tsukuru('sp');
  zu.erabu(i,SAKI[i].c);
  e.forEach(i=>{i.style.height=F+'px';i.style.width=F*1.5+'px'});}
let i=+(q.get('i')||0),t=q.has('t')?+q.get('t'):-1.5,p=0,mokuhyo=0,hashiru=!shizuka,mae=0,P0=0,tsugi=null,now=-1,kurai=null;
const naka=(a,b,x)=>a+(b-a)*x,wa=x=>Math.max(0,Math.min(1,x)),yuru=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
function kotoba(k){const x=SAKI[k],o=$('saki');o.textContent=x.n;$('yomi').textContent=x.w;narabe()}
function kuraku(b){if(b===kurai)return;kurai=b;main.classList.toggle('tonneru',b);s.forEach((m,j)=>m.classList.toggle('on',!b&&j===i))}
function egaku(){
  const x=SAKI[i],z=yuru(p),S=Math.exp(z*Math.log(vw>vh?4:6)),wl=L+G.l*u,wr=L+G.r*u,wt=O+G.t*u,wb=O+G.b*u,mx=(wl+wr)/2,my=(wt+wb)/2;
  const X=naka(mx,vw/2,z),Y=naka(my,vh/2,z);
  shanai.style.transform=`translate(${X-(mx-L)*S}px,${Y-(my-O)*S}px) scale(${S})`;shanai.style.opacity=z>.8?1-(z-.8)/.2:1;
  const hw=(wr-wl)/2*S+2,hh=(wb-wt)/2*S+2;soto.style.clipPath=z>=.999?'none':`inset(${Math.max(0,Y-hh)}px ${Math.max(0,vw-X-hw)}px ${Math.max(0,vh-Y-hh)}px ${Math.max(0,X-hw)}px)`;
  // 景色：窓の高さより少し大きい写真を、横へゆっくり流す
  const k=wa((t+T/2)/(D+T)),h0=(wb-wt)*x.z,h=h0*Math.pow(F/h0,z),im=e[i],r=1.5,w=h*r,ww=(wr-wl);
  const x0=wl-(h0*r-ww)*naka(x.k[0],x.k[1],k),y0=wt-(h0-(wb-wt))*x.y,x1=Math.min(0,Math.max(vw-F*r,vw/2-F*r*x.f)),y1=(vh-F)/2;
  // 同じ点を保ったまま大きくする
  const a=h0===F?1:(h-h0)/(F-h0),yure=shizuka?0:Math.sin(t*2.1)*.5*(1-z);im.style.transform=`translate(${naka(x0,x1,a)}px,${naka(y0,y1,a)+yure}px) scale(${h/F})`;
  // 文字は写真より奥にあるので、少しだけ遅れて流れる。降りると消えて、景色だけが残る
  const ji=im.children[1];ji.style.transform=`translateX(${shizuka?0:(k-.5)*-F*.045}px)`;ji.style.opacity=wa(1-z*1.7);im.children[2].style.visibility=z>.6?'hidden':'';
  if(now!==i){e.forEach((m,j)=>m.classList.toggle('on',j===i));now=i}
  // トンネル：入口と出口は速く通りすぎる
  const A=vw*1.4;let ax;if(t<0)ax=t>-.32?-(t+.32)/.32*A:0;else if(t>D-.32)ax=(D-t)/.32*A;else ax=A*2;
  ana.style.transform=`translateX(${ax}px)`;ana.style.visibility=Math.abs(ax)<A*1.2?'visible':'hidden';
  hi.forEach((m,j)=>{const c=((t+20)*1.5+j/3)%1;m.style.opacity=t<-.1?.85:0;m.style.top=wt+(wb-wt)*.3+'px';m.style.transform=`translateX(${naka(A*1.05,-160,c)}px)`});
  let hx=-200;for(const c of [3.4,3.75,7.6])if(t>c&&t<c+.26)hx=naka(vw+60,-80,(t-c)/.26);hashira.style.transform=`translateX(${z>.02?-200:hx}px)`;
  kuraku(t<-.2||t>D-.12);
  // 小さな電車：駅から次の駅まで線路の上を走る。終点を過ぎたら、左の端からまた入ってくる
  const g=zu.basho(i,wa(t/D)*.92);if(shizuka||DT===0)tp=g;else if(mawaru){tp+=DT*620;if(tp>zu.nagasa-420){tp=440;mawaru=false}}else tp+=(g-tp)*(1-Math.exp(-DT*3.2));zu.hashiru(tp);
}
function susumu(n){mawaru=i===3&&n===0;i=n;t=-T+.3;tsugi=null;kotoba(i)}
function koma(ms){const dt=Math.min(.05,(ms-(mae||ms))/1000);mae=ms;DT=q.has('t')?0:dt;
  if(p!==mokuhyo){p=mokuhyo>p?Math.min(1,p+dt/1.5):Math.max(0,p-dt/1.15);if(shizuka)p=mokuhyo}
  if(hashiru&&mokuhyo===0&&p===0||t<0&&mokuhyo===0)t+=dt;
  if(tsugi!==null&&t>0&&t<D-.32)t=D-.32;
  if(t>=D)susumu(tsugi??(i+1)%4);
  egaku();requestAnimationFrame(koma)}
function iku(n){if(p>0||n===i&&t>=0)return;if(shizuka){i=n;t=4;kotoba(i);kurai=null;return}tsugi=n;if(t<0){i=n;tsugi=null;kotoba(n)}else t=Math.max(t,D-.32)}
function oriru(b){mokuhyo=b?1:0;if(b&&t<0)t=0;const x=SAKI[i];[$('kotoba'),$('te')].forEach(m=>m.classList.toggle('kesu',b));main.classList.toggle('orita',b);const c=$('chaku');
  if(b){$('basho').textContent=x.b;$('eki').textContent=x.n;$('eki').dataset.n=x.n.length;$('hito').textContent=x.h;c.hidden=false;setTimeout(()=>{if(mokuhyo){c.classList.add('on');$('modoru').focus({preventScroll:true})}},shizuka?0:1150)}
  else{c.classList.remove('on');setTimeout(()=>{if(!mokuhyo)c.hidden=true},450);$('oriru').focus({preventScroll:true})}}
let sh;function shirase(m){const o=$('shirase');o.textContent=m;o.classList.add('on');clearTimeout(sh);sh=setTimeout(()=>o.classList.remove('on'),2600)}
rosen.addEventListener('click',v=>{const b=v.target.closest('button');if(b)iku(+b.dataset.i)});
$('oriru').onclick=()=>oriru(true);$('modoru').onclick=()=>oriru(false);
$('tomaru').onclick=()=>{hashiru=!hashiru;$('tomaru').textContent=hashiru?'停まる':'走る';main.classList.toggle('tomari',!hashiru);$('tomaru').setAttribute('aria-pressed',String(!hashiru))};
$('sagasu').onclick=$('ikikata').onclick=()=>shirase('見本のため、この先のページはまだありません');
let sx=null;main.addEventListener('pointerdown',v=>{sx=v.target.closest('button')?null:v.clientX});main.addEventListener('pointerup',v=>{if(sx!==null&&p===0){const d=v.clientX-sx;if(Math.abs(d)>46)iku((i+(d<0?1:3))%4)}sx=null});
addEventListener('keydown',v=>{if(v.key==='Escape'&&mokuhyo)oriru(false)});
if(shizuka){t=4;$('tomaru').hidden=true}
if(q.has('t')){hashiru=false;if(q.has('oriru')){p=mokuhyo=1;setTimeout(()=>oriru(true),0)}}
addEventListener('resize',narabe);document.fonts?.ready.then(narabe);kotoba(i);requestAnimationFrame(koma);
window.__m=()=>({i,t,p,vw,vh});
})();
