(()=>{
const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)],shizuka=matchMedia('(prefers-reduced-motion:reduce)');
const cl=x=>Math.min(1,Math.max(0,x)),st=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
/* 一、上から見る場面。丸は動かさず、次の茶碗を真ん中から開く */
const miru=$('.miru'),wan=$$('.miru .wan').map(e=>({i:$('img',e),f:$('.fuda',e)})),haji=$('.hajime'),kazu=$('.kazu span'),kesh=$$('.fuchi'),de=$('.deguchi'),dei=$('.wan>img',de),def=$('.fuda',de),dek=$('.kage',de),kami=$('.kami');
let v=0,go=0,w=0,rail=0,H=1,mae=scrollY,kakusu=false;const S=i=>.5+i,N=wan.length;
const maru=(e,r)=>{const c=r<=0?'circle(0)':r>=1?'none':`circle(${(r*50).toFixed(3)}%)`;if(e._c!==c)e.style.clipPath=e._c=c;const o=r<=0?'hidden':'visible';if(e._o!==o)e.style.visibility=e._o=o};
const koi=(e,o)=>{o=o.toFixed(3);if(e._a!==o)e.style.opacity=e._a=o};
function egaku(){
  koi(haji,1-st(.22,.48,v));haji.style.visibility=v>.5?'hidden':'visible';
  wan.forEach((x,i)=>{const n=i<N-1?st(S(i+1),S(i+1)+.54,v):0;
    if(i)maru(x.i,shizuka.matches?+(v>S(i)+.3):st(S(i),S(i)+.54,v));
    koi(x.i,n>.93?1-(n-.93)/.07:1);
    koi(x.f,i?st(S(i)+.34,S(i)+.54,v)*(i<N-1?1-st(S(i+1)-.02,S(i+1)+.13,v):1):st(.48,.68,v)*(1-st(S(1)-.02,S(1)+.13,v)))});
  kazu.style.transform=`scaleX(${cl(v/(S(N-1)+.6)).toFixed(4)})`;
  maru(dei,shizuka.matches?+(w>.6):st(.92,1.56,w));koi(dek,shizuka.matches?1:st(1.44,1.64,w));koi(def,shizuka.matches?1:st(1.42,1.66,w))}
function ato(){H=innerHeight;const u=($('.miru').offsetHeight-$('.miru .dai').offsetHeight)/6.7;go=Math.max(0,-miru.getBoundingClientRect().top)/u;const d=de.getBoundingClientRect();const W=1-d.top/H;
  const mb=miru.getBoundingClientRect().bottom,tome=mb>=H-1||(d.top<=1&&d.bottom>=H-1),dy=scrollY-mae;mae=scrollY;if(tome)kakusu=false;else if(dy>1)kakusu=true;else if(dy<-1)kakusu=false;let ura=kakusu;for(const p of kesh){const r=p.getBoundingClientRect();const q=p.querySelector('img').getBoundingClientRect();if(q.top<50&&q.bottom>20)ura=true;if(!shizuka.matches&&r.top<H&&r.bottom>0){const s=p.classList.contains('ue')?-1:1;p.querySelector('img').style.transform=`translate3d(0,${(s*9*(1-cl((H-r.top)/(H*.5+r.height)))).toFixed(2)}%,0)`}}
  kami.classList.toggle('ura',ura);kami.classList.toggle('nuri',!tome);saki=W;if(!rail)rail=requestAnimationFrame(koma)}
let saki=0;
function koma(){rail=0;const k=shizuka.matches?1:.14,a=go-v,b=saki-w;v+=a*k;w+=b*k;if(Math.abs(a)<.0006&&Math.abs(b)<.0006){v=go;w=saki}else rail=requestAnimationFrame(koma);egaku()}
addEventListener('scroll',ato,{passive:true});addEventListener('resize',ato);ato();v=go;w=saki;egaku();
/* 二、裏返す */
$$('.jikken button').forEach(b=>b.addEventListener('click',()=>{const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on)}));
/* 三、予約。八つの席を輪に並べる */
const Y=['日','月','火','水','木','金','土'],K='〇一二三四五六七八九十',kan=n=>n<11?K[n]:n<20?'十'+K[n-10]:K[n/10|0]+'十'+(n%10?K[n%10]:'');
const hi=$('.hi>div'),ji=$('.ji>div'),wa=$('.wa'),bun=$('.bun'),utsu=$('.hikae button');
const D=[];for(let d=new Date(2027,1,6);D.length<9;d.setDate(d.getDate()+1))if([0,5,6].includes(d.getDay()))D.push(new Date(d));
const radio=(o,n,t,c)=>{const l=document.createElement('label');l.innerHTML=`<input type="radio" name="${n}"${c?' checked':''}><span>${t}</span>`;o.append(l);return l.firstChild};
const di=D.map((d,i)=>radio(hi,'hi',`${d.getMonth()+1}/${d.getDate()} ${Y[d.getDay()]}`,i===2)),J=[10,11,13,14,15,16],ti=J.map((h,i)=>radio(ji,'ji',kan(h)+'時',i===3));
const seki=[...Array(8)].map((_,i)=>{const b=document.createElement('button'),a=(i/8+1/16)*Math.PI*2-Math.PI/2;b.type='button';b.setAttribute('role','checkbox');b.style.left=50+42*Math.cos(a)+'%';b.style.top=50+42*Math.sin(a)+'%';b.onclick=()=>{b.setAttribute('aria-checked',b.getAttribute('aria-checked')!=='true');kaku()};wa.append(b);return b});
const eru=L=>L.findIndex(x=>x.checked);let copy='';
function umeru(){const a=eru(di),b=eru(ti);seki.forEach((s,i)=>{let h=(a*73+b*151+i*199+17)*2654435761>>>0;h=(h^h>>>15)>>>0;const u=h%100<(a<2?52:34);s.disabled=u;s.setAttribute('aria-checked','false');s.setAttribute('aria-label',`${kan(i+1)}の席${u?'（予約ずみ）':''}`)});kaku()}
function kaku(){const d=D[eru(di)],n=seki.filter(s=>s.getAttribute('aria-checked')==='true').length,aki=seki.filter(s=>!s.disabled).length,t=`${kan(d.getMonth()+1)}月${kan(d.getDate())}日（${Y[d.getDay()]}）${kan(J[eru(ti)])}時`;
  const s=n?`${t}、${n===1?'一人':n===2?'二人':kan(n)+'人'}で。`:`${t}。`,m=n?`合わせて ${(n*3000).toLocaleString()}円、薄茶つき。`:`空いている席は、${aki?'あと'+kan(aki):'ありません'}。`;bun.innerHTML='';bun.append(s,document.createElement('br'),m);utsu.disabled=!n;copy='見込　円居美術館\n'+s+'\n'+m;utsu.textContent='この内容を写す'}
[...di,...ti].forEach(r=>r.addEventListener('change',umeru));umeru();
utsu.addEventListener('click',async()=>{let ok=false;try{await navigator.clipboard.writeText(copy);ok=true}catch{const t=document.createElement('textarea');t.value=copy;t.style.cssText='position:fixed;opacity:0';document.body.append(t);t.select();ok=document.execCommand('copy');t.remove()}utsu.textContent=ok?'写しました':'写せませんでした'});
/* 四、ページ内の移動は、途中を見せずに一度白くして移る */
const maku=document.createElement('div');maku.className='maku';document.body.append(maku);
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const id=a.getAttribute('href').slice(1),t=document.getElementById(id);if(!t)return;e.preventDefault();const go2=()=>{const y=id==='top'?0:t.getBoundingClientRect().top+scrollY;scrollTo({top:y,behavior:'instant'});ato();mae=scrollY;kakusu=false;kami.classList.remove('ura');v=go;w=saki;egaku();history.replaceState(null,'','#'+id);if(id!=='top')t.focus({preventScroll:true})};
  if(shizuka.matches)return go2();maku.classList.add('on');setTimeout(()=>{go2();setTimeout(()=>maku.classList.remove('on'),90)},400)}));
})();
