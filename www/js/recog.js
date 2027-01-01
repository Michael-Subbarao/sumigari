// Stroke recogniser: compares a drawing with stroke templates, in order first, then in any order.
(function(){
const M=20;
function rs(p,n=M){let L=0;const d=[0];for(let i=1;i<p.length;i++){L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);d.push(L)}if(!L)return Array.from({length:n},()=>[p[0][0],p[0][1]]);const o=[];let j=0;for(let i=0;i<n;i++){const t=L*i/(n-1);while(j<d.length-2&&d[j+1]<t)j++;const k=(t-d[j])/((d[j+1]-d[j])||1);o.push([p[j][0]+(p[j+1][0]-p[j][0])*k,p[j][1]+(p[j+1][1]-p[j][1])*k])}return o}
function norm(S){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const s of S)for(const[x,y]of s){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}const k=1/Math.max(c-a,d-b,1e-3),mx=(a+c)/2,my=(b+d)/2;return S.map(s=>s.map(([x,y])=>[(x-mx)*k,(y-my)*k]))}
let ease=1;
function sc(u,t){let s=0;for(let i=0;i<M;i++)s+=Math.hypot(u[i][0]-t[i][0],u[i][1]-t[i][1]);s/=M;const e=M-1,ux=u[e][0]-u[0][0],uy=u[e][1]-u[0][1],tx=t[e][0]-t[0][0],ty=t[e][1]-t[0][1],lu=Math.hypot(ux,uy),lt=Math.hypot(tx,ty);return s+.1*(1-(ux*tx+uy*ty)/(lu*lt+.002))*Math.min(1,lt*4)}
const rev=u=>u.slice().reverse();
function ordered(U,T){let s=0,w=0;for(let i=0;i<U.length;i++){const c=sc(U[i],T[i]);s+=c;w=Math.max(w,c)}return{avg:s/U.length,max:w}}
function loose(U,T){const used=new Set;let s=0,w=0;for(const t of T){let b=9,bi=-1;U.forEach((u,i)=>{if(used.has(i))return;const c=Math.min(sc(u,t),sc(rev(u),t)+.01);if(c<b){b=c;bi=i}});used.add(bi);s+=b;w=Math.max(w,b)}return{avg:s/T.length,max:w}}
// raw: array of strokes [[x,y],...]; keys: kanji allowed. -> {best,avg,loose,prefix}
// one or two strokes missed, joined or added in a long kanji: align in order, skipping what does not fit
function near(U,T){const a=U.length,b=T.length,df=Math.abs(a-b),mx=b>=15?2:b>=8?1:0;if(!df||df>mx)return null;const S=.0,D=Array.from({length:a+1},()=>new Float64Array(b+1).fill(1e9));D[0][0]=0;for(let i=0;i<=a;i++)for(let j=0;j<=b;j++){if(i&&j)D[i][j]=Math.min(D[i][j],D[i-1][j-1]+sc(U[i-1],T[j-1]));if(a>b&&i)D[i][j]=Math.min(D[i][j],D[i-1][j]+S);if(b>a&&j)D[i][j]=Math.min(D[i][j],D[i][j-1]+S)}return D[a][b]/Math.min(a,b)}
window.Recog={rs,norm,ease:v=>{ease=v},
near(raw,keys,first=[]){const F=new Set(first);const U=norm(raw.map(s=>rs(s)));let b=null;for(const k of keys){const c=near(U,norm(KANJI[k].s));if(c!==null&&c<.13*ease&&(!b||c-(F.has(k)?.035:0)<b.avg-(F.has(b.k)?.035:0)))b={k,avg:c,loose:true,miss:KANJI[k].s.length-raw.length}}return b},
// first: kanji being asked for right now. They win close calls against others you know
match(raw,keys,first=[]){const U0=norm(raw.map(s=>rs(s))),n=U0.length,F=new Set(first),P=new Set;let best=null,prefix=null;const win=(k,a)=>!best||a-(F.has(k)?.035:0)<best.avg-(F.has(best.k)?.035:0);for(const k of keys){if((KANJI[k].n||KANJI[k].s.length)<n)continue;const T=KANJI[k].s;if(T.length===n){const t=norm(T);let r=ordered(U0,t);if(r.avg<.17*ease&&r.max<.34*ease&&win(k,r.avg))best={k,avg:r.avg};else{r=loose(U0,t);if(r.avg<.13*ease&&r.max<.27*ease&&win(k,r.avg+.05))best={k,avg:r.avg+.05,loose:true}}}
else if(T.length>n){const r=ordered(U0,norm(T.slice(0,n)));if(r.avg<.17*ease&&r.max<.34*ease){if(F.has(k))P.add(k);if(!prefix||r.avg<prefix.avg)prefix={k,avg:r.avg}}}}return{best,prefix,asked:P.size>0,bestAsked:!!best&&F.has(best.k)}},
// one stroke against the template in fixed 109-unit space (lessons)
stroke(pts,k,i){const u=rs(pts).map(p=>[p[0]/109,p[1]/109]),f=s=>s.map(p=>[p[0]/109,p[1]/109]),S=KANJI[k].s,t=f(S[i]),fwd=sc(u,t);let other=9;if(S.length>5)for(let j=i+1;j<S.length;j++)other=Math.min(other,sc(u,f(S[j])));return{fwd,back:sc(rev(u),t),other}}};
})();
