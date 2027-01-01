// JLPT decks: loading, stroke decoding, and which kanji comes back when.
(function(){
const TW='日月火水木金土山花風雷氷',NAME={6:'Hiragana',7:'Katakana',0:'First twelve',5:'N5',4:'N4',3:'N3',2:'N2',1:'N1'},SIZE={6:71,7:71,0:12,5:79,4:166,3:367,2:367,1:1232},got={},wait={};
// three printable characters hold one point, 1/8 unit steps in the 109 unit square
const V=new Uint8Array(128);{let n=0;for(let c=35;c<127;c++)if(c!==92)V[c]=n++}
function stroke(s){const p=[];for(let i=0;i<s.length;i+=3){const v=(V[s.charCodeAt(i)]*91+V[s.charCodeAt(i+1)])*91+V[s.charCodeAt(i+2)];p.push([(v/868|0)/7.9,v%868/7.9])}return Recog.rs(p)}
const SPEAK=s=>s.split('、')[0].replace(/[()]/g,'');
// ---- kana to Latin letters
const RO={};{const row=(s,v)=>[...s].forEach((c,i)=>{if(c!=='-')RO[c]=v[i]}),V=[...'aiueo'],C={'':'あいうえお',k:'かきくけこ',s:'さしすせそ',t:'たちつてと',n:'なにぬねの',h:'はひふへほ',m:'まみむめも',y:'や-ゆ-よ',r:'らりるれろ',w:'わ---を',g:'がぎぐげご',z:'ざじずぜぞ',d:'だぢづでど',b:'ばびぶべぼ',p:'ぱぴぷぺぽ'};for(const c in C)row(C[c],V.map(v=>c+v));Object.assign(RO,{し:'shi',ち:'chi',つ:'tsu',ふ:'fu',じ:'ji',ぢ:'ji',づ:'zu',を:'o',ん:'n',ぁ:'a',ぃ:'i',ぅ:'u',ぇ:'e',ぉ:'o',ゎ:'wa',ゔ:'vu','、':', ','・':', '})}
function rom(s){if(!s)return'';let o='',dbl=false;for(const ch of s){const c=ch>='ァ'&&ch<='ヶ'?String.fromCharCode(ch.charCodeAt(0)-96):ch;if(c==='っ'){dbl=true;continue}if(c==='ー'){o+=o.slice(-1);o=o.replace(/aa$/,'ā').replace(/ii$/,'ī').replace(/ee$/,'ē');continue}const y={ゃ:'a',ゅ:'u',ょ:'o'}[c];if(y){o=/(sh|ch|j)i$/.test(o)?o.slice(0,-1)+y:o.slice(0,-1)+'y'+y;continue}if('ぁぃぅぇぉ'.includes(c)&&/[a-z]$/.test(o)){o=o.replace(/[aiueo]$/,'')+RO[c];continue}let r=RO[c]??c;if(/^[aiueoy]/.test(r)&&/[^aiueo]?n$/.test(o)&&/ん$|ン$/.test(s.slice(0,[...s].length)&&prev))r="'"+r;if(dbl){r=(r.startsWith('ch')?'t':r[0])+r;dbl=false}o+=r;var prev=ch}return o.replace(/o[ou]/g,'ō').replace(/uu/g,'ū')}
// how readings are written: 'both', 'kana' or 'romaji'
const MODE=()=>UI.save.set?.rd||'both',RD=(k,r)=>{if(!k)return'';r=r||rom(k);const m=MODE();return m==='kana'?k:m==='romaji'?r:`${k} ${r}`};
const WD=(q,hide)=>{if(!q.word)return'';const[w,y,m]=q.word,u=y||w,cut=w.endsWith('う')&&u.length>1?rom(u.slice(0,-1))+'u':rom(u);return`${hide?w.replaceAll(q.k,'◯'):w} (${q.kana?cut:RD(u,cut)}): ${m}.`};
// the short reading on tags and seals. A kana letter is asked for by its sound alone
const SUB=k=>{const q=KANJI[k];return q.kana?'':RD(q.say,q.rom)};
for(const k of TW){const q=KANJI[k];q.e=k;q.say=q.kun;q.rom=q.kr}got[0]=[...TW];
window.DECK=(lv,rows)=>{got[lv]=rows.map((r,i)=>{const k=r[0];if(!KANJI[k]){const q={k,e:TW[lv>5?i%12:r[1]],en:r[2],kun:r[3],on:r[4],parts:r[5],word:r[6]&&r[6]!=='-'?r[6].split('|'):null,name:r[6]==='-',lv,say:SPEAK(r[3]||r[4])};q.rom=rom((r[3]||r[4]).split('、')[0]).replace(/[()]/g,'');if(lv>5)Object.assign(q,{kana:true,say:k,note:r[5],parts:'',base:k.normalize('NFD')[0]});let st=null;Object.defineProperty(q,'s',{get:()=>st||(st=r[7].split(' ').map(stroke))});q.n=r[7].split(' ').length;KANJI[k]=q}else{KANJI[k].lv=lv;if(r[6])KANJI[k].word=r[6].split('|')}return k});wait[lv]?.(got[lv])};
// ---- memory: the FSRS-5 model that Anki uses, with its published default weights. Players never see it.
// record: ok, seen, s stability in days, f difficulty 1..10, l last graded, d due, p learning step (absent once learned), m clean boss seals in a row, M proven on a boss
const DAY=864e5,MIN=6e4,STEP=[.75*MIN,3*MIN],W5=[.40255,1.18385,3.173,15.69105,7.1949,.5345,1.4604,.0046,1.54575,.1192,1.01925,1.9395,.11,.29605,2.2698,.2315,2.9898,.51655,.6621],lim=(v,a,b)=>v<a?a:v>b?b:v,OLD=[.02,.05,.5,2,5,14,40,120];
const diff0=g=>lim(W5[4]-Math.exp(W5[5]*(g-1))+1,1,10),recallP=(r,now)=>r.s?Math.pow(1+19/81*Math.max(0,now-r.l)/DAY/r.s,-.5):0;
function old(r){if(r.s!==undefined||r.b===undefined&&!r.ok)return r;const b=r.b??(r.ok>=4?3:r.ok>=2?2:1),now=Date.now();r.s=OLD[b];r.f=5.3;r.d=r.d||now;r.l=Math.min(now,r.d-r.s*DAY);if(b<2)r.p=b;return r}
const boxOf=r=>!r||!r.seen&&!r.ok?0:old(r).p!==undefined&&!r.rl?(r.ok?1:0):r.s<3?2:r.s<8?3:r.s<25?4:r.s<70?5:r.s<180?6:7;
const Deck=window.Deck={NAME,SIZE,got,ids:[6,7,0,5,4,3,2,1],rom,rd:RD,word:WD,sub:SUB,
load(lv){if(got[lv])return Promise.resolve(got[lv]);return Deck['p'+lv]||(Deck['p'+lv]=new Promise((ok,no)=>{wait[lv]=ok;const s=document.createElement('script');s.src=`js/deck${lv}.js`;s.onerror=()=>{s.remove();delete Deck['p'+lv];no(Error('The '+NAME[lv]+' deck did not load'))};document.head.append(s)}))},
box:boxOf,recallP,
// g: 1 forgot or needed the guide, 2 hard, 3 good, 4 easy. Returns true when a memory passed at the time it was wanted
grade(r,g,now=Date.now()){if(g===true)g=3;if(!g)g=1;old(r);r.seen++;if(g>1)r.ok++;const was=r.d||0,due=now>=was,el=r.l?(now-r.l)/DAY:0,keep=()=>{r.b=boxOf(r)};
if(r.s===undefined){r.s=W5[g-1];r.f=diff0(g);r.p=0;r.l=now;r.d=now+STEP[0];keep();return false}
const R1=recallP(r,now);if(r.p!==undefined){if(g===1){r.p=0;r.d=now+STEP[0];r.l=now;r.m=0;delete r.M;keep();return false}if(!due){keep();return false}
// three spaced recalls finish the learning steps; after a lapse one is enough
r.p++;if(r.rl||r.p>STEP.length){delete r.p;if(r.rl)delete r.rl;else r.s=Math.max(r.s,W5[g-1]);r.l=now;r.d=now+Deck.fuzz(Math.max(1,r.s))*DAY}else{r.l=now;r.d=now+STEP[r.p-1+(g>2?0:-0)]*(g===2?.7:1)+(r.p>1?MIN:0)}keep();return true}
if(g>1&&el<1&&!due){keep();return false}
r.f=lim(W5[7]*diff0(4)+(1-W5[7])*(r.f-W5[6]*(g-3)*(10-r.f)/9),1,10);
if(g===1){r.s=Math.max(.1,Math.min(r.s,W5[11]*Math.pow(r.f,-W5[12])*(Math.pow(r.s+1,W5[13])-1)*Math.exp(W5[14]*(1-R1))));r.p=0;r.rl=1;r.n=(r.n||0)+1;r.m=0;delete r.M;r.l=now;r.d=now+STEP[0];keep();return false}
r.s=Math.min(3650,r.s*(1+Math.exp(W5[8])*(11-r.f)*Math.pow(r.s,-W5[9])*(Math.exp(W5[10]*(1-R1))-1)*(g===2?W5[15]:g===4?W5[16]:1)));r.l=now;r.d=now+Deck.fuzz(Math.max(1,r.s))*DAY;keep();return due},
fuzz:d=>d<2.5?d:d*(.95+Math.random()*.1),
// clean seals broken on a boss with no guide. Three in a row proves a kanji
need:3,boss(r,clean){if(!clean){r.m=0;return false}r.m=(r.m||0)+1;if(r.m>=Deck.need&&!r.M){r.M=Date.now();return true}return false},
// which kanji the fight asks for next. Memories about to fade come first, mixed with others so no two alike run together
ask(L,S,recent=[],now=Date.now()){const A=L.filter(k=>!recent.includes(k)),P=A.length?A:L;if(!P.length)return null;const learn=[],due=[],rest=[];for(const k of P){const r=S[k]&&old(S[k]);if(!r||r.s===undefined||(r.p!==undefined&&r.d<=now))learn.push(k);else if(r.d<=now)due.push([recallP(r,now),k]);else rest.push([(r.d-now)/DAY/Math.max(.05,r.s),k])}
due.sort((a,b)=>a[0]-b[0]);rest.sort((a,b)=>a[0]-b[0]);const q=Math.random(),top=(a,n)=>a[Math.random()*Math.min(n,a.length)|0][1];
if(learn.length&&(q<.6||!due.length&&q<.85||!rest.length&&!due.length))return learn[Math.random()*learn.length|0];if(due.length&&(q<.9||!rest.length))return top(due,3);return rest.length?top(rest,q>.97?rest.length:5):learn[0]||due[0][1]},
// the kanji one boss will keep asking: known but not yet proven, the nearest to fading first
trial(L,S,n){const now=Date.now(),v=k=>{const r=S[k]&&old(S[k]);return!r?9:(r.M?6:0)+(r.p!==undefined&&!r.rl?3:0)+((r.d||0)<=now?-2:0)-(r.m||0)*.8+Math.random()*1.2};return[...L].sort((a,b)=>v(a)-v(b)).slice(0,n)},
stat(lv,S,now=Date.now()){let learned=0,due=0,met=0,proven=0;const ks=got[lv];if(ks)for(const k of ks){const r=S[k];if(!r)continue;met++;const b=boxOf(r);if(b>=2)learned++;if(r.M)proven++;if((r.d||0)<=now&&r.ok)due++}return{learned,due,met,proven,n:SIZE[lv]}},
clash(k,on){return on.some(o=>{const a=KANJI[o],b=KANJI[k];if(a.en.split(',')[0]===b.en.split(',')[0]||(a.kana&&a.base===b.base))return true;if(a.s.length!==b.s.length)return false;const m=Recog.match(b.s,[o]);return m.best&&m.best.avg<.085})},
// every kanji of the deck you have painted right at least once: it stays yours
mine:(lv,S)=>(got[lv]||[]).filter(k=>S[k]?.ok>0),
// new kanji wait while many are still being learned or are fading, so old ones are never buried
// New kanji come in sets of ten that make real words with each other. The next set waits until this one is learned.
SET:10,learnt:r=>!!r&&(boxOf(r)>1||r.n>0),
set(lv,S,B){const X=got[lv],W=WL[lv]||[],fin=k=>Deck.learnt(S[k]);let b=(B[lv]||[]).filter(k=>KANJI[k]);if(b.length&&b.some(k=>!fin(k)))return b;const left=X.filter(k=>!S[k]?.ok);b=X.filter(k=>S[k]?.ok&&!fin(k)).slice(0,10);
// grow the set around the most common kanji left: each pick is the one that finishes the most words
const on=new Set(X.filter(k=>S[k]?.ok)),C=left.slice(0,90),rk=lv>5?.14:.03,cs=new Set(C),ok=(w,c)=>{for(const x of w.w)if(x!==c&&!on.has(x))return false;return true};const by={};for(const w of W)for(const c of new Set(w.w))if(cs.has(c))(by[c]=by[c]||[]).push(w);
while(b.length<10&&C.length){let best=null,bs=-1e9;C.forEach((c,i)=>{if(b.includes(c))return;const L=by[c]||[];let n=0,m=0;for(const w of L){if(ok(w,c))n++;else if([...w.w].every(x=>x===c||on.has(x)||cs.has(x)))m++}const v=Math.min(4,n)+Math.min(1,m*.25)-i*rk;if(v>bs&&!Deck.clash(c,b)){bs=v;best=c}});if(!best)break;b.push(best);on.add(best);C.splice(C.indexOf(best),1)}
B[lv]=b;return b},
// words a set makes with what is already known
made(lv,S,b){const on=new Set([...got[lv].filter(k=>S[k]?.ok),...b]);return(WL[lv]||[]).filter(w=>[...w.w].some(c=>b.includes(c))&&[...w.w].every(c=>on.has(c)))},
ready(lv,S,B,now=Date.now()){const due=got[lv].filter(k=>boxOf(S[k])>1&&(S[k].d||0)<=now).length;return due<14&&Deck.set(lv,S,B).some(k=>!S[k]?.ok)},
fresh(lv,S,B,not,n){const L=Deck.set(lv,S,B).filter(k=>!S[k]?.ok&&!not.includes(k)),o=[];for(const k of L)if(o.length<n&&!o.some(q=>KANJI[q].e===KANJI[k].e))o.push(k);return o},
// next kanji for a god: due ones first (weakest, then oldest), then new ones, most common first
next(lv,el,S,not=[],now=Date.now()){const A=got[lv].filter(k=>(!el||KANJI[k].e===el)&&!not.includes(k)),on=not.filter(k=>KANJI[k]);const due=A.filter(k=>S[k]&&(S[k].d||0)<=now).sort((a,b)=>boxOf(S[a])-boxOf(S[b])||(S[a].d||0)-(S[b].d||0)),nw=A.filter(k=>!S[k]),rest=A.filter(k=>S[k]&&S[k].d>now).sort((a,b)=>S[a].d-S[b].d);
const clash=k=>Deck.clash(k,on);
const all=[...due,...nw,...rest];return all.slice(0,40).find(k=>!clash(k))||all[0]||null}};
// ---- real words: two or more kanji (or kana) painted one after another
const WL={},WB={};window.WORDS=(lv,rows)=>{WL[lv]=rows.map(r=>{const[w,y,m]=r.split('|');const o={w,y:y||w,m,lv,kana:!y};if(!WB[w]||WB[w].lv<lv)WB[w]=o;return o})};
Object.assign(Deck,{words:WL,wordAt:w=>WB[w],
loadWords:lv=>!lv||WL[lv]?Promise.resolve():new Promise(ok=>{const s=document.createElement('script');s.src=`js/words${lv}.js`;s.onload=s.onerror=ok;document.head.append(s)}),
// words that can be painted now: every kanji in them is known
can(lv,L){const on=new Set(L);return(WL[lv]||[]).filter(o=>[...o.w].every(c=>on.has(c)))},
// a word holding kanji k, with the other kanji known
with(lv,k,L,V){const a=Deck.can(lv,L).filter(o=>o.w.includes(k)&&V[o.w]).sort((a,b)=>(V[a.w].n||0)-(V[b.w].n||0));return a.length?a[Math.random()*Math.min(3,a.length)|0]:null},
// the word the next scroll holds: one not found yet, first those using the kanji given (just learned, or due)
scroll(lv,L,V,hot){const a=Deck.can(lv,L).filter(o=>!V[o.w]),h=a.filter(o=>[...o.w].some(c=>hot.includes(c)));const p=h.length?h:a;return p.length?p[Math.random()*Math.min(5,p.length)|0]:null},
// a word for showing k in use, with k left blank. It needs only k to be known
gap(lv,k,V={}){const A=(WL[lv]||[]).filter(o=>o.w.includes(k)),F=A.filter(o=>V[o.w]),a=(F.length?F:A).slice(0,3),q=KANJI[k];if(a.length)return a[Math.random()*a.length|0];return q.word&&q.word[0].includes(k)&&q.word[0].length<6?{w:q.word[0],y:q.word[1]||q.word[0],m:q.word[2],kana:!q.word[1]}:null}});
})();
