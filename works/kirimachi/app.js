/* 窓の外の天気・上の案内・移動・暦・予約 */
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],D=document.documentElement,calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
/* 窓：送った量だけで決まる。戻せば同じように戻る */
const M=$('.mado'),dai=$('.dai'),T=$$('.ten'),kami=$('#kami'),c=(p,a,b)=>{p=(p-a)/(b-a);p=p<0?0:p>1?1:p;return p*p*(3-2*p)};
const K=[[0,0],[1.45,2.05],[2.75,3.35],[4.05,4.65],[5.35,5.95]],OW=6.35;   /* 天気が替わりはじめ・替わり終わり（画面の高さを1として） */
const mado=()=>{if(!D.classList.contains('ugoku'))return;const h=dai.offsetHeight,z=(M.offsetHeight-h)/7.4,p=-M.getBoundingClientRect().top/z;
 const s=(e,k,v)=>{v=v.toFixed(4);if(e['_'+k]!==v){e['_'+k]=v;e.style.setProperty('--'+k,v)}},w=c(p,.12,.95)*(1-c(p,OW,6.92));
 s(dai,'w',w);s(dai,'k',c(w,.93,1));s(dai,'h',1-c(p,.03,.4));s(dai,'s',c(p,7.0,7.4));
 T.forEach((t,i)=>{const m=i?c(p,...K[i]):1,n=K[i+1],now=m>0&&(!n||p<n[1]);t.classList.toggle('on',now);t.classList.toggle('sunda',m===1);if(!now)return;s(t,'m',m);s(t,'o',i?c(p,K[i][0]+.35,K[i][1]+.05)*(1-(n?c(p,n[0]-.05,n[0]+.25):c(p,OW-.02,OW+.25))):c(p,.75,1)*(1-c(p,n[0]-.05,n[0]+.25)))})};
/* 上の案内：下へ送るときは隠し、戻すと出る。色は、下にある地の明るさに合わせる */
let y0=scrollY;const S=$$('[data-iro]');const ue=()=>{const y=scrollY,q=kami.classList;if(Math.abs(y-y0)>6||y<40){q.toggle('kakusu',y>y0&&y>innerHeight*.5&&!q.contains('aku'));y0=y}
 let k=false;const r=M.getBoundingClientRect();if(r.bottom>30)k=(dai._w||0)>.12&&(dai._s||0)<.5||(D.classList.contains('ugoku')&&-r.top>dai.offsetHeight&&(dai._s||0)<.5);else for(const e of S){const b=e.getBoundingClientRect();if(b.top<=36&&b.bottom>36)k=e.dataset.iro==='kurai'}q.toggle('shiroi',k)};
const mite=()=>{mado();ue()};let w=0,t0=0;addEventListener('scroll',()=>{const n=performance.now();if(n-t0>60){t0=n;mite()}cancelAnimationFrame(w);w=requestAnimationFrame(()=>{t0=performance.now();mite()})},{passive:true});addEventListener('resize',mite);mite();
/* 小さい画面の案内 */
const hi0=$('#hiraku'),aku=v=>{kami.classList.toggle('aku',v);hi0.setAttribute('aria-expanded',v);hi0.textContent=v?'閉じる':'案内';D.style.overflow=v?'hidden':''};
hi0.addEventListener('click',()=>aku(!kami.classList.contains('aku')));addEventListener('keydown',e=>{if(e.key==='Escape'&&kami.classList.contains('aku')){aku(false);hi0.focus()}});matchMedia('(max-width:760px)').addEventListener('change',()=>aku(false));
kami.addEventListener('focusin',()=>kami.classList.remove('kakusu'));
/* 遠くへ移るときは、霧で一度おおう */
const ooi=document.createElement('div');ooi.style.cssText='position:fixed;inset:0;background:#e1e3e0;z-index:15;opacity:0;pointer-events:none;transition:opacity .3s';document.body.append(ooi);
const tobu=e=>{const go=()=>{e.scrollIntoView({behavior:'instant',block:'start'});if(e.id!=='top')e.focus({preventScroll:true});mite()},d=Math.abs(e.getBoundingClientRect().top);if(calm())return go();if(d<innerHeight*1.2&&e.id!=='top'){e.scrollIntoView({behavior:'smooth',block:'start'});e.focus({preventScroll:true});return}ooi.style.opacity=1;setTimeout(()=>{go();setTimeout(()=>ooi.style.opacity=0,140)},310)};
document.addEventListener('click',v=>{const a=v.target.closest('a[href^="#"]');if(!a||v.metaKey||v.ctrlKey||v.shiftKey)return;const e=$(a.getAttribute('href'));if(!e)return;v.preventDefault();aku(false);if(a.dataset.heya){$('#hy').value=a.dataset.heya;kazoe()}tobu(e);history.replaceState(null,'',a.getAttribute('href'))});
/* 暦（日数は架空） */
const N={kiri:[4,5,9,13,14,17,12,8,16,21,18,7],ame:[6,7,11,12,12,17,16,11,13,10,8,5],hare:[14,12,12,11,12,6,9,14,9,12,13,15]};
$('#tsuki').innerHTML=N.kiri.map((n,i)=>`<li><button type="button" data-t="${i+1}" aria-label="${i+1}月、霧の出る朝は${n}日。この月で予約を書く"><b>${i+1}月</b><span>${n}日</span></button></li>`).join('');
/* 霧の深さ：十二か月の日数を、ひと続きの面にする。PCは下から、スマホは左から */
const kasu=$('#kasumi'),kasumi=()=>{const sp=innerWidth<=760,W=1200,v=N.kiri,X=v.map((n,i)=>[(i+.5)*100,sp?400+n*19:505-n*19.5]);X.unshift([-100,X[0][1]]);X.push([W+100,X[12][1]]);const f=(x,y)=>sp?`${y.toFixed(0)} ${x.toFixed(0)}`:`${x.toFixed(0)} ${y.toFixed(0)}`,z=sp?-300:900;let d='M'+f(-100,z)+'L'+f(...X[0]);for(let i=1;i<X.length;i++){const a=X[i-1],b=X[i],m=(a[0]+b[0])/2;d+='C'+f(m,a[1])+' '+f(m,b[1])+' '+f(...b)}kasu.setAttribute('viewBox',sp?'0 0 1000 1200':'0 0 1200 600');kasu.firstElementChild.setAttribute('d',d+'L'+f(W+100,z)+'Z')};kasumi();matchMedia('(max-width:760px)').addEventListener('change',kasumi);
/* 予約 */
const H={kaede:['楓の間',38000,2],shiro:['白の間',34000,2],hisashi:['庇の間',46000,3]},KA='〇一二三',W={kiri:['霧の朝','霧の出る朝'],ame:['雨の一日','雨の降る日'],hare:['よく晴れた日','よく晴れる日']},tsu=$('#tsu'),hi=$('#hi'),hy=$('#hy'),nin=$('#nin'),shi=$('#shirase'),hei=$('#heinen'),kei=$('#kei'),d2=n=>String(n).padStart(2,'0'),iso=d=>`${d.getFullYear()}-${d2(d.getMonth()+1)}-${d2(d.getDate())}`,ima=new Date,asu=new Date(ima.getFullYear(),ima.getMonth(),ima.getDate()+1);hi.min=iso(asu);
for(let i=1;i<=12;i++){const d=new Date(ima.getFullYear(),ima.getMonth()+i,1),o=new Option(`${d.getFullYear()}年${d.getMonth()+1}月`,d.getMonth()+1);tsu.add(o)}
let ok=null;function kazoe(){const t=$('[name=tenki]:checked').value,r=H[hy.value],n=+nin.value,hz=t==='hi';$('#la-hi').hidden=!hz;$('#la-tsuki').hidden=hz;ok=null;hei.textContent='';kei.textContent='';
 if(n>r[2])return shi.textContent=`${r[0]}は、${KA[r[2]]}名までです。`;let a;
 if(hz){if(!hi.value)return shi.textContent='日付を選んでください。';const[y,m,d]=hi.value.split('-').map(Number),x=new Date(y,m-1,d);if(iso(x)<hi.min)return shi.textContent='あすから先の日を選んでください。';a=`${y}年${m}月${d}日（${'日月火水木金土'[x.getDay()]}）`;shi.textContent=a+'に、お待ちします。';hei.textContent='天気は、選べません。'}
 else{const m=+tsu.value;a=`${tsu.selectedOptions[0].text}の、${W[t][0]}`;shi.textContent=`${m}月の、${W[t][0]}を待ちます。`;hei.textContent=`例年の${m}月は、${W[t][1]}が${N[t][m-1]}日ほどです。`}
 const s=r[1]*n+(n===1?10000:0);kei.innerHTML=`${s.toLocaleString('ja-JP')}<small>円　${KA[n]}名・一泊二食</small>`;ok=`宿「霧待」 予約の申し込み\n${hz?'日付':'天気'}：${a}\n部屋：${r[0]}\n人数：${KA[n]}名\n料金：${s.toLocaleString('ja-JP')}円（一泊二食・税込み）\nお名前：\n電話番号：`}
$('#tsuki').addEventListener('click',v=>{const b=v.target.closest('button');if(!b)return;tsu.value=b.dataset.t;$('[name=tenki][value=kiri]').checked=true;kazoe();tobu($('#yoyaku'))});
const mo=$('#moshi');mo.addEventListener('input',()=>{kazoe();$('#hen').textContent='';$('#bun-la').hidden=true});mo.addEventListener('submit',async v=>{v.preventDefault();kazoe();const h=$('#hen'),b=$('#bun');if(!ok){h.textContent=shi.textContent;(+nin.value>H[hy.value][2]?nin:hi).focus();return}$('#bun-la').hidden=false;b.value=ok;try{await navigator.clipboard.writeText(ok);h.textContent='申し込みの文を写しました。見本なので、送信はされていません。'}catch{b.focus();b.select();h.textContent='下の文を選びました。長押し、または ⌘（Ctrl）＋C で写してください。'}});kazoe();
})();
