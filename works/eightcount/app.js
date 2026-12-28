// 主役の数を1から8まで数える・いまの場所・入場券をもぎる
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
// ローディング：1つ0.3秒で数え、写真と文字がそろうまで「セブン」で待つ（最長5秒）。押す・さわる・回すで飛ばせる
const R=document.documentElement;
if(R.classList.contains('yomi'))(async()=>{
  scrollTo(0,0);const N=$$('.ooki .n'),Y=$$('.y'),ma=t=>new Promise(r=>setTimeout(r,t)),yo=u=>{const m=new Image;m.src=u;return m.decode().catch(()=>0)};let tobi;const tobasu=new Promise(r=>tobi=r),te=['pointerdown','keydown','wheel'];te.forEach(e=>addEventListener(e,tobi,{once:true,passive:true}));
  const G=[1,2,3,4,5,6,7].map(i=>Promise.all([yo(`img/n${i}.webp?v=6465a063`),yo(`img/k${i}.webp?v=6465a063`)])),zen=Promise.all([yo('img/n8.webp?v=6465a063'),yo('img/logo.webp?v=6465a063'),yo('img/kami.webp?v=6465a063'),$('.hito').decode().catch(()=>0),document.fonts.ready]),owari=ma(5000);
  const kazoeru=async()=>{for(let i=0;i<7;i++){await Promise.race([G[i],ma(1500)]);[N,Y].forEach(L=>L.forEach((e,k)=>e.classList.toggle('ima',k===i)));await ma(300)}await Promise.race([zen,owari])};
  await Promise.race([kazoeru(),tobasu]);te.forEach(e=>removeEventListener(e,tobi));
  R.classList.replace('yomi','deta');history.scrollRestoration='auto';setTimeout(()=>R.classList.remove('deta'),1600)
})();
const S=$$('main section[id]').slice(1),K=$$('.kz a'),c=$('.st .n');let t;
const ima=()=>{t=0;let k=0;S.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.5)k=i});K.forEach((a,i)=>a.classList.toggle('on',i===k));c.className='n n'+(k+1)};
addEventListener('scroll',()=>t||(t=requestAnimationFrame(ima)),{passive:true});ima();
const b=$('.mb'),n=$('#nav'),m=o=>{b.setAttribute('aria-expanded',o);b.textContent=o?'閉じる':'目次';n.classList.toggle('on',o);document.body.style.overflow=o?'hidden':''};
b.onclick=()=>m(b.getAttribute('aria-expanded')!=='true');n.onclick=e=>e.target.closest('a')&&m(false);addEventListener('keydown',e=>{if(e.key==='Escape'&&n.classList.contains('on')){m(false);b.focus()}});
$('form').onsubmit=e=>{e.preventDefault();const i=e.target.n,o=i.value.trim();$('.fuda').classList.toggle('kire',!!o);$('.kk').textContent=o?'受けつけました。（見本のサイトなので、送信はしていません）':'なまえを書いてください。';if(!o)i.focus()};
