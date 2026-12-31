// 花束の組み方。単位は字の高さ S、原点はひもの結び目（右が x、下が y、手前が z）。[花, 色, x, y, z, 大きさ, 咲く順]
const HANA=[
 ['kasane','enji',-.02,-1.34,.14,.88,0],['anemone','kinari',-.96,-1.78,-.36,.74,.10],['poppy','bata',.94,-1.74,-.50,.70,.14],['kasane','usu',.12,-2.52,-.22,.86,.08],
 ['kasane','sango',-1.06,-.90,-.46,.56,.24],['anemone','kinari',1.00,-2.86,-.54,.60,.30],['kiku','budo',-.78,-2.84,-.42,.56,.26],['kiku','sango',1.08,-.92,-.54,.50,.32],
 ['kasane','sango',1.76,-2.12,-.76,.64,.40],['kasane','usu',-1.80,-1.62,-.74,.60,.42],['poppy','sango',-1.72,-2.52,-.86,.58,.50],['kasane','kinari',.16,-3.34,-.72,.54,.44],
 ['kiku','kinari',-2.16,-2.06,-.80,.44,.62],['kiku','kinari',2.44,-1.66,-.82,.46,.64]];
// 葉：[種類, 色, x, y, z, 長さ, 向き(0=上、+は右), 順]
const HAPPA=[
 ['ooba','haba',-.35,-1.0,-1.06,1.75,-1.02,.06],['ooba','haba',.35,-1.0,-1.06,1.75,1.00,.08],['ooba','haba',-.1,-2.0,-1.12,1.7,-.18,.10],
 ['oribu1','oribu',.5,-1.5,-1.20,3.1,1.02,.16],['oribu2','oribu',-.5,-1.5,-1.20,3.1,-1.04,.14],['oribu1','oribu',.2,-2.2,-1.20,2.6,.10,.24],
 ['yukari2','yuki',-.5,-1.9,-1.10,2.5,-.62,.20],['yukari1','yuki',.6,-1.9,-1.10,2.5,.60,.24],['yukari2','yuki',-.3,-.9,-1.00,1.9,-1.50,.18],['yukari1','yuki',.3,-.9,-1.00,1.9,1.48,.20],
 ['laurel','ha',-.2,-2.1,-1.05,2.0,-.36,.12],['laurel','ha',.3,-.5,-.70,1.2,1.72,.05],['laurel','ha',-.3,-.5,-.70,1.2,-1.80,.05],
 ['ho1','ai',-.92,-2.16,-1.02,1.86,-.52,.30],['ho2','ai',1.30,-2.20,-1.04,1.88,.66,.34]];
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const haneru=t=>t<=0?0:1-Math.exp(-t*4.6)*Math.cos(t*6.2);       // 開いて、少しゆれて止まる
// t=花束の時間（0 で茎がのび始める）、now=風、te=[指の x,y,強さ]
export function taba(cx,cy,S,t,now,te,calm,H=900,oku=0){
  if(t<0)return[];const nb=1-cl(t/.72);cy+=nb*nb*nb*(H-cy+S*4.2); // つぼみの束が、下から上がってくる
  const L=[],kaze=(x,k)=>calm?0:Math.sin(now*.9+x*1.3+k*2.1),yoko=1;
  const osu=(x,y)=>{const dx=x-te[0],dy=y-te[1],d=Math.hypot(dx,dy)+1,f=Math.pow(cl(1-d/(S*1.9)),2)*te[2];return[dx/d*f,dy/d*f]};
  L.push({k:'taba',c:'ha',x:cx,y:cy,z:-.52*S,s:S,rz:0,open:.6});
  HAPPA.forEach(([k,c,x,y,z,s,a,d],i)=>{const h=.44+.56*cl(haneru((t-.70-d)*1.05)),m=.12+.88*Math.min(1,h*1.15),g=osu(cx+x*S+Math.sin(a)*s*S*.6,cy+y*S-Math.cos(a)*s*S*.6); // 上がってくる間はすぼんでいて、結ばれると枝ごと外へ伸びる
    L.push({k,c,x:cx+x*S*m,y:cy+y*S*m,z:z*S,s:s*S,rz:a*(.30+.70*h)+kaze(x,i)*.018+g[0]*.10,ry:g[1]*.1,open:cl(.12+.88*h)})});
  HANA.forEach(([k,c,x,y,z,s,d],i)=>{const u=t-.80-d*.9,b=haneru(u),X=cx+x*S*(.36+.64*b),Y=cy+(y+(1-b)*(-.92+(y+1.34)*.36-y))*S,g=osu(X,Y),n=.70+.30*cl(b); // つぼみは結び目の上に集まっていて、咲きながら広がる
    L.push({k,c,x:X+(kaze(x,i)*.018+g[0]*.20)*S,y:Y+(kaze(y,i+3)*.012+g[1]*.20+0)*S,z:z*S,s:s*S*n,rx:x*.27+kaze(x,i)*.03+g[0]*.7,ry:(y+1.85)*.27-.05+g[1]*.7,rz:i*1.7+(1-cl(b))*.5,open:cl(.36+.64*b)})});
  for(const f of L)f.z+=oku*S;
  return L}
// 返事をした時に舞う花びら
export function chiru(n,cx,cy,S){const o=[],C=['usu','sango','enji','kinari','bata'];for(let i=0;i<n;i++){const a=-Math.PI*Math.random(),v=(2.2+Math.random()*5.2)*S;
  o.push({k:'hira',c:C[i%5],x:cx+(Math.random()-.5)*S*2,y:cy-S*(1+Math.random()*2),z:S*(.4+Math.random()*.8),s:S*(.30+Math.random()*.22),vx:Math.cos(a)*v,vy:Math.sin(a)*v*1.1,a:Math.random()*6,b:Math.random()*6,wa:2+Math.random()*4,wb:1+Math.random()*3,open:1})}return o}
export function mau(P,dt,H){for(let i=P.length;i--;){const p=P[i],g=Math.pow(.22,dt);p.vx=p.vx*g+Math.sin(p.a)*60*dt;p.vy=p.vy*g+430*dt;p.a+=p.wa*dt;p.b+=p.wb*dt;p.x+=p.vx*dt+Math.sin(p.a)*30*dt;p.y+=p.vy*dt;p.rx=Math.sin(p.a)*1.1;p.ry=Math.cos(p.b)*1.0;p.rz=p.b;if(p.y>H+60)P.splice(i,1)}}
