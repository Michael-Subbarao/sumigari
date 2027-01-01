// What every kanji does: a burst when painted, then a weaker echo while the blessing lasts.
(function(){
const TAU=Math.PI*2,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
window.EL={日:{c:[1,.62,.2],hex:'#f08a24',cost:45,t:22},月:{c:[.66,.74,1],hex:'#6d7fd0',cost:30,t:26},火:{c:[1,.42,.14],hex:'#e2431e',cost:28,t:24},水:{c:[.3,.6,.9],hex:'#2f78c0',cost:25,t:26},木:{c:[.45,.7,.3],hex:'#4d8a35',cost:25,t:26},金:{c:[1,.8,.3],hex:'#c9962a',cost:30,t:24},土:{c:[.75,.55,.32],hex:'#9a6a35',cost:28,t:28},山:{c:[.55,.62,.75],hex:'#5f6f8c',cost:34,t:24},花:{c:[1,.62,.72],hex:'#dd5f84',cost:28,t:26},風:{c:[.5,.85,.78],hex:'#2f9a8a',cost:28,t:26},雷:{c:[1,.9,.35],hex:'#8f7ae0',cost:38,t:24},氷:{c:[.7,.9,1],hex:'#57a8cf',cost:32,t:24}};
window.DESC={日:['Scorches everything in sight','A burning halo follows you'],月:['Four crescents fly out and the night slows','Crescents circle you'],火:['A ring of fire bursts outward','Fireballs seek the nearest foe'],水:['Waves sweep foes away and mend you','A wave breaks toward foes'],木:['Roots seize nearby foes and mend you','Roots strike, and you slowly heal'],金:['A storm of blades flies out','Blades fly at the nearest foe'],土:['A stone ward shields you and shakes the ground','Boulders circle you'],山:['Peaks erupt through the horde','A peak rises under a crowd'],花:['Petals hunt down foes and mend you','Petals drift out to strike'],風:['Three whirlwinds drag foes together','You run faster, whirlwinds follow'],雷:['Lightning strikes fourteen times. Wet foes take double','Bolts fall at random'],氷:['Freezes everything close by','Icicles slow what they pierce']};
window.COMBO={'花火':{r:'はなび',ro:'hanabi',en:'fireworks',d:'Flower then fire. Fireworks burst across the whole night.'},'火山':{r:'かざん',ro:'kazan',en:'volcano',d:'Fire then mountain. A volcano rises and rains fire.'},'氷山':{r:'ひょうざん',ro:'hyōzan',en:'iceberg',d:'Ice then mountain. Frozen peaks crash in rings.'},'水雷':{r:'すいらい',ro:'suirai',en:'naval mine',d:'Water then thunder. Charged waves that explode.'},'水月':{r:'すいげつ',ro:'suigetsu',en:'moon on the water',d:'Water then moon. A mirror tide turns every shot aside.'},'日月':{r:'じつげつ',ro:'jitsugetsu',en:'sun and moon',d:'Sun then moon. An eclipse stops time itself.'},'花風':{r:'はなかぜ',ro:'hanakaze',en:'blossom wind',d:'Flower then wind. A gale of cutting petals.'},'土木':{r:'どぼく',ro:'doboku',en:'earthworks',d:'Earth then tree. Living walls rise around you.'},'金山':{r:'きんざん',ro:'kinzan',en:'gold mine',d:'Gold then mountain. Foes burst into precious ink.'}};
const lv=k=>G.kan[k]?.lv||1;const P0=k=>(1+.28*(lv(k)-1))*G.st.power;
function fire(x,y,a,d,sp=260,o={}){return G.proj({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,spr:'fx_fire',s:o.s||26,an:12,r:15,dmg:d,pierce:0,life:1.6,el:'火',rotOff:-Math.PI/2+Math.PI,boom:o.boom??34,up:1,...o})}
function wave(x,y,a,d,o={}){return G.proj({x,y,vx:Math.cos(a)*210,vy:Math.sin(a)*210,spr:'fx_water',s:o.s||44,an:10,r:30,dmg:d,pierce:99,life:1.5,kb:190,el:'水',wet:6,flat:1,flip:Math.cos(a)<0,...o})}
function roots(e,d,hold){if(!e)return;G.fx({spr:'fx_wood',x:e.x,y:e.y+6,s:42,life:.9,grow:1,wy:1});G.hurt(e,d,{el:'木',root:hold});G.puff(e.x,e.y,[.45,.35,.25],3)}
function blade(x,y,a,d,o={}){return G.proj({x,y,vx:Math.cos(a)*430,vy:Math.sin(a)*430,spr:'fx_blade',s:30,r:13,dmg:d,pierce:2,life:1.1,el:'金',rot:a+Math.PI/2,...o})}
function peak(x,y,d,o={}){const R=(o.s||70)*.62;G.fx({spr:'fx_mount',x,y:y+R*.45,s:o.s||70,life:o.life||1.3,grow:1,wy:1,col:o.col});G.area(x,y,R,e=>G.hurt(e,d,{el:o.el||'山',kx:e.x-x,ky:e.y-y,kb:200,stun:.5,freeze:o.freeze}));G.shake(3);G.puff(x,y+10,[.6,.6,.62],5);Snd.p('boom')}
function petal(x,y,a,d,o={}){return G.proj({x,y,vx:Math.cos(a)*220,vy:Math.sin(a)*220,spr:'fx_petal',s:20,spin:7,r:13,dmg:d,pierce:1,life:2.6,home:7,el:'花',...o})}
function gust(x,y,d,o={}){return G.zone({x,y,spr:'fx_wind',an:14,s:46,r:80,life:o.life||4,tick:.3,wander:o.sp||70,dir:rnd(TAU),pull:130,dmg:d,el:'風',...o})}
function bolt(e,d,o={}){if(!e)return;const x=e.x,y=e.y;G.bolts.push({x,y,t:0,life:.28,seed:rnd(99),c:o.c});G.hurt(e,e.wet>0?d*2:d,{el:'雷',stun:.35});G.ring(x,y,10,46,.25,[1,.93,.5]);Snd.p('zap');G.scorch(x,y)}
function ice(x,y,a,d,o={}){return G.proj({x,y,vx:Math.cos(a)*350,vy:Math.sin(a)*350,spr:'fx_ice',s:27,r:13,dmg:d,pierce:1,life:1.1,el:'氷',rot:a+Math.PI/2,slow:2.5,...o})}
function crescent(x,y,a,d,o={}){return G.proj({x,y,vx:Math.cos(a)*330,vy:Math.sin(a)*330,spr:'fx_moon',s:46,spin:11,r:25,dmg:d,pierce:99,life:2,boomer:1,el:'月',rehit:.35,...o})}
const near=(n,r=420)=>G.nearest(G.p.x,G.p.y,n,r),aim=()=>{const e=near(1)[0];return e?Math.atan2(e.y-G.p.y,e.x-G.p.x):G.p.ang};
window.BURST={
火(p){const d=36*p*P0('火'),n=14+lv('火')*2;G.ring(G.p.x,G.p.y,30,230,.5,EL.火.c,1);for(let i=0;i<n;i++)fire(G.p.x,G.p.y,i/n*TAU,d,250,{pierce:2,burn:3,boom:0,life:1.1});Snd.p('fire')},
水(p){const d=30*p*P0('水'),a=aim();for(let j=0;j<3;j++)G.later(j*.22,()=>{for(let s=-1;s<2;s++)wave(G.p.x-Math.sin(a)*s*52,G.p.y+Math.cos(a)*s*52,a,d,{s:50})});G.heal(8+4*lv('水'))},
木(p){const d=36*p*P0('木');near(8+lv('木')*3,300).forEach((e,i)=>G.later(i*.035,()=>roots(e,d,2.6)));G.heal(12+5*lv('木'));Snd.p('boom')},
金(p){const d=26*p*P0('金'),n=14+lv('金')*3;for(let j=0;j<2;j++)G.later(j*.2,()=>{for(let i=0;i<n;i++)blade(G.p.x,G.p.y,(i+j*.5)/n*TAU,d)});Snd.p('slash')},
土(p){const d=32*p*P0('土');G.p.shield=Math.max(G.p.shield,25+12*lv('土')*p);G.ring(G.p.x,G.p.y,20,210,.45,EL.土.c,1);G.area(G.p.x,G.p.y,210,e=>G.hurt(e,d,{el:'土',stun:1.3,kx:e.x-G.p.x,ky:e.y-G.p.y,kb:220}));G.shake(9);for(let i=0;i<10;i++){const a=i/10*TAU;G.fx({spr:'fx_stone',x:G.p.x+Math.cos(a)*110,y:G.p.y+Math.sin(a)*90,s:34,life:.6,hop:60})}Snd.p('boom')},
日(p){const d=60*p*P0('日');G.white=.85;G.fx({spr:'fx_sun',x:G.p.x,y:G.p.y-40,s:150,life:1.1,grow:1,spin:.8,add:.35,top:1,a:.9});G.shots.length=0;G.onScreen(e=>G.hurt(e,d,{el:'日',burn:3}));G.shake(8)},
月(p){const d=26*p*P0('月'),n=3+lv('月');for(let i=0;i<n;i++)crescent(G.p.x,G.p.y,i/n*TAU+.4,d);G.slowT=4+lv('月')*.6},
山(p){const d=56*p*P0('山'),a=aim(),n=5+lv('山');for(let i=0;i<n;i++)G.later(i*.09,()=>{const r=70+i*52,b=a+(i%2?.22:-.22)*(i>0?1:0);peak(G.p.x+Math.cos(b)*r,G.p.y+Math.sin(b)*r,d,{s:72+i*3})})},
花(p){const d=18*p*P0('花'),n=14+lv('花')*3;for(let i=0;i<n;i++)petal(G.p.x,G.p.y,i/n*TAU,d,{life:3.2,pierce:2});G.heal(8+3*lv('花'));G.bloom(G.p.x,G.p.y,120,16)},
風(p){const d=9*p*P0('風');for(let i=0;i<2+Math.ceil(lv('風')/2);i++)gust(G.p.x+rnd(-60,60),G.p.y+rnd(-60,60),d,{life:5,r:100,s:54,pull:190})},
雷(p){const d=46*p*P0('雷'),n=12+lv('雷')*2;let es=near(n,460);for(let i=0;i<n;i++){const e=es[i%Math.max(1,es.length)];if(e)G.later(i*.055,()=>{if(!e.dead)bolt(e,d)})}G.white=.4;G.shake(6)},
氷(p){const d=26*p*P0('氷');G.ring(G.p.x,G.p.y,20,280,.5,EL.氷.c,1);G.area(G.p.x,G.p.y,280,e=>G.hurt(e,d,{el:'氷',freeze:2.6+lv('氷')*.3}));for(let i=0;i<12;i++){const a=i/12*TAU+rnd(.3),r=rnd(70,240);G.fx({spr:'fx_ice',x:G.p.x+Math.cos(a)*r,y:G.p.y+Math.sin(a)*r,s:rnd(28,46),life:1.4,grow:1,rot:rnd(-.3,.3)})}Snd.p('ice')}};
// echo: [interval, fn]; orbiters are handled in the game loop
window.ECHO={
火:[1.15,()=>{const e=near(1)[0];if(e)fire(G.p.x,G.p.y-14,Math.atan2(e.y-G.p.y,e.x-G.p.x),17*P0('火'),300,{boom:40})}],
水:[2.3,()=>{const e=near(1)[0];if(e)wave(G.p.x,G.p.y,Math.atan2(e.y-G.p.y,e.x-G.p.x),16*P0('水'))}],
木:[1.5,()=>{const l=near(8,260);if(l.length)roots(l[Math.random()*l.length|0],20*P0('木'),1.3);G.heal(1.5,1)}],
金:[.95,()=>{const a=aim(),n=1+Math.ceil(lv('金')/2);if(near(1).length)for(let i=0;i<n;i++)blade(G.p.x,G.p.y-10,a+(i-(n-1)/2)*.16,14*P0('金'))}],
土:[9,()=>{G.p.shield=Math.max(G.p.shield,10+4*lv('土'))}],日:[.5,()=>G.area(G.p.x,G.p.y,92+lv('日')*8,e=>G.hurt(e,7*P0('日'),{el:'日',quiet:1}))],月:[99,()=>{}],
山:[2.7,()=>{const e=G.crowd(300);if(e)peak(e.x,e.y,34*P0('山'))}],
花:[.62,()=>{if(near(1,300).length)petal(G.p.x,G.p.y-20,rnd(TAU),12*P0('花'))}],
風:[3.4,()=>{const e=G.crowd(260);if(e)gust(e.x,e.y,6*P0('風'),{life:2.4})}],
雷:[.95,()=>{const l=near(12,380);if(l.length)bolt(l[Math.random()*l.length|0],24*P0('雷'))}],
氷:[1.35,()=>{const a=aim();if(near(1).length)for(let i=-1;i<2;i++)ice(G.p.x,G.p.y-10,a+i*.24,12*P0('氷'))}]};
window.COMBOFX={
花火(p){const d=62*p*G.st.power;for(let i=0;i<9;i++)G.later(i*.17,()=>{const v=G.view(),x=G.p.x+rnd(-.42,.42)*v.w,y=G.p.y+rnd(-.38,.36)*v.h,c=[EL.火.c,EL.花.c,EL.日.c,EL.月.c][i%4];G.bolts.push({x,y,t:0,life:.35,rocket:1,c});G.later(.3,()=>{G.ring(x,y,10,135,.5,c,1);for(let k=0;k<16;k++)G.spark(x,y,k/16*TAU,rnd(120,260),c,'fx_petal');G.area(x,y,128,e=>G.hurt(e,d,{el:'火',burn:3}));G.shake(4);Snd.p('boom')})})},
火山(p){const d=40*p*G.st.power,e=G.crowd(260)||{x:G.p.x+90,y:G.p.y};peak(e.x,e.y,d*2,{s:130,life:5.4,el:'火'});for(let i=0;i<30;i++)G.later(.3+i*.16,()=>{const a=rnd(TAU),r=rnd(40,230),x=e.x+Math.cos(a)*r,y=e.y+Math.sin(a)*r;G.lob(e.x,e.y-70,x,y,.6,()=>{G.ring(x,y,8,52,.3,EL.火.c);G.area(x,y,52,q=>G.hurt(q,d,{el:'火',burn:2}));Snd.p('fire')})})},
氷山(p){const d=50*p*G.st.power;for(let j=0;j<3;j++)G.later(j*.28,()=>{const n=7+j*4,r=90+j*85;for(let i=0;i<n;i++){const a=i/n*TAU+j*.3;peak(G.p.x+Math.cos(a)*r,G.p.y+Math.sin(a)*r*.9,d,{s:66,el:'氷',freeze:2.5,col:[.75,.95,1.1]})}})},
水雷(p){const d=34*p*G.st.power;for(let i=0;i<10;i++)wave(G.p.x,G.p.y,i/10*TAU,d,{s:46});for(let j=0;j<16;j++)G.later(.3+j*.08,()=>{const l=near(16,420).filter(e=>e.wet>0);const e=l[Math.random()*l.length|0]||near(1)[0];if(e){bolt(e,d);G.area(e.x,e.y,60,q=>q!==e&&G.hurt(q,d*.7,{el:'雷'}))}})},
水月(p){G.p.mirror=8;G.slowT=6;const d=30*p*G.st.power;for(let i=0;i<8;i++)crescent(G.p.x,G.p.y,i/8*TAU,d,{s:52,life:2.4});G.ring(G.p.x,G.p.y,20,300,.8,EL.月.c,1);G.area(G.p.x,G.p.y,300,e=>G.hurt(e,d,{el:'水',wet:8}));G.heal(25)},
日月(p){const d=130*p*G.st.power;G.stopT=3.2;G.white=.7;G.fx({spr:'fx_sun',x:G.p.x,y:G.p.y-70,s:190,life:3,grow:1,spin:.5,top:1,a:.9});G.fx({spr:'fx_moon',x:G.p.x,y:G.p.y-70,s:200,life:3,grow:1,top:1});G.shots.length=0;G.later(.9,()=>{G.onScreen(e=>G.hurt(e,d,{el:'日',burn:4}));G.shake(12);G.white=.8;Snd.p('boom')})},
花風(p){const d=14*p*G.st.power;for(let i=0;i<4;i++)gust(G.p.x,G.p.y,d,{life:6.5,r:120,s:62,pull:210,dir:i/4*TAU,petals:1});G.bloom(G.p.x,G.p.y,180,26);G.heal(15)},
土木(p){const d=44*p*G.st.power;G.p.shield=Math.max(G.p.shield,80);for(let i=0;i<14;i++){const a=i/14*TAU,x=G.p.x+Math.cos(a)*115,y=G.p.y+Math.sin(a)*100;G.zone({x,y,spr:i%2?'fx_wood':'fx_stone',s:i%2?50:46,r:36,life:7,tick:.5,dmg:d*.4,el:i%2?'木':'土',wall:1,root:.5,grow:1})}G.area(G.p.x,G.p.y,170,e=>G.hurt(e,d,{el:'土',kx:e.x-G.p.x,ky:e.y-G.p.y,kb:320,stun:1}));G.shake(8);Snd.p('boom')},
金山(p){const d=60*p*G.st.power;const l=near(40,420),pts=[];for(const e of l){if(pts.length<7&&pts.every(q=>Math.hypot(q.x-e.x,q.y-e.y)>90))pts.push(e)}pts.forEach((e,i)=>G.later(i*.12,()=>{peak(e.x,e.y,d,{s:84,el:'金',col:[1.5,1.15,.5]});for(let k=0;k<6;k++)G.drop(e.x+rnd(-40,40),e.y+rnd(-40,40),k<1?2:1)}))}};
window.orbitLv=lv;window.orbitP=P0;
})();
