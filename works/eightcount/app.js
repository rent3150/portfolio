// 主役の数を1から8まで数える・いまの場所・入場券をもぎる
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
$$('.ooki .n').forEach((e,i)=>e.style.setProperty('--i',i));
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)Promise.race([Promise.all([1,2,3,4,5,6,7,8].map(i=>{const m=new Image;m.src=`img/n${i}.webp?v=228385b1`;return m.decode().catch(()=>0)})),new Promise(r=>setTimeout(r,2500))]).then(()=>$('.hero').classList.add('kazoe'));
const S=$$('main section[id]').slice(1),K=$$('.kz a'),c=$('.st .n');let t;
const ima=()=>{t=0;let k=0;S.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.5)k=i});K.forEach((a,i)=>a.classList.toggle('on',i===k));c.className='n n'+(k+1)};
addEventListener('scroll',()=>t||(t=requestAnimationFrame(ima)),{passive:true});ima();
const b=$('.mb'),n=$('#nav'),m=o=>{b.setAttribute('aria-expanded',o);b.textContent=o?'閉じる':'目次';n.classList.toggle('on',o);document.body.style.overflow=o?'hidden':''};
b.onclick=()=>m(b.getAttribute('aria-expanded')!=='true');n.onclick=e=>e.target.closest('a')&&m(false);addEventListener('keydown',e=>{if(e.key==='Escape'&&n.classList.contains('on')){m(false);b.focus()}});
$('form').onsubmit=e=>{e.preventDefault();const i=e.target.n,o=i.value.trim();$('.fuda').classList.toggle('kire',!!o);$('.kk').textContent=o?'受けつけました。（見本のサイトなので、送信はしていません）':'なまえを書いてください。';if(!o)i.focus()};
