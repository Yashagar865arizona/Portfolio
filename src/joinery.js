import gsap from 'gsap';import {ScrollTrigger} from 'gsap/ScrollTrigger';import {world,load,joint} from './world.js';
gsap.registerPlugin(ScrollTrigger);
const w=world(document.getElementById('c'),{z:16}),st={open:1,ry:-.7,rx:.42,x:.08,y:-.05,s:1};let o,mx=0,my=0,spin=0,vs=0;
const mob=()=>innerWidth<760,size=()=>{w.size()};addEventListener('resize',size);
function draw(){if(!o)return;const k=(mob()?w.hw*1.4:Math.min(w.hh*1.28,w.hw*.82))*st.s;o.root.scale.setScalar(k);o.root.position.set(st.x*w.hw,st.y*w.hh+(mob()?w.hh*.12:0)-st.open*k*.1+(1-st.open)*k*.08,0);o.root.rotation.set(st.rx+my*.12,st.ry+spin+mx*.18,0);joint(o,st.open);w.render()}
load('joint','../').then(m=>{o=m;w.scene.add(o.root);if(window.__film){draw();return}gsap.from(st,{s:.2,ry:-3,duration:1.6,ease:'power3.out'})});
window.__set=v=>{st.open=1-v;st.ry=-1.15+v*.75;st.rx=.5-v*.12;document.documentElement.style.setProperty('--gap',1-v);draw()};
if(!window.__film){
 gsap.ticker.add(()=>{if(scrollY<innerHeight*2.4){if(!drag){spin*=.96;vs=0}draw()}});
 const tl=gsap.timeline({scrollTrigger:{trigger:'.fit',start:'top top',end:'bottom bottom',scrub:.6}});
 tl.to(st,{open:0,ry:-.4,rx:.36,duration:1,ease:'power2.inOut'},0).to(document.documentElement,{'--gap':0,duration:1,ease:'power2.inOut'},0).to('.hint',{opacity:0,duration:.2},0).to({}, {duration:.25});
 gsap.utils.toArray('.shot').forEach(e=>{gsap.fromTo(e,{clipPath:'inset(18% 14% 18% 14%)'},{clipPath:'inset(0% 0% 0% 0%)',ease:'none',scrollTrigger:{trigger:e,start:'top 95%',end:'top 25%',scrub:true}});gsap.fromTo(e.firstElementChild,{scale:1.25},{scale:1,ease:'none',scrollTrigger:{trigger:e,start:'top bottom',end:'bottom top',scrub:true}})});
}
let drag=false,lx;const c=document.getElementById('c');c.addEventListener('pointerdown',e=>{drag=true;lx=e.clientX;c.setPointerCapture(e.pointerId)});c.addEventListener('pointermove',e=>{if(drag){spin+=(e.clientX-lx)*.009;lx=e.clientX}});['pointerup','pointercancel'].forEach(t=>c.addEventListener(t,()=>drag=false));
addEventListener('pointermove',e=>{if(e.pointerType=='mouse')gsap.to({},{duration:0,onComplete(){mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1}})});
