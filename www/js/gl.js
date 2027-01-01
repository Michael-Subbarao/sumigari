// WebGL2 sprite renderer with an ink-on-paper finish.
(function(){
const A=window.ATLAS,R=window.R={cam:{x:0,y:0,z:1,sx:0,sy:0},W:0,H:0,dpr:1,ok:false};
let gl,cv,prog,post,gnd,vb,ib,vao,qv,N=0;const MAX=6000,F=new ArrayBuffer(MAX*4*24),f32=new Float32Array(F),u32=new Uint32Array(F);
const tex={};let fbo,ftex,scale=1;
const VS=`#version 300 es
layout(location=0) in vec2 aPos;layout(location=1) in vec2 aUv;layout(location=2) in vec4 aCol;layout(location=3) in vec4 aMix;uniform vec2 S;out vec2 v;out vec4 k;out vec3 q;out float fg;flat out int t;
void main(){gl_Position=vec4(aPos.x/S.x*2.-1.,1.-aPos.y/S.y*2.,0,1);v=aUv;k=aCol;int b=int(aMix.x*255.+.5);t=b&7;fg=float(b>>3)/31.;q=aMix.yzw;}`;
const FS=`#version 300 es
precision highp float;in vec2 v;in vec4 k;in vec3 q;in float fg;flat in int t;out vec4 o;uniform sampler2D s[7];uniform vec3 FC;
void main(){vec4 c;vec2 dx=dFdx(v),dy=dFdy(v);if(t==0)c=textureGrad(s[0],v,dx,dy);else if(t==1)c=textureGrad(s[1],v,dx,dy);else if(t==2)c=textureGrad(s[2],v,dx,dy);else if(t==3)c=textureGrad(s[3],v,dx,dy);else if(t==4)c=textureGrad(s[4],v,dx,dy);else c=textureGrad(s[5],v,dx,dy);
c.rgb*=k.rgb;c*=k.a;
if(q.z>0.){float n=texture(s[6],v*7.).r*.9+.05+.35*(texture(s[6],v*1.7).r-.5);float e=smoothstep(q.z-.04,q.z+.02,n);float ed=(1.-smoothstep(q.z+.02,q.z+.16,n));c*=e;c.rgb=mix(c.rgb,vec3(.07,.05,.09)*c.a,max(ed,q.z*.8));}
c.rgb=mix(c.rgb,vec3(1.,.97,.9)*c.a,q.x);c.rgb=mix(c.rgb,FC*c.a,fg);c.a*=1.-q.y;o=c;}`;
const QS=`#version 300 es
layout(location=0) in vec2 aPos;out vec2 v;void main(){v=aPos*.5+.5;gl_Position=vec4(aPos,0,1);}`;
const GS=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D a,b,m,mt,p;uniform vec2 S,C;uniform float Z,VH,YC,T,DN,BS,FLAT,DP,SH;uniform vec3 FC,Lp[11];uniform float LD,TW;
const float sP=.67,cP=.7424;float sq(float x){return x*x;}
float riv(vec2 w){return abs(mod(w.y+150.*sin(w.x*.0042)+46.*sin(w.x*.0113)+500.,1500.)-750.)-44.-TW;}
float pth(vec2 w){return abs(mod(w.x+130.*sin(w.y*.0046)+40.*sin(w.y*.013)+420.,1250.)-625.)-25.;}
vec3 lum(vec3 c,float s){return mix(vec3(dot(c,vec3(.3,.59,.11))),c,s);}
void main(){vec2 px=vec2(v.x,1.-v.y)*S;
if(FLAT>.5){vec3 q=texture(p,px/DP/380.).rgb;float n=texture(p,px/S.y*.5+T*.001).r-.5;o=vec4(mix(vec3(.90,.84,.70),vec3(.66,.66,.78),clamp(px.y/S.y*.9+n*.6-.1,0.,1.)*(1.-DN)*.8)+(q.r-.5)*.03,1);return;}
float t=(YC-px.y)/Z,D=VH,cc=.21/VH;float d,zc;bool sky=false;
if(t<=0.){d=t*D/(D*sP-t*cP);zc=D+d*cP;}else{float A=cc*(sP*t+D*cP),B=t*cP-D*sP,E=t*D,q=B*B-4.*A*E;if(q<0.)sky=true;else d=(-B-sqrt(q))/(2.*A);zc=D+d*cP+cc*d*d*sP;}
float hor=.0;
if(!sky){vec2 w=C+vec2((px.x-S.x*.5-SH)/Z*zc/D,-d);float n=texture(p,w/310.).r-.5,n2=texture(p,w.yx/900.+.3).r-.5;
float h=texture(m,w/2048.).r;float e=h+n2*.55+n*.35;float k=smoothstep(.44,.5,e);
vec3 A=vec3(.5),B=vec3(.5);
#define TG(s,z) texture(s,w/z).rgb
#define TY(s,z) texture(s,w.yx/z+.4).rgb
if(k>0.)A=mix(TG(a,560.),TY(a,1310.),.35);
if(k<1.){B=mix(TG(b,560.),TY(b,1310.),.35);float q=texture(a,w/2300.+.13).g-.34-n2*.7;float l=dot(B,vec3(.33));B=mix(B,mix(Lp[0],Lp[1],smoothstep(-.05,.42,q+.35*(l-.5)))*(Lp[2].x+Lp[2].y*l),Lp[2].z);
if(Lp[10].x>0.){float ck=abs(texture(p,w/430.).r-.5+.5*n2)+.25*abs(texture(p,w.yx/140.).g-.5);float gw=1.-smoothstep(.006,.040,ck);B=mix(B,mix(vec3(.9,.22,.04),vec3(1.,.78,.30),gw*gw),gw*(.55+.35*sin(T*1.3+w.x*.01+w.y*.013)));B+=vec3(.22,.05,.01)*(1.-smoothstep(.02,.16,ck));}}
A*=Lp[9];
// path of packed earth
float pa=pth(w)+n*34.+n2*26.;if(pa<14.){float pk=(1.-smoothstep(-5.,9.,pa));vec2 z=vec2(330.,520.);float sl=dot(TG(b,z),vec3(.33));A=mix(A,vec3(.93,.80,.56)*(.62+.72*sl),pk);B=mix(B,Lp[6]*(.55+.85*sl),pk);float pe=exp(-sq(pa/3.2))*smoothstep(-.1,.16,n+.06);A*=1.-.5*pe;B*=1.-.5*pe;}
// river with brushed current lines
float rv=riv(w)+n*22.;float rk=(1.-smoothstep(-3.,5.,rv));if(LD>2.5){float br=smoothstep(2.,14.,pa);rk*=mix(br,1.,k);}if(rv<46.){float fl=w.x*.9+150.*sin(w.x*.0042)*.0;float ln=sin(riv(w)*.34+1.4*sin(w.x*.021+T*1.4)+n2*7.);float br=texture(p,vec2(w.x*.0016-T*.05,w.y*.011)).r;float li=smoothstep(.62,.9,ln)*smoothstep(.42,.56,br);vec3 wa=mix(vec3(.16,.46,.72),vec3(.36,.72,.88),smoothstep(-44.,0.,rv));wa=mix(wa,vec3(.98,1.,.97),li*.9);vec3 wb=mix(Lp[3],Lp[4],smoothstep(-44.,0.,rv));wb=mix(wb,Lp[5],li*(LD>.5&&LD<1.5?.35:.7));if(LD>.5&&LD<1.5){float cr=1.-smoothstep(.0,.022,abs(texture(p,w/260.).r-.5));wb=mix(wb,vec3(.95,1.,1.),cr*.6);}float foam=exp(-sq((rv+7.+3.*sin(T*1.7+w.x*.03))/2.6));wa=mix(wa,vec3(1.),foam*.9);wb=mix(wb,mix(vec3(.8,.5,.5),Lp[5],step(.5,LD)),foam*.6);
A=mix(A*mix(1.,.72,(1.-smoothstep(4.,26.,rv))),wa,rk);B=mix(B*mix(1.,.62,(1.-smoothstep(4.,26.,rv))),wb,rk);float be=exp(-sq((rv-2.)/3.));A*=1.-.85*be;B*=1.-.9*be;}
vec3 c=mix(B,A*1.07,k);
// advancing edge: wet ink line and gold light
float ed=exp(-sq((e-.445)/.018));float gl=exp(-sq((e-.52)/.05));c=mix(c,vec3(.08,.06,.12),ed*.8);c+=vec3(.5,.42,.16)*gl*.55*k;
c=mix(c,lum(c,.9)*vec3(1.0,.82,.88),BS*.4);
float fog=smoothstep(.42,1.12,d/VH);fog*=fog;c=mix(c,FC,fog*.92);o=vec4(c,1);return;}
// sky: washes, disc, brushed ranges
float y=px.y/Z,hy=(YC/Z-.27*VH);float u=(px.x-S.x*.5)/Z;vec2 q=vec2(u,y-hy);float n=texture(p,(px/Z+C*.03)/700.).r-.5,n3=texture(p,vec2(u*.0008+C.x*.00005+T*.0015,y*.004)).r-.5;
vec3 top=mix(Lp[7],vec3(.98,.62,.40),DN),mid=mix(Lp[8],vec3(1.,.86,.60),DN);top=mix(top,vec3(.36,.05,.12),BS);mid=mix(mid,vec3(.82,.30,.26),BS);vec3 c=mix(mid,top,smoothstep(-10.,-.30*VH,q.y+n*60.));
vec2 mc=vec2(-.17*VH*S.x/S.y*1.2,-.125*VH+DN*.02*VH);float R=.088*VH;float md=length(q-mc)+n*5.;vec3 mcol=mix(vec3(1.,.95,.78),vec3(.98,.33,.16),max(DN,BS));c=mix(c,mcol,exp(-max(0.,md-R)/(R*.9))*.55);c=mix(c,mcol*(1.+n*.16),(1.-smoothstep(R-1.,R+1.5,md)));float rg=abs(md-R*1.17-3.*sin(atan(q.y-mc.y,q.x-mc.x)*2.+1.));c=mix(c,vec3(.09,.07,.13),(1.-smoothstep(1.5,4.5,rg))*smoothstep(-.12,.10,n+.05)*.85);
float cb=smoothstep(.06,.10,n3-.03+.05*sin(y*.02));c=mix(c,mix(vec3(.93,.86,.86),vec3(1.,.95,.84),DN),cb*.55);
for(int i=0;i<2;i++){float f=i==0?.045:.10,sc=i==0?1.45:1.;vec2 mu=vec2((u*.95+C.x*f)/(900.*sc)+float(i)*.37,(q.y+(i==0?.205:.135)*VH)/((i==0?.22:.15)*VH));if(mu.y>0.&&mu.y<1.){vec4 g=textureLod(mt,mu,i==0?1.:0.5);vec3 gc=g.rgb;gc=mix(gc,gc*vec3(1.25,.8,.72)+vec3(.12,.05,.0),DN);gc=mix(gc,FC*g.a,(i==0?.45:.2)+.5*smoothstep(.45,1.,mu.y));c=c*(1.-g.a)+gc;}}
c=mix(c,FC,smoothstep(-.065*VH,0.,q.y+n*26.));o=vec4(c,1);}`;
const PLAIN=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D s;void main(){o=vec4(texture(s,v).rgb,1);}`;
const SAFE=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D a,b,m,p;uniform vec2 S,C;uniform float Z,VH,YC,DN,BS,FLAT,SH;uniform vec3 FC,Lp[11];
void main(){vec2 px=vec2(v.x,1.-v.y)*S;if(FLAT>.5){o=vec4(mix(vec3(.90,.84,.70),vec3(.66,.66,.78),v.y<0.5?.7*(1.-DN):.2),1);return;}
float hz=YC-.28*S.y,y=px.y-hz;vec3 sky=mix(mix(Lp[7]*1.1,vec3(.98,.62,.40),DN),FC,clamp(px.y/max(hz,1.),0.,1.));float q=max(y/(S.y-hz),.02),dz=.28/(q+.06)-.55;vec2 w=C+vec2((px.x-S.x*.5-SH)/Z*(1.+.45*dz),-dz*VH*.8);
vec3 A=texture(a,w/560.).rgb,B=mix(texture(b,w/560.).rgb,mix(Lp[0],Lp[1],.5),.5);float k=step(.47,texture(m,w/2048.).r);vec3 c=mix(mix(B,A,k),FC,clamp(1.-q*3.,0.,1.));c=mix(c,c*vec3(1.,.7,.7),BS*.5);o=vec4(y<0.?sky:c,1);}`;
const PS=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D s,p;uniform vec2 S,L;uniform float T,B,D,H,N,DP,LR;
void main(){vec2 px=v*S/DP;vec3 pa=texture(p,px/380.).rgb;float n=pa.r-.5,n2=texture(p,px/1300.+vec2(.2,T*.002)).r-.5;
vec2 uv=v;uv+=B*.0035*vec2(sin(v.y*26.+T*1.6),cos(v.x*20.+T*1.3));vec3 c=texture(s,uv).rgb;
// night: indigo ink closes in away from the hunter's light, dawn clears it
vec2 d=(v-L)*S/min(S.x,S.y);float r=length(d*vec2(1.,.86))/LR+n2*.5+n*.16;float k=smoothstep(.38,1.2,r);
vec3 ng=mix(vec3(1.06,1.02,.97),vec3(.56,.54,.80),k);c*=mix(ng,mix(vec3(1.08,1.0,.93),vec3(1.06,.86,.74),k),D);
c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,1.12);float g=dot(c,vec3(.3,.55,.15));vec3 se=mix(vec3(.13,.11,.15),vec3(.97,.92,.81),smoothstep(.04,.85,g*1.12));c=mix(c,se,B*.82);c=mix(c,vec3(.95,.9,.79),B*.38);
c*=1.+n*.17;
// torn ink border
vec2 e=min(v,1.-v)*S/DP;float ed=min(e.x,e.y)+n2*46.+n*22.;c=mix(c,vec3(.07,.06,.1),(1.-smoothstep(2.,20.,ed))*.88);
float h=H*smoothstep(.35,1.1,length((v-.5)*vec2(1.5,1.5))+n2*.5);c=mix(c,vec3(.72,.05,.06),h*.7);c=mix(c,vec3(1.,.97,.88),N);o=vec4(c,1);}`;
function P(a,b){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,a],[gl.FRAGMENT_SHADER,b]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error('link '+gl.getProgramInfoLog(p));const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const k=gl.getActiveUniform(p,i).name;u[k.replace('[0]','')]=gl.getUniformLocation(p,k)}p.u=u;return p}
function mkTex(img,o={}){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.pm!==false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);if(o.mip!==false)gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,o.mip!==false?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);const w=o.rep?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);return t}
const blank=()=>{const c=document.createElement('canvas');c.width=c.height=4;return c};
// text atlas: whole strings cached in a shelf-packed canvas
const TC=document.createElement('canvas');TC.width=TC.height=1024;const tc=TC.getContext('2d',{willReadFrequently:false});let tx=2,ty=2,th=0,tmap=new Map(),tdirty=false;
R.text=function(s,px,font,stroke){const key=s+'|'+px+'|'+(stroke||'');let e=tmap.get(key);if(e)return e;tc.font=`${px}px "${font||'Yuji Boku'}","Yuji Syuku",serif`;const w=Math.ceil(tc.measureText(s).width)+px*.5,h=Math.ceil(px*1.5);if(tx+w>1022){tx=2;ty+=th+4;th=0}if(ty+h>1022){tc.clearRect(0,0,1024,1024);tmap.clear();tx=ty=2;th=0}
tc.textBaseline='middle';tc.lineJoin='round';if(stroke){tc.strokeStyle='#14111a';tc.lineWidth=px*.24;tc.strokeText(s,tx+px*.25,ty+h/2)}tc.fillStyle='#fff';if(stroke&&stroke[0]==='#')tc.fillStyle=stroke;tc.fillText(s,tx+px*.25,ty+h/2);e={x:tx,y:ty,w,h};tmap.set(key,e);tx+=w+4;th=Math.max(th,h);tdirty=true;return e};
R.clearText=()=>{tc.clearRect(0,0,1024,1024);tmap.clear();tx=ty=2;th=0;tdirty=true};
R.glyph=function(c){gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,tex.glyph);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c)};
R.init=function(canvas,imgs){cv=canvas;gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl)throw Error('This game needs WebGL 2.');R.imgs=imgs;setup();
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();R.ok=false});cv.addEventListener('webglcontextrestored',()=>{setup();R.resize(true)})};
function setup(){const imgs=R.imgs;prog=P(VS,FS);try{post=P(QS,PS)}catch(e){R.note='finish: '+e.message;post=P(QS,PLAIN)}try{gnd=R.safe?P(QS,SAFE):P(QS,GS)}catch(e){R.note='ground: '+e.message;R.safe=true;gnd=P(QS,SAFE)}
tex.a=[0,1,2,3].map(i=>mkTex(imgs['atlas'+i]||blank()));tex.gA=mkTex(imgs.gA,{rep:1,pm:false});tex.gB=mkTex(imgs.gB,{rep:1,pm:false});tex.mount=mkTex(imgs.mount,{rep:1});tex.mask=mkTex(blank(),{rep:1,mip:false});gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,256,256,0,gl.RED,gl.UNSIGNED_BYTE,R.mask);tex.paper=mkTex(imgs.paper,{rep:1,pm:false});tex.text=mkTex(TC);tex.glyph=mkTex(blank(),{mip:false});
vao=gl.createVertexArray();gl.bindVertexArray(vao);vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,F.byteLength,gl.DYNAMIC_DRAW);ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);const ix=new Uint16Array(MAX*6);for(let i=0;i<MAX;i++)ix.set([i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3],i*6);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);
[[0,2,gl.FLOAT,false,0],[1,2,gl.FLOAT,false,8],[2,4,gl.UNSIGNED_BYTE,true,16],[3,4,gl.UNSIGNED_BYTE,true,20]].forEach(a=>{gl.enableVertexAttribArray(a[0]);gl.vertexAttribPointer(a[0],a[1],a[2],a[3],24,a[4])});
qv=gl.createVertexArray();gl.bindVertexArray(qv);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);fbo=null;tdirty=true;R.ok=true}
R.quality=1;R.pal0=[.44,.36,.68,.74,.44,.56,.34,1.05,.55,.25,.07,.16,.48,.14,.22,.86,.42,.42,.74,.64,.62,.30,.27,.50,.72,.56,.66,1,1,1,0,0,0];
R.resize=function(force){const cw=innerWidth,ch=innerHeight,d=Math.min(devicePixelRatio||1,2)*R.quality;const w=Math.round(cw*d),h=Math.round(ch*d);if(!force&&w===R.W&&h===R.H)return;R.W=cv.width=w;R.H=cv.height=h;R.dpr=d;
if(fbo){gl.deleteFramebuffer(fbo);gl.deleteTexture(ftex)}ftex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,ftex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);fbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,ftex,0)};
const bind=(u,t)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t)};
R.mask=new Uint8Array(65536);R.maskDirty=true;
// ---- camera: tilted view over ground that curves away to a horizon
const sP=.67,cP=.7424;R.frame=function(){R.vh=R.H/R.cam.z;R.yc=R.H*.60+R.cam.sy;R.cc=.21/R.vh};
const PJ={X:0,Y:0,k:0,d:0};R.proj=function(x,y,h){const D=R.vh,d=R.cam.y-y,hh=d>0?h-R.cc*d*d:h,zc=D+d*cP-hh*sP;PJ.d=d;if(zc<D*.25||d>D*1.22)return null;const k=R.cam.z*D/zc;PJ.k=k;PJ.X=R.W/2+R.cam.sx+(x-R.cam.x)*k;PJ.Y=R.yc-(d*sP+hh*cP)*k;return PJ};
R.fogAt=d=>{let f=(d/R.vh-.42)/.7;f=f<0?0:f>1?1:f;f=f*f*(3-2*f);return f*f*.92};
R.vis=(x,y,m=0)=>{const p=R.proj(x,y,0);return p&&p.X>-m&&p.X<R.W+m&&p.Y<R.H+m};
R.begin=function(o={}){R.frame();R.fc=o.fog||[.8,.68,.72];gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.viewport(0,0,R.W,R.H);gl.disable(gl.BLEND);gl.bindVertexArray(qv);gl.useProgram(gnd);bind(0,tex.gA);bind(1,tex.gB);bind(2,tex.mask);if(R.maskDirty){gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,256,256,gl.RED,gl.UNSIGNED_BYTE,R.mask);R.maskDirty=false}bind(3,tex.mount);bind(4,tex.paper);const u=gnd.u;gl.uniform1i(u.a,0);gl.uniform1i(u.b,1);gl.uniform1i(u.m,2);gl.uniform1i(u.mt,3);gl.uniform1i(u.p,4);gl.uniform2f(u.S,R.W,R.H);gl.uniform2f(u.C,R.cam.x,R.cam.y);gl.uniform1f(u.Z,R.cam.z);gl.uniform1f(u.VH,R.vh);gl.uniform1f(u.YC,R.yc);gl.uniform1f(u.SH,R.cam.sx);gl.uniform1f(u.T,o.t||0);gl.uniform1f(u.DN,o.dawn||0);gl.uniform1f(u.BS,o.blood||0);gl.uniform1f(u.FLAT,o.flat?1:0);gl.uniform3fv(u.Lp||null,o.pal||R.pal0);gl.uniform1f(u.LD||null,o.land||0);gl.uniform1f(u.TW||null,o.tide||0);gl.uniform1f(u.DP,R.dpr);gl.uniform3f(u.FC,R.fc[0],R.fc[1],R.fc[2]);gl.drawArrays(gl.TRIANGLES,0,3);if(!o.flat&&!R.safe&&(R.chk=(R.chk||0)+1)%90===3&&R.chk<800)probe();gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);N=0};
// the painted ground must never come out black: look at a few pixels and fall back to a simpler shader if it does
const PX=new Uint8Array(4);function probe(){let n=0;for(const[x,y]of[[.2,.3],[.5,.2],[.8,.35],[.35,.08],[.65,.42]]){gl.readPixels(R.W*x|0,R.H*y|0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,PX);if(PX[0]+PX[1]+PX[2]<24)n++}if(n>2){R.safe=true;R.note='safe ground';gnd=P(QS,SAFE)}}
function flush(){if(!N)return;gl.useProgram(prog);gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,f32,0,N*24);for(let i=0;i<4;i++)bind(i,tex.a[i]);bind(4,tex.text);if(tdirty){gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,TC);gl.generateMipmap(gl.TEXTURE_2D);tdirty=false}bind(5,tex.glyph);bind(6,tex.paper);gl.uniform1iv(prog.u.s,[0,1,2,3,4,5,6]);gl.uniform2f(prog.u.S,R.W,R.H);gl.uniform3f(prog.u.FC,R.fc[0],R.fc[1],R.fc[2]);gl.drawElements(gl.TRIANGLES,N*6,gl.UNSIGNED_SHORT,0);N=0}
const col=(r,g,b,a)=>((a*255)<<24|(b*255)<<16|(g*255)<<8|(r*255))>>>0;
const WHITE=[1,1,1];let FG=0;
// low level quad: page, source rect, 4 corners
function quad(t,sx,sy,sw,sh,S,x0,y0,x1,y1,x2,y2,x3,y3,c,a,fl,ad,ds){if(N>=MAX)flush();let i=N*24;const C=col(Math.min(1,c[0]),Math.min(1,c[1]),Math.min(1,c[2]),a<0?0:a>1?1:a),M=(((ds*255)&255)<<24|((ad*255)&255)<<16|((fl*255)&255)<<8|t|((FG*31)|0)<<3)>>>0,u0=sx/S,v0=sy/S,u1=(sx+sw)/S,v1=(sy+sh)/S;
f32[i]=x0;f32[i+1]=y0;f32[i+2]=u0;f32[i+3]=v0;u32[i+4]=C;u32[i+5]=M;i+=6;f32[i]=x1;f32[i+1]=y1;f32[i+2]=u1;f32[i+3]=v0;u32[i+4]=C;u32[i+5]=M;i+=6;f32[i]=x2;f32[i+1]=y2;f32[i+2]=u1;f32[i+3]=v1;u32[i+4]=C;u32[i+5]=M;i+=6;f32[i]=x3;f32[i+1]=y3;f32[i+2]=u0;f32[i+3]=v1;u32[i+4]=C;u32[i+5]=M;N++}
const NO={};
// upright sprite standing at ground point x,y and lifted by o.h. s = world px per art unit.
R.spr=function(n,fi,x,y,s,o=NO){const d=A[n];if(!d)return;const nf=d.f.length,f=d.f[((fi%nf+nf)%nf)|0];let z=1,X=x,Y=y;FG=0;if(!o.screen){const p=R.proj(x,y,o.h||0);if(!p)return;z=p.k;X=p.X;Y=p.Y;if(p.d>0)FG=R.fogAt(p.d)}
const k=s*z/d.u,kx=k*(o.sx??1),ky=k*(o.sy??1);let l=(f[5]-d.w*d.ax)*kx,t=(f[6]-d.h*d.ay)*ky,r=l+f[3]*kx,b=t+f[4]*ky;const m=Math.max(Math.abs(l),Math.abs(r),Math.abs(t),Math.abs(b))*1.5;if(X+m<0||X-m>R.W||Y+m<0||Y-m>R.H)return;
const sh=(o.sway||0)*z,c=o.col||WHITE,a=o.a??1;if(o.rot){const q=Math.cos(o.rot),w=Math.sin(o.rot);quad(f[0],f[1],f[2],f[3],f[4],2048,X+l*q-t*w,Y+l*w+t*q,X+r*q-t*w,Y+r*w+t*q,X+r*q-b*w,Y+r*w+b*q,X+l*q-b*w,Y+l*w+b*q,c,a,o.flash||0,o.add||0,o.dis||0)}
else quad(f[0],f[1],f[2],f[3],f[4],2048,X+l+sh,Y+t,X+r+sh,Y+t,X+r,Y+b,X+l,Y+b,c,a,o.flash||0,o.add||0,o.dis||0)};
// texture lying on the ground plane, half-size r world px
const C4=new Float32Array(8);function flat(x,y,hw,hh,rot,h){const q=Math.cos(rot),w=Math.sin(rot);for(let i=0;i<4;i++){const a=(i===0||i===3?-hw:hw),b=(i<2?-hh:hh),p=R.proj(x+a*q-b*w,y+a*w+b*q,h||0);if(!p)return false;C4[i*2]=p.X;C4[i*2+1]=p.Y}return true}
R.flat=function(n,x,y,r,o=NO){const d=A[n],f=d.f[0],asp=d.w/d.h;if(!flat(x,y,r*asp,r,o.rot||0,o.h))return;FG=R.fogAt(Math.max(0,R.cam.y-y));const fw=f[3]/d.w,fh=f[4]/d.h;if(fw<.9||fh<.9){const q=Math.cos(o.rot||0),w=Math.sin(o.rot||0),ox=((f[5]+f[3]/2)/d.w*2-1)*r*asp,oy=((f[6]+f[4]/2)/d.h*2-1)*r;if(!flat(x+ox*q-oy*w,y+ox*w+oy*q,r*asp*fw,r*fh,o.rot||0,o.h))return}quad(f[0],f[1],f[2],f[3],f[4],2048,C4[0],C4[1],C4[2],C4[3],C4[4],C4[5],C4[6],C4[7],o.col||WHITE,o.a??1,0,o.add||0,o.dis||0)};
// strip between two screen-facing points given as (x, ground y, height)
R.strip=function(n,x0,y0,h0,x1,y1,h1,w0,w1,c,a,add=0,u1=1){const f=A[n].f[0];let p=R.proj(x0,y0,h0);if(!p)return;const X0=p.X,Y0=p.Y,k0=p.k/2;p=R.proj(x1,y1,h1);if(!p)return;const X1=p.X,Y1=p.Y,k1=p.k/2;FG=0;const dx=X1-X0,dy=Y1-Y0,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;quad(f[0],f[1],f[2],f[3]*u1,f[4],2048,X0+nx*w0*k0,Y0+ny*w0*k0,X1+nx*w1*k1,Y1+ny*w1*k1,X1-nx*w1*k1,Y1-ny*w1*k1,X0-nx*w0*k0,Y0-ny*w0*k0,c,a,0,add,0)};
// ribbon through points whose y is measured upward from ground line gy
R.ribbon=function(n,pts,wf,c,a,gy){const f=A[n].f[0],m=pts.length-1,P=[];for(const q of pts){const p=R.proj(q.x,gy,gy-q.y);if(!p)return;P.push([p.X,p.Y,p.k])}FG=0;let px,py,qx,qy;for(let i=0;i<=m;i++){const A0=P[Math.max(0,i-1)],B=P[Math.min(m,i+1)];let dx=B[0]-A0[0],dy=B[1]-A0[1];const L=Math.hypot(dx,dy)||1,w=wf(i/m)*P[i][2]/2,nx=-dy/L*w,ny=dx/L*w,X=P[i][0],Y=P[i][1];if(i)quad(f[0],f[1]+f[3]*(i-1)/m,f[2],f[3]/m,f[4],2048,px,py,X+nx,Y+ny,X-nx,Y-ny,qx,qy,c,a,0,0,0);px=X+nx;py=Y+ny;qx=X-nx;qy=Y-ny}};
// a stacked name plate that stays on the screen whole and never covers another one
R.tags=[];R.tag=function(x,y,h,rows,o){const p=R.proj(x,y,h);if(!p)return;const z=Math.min(Math.max(p.k,R.cam.z*.8),R.cam.z*1.1),M=rows.map(([s,c])=>{const e=R.text(s,o.px,o.font),k=c*z/o.px;return{s,c:c*z,w:e.w*k*.58,h:e.h*k*.43}});let W=0,H=0;for(const m of M){W=Math.max(W,m.w);H+=m.h*2}const X=Math.max(64+W,Math.min(R.W-10-W,p.X));let Y=Math.max(R.H*.14,Math.min(R.H*.9-H,p.Y-H));for(let i=0;i<3;i++)for(const t of R.tags)if(Math.abs(t.X-X)<t.W+W&&Y<t.Y+t.H&&Y+H>t.Y)Y=t.Y+t.H+3;R.tags.push({X,Y,W,H});for(const m of M){R.label(m.s,X,Y+m.h,m.c,{...o,screen:1});Y+=m.h*2}};
// writes on a sprite itself: px, py and size are in the picture's own pixels
R.on=function(t,n,x,y,s,px,py,size,col){const d=A[n],p=R.proj(x,y,0);if(!p)return;const k=s*p.k/d.u;R.label(t,p.X+(px-d.w*d.ax)*k,p.Y+(py-d.h*d.ay)*k,size*k,{screen:1,col,px:60,font:'Kaisei Tokumin'})};
R.label=function(s,x,y,size,o=NO){let z=1,X=x,Y=y;if(!o.screen){const p=R.proj(x,y,o.h||0);if(!p)return;z=Math.max(p.k,R.cam.z*.8);X=p.X;Y=p.Y;if(o.clamp){X=Math.max(o.clamp*z,Math.min(R.W-o.clamp*z,X));Y=Math.max(R.H*.17,Y)}}FG=0;const px=o.px||44,e=R.text(s,px,o.font,o.stroke),k=size*z/px,w=e.w*k/2,h=e.h*k/2;if(o.plate){const f=A.b_strip.f[0],W=w*1.16,H=h*.86;quad(f[0],f[1],f[2],f[3],f[4],2048,X-W,Y-H,X+W,Y-H,X+W,Y+H,X-W,Y+H,o.plate,1,0,0,0);quad(f[0],f[1],f[2],f[3],f[4],2048,X-W,Y+H*.75,X+W,Y+H*.75,X+W,Y+H*.98,X-W,Y+H*.98,[.8,.14,.1],1,0,0,0)}quad(4,e.x,e.y,e.w,e.h,1024,X-w,Y-h,X+w,Y-h,X+w,Y+h,X-w,Y+h,o.col||WHITE,o.a??1,0,0,o.dis||0)};
R.cast=function(x,y,s,a,c,dis=0){if(!flat(x,y,s/2,s/2*1.25,0,0))return;FG=0;quad(5,0,0,1,1,1,C4[0],C4[1],C4[2],C4[3],C4[4],C4[5],C4[6],C4[7],c||WHITE,a,0,0,dis)};
R.end=function(o){flush();gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,R.W,R.H);gl.disable(gl.BLEND);gl.useProgram(post);gl.bindVertexArray(qv);bind(0,ftex);bind(1,tex.paper);const u=post.u;gl.uniform1i(u.s,0);gl.uniform1i(u.p,1);gl.uniform2f(u.S,R.W,R.H);gl.uniform2f(u.L,o.lx??.5,1-(o.ly??.5));gl.uniform1f(u.T,o.t);gl.uniform1f(u.B,o.brush||0);gl.uniform1f(u.D,o.dawn||0);gl.uniform1f(u.H,o.hurt||0);gl.uniform1f(u.N,o.white||0);gl.uniform1f(u.DP,R.dpr);gl.uniform1f(u.LR,o.light||1);gl.drawArrays(gl.TRIANGLES,0,3)};
})();
