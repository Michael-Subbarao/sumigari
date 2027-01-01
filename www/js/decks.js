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
const DAY=864e5,GAP=[0,18e4,DAY/2,2*DAY,5*DAY,14*DAY,40*DAY,120*DAY];
const Deck=window.Deck={NAME,SIZE,got,ids:[6,7,0,5,4,3,2,1],rom,rd:RD,word:WD,sub:SUB,
load(lv){if(got[lv])return Promise.resolve(got[lv]);return Deck['p'+lv]||(Deck['p'+lv]=new Promise((ok,no)=>{wait[lv]=ok;const s=document.createElement('script');s.src=`js/deck${lv}.js`;s.onerror=()=>{s.remove();delete Deck['p'+lv];no(Error('The '+NAME[lv]+' deck did not load'))};document.head.append(s)}))},
// r: {ok, seen, b: box 0..7, d: due time}. Old saves have only ok and seen.
box:r=>!r?0:r.b??(r.ok>=4?3:r.ok>=2?2:r.ok?1:0),
// returns true when a review was due and passed, which is what makes a god stronger
grade(r,good,now=Date.now()){const b=Deck.box(r);r.seen++;if(good){r.ok++;if(!r.d||now>=r.d){r.b=Math.min(7,b+1);r.d=now+GAP[r.b];return true}r.b=b}else{r.b=Math.max(0,b-2);r.d=now}},
stat(lv,S,now=Date.now()){let learned=0,due=0,met=0;const ks=got[lv];if(ks)for(const k of ks){const r=S[k];if(!r)continue;met++;const b=Deck.box(r);if(b>=2)learned++;if((r.d||0)<=now)due++}return{learned,due,met,n:SIZE[lv]}},
clash(k,on){return on.some(o=>{const a=KANJI[o],b=KANJI[k];if(a.en.split(',')[0]===b.en.split(',')[0]||(a.kana&&a.base===b.base))return true;if(a.s.length!==b.s.length)return false;const m=Recog.match(b.s,[o]);return m.best&&m.best.avg<.085})},
// every kanji of the deck you have painted right at least once: it stays yours
mine:(lv,S)=>(got[lv]||[]).filter(k=>S[k]?.ok>0),
// what the next lesson should be. New ones wait while too many are still shaky or due
plan(lv,S,skip=[],now=Date.now()){const M=got[lv].filter(k=>S[k]&&!skip.includes(k)),due=M.filter(k=>(S[k].d||0)<=now),shaky=M.filter(k=>Deck.box(S[k])<2),left=got[lv].some(k=>!S[k]);const by=(a,b)=>Deck.box(S[a])-Deck.box(S[b])||(S[a].d||0)-(S[b].d||0);if(due.length>=4||shaky.length>=7||!left){const k=due.sort(by)[0]||shaky.sort(by)[0]||M.sort(by)[0];if(k)return{review:k}}return left?{fresh:true}:null},
fresh(lv,S,not,n){const o=[],on=[...not];for(const k of got[lv]){if(o.length>=n)break;if(S[k]||on.includes(k)||o.some(q=>KANJI[q].e===KANJI[k].e))continue;if(Deck.clash(k,on.slice(-40)))continue;o.push(k);on.push(k)}return o},
// next kanji for a god: due ones first (weakest, then oldest), then new ones, most common first
next(lv,el,S,not=[],now=Date.now()){const A=got[lv].filter(k=>(!el||KANJI[k].e===el)&&!not.includes(k)),on=not.filter(k=>KANJI[k]);const due=A.filter(k=>S[k]&&(S[k].d||0)<=now).sort((a,b)=>Deck.box(S[a])-Deck.box(S[b])||(S[a].d||0)-(S[b].d||0)),nw=A.filter(k=>!S[k]),rest=A.filter(k=>S[k]&&S[k].d>now).sort((a,b)=>S[a].d-S[b].d);
const clash=k=>Deck.clash(k,on);
const all=[...due,...nw,...rest];return all.slice(0,40).find(k=>!clash(k))||all[0]||null}};
})();
