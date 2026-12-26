// 路線図：一本の線路が、行き先の形（鳥居・家並み・合掌造り・富士山）になる。a:駅まで b:駅から形まで m:形 k:細部
const MICHI={
 sp:{w:342,h:86,sha:[11,6.5,1.8],y:[54,54,54,54],owari:'H900',e:[
  {a:'M-500 54H6',b:'H17',m:'L20 25H10Q6 20 8 15Q42 23 76 15Q78 20 74 25H64L67 54',k:'<path d="M20 25H64M18 35H66M39 25V35M45 25V35"/>'},
  {a:'H88',b:'H98',m:'V41H93L116 26L139 41H134V54H144V45H140L154 36L168 45H164V54',k:'<path d="M110 54V46H122V54M149 50H159"/>'},
  {a:'H176',b:'H186',m:'L213 11L240 54',k:'<path d="M196 54L213 27L230 54M205 54V45H221V54"/><g class="yuki"><circle cx="188" cy="24" r="1.4"/><circle cx="240" cy="20" r="1.4"/><circle cx="232" cy="8" r="1.2"/><circle cx="196" cy="8" r="1.2"/></g>'},
  {a:'H250',b:'H256',m:'Q283 48 293 26L297.5 18L301 20.5L305 17.5L309 20.5L312.5 18L317 26Q325 48 344 54',k:'<path d="M291 30L296 34L301 28L306 35L311 28L316 34L319 30"/>',u:'<circle class="hi" cx="325" cy="29" r="9"/><path class="yama" d="M256 54Q283 48 293 26L297.5 18L301 20.5L305 17.5L309 20.5L312.5 18L317 26Q325 48 344 54Z"/>'}]}};
// PC用：4段に折り返す。段の間隔 dy と絵の高さは、画面の高さに合わせて伸び縮みする
function pcMichi(H){let dy=(H-42)/3.625;if(dy>160)dy=(H-142)/3;const s=Math.min(1.25,dy/128),B=[0,1,2,3].map(i=>24+80*s+dy*i);
 // 絵は「線路の高さ＝0、上がマイナス」で描いておき、段の位置へ移す（大文字の命令だけ動かす）
 const u=(d,i)=>d.replace(/([MLQ])([^A-Za-z]+)|V(-?[\d.]+)/g,(_,c,n,v)=>{const f=y=>(B[i]+y*(y<0?s:1)).toFixed(1);if(!c)return'V'+f(+v);return c+n.trim().split(/[ ,]+/).map((x,j)=>j%2?f(+x):x).join(' ')}),g=(h,i)=>h.replace(/ d="([^"]+)"/g,(_,d)=>` d="${u(d,i)}"`).replace(/cy="([^"]+)"/g,(_,y)=>`cy="${B[i]+y*s}"`);
 const migi=i=>`H334Q360 ${B[i]} 360 ${B[i]+26}V${B[i+1]-26}Q360 ${B[i+1]} 334 ${B[i+1]}H290`,hidari=i=>`H26Q0 ${B[i]} 0 ${B[i]+26}V${B[i+1]-26}Q0 ${B[i+1]} 26 ${B[i+1]}H80`;
 const yama='Q176 -14 142 -84L134 -97L126 -92L118 -98L110 -92L101 -97L92 -82Q62 -16 6 0';
 return{w:360,h:H,sha:[21,11.5,3],y:B,migi:[0,1,0,1],owari:'H-500',e:[
  {a:`M-500 ${B[0]}H50`,b:'H196',m:u('L204 -58H178Q171 -70 175 -77Q260 -60 345 -77Q349 -70 342 -58H316L324 0',0),k:g('<path d="M204 -58H316M197 -38H323M253 -57V-39M267 -57V-39"/><path class="nami" d="M196 13q8-6 16 0t16 0M250 16q8-6 16 0t16 0M300 12q8-6 16 0t16 0"/>',0)},
  {a:migi(0),b:'H222',m:u('V-32H234L184 -64L134 -32H146V0H102V-24H110L74 -46L38 -24H46V0',1),k:g('<path d="M172 0V-18H196V0M156 -20H164M62 -14H84V-6H62ZM184 -64V-72M158 -32H210"/><path class="ine" d="M44 13l-3-7M54 13v-8M64 13l3-7M94 13l-3-7M104 13v-8M114 13l3-7M144 13l-3-7M154 13v-8M164 13l3-7M194 13l-3-7M204 13v-8M214 13l3-7"/>',1)},
  {a:hidari(1),b:'H190',m:u('L254 -100L318 0',2),k:g('<path d="M212 0L254 -66L296 0M234 0V-22H274V0M254 -22V0M241 -40H267"/><g class="yuki"><circle cx="196" cy="-74" r="2.4"/><circle cx="216" cy="-92" r="2"/><circle cx="300" cy="-86" r="2.4"/><circle cx="322" cy="-66" r="2"/><circle cx="286" cy="-104" r="2"/><circle cx="178" cy="-52" r="2"/><circle cx="332" cy="-42" r="2.4"/></g>',2)},
  {a:migi(2),b:'H244',m:u(yama,3),k:g('<path d="M84 -68L96 -56L107 -71L118 -52L130 -69L141 -57L150 -68"/>',3),u:g('<circle class="hi" cx="188" cy="-66" r="21"/>',3)+`<path class="yama" d="${u('M244 0'+yama+'Z',3)}"/>`}]}}
function rosenzu(box,SAKI){
 let M,sen,toori,ima,sha,E=[],nagasa=0,kata='';const NS='http://www.w3.org/2000/svg';
 const hakaru=d=>{const p=document.createElementNS(NS,'path');p.setAttribute('d',d);return p.getTotalLength()};
 function tsukuru(k,H){const na=k+(H?Math.round(H):'');if(na===kata)return;kata=na;M=H?pcMichi(H):MICHI[k];box.dataset.kata=k;let d='';
  E=M.e.map(x=>{d+=x.a;const s=hakaru(d);d+=x.b;const f=hakaru(d);d+=x.m;return{s,f,t:hakaru(d)}});d+=M.owari;nagasa=hakaru(d);const[l,h]=M.sha,n=k==='pc'?3:2;
  const kuruma=`<rect x="${-l/2}" y="${-h/2}" width="${l}" height="${h}" rx="${h*.28}"/>`+Array.from({length:n},(_,j)=>{const w=(l-(n+1)*l*.11)/n;return`<rect class="mado" x="${-l/2+l*.11+j*(w+l*.11)}" y="${-h*.28}" width="${w}" height="${h*.34}"/>`}).join('');
  box.innerHTML=`<svg viewBox="0 0 ${M.w} ${M.h}" aria-hidden="true">${M.e.map((x,i)=>`<g class="ura" data-i="${i}">${x.u||''}</g>`).join('')}<path class="sen" d="${d}"/><path class="toori" d="${d}"/><path class="ima" d="${d}"/>${M.e.map((x,i)=>`<g class="kaza" data-i="${i}">${x.k}</g>`).join('')}${E.map((_,i)=>`<circle class="eki" data-i="${i}" r="${k==='pc'?5:3}"/>`).join('')}<g class="ressha">${'<g>'.concat(kuruma,'</g>').repeat(3)}</g></svg><ol>${SAKI.map((x,i)=>`<li><button type="button" data-i="${i}"${k==='pc'?` style="top:${(M.y[i]-86)/M.h*100}%" class="${M.migi[i]?'migi':i?'naka':''}"`:''}>${x.n}</button></li>`).join('')}</ol>`;
  sen=box.querySelector('.sen');toori=box.querySelector('.toori');ima=box.querySelector('.ima');sha=[...box.querySelectorAll('.ressha>g')];
  box.querySelectorAll('.eki').forEach((c,i)=>{const p=sen.getPointAtLength(E[i].s);c.setAttribute('cx',p.x);c.setAttribute('cy',p.y)})}
 return{tsukuru,get nagasa(){return nagasa},basho:(i,r)=>E[i].s+((E[i+1]?.s??E[i].t+30)-E[i].s)*r,
  erabu(i,iro){box.style.setProperty('--iro',iro);ima.style.strokeDasharray=`0 ${E[i].f} ${E[i].t-E[i].f} 9999`;box.querySelectorAll('[data-i]').forEach(m=>{const o=+m.dataset.i===i;if(m.tagName==='BUTTON')o?m.parentNode.setAttribute('aria-current','true'):m.parentNode.removeAttribute('aria-current');else m.classList.toggle('on',o)})},
  // 1両ずつ線路の向きに傾ける。左へ走る段では、屋根が上のままになるように裏返す
  hashiru(p){toori.style.strokeDasharray=`${p} 99999`;const[l,,g]=M.sha;sha.forEach((s,j)=>{const q=p-j*(l+g),a=sen.getPointAtLength(q-l*.4),b=sen.getPointAtLength(q+l*.4);s.setAttribute('transform',`translate(${(a.x+b.x)/2} ${(a.y+b.y)/2}) rotate(${Math.atan2(b.y-a.y,b.x-a.x)*57.2958}) scale(1 ${b.x<a.x-.5?-1:1})`)})}}
}
