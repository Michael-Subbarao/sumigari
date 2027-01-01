// Simulation and world rendering.
(function(){
const TAU=Math.PI*2,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v;
const U=40;// world px per art unit
const ET={
bat:{hp:9,sp:88,dmg:6,r:14,s:44,an:14,fly:26,xp:1},
thrall:{hp:24,sp:46,dmg:9,r:16,s:38,an:10,xp:1},
kasa:{hp:36,sp:58,dmg:10,r:16,s:38,an:11,hop:1,xp:1},
mask:{hp:32,sp:58,dmg:8,r:17,s:38,an:9,fly:30,shoot:3.4,xp:1},
noble:{hp:95,sp:64,dmg:11,r:18,s:40,an:9,dash:4.5,xp:2},
samurai:{hp:320,sp:50,dmg:10,r:27,s:58,an:9,elite:1,dash:5,xp:3},
lantern:{hp:720,sp:40,dmg:10,r:48,s:66,an:10,boss:1,fly:46,name:'The Lantern Glutton',jp:'提灯鬼',xp:3},
bride:{hp:1500,sp:56,dmg:13,r:30,s:66,an:9,boss:1,fly:8,name:'The Crimson Bride',jp:'紅の花嫁',xp:3},
lord:{hp:2900,sp:60,dmg:19,r:42,s:84,an:10,boss:1,fly:16,name:'Lord of the Endless Night',jp:'常夜の王',xp:3}};
const WAVES=[[0,{bat:1}],[10,{bat:3,thrall:3}],[55,{bat:2,thrall:4,kasa:2}],[105,{thrall:4,kasa:3,mask:1}],[165,{bat:4,thrall:3,kasa:3,mask:2}],[225,{thrall:4,mask:2,noble:1,kasa:2}],[300,{bat:4,thrall:4,noble:2,mask:2,kasa:3}],[370,{noble:3,mask:3,kasa:3,thrall:3}]];
const EVENTS=[[68,'samurai'],[130,'lantern'],[200,'samurai'],[245,'samurai'],[285,'bride'],[350,'samurai'],[385,'samurai'],[425,'lord']];
const DAWN=480;
const G=window.G={mode:'title',t:0,rt:0,white:0,bolts:[],shots:[],keys:{},joy:null};
const st0=()=>({power:1,slash:1,slashR:1,slashRate:1,speed:1,inkMax:100,inkGain:1,magnet:70,hpMax:100,echo:1});
G.reset=function(){Object.assign(G,{t:0,st:st0(),kan:{},E:[],pr:[],shots:[],zones:[],parts:[],by:{},orb:[],castAt:0,drops:[],decals:[],fxs:[],texts:[],bolts:[],tele:[],lobs:[],q:[],healed:new Map,stamps:[],fresh:true,trail:0,blood:0,bless:{},kills:0,lvl:1,xp:0,need:6,ev:0,white:0,sh:0,hurtT:0,slowT:0,stopT:0,spawnT:0,boss:null,last:null,combo:{},pend:0,castG:null,dawn:0,sealN:0,casts:0,bestCombo:0,over:false,tutorial:false,bloomN:0,pops:{}});
G.p={x:0,y:0,vx:0,vy:0,hp:100,ink:60,shield:0,inv:0,face:1,back:0,an:0,ang:0,sl:0,slT:0,mirror:0,sw:null,mv:0};G.scarf=Array.from({length:10},(_,i)=>({x:-i*5,y:-40,px:-i*5,py:-40}));R.cam.x=0;R.cam.y=0};
G.view=()=>({w:R.W/R.cam.z,h:R.H/R.cam.z});
G.later=(t,f)=>t<=0?f():G.q.push({t,f});
G.shake=a=>{if(G.calm)a*=.12;G.sh=Math.max(G.sh,a)};
G.fx=o=>{G.fxs.push({t:0,...o})};
G.ring=(x,y,r0,r1,life,c,big)=>G.fxs.push({t:0,ring:1,x,y,r0,r1,life,c,big,rot:rnd(TAU)});
G.zone=o=>{const z={t:0,tk:0,...o};G.zones.push(z);return z};
G.proj=o=>{const q={t:0,hit:new Map,rot:0,...o};if(G.pr.length<420)G.pr.push(q);return q};
G.lob=(x0,y0,x1,y1,life,f)=>G.lobs.push({x0,y0,x1,y1,life,t:0,f});
G.spark=(x,y,a,v,c,spr,o={})=>{if(G.parts.length<420)G.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,life:rnd(.4,.9),c,spr:spr||'b_dot',s:spr?rnd(7,12):rnd(2,5),rot:rnd(TAU),vr:rnd(-6,6),g:0,...o})};
G.puff=(x,y,c,n=4)=>{for(let i=0;i<n;i++)G.spark(x+rnd(-12,12),y+rnd(-8,8),rnd(TAU),rnd(10,60),c,'b_puff',{s:rnd(9,18),grow:1.6,a:.55,life:rnd(.35,.7)})};
G.ink=(x,y,n=5,c=[.08,.07,.1])=>{for(let i=0;i<n;i++)G.spark(x,y,rnd(TAU),rnd(50,210),c,'b_blot'+(Math.random()*4|0),{s:rnd(3,8),life:rnd(.3,.6),drag:3})};
G.scorch=(x,y)=>G.decal({spr:'b_blot'+(Math.random()*4|0),x,y,s:rnd(18,26),c:[.2,.16,.25],a:.35,life:7});
G.decal=d=>{d.t=0;d.rot=d.rot??0;G.decals.push(d);if(G.decals.length>300)G.decals.shift()};
G.bloom=(x,y,r,n)=>{G.mend(x,y,r*1.5);for(let i=0;i<n;i++)G.later(rnd(.5),()=>{const a=rnd(TAU),d=Math.sqrt(Math.random())*r;G.spark(x+Math.cos(a)*d,y+Math.sin(a)*d,-1.57,rnd(20,70),[1,1,1],'fx_petal',{life:rnd(.8,1.5),g:20})});healTrees(x,y,r+40)};
G.drop=(x,y,k)=>{if(G.drops.length>260){for(const d of G.drops)if(d.k===k&&d.k<3){d.v=(d.v||1)+1;return}}G.drops.push({x,y,k,t:rnd(6),vx:rnd(-60,60),vy:rnd(-60,60)})};
G.nearest=(x,y,n,r=420)=>{const l=[];for(const e of G.E){if(e.dead||e.born>0)continue;const d=(e.x-x)**2+(e.y-y)**2;if(d<r*r)l.push([d,e])}l.sort((a,b)=>a[0]-b[0]);return l.slice(0,n).map(a=>a[1])};
G.crowd=r=>{const l=G.nearest(G.p.x,G.p.y,24,r);let b=null,bn=-1;for(const e of l){let n=e.boss?6:e.elite?3:0;for(const f of l)if((f.x-e.x)**2+(f.y-e.y)**2<6400)n++;if(n>bn){bn=n;b=e}}return b};
G.area=(x,y,r,f)=>{for(const e of G.E)if(!e.dead&&(e.x-x)**2+(e.y-y)**2<(r+e.r)**2)f(e);};
G.onScreen=f=>{for(const e of G.E)if(!e.dead&&R.vis(e.x,e.y,20))f(e)};
G.text=(x,y,s,c,size=15,o={})=>{if(G.texts.length<70)G.texts.push({x:x+rnd(-8,8),y,s:String(s),c,size,t:0,life:.75,...o})};
G.heal=(n,q)=>{const p=G.p,h=Math.min(n,G.st.hpMax-p.hp);p.hp+=h;if(!q&&h>0){G.text(p.x,p.y-70,'+'+Math.round(h),[.5,.85,.45],18);for(let i=0;i<6;i++)G.spark(p.x,p.y-20,rnd(TAU),60,[.6,.9,.5],'fx_petal')}};
G.hurt=function(e,d,o={}){if(e.dead||e.born>0)return;if((e.elite||e.boss)&&!o.breaks){e.wf=.12;if(!o.quiet){if(Math.random()<.3)Snd.p('ward');if(Math.random()<.2)G.text(e.x,e.y-e.r*2.4,'sealed',[.75,.7,.95],13)}return}
if(e.frz>0&&!o.breaks)d*=1.35;if(Math.random()<.08&&!o.quiet&&!o.breaks){d*=2;o.crit=1}e.hp-=d;e.fl=.12;if(!o.quiet||Math.random()<.4)G.text(e.x,e.y-e.r*2-(ET[e.k].fly||0),Math.max(1,Math.round(d)),o.crit?[1,.75,.25]:[1,1,1],o.crit?25:18);Snd.p('hit');
const big=e.boss?.12:e.elite?.35:1;if(o.kb&&!e.ward){const l=Math.hypot(o.kx,o.ky)||1;e.kx+=o.kx/l*o.kb*big;e.ky+=o.ky/l*o.kb*big}const cc=e.ward?0:big;if(o.stun)e.stun=Math.max(e.stun,o.stun*cc);if(o.freeze)e.frz=Math.max(e.frz,o.freeze*cc);if(o.root)e.root=Math.max(e.root,o.root*cc);if(o.slow)e.slow=Math.max(e.slow,o.slow);if(o.burn)e.burn=Math.max(e.burn,o.burn);if(o.wet)e.wet=Math.max(e.wet,o.wet);
if(e.hp<=0)kill(e)};
function kill(e){e.dead=true;e.dt=0;G.kills++;G.ink(e.x,e.y-10,e.boss?40:e.elite?18:5);G.decal({spr:'b_blot'+(Math.random()*4|0),x:e.x,y:e.y,s:e.r*rnd(1,1.5),c:[.1,.08,.13],a:.5,life:5});Snd.p('kill');G.mend(e.x,e.y,e.elite?170:e.boss?420:rnd(44,64));
const T=ET[e.k];if(e.boss){for(let i=0;i<14;i++)G.drop(e.x+rnd(-50,50),e.y+rnd(-50,50),2);G.drop(e.x,e.y,4);G.drop(e.x+30,e.y,5);G.boss=null;G.shake(16);G.white=.8;Snd.p('break');G.bloom(e.x,e.y,220,40);UI.boss(null);Snd.mode='play';G.shots.length=0;if(e.k==='lord'){G.over=true;G.q.length=0;for(const o of G.E)if(!o.dead&&o!==e)G.later(rnd(.2,1.6),()=>{if(!o.dead){o.ward=null;kill(o)}});G.winT=3.4}}
else if(e.minor){for(let i=0;i<4;i++)G.drop(e.x+rnd(-26,26),e.y+rnd(-26,26),2);if(Math.random()<.25)G.drop(e.x,e.y,4);G.shake(6);Snd.p('break')}
else if(e.elite){if(e.chest!==0)G.drop(e.x,e.y,5);for(let i=0;i<5;i++)G.drop(e.x+rnd(-30,30),e.y+rnd(-30,30),2);G.shake(8);Snd.p('break')}
else{G.drop(e.x,e.y,T.xp);if(Math.random()<.018)G.drop(e.x+10,e.y,4)}}
function spawn(k,x,y){const T=ET[k],v=G.view();if(x===undefined){const a=rnd(TAU),r=Math.hypot(v.w,v.h)/2+40;let bx=Math.cos(a)*r,by=Math.sin(a)*r;by=clamp(by*1.15,-v.h*.82,v.h*.5+40);const lim=v.w/2*(1+Math.max(0,-by)/v.h*.9)+50;bx=clamp(bx,-lim,lim);x=G.p.x+bx;y=G.p.y+by}
const hs=(G.hard?1.6:1)*(T.boss?1:1+G.t/150+(G.t>300?(G.t-300)/120:0));const e={k,x,y,hp:T.hp*hs,mh:T.hp*hs,r:T.r,sp:T.sp*1.2*rnd(.88,1.12),dmg:T.dmg*(1+G.t/600)*(G.hard?1.35:1),an:rnd(10),kx:0,ky:0,stun:0,frz:0,root:0,slow:0,burn:0,wet:0,fl:0,wf:0,cd:rnd(1,T.shoot||3),dash:0,born:0,face:1,elite:T.elite,boss:T.boss,ph:0,bt:2,seals:T.boss?({lantern:4,bride:6,lord:9})[k]:3,sealT:0};
if(T.elite||T.boss)ward(e);G.E.push(e);return e}
// foes that only the right kanji can hurt: common vampires with one seal, samurai with more
function sealed(){const n=G.t<200?2:3;if(G.E.filter(e=>(e.elite||e.boss)&&!e.dead).length>=n)return;const sam=G.t>80&&Math.random()<.22,k=sam?'samurai':G.t>230&&Math.random()<.5?'noble':G.t>110&&Math.random()<.4?'kasa':'thrall',e=spawn(k);if(sam){if(Math.random()<.6)e.chest=0;return}e.elite=e.minor=1;e.sz=1.28;e.r*=1.2;e.sp*=.74;e.dmg*=.7;e.seals=G.t>260?2:1;ward(e);if(!G.sealSeen){G.sealSeen=1;UI.toast('A sealed vampire','Only the kanji on its seal can hurt it')}}
function ward(e){const ks=Object.keys(G.kan).filter(k=>k!==e.lastW);const k=ks[Math.random()*ks.length|0]||Object.keys(G.kan)[0];if(!k)return;e.wk=UI.sealK(k,e.wk);e.ward=KANJI[e.wk].e;e.lastW=e.ward;if(e.seen)G.ring(e.x,e.y,e.boss?160:90,34,.5,EL[e.ward].c,1);e.seen=1}
function startBoss(k){const e=spawn(k,G.p.x,G.p.y-G.view().h*.5);G.boss=e;UI.boss(ET[k]);Snd.mode='boss';Snd.p('boss');G.shake(10)}
// ---- the land: rivers and paths match the ground shader; healed ground lives in a wrapping mask (8 px cells)
const riv=(x,y)=>Math.abs((((y+150*Math.sin(x*.0042)+46*Math.sin(x*.0113)+500)%1500)+1500)%1500-750)-44,pth=(x,y)=>Math.abs((((x+130*Math.sin(y*.0046)+40*Math.sin(y*.013)+420)%1250)+1250)%1250-625)-25;
const maskAt=(x,y)=>R.mask[((y>>3&255)<<8)|(x>>3&255)];
G.mend=(x,y,r,v=255)=>G.stamps.push({x,y,r,v,t:0});
let lcx=null,lcy=0,dec=0;function land(dt){const M=R.mask,p=G.p;if(G.fresh){M.fill(0);lcx=null;G.fresh=false;R.maskDirty=true}
for(let i=G.stamps.length-1;i>=0;i--){const s=G.stamps[i];s.t+=dt;const k=Math.min(1,s.t/.75),r=s.r*(1-(1-k)**2),c=Math.ceil(r/8),cx=s.x/8,cy=s.y/8;for(let yy=-c;yy<=c;yy++)for(let xx=-c;xx<=c;xx++){const d=Math.sqrt(xx*xx+yy*yy)*8;if(d>r)continue;const v=s.v*Math.min(1,(1-d/r)*2.2),j=((Math.floor(cy+yy)&255)<<8)|(Math.floor(cx+xx)&255);if(M[j]<v)M[j]=v}R.maskDirty=true;if(k>=1)G.stamps.splice(i,1)}
dec+=dt;if(dec>.5){dec=0;for(let i=0;i<65536;i++)if(M[i])M[i]--;R.maskDirty=true}
const cx=Math.floor(p.x/8),cy=Math.floor(p.y/8);if(lcx===null){lcx=cx;lcy=cy}while(lcx!==cx){const d=cx>lcx?1:-1;lcx+=d;const c=(lcx+d*127)&255;for(let i=0;i<256;i++)M[(i<<8)|c]=0}while(lcy!==cy){const d=cy>lcy?1:-1;lcy+=d;M.fill(0,((lcy+d*127)&255)<<8,(((lcy+d*127)&255)<<8)+256)}}
// trees and props, hashed per chunk so the world is endless and stable
const CH=205;function hash(a,b){let h=Math.imul(a,374761393)+Math.imul(b,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
// kind, share, size, trunk radius, height and half width in art units
const PT=[['dead',.24,78,13,2.3,1.1],['pine',.14,80,13,2.3,1.1],['bamboo',.13,70,16,2.3,.6],['lantern_s',.09,52,11,1.3,.4],['grave',.11,50,12,1.1,.4],['rock',.13,58,22,.6,.6],['crag',.10,74,52,4.1,1],['torii',.06,98,0,2.1,1.3]];
function propAt(cx,cy){const h=hash(cx*7+1,cy*13+5);if(h<.14||(Math.abs(cx)<1&&Math.abs(cy)<1))return null;let q=hash(cx+91,cy-37),t=PT[PT.length-1];for(const a of PT){if(q<a[1]){t=a;break}q-=a[1]}const x=cx*CH+hash(cx,cy)*CH*.7,y=cy*CH+hash(cy,cx+9)*CH*.7;if(riv(x,y)<(t[0]==='crag'?60:16)||(t[0]!=='torii'&&pth(x,y)<14+t[3]))return null;return{k:t[0],s:t[2]*(.88+.3*hash(cx,cy+77)),tr:t[3],hh:t[4],hw:t[5],x,y,id:cx+','+cy}}
function region(C,m){const D=R.vh,y0=Math.floor((R.cam.y-D*1.2)/C),y1=Math.floor((R.cam.y+D*.52+m)/C),hw=R.W/R.cam.z/2;return{y0,y1,x:y=>{const d=R.cam.y-y*C,w=hw*(1+Math.max(-.35,d/D*.9))+m;return[Math.floor((R.cam.x-w)/C),Math.floor((R.cam.x+w)/C)]}}}
function props(f){const r=region(CH,130);for(let y=r.y0;y<=r.y1;y++){const[a,b]=r.x(y);for(let x=a;x<=b;x++){const p=propAt(x,y);if(p)f(p)}}}
const FC=43;function flora(L){const r=region(FC,30);for(let y=r.y0;y<=r.y1;y++){const[a,b]=r.x(y);for(let x=a;x<=b;x++){const h=hash(x+5,y*3+11),X=(x+hash(x,y+3))*FC,Y=(y+hash(y,x+1))*FC,w=riv(X,Y),pa=pth(X,Y);if(w<10)continue;const m=clamp((maskAt(X,Y)-110)/110,0,1),near=w<34;if(m>.02){let k,s;if(near&&h<.75){k='tall';s=52}else if(pa<12){if(h>.18)continue;k='fl2';s=60}else if(h<.24){k='tall';s=36+h*40}else if(h<.46){k='fl'+((h*50|0)%3);s=50+h*26}else if(h<.49){k='bush';s=50}else if(h<.72){k='grass';s=54}else continue;L.push([Y,0,{spr:k,x:X,y:Y,s,m,g:1}])}else if(h<(near?.6:.3)&&pa>8)L.push([Y,0,{spr:near?'tall':'grass',x:X,y:Y,s:near?46:56,m:1,c:1}])}}}
function healTrees(x,y,r){props(p=>{if(p.k==='dead'&&!G.healed.has(p.id)&&Math.hypot(p.x-x,p.y-y)<r){G.healed.set(p.id,0);G.bloomN++;Snd.p('bloom');for(let i=0;i<22;i++)G.spark(p.x+rnd(-40,40),p.y-rnd(40,120),rnd(TAU),rnd(20,90),[1,1,1],'fx_petal',{life:rnd(1,2.2),g:30,s:rnd(8,14)});G.later(.5,()=>G.drop(p.x+rnd(-20,20),p.y+24,4));G.bloom2(p.x,p.y)}})}
G.bloom2=(x,y)=>G.mend(x,y,190);
// ---- casting
// long kanji land like a temple bell: the world stops, then a wave of ink rolls out
function grand(t,n,pw,c,k){const p=G.p,X=p.x,Y=p.y;G.stopT=.16+.1*t;G.slowT=.5+.35*t;G.white=Math.max(G.white,.22+.2*t);G.shake(9+6*t);p.inv=Math.max(p.inv,1+.4*t);Snd.p('grand',t);
for(let i=0;i<=t+1;i++)G.later(i*.13,()=>{const r=150+i*95+t*40;G.ring(X,Y,24,r,.6,i%2?[1,.95,.8]:c,1);G.area(X,Y,r,e=>{if(e['gr']===G.casts)return;e.gr=G.casts;G.hurt(e,(16+n*2.6)*pw,{el:k,kx:e.x-X,ky:e.y-Y,kb:260+90*t,stun:.5+.3*t})})});
for(let i=0;i<14+t*12;i++){const a=i/(14+t*12)*TAU,v=rnd(170,330+90*t);G.spark(X,Y-16,a,v,i%3?[.07,.06,.1]:c,'b_blot'+(i&3),{life:rnd(.35,.8),s:rnd(9,17+t*2)})}
for(let i=0;i<5+t*3;i++){const a=rnd(TAU),r=rnd(40,110+50*t);G.decal({spr:'b_blot'+(Math.random()*4|0),x:X+Math.cos(a)*r,y:Y+Math.sin(a)*r,s:rnd(18,46),c:[.08,.07,.12],a:.6,life:rnd(3,6)})}
G.later(.2,()=>G.mend(X,Y,340+120*t));if(t>2)G.heal(15)}
G.cast=function(k,power,img,info){const p=G.p,el=EL[k];const rich=p.ink>=el.cost,tired=info?info.tired:false;if(rich){p.ink-=el.cost;power*=1.4}if(tired)power*=.5;G.casts++;G.castAt=G.t;let cb=null;if(G.last&&G.t-G.last.t<7&&COMBO[G.last.k+k]&&G.last.k!==k)cb=G.last.k+k;
if(img){R.glyph(img);G.castG={x:p.x,y:p.y-10,t:0,c:el.c,s:210+(info?.tier||0)*75}}G.bless[k]={t:el.t*G.st.echo,m:el.t*G.st.echo,tk:.4};
// a matching kanji shatters wards anywhere on screen
G.onScreen(e=>{if(e.ward&&(info?e.wk===info.ck:e.ward===k)){const q=info?info.q:1;e.ward=null;e.sealT=e.boss?4.6:2.8;e.stun=e.boss?1.8:2.4;e.frz=0;Snd.p('break');G.ring(e.x,e.y,20,150,.5,el.c,1);G.ink(e.x,e.y-20,16,el.c);G.text(e.x,e.y+14,'seal broken!',[1,.85,.4],22,{life:1.3});{let d=e.mh/e.seals*q*1.001;if(e.hp-d<e.mh*.1)d=e.hp+1;G.heal(e.boss?10:7);G.hurt(e,d,{breaks:1,el:k})}}});
if(cb){G.combo[cb]=(G.combo[cb]||0)+1;G.last=null;Snd.p('combo');COMBOFX[cb](power*(1+.14*(orbitLv(cb[0])+orbitLv(cb[1])-2)));G.shake(10)}else{G.last={k,t:G.t};BURST[k](power);Snd.p('cast')}if(info?.tier)grand(info.tier,info.n,power,el.c,k);
healTrees(p.x,p.y,210);{const X=p.x,Y=p.y;G.later(.45,()=>G.mend(X,Y,cb?460:300))}p.inv=Math.max(p.inv,.7);G.ring(p.x,p.y,10,120,.4,el.c);return cb};
// ---- step
let ehash=new Map;
G.step=function(dt){G.t+=dt;const p=G.p;
if(G.over){G.winT-=dt;G.dawn=Math.min(1,G.dawn+dt*.4);if(G.winT<=0){UI.win();return}}else G.dawn=clamp((G.t-380)/100,0,1)*.45;
for(let i=G.q.length-1;i>=0;i--){const q=G.q[i];q.t-=dt;if(q.t<=0){G.q.splice(i,1);q.f()}}
// move
let mx=0,my=0;const K=G.keys;if(K.ArrowLeft||K.a)mx--;if(K.ArrowRight||K.d)mx++;if(K.ArrowUp||K.w)my--;if(K.ArrowDown||K.s)my++;const ml=Math.hypot(mx,my);if(ml){mx/=ml;my/=ml}if(G.joy){mx=G.joy.x;my=G.joy.y}
const sp=218*G.st.speed*(G.bless.風?1.2:1);p.vx+=(mx*sp-p.vx)*Math.min(1,dt*12);p.vy+=(my*sp-p.vy)*Math.min(1,dt*12);p.x+=p.vx*dt;p.y+=p.vy*dt;props(q=>{if(!q.tr||Math.abs(q.y-p.y)>90||Math.abs(q.x-p.x)>90)return;const dx=p.x-q.x,dy=(p.y-q.y)*(q.k==='crag'?1.5:1),d=Math.hypot(dx,dy)||1,m=q.tr+9;if(d<m){p.x+=dx/d*(m-d);p.y+=dy/d*(m-d)}});const v=Math.hypot(p.vx,p.vy);p.mv=v/218;G.trail-=v*dt;if(G.trail<0&&v>30){if(riv(p.x,p.y)<0){G.trail=16;for(let i=0;i<4;i++)G.spark(p.x+rnd(-6,6),p.y,-1.57+rnd(-.8,.8),rnd(40,110),[.9,.97,1],'b_dot',{g:260,life:.4});G.ring(p.x,p.y,6,26,.5,[.95,1,1])}else{G.trail=17;G.decal({spr:['fl0','fl2','grass'][Math.random()*3|0],x:p.x+rnd(-11,11),y:p.y+rnd(-5,5),s:rnd(34,50),life:rnd(1.1,1.9),up:1})}}if(v>14){p.an+=dt*v*.078;p.ang=Math.atan2(p.vy,p.vx);if(Math.abs(p.vx)>10)p.face=p.vx<0?1:-1;p.back=p.vy<-v*.5?1:0}else p.an+=dt*7;
p.inv-=dt;p.mirror-=dt;p.ink=Math.min(G.st.inkMax,p.ink+dt*1.6*G.st.inkGain);G.hurtT=Math.max(0,G.hurtT-dt*2.4);
// own slash
p.slT-=dt;if(p.sl>0)p.sl-=dt;if(p.slT<=0){const e=G.nearest(p.x,p.y,1,105*G.st.slashR)[0];if(e){p.slT=1/G.st.slashRate;const a=Math.atan2(e.y-p.y,e.x-p.x),r=92*G.st.slashR;p.sl=.26;p.sw={a,t:0};if(Math.abs(Math.cos(a))>.2)p.face=Math.cos(a)<0?1:-1;Snd.p('slash');G.later(.07,()=>{for(const q of G.E){if(q.dead)continue;const dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);if(d<r+q.r){let da=Math.atan2(dy,dx)-a;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)<1.25||d<q.r+14)G.hurt(q,13*G.st.slash*rnd(.9,1.1),{kx:dx,ky:dy,kb:130})}}for(const s of G.shots)if(Math.hypot(s.x-p.x,s.y-p.y)<r)s.dead=1})}}
if(p.sw){p.sw.t+=dt;if(p.sw.t>.34)p.sw=null}
// blessings
for(const k in G.bless){const b=G.bless[k];b.t-=dt;b.tk-=dt;if(b.tk<=0){b.tk=ECHO[k][0];ECHO[k][1]()}if(b.t<=0)delete G.bless[k]}
orbit(dt);
// director
if(!G.over&&!G.tutorial){let W=WAVES[0][1];for(const w of WAVES)if(G.t>=w[0])W=w[1];const cap=Math.min(G.boss?55:125,16+G.t*.34);G.spawnT-=dt;if(G.spawnT<=0&&G.E.length<cap){G.spawnT=Math.max(.11,(G.hard?.5:.66)-G.t/620)*(G.boss?1.8:1);let s=0;for(const k in W)s+=W[k];let q=rnd(s);for(const k in W){q-=W[k];if(q<=0){if(k==='bat'&&G.t>30&&Math.random()<.25){const e=spawn('bat');for(let i=0;i<5;i++)spawn('bat',e.x+rnd(-40,40),e.y+rnd(-40,40))}else if(!ET[k].elite||G.E.filter(e=>e.elite&&!e.dead).length<2)spawn(k);break}}}
if(G.ev<EVENTS.length&&G.t>=EVENTS[G.ev][0]){if(G.boss){G.t=Math.min(G.t,EVENTS[G.ev][0]+.01)}else{const k=EVENTS[G.ev++][1];ET[k].boss?startBoss(k):(spawn(k),UI.toast('A sealed samurai approaches','Only the kanji on its seal can hurt it'))}}}
if(!G.over&&!G.tutorial&&G.t>20&&(G.sealN-=dt)<=0){G.sealN=Math.max(6.5,13-G.t/50)*(G.boss?1.7:1);sealed()}for(const e of G.E)if((e.elite||e.boss)&&!e.ward&&!e.dead&&(e.sealT-=dt)<=0)ward(e);enemies(dt);projs(dt);
// boxes, drops
for(let i=G.drops.length-1;i>=0;i--){const d=G.drops[i];d.t+=dt;const dx=p.x-d.x,dy=p.y-8-d.y,q=Math.hypot(dx,dy),m=d.k>3?60:G.st.magnet;if(q<m||d.pull){d.pull=1;const s=(260+(d.ps=(d.ps||0)+dt*500));d.x+=dx/q*s*dt;d.y+=dy/q*s*dt}else{d.x+=d.vx*dt;d.y+=d.vy*dt;d.vx*=1-dt*5;d.vy*=1-dt*5}if(q<20){G.drops.splice(i,1);pick(d)}}
visual(dt);land(dt)};
let chain=0,chT=0;function pick(d){const p=G.p;if(G.rt-chT<.4)chain++;else chain=0;chT=G.rt;if(d.k===4){G.heal(22);Snd.p('bloom');return}if(d.k===5){G.pend++;G.rare=1;Snd.p('level');return}const v=(d.k===1?1:d.k===2?4:14)*(d.v||1);G.xp+=v;p.ink=Math.min(G.st.inkMax,p.ink+(d.k===1?2:5)*(d.v||1)*G.st.inkGain);Snd.p('ink',chain);while(G.xp>=G.need){G.xp-=G.need;G.lvl++;G.need=Math.round(5+G.lvl*3.2+Math.pow(G.lvl,1.55));G.pend++;G.heal(6,1)}}
function orbit(dt){const p=G.p;const o=(k,n,R1,s,spr,d,w)=>{if(!G.bless[k])return;const P=d*orbitP(k);for(let i=0;i<n;i++){const a=G.t*w+i/n*TAU,x=p.x+Math.cos(a)*R1,y=p.y-8+Math.sin(a)*R1*.86;G.orb.push({x,y,spr,s,rot:k==='月'?G.t*9:G.t*2+i});for(const e of G.E)if(!e.dead&&Math.hypot(e.x-x,e.y-y)<e.r+s*.42&&!(e['o'+k]>G.t)){e['o'+k]=G.t+.45;G.hurt(e,P,{kx:e.x-p.x,ky:e.y-p.y,kb:k==='土'?150:40})}}};G.orb=[];o('土',2+Math.ceil(orbitLv('土')/2),66,36,'fx_stone',15,2.4);o('月',2+Math.floor(orbitLv('月')/2),104,44,'fx_moon',16,-2)}
function damage(d,by){const p=G.p;if(p.inv>0||G.over)return;G.by[by]=(G.by[by]||0)+Math.round(d);p.inv=.8;if(p.shield>0){const s=Math.min(p.shield,d);p.shield-=s;d-=s;G.ring(p.x,p.y-10,20,60,.25,EL.土.c);if(d<=0){Snd.p('ward');return}}p.hp-=d;G.hurtT=1;G.shake(6);Snd.p('hurt');G.ink(p.x,p.y-20,6,[.75,.08,.08]);if(p.hp<=0){p.hp=0;G.dieT=1.2;G.mode='dying';Snd.p('dead')}}
G.damage=damage;
function shot(x,y,a,v,o={}){G.shots.push({x,y,vx:Math.cos(a)*v*1.25,vy:Math.sin(a)*v*1.25,t:0,r:8,dmg:9+G.t/60,life:4,...o})}
function tele(x,y,r,d,dmg,o={}){G.tele.push({x,y,r,d,t:0,dmg,...o})}
function enemies(dt){const p=G.p,v=G.view(),far=Math.max(v.h*1.02,v.w*.95)+60;ehash.clear();for(const e of G.E){if(e.dead)continue;const k=(e.x/44|0)*4099+(e.y/44|0);let c=ehash.get(k);if(!c)ehash.set(k,c=[]);c.push(e)}
const tm=G.stopT>0?0:G.slowT>0?.45:1;G.stopT-=dt;G.slowT-=dt;
for(let i=G.E.length-1;i>=0;i--){const e=G.E[i],T=ET[e.k];if(e.dead){e.dt+=dt;if(e.dt>(e.boss?1.6:.45)){G.E[i]=G.E[G.E.length-1];G.E.pop()}continue}
e.fl-=dt;e.wf-=dt;if(e.burn>0){e.burn-=dt;e.bk=(e.bk||0)-dt;if(e.bk<=0){e.bk=.5;G.hurt(e,(4+G.lvl*.7)*G.st.power,{quiet:1});G.spark(e.x,e.y-20,-1.57,40,[1,1,1],'fx_fire',{s:10,rot:0,vr:0});if(e.dead)continue}}e.wet-=dt;
e.x+=e.kx*dt;e.y+=e.ky*dt;e.kx*=1-Math.min(1,dt*6);e.ky*=1-Math.min(1,dt*6);
let f=tm*(e.slow>0?.5:1);e.slow-=dt;if(e.frz>0){e.frz-=dt;f=0}if(e.stun>0){e.stun-=dt;f=0}const rt=e.root>0;if(rt)e.root-=dt;e.an+=dt*T.an*(f?Math.max(.4,f):e.frz>0?0:.15);if(!f)continue;const D=dt*f;
const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||1;let ux=dx/d,uy=dy/d,s=rt?0:e.sp;if(Math.abs(dx)>6)e.face=dx<0?1:-1;
if(T.hop){const h=Math.sin(e.an/10*TAU);s*=h>0?1.9:.12}if(T.fly&&!T.boss){const w=Math.sin(G.t*2.2+e.an*.1+i)*.5;[ux,uy]=[ux*Math.cos(w)-uy*Math.sin(w),uy*Math.cos(w)+ux*Math.sin(w)]}
if(T.shoot){if(d<190)s*=d<130?-.7:.05;e.cd-=D;if(e.cd<=0&&d<300){e.cd=T.shoot*rnd(.8,1.3);e.fl=.2;shot(e.x,e.y-24,Math.atan2(dy+4,dx),118)}}
if(T.dash&&!rt){e.cd-=D;if(e.cd<=0&&d<(e.elite?240:210)){e.cd=T.dash*rnd(.8,1.3);e.dash=1.05;e.da=Math.atan2(dy,dx)}if(e.dash>0){e.dash-=D;if(e.dash>.42){s=0;e.charge=1}else{e.charge=0;ux=Math.cos(e.da);uy=Math.sin(e.da);s=e.elite?390:350;if(Math.random()<.5)G.puff(e.x,e.y,[.25,.1,.15],1)}}}
if(e.boss)s=bossAI(e,D,d,dx,dy,s);
e.x+=ux*s*D;e.y+=uy*s*D;
// keep apart
const cx=e.x/44|0,cy=e.y/44|0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const c=ehash.get((cx+a)*4099+cy+b);if(c)for(let j=0;j<Math.min(c.length,6);j++){const q=c[j];if(q===e||q.dead)continue;const qx=e.x-q.x,qy=e.y-q.y,qd=qx*qx+qy*qy,m=(e.r+q.r)*.8;if(qd<m*m&&qd>.01){const l=Math.sqrt(qd),k=(m-l)/l*(q.boss||q.elite?.5:.25);e.x+=qx*k;e.y+=qy*k}}}
if(d<e.r+11&&e.born<=0)damage(e.dmg,e.k);
if(d>far&&!e.boss){const a=Math.atan2(p.vy||rnd(-1,1),p.vx||rnd(-1,1))+rnd(-1.2,1.2);e.x=p.x+Math.cos(a)*(far-50);e.y=p.y+Math.sin(a)*Math.min(far-50,Math.sin(a)>0?v.h*.55:far)}}
for(let i=G.shots.length-1;i>=0;i--){const s=G.shots[i];s.t+=dt;const q=tm||0;s.x+=s.vx*dt*q;s.y+=s.vy*dt*q;if(s.turn){const a=Math.atan2(s.vy,s.vx)+s.turn*dt*q,v=Math.hypot(s.vx,s.vy);s.vx=Math.cos(a)*v;s.vy=Math.sin(a)*v}const d=Math.hypot(s.x-p.x,s.y+14-p.y);if(p.mirror>0&&d<70&&!s.ref){s.dead=1;const e=G.nearest(p.x,p.y,1)[0];if(e)G.proj({x:s.x,y:s.y,vx:(e.x-s.x)*2,vy:(e.y-s.y)*2,spr:'fx_moon',s:30,spin:9,r:16,dmg:40*G.st.power,pierce:0,life:1.2,el:'月'})}else if(d<s.r+11){if(p.inv<=0)damage(s.dmg,'shot');s.dead=1}if(s.dead||s.t>s.life){if(s.dead)G.ink(s.x,s.y,3,[.7,.1,.1]);G.shots.splice(i,1)}}
for(let i=G.tele.length-1;i>=0;i--){const t=G.tele[i];t.t+=dt*tm;if(t.t>=t.d){G.tele.splice(i,1);G.ring(t.x,t.y,t.r*.3,t.r*1.1,.35,[.8,.1,.12],1);G.ink(t.x,t.y,10,[.7,.06,.1]);G.decal({spr:'b_blot1',x:t.x,y:t.y,s:t.r*.9,c:[.55,.05,.1],a:.6,life:3});G.shake(3);Snd.p('boom');if(Math.hypot(t.x-p.x,t.y-p.y)<t.r+4)damage(t.dmg,'tele')}}}
function bossAI(e,D,d,dx,dy,s){const hp=e.hp/e.mh;e.ph=hp<.34?2:hp<.67?1:0;
UI.bossHp(hp,e);e.bt-=D;const a=Math.atan2(dy,dx);
if(e.k==='lantern'){if(e.bt<=0){e.bn=(e.bn||0)+1;e.bt=2.6-e.ph*.3;if(e.bn%3===0){const n=14+e.ph*4;for(let i=0;i<n;i++)shot(e.x,e.y-40,i/n*TAU+e.bn,105)}else if(e.bn%3===1)for(let i=-2;i<3;i++)shot(e.x,e.y-40,a+i*.2,150);else{e.da=a;e.rush=1.3}}if(e.rush>0){e.rush-=D;if(e.rush<.8){e.x+=Math.cos(e.da)*245*D;e.y+=Math.sin(e.da)*245*D}return 0}return s}
if(e.k==='bride'){if(e.bt<=0){e.bn=(e.bn||0)+1;const m=e.bn%4;e.bt=2.5-e.ph*.25;if(m===0){G.puff(e.x,e.y-40,[.9,.85,.85],14);const b=rnd(TAU);e.x=G.p.x+Math.cos(b)*170;e.y=G.p.y+Math.sin(b)*150;G.puff(e.x,e.y-40,[.9,.85,.85],14)}else if(m===1){for(let j=0;j<9+e.ph*3;j++)G.later(j*.09,()=>{if(!e.dead)for(let q=0;q<3;q++)shot(e.x,e.y-50,j*.34+q*TAU/3,112,{turn:.35})})}else if(m===2){for(let i=0;i<5;i++)spawn('bat',e.x+rnd(-60,60),e.y+rnd(-60,60))}else for(let i=0;i<5+e.ph*2;i++)G.later(i*.16,()=>tele(G.p.x+G.p.vx*.5+rnd(-50,50),G.p.y+G.p.vy*.5+rnd(-50,50),44,.85,18))}return d<130?0:s}
if(e.bt<=0){e.bn=(e.bn||0)+1;const m=e.bn%5;e.bt=2.3-e.ph*.28;if(m===0){e.da=a;e.rush=1.5}else if(m===1){for(let j=0;j<3+e.ph;j++)G.later(j*.32,()=>{if(!e.dead){const n=16;for(let i=0;i<n;i++)shot(e.x,e.y-60,i/n*TAU+j*.2,125)}})}else if(m===2){for(let i=0;i<10+e.ph*4;i++)G.later(i*.1,()=>tele(G.p.x+rnd(-170,170),G.p.y+rnd(-190,190),48,.9,22));tele(G.p.x,G.p.y,55,.9,22)}else if(m===3){for(let i=0;i<3;i++)spawn('noble',e.x+rnd(-80,80),e.y+rnd(-50,50));}else for(let j=0;j<14;j++)G.later(j*.07,()=>{if(!e.dead)for(let q=0;q<2;q++)shot(e.x,e.y-60,a+(q?1:-1)*(1.3-j*.09),165)})}
if(e.rush>0){e.rush-=D;if(e.rush<.85){e.x+=Math.cos(e.da)*370*D;e.y+=Math.sin(e.da)*370*D;G.puff(e.x,e.y,[.3,.05,.12],1)}return 0}return s}
function projs(dt){const p=G.p;for(let i=G.pr.length-1;i>=0;i--){const q=G.pr[i];q.t+=dt;if(q.boomer&&q.t>.45){const a=Math.atan2(p.y-q.y,p.x-q.x);q.vx+=Math.cos(a)*900*dt;q.vy+=Math.sin(a)*900*dt;const v=Math.hypot(q.vx,q.vy);if(v>380){q.vx*=380/v;q.vy*=380/v}if(q.t>1&&Math.hypot(p.x-q.x,p.y-q.y)<24)q.t=99}
if(q.home&&q.t>.25){const e=G.nearest(q.x,q.y,1,260)[0];if(e){const v=Math.hypot(q.vx,q.vy),a=Math.atan2(e.y-q.y,e.x-q.x);q.vx+=(Math.cos(a)*v*1.25-q.vx)*dt*q.home;q.vy+=(Math.sin(a)*v*1.25-q.vy)*dt*q.home}}
q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.spin)q.rot+=q.spin*dt;let die=q.t>q.life;if(!die)for(const e of G.E){if(e.dead)continue;const rr=q.r+e.r;if(Math.abs(e.x-q.x)>rr||Math.abs(e.y-10-q.y)>rr+6)continue;if((e.x-q.x)**2+(e.y-10-q.y)**2>rr*rr)continue;const h=q.hit.get(e);if(h!==undefined&&!(q.rehit&&q.t-h>q.rehit))continue;q.hit.set(e,q.t);G.hurt(e,q.dmg,{el:q.el,kx:q.vx,ky:q.vy,kb:q.kb||50,burn:q.burn,slow:q.slow,wet:q.wet});if(q.boom){G.ring(q.x,q.y,6,q.boom,.25,EL.火.c);G.area(q.x,q.y,q.boom,o=>o!==e&&G.hurt(o,q.dmg*.6,{burn:1}));Snd.p('fire')}if(q.el==='氷')Snd.p('ice');if(q.pierce--<=0){die=true;break}}
if(die){if(q.t<50)for(let j=0;j<3;j++)G.spark(q.x,q.y,rnd(TAU),80,EL[q.el].c);G.pr[i]=G.pr[G.pr.length-1];G.pr.pop()}}
for(let i=G.zones.length-1;i>=0;i--){const z=G.zones[i];z.t+=dt;z.tk-=dt;if(z.wander){z.dir+=rnd(-3,3)*dt;z.x+=Math.cos(z.dir)*z.wander*dt;z.y+=Math.sin(z.dir)*z.wander*dt}if(z.pull)G.area(z.x,z.y,z.r*1.5,e=>{if(e.boss||e.ward)return;const dx=z.x-e.x,dy=z.y-e.y,l=Math.hypot(dx,dy)||1;e.x+=(dx/l*z.pull-dy/l*60)*dt*(e.elite?.3:1);e.y+=(dy/l*z.pull+dx/l*60)*dt*(e.elite?.3:1)});if(z.petals&&Math.random()<dt*14)G.spark(z.x,z.y-rnd(60),rnd(TAU),140,[1,1,1],'fx_petal');if(z.tk<=0){z.tk=z.tick;G.area(z.x,z.y,z.r,e=>G.hurt(e,z.dmg,{el:z.el,quiet:1,root:z.root}))}if(z.t>z.life)G.zones.splice(i,1)}
for(let i=G.lobs.length-1;i>=0;i--){const l=G.lobs[i];l.t+=dt;if(l.t>=l.life){G.lobs.splice(i,1);l.f()}}}
// visuals that also run while time is frozen
function visual(dt){for(let i=G.parts.length-1;i>=0;i--){const q=G.parts[i];q.t+=dt;if(q.t>q.life){G.parts[i]=G.parts[G.parts.length-1];G.parts.pop();continue}q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=(q.g||0)*dt;const d=1-dt*(q.drag||1.4);q.vx*=d;q.vy*=d;q.rot+=q.vr*dt}
for(let i=G.fxs.length-1;i>=0;i--){const q=G.fxs[i];q.t+=dt;if(q.t>q.life)G.fxs.splice(i,1)}for(let i=G.bolts.length-1;i>=0;i--){const q=G.bolts[i];q.t+=dt;if(q.t>q.life)G.bolts.splice(i,1)}for(let i=G.texts.length-1;i>=0;i--){const q=G.texts[i];q.t+=dt;q.y-=dt*34;if(q.t>q.life)G.texts.splice(i,1)}
for(let i=G.decals.length-1;i>=0;i--){const q=G.decals[i];q.t+=dt;if(q.t>q.life)G.decals.splice(i,1)}for(const[k,v]of G.healed)if(v<1)G.healed.set(k,Math.min(1,v+dt*1.6));if(G.castG){G.castG.t+=dt;if(G.castG.t>1.5)G.castG=null}}
// scarf: a verlet ribbon pinned at the neck
function scarf(dt,hx,hy,wx){const s=G.scarf,mx=(hx-s[0].x)*.8,my=(hy-s[0].y)*.8,sp=Math.min(1,Math.abs(wx)/300);for(let i=1;i<s.length;i++){const q=s[i];q.x+=mx;q.px+=mx;q.y+=my;q.py+=my}s[0].x=hx;s[0].y=hy;for(let i=1;i<s.length;i++){const q=s[i],vx=(q.x-q.px)*.9,vy=(q.y-q.py)*.9;q.px=q.x;q.py=q.y;q.x+=vx+(wx+Math.sin(G.rt*5+i*.8)*26)*dt*dt*22;q.y+=vy+(46+Math.sin(G.rt*(6.3+sp*9)-i*.95)*(60+sp*420))*dt*dt*12}for(let k=0;k<3;k++)for(let i=1;i<s.length;i++){const a=s[i-1],b=s[i];let dx=b.x-a.x,dy=b.y-a.y;const d=Math.hypot(dx,dy)||1,m=(d-6)/d;if(i===1){b.x-=dx*m;b.y-=dy*m}else{a.x+=dx*m*.5;a.y+=dy*m*.5;b.x-=dx*m*.5;b.y-=dy*m*.5}}for(let i=1;i<s.length;i++){const a=s[i-1],b=s[i],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>7.6){b.x=a.x+dx/d*7.6;b.y=a.y+dy/d*7.6}}}
// ---- drawing
const ease=t=>1-(1-t)**3,back=t=>{const c=1.9;return 1+(c+1)*(t-1)**3+c*(t-1)**2};
const RED=[.86,.16,.12];
const mix3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
G.draw=function(dt){const p=G.p,z=Math.min(R.W/330,R.H/560);R.cam.z+=(z-R.cam.z)*(Math.abs(R.cam.z-z)>.5*z?1:.2);R.cam.x+=(p.x+p.vx*.12-R.cam.x)*Math.min(1,dt*7);R.cam.y+=(p.y+p.vy*.12-R.cam.y)*Math.min(1,dt*7);G.sh*=Math.exp(-dt*9);R.cam.sx=(Math.random()-.5)*G.sh*R.dpr*1.6;R.cam.sy=(Math.random()-.5)*G.sh*R.dpr*1.6;
G.blood+=((G.boss?1:0)-G.blood)*Math.min(1,dt*1.2);const fog=mix3(mix3([.80,.68,.74],[1,.86,.66],Math.min(1,G.dawn*1.4)),[.70,.27,.27],G.blood*.85);
R.begin({t:G.rt,dawn:G.dawn,blood:G.blood,fog});
for(const d of G.decals)if(!d.up){const a=(d.a??1)*Math.min(1,(d.life-d.t)*1.2);R.flat(d.spr,d.x,d.y,d.s*1.1,{a,col:d.c})}
for(const t of G.tele){const k=t.t/t.d;disc(t.x,t.y,t.r*1.1,[.5,0,.06],.5);ring(t.x,t.y,t.r,[.85,.05,.1],1,t.x);R.flat('b_dot',t.x,t.y,t.r*k*1.15,{col:[.75,.05,.1],a:.5})}
if(G.bless.日){const r=92+orbitLv('日')*8;disc(p.x,p.y,r*1.25,[1,.6,.2],.4+.06*Math.sin(G.rt*6),1);ring(p.x,p.y,r,[.98,.5,.1],.85,G.rt*.8)}
for(const f of G.fxs)if(f.ring){const t=f.t/f.life,r=f.r0+(f.r1-f.r0)*ease(t);if(f.big)disc(f.x,f.y,r*1.1,f.c,.45*(1-t),1);ring(f.x,f.y,r,f.c,1-t*t,f.rot+t)}
if(G.castG){const c=G.castG,t=c.t;const a=t<.9?1:1-(t-.9)/.6;const k=.55+.45*back(Math.min(1,t*5)),ds=Math.max(0,(t-.5)*.95);R.cast(c.x,c.y,c.s*k*1.1,a*.6,c.c,ds);R.cast(c.x,c.y,c.s*k,a,[.06,.05,.09],ds)}
const L=[];for(const d of G.decals)if(d.up)L.push([d.y,0,d]);flora(L);props(q=>L.push([q.y,1,q]));for(const e of G.E)L.push([e.y,2,e]);for(const d of G.drops)L.push([d.y,3,d]);if(G.mode!=='dead')L.push([p.y,4,p]);for(const q of G.zones)L.push([q.y,5,q]);for(const f of G.fxs)if(f.spr&&!f.top)L.push([f.y,6,f]);for(const o of G.orb||[])L.push([o.y,7,o]);
for(const q of L)if(q[1]===1)shadow(q[2].x+8,q[2].y+2,q[2].s*(q[2].k==='crag'?1.15:.62));else if(q[1]===2&&!q[2].dead)shadow(q[2].x,q[2].y,q[2].r*1.35);
shadow(p.x,p.y,21);L.sort((a,b)=>a[0]-b[0]);
for(const[,k,o]of L){if(k===0){if(o.g){const g=o.c?1:back(o.m);R.spr(o.spr,0,o.x,o.y,o.s,{sy:g,sx:.5+.5*g,sway:Math.sin(G.rt*2.1+o.x*.03+o.y*.02)*(o.spr==='tall'?5:2.4),col:o.c?[.62,.44,.58]:undefined})}else{const pop=Math.min(1,o.t*5),a=Math.min(1,(o.life-o.t)*2);R.spr(o.spr,0,o.x,o.y,o.s,{a,sy:back(pop),sx:.6+.4*pop})}}
else if(k===1)prop(o);else if(k===2)foe(o);
else if(k===3){const b=Math.sin(o.t*5)*3;if(o.k===5){R.spr('b_glow',0,o.x,o.y,66,{h:14,col:[1,.8,.3],a:.7,add:.8});R.spr('chest',0,o.x,o.y,36,{h:18+b})}else if(o.k===4){R.spr('b_glow',0,o.x,o.y,34,{h:14,col:[1,.7,.7],a:.6,add:.7});R.spr('peach',0,o.x,o.y,29,{h:15+b})}else R.spr('ink'+o.k,0,o.x,o.y,o.k===1?16:21,{h:9+b*.6,sy:1+.1*Math.sin(o.t*5)})}
else if(k===4)hunter(dt);
else if(k===5){const g=o.grow?back(Math.min(1,o.t*4)):Math.min(1,o.t*4),a=Math.min(1,(o.life-o.t)*3);R.spr(o.spr,Math.floor(o.t*(o.an||0)),o.x,o.y,o.s,{h:o.s*.8,a,sy:g})}
else if(k===6)fxSpr(o);else R.spr(o.spr,0,o.x,o.y,o.s,{h:14,rot:o.rot})}
for(const q of G.pr){const rot=q.rotOff!==undefined?Math.atan2(q.vy*.7,q.vx)+Math.PI/2+Math.PI:q.spin?q.rot:q.rot?Math.atan2(q.vy*.7,q.vx)+Math.PI/2:0;const s=q.s*Math.min(1,q.t*8+.3);if(q.flat)R.spr(q.spr,q.t*q.an|0,q.x,q.y,s,{h:12,sx:q.vx<0?-1:1,a:Math.min(1,(q.life-q.t)*4)});else{if(q.el==='火')R.spr('b_glow',0,q.x,q.y,q.s*1.5,{h:14,col:[1,.45,.1],a:.7,add:.9});R.spr(q.spr,(q.t*(q.an||0))|0,q.x,q.y,s,{h:14,rot,a:Math.min(1,(q.life-q.t)*6)})}}
for(const l of G.lobs){const t=l.t/l.life;R.spr('fx_fire',G.rt*12|0,l.x0+(l.x1-l.x0)*t,l.y0+(l.y1-l.y0)*t,28,{h:Math.sin(t*Math.PI)*120+(1-t)*50,rot:t>.5?Math.PI:0})}
for(const s of G.shots){shadow(s.x,s.y+14,9);R.spr('b_glow',0,s.x,s.y+14,27,{h:16,col:[1,.12,.12],a:.75});R.spr('fx_blood',0,s.x,s.y+14,23,{h:16,rot:Math.atan2(s.vy*.7,s.vx)})}
for(const q of G.parts){const t=q.t/q.life;R.spr(q.spr,0,q.x,q.y,q.s*(q.grow?1+t*q.grow:1)*(q.spr[0]==='b'?1:1.3),{col:q.c,a:(q.a??1)*(1-t*t),rot:q.rot})}
for(const b of G.bolts)bolt(b);for(const f of G.fxs)if(f.spr&&f.top)fxSpr(f);
for(const e of G.E)if(e.ward&&!e.dead)seal(e);
for(const t of G.texts){const k=t.t/t.life,s=t.size*(k<.15?1.5-k*3.3:1);R.label(t.s,t.x,t.y,s,{stroke:'#ffffff',col:t.c,a:k>.6?1-(k-.6)/.4:1,px:40})}
amb(dt);
const q=R.proj(p.x,p.y,24)||{X:R.W/2,Y:R.H*.6};R.end({t:G.rt,brush:G.bm||0,dawn:G.dawn,hurt:Math.max(G.hurtT*.65,p.hp<G.st.hpMax*.3&&G.mode==='play'?.28+.14*Math.sin(G.rt*6):0),white:G.white*(G.calm?.15:1),lx:q.X/R.W,ly:q.Y/R.H,light:1.25+.02*Math.sin(G.rt*7)+(G.bless.日?.35:0)});G.white=Math.max(0,G.white-dt*2.2)};
const ring=(x,y,r,c,a,rot)=>R.flat('b_enso',x,y,r*1.22,{col:c,a,rot}),disc=(x,y,r,c,a,add)=>R.flat('b_glow',x,y,r,{col:c,a,add:add?.6:0});
const shadow=(x,y,r)=>R.flat('b_puff',x,y,r*1.3,{col:[.07,.05,.16],a:.62});
function prop(o){const p=G.p;let a=1;const H=o.s*o.hh,dy=o.y-p.y;if(dy>0&&dy<H*1.05&&Math.abs(p.x-o.x)<o.s*o.hw+8)a=.38;else if(dy>40&&H>110&&dy<H*1.7&&Math.abs(p.x-o.x)<o.s*o.hw+40)a=.5;for(const e of G.E)if((e.boss||e.ward)&&!e.dead){const d=o.y-e.y;if(d>-6&&d<H*1.3&&Math.abs(e.x-o.x)<o.s*o.hw+e.r*1.6)a=Math.min(a,.22)}const k=o.k,fl=(o.x*7|0)&1?-1:1,sw=Math.sin(G.rt*1.3+o.x*.02)*(k==='bamboo'?7:k==='pine'||k==='dead'?2.5:0);const m=clamp((maskAt(o.x,o.y)-90)/120,0,1);const col=[.74+.26*m,.66+.34*m,.78+.22*m];
if(k==='dead'){const h=G.healed.get(o.id);if(h!==undefined){R.spr('cherry',0,o.x,o.y,o.s*1.1,{a,sway:sw*1.5,sx:.3+.7*back(h),sy:.3+.7*back(h)});if(Math.random()<.05)G.spark(o.x+rnd(-70,70),o.y-rnd(50,130),.6,30,[1,1,1],'fx_petal',{life:2.6,g:16,drag:.2,s:rnd(7,12)});return}}
if(k==='lantern_s')R.spr('b_glow',0,o.x,o.y,62+4*Math.sin(G.rt*5+o.x),{h:44,col:[1,.6,.25],a:.6,add:.8});R.spr(k,0,o.x,o.y,o.s,{a,sway:sw,col,sx:fl});
if(k==='crag'){const w=o.s;for(const[dx,dyy,sp,sz]of CR)if(a===1)R.spr(m>.4?(sp==='g'?'bush':'tall'):sp==='g'?'rock':'grass',0,o.x+dx*w*fl,o.y+dyy,w*sz,{col})}}
const CR=[[-.9,4,'g',.6],[.85,5,'g',.62],[-.35,9,'t',.66],[.45,10,'t',.6],[0,7,'g',.5]];
function foe(e){const T=ET[e.k];let sx=e.face,sy=1,dis=0,fl=Math.max(0,e.fl)*5;const fly=T.fly?T.fly*(1+.12*Math.sin(G.rt*3+e.an)):0;const s=T.s*1.18*(e.sz||1);if(e.dead){dis=clamp(e.dt/(e.boss?1.6:.42),0.01,1)*.98;sy=1-.25*dis;sx*=1+.3*dis}if(e.charge&&e.dash>.42){sx*=1.12+.05*Math.sin(G.rt*60);sy=.9;fl=Math.max(fl,.35)}const fr=Math.floor(e.an);let col;if(e.frz>0)col=[.55,.8,1];else if(e.wet>0)col=[.75,.88,1];else if(e.slow>0)col=[.8,.88,1];
if(!e.dead)R.spr('b_glow',0,e.x,e.y,s*1.25,{h:fly+s*.7,col:e.elite||e.boss?[1,.25,.2]:[1,.86,.78],a:e.elite||e.boss?.5:.34,add:.3});
R.spr(e.k,fr,e.x,e.y,s,{h:fly,sx,sy,col,flash:Math.min(.85,fl),dis});if(e.dead)return;if(e.frz>0)R.spr('fx_ice',0,e.x,e.y,s*.9,{h:fly+10,a:.6,sx:1.5});if(e.root>0)R.spr('fx_wood',0,e.x,e.y+3,s*.85,{h:s*.3});if(e.stun>.3)for(let i=0;i<3;i++){const a=G.rt*4+i*2.09;R.spr('b_dot',0,e.x+Math.cos(a)*e.r,e.y+Math.sin(a)*7,3.4,{h:fly+s*1.75,col:[1,.85,.3]})}
if(e.elite){const w=54,h=clamp(e.hp/e.mh,0,1);R.strip('b_strip',e.x-w/2,e.y+16,0,e.x+w/2,e.y+16,0,10,10,[.08,.07,.1],.9);R.strip('b_strip',e.x-w/2,e.y+16,0,e.x-w/2+w*h,e.y+16,0,6,6,[.9,.18,.12],1,0,h)}}
function seal(e){const T=ET[e.k],c=EL[e.ward].c,r=e.r*1.9+14;disc(e.x,e.y,r*1.5,c,.45,1);ring(e.x,e.y,r,c,e.wf>0?1:.9,G.rt*.9);if(e.boss)return;const kk=e.wk,k=KANJI[kk],kn=UI.known(kk),rd=Deck.sub(kk);R.label(kn&&rd?rd:(rd+' '+k.en.split(',')[0]).trim(),e.x,e.y,(kn?20:17)*(G.big?1.25:1),{h:T.s*2.75*(e.sz||1)+Math.sin(G.rt*3)*2,clamp:58,plate:[.97,.93,.82],col:[.1,.07,.1],px:44,font:'Kaisei Tokumin'})}
function fxSpr(f){const t=f.t/f.life,g=f.grow?back(Math.min(1,f.t*5)):1;R.spr(f.spr,0,f.x,f.y,f.s,{h:(f.hop?Math.sin(t*Math.PI)*f.hop:0)+(f.wy?f.s*.5:12),a:(f.a??1)*(t>.7?1-(t-.7)/.3:1),sy:g,sx:f.wy?Math.min(1,g):g,rot:(f.rot||0)+(f.spin?f.t*f.spin:0),col:f.col,add:f.add})}
function bolt(b){const t=b.t/b.life;if(b.rocket){const h=(1-t)*-40+t*60;R.strip('b_strip',b.x,b.y,h-70,b.x,b.y,h,2,10,b.c,1);return}let r=Ink.rng(b.seed*999|0),x=b.x+(r()-.5)*110,H=520,w=20*(1-t);const n=8;let h=H;for(let i=0;i<n;i++){const k=(i+1)/n,nx=b.x+(r()-.5)*84*(1-k),nh=H*(1-k);R.strip('b_strip',x,b.y,h,nx,b.y,nh,w*2.1,w*2.1,[.08,.05,.15],1-t);R.strip('b_strip',x,b.y,h,nx,b.y,nh,w,w,[1,.95,.5],1-t,.3);x=nx;h=nh}R.spr('b_glow',0,b.x,b.y,90*(1-t),{h:10,col:[1,.95,.6],a:1-t,add:.9})}
function hunter(dt){const p=G.p,S=56;const mv=p.mv>.15,base=p.back&&!p.sw?20:0,fr=mv?base+(Math.floor(p.an)%12):base+12+(Math.floor(p.an)%8);const dir=p.face,bl=p.inv>0&&p.inv<.55&&G.hurtT>0&&Math.floor(G.rt*24)%2,lean=p.vx/218*.04;
const wx=-p.vx*1.9+dir*60;scarf(Math.min(dt,.033),mv?p.x-dir*6:p.x+dir*5,mv?p.y-70-Math.abs(Math.sin(p.an/12*TAU))*4:p.y-77,wx);
const wp=()=>{let hx=p.x+dir*15,hh=46,rot,s=50;if(p.sw){const t=Math.min(1,p.sw.t/.2),e=ease(t);rot=Math.atan2(Math.sin(p.sw.a)*.8,Math.cos(p.sw.a))+Math.PI/2-1.5+e*3;hx=p.x+Math.cos(p.sw.a)*20;hh=48-Math.sin(p.sw.a)*14;s=58}else rot=dir*(.9+.05*Math.sin(G.rt*4));R.spr('brush',0,hx+Math.sin(rot)*14,p.y,s,{h:hh+Math.cos(rot)*14,rot})};
const rw=t=>(10+5*t)*(t>.85?1-(t-.85)*3:1);const rib=()=>{R.ribbon('b_strip',G.scarf,t=>rw(t)+5,[.07,.04,.07],1,p.y);R.ribbon('b_strip',G.scarf,rw,[.93,.15,.1],1,p.y)};
R.spr('b_glow',0,p.x,p.y,74,{h:34,col:[1,.95,.82],a:.5,add:.35});
if(!base)rib();if(!p.sw&&!base)wp();R.spr('hunter',fr,p.x,p.y,S,{sx:dir,flash:bl?.7:0,rot:lean,dis:G.mode==='dying'?clamp(1-G.dieT/1.1,0.01,.98):0});if(base){wp();rib()}
if(p.sw){wp();const t=p.sw.t/.34,r=92*G.st.slashR;const ox=p.x-Math.cos(p.sw.a)*r*.12,oy=p.y-Math.sin(p.sw.a)*r*.12;R.flat('b_slash',ox,oy,r*1.24,{h:18,rot:p.sw.a+t*.35,col:[1,.97,.9],a:(1-t*t)*.55,dis:Math.max(0,t-.3)});R.flat('b_slash',ox,oy,r*1.14,{h:20,rot:p.sw.a+t*.35,col:[.05,.04,.08],a:(1-t*t)*.96,dis:Math.max(0,t-.25)})}
if(p.shield>0){R.spr('b_glow',0,p.x,p.y,64,{h:30,col:[.95,.75,.4],a:.4});ring(p.x,p.y,40,[.95,.72,.3],.95,G.rt*.7)}if(p.mirror>0)ring(p.x,p.y,68,[.8,.88,1],1,-G.rt*2)}
const AM=Array.from({length:24},()=>({x:rnd(),y:rnd(),s:rnd(5,12),v:rnd(.02,.05),r:rnd(6)}));
function amb(dt){for(const q of AM){q.x-=q.v*dt*1.4;q.y+=q.v*dt;q.r+=dt*1.6;if(q.x<-.15)q.x=1.15;if(q.y>1.1){q.y=-.1;q.x=rnd(1.3)}const X=((q.x-R.cam.x/2600)%1.3+1.3)%1.3-.15,Y=((q.y-R.cam.y/2600)%1.2+1.2)%1.2-.1;R.spr('fx_petal',0,X*R.W,Y*R.H,q.s*R.dpr,{screen:1,rot:q.r,a:.9,sx:.4+.6*Math.abs(Math.sin(q.r*1.3))})}}
// title and dawn tableau
G.tableau=function(dt,o){const W=R.W,H=R.H,d=R.dpr,m=Math.min(W,H),t=G.rt,port=W/H<.8;R.cam.x=t*3;R.cam.y=-300;R.cam.sx=R.cam.sy=0;R.cam.z=m/420;R.begin({flat:1,dawn:o.dawn?1:0});const S=(n,x,y,s,q={})=>R.spr(n,0,x,y,s,{screen:1,...q});const cx=W*(port?.5:W<H*1.4?.69:.66),my=H*(port?.40:.42),mr=m*(port?.37:.34);const dawn=o.dawn;
S('b_glow',cx,my,mr*2.3,{col:dawn?[1,.75,.45]:[.95,.88,.7],a:.85});S('b_dot',cx,my,mr*1.16,{col:dawn?[.93,.36,.2]:[.86,.17,.13],a:.96});S('b_enso',cx,my,mr*1.33,{col:[.08,.07,.1],rot:t*.03,a:.95});
S('b_swirl0',W*.12+Math.sin(t*.2)*14*d,H*(port?.2:.24),m*.17,{col:[.98,.95,.88],a:.95});S('b_swirl1',W*.9+Math.sin(t*.17+2)*16*d,H*(port?.45:.3),m*.2,{col:[.98,.95,.88],a:.95});S('b_swirl1',W*.3+Math.sin(t*.15+4)*16*d,H*(port?.55:.7),m*.14,{col:[.98,.95,.88],a:.8});
const gy=H*(port?.70:.93);for(let i=0;i<5;i++)S('fx_mount',W*(i*.27-.04),gy-H*.02,m*(.3+.1*((i*7)%3)),{col:dawn?[1,.86,.8]:[.62,.64,.82],a:.9});
S(dawn?'cherry':'dead',W*(port?.06:.4),gy+m*.05,m*.27,{sway:Math.sin(t*1.1)*2});S(dawn?'cherry':'pine',W*(port?.98:.95),gy+m*.06,m*.25,{sway:Math.sin(t*1.2+1)*2});
if(port)for(let i=-1;i<6;i++)S('b_puff',W*(i/4),gy+m*.45+(i%2)*m*.05,m*.5,{col:dawn?[.72,.78,.55]:[.22,.24,.36],a:1});for(let i=-1;i<9;i++)S('b_puff',W*(i/7),gy+m*.17+(i%2)*m*.03,m*.3,{col:dawn?[.72,.78,.55]:[.22,.24,.36],a:1});
if(!dawn)for(let i=0;i<7;i++){const a=t*.35+i*.9,x=cx+Math.cos(a)*mr*(1.0+.28*Math.sin(i*2)),y=my+Math.sin(a*1.3+i)*mr*.72;R.spr('bat',Math.floor(t*13+i*3),x,y,m*(.075+.02*(i%3)),{screen:1,sx:Math.sin(a)>0?1:-1})}
for(let i=0;i<9;i++)S(dawn||i%2?'fl'+(i%3):'grass',W*(.04+i*.118),gy+m*(.07+.05*((i*5)%3)),m*.13,{sway:Math.sin(t*2+i)*3});
amb(dt);R.end({t,dawn:dawn?1:.12,brush:0,white:G.white,lx:cx/W,ly:my/H,light:port?1.5:1.25});G.white=Math.max(0,G.white-dt*2);return{cx:cx/d,gy:gy/d,m:m/d}};
G.visual=visual;G.spawn=spawn;G.ET=ET;G.DAWN=DAWN;G.EVENTS=EVENTS;
})();
