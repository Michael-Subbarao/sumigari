// All sound is synthesised: koto plucks, taiko, shakuhachi breath, brush and ink noises.
(function(){
let ac,master,mus,fx,rev,noiseB;const S=window.Snd={on:true,music:true,intensity:0,mode:'title'};
const SC=[146.83,155.56,196,220,233.08,293.66,311.13,392,440,466.16,587.33,622.25,784,880];// D in-sen (miyako-bushi colour)
S.init=function(){if(ac){if(ac.state==='suspended')ac.resume();return}try{ac=new(window.AudioContext||webkitAudioContext)();master=ac.createGain();master.gain.value=S.on?.8:0;const c=ac.createDynamicsCompressor();c.threshold.value=-16;c.ratio.value=5;master.connect(c);c.connect(ac.destination);mus=ac.createGain();mus.gain.value=S.music?.5:0;mus.connect(master);fx=ac.createGain();fx.gain.value=.75;fx.connect(master);
noiseB=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
rev=ac.createConvolver();const L=ac.sampleRate*2.2|0,ib=ac.createBuffer(2,L,ac.sampleRate);for(let c=0;c<2;c++){const q=ib.getChannelData(c);for(let i=0;i<L;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/L,3.2)}rev.buffer=ib;const rg=ac.createGain();rg.gain.value=.28;rev.connect(rg);rg.connect(master);next=ac.currentTime+.1;setInterval(sched,90)}catch(e){ac=null}};
S.set=function(k,v){S[k]=v;if(!ac)return;if(k==='on')master.gain.setTargetAtTime(v?.8:0,ac.currentTime,.05);if(k==='music')mus.gain.setTargetAtTime(v?.5:0,ac.currentTime,.1)};
S.suspend=()=>ac&&ac.suspend();S.resume=()=>ac&&ac.resume();
const now=()=>ac.currentTime;
function env(g,t,a,p,d){g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
const ks={};function koto(f,t,v,out,wet=.5){let b=ks[f];if(!b){const sr=ac.sampleRate,n=sr*1.8|0;b=ac.createBuffer(1,n,sr);const d=b.getChannelData(0),P=Math.round(sr/f),r=new Float32Array(P);for(let i=0;i<P;i++)r[i]=(Math.random()*2-1)*(i<P*.5?1:.5);let y=0;for(let i=0;i<n;i++){const k=i%P;const x=r[k];y=.5*(x+r[(k+1)%P]);r[k]=y*.9965;d[i]=x}ks[f]=b}const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.value=v;s.connect(g);g.connect(out);const w=ac.createGain();w.gain.value=wet;g.connect(w);w.connect(rev);s.start(t)}
function taiko(t,v,f=78,out){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(f*1.9,t);o.frequency.exponentialRampToValueAtTime(f*.62,t+.16);env(g,t,.003,v,.42);o.connect(g);g.connect(out);g.connect(rev);o.start(t);o.stop(t+.6);nz(t,v*.35,.05,900,1,out)}
function nz(t,v,d,f,q,out,f2,type='bandpass'){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseB;b.type=type;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);b.Q.value=q;env(g,t,Math.min(.04,d*.2),v,d);s.connect(b);b.connect(g);g.connect(out);s.start(t,Math.random()*1.2);s.stop(t+d+.2)}
function flute(f,t,d,v){const o=ac.createOscillator(),l=ac.createOscillator(),lg=ac.createGain(),g=ac.createGain();o.type='triangle';o.frequency.setValueAtTime(f*.94,t);o.frequency.exponentialRampToValueAtTime(f,t+.18);l.frequency.value=4.6;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.014,t+d*.7);l.connect(lg);lg.connect(o.frequency);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.22);g.gain.setValueAtTime(v,t+d*.7);g.gain.linearRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(mus);g.connect(rev);o.start(t);l.start(t);o.stop(t+d+.1);l.stop(t+d+.1);nz(t,v*.35,d*.8,f*2,3,mus)}
let next=0,step=0,mel=7,fl=0;
function sched(){if(!ac||ac.state!=='running')return;if(next<now())next=now()+.05;const pl=S.mode==='play'||S.mode==='boss';const bpm=S.mode==='boss'?148:pl?112+S.intensity*22:66,dt=60/bpm/2;while(next<now()+.25){const s=step%16,bar=step/16|0;
if(S.mode!=='draw'){const dens=pl?.42+S.intensity*.2:.34;if(s%2===0||Math.random()<.35)if(Math.random()<dens+(s%8===0?.5:0)){mel+=[-2,-1,-1,1,1,2][Math.random()*6|0];if(mel<2)mel=4;if(mel>12)mel=9;koto(SC[mel],next,.34,mus);if(s%8===0)koto(SC[(mel%5)]/2*1,next,.3,mus)}
if(pl){const p=S.mode==='boss'?'x.xxX.x.x.xxX.xx':S.intensity>.5?'X..x..x.X..x.xx.':'X.....x...x.....';const c=p[s];if(c!=='.')taiko(next,c==='X'?.75:.38,c==='X'?66:96,mus);if(S.intensity>.3&&s%4===2)nz(next,.09,.04,5200,2,mus)}
else if(s===0&&bar%2===0)taiko(next,.3,60,mus);
if(s===0&&bar%(pl?4:3)===1&&Math.random()<.8){flute(SC[5+(Math.random()*5|0)],next,dt*9,.1)}}
else if(s%8===0)koto(SC[[2,4,5,7][Math.random()*4|0]],next,.22,mus,.9);
step++;next+=dt}}
const last={};function lim(k,ms){const t=performance.now();if(t-(last[k]||0)<ms)return false;last[k]=t;return true}
S.p=function(n,a){if(!ac||!S.on||ac.state!=='running')return;const t=now();switch(n){
case'slash':if(lim(n,70))nz(t,.3,.16,2600,1.2,fx,700);break;
case'hit':if(lim(n,45)){nz(t,.2,.07,420,1,fx,160);}break;
case'kill':if(lim(n,50)){nz(t,.3,.2,1300,.8,fx,180);koto(SC[2+(Math.random()*5|0)]*.5,t,.14,fx,.2)}break;
case'ink':if(lim(n,40)){const o=ac.createOscillator(),g=ac.createGain();const f=520+Math.min(a||0,12)*45;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.7,t+.06);env(g,t,.004,.09,.09);o.connect(g);g.connect(fx);o.start(t);o.stop(t+.15)}break;
case'hurt':taiko(t,.8,110,fx);nz(t,.4,.18,500,1,fx,140);break;
case'open':nz(t,.3,.5,300,.7,fx,2400);koto(SC[0],t,.4,fx,1);koto(SC[3],t+.06,.35,fx,1);koto(SC[5],t+.12,.35,fx,1);break;
case'stroke':nz(t,.16,.22,1500+Math.random()*900,.8,fx,600);{const i=a||0;koto(SC[5+i%9]*1,t,.24+Math.min(.16,i*.01),fx,.7);if(i>8)koto(SC[i%5],t,.2,fx,1);if(i>12)taiko(t,.25+.03*(i-12),70+i,fx)}break;
case'grand':taiko(t,1,40,fx);taiko(t+.16,1,54,fx);taiko(t+.3,1,36,fx);nz(t,.5,1.5+a*.4,160,.5,fx,4200);[0,2,4,5,7,9,10,12,14].slice(0,4+a*2).forEach((k,i)=>koto(SC[k%SC.length],t+.06+i*.055,.42,fx,1.5));break;
case'bad':koto(SC[1]/2,t,.4,fx,.3);nz(t,.15,.2,260,1,fx);break;
case'good':[5,7,8,10].forEach((k,i)=>koto(SC[k],t+i*.055,.32,fx,.8));break;
case'cast':taiko(t,1,58,fx);nz(t,.45,.7,220,.6,fx,3200);[0,3,5,8].forEach((k,i)=>koto(SC[k],t+i*.03,.4,fx,1));break;
case'combo':taiko(t,1,48,fx);taiko(t+.12,1,62,fx);[2,5,7,10,12].forEach((k,i)=>koto(SC[k],t+i*.05,.4,fx,1));break;
case'fire':if(lim(n,60))nz(t,.28,.35,700,.6,fx,240);break;
case'boom':if(lim(n,60)){taiko(t,.75,52,fx);nz(t,.4,.4,900,.5,fx,120)}break;
case'zap':if(lim(n,45)){nz(t,.38,.14,4200,.6,fx,500);}break;
case'ice':if(lim(n,60)){koto(1568,t,.13,fx,1);koto(1864,t+.03,.11,fx,1)}break;
case'level':[3,5,7,8,10,12].forEach((k,i)=>koto(SC[k],t+i*.07,.34,fx,1));break;
case'ward':koto(SC[4]*2,t,.25,fx,1);if(lim('w2',200))nz(t,.12,.1,3000,4,fx);break;
case'break':taiko(t,1,70,fx);nz(t,.5,.5,3800,.7,fx,300);break;
case'boss':taiko(t,1,50,fx);taiko(t+.35,1,50,fx);taiko(t+.7,1,44,fx);nz(t,.3,1.6,180,.8,fx,60);break;
case'tap':koto(SC[5],t,.25,fx,.4);break;case'bloom':[7,10,12].forEach((k,i)=>koto(SC[k],t+i*.09,.2,fx,1));break;
case'dead':flute(SC[2],t,2.4,.25);taiko(t,.9,46,fx);break}};
// reads the kanji aloud where the device has a Japanese voice
S.say=function(s){try{if(!S.on||S.voice===false)return;if(window.Native?.say)return window.Native.say(s);if(!window.speechSynthesis)return;const v=speechSynthesis.getVoices().find(v=>/^ja/i.test(v.lang));if(!v)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(s);u.voice=v;u.lang='ja-JP';u.rate=.9;speechSynthesis.speak(u)}catch(e){}};
})();
