// puzzles and people on the road. Each one needs a certain kanji or word, and nothing ever stops the fight
(()=>{const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),TAU=Math.PI*2,pick=a=>a[Math.random()*a.length|0],far=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const INKC=[.1,.07,.1],PAPER=[.97,.93,.82],GOLD=[1,.90,.56],O={col:INKC,px:44,font:'Kaisei Tokumin'};
// riddle places: what is wrong with them says which god can put it right
const PL={ice:{off:'jizo_ice',on:'jizo',s:84,el:'火日',en:'A guardian frozen solid',q:'What could melt it?',ja:['こおりを とかせ','kōri o tokase'],t:'The guardian is free',d:'It lends you a stone skin'},
well:{off:'well_dry',on:'well',s:104,el:'水氷',en:'A well run dry',q:'What is it missing?',ja:['いどが からだ','ido ga kara da'],t:'The well fills',d:'Your ink refills by itself for a while'},
lamp:{off:'lamp_off',on:'lamp',s:112,el:'火日月雷',en:'A lamp gone dark',q:'What could light it?',ja:['あかりを ともせ','akari o tomose'],t:'The lamp burns again',d:'Its light scorches the vampires'},
tree:{off:'dead',on:'cherry',s:150,el:'花木',en:'A tree that forgot spring',q:'What should grow here?',ja:['はるを よべ','haru o yobe'],t:'Spring comes back',d:'You are healed, and tougher than before'}};
const Q=G.Q={site:null};
Q.reset=()=>{Q.site=null;Q.next=15;Q.help=0;Q.total=0;Q.ally=0;Q.spring=0;Q.last='';Q.kid=null};
Q.enter=()=>{Q.site=null;Q.kid=null;Q.next=13;Q.help=0;Q.ally=0};
const S=()=>UI.save,T=()=>UI.tx,known=()=>T().all().filter(k=>KANJI[k]);
const due=l=>{const n=Date.now(),d=l.filter(k=>(S().k[k]?.d||0)<=n);return pick(d.length?d:l)};
const told=(k,a,b)=>{const q=S().qs=S().qs||{};if((q[k]=(q[k]||0)+1)<3)UI.toast(a,b)};
const spot=(r=200)=>{const a=rnd(TAU),p=G.p;return{x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r*.82}};
// ---- making one
const MAKE={
riddle(){const L=known(),o=Object.keys(PL).map(id=>[id,L.filter(k=>PL[id].el.includes(KANJI[k].e))]).filter(a=>a[1].length&&a[0]!==Q.lastR);if(!o.length)return null;const[id,l]=pick(o);Q.lastR=id;return{...spot(),k:'riddle',id,key:due(l),s:PL[id].s}},
// one kanji finishes every word on the stone
stone(){if(!S().deck)return null;const L=new Set(known()),W=Deck.words[S().deck]||[],m={};for(const w of W){if(w.w.length>4)continue;for(const c of new Set(w.w))if(L.has(c)&&w.w.split(c).length===2)(m[c]=m[c]||[]).push(w)}
const o=Object.keys(m).filter(c=>m[c].length>2&&c!==Q.lastS);if(!o.length)return null;const key=due(o);Q.lastS=key;const fam=w=>[...w.w].filter(c=>L.has(c)).length/w.w.length+(S().vs[w.w]?1:0)+Math.random()*.5;return{...spot(),k:'stone',key,s:128,w:m[key].sort((a,b)=>fam(b)-fam(a)).slice(0,3)}},
// a lost child knows the name of home, but cannot read the signs
child(){const L=known(),V=S().vs,W=S().deck?Deck.can(S().deck,L):[];let P=W.filter(w=>V[w.w]);if(P.length<3)P=W.filter(w=>V[w.w]||Math.random()<.5);P=P.map(w=>({w:w.w,say:w.y,rd:w.kana?Deck.rom(w.y):Deck.rd(w.y),m:T().gloss(w.m)}));
if(P.length<3){if(L.length<3||S().deck>5)return null;P=L.map(k=>({w:k,say:KANJI[k].say,rd:Deck.sub(k),m:T().gloss(KANJI[k].en)}))}
const t=pick(P),near=o=>[...o.w].some(c=>t.w.includes(c))?0:1,same=(a,b)=>a.w===b.w||a.rd===b.rd||a.m&&a.m===b.m,R=P.filter(o=>!same(o,t)).sort((a,b)=>near(a)-near(b)||Math.random()-.5),o=[];for(const c of R){if(o.length<2&&!o.some(x=>same(x,c)))o.push(c)}if(o.length<2)return null;return{...spot(170),k:'child',home:t,opts:[t,...o].sort(()=>Math.random()-.5),s:74}},
// a pedlar wants three things, in any order, before he moves on
tanu(){const L=known();if(L.length<4||S().deck>5&&L.length<6)return null;const it=[],not=[];for(let i=0;i<3;i++){const k=Deck.ask(L,S().k,not)||pick(L.filter(c=>!not.includes(c)));if(!k||not.includes(k))return null;not.push(k);it.push({k,ask:T().wording(k)})}return{...spot(180),k:'tanu',it,s:96,left:55}}};
const make=()=>{const W=[['riddle',1.1],['stone',1],['child',1],['tanu',.8]].filter(a=>a[0]!==Q.last).sort((a,b)=>Math.random()**(1/b[1])-Math.random()**(1/a[1]));for(const[n]of[...W,['riddle']]){const s=MAKE[n]();if(s){s.t=0;s.near=0;Q.last=n;return s}}return null};
// props step aside for a puzzle place and its signs
const by=(p,o)=>Math.abs(p.x-o.x)<84&&p.y>o.y-56&&p.y<o.y+110;Q.near=p=>{const s=Q.site;return!!s&&(s.signs?s.signs.some(g=>by(p,g)):by(p,s))};
Q.make=n=>{const s=MAKE[n]();if(s){s.t=0;s.near=0;Q.site=s}return s};
// ---- rewards
function done(s,a,b){const p=G.p;s.ok=s.t;Q.help++;Q.total++;S().qn=(S().qn||0)+1;Q.next=20;G.white=Math.max(G.white,.35);Snd.p('grand',3);G.ring(s.x,s.y,20,240,.7,[1,.86,.45],1);G.mend(s.x,s.y,260);for(let i=0;i<5;i++)G.drop(s.x+rnd(-40,40),s.y+rnd(0,40),2);UI.toast(a,b);
if(Q.help===3){Q.ally=1;G.later(3,()=>{UI.toast('This land is on your side','It will strike its boss for you');Snd.p('level')})}UI.help(Q.help)}
function fix(s){const P=PL[s.id],p=G.p;done(s,P.t,P.d);if(s.id==='ice')p.shield=(p.shield||0)+70;if(s.id==='well')Q.spring=16;if(s.id==='lamp')for(let i=0;i<3;i++)G.later(.3+i*.5,()=>{G.ring(s.x,s.y,30,430,.7,[1,.8,.35],1);G.area(s.x,s.y,430,e=>G.hurt(e,38*G.st.power,{burn:3,stun:.6,el:'日'}))});if(s.id==='tree'){G.st.hpMax+=10;G.heal(50);G.bloom(s.x,s.y,200,40)}}
// ---- a kanji was painted
Q.cast=(ck,info)=>{const s=Q.site;if(!s||s.ok||!ck||!KANJI[ck]||!R.vis(s.x,s.y,70))return;
if(s.k==='riddle'){if(PL[s.id].el.includes(KANJI[ck].e))G.later(.35,()=>{if(!s.ok)fix(s)});else if(!info.hit)G.text(s.x,s.y-s.s,'nothing happens',PAPER,15,{life:1.4})}
else if(s.k==='stone'){if(ck===s.key||s.w.every(w=>Deck.wordAt(w.w.replace(s.key,ck))))G.later(.35,()=>{if(s.ok)return;s.ans=ck;done(s,`${ck} completes every word`,s.w.map(w=>w.w.replace(s.key,ck)).join('  '));G.drop(s.x,s.y+30,5);for(const w of s.w)if([...w.w].every(c=>known().includes(c)))UI.found(w)});else if(!info.hit)G.text(s.x,s.y-s.s,'it does not fit',PAPER,15,{life:1.4})}
else if(s.k==='tanu'){const i=s.it.find(i=>i.k===ck&&!i.ok);if(i){i.ok=1;Snd.p('good');G.ring(s.x,s.y,14,110,.4,[1,.86,.45],1);G.drop(s.x+rnd(-20,20),s.y+30,2);if(s.it.every(i=>i.ok))G.later(.5,()=>{done(s,'A fair trade','The pedlar leaves you a chest');G.drop(s.x,s.y+34,5)})}}};
// the pedlar's wishes show in the brush tray like seals do. Riddles and stones do not: working them out is the point
Q.asks=()=>{const s=Q.site;return s&&!s.ok&&!T().RT()&&s.k==='tanu'&&R.vis(s.x,s.y,40)?s.it.filter(i=>!i.ok).map(i=>({wk:i.k,ask:i.ask,ward:KANJI[i.k].e,quest:1})):[]};
// in the reading track a puzzle offers a few kanji to choose from, and only some are right
Q.picks=()=>{const s=Q.site;if(!T().RT()||!s||s.ok||s.k==='child'||!R.vis(s.x,s.y,40))return[];if(!s.pk){const ok=s.k==='riddle'?[s.key]:s.k==='stone'?[s.key]:s.it.map(i=>i.k),bad=k=>s.k==='riddle'?!PL[s.id].el.includes(KANJI[k].e):s.k==='stone'?!s.w.every(w=>Deck.wordAt(w.w.replace(s.key,k))):!ok.includes(k),D=known().filter(k=>!ok.includes(k)&&bad(k)).sort(()=>Math.random()-.5).slice(0,s.k==='tanu'?2:3);s.pk=[...ok,...D].sort(()=>Math.random()-.5)}return s.k==='tanu'?s.pk.filter(k=>!s.it.some(i=>i.k===k&&i.ok)):s.pk};
Q.ask=()=>{const s=Q.site;return!s?'':s.k==='riddle'?(T().EN()?PL[s.id].en+'. '+PL[s.id].q:Deck.rd(...PL[s.id].ja)):s.k==='stone'?'Which one completes '+s.w.map(w=>w.w.replace(s.key,'◯')).join('  ')+' ?':'He wants: '+s.it.filter(i=>!i.ok).map(i=>i.ask.a+(i.ask.a.includes('◯')?' '+i.ask.b:'')).join('; ')};
// ---- each frame
Q.step=dt=>{const p=G.p,s=Q.site;if(Q.spring>0){Q.spring-=dt;p.ink=Math.min(G.st.inkMax,p.ink+14*dt)}
if(Q.kid){const k=Q.kid;k.t+=dt;k.y-=26*dt;if(k.t>3)Q.kid=null}
if(Q.ally&&G.boss&&!G.boss.ally){const b=G.boss;b.ally=1;Q.ally=0;G.later(2.2,()=>{if(b.dead)return;UI.toast('The land strikes','Those you helped have not forgotten');G.shake(14);G.white=.7;Snd.p('grand',4);G.bloom(b.x,b.y,240,40);G.ring(b.x,b.y,30,300,.8,[1,.86,.45],1);b.hp=Math.max(b.mh*.3,b.hp-b.mh*.3);b.fl=.3})}
if(!s){if(G.boss||G.gates||G.over)return;if((Q.next-=dt)<=0){Q.next=8;const n=make();if(n){Q.site=n;G.puff(n.x,n.y-30,[.95,.9,.8],12);Snd.p('good');({riddle:()=>told('riddle',PL[n.id].en,'The right god can put it right'),stone:()=>told('stone','A word stone','One kanji finishes all three words'),child:()=>told('child','Someone is lost','Go to the child'),tanu:()=>told('tanu','A tanuki pedlar',T().RT()?'Find the three things he asks for':'Paint the three things he asks for')})[n.k]()}}return}
s.t+=dt;const d=far(s,p);if(d<260)s.near+=dt;if(s.ok){if(s.t-s.ok>(s.k==='riddle'?14:5)||d>700)Q.site=null;return}
if(s.k==='tanu'&&R.vis(s.x,s.y,-10)){s.left-=dt;if(s.left<=0){Q.site=null;Q.next=18;G.puff(s.x,s.y-30,[.95,.9,.8],14);const n=s.it.filter(i=>i.ok).length;if(n){G.drop(s.x,s.y,4)}UI.toast('The pedlar moves on',n?'He leaves you a peach for your trouble':'');return}}
if(s.k==='child'){if(!s.met){if(d<74){s.met=1;s.near=0;const a=rnd(TAU);s.signs=s.opts.map((o,i)=>({o,x:p.x+Math.cos(a+i*TAU/3)*200,y:p.y+Math.sin(a+i*TAU/3)*150}));for(const g of s.signs)G.puff(g.x,g.y-30,[.95,.9,.8],10);Snd.say(s.home.say);told('child2','Take me home','Walk to the sign that says it')}}
else{if(d>46){const v=Math.min(d-40,240*dt)/d;s.x+=(p.x-s.x)*v;s.y+=(p.y-s.y)*v}for(const g of s.signs){if(g.bad||far(g,p)>44)continue;if(g.o===s.home){Q.kid={x:s.x,y:s.y,t:0};done(s,`${s.home.w} ${s.home.rd}`.trim(),'The child is home. Your spells grow 8% stronger');G.st.power*=1.08;G.heal(30);Snd.say(s.home.say)}else{g.bad=1;Snd.p('bad');G.shake(6);UI.toast(`This sign says ${g.o.w}`,[g.o.rd,g.o.m].filter(Boolean).join(', '));for(let i=0;i<5;i++){const a=i/5*TAU;G.spawn('thrall',g.x+Math.cos(a)*90,g.y+Math.sin(a)*80)}}break}}}
if(s.t>110||far(s,p)>1000){Q.site=null;Q.next=12}};
// ---- drawing
const fr=(n,f)=>Math.floor(G.rt*f)%ATLAS[n].f.length;
const glow=(s,r,a=.5)=>{G.dr.disc(s.x,s.y,r,[1,.86,.5],a,1);if(!s.ok)G.dr.ring(s.x,s.y,r*.82,[1,.9,.6],.85,G.rt*.6)};
Q.ground=()=>{const s=Q.site;if(!s)return;if(s.k==='child'){glow(s,34,.4);if(s.met&&!s.ok)for(const g of s.signs)glow(g,40,g.bad?.1:.5)}else glow(s,s.k==='stone'?66:54)};
const one=(s)=>({y:s.y,draw(){const p=Math.min(1,s.t*3),pop=1+.25*Math.sin(p*Math.PI);if(s.k==='riddle'){const P=PL[s.id];R.spr(s.ok?P.on:P.off,0,s.x,s.y,P.s,{sy:s.ok?1+.12*Math.max(0,1-(s.t-s.ok)*3):pop});if(s.ok&&s.id==='lamp')R.spr('b_glow',0,s.x,s.y,150,{h:70,col:[1,.8,.4],a:.6,add:.6})}else if(s.k==='stone'){R.spr('stele',0,s.x,s.y,s.s,{sy:pop});}else if(s.k==='tanu')R.spr('tanu',fr('tanu',9),s.x,s.y,s.s,{sy:pop,sx:G.p.x<s.x?1:-1});else if(!s.ok)R.spr('child',fr('child',9),s.x,s.y,s.s,{h:4+3*Math.sin(G.rt*2)})}});
Q.list=L=>{const s=Q.site;if(s){L.push([s.y,12,one(s)]);if(s.signs)for(const g of s.signs)L.push([g.y,12,{draw(){R.spr('sign',0,g.x,g.y,92,{rot:g.bad?.5:0,a:s.ok&&g.o!==s.home?.35:1});}}])}const k=Q.kid;if(k)L.push([k.y,12,{draw(){R.spr('child',fr('child',9),k.x,k.y,74,{h:20+k.t*40,a:1-k.t/3});R.spr('b_glow',0,k.x,k.y,90,{h:50+k.t*40,col:[1,.9,.6],a:.7*(1-k.t/3),add:.7})}}])};
// what the place says. Hints come by themselves the longer you stand near it
Q.tags=()=>{const s=Q.site;if(!s)return;if(s.ans)R.on(s.ans,'stele',s.x,s.y,s.s,173,168,48,[.75,.12,.08]);if(s.signs)for(const g of s.signs)if(!g.bad&&(!s.ok||g.o===s.home))R.on(g.o.w,'sign',g.x,g.y,92,97,116,Math.min(50,152/g.o.w.length),INKC);if(s.ok)return;const k=G.big?1.25:1,en=T().EN(),h=s.near;if(s.k==='riddle'){const P=PL[s.id],a=en?[[P.en,13*k],[P.q,15.5*k]]:[[Deck.rd(...P.ja),15*k]];if(h>9){const q=KANJI[KANJI[s.key].e];a.push([`${q.god}, god of ${q.en.split(',')[0]}, can help`,12.5*k])}if(h>18){const w=T().wording(s.key);a.push([[w.a,w.b].filter(Boolean).join('  '),13*k])}R.tag(s.x,s.y,P.s*(s.id==='tree'?.8:1.14),a,{...O,plate:PAPER})}
else if(s.k==='stone'){const a=s.w.map(w=>{const t=w.w.replace(s.key,'◯'),r=w.kana?Deck.rom(w.y):Deck.rd(w.y),g=T().gloss(w.m);return[t+(h>7&&(!w.kana||h>20)?'  '+r:'')+(h>13&&g||w.kana&&g?'  '+g:''),(h>13?12.5:h>7||w.kana?15:20)*k]});R.tag(s.x,s.y,s.s*1.10,a,{...O,plate:PAPER})}
else if(s.k==='tanu')R.tag(s.x,s.y,s.s*1.06,[[`For my pack, ${Math.ceil(s.left)}`,12*k],...s.it.map(i=>[i.ok?i.k+'  ✓':[i.ask.a,i.ask.b].filter(Boolean).join('  '),(i.ok?15:14)*k])],{...O,plate:GOLD});
else{const o=s.home;R.tag(s.x,s.y,s.s*1.15,s.met?[[en&&o.m?o.m:o.rd,18*k],...(en&&o.m&&h>6&&o.rd?[[o.rd,13*k]]:[])]:[[en?'I am lost':Deck.rd('まいごです','maigo desu'),15*k]],{...O,plate:PAPER})}};
Q.edge=()=>{const s=Q.site;if(!s||s.ok)return[];const o=s.k==='child'&&s.met?s.signs.filter(g=>!g.bad).map(g=>['sign',g,.5,g.o.w]):[[s.k==='riddle'?PL[s.id].off:s.k==='stone'?'stele':s.k,s,.5]];return o}
})();
