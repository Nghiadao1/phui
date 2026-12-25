import * as THREE from 'three';
export const U={time:{value:0},wind:{value:1},excite:{value:0},rim:{value:new THREE.Color(1,1,1)},night:{value:0}};
const NOISE=`float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
export {NOISE};
// ramp 3 nấc, mép mềm vài texel để không răng cưa
const N=64,rd=new Uint8Array(N);
for(let i=0;i<N;i++){const x=i/(N-1);const s=(a,b)=>{let t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};rd[i]=255*(.02+.5*s(.5,.54)+.48*s(.7,.74))}
const ramp=new THREE.DataTexture(rd,N,1,THREE.RedFormat);ramp.minFilter=ramp.magFilter=THREE.LinearFilter;ramp.needsUpdate=true;
let keyN=0;
/** Vật liệu truyện tranh. id: mã vật để vẽ viền; các tuỳ chọn thêm mã vào vertex/fragment */
export function toon(o={}){
 const {id=1,paint=1,emi=false,vHead='',vMain='',vPost='',fHead='',fMain='',fLate='',uniforms={},rim=.35,key,nrm='',...rest}=o;
 const m=new THREE.MeshToonMaterial({gradientMap:ramp,...rest});
 const k=key||('t'+(keyN++));
 m.userData.uid={value:id};
 const o_vPost=vPost||'';m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{uTime:U.time,uWind:U.wind,uExcite:U.excite,uRim:U.rim,uId:m.userData.uid},uniforms);
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
   uniform float uTime,uWind,uExcite; varying vec3 vWP; ${emi?'attribute float aEmi; varying float vEmi;':''}
   ${vHead}`).replace('#include <begin_vertex>',`#include <begin_vertex>
   ${emi?'vEmi=aEmi;':''} ${vMain}`).replace('#include <project_vertex>',`#include <project_vertex>
   {vec4 w4=vec4(transformed,1.);
   #ifdef USE_INSTANCING
   w4=instanceMatrix*w4;
   #endif
   vWP=(modelMatrix*w4).xyz;}${o_vPost}`);
  if(nrm)s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>\n${nrm}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
   layout(location=1) out highp vec4 gInfo; uniform float uTime,uId,uExcite; uniform vec3 uRim; varying vec3 vWP; ${emi?'varying float vEmi;':''} ${NOISE} ${fHead}`)
   .replace('#include <color_fragment>',`#include <color_fragment>
   ${paint?`diffuseColor.rgb*=1.+${(paint*.16).toFixed(3)}*(vn(vWP*vec3(1.1,2.3,1.1))+.5*vn(vWP*5.)-.75);`:''} ${fMain}`)
   .replace('#include <opaque_fragment>',`
   {float fr=1.-max(0.,dot(normal,normalize(vViewPosition)));
   outgoingLight+=uRim*diffuseColor.rgb*${rim.toFixed(2)}*smoothstep(.62,.72,fr);}
   ${emi?`{float e=vEmi; if(e>2.)e=(e-2.)*(.55+.45*step(.12,fract(sin(floor(uTime*9.)+floor(vWP.x))*43.7))); outgoingLight+=diffuseColor.rgb*e*1.9;}`:''}
   ${fLate}
   #include <opaque_fragment>
   gInfo=vec4(normal.xy,vViewPosition.z,uId);`);
 };
 m.customProgramCacheKey=()=>k+paint+emi+rim;
 return m;
}
/** Vật liệu trong suốt/không sáng: không ghi vào lớp viền */
export function flat(o={}){
 const {fMain='',vHead='',vMain='',fHead='',uniforms={},key,...rest}=o;
 const m=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,...rest});const k=key||('f'+(keyN++));
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uTime:U.time},uniforms);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uTime;varying vec3 vWP;'+vHead).replace('#include <project_vertex>',`${vMain}\n#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nlayout(location=1) out highp vec4 gInfo;uniform float uTime;varying vec3 vWP;'+NOISE+fHead).replace('#include <opaque_fragment>',`${fMain}\n#include <opaque_fragment>\ngInfo=vec4(0.);`)};
 m.customProgramCacheKey=()=>k;return m;
}
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_v=new THREE.Vector3(),_s=new THREE.Vector3(),_c=new THREE.Color(),_n=new THREE.Matrix3();
const cache={};
const prim=(k,f)=>cache[k]||(cache[k]=f());
/** Gộp nhiều khối vào một lưới, màu và độ phát sáng theo đỉnh */
export class Geo{
 constructor(){this.p=[];this.n=[];this.c=[];this.e=[];this.i=[];this.base=new THREE.Matrix4();}
 at(x=0,y=0,z=0,ry=0){this.base.compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,0)),new THREE.Vector3(1,1,1));return this}
 add(g,col,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0,emi=0,ao=0){
  _m.compose(_v.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),_s.set(sx,sy,sz)).premultiply(this.base);_n.getNormalMatrix(_m);
  const P=g.attributes.position,Q=g.attributes.normal,o=this.p.length/3;_c.set(col);
  for(let i=0;i<P.count;i++){_v.fromBufferAttribute(P,i);const ly=_v.y;_v.applyMatrix4(_m);this.p.push(_v.x,_v.y,_v.z);
   _v.fromBufferAttribute(Q,i).applyMatrix3(_n).normalize();this.n.push(_v.x,_v.y,_v.z);
   const k=ao&&ly<0?1-ao:1;this.c.push(_c.r*k,_c.g*k,_c.b*k);this.e.push(emi)}
  if(g.index)for(let i=0;i<g.index.count;i++)this.i.push(o+g.index.array[i]);else for(let i=0;i<P.count;i++)this.i.push(o+i);
  return this}
 box(c,x,y,z,w,h,d,ry=0,emi=0,ao=0,rx=0,rz=0){return this.add(prim('b',()=>new THREE.BoxGeometry(1,1,1)),c,x,y,z,w,h,d,rx,ry,rz,emi,ao)}
 cyl(c,x,y,z,r,h,seg=10,rt=1,rx=0,ry=0,rz=0,emi=0){return this.add(prim('c'+seg+'_'+rt,()=>new THREE.CylinderGeometry(rt,1,1,seg)),c,x,y,z,r,h,r,rx,ry,rz,emi)}
 sph(c,x,y,z,sx,sy=sx,sz=sx,emi=0,seg=10){return this.add(prim('s'+seg,()=>new THREE.SphereGeometry(1,seg,Math.max(6,seg*.7|0))),c,x,y,z,sx,sy,sz,0,0,0,emi)}
 cone(c,x,y,z,r,h,seg=12,rx=0,ry=0,rz=0){return this.add(prim('k'+seg,()=>new THREE.ConeGeometry(1,1,seg)),c,x,y,z,r,h,r,rx,ry,rz)}
 torus(c,x,y,z,r,t=.15,rx=0,ry=0,rz=0,emi=0){return this.add(prim('o'+t,()=>new THREE.TorusGeometry(1,t,6,18)),c,x,y,z,r,r,r,rx,ry,rz,emi)}
 tube(c,pts,r,seg=20,rs=5,emi=0){return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),seg,r,rs),c,0,0,0,1,1,1,0,0,0,emi)}
 geo(){const g=new THREE.BufferGeometry();const f=(n,a,k)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,k));f('position',this.p,3);f('normal',this.n,3);f('color',this.c,3);f('aEmi',this.e,1);g.setIndex(this.i);return g}
 mesh(id=2,o={}){const m=new THREE.Mesh(this.geo(),toon({vertexColors:true,emi:true,id,key:'geo',...o}));m.castShadow=o.cast!==false;m.receiveShadow=true;return m}
}
export function canvasTex(w,h,draw,o={}){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;Object.assign(t,o);return t}

// ---------- Hậu kỳ: viền mực, bloom, chỉnh màu ----------
const VS=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const mk=(fs,u)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:fs,uniforms:u,depthTest:false,depthWrite:false});
export class Post{
 constructor(r){this.r=r;this.scene=new THREE.Scene();this.cam=new THREE.Camera();this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.q.frustumCulled=false;this.scene.add(this.q);
  this.g={exposure:{value:1},sat:{value:1.12},tint:{value:new THREE.Color(1,1,1)},ink:{value:new THREE.Color(.03,.015,.05)},bloom:{value:.5},speed:{value:0},flash:{value:0},dof:{value:0},focus:{value:8},vig:{value:.35},dark:{value:0},lum:{value:1}};
  this.bright=mk(`varying vec2 vUv;uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i%2,i/2)*2.-1.;c+=min(texture2D(t,vUv+o*px).rgb,vec3(6.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(th>0.?c*smoothstep(th,th+.9,l):c,1.);}`,{t:{value:null},px:{value:new THREE.Vector2()},th:{value:1}});
  this.blur=mk(`varying vec2 vUv;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,vUv).rgb*.227;c+=(texture2D(t,vUv+d*1.385).rgb+texture2D(t,vUv-d*1.385).rgb)*.316;c+=(texture2D(t,vUv+d*3.23).rgb+texture2D(t,vUv-d*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}`,{t:{value:null},d:{value:new THREE.Vector2()}});
  this.final=mk(`varying vec2 vUv;uniform sampler2D tC,tI,tB,tB2,tD;uniform vec2 px;uniform float exposure,sat,bloom,speed,flash,dof,focus,vig,time,thick,dark;uniform vec3 tint,ink;
  float E(vec4 a,vec4 b){float same=step(abs(a.w-b.w),.4);float d=abs(a.z-b.z);float zz=max(.02,min(a.z,b.z));
   vec3 na=vec3(a.xy,sqrt(max(0.,1.-dot(a.xy,a.xy)))),nb=vec3(b.xy,sqrt(max(0.,1.-dot(b.xy,b.xy))));
   float graz=max(.12,min(na.z,nb.z));float e=smoothstep(.04,.09,d/zz*graz)*.95;float n=smoothstep(.35,.75,1.-dot(na,nb))*.75;
   e=max(e,n); if(a.w>90.&&b.w>90.)e=0.; if(same<.5&&max(a.w,b.w)<200.)e=max(e,smoothstep(.0015,.006,d/zz)*.9); float fa=step(90.,a.w)*step(a.w,199.),fb=step(90.,b.w)*step(b.w,199.);e*=1.-.62*abs(fa-fb);if(max(a.w,b.w)>199.)e*=.0;return e;}
  void main(){vec4 c0=texture2D(tC,vUv);vec3 c=c0.rgb;vec4 I=texture2D(tI,vUv);vec2 o=px*thick;
   vec4 a=texture2D(tI,vUv+vec2(o.x,o.y)),b=texture2D(tI,vUv-vec2(o.x,o.y)),d=texture2D(tI,vUv+vec2(o.x,-o.y)),e=texture2D(tI,vUv+vec2(-o.x,o.y));
   float ed=max(E(a,b),E(d,e)); float z=min(min(a.z,b.z),min(d.z,min(e.z,I.z))); if(z<=.01)z=min(200.,max(max(a.z,b.z),max(d.z,e.z)));
   ed*=mix(1.,.22,smoothstep(16.,75.,z)); 
   if(dof>0.){float k=smoothstep(focus*1.25,focus*4.,I.z<=.01?200.:I.z)*dof;c=mix(c,texture2D(tD,vUv).rgb,k);ed*=1.-k*.85;}
   c=mix(c,ink,ed);
   c+=(texture2D(tB,vUv).rgb+texture2D(tB2,vUv).rgb*.8)*bloom;
   c*=exposure*tint;float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);c=max(c,0.);
   c=c/(1.+max(0.,max(c.r,max(c.g,c.b))-.8)*.62);
   vec3 s=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));
   s=mix(s,s*s*(3.-2.*s),.28);
   vec2 fp=mat2(.707,.707,-.707,.707)*(vUv/px)/5.;float dt=length(fract(fp)-.5);float sl=dot(s,vec3(.3,.6,.1));
   s*=1.-.06*smoothstep(.34,.30,dt)*smoothstep(.45,.2,sl)*smoothstep(.03,.12,sl);
   vec2 q=vUv-.5;s*=1.-vig*dot(q,q)*1.3;
   if(speed>0.){float an=atan(q.y,q.x);float rr=length(q*vec2(1.6,1.));float ln=fract(sin(floor(an*38.)*12.98+floor(time*18.)*3.1)*4375.5);s=mix(s,vec3(1.,.98,.9),speed*step(.72,ln)*smoothstep(.42+.25*ln,.95,rr));}
   s*=1.-dark;s=mix(s,vec3(1.),flash);gl_FragColor=vec4(s,1.);}`,
   {tC:{value:null},tI:{value:null},tB:{value:null},tB2:{value:null},tD:{value:null},px:{value:new THREE.Vector2()},time:U.time,thick:{value:1},...this.g});
 }
 size(w,h,samples){for(const k of ['rt','b1','b2','c1','c2','d1','d2'])this[k]?.dispose();
  const H=THREE.HalfFloatType,o={type:H,depthBuffer:false};this.w=w;this.h=h;
  this.rt=new THREE.WebGLRenderTarget(w,h,{count:2,type:H,samples});this.rt.textures[1].minFilter=this.rt.textures[1].magFilter=THREE.NearestFilter;
  const t=(k)=>new THREE.WebGLRenderTarget(Math.max(2,w/k|0),Math.max(2,h/k|0),o);this.b1=t(4);this.b2=t(4);this.c1=t(12);this.c2=t(12);this.d1=t(3);this.d2=t(3);
  this.final.uniforms.thick.value=Math.max(.6,h/1080*.95)}
 pass(m,to){this.q.material=m;this.r.setRenderTarget(to);this.r.render(this.scene,this.cam)}
 blurs(a,b,n){const u=this.blur.uniforms;for(let i=0;i<n;i++){u.t.value=a.texture;u.d.value.set(1/a.width,0);this.pass(this.blur,b);u.t.value=b.texture;u.d.value.set(0,1/a.height);this.pass(this.blur,a)}}
 render(scene,cam,out=null){const r=this.r;r.setRenderTarget(this.rt);r.render(scene,cam);
  r.shadowMap.autoUpdate=false;const B=this.bright.uniforms,F=this.final.uniforms,[C,I]=this.rt.textures;
  B.t.value=C;B.px.value.set(1/this.w,1/this.h);B.th.value=1.05;this.pass(this.bright,this.b1);this.blurs(this.b1,this.b2,1);
  B.t.value=this.b1.texture;B.px.value.set(1/this.b1.width,1/this.b1.height);B.th.value=0;this.pass(this.bright,this.c1);this.blurs(this.c1,this.c2,2);
  if(F.dof.value>0){B.t.value=C;B.px.value.set(1/this.w,1/this.h);B.th.value=0;this.pass(this.bright,this.d1);this.blurs(this.d1,this.d2,2);F.tD.value=this.d1.texture}
  F.tC.value=C;F.tI.value=I;F.tB.value=this.b1.texture;F.tB2.value=this.c1.texture;F.px.value.set(1/this.w,1/this.h);this.pass(this.final,out);r.shadowMap.autoUpdate=true}
}
