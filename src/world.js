import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
export {THREE};
export function world(canvas,{fov=28,z=16,shadows=true}={}){
  const r=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
  r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.12;r.shadowMap.enabled=shadows;r.shadowMap.type=THREE.PCFSoftShadowMap;
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(fov,1,.1,100);cam.position.z=z;
  // studio: a soft room of light panels, so paint, ice and steel have something to reflect
  const env=new THREE.Scene(),wall=(c,i,w,h,p)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:2}));m.position.set(...p);m.lookAt(0,0,0);env.add(m)};
  env.background=new THREE.Color('#5b6168');wall('#fff',7,7,5,[-5,7,4]);wall('#dfeaff',3,3,9,[9,1,2]);wall('#ffe9d6',2.2,4,8,[-9,0,3]);wall('#fff',1.6,14,3,[0,2,11]);wall('#23262b',1,20,20,[0,-8,0]);
  const pm=new THREE.PMREMGenerator(r);scene.environment=pm.fromScene(env,.03).texture;scene.environmentIntensity=.8;
  const key=new THREE.DirectionalLight('#fff4e6',2.6);key.position.set(-5,9,8);key.castShadow=shadows;key.shadow.mapSize.set(2048,2048);const c=key.shadow.camera;c.left=c.bottom=-9;c.right=c.top=9;c.near=1;c.far=30;key.shadow.bias=-.0006;key.shadow.normalBias=.03;key.shadow.radius=5;scene.add(key);
  const rim=new THREE.DirectionalLight('#cfe0ff',1.5);rim.position.set(7,3,-6);scene.add(rim);
  const o={r,scene,cam,key,rim,hw:1,hh:1,render(){r.render(scene,cam)},size(){const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;r.setPixelRatio(Math.min(devicePixelRatio||1,w<800?1.6:1.75));r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();o.hh=Math.tan(fov*Math.PI/360)*z;o.hw=o.hh*cam.aspect}};
  o.size();return o}
// textures load through <img>, which works under stricter page security rules than fetch(blob:)
self.createImageBitmap=undefined;
const L=new GLTFLoader();
export async function load(name,base=''){
  // the .glb sits inside a json file as base64, because some hosts refuse to serve .glb
  const t=atob((await(await fetch(`${base}models/${name}.json`)).json()).glb),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);
  const g=(await L.parseAsync(u.buffer,'')).scene,n={};
  g.traverse(o=>{n[o.name]=o;if(o.isMesh){o.castShadow=o.receiveShadow=true;const m=o.material;if(m.map){m.map.anisotropy=8}
    if(m.name=='ice'){o.material=new THREE.MeshPhysicalMaterial({name:'ice',color:'#ff2f6d',roughness:.22,clearcoat:1,clearcoatRoughness:.12,sheen:1,sheenColor:new THREE.Color('#ff9fbb'),sheenRoughness:.4,emissive:'#ff1f5a',emissiveIntensity:.18});n.ice=o}
    if(m.name=='paint'){o.material=n.pm||(n.pm=new THREE.MeshPhysicalMaterial({color:'#ff4a10',roughness:.42,clearcoat:.7,clearcoatRoughness:.2}))}
    if(m.name=='lamp'){n.lamp=m;m.emissiveIntensity=1.2;o.castShadow=false}if(m.name=='bulb'){n.bulb=m;m.emissiveIntensity=2}if(m.name=='grass'){m.side=2;o.castShadow=false}}});
  const root=new THREE.Group(),fit=new THREE.Group();fit.add(g);root.add(fit);
  if(name=='digger')dig({n},.5);
  g.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(g),s=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3()),k=1/Math.max(s.x,s.y,s.z);
  g.position.sub(c);fit.scale.setScalar(k);return{root,fit,g,n,name}}
const aim=(p,q)=>{q.getWorldPosition(A);p.parent.worldToLocal(A).sub(p.position);p.rotation.z=Math.atan2(A.y,A.x)};
const lim=(v,a,b)=>Math.min(b,Math.max(a,v));
// two-bone reach: puts the bucket's teeth on (x,y), measured in the digger's own metres
export function reach(o,p,curl=-.8){const n=o.n,L1=2.5,L2=1.45,tx=.42*Math.cos(curl)+.8*Math.sin(curl),ty=.42*Math.sin(curl)-.8*Math.cos(curl);
  A.copy(p);n.d_boom.parent.worldToLocal(A).sub(n.d_boom.position);let x=A.x-tx,y=A.y-ty,d=Math.hypot(x,y)||1;const D=lim(d,1.5,3.92);let a=Math.atan2(y,x);if(a>2)a=2;if(a<-2.2)a=-2.2;
  const b=a+Math.acos(lim((L1*L1+D*D-L2*L2)/(2*L1*D),-1,1)),k=-(Math.PI-Math.acos(lim((L1*L1+L2*L2-D*D)/(2*L1*L2),-1,1)));
  n.d_boom.rotation.z=b;n.d_stick.rotation.z=k;n.d_bucket.rotation.z=curl-b-k;n.d_boom.updateWorldMatrix(true,true);aim(n.d_cyl,n.d_rod);aim(n.d_rod,n.d_cyl);n.d_bucket.updateWorldMatrix(true,true);
  return n.d_bucket.localToWorld(p.set(.42,-.8,0))}
const A=new THREE.Vector3(),B=new THREE.Vector3(),lerp=(a,b,t)=>a+(b-a)*t,ss=t=>t*t*(3-2*t);
// boom, stick, bucket angles through one dig: reach, bite, curl, lift
const K=[[0,.10,-1.05,-.5],[.3,-.42,-.95,-.75],[.6,-.36,-1.75,.1],[1,.42,-1.55,.95]];
export function dig(o,t){const n=o.n;let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1],f=ss(Math.min(1,Math.max(0,(t-a[0])/(b[0]-a[0]))));
  n.d_boom.rotation.z=lerp(a[1],b[1],f)+.28;n.d_stick.rotation.z=lerp(a[2],b[2],f)-.35;n.d_bucket.rotation.z=-lerp(a[3],b[3],f)-.1;
  n.d_boom.updateWorldMatrix(true,true);aim(n.d_cyl,n.d_rod);aim(n.d_rod,n.d_cyl)}
export function split(o,t){const n=o.n;const g=(a,y,x,r)=>{n[a].position.y=n[a].userData.y??(n[a].userData.y=n[a].position.y);n[a].position.y=n[a].userData.y+y*t;n[a].position.x=x*t;n[a].rotation.y=r*t};g('buff',.95,.25,.35);g('blue',.05,-.12,-.12);g('black',-.85,.2,.22)}
export function joint(o,t){o.n.j_a.position.y=t*.78;}
export function melt(o,t){const m=o.n.ice;if(m)m.morphTargetInfluences[0]=t}
export function lamp(o,t){o.n.lamp.emissiveIntensity=lerp(.12,2.4,t);o.n.bulb.emissiveIntensity=lerp(.2,4,t)}
