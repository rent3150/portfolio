// とける文字。字形は katachi.js（5段階）。m=0 で凍った字、1 で一番細い字、1.35 で足もとの水たまりになって消える
import {KATACHI} from './katachi.js?v=58e9fabb';
const P=[0,.296,.563,.859,1];                       // 1979 2000 2019 2040 2050
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
export const haba=w=>[...w].reduce((s,c)=>s+KATACHI[c].w,0)/1000;
export const CAP=.75;
function ji(g,ch,x,y,size,sy,m){
  const k=KATACHI[ch],n=cl(m),i=n<P[1]?0:n<P[2]?1:n<P[3]?2:3,t=(n-P[i])/(P[i+1]-P[i]),a=k.p[i],b=k.p[i+1];
  const down=cl((m-1)/.35);if(down>=1)return;
  const s=size/1000,h=s*sy*(1-down*down*(3-2*down)),w=1+down*.1;let j=0;
  const mid=k.w/2,X=()=>{const v=a[j]+(b[j]-a[j])*t;j++;return x+(mid+(v-mid)*w)*s},Y=()=>{const v=a[j]+(b[j]-a[j])*t;j++;return y-v*h};
  for(const c of k.c){
    if(c==='M')g.moveTo(X(),Y());else if(c==='L')g.lineTo(X(),Y());
    else if(c==='Q'){const q=X(),r=Y();g.quadraticCurveTo(q,r,X(),Y())}
    else if(c==='C'){const q=X(),r=Y(),u=X(),v=Y();g.bezierCurveTo(q,r,u,v,X(),Y())}
    else g.closePath();
  }
}
// 1語を描く。x は左端、y は足もと。mm(i) は i 番目の字のとけ具合
export function kaku(g,w,x,y,size,sy,mm){
  let i=0;for(const c of w){g.beginPath();ji(g,c,x,y,size,sy,typeof mm==='function'?mm(i):mm);g.fill('nonzero');x+=KATACHI[c].w*size/1000;i++}
}
