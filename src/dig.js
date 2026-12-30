import gsap from 'gsap';import {THREE,world,load,reach} from './world.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],still=matchMedia('(prefers-reduced-motion:reduce)').matches,root=document.documentElement;
// every plot has its own earth, sky and digger paint
const PLOT=[
 {say:['I buried','seven','websites','here. Dig.'],wide:['I buried seven','websites here. Dig.'],earth:'#b5301c',cut:'#7c1a0d',sky:'#b9c3ff',paint:'#c4ea5c'},
 {say:['Deeper.'],earth:'#0b5a57',cut:'#063a3a',sky:'#ffb8a3',paint:'#ff3f2e'},
 {say:['Wait','until','dark.'],wide:['Wait until','dark.'],earth:'#4a1546',cut:'#2c0a2b',sky:'#a9dcc0',paint:'#ffab12'},
 {say:['Careful.','It melts.'],earth:'#2338d6',cut:'#13208c',sky:'#ff9f8c',paint:'#fff0a8'},
 {say:['Mind the','joint.'],earth:'#857300',cut:'#574b00',sky:'#e3c2ff',paint:'#d3172f'},
 {say:['This one','is real.'],earth:'#7a0f35',cut:'#4c0620',sky:'#9fe3e6',paint:'#ffc3ac'},
 {say:['So is','this.'],earth:'#17492e',cut:'#0b2c1a',sky:'#ffa9d0',paint:'#f3ec7c'}];
const sites=$$('.site'),soil=$('#soil'),g=soil.getContext('2d'),sky=$('#sky'),END=PLOT.length;
let i=0,w,h,top,R,dpr,open=false,busy=false,grid,GX=30,GY=18,hit=0,dug=false,font=false;
const rnd=(a=>()=>(a=(a*16807)%2147483647)/2147483647)(77);
function size(){w=innerWidth;h=$('#stage').clientHeight;dpr=Math.min(devicePixelRatio||1,1.5);soil.width=w*dpr;soil.height=h*dpr;top=Math.round(h*(w>h?.37:.36));R=w>h?Math.max(58,h*.105):Math.max(46,w*.135);sky.style.height=top+14+'px';root.style.setProperty('--top',top+'px')}
function paint(){const p=PLOT[i];if(!p)return;grid=new Uint8Array(GX*GY);hit=0;dug=false;g.setTransform(dpr,0,0,dpr,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);
 g.fillStyle=p.earth;g.beginPath();g.moveTo(0,h);g.lineTo(0,top);for(let x=0;x<=w+30;x+=30)g.lineTo(x,top+Math.sin(x*.011+i)*3+rnd()*4);g.lineTo(w,h);g.fill();
 // stones
 g.fillStyle=p.cut;for(let k=0;k<(w>h?26:14);k++){const x=rnd()*w,y=top+26+rnd()*(h-top-26),r=3+rnd()*9;g.beginPath();for(let a=0;a<7;a++){const t=a/7*6.283,q=r*(.7+rnd()*.5);g.lineTo(x+Math.cos(t)*q*1.3,y+Math.sin(t)*q)}g.fill()}
 const L=w>h&&p.wide||p.say,pad=w>h?36:16,H=h-top-(w>h?92:112),W=w-pad*2;g.font='400 100px "Gasoek One",sans-serif';const m=Math.max(...L.map(t=>g.measureText(t).width)),lh=.92,f=Math.min(W/m*100,H/(L.length*lh+.1));
 g.font=`400 ${f}px "Gasoek One",sans-serif`;g.fillStyle=p.sky;g.textBaseline='alphabetic';L.forEach((t,k)=>g.fillText(t,pad,top+(w>h?26:22)+f*(.8+k*lh)));
 g.font='600 18px "Mona Sans",sans-serif';g.fillText('Five are invented.',pad,h-(w>h?38:44));g.fillText('Two are real.',pad+(w>h?g.measureText('Five are invented. ').width:0),h-(w>h?38:21))}
function blob(x,y,r){g.beginPath();const o=rnd()*6;for(let a=0;a<11;a++){const t=o+a/11*6.283,q=r*(.88+rnd()*.2);g.lineTo(x+Math.cos(t)*q,y+Math.sin(t)*q)}g.closePath();g.fill()}
let lx=null,ly;
function bite(x,y){if(y<top-R*.25){lx=null;return 0}if(lx==null){lx=x;ly=y}const d=Math.hypot(x-lx,y-ly),n=Math.max(1,Math.ceil(d/(R*.32)));if(d<1.5&&dug)return 0;let fresh=0;
 g.globalCompositeOperation='source-atop';g.fillStyle=PLOT[i].cut;for(let k=1;k<=n;k++)blob(lx+(x-lx)*k/n,ly+(y-ly)*k/n,R*1.2);
 g.globalCompositeOperation='destination-out';for(let k=1;k<=n;k++){const X=lx+(x-lx)*k/n,Y=ly+(y-ly)*k/n;blob(X,Y,R);
  const cw=w/GX,ch=(h-top)/GY;for(let a=Math.max(0,(X-R)/cw|0);a<=Math.min(GX-1,(X+R)/cw|0);a++)for(let b=Math.max(0,(Y-R-top)/ch|0);b<=Math.min(GY-1,(Y+R-top)/ch|0);b++){const q=b*GX+a;if(!grid[q]&&Math.hypot((a+.5)*cw-X,top+(b+.5)*ch-Y)<R){grid[q]=1;hit++;fresh++}}}
 lx=x;ly=y;if(!dug){dug=true;film(true)}if(hit>GX*GY*.36&&!open&&!busy)reveal();return fresh}
const film=on=>{const v=sites[i]&&sites[i].querySelector('video');if(v){if(on)v.play().catch(()=>{});else v.pause()}};
// ---- the digger
let W3,D,clods,V=[],load3;const T={x:0,y:0,on:false,auto:false},P={x:0,y:0},B={x:-9,y:0,f:1,out:0},dir={v:1},ray=new THREE.Raycaster(),pl=new THREE.Plane(),v2=new THREE.Vector2(),v3=new THREE.Vector3(),nn=new THREE.Vector3();
const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),SC=new THREE.Vector3(),rest=()=>{T.x=w*(w>h?.72:.8);T.y=top-h*.045};
const sx=x=>(x/w*2-1)*W3.hw,sy=y=>(1-y/h*2)*W3.hh;
function unit(){return Math.min(.29*W3.hh,.37*W3.hw)}
async function machine(){try{W3=world($('#gl'),{shadows:w>800})}catch(e){$('#gl').remove();return}
 D=await load('digger');D.g.position.set(0,0,0);D.fit.scale.setScalar(1);W3.scene.add(D.root);
 const m=new THREE.MeshStandardMaterial({color:PLOT[i].earth,roughness:.95,flatShading:true});clods=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),m,90);clods.frustumCulled=false;for(let k=0;k<90;k++){V.push({l:0});clods.setMatrixAt(k,M4.makeScale(0,0,0))}W3.scene.add(clods);
 D.load=new THREE.Mesh(new THREE.IcosahedronGeometry(.3,1),m);D.load.position.set(.28,-.24,0);D.load.scale.set(1,.8,.95);D.n.d_bucket.add(D.load);D.fill=0;
 dress();enter();gsap.ticker.add(frame)}
function dress(){if(!D||!PLOT[i])return;D.n.pm.color.set(PLOT[i].paint);clods.material.color.set(PLOT[i].earth)}
function enter(){if(!D)return;dir.v=1;B.f=1;B.x=-W3.hw-3*unit();B.y=sy(top);rest();P.x=-w*.1;P.y=T.y;D.fill=0;B.out=0}
let vc=0;
function frame(t,dt){if(!D||scrollY>h||(open&&B.out>1.02)){if(W3&&vc){vc=0;$('#gl').style.visibility='hidden'}return}if(!vc){vc=1;$('#gl').style.visibility='visible'}
 const e=k=>1-Math.pow(1-k,Math.min(dt,50)/16.7),U=unit();P.x+=(T.x-P.x)*e(.2);P.y+=(T.y-P.y)*e(.2);
 const X=sx(P.x),Y=sy(P.y),s=sy(top);if(dir.v>0&&X<-W3.hw*.3)dir.v=-1;else if(dir.v<0&&X>W3.hw*.3)dir.v=1;
 B.f+=(dir.v-B.f)*e(.13);const yaw=.36,gx=X-dir.v*(w>h?(Y>s?2.75:2.15):(Y>s?2.35:1.75))*U,gy=s-Math.max(0,s-Y-2.75*U);
 if(B.out){B.x+=U*.16*dt/16.7*(1+B.out*4);B.out+=dt/1100}else{B.x+=(gx-B.x)*e(.12);B.y+=(gy-B.y)*e(.12)}
 D.root.position.set(B.x,B.y+(still?0:Math.sin(t*34)*.004*U),0);D.root.scale.setScalar(U);D.root.rotation.y=-yaw*B.f+(1-B.f)*Math.PI/2;D.root.updateMatrixWorld(true);
 // aim the teeth at the exact point under the finger, on the arm's own plane
 v2.set(P.x/w*2-1,1-P.y/h*2);ray.setFromCamera(v2,W3.cam);nn.set(0,0,1).applyQuaternion(D.root.getWorldQuaternion(Q));pl.setFromNormalAndCoplanarPoint(nn,D.root.position);
 if(!ray.ray.intersectPlane(pl,v3)||Math.abs(B.f)<.35)v3.set(B.x+B.f*2*U,B.y+.6*U,0);
 const in_=P.y>top;D.curl=(D.curl??-1.6)+((in_?-.75:-1.75)-(D.curl??-1.6))*e(.14);const tip=reach(D,v3,D.curl).project(W3.cam),bx=(tip.x+1)/2*w,by=(1-tip.y)/2*h;
 if(!open&&!busy&&T.on&&Math.abs(B.f)>.5){const n=bite(bx,by-R*.35);if(n){D.fill=1;for(let k=0;k<Math.min(4,n);k++)spit(sx(bx),sy(by),U)}}else lx=null;
 if(!in_)D.fill*=.93;D.load.scale.setScalar(Math.max(.001,D.fill));
 let any=false;const G=-.012*W3.hh;V.forEach((c,k)=>{if(c.l<=0)return;any=true;c.l-=dt/1000;c.vy+=G*dt/16.7*.55;c.x+=c.vx*dt/16.7;c.y+=c.vy*dt/16.7;Q.setFromAxisAngle(nn.set(.6,.8,0),c.l*c.w);clods.setMatrixAt(k,M4.compose(v3.set(c.x,c.y,.9),Q,SC.setScalar(c.l>0?c.s*Math.min(1,c.l*3):0)))});if(any)clods.instanceMatrix.needsUpdate=true;
 W3.render()}
let vi=0;function spit(x,y,U){const c=V[vi++%90];Object.assign(c,{x:x+(Math.random()-.5)*U*.8,y,vx:(Math.random()-.5)*U*.13,vy:U*(.05+Math.random()*.12),s:U*(.05+Math.random()*.11),l:.9+Math.random()*.4,w:8+Math.random()*9})}
// ---- input. A mouse only has to move, a finger drags
let touched=false,tw;const free=()=>{touched=true;if(tw){tw.kill();tw=null}};
function to(e){const f=e.pointerType!='mouse';T.x=e.clientX;T.y=e.clientY-$('#stage').getBoundingClientRect().top-(f?R*.5:0);T.on=true;if(!D&&!busy&&!open)bite(T.x,T.y)}
$('#stage').addEventListener('pointerdown',e=>{if(open||busy||e.target.closest('a,button'))return;if(e.pointerType!='mouse'&&e.target.id!='hit')return;free();to(e);if(e.pointerType!='mouse'){lx=null}});
$('#stage').addEventListener('pointermove',e=>{if(open||busy||T.auto||(e.pointerType!='mouse'&&(!e.isPrimary||e.target.id!='hit')))return;free();to(e)});
addEventListener('pointerup',e=>{if(e.pointerType!='mouse'&&!T.auto&&!open){T.on=false;lx=null}});
function route(pts,d,done){const o={t:0},n=pts.length-1;const cut=pts.some(p=>p[2]);T.on=true;tw=gsap.to(o,{t:n,duration:d,ease:'sine.inOut',onUpdate(){const k=Math.min(n-1,o.t|0),f=o.t-k,s=f*f*(3-2*f);if(cut)T.on=k>0&&k<n-1&&!!pts[k][2]&&!!pts[k+1][2];T.x=w*(pts[k][0]+(pts[k+1][0]-pts[k][0])*s);T.y=top+(h-top)*(pts[k][1]+(pts[k+1][1]-pts[k][1])*s);if(!D&&T.on&&!open&&!busy)bite(T.x,T.y)},onComplete:done})}
$('#auto').onclick=()=>{if(open||busy)return;if(still){reveal();return}free();T.auto=true;route([[.62,-.2],[.72,.3],[.9,.35],[.5,.42],[.12,.35],[.1,.68],[.5,.72],[.9,.7],[.6,.95],[.2,.92]],4.2,()=>{T.auto=false;if(!open&&!busy)reveal()})};
// one scoop by itself, so nobody has to be told what to do
function hint(){if(scrollY<h*.3&&!touched&&!still&&!open&&i==0)route(w>h?[[.72,-.12],[.8,.7,1],[.66,.88,1],[.54,.76,1],[.66,-.12]]:[[.8,-.12],[.72,.8,1],[.5,.88,1],[.34,.8,1],[.8,-.12]],3.4,()=>{T.on=false;tw=null})}
// ---- open and close a plot
function set(){const p=PLOT[i];sites.forEach((s,k)=>s.classList.toggle('on',k==i));if(p){root.style.setProperty('--sky',p.sky);root.style.setProperty('--earth',p.cut)}root.dataset.at='dig';const v=sites[i]&&sites[i].querySelector('video');if(v)v.poster=v.dataset.poster;const nx=sites[i+1]&&sites[i+1].querySelector('img,video');if(nx&&nx.dataset.poster)new Image().src=nx.dataset.poster;try{sessionStorage.dig=i}catch(e){}}
function reveal(){busy=true;if(tw){tw.kill();tw=null}T.auto=false;T.on=false;film(true);B.out=.01;T.y=top-h*.16;const sh=sites[i].querySelector('.shot'),a=sh.getBoundingClientRect();root.dataset.at='open';const z=sh.getBoundingClientRect(),oy=$('#stage').getBoundingClientRect().top;
 if(!still)gsap.fromTo(sh,{left:a.left,top:a.top-oy,width:a.width,height:a.height,right:'auto',bottom:'auto',transform:'none',aspectRatio:'auto'},{left:z.left,top:z.top-oy,width:z.width,height:z.height,duration:.9,delay:.25,ease:'power3.inOut',clearProps:'all'});
 const d=still?0:.75;gsap.to(soil,{y:h*1.05,rotation:still?0:1.6,duration:d,ease:'power2.in'});gsap.to(sky,{yPercent:-110,duration:d*.8,ease:'power2.in',delay:d*.15});
 gsap.fromTo(sites[i].querySelectorAll('.cap>*'),{y:26,opacity:0},{y:0,opacity:1,duration:still?0:.55,stagger:.06,delay:d*.8,ease:'power3.out',onStart(){open=true;busy=false}})}
function go(n){if(busy)return;film(false);busy=true;open=false;i=n;$('#list').hidden=true;$('#all').setAttribute('aria-expanded',false);
 const old=sites.find(s=>s.classList.contains('on'));paint();const p=PLOT[i];root.style.setProperty('--sky',p.sky);dress();const d=still?0:.6;
 gsap.fromTo(sky,{yPercent:-110,y:0},{yPercent:0,duration:d,ease:'power3.out'});gsap.fromTo(soil,{y:h*1.05,rotation:0},{y:0,duration:d,ease:'power3.out',onComplete(){set();busy=false}});if(D)enter();root.dataset.at='dig'}
$$('.next').forEach(b=>b.onclick=()=>go(i+1));$$('#list button').forEach((b,k)=>b.onclick=()=>go(k));
$('#all').onclick=()=>{const l=$('#list');l.hidden=!l.hidden;$('#all').setAttribute('aria-expanded',!l.hidden)};addEventListener('keydown',e=>{if(e.key=='Escape'){$('#list').hidden=true;$('#all').setAttribute('aria-expanded',false)}});
const c=$('#copy');c.onclick=async()=>{const m='yash.agarwal.jobs@gmail.com';try{await navigator.clipboard.writeText(m);c.textContent='Copied'}catch(e){const r=document.createRange();r.selectNodeContents($('.mail'));getSelection().removeAllRanges();getSelection().addRange(r);c.textContent='Selected, now copy it'}setTimeout(()=>c.textContent='Copy address',2500)};
let ow=innerWidth;addEventListener('resize',()=>{if(innerWidth==ow&&w<800)return;ow=innerWidth;size();if(W3)W3.size();if(!open&&!busy)paint();else gsap.set(soil,{y:h*1.05})});
// ---- start: the ground and the words first, the machine as soon as it has arrived
try{const s=+sessionStorage.dig;if(s>0&&s<END&&performance.getEntriesByType('navigation')[0].type!='reload')i=s}catch(e){}
size();set();const f=document.fonts.load('100px "Gasoek One"','Dig');Promise.race([f,new Promise(r=>setTimeout(r,1500))]).then(()=>{if(!dug)paint();root.classList.add('lit')});f.then(()=>{if(!dug)paint()}).catch(()=>{});
machine().then(()=>setTimeout(hint,1500));
window.__dig={go,get i(){return i},get open(){return open},get hit(){return hit/(GX*GY)}};
