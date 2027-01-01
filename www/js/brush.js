// Ink brush: draws bristle-textured strokes on a 2D canvas. Shared by the art tools and the game.
(function(G){
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function resample(pts,step){const o=[{...pts[0],d:0}];let acc=0;for(let i=1;i<pts.length;i++){let a=pts[i-1],b=pts[i],L=Math.hypot(b.x-a.x,b.y-a.y);if(!L)continue;let t=step-acc;while(t<=L){const k=t/L;o.push({x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,p:(a.p??1)+((b.p??1)-(a.p??1))*k});t+=step}acc=L-(t-step)}
const e=pts[pts.length-1],l=o[o.length-1];if(Math.hypot(e.x-l.x,e.y-l.y)>step*.4)o.push({x:e.x,y:e.y,p:e.p??1});return o}
// o: {w,color,seed,dry(0..1),taper:[in,out],from,to (0..1 reveal),alpha}
function stroke(c,pts,o={}){const w=o.w||20,r=rng(o.seed||1),step=Math.max(2,w*.12);let P=resample(pts,step);if(P.length<2)P=[P[0],{x:P[0].x+.5,y:P[0].y+w*.3,p:1}];const n=P.length,end=Math.max(1,Math.ceil((n-1)*(o.to??1)));
const ta=o.taper||[.12,.3];for(let i=0;i<n;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)],L=Math.hypot(b.x-a.x,b.y-a.y)||1;P[i].nx=-(b.y-a.y)/L;P[i].ny=(b.x-a.x)/L;const t=i/(n-1);P[i].t=t;P[i].W=w*.5*(P[i].p??1)*(.45+.55*Math.min(1,t/ta[0]+.25))*(t>1-ta[1]?Math.pow(Math.max(0,(1-t)/ta[1]),.6)*.88+.12:1)}
const N=Math.max(9,Math.min(46,Math.round(w*.7))),bw=w/N*1.55;c.save();c.strokeStyle=o.color||'#141218';c.globalAlpha=o.alpha??1;c.lineCap='round';c.lineJoin='round';const dry=o.dry??.35;
for(let b=0;b<N;b++){const u=(b+.5)/N*2-1,load=r()*.9+.1-Math.abs(u)**3*.25,ph=r()*40,jit=(r()-.5)*bw*1.2;let on=false;c.lineWidth=bw*(.7+.6*r());c.beginPath();
for(let i=0;i<=end;i++){const q=P[i],nz=Math.sin(q.t*17+ph)*.12+Math.sin(q.t*41+ph*2)*.08,vis=load+nz>dry*(q.t*1.15-.12);const x=q.x+q.nx*(u*q.W+jit),y=q.y+q.ny*(u*q.W+jit);if(vis){if(on)c.lineTo(x,y);else{c.moveTo(x,y);on=true}}else on=false}c.stroke()}
c.restore()}
function blot(c,x,y,R,o={}){const r=rng(o.seed||1);c.save();c.fillStyle=o.color||'#141218';c.globalAlpha=o.alpha??1;const n=40,a=[r()*6,r()*6,r()*6];c.beginPath();for(let i=0;i<=n;i++){const t=i/n*6.2832,k=R*(.72+.1*Math.sin(t*3+a[0])+.08*Math.sin(t*5+a[1])+.07*Math.sin(t*9+a[2]));c.lineTo(x+Math.cos(t)*k,y+Math.sin(t)*k)}c.fill();
for(let i=0;i<(o.n??14);i++){const t=r()*6.2832,d=R*(.75+r()*.6),s=R*(.03+.11*r()*r());c.beginPath();c.ellipse(x+Math.cos(t)*d,y+Math.sin(t)*d,s*1.5,s,t,0,7);c.fill()}c.restore()}
G.Ink={rng,stroke,blot,resample};
})(globalThis);
