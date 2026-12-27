// Quà sinh nhật: chiếu một lần khi mở game lần đầu. Cả xóm nhìn thẳng vào ống kính, vì người đang xem chính là nhân vật chính.
import * as THREE from 'three';
import {Geo,toon,canvasTex} from './gfx.js';
import {buildChar} from './chars.js';
import {Animator,cl,mix,S} from './anim.js';
import {KEEPERS} from './roster.js';
import {byId} from './skins.js';
import {isTouch} from './touch.js';
/** Sửa ở đây rồi chạy `node build.mjs`. Để trống thì hiện "Người xinh đẹp nhất". */
export const GIFT={
 ten:'',
 loi:'Chúc người thương tuổi mới cười thật nhiều, ăn ngon, ngủ kỹ, và ngày nào cũng xinh như hôm nay.',
 tu:'',
 ...__QUA__};
const V=THREE.Vector3,PI=Math.PI,R=Math.random,rnd=(a,b)=>a+R()*(b-a);
const CAST=[['khoa',-3.05,-.55],['ti',-2.05,-.3],['loan',-1.05,-.35],['bay',0,-.95],['trinh',1.05,-.35],['nam',2.05,-.3],['map',3.15,-.55],['linh.2',-3.6,-1.85],['son.1',-2.55,-1.75],['cuong.2',-1.55,-1.85],['hung',-.52,-2.0],['gk1',.55,-2.0],['ut.1',1.55,-1.8],['gk2',2.6,-1.85]];
const HUSH=[[.5,'ti',`Suỵt! ${GIFT.ten||'Người đẹp'} tới rồi, im hết coi!`],[2.7,'hung','Ai đạp chân tao vậy?'],[4.4,'loan','Chuẩn bị nha… một… hai…']];
const WISH=[['ti','Tuổi mới thêm xinh nha! Mà thôi khỏi, xinh vậy là kịch trần rồi!'],['loan','Chợ này tao bán đủ thứ, riêng nụ cười đó là không ai trả nổi giá.'],['khoa','Theo tính toán của tớ, xác suất gặp người xinh hơn là… không phẩy không.'],['bay','…Đứng gần người đẹp, đá tan hết trơn.'],['trinh','Mưa phượng hôm nay chỉ rơi cho một người thôi đó!'],['nam','Ông đá phủi bảy mươi năm, chưa thấy ai làm cả xóm ngẩn ngơ vậy.'],['map','Bánh kem tao canh từ sáng tới giờ. Mới ăn thử có ba miếng hà!']];
const COLS=['#ff5a7a','#ffd23e','#5ad8ff','#7dff8a','#ff9af0','#ffb05a','#ffffff'],SING=3.1;

export function makeGift(X){const{html,scene,fx,post,A,AU,thumbs,app}=X;let G=null;
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 function props(){const g=new Geo(),N=new THREE.Group(),Z=.75;
  // bàn và bánh ba tầng
  g.cyl('#8a5430',0,.33,Z,.09,.66,12);g.cyl('#6a3a20',0,.03,Z,.34,.06,20);g.cyl('#fff6ea',0,.69,Z,.62,.06,36);g.cyl('#f6d9e2',0,.62,Z,.61,.1,36);for(let i=0;i<18;i++){const a=i/18*PI*2;g.sph('#fff6ea',Math.sin(a)*.6,.585,Z+Math.cos(a)*.6,.095,.07,.05,0,8)}
  const T=[[.72,.43,.2,'#ff9ab8','#fff6ea'],[.92,.31,.18,'#fff3e0','#ff7a9a'],[1.1,.19,.16,'#ff9ab8','#fff6ea']];for(const[y,r,h,c,d]of T){g.cyl(c,0,y+h/2,Z,r,h,36);const n=Math.round(r*46);for(let i=0;i<n;i++){const a=i/n*PI*2,s=Math.sin(a),k=Math.cos(a);g.sph(d,s*r,y+h,Z+k*r,.03,.026,.03,0,11);g.sph(d,s*r,y+.012,Z+k*r,.026,.022,.026,0,10);if(i%3===0)g.sph(d,s*(r+.004),y+h-.055-.02*(i%2),Z+k*(r+.004),.02,.04,.014,0,10)}for(let i=0;i<n/3;i++){const a=(i+.5)/(n/3)*PI*2;g.sph(COLS[i%6],Math.sin(a)*(r+.004),y+h*.42,Z+Math.cos(a)*(r+.004),.018,.018,.012,0,9)}}
  for(let i=0;i<7;i++){const a=i/7*PI*2+.3;g.sph('#e8203a',Math.sin(a)*.37,.95,Z+Math.cos(a)*.37,.034,.042,.034,0,9);g.cone('#3aa050',Math.sin(a)*.37,.99,Z+Math.cos(a)*.37,.022,.02,6)}
  const fl=[];for(let i=0;i<5;i++){const x=(i-2)*.066,z=Z+(i%2?.045:-.035);for(let q=0;q<4;q++)g.cyl(q%2?'#ffffff':['#5ad8ff','#ffd23e','#ff5a7a','#7dff8a','#c9a0ff'][i],x,1.275+q*.03,z,.0115,.03,8);g.cyl('#2a1a1a',x,1.4,z,.003,.02,5);const f=new Geo();f.sph('#ff9a2a',0,.03,0,.016,.036,.016,1.5,8);f.sph('#fff2b0',0,.022,0,.009,.02,.009,2,8);const m=f.mesh(93);m.castShadow=false;m.position.set(x,1.41,z);N.add(m);fl.push(m)}
  // quà dưới bàn và hai cọc băng rôn
  for(const[x,z,w,h,c,d]of[[-.75,1.0,.36,.3,'#2f8fe0','#ffd23e'],[-1.15,.7,.28,.24,'#ff5a7a','#ffffff'],[.78,.95,.32,.36,'#4fb86a','#ff5a7a'],[1.16,.75,.3,.22,'#ffd23e','#c9281e']]){g.box(c,x,h/2,z,w,h,w,.3*x);g.box(d,x,h/2,z,w*1.02,h*1.01,w*.16,.3*x);g.box(d,x,h/2,z,w*.16,h*1.01,w*1.02,.3*x);for(const s of[-1,1])g.torus(d,x+s*.05,h+.04,z,.05,.25,0,.3,s*.5)}
  for(const s of[-1,1]){g.cyl('#c98a4a',s*4.05,1.75,-2.7,.05,3.5,10);g.sph('#ffd23e',s*4.05,3.54,-2.7,.09)}
  N.add(g.mesh(92));
  const ban=new THREE.Mesh(new THREE.PlaneGeometry(7.9,1.15,24,1),toon({id:94,rim:0,paint:.2,key:'gban',side:THREE.DoubleSide,map:canvasTex(2048,298,(x,w,h)=>{x.fillStyle='#d3261c';x.fillRect(0,0,w,h);x.strokeStyle='#ffd735';x.lineWidth=14;x.strokeRect(16,16,w-32,h-32);x.font='400 158px Bungee';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=22;x.strokeStyle='#22100f';x.strokeText('CHÚC MỪNG SINH NHẬT',w/2,h/2+12,w-150);x.fillStyle='#ffd735';x.fillText('CHÚC MỪNG SINH NHẬT',w/2,h/2+12,w-150)})}));{const P=ban.geometry.attributes.position;for(let i=0;i<P.count;i++){const u=P.getX(i)/3.95;P.setY(i,P.getY(i)-.22*(1-u*u));P.setZ(i,.05*Math.sin(u*9))}ban.geometry.computeVertexNormals()}ban.position.set(0,3.05,-2.7);ban.castShadow=true;N.add(ban);
  const bl=[];for(const s of[-1,1])for(let i=0;i<7;i++){const b=new Geo(),c=COLS[(i+(s>0?3:0))%6];b.sph(c,0,0,0,.2,.25,.2,0,16);b.cone(c,0,-.26,0,.035,.05,8);b.tube('#f4eee0',[[0,-.28,0],[.03,-.7,0],[-.02,-1.1,0]],.005,8,4);const m=b.mesh(95+i%3);m.position.set(s*(3.75+(i%3)*.32),2.15+(i*.37)%1.15,-2.2+(i%2)*.5);m.userData={y:m.position.y,k:R()*6};N.add(m);bl.push(m)}
  return{N,fl,bl}}
 function start(done){const C=CAST.map(([id,x,z],i)=>{const d=KEEPERS.find(k=>k.id===id)||byId(id),c=buildChar(d),a=new Animator(c);scene.add(c.group);return{id:id.split('.')[0],d,c,a,pos:new V(x,0,z),yaw:0,t:R()*3,n:'shh',w:5.6+R()*1.6,vy:0,i}});
  const p=props();scene.add(p.N);G={C,...p,done,ph:'door',t:0,k:0,say:-1,dark:1,fw:0,cp:new V(0,1.6,8),cl:new V(0,1.3,-.8),fov:36,first:true,ember:0};X.ball.visible=false;app.mode='gift';app.t=0;AU.setMusic(null);AU.crowdBase(.02);
  html('gift','<div class="door"><p>Có người gửi cho bạn một món quà…</p><div class="press">'+(isTouch()?'CHẠM':'BẤM PHÍM BẤT KỲ')+' ĐỂ MỞ</div></div>');step(1/60)}
 const go=ph=>{G.ph=ph;G.t=0;G.k=0;G.say=-1};
 const cap=(id,t)=>{const q=G.C.find(c=>c.id===id);html('gift',`<div class="cap"><img src="${thumbs[q.d.id]}"><div><b>${q.d.name}</b><p>${t}</p></div></div>`);A.ui();G.sp=q};
 const all=(f)=>G.C.forEach(f);
 function firework(){const x=rnd(-7.5,7.5),y=rnd(4.6,7.6),z=rnd(-7,-4),c=[COLS[R()*6|0],COLS[R()*7|0]];const p=new V(x,y,z);fx.burst('dot',p,44,6.2,{cols:c,s:.36,s1:.1,life:1.5,drag:1.5,g:1.7,br:2.4});fx.burst('star',p,10,3.4,{cols:c,s:.34,life:.9,drag:1.2,br:1.8});A.pop();post.g.flash.value=Math.max(post.g.flash.value,.06)}
 function step(dt){if(!G)return;const g=G;g.t+=dt;const t=g.t,ph=g.ph;
  if(ph==='door')g.dark=1;
  if(ph==='hush'){g.dark=mix(g.dark,.91,1-Math.exp(-dt*2));HUSH.forEach((h,i)=>{if(t>h[0]&&g.say<i){g.say=i;cap(h[1],h[2])}});if(t>6.1){go('boom');html('gift','');g.dark=0;post.g.flash.value=.9;A.boom();A.cheer(1.4);A.fire();X.big('BẤT NGỜ CHƯA!','',2.6);for(let i=0;i<2;i++)fx.confetti(10,7);for(const s of[-1,1])fx.burst('conf',new V(s*3.4,.6,.6),60,8,{cols:COLS,s:.14,up:6,dx:-s*2,g:5,drag:.8,life:3});all(c=>{c.n='cheer';c.t=R()*2});app.excite=1}}
  if(ph==='boom'){all(c=>{if(c.pos.y<=0&&R()<dt*3)c.vy=rnd(2.4,3.4)});if(t>3.6){go('sing');AU.birthday();all(c=>c.n='clap')}}
  if(ph==='sing'){const i=Math.floor((t-1.8)/SING);if(i>=0&&i<WISH.length&&i!==g.say){g.say=i;cap(...WISH[i]);g.cut=true;const q=g.sp;all(c=>{if(c.n!=='clap'){c.n='clap'}});q.n={ti:'cheer',loan:'sassy',khoa:'think',bay:'cool',trinh:'wave',nam:'dep',map:'belly'}[q.id];q.t=0;if(q.id==='trinh')for(let k=0;k<70;k++)fx.add('petal',rnd(-3,4),rnd(2.6,5),rnd(-2.5,2),{col:R()<.6?'#ff3b2a':'#ff8a4a',s:.13,vy:-.7,vx:rnd(-.5,.5),life:4,vrot:4,drag:.1})}
   if(i>=WISH.length){go('wish');g.cut=true;all(c=>{c.n='clap';c.t=R()*3});html('gift','<div class="ask"><p>Nhắm mắt lại, ước một điều…</p><div class="press">'+(isTouch()?'CHẠM':'BẤM PHÍM CÁCH')+' ĐỂ THỔI NẾN</div></div>')}}
  if(ph==='wish'){g.dark=mix(g.dark,.3,1-Math.exp(-dt*2));if(t>25)key('Space')}
  if(ph==='blow'){const n=Math.min(5,Math.floor((t-.25)/.17)+1);for(;g.k<n;g.k++){const f=g.fl[g.k];f.visible=false;for(let i=0;i<5;i++)fx.add('smoke',f.position.x+rnd(-.01,.01),f.position.y+.03,f.position.z,{s:.03,s1:.13,vy:rnd(.2,.42),vx:rnd(-.05,.05),life:1.3,col:'#e9e4f0',a:.55})}g.dark=mix(g.dark,g.k>=5?.62:.3,1-Math.exp(-dt*4));if(t>2.1){go('fin');g.cut=true;g.dark=0;A.cheer(1.4);AU.birthday(1);all(c=>{c.n=c.d.cel==='zen'?'cheer':['cheer',c.d.cel,'cheer'][c.i%3];c.t=R()*2});fx.confetti(12,8);app.excite=1.2;
    html('gift',`<div class="fin"><small>Chúc mừng sinh nhật${GIFT.ten?' người xinh đẹp nhất':''}</small><h1>${esc(GIFT.ten||'Người xinh đẹp nhất')}</h1><p>${esc(GIFT.loi)}</p>${GIFT.tu?`<i>${esc(GIFT.tu)}</i>`:''}</div><div class="press gp">${isTouch()?'CHẠM':'BẤM PHÍM BẤT KỲ'} ĐỂ VÀO GAME</div>`)}}
  if(ph==='fin'){g.fw-=dt;if(g.fw<=0){g.fw=rnd(.22,.75);firework();if(R()<.3)firework()}if(R()<dt*.35)fx.confetti(11,7);all(c=>{if(c.pos.y<=0&&R()<dt*.5)c.vy=rnd(2.2,3)})}
  // nhân vật
  for(const c of g.C){c.t+=dt;if(c.vy||c.pos.y>0){c.pos.y+=c.vy*dt;c.vy-=11*dt;if(c.pos.y<=0){c.pos.y=0;c.vy=0}}c.yaw=Math.atan2(g.cp.x*.5-c.pos.x,g.cp.z+3-c.pos.z)*.7;c.a.update(dt,{pos:c.pos,yaw:c.yaw,vel:new V,act:{n:c.n,t:c.t,m:1,w:6.5},look:g.ph==='blow'?new V(0,1.3,.75):g.cp,air:c.pos.y>.04})}
  const T=X.U.time.value;g.fl.forEach((f,i)=>{const k=g.ph==='blow'&&g.t<.25?.6:1;f.scale.set(1,k*(1+.16*Math.sin(T*17+i*2)),1);f.rotation.z=(g.ph==='blow'?.7:.12)*Math.sin(T*9+i)});g.bl.forEach(b=>{b.position.y=b.userData.y+.07*Math.sin(T*1.3+b.userData.k);b.rotation.z=.08*Math.sin(T+b.userData.k)});
  app.excite=Math.max(0,(app.excite||0)-dt*.12);X.U.excite.value=Math.min(1,app.excite+(ph==='sing'?.25:0));AU.crowdBase(ph==='door'||ph==='hush'?.02:.12+X.U.excite.value*.3);post.g.dark.value=g.dark}
 /** đặt máy quay; trả về góc nhìn */
 function cam(dt,p,l){const g=G,t=g.t,D=post.g;let P=[0,1.7,7.2],L=[0,1.62,-1],f=38,k=3.2;D.dof.value=0;
  if(g.ph==='door'||g.ph==='hush'){P=[-.6+t*.12,1.5,6.6-t*.28];L=[0,1.35,-.8];f=36}
  if(g.ph==='boom'){P=[0,1.95,7.4+t*.12];L=[0,1.95,-1.2];f=40;k=9}
  if(g.ph==='sing'){if(g.say<0){P=[2.6-t,1.8,6.2];L=[0,1.6,-1]}else{const c=g.sp,h=c.d.h,u=t-1.8-g.say*SING;const s=c.pos.x>0?-1:1;P=[c.pos.x+s*(.5-.12*u),1.42*h+.08,c.pos.z+2.35-.1*u];L=[c.pos.x+s*.06,1.3*h+(c.id==='map'?.03:0),c.pos.z];f=36;D.dof.value=.9;D.focus.value=2.3}}
  if(g.ph==='wish'||g.ph==='blow'){P=[.22*Math.sin(t*.4),1.62,2.75-Math.min(.35,t*.05)];L=[0,1.28,.4];f=36;D.dof.value=.75;D.focus.value=2.4}
  if(g.ph==='fin'){const a=.28*Math.sin(t*.16);P=[Math.sin(a)*8.6,1.35+.15*Math.sin(t*.2),Math.cos(a)*8.6-.6];L=[0,2.9,-1.6];f=46;k=2.4}
  const v=new V(...P),w=new V(...L);if(g.first||g.cut){g.cp.copy(v);g.cl.copy(w);g.fov=f;g.first=g.cut=false}else{const e=1-Math.exp(-dt*k);g.cp.lerp(v,e);g.cl.lerp(w,e);g.fov=mix(g.fov,f,e)}p.copy(g.cp);l.copy(g.cl);return g.fov}
 function key(c){if(!G)return;if(c==='Escape')return end();const g=G;if(g.ph==='door'&&g.t>.3){html('gift','<div class="skip"><kbd>Esc</kbd> bỏ qua</div>');go('hush');A.drum(1);return}if(g.ph==='wish'&&g.t>.6){html('gift','');go('blow');A.blow();return}if(g.ph==='fin'&&g.t>2.5)end()}
 function end(){const g=G;if(!g)return;G=null;AU.birthday(-1);for(const c of g.C){scene.remove(c.c.group);c.c.dispose()}scene.remove(g.N);g.N.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});post.g.dark.value=0;post.g.dof.value=0;fx.clear();X.U.excite.value=0;app.excite=0;g.done()}
 return{start,step,cam,key,end,get on(){return!!G},get ph(){return G?.ph},jump(p){html('gift','');go(p);G.cut=true;G.dark=0}}}
