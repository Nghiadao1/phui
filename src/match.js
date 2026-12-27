import * as THREE from 'three';
import {buildChar} from './chars.js';
import {Animator,cl,mix,S,angd} from './anim.js';
import {KEEPERS,NF} from './roster.js';
import {GW,GD} from './courts.js';
import {U} from './gfx.js';
const V=THREE.Vector3,PI=Math.PI,R=.115,G=11.5,rand=(a,b)=>a+Math.random()*(b-a),hyp=Math.hypot;
export const BALL_R=R;
export const DIFF=[{n:'Dễ',react:.55,spd:.86,err:1.7,tack:.5,trick:.12,gk:.62,think:.5},{n:'Vừa',react:.34,spd:.93,err:1.12,tack:.85,trick:.27,gk:.84,think:.34},{n:'Khó',react:.16,spd:1.04,err:.6,tack:1.7,trick:.5,gk:.97,think:.18}];
// ball(t)->[x,y,z] theo hệ người chơi; mv(t)->[tiến,ngang]
export const TRICKS={
 stepover:{n:'ĐẢO CHÂN',pts:13,dur:.62,ev:[.08,.62],ball:t=>[0,R,.46+.05*Math.sin(t*10)],mv:()=>[.62,0],boost:.7},
 nutmeg:{n:'XÂU KIM',pts:30,dur:.42,ev:[.05,.6],free:.13},
 elastico:{n:'RẮN LƯỢN',pts:18,dur:.42,ev:[.06,.55],ball:t=>[t<.2?-.32*S(0,.2,t):mix(-.32,.34,S(.2,.32,t)),R,.46],mv:t=>[.7,t<.2?-.35:1.25],boost:.6},
 drag:{n:'KÉO GẦM GIÀY',pts:11,dur:.5,ev:[.05,.55],ball:t=>[-.04,R,mix(.5,.16,S(.08,.34,t))],mv:t=>[t<.38?-.75:-.1,0]},
 rainbow:{n:'GẮP BÓNG QUA ĐẦU',pts:28,dur:.62,ev:[.1,.95],free:.35,ball:t=>t<.2?[-.03,R,mix(.42,.05,S(0,.2,t))]:[0,mix(R,.62,S(.2,.35,t)),mix(.05,-.36,S(.2,.35,t))],mv:()=>[.8,0]},
 roulette:{n:'XOAY COMPA',pts:20,dur:.66,ev:[.04,.68],spin:1,mv:t=>[.6,.75*Math.sin(t/.66*PI)],boost:.5},
 heel:{n:'ĐÁNH GÓT',pts:14,dur:.44,ev:[.05,.3],tc:.2},
 sombrero:{n:'HẤT BÓNG',pts:20,dur:.42,ev:[.08,.7],free:.24,ball:t=>[-.04,mix(R,.5,S(.12,.24,t)),.46],mv:()=>[.6,0]}};
/** kỹ thuật tủ của từng người: chạm nút Kỹ thuật trên điện thoại */
export const SIG={ti:'nutmeg',hung:'nutmeg',loan:'elastico',cuong:'stepover',bay:'drag',trinh:'roulette',khoa:'stepover',son:'elastico',ut:'rainbow',map:'drag',linh:'sombrero',nam:'roulette'};
const v1=new V,v2=new V,v3=new V;
export class Player{constructor(def,team,gk,i){this.def=def;this.team=team;this.gk=gk;this.i=i;this.ch=buildChar(def,team);this.an=new Animator(this.ch);this.pos=new V;this.vel=new V;this.yaw=0;this.want=new V;this.sprint=false;this.stam=1;this.act=null;this.stun=0;this.cd=0;this.boost=0;this.think=rand(0,.3);this.run=null;this.sprW=0;this.st=def.st;this.dir=team?-1:1;this.ctl=null;this.charge=0;this.tgt=new V;this.vy=0}
 get h(){return 1.8*this.def.h}
 play(n,dur,o={}){this.act={n,t:0,dur,m:1,...o};return this.act}
 maxSpd(d){return(4.75+this.st.spd*.17)*(this.ctl?1:d.spd)*(this.sprint&&this.stam>.02?1.27:1)*(this.boost>0?1.18:1)}
 face(x,z,dt,k=11){if(x*x+z*z<1e-4)return;const a=Math.atan2(x,z);this.yaw+=angd(this.yaw,a)*(1-Math.exp(-dt*k))}}
export class Match{
 constructor(o){Object.assign(this,o);// court, teams:[defs,defs], diff, humans:[{team,input}], emit, fx, mode, len: số giây mỗi hiệp
  this.d=DIFF[o.diff];this.dims={L:this.court.L/2,W:this.court.W/2};this.group=new THREE.Group();this.players=[];
  this.teams.forEach((T,t)=>{T.forEach((d,i)=>this.players.push(new Player(d,t,false,i)));this.players.push(new Player(KEEPERS[t],t,true,NF))});this.players.forEach(p=>this.group.add(p.ch.group));
  this.score=[0,0];this.half=1;this.len=this.mode==='train'?Infinity:this.len||120;this.clock=this.len;this.fire=[0,0];this.help=[0,0];this.rush=[0,0];/* gọi hỗ trợ, thủ môn lao ra: hiệu lực tới giây nào */this.chain=[{n:0,t:0,last:''},{n:0,t:0,last:''}];this.time=0;this.ts=1;this.state='intro';this.st=0;this.excite=0;
  this.b={p:new V(0,R,0),v:new V,spin:new V,q:new THREE.Quaternion,own:null,last:null,lockP:null,lock:0,air:false,script:null,shot:null,prev:new V(0,R,0)};
  this.rec=[];this.stat={shots:[0,0],tricks:[0,0],best:['',0],pass:[0,0],save:[0,0],poss:[0,0]};this.kickTeam=this.mode==='train'||Math.random()<.5?0:1;this.kick1=this.kickTeam;this.setup(this.kickTeam);this.touch={t:0,who:null};this.lastGoal=null}
 T(t,gk=false){return this.players.filter(p=>p.team===t&&(gk||!p.gk))}
 GK(t){return this.players.find(p=>p.team===t&&p.gk)}
 setup(k){const D=this.dims,kx=D.L/14;this.kt=0;this.b.inGoal=false;this.players.forEach(p=>{const s=-p.dir;p.vel.set(0,0,0);p.act=null;p.stun=0;p.cd=0;p.plan=null;p.run=null;p.charge=0;p.pos.y=0;p.vy=0;p.tt=9;p.tau=0;p.tw=0;p.ta=undefined;p.an.first=true;p.yaw=p.dir>0?PI/2:-PI/2;
   if(p.gk)p.pos.set(s*(D.L-.7),0,0);else{const a=p.team===k;p.pos.set(...(a?[[s*.62,0,0],[s*3.4*kx,0,-D.W*.52],[s*3.8*kx,0,D.W*.52],[s*6.6*kx,0,.6]]:[[s*3.3*kx,0,0],[s*5.2*kx,0,-D.W*.46],[s*5.6*kx,0,D.W*.46],[s*8*kx,0,-.6]])[p.i])}});
  const b=this.b,c=this.T(k)[0];Object.assign(b,{own:c,last:c,lock:0,script:null,shot:null,held:false,hl:null,hv:null});b.p.set(p0(c),R,0);b.v.set(0,0,0);b.prev.copy(b.p);this.fx.tp.length=0;this.assign(true)}
 // ---- điều khiển người chơi
 assign(force){if(this.lock){/* mỗi người giữ một cầu thủ suốt trận */for(const h of this.humans)if(!h.p){const T=this.T(h.team),p=T.find(q=>q.def.id===h.pick&&!q.ctl)||T.find(q=>!q.ctl);if(p)this.sw(h,p)}return}for(const h of this.humans){const T=this.T(h.team);const taken=p=>this.humans.some(o=>o!==h&&o.p===p);const b=this.b;let w=null;if(b.own&&b.own.team===h.team&&!b.own.gk&&!taken(b.own))w=b.own;else if(b.passTo&&b.passTo.team===h.team&&!b.own&&!taken(b.passTo)&&!b.ret)w=b.passTo;else if(force||!h.p)w=T.filter(p=>!taken(p)).sort((a,c)=>a.pos.distanceToSquared(b.p)-c.pos.distanceToSquared(b.p))[0];else if(this.b.own?.team!==h.team&&h.p.pos.distanceTo(b.p)>7&&(h.swT||0)<=0){w=T.filter(p=>!taken(p)).sort((a,c)=>a.pos.distanceToSquared(b.p)-c.pos.distanceToSquared(b.p))[0];h.swT=.8}
   if(w&&w!==h.p)this.sw(h,w)}}
 sw(h,p){if(this.mode==='train'&&h.p)return;if(h.p){h.p.ctl=null;h.p.charge=0}h.p=p;p.ctl=h;p.sprint=false;this.emit('switch',{p})}
 human(h,dt){h.swT=(h.swT||0)-dt;const p=h.p,i=h.input;if(!p)return;p.sprint=i.sprint&&hyp(i.x,i.z)>.1;p.want.set(i.x,0,i.z);const has=this.b.own===p;
  if(i.cmd){h.cb=i.cmd;h.ct=.45}else if(h.ct>0)h.ct-=dt;
  if(p.stun>0||this.state!=='play')return;this.meet(h,p,i);const busy=p.act&&!p.act.soft;
  if(h.cb&&this.order(h,p,i,has,busy))return;if(i.jock&&!has&&!busy)this.jockey(p,i);
  if(has&&!busy){const m=hyp(i.x,i.z);
   if(i.hit.special&&this.fire[p.team]>=100){this.startSpecial(p);return}
   if(i.hit.trick){this.trick(p,this.pickTrick(p,i));return}
   if(i.hit.wall){this.oneTwo(p,i.x,i.z);return}
   if(i.held.pass)p.pc=(p.pc||0)+dt;if(i.rel.pass){this.pass(p,m>.2?i.x:0,m>.2?i.z:0,{lob:p.pc>.28});p.pc=0;return}
   if(i.held.shoot)p.charge=Math.min(1,p.charge+dt/.75);if(i.rel.shoot&&p.charge>0){this.shoot(p,p.charge,i.z);p.charge=0}}
  else if(!has){p.charge=0;p.pc=0;const b=this.b;const mine=b.own&&b.own.team===p.team;
   if(i.hit.shoot&&!busy){if(i.tp)h.ab=.45;/* điện thoại: nút Sút không bao giờ thành tắc bóng, bấm sớm thì chờ bóng tới tầm */else if(!b.own&&this.tryAerial(p,i.z)){}else if(!mine)this.tackle(p)}
   if(h.ab>0){h.ab-=dt;if(b.own||!busy&&this.tryAerial(p,i.z))h.ab=0}if(i.tp&&i.rel.shoot&&!b.own&&!busy){h.cb='snap';h.ct=.5}
   if(i.hit.pass&&!mine&&this.mode==='train')this.call=1;else if(i.hit.pass&&!mine)this.change(h,p);
   if(i.hit.pass&&mine&&!b.own.ctl)b.own.want2pass=p}}
 /** lệnh từ cụm nút điện thoại. Bấm sớm khi bóng chưa tới chân hoặc chưa xong động tác thì giữ lại một nhịp rồi mới bỏ */
 order(h,p,i,has,busy){if(!(h.ct>0)){h.cb='';return false}const c=h.cb,b=this.b,m=hyp(i.x,i.z)>.2,x=m?i.x:0,z=m?i.z:0,mine=b.own&&b.own.team===p.team,ok=()=>{h.cb='';h.ct=0;p.charge=0;p.pc=0;return true},ping=q=>{if(q)this.fx.burst('star',v1.copy(q.pos).setY(q.h+.25),5,1.4,{col:'#7df0ff',s:.2,life:.5,up:1,g:3})};
  if(c==='thru2'&&p.act?.thru&&!p.act.fd){p.act.thru.hop=true;return ok()}
  if(c==='second'||c==='rush'){if(mine)return ok();if(c==='second'){this.help[p.team]=this.time+4.5;ping(this.T(p.team).filter(q=>q!==p&&!q.ctl&&q.stun<=0).sort((a,d)=>a.pos.distanceTo(b.p)-d.pos.distanceTo(b.p))[1])}else{this.rush[p.team]=this.time+2.6;ping(this.GK(p.team))}return ok()}
  if(c==='call'){if(this.mode==='train'){if(!has)this.call=1}else if(mine&&!has&&!b.own.ctl)b.own.want2pass=p;return ok()}
  if(c==='switch'){if(!has)this.change(h,p);return ok()}
  if(busy)return false;
  if(!has){if(c==='clear')return this.clear(p,i)&&ok();if(c==='poke'||c==='hard'||c==='slide'){if(!mine)this.tackle(p,c);return ok()}if(mine||b.own)return ok();return false}
  const ch=p.charge;ok();
  if(c==='pass')this.pass(p,x,z);else if(c==='lob')this.pass(p,x,z,{lob:true});else if(c==='give')this.oneTwo(p,i.x,i.z);else if(c==='flatL'||c==='flatR')this.pass(p,m?x:c==='flatL'?-1:1,z,{flat:true,arr:8.5});
  else if(c==='thru'||c==='thru2'||c==='thrulob')this.pass(p,m?x:p.dir,z,{run:true,arr:4.2,lob:c==='thrulob',hop:c==='thru2',tc:c==='thru'?.24:.14,thru:1});
  else if(c==='snap')this.shoot(p,.4,i.z);else if(c==='fin'||c==='chip'||c==='pow')this.shoot(p,Math.max(ch,.45),i.z,{k:c});else if(c==='fake')this.fake(p);
  else if(c==='skill')this.trick(p,SIG[p.def.base||p.def.id]||'stepover');else if(c.startsWith('sk:')){if(Math.abs(i.z)>.25)p.ts=i.z;this.trick(p,c.slice(3))}
  else if(c==='special'){if(this.fire[p.team]>=100)this.startSpecial(p)}else if(c==='clear')this.clear(p,i);else return false;return true}
 change(h,p){if(this.mode==='train'||this.lock)return;const b=this.b,T=this.T(p.team).filter(q=>q!==p&&!this.humans.some(o=>o!==h&&o.p===q)).sort((a,c)=>a.pos.distanceTo(b.p)-c.pos.distanceTo(b.p));if(T[0]){this.sw(h,T[0]);h.swT=1.2}}
 /** giữ nút khi mất bóng: tự áp sát, đứng chắn giữa bóng và gôn nhà; cần gạt vẫn lái thêm được */
 jockey(p,i){const b=this.b,o=b.own;if(o&&o.team===p.team)return;let d;if(!o){const q=this.intercept(p);d=p.pos.distanceTo(q);this.go(p,q,1)}else{d=p.pos.distanceTo(o.pos);v1.set(-p.dir*this.dims.L-o.pos.x,0,-o.pos.z).normalize();v2.copy(o.pos).addScaledVector(o.vel,.25).addScaledVector(v1,d>3?1.4:.95);this.go(p,v2,1)}
  if(hyp(i.x,i.z)>.2){p.want.x=mix(p.want.x,i.x,.35);p.want.z=mix(p.want.z,i.z,.35)}p.sprint=d>2.2;if(d<2.8)p.face(b.p.x-p.pos.x,b.p.z-p.pos.z,this.dt,12)}
 /** người chơi là người nhận: tự nhích tới đón bóng. Cần gạt còn giữ nguyên từ lúc bấm chuyền thì chưa tính là lái người mới, gạt sang hướng khác mới tính */
 meet(h,p,i){const b=this.b;if(b.own||b.passTo!==p||b.shot||p.act&&!p.act.soft)return;const m=hyp(i.x,i.z),q=this.intercept(p),x=q.x-p.pos.x,z=q.z-p.pos.z,d=hyp(x,z);if(h.mk!==b.at){h.mk=b.at;h.kx=i.x;h.kz=i.z}if(d<.08||b.last===p&&m>.15)return;const c=m>.15?(x*i.x+z*i.z)/(d*m):1,w=m<=.15||b.last!==p&&hyp(i.x-h.kx,i.z-h.kz)<.6?1:c>.2?.85:c>-.5?.6:.35,k=Math.min(1,d/.45)/d;p.want.set(mix(i.x,x*k,w),0,mix(i.z,z*k,w));if(d>1.8&&w>.5)p.sprint=true}
 pickTrick(p,i){const f=i.x*p.dir,s=Math.abs(i.z),m=hyp(i.x,i.z);const sp=i.sprint;if(m<.25)return sp?'sombrero':'stepover';if(s>Math.abs(f)*1.2){p.ts=i.z;return sp?'roulette':'elastico'}if(f<0)return sp?'heel':'drag';return sp?'rainbow':'nutmeg'}
 // ---- kỹ thuật
 near(p,r,front){let best=null,bd=r;for(const q of this.players){if(q.team===p.team||q.stun>0)continue;const d=q.pos.distanceTo(p.pos);if(d<bd&&(!front||Math.abs(angd(p.yaw,Math.atan2(q.pos.x-p.pos.x,q.pos.z-p.pos.z)))<front)){best=q;bd=d}}return best}
 trick(p,k){const t=TRICKS[k],b=this.b;if(p.cd>0&&!p.ctl)return;if(b.own!==p)return;const opp=this.near(p,2.7,1.25);
  if(k==='nutmeg'){if(!opp||opp.gk||opp.pos.distanceTo(p.pos)>2.4)return this.trick(p,'stepover');const a=Math.atan2(opp.pos.x-p.pos.x,opp.pos.z-p.pos.z);p.yaw=a;p.nv=opp}
  if(k==='drag'){}if(k==='heel'){const m=this.bestMate(p,-p.dir,0,true);if(!m)return this.trick(p,'drag');p.hm=m}
  const side=p.ts||(Math.random()<.5?-1:1);const lat=Math.cos(p.yaw)*0+(-Math.sin(p.yaw))*side;// ngang theo hướng nhìn
  {const now=this.time,tl=(p.tl||(p.tl=[])).filter(a=>now-a[2]<7);p.read=tl.length>=3&&(p.pos.x-tl.at(-3)[0])*p.dir<3.2&&this.mode!=='train';tl.push([p.pos.x,p.pos.z,now]);p.tl=tl.slice(-4)}const m=(k==='elastico'||k==='roulette')?(lat>=0?1:-1):1;p.ts=0;p.play(k,t.dur,{trick:k,m,tc:t.tc,y0:p.yaw,opp,done:false});p.cd=t.dur+.1;this.stat.tricks[p.team]++;this.emit('trick',{p,k,t,opp})}
 score_(p,k,opp,mul=1){const t=p.team,c=this.chain[t],T=TRICKS[k];const tr=this.mode==='train';if(!opp&&!tr||p.read&&!tr){if(!p.read)this.addFire(t,T.pts*.1);this.emit('chain',{p,k,name:T.n,n:1,opp:null,g:0,read:p.read});return}const q=opp?1:.38,rep=c.last===k?.45:1;c.n=c.t>0?c.n+1:1;c.t=4.6;c.last=k;const g=T.pts*q*rep*mul*(1+.28*(c.n-1))*this.court.fire*(this.mode==='train'?1.6:1);this.addFire(t,g);this.emit('chain',{p,k,name:T.n,n:c.n,opp,g});if(c.n>this.stat.best[1])this.stat.best=[p.def.name,c.n]}
 addFire(t,g){g*=this.mode==='train'?.85:.5;/* trận tính giờ dài hơn, giữ tuyệt chiêu là của hiếm */const o=this.fire[t];this.fire[t]=Math.min(100,o+g);if(o<100&&this.fire[t]>=100)this.emit('fire',{t})}
 beat(p,q,hard){if(!q||q.gk)return;q.act=null;q.play(hard?'stumble':'trip',hard?1.0:.6,{m:Math.random()<.5?-1:1});q.stun=hard?1.0:.62;q.vel.multiplyScalar(.3);this.emit('beat',{p,q,hard});this.fx.burst('star',v1.copy(q.pos).setY(q.h),5,2,{col:'#ffe14a',s:.18,life:.6,up:1,g:4})}
 // ---- chuyền
 bestMate(p,dx,dz,back){let best=null,bs=-1e9;const m=hyp(dx,dz);for(const q of this.T(p.team)){if(q===p)continue;const x=q.pos.x-p.pos.x,z=q.pos.z-p.pos.z,d=hyp(x,z);if(d<1||back&&x*p.dir>-.6)continue;let s=-Math.abs(d-6)*.12+cl(this.route(p,q).m,-.8,1.2)*(p.ctl?1:1.9)+Math.min(3.5,this.open(q.pos,p.team))*.3+q.pos.x*p.dir*.06;if(m>.1){const c=(x*dx+z*dz)/(d*m);s+=p.ctl?c*6-(c<.35?3:0):c*3}if(q.stun>0)s-=3;if(s>bs){bs=s;best=q}}return best}
 /** đồng đội sẽ nhận bóng nếu người chơi bấm chuyền ngay lúc này */
 aimMate(p,i){const m=hyp(i.x,i.z)>.2;return this.bestMate(p,m?i.x:Math.sin(p.yaw)*.6,m?i.z:Math.cos(p.yaw)*.6)}
 /** thời gian bóng lăn hết quãng D khi đá đi với tốc độ v */
 rollT(D,v){const a=this.court.roll+.09*v*.85;return 2*D/(v+Math.sqrt(Math.max(1,v*v-2*a*D)))}
 /** tìm điểm đặt bóng cho q: đón đầu theo thời gian bóng lăn thật rồi thử vài điểm quanh đó, lấy điểm khó bị cắt nhất. m: khoảng hở (mét) ở chỗ hẹp nhất, tính cả việc đối phương lao ra */
 route(p,q,o={}){const b=this.b,L=this.dims.L-.8,W=this.dims.W-.6,bx=b.own===p?b.p.x:p.pos.x,bz=b.own===p?b.p.z:p.pos.z,va=o.arr||(p.ctl?5.5:4.9),sq=q.maxSpd(this.d),F0=this.route_||(this.route_=[[0,0],[1.3,0],[2.6,0],[.5,1.2],[.5,-1.2],[-1.1,0]]),F=o.thru?[[2,0],[3.4,0],[4.8,0],[2.8,1.5],[2.8,-1.5],[1.1,0]]:F0;
  let D=hyp(q.pos.x-bx,q.pos.z-bz),t=D/7;const R={m:-9,s:-1e9};for(let n=0;n<2;n++){const k=Math.min(t,1.3)*.9;D=hyp(q.pos.x+q.vel.x*k-bx,q.pos.z+q.vel.z*k-bz);t=this.rollT(D,Math.min(17,this.rollV(D,va)))}
  const k=Math.min(t,1.3)*.9;for(const[f,g]of F){const x=cl(q.pos.x+q.vel.x*k+f*q.dir,-L,L),z=cl(q.pos.z+q.vel.z*k+g,-W,W),X=x-bx,Z=z-bz,d=hyp(X,Z);if(d<.8)continue;const v=Math.min(17,this.rollV(d,va)),T=this.rollT(d,v),dq=hyp(x-q.pos.x,z-q.pos.z);if(dq>sq*T*.8+.5)continue;let m=1.6;
   for(const e of this.players){if(e.team===p.team||e.stun>0)continue;const ex=e.pos.x+e.vel.x*.2,ez=e.pos.z+e.vel.z*.2;if(e.gk){m=Math.min(m,hyp(x-ex,z-ez)-2.6);continue}for(let u=.12;u<.86;u+=.12){const w=hyp(bx+X*u-ex,bz+Z*u-ez)-.5-Math.max(0,T*u-.3)*4;if(w<m)m=w}m=Math.min(m,(hyp(x-ex,z-ez)-dq)*.6-.1)}
   const s=Math.min(m,.9)*2-hyp(f,g)*.12+(o.run?f*.22:f*.05);if(s>R.s){R.s=s;R.m=m;R.x=x;R.z=z;R.D=d;R.v=v;R.t=T}}
  if(R.x===undefined){R.x=cl(q.pos.x+q.vel.x*.3,-L,L);R.z=cl(q.pos.z+q.vel.z*.3,-W,W);R.D=hyp(R.x-bx,R.z-bz)||1;R.v=this.rollV(R.D,va)}return R}
 laneFree(a,b,t){let f=1;const x=b.x-a.x,z=b.z-a.z,l=x*x+z*z||1;for(const q of this.players)if(q.team!==t){const u=cl(((q.pos.x-a.x)*x+(q.pos.z-a.z)*z)/l);if(u<.05)continue;const d=hyp(a.x+x*u-q.pos.x,a.z+z*u-q.pos.z);f=Math.min(f,d/1.3)}return cl(f)}
 open(a,t){let d=6;for(const q of this.players)if(q.team!==t)d=Math.min(d,hyp(q.pos.x-a.x,q.pos.z-a.z));return d}
 rollV(D,v1=4.2){return Math.sqrt(v1*v1+2*(this.court.roll+.55)*D)}
 kick(p,v,o={}){const b=this.b;b.own=null;b.held=false;b.script=null;b.last=p;b.lockP=p;b.lock=o.lock??.38;b.v.copy(v);b.spin.set(0,0,0);if(o.spin)b.spin.copy(o.spin);b.passTo=o.to||null;b.ret=o.ret||null;b.shot=o.shot||null;b.wallBy=null;b.at=this.time;this.emit('kick',{p,s:v.length(),shot:!!o.shot,pos:b.p});if(!o.shot&&this.state==='play')this.planGK(v.x>0?1:0)}
 doPass(p,q,o={}){const b=this.b,r=this.route(p,q,o),lob=o.lob||!o.flat&&(p.ctl?r.D>3.6&&r.m<.05:r.D>4.5&&r.m<-.15);b.easy=(p.ctl?.14:0)+(lob?.12:0);if(lob){/* bóng bổng: chọn chỗ rơi mà người nhận tới trước đối phương xa nhất */const T=.46+r.D*.05,X=q.pos.x+q.vel.x*T*.8+(o.thru?2.6*q.dir:0),Z=q.pos.z+q.vel.z*T*.8;let bs=-1e9;for(const[f,g]of this.route_){const x=cl(X+f*q.dir,-this.dims.L+1,this.dims.L-1),z=cl(Z+g,-this.dims.W+.8,this.dims.W-.8),s=Math.min(3,this.open(v3.set(x,0,z),p.team))-hyp(f,g)*.55;if(s>bs){bs=s;v1.set(x,0,z)}}}else v1.set(r.x,0,r.z);
  v2.subVectors(v1,b.p).setY(0);let D=v2.length()||1;v2.divideScalar(D);const er=(11-p.st.pas)*(p.ctl?.35:.4+this.d.err*.3);v2.applyAxisAngle(v3.set(0,1,0),er*.007*rand(-1,1));
  if(lob){const T=.46+D*.05;v2.multiplyScalar(D/T*.94);v2.y=G*T/2}else v2.multiplyScalar(Math.min(17,this.rollV(D,o.arr||(p.ctl?5.5:4.9)))*(1+er*.008*rand(-1,1)));if(o.hop&&!lob)v2.y=3.1;q.tgt.copy(v1);this.kick(p,v2,{to:q,ret:o.ret});this.stat.pass[p.team]++;return lob}
 pass(p,dx,dz,o={}){const q=o.to||this.bestMate(p,dx||Math.sin(p.yaw)*.6,dz||Math.cos(p.yaw)*.6);if(!q)return;p.play('pass',.28+(o.tc||.14),{m:this.leg(p,q.pos.x,q.pos.z),thru:o.thru?o:null,tc:o.tc||.14,sx:.1,turn:q.pos.clone(),fire:()=>{const l=this.doPass(p,q,o);this.emit('pass',{p,q,lob:l})}});p.cd=.4}
 oneTwo(p,dx,dz){const W=this.dims.W,b=this.b,zs=dz?Math.sign(dz):Math.sign(p.pos.z||1);const wd=W-zs*p.pos.z;
  if(wd<(this.court.id==='alley'?4.2:2.4)&&(Math.abs(dz)>.3||wd<1.6)){// bật vào tường cho chính mình
   p.play('pass',.42,{tc:.14,sx:.1,turn:new V(p.pos.x+p.dir*1.6,0,zs*W),fire:()=>{const k=this.court.wall,vz=6.2,t1=(W-R-zs*b.p.z)/vz,t2=(W-zs*p.pos.z)/(vz*k*.92),vx=p.dir*Math.max(4.6,p.maxSpd(this.d)*1.02);this.kick(p,v1.set(vx,1.2,zs*vz),{lock:Math.min(.55,t1+.1)});b.wallBy=p;b.passTo=p}});p.boost=1.2;p.cd=.5;return}
  const q=this.bestMate(p,dx||p.dir,dz);if(!q)return;p.play('pass',.42,{tc:.14,sx:.1,turn:q.pos.clone(),fire:()=>{this.doPass(p,q,{ret:p,flat:true});p.run={t:2.2,x:p.dir,z:0};p.boost=1.4;this.emit('onetwo',{p,q})}});p.cd=.4}
 // ---- sút
 /** sẽ sút chân nào khi hướng về (x,z): bóng lệch hẳn bên nào thì chân bên đó, bóng ở giữa thì chân thuận. 1: phải, -1: trái */
 leg(p,x,z,q=this.b.p){const y=Math.atan2(x-p.pos.x,z-p.pos.z),r=(q.z-p.pos.z)*Math.sin(y)-(q.x-p.pos.x)*Math.cos(y);return Math.abs(r)<.2*p.ch.scale?p.def.ft==='L'?-1:1:r>0?1:-1}
 /** chân này kém chân thuận mấy điểm: 0 đến 2. Mỗi điểm: bóng yếu đi 7% và lệch thêm chừng ba gang tay, càng xa càng lệch */
 weak(p,g){return g===(p.def.ft==='L'?-1:1)?0:5-(p.def.wf||3)}
 aim(p,z,c){const g=this.GK(1-p.team),gw=GW/2;let tz;if(Math.abs(z)>.25)tz=Math.sign(z)*gw*.8;else tz=(g.pos.z>0?-1:1)*gw*rand(.55,.82);return tz}
 shoot(p,c,z,o={}){const L=this.dims.L,b=this.b,m=this.leg(p,p.dir*L,0),wk=this.weak(p,m);const fire=()=>{const D=hyp(p.dir*L-b.p.x,b.p.z),sho=p.st.sho,k=o.k,tz=this.aim(p,z||0)*(k==='fin'?1.08:1),press=this.open(p.pos,p.team)<1.1?1.35:1;const er=(1.15-sho*.075)*(p.ctl?.75:this.d.err)*press*(D/12)*(o.err||1)*(k==='fin'?.65:k==='pow'?1.5:k==='chip'?.7:1)*(1+.35*wk)+wk*.5*(.5+D/16);const sp=(k==='chip'?1:1-.07*wk)*(k==='fin'?mix(12.5,16.5,c)+sho*.3:k==='pow'?23.5+sho*.45:k==='chip'?D/(1.12+D*.03):(o.sp||mix(12.5,21,c))+sho*.42);this.wk=wk;const ty=k==='fin'?mix(.8,1.5,c):k==='pow'?rand(.35,1.25):k==='chip'?mix(.6,1.3,c):o.ty??(c>.93?rand(1.7,2.7):mix(.25,1.62,c));this.launch(p,p.dir*L,cl(ty+rand(-.35,.35)*er,.12,4),tz+rand(-1,1)*er*.62,sp,c,k,/* cứa lòng: bóng đi vòng ra ngoài rồi cuộn vào */k==='fin'?p.dir*Math.sign(tz)*(6.5+p.st.tec*.25):undefined)};
  const w=o.k==='pow'?.34:.2;p.play('shoot',.42+w,{m,tc:w,by:.1,sx:.08,turn:new V(p.dir*L,0,this.aim(p,z||0)*.5),fire});p.cd=.5}
 /** sút giả: vung chân rồi giữ lại, người đứng trước dễ bị lừa. Một người không mắc lừa liên tục */
 fake(p){p.play('shoot',.32,{m:this.leg(p,p.dir*this.dims.L,0),tc:.25,sx:.08,turn:new V(p.dir*this.dims.L,0,p.pos.z*.5)});p.cd=.45;p.iv=Math.max(p.iv||0,.35);let n=0;for(const q of this.players){if(q.team===p.team||q.stun>0||q.plan)continue;const d=q.pos.distanceTo(p.pos);if(d>(q.gk?7:3.2)||(q.pos.x-p.pos.x)*p.dir<-.3||(q.fk||0)>this.time)continue;q.fk=this.time+4;if(Math.random()<.42+p.st.tec*.045){q.act=null;q.stun=q.gk?.25:.45;q.vel.multiplyScalar(.3);if(!q.gk){q.play('stumble',.5,{m:Math.random()<.5?-1:1});n++}}}p.boost=.8;if(n&&this.mode!=='train')this.addFire(p.team,8);this.emit('fake',{p,n})}
 /** phá bóng: vụt thật mạnh, thật cao về phía sân đối phương */
 clear(p,i){const b=this.b,L=this.dims.L,f=()=>{v1.set(p.dir,0,Math.abs(i.z)>.25?i.z*.7:rand(-.2,.2)).normalize().multiplyScalar(12+p.st.str*.25);v1.y=8.6;this.kick(p,v1);this.emit('clear',{p})},turn=new V(p.dir*L,0,p.pos.z);
  if(b.own===p){p.play('shoot',.6,{m:this.leg(p,p.dir*L,p.pos.z),tc:.18,by:.1,sx:.08,turn,fire:f});p.cd=.5;return true}if(b.own||b.held)return false;
  const at=t=>new V(b.p.x+b.v.x*t,Math.max(R,b.p.y+b.v.y*t-(b.air?G*t*t/2:0)),b.p.z+b.v.z*t),c=at(.18),d=hyp(c.x-p.pos.x,c.z-p.pos.z);if(d>1.6)return false;
  if(c.y<1.3)p.play('shoot',.62,{m:this.leg(p,p.dir*L,p.pos.z,c),tc:.18,by:c.y/p.ch.scale,cp:c,off:.42,turn,fire:()=>{b.p.copy(c);f()}});else if(c.y<2.5){const top=1.66*p.ch.scale;p.play('header',.6,{tc:.18,air:c.y>top+.08,cp:c,off:.18,jump:Math.max(0,c.y-top),turn,fire:()=>{b.p.copy(c);f()}})}else return false;p.cd=.6;return true}
 launch(p,x,y,z,sp,c=0,k,cv){const b=this.b;v1.set(x-b.p.x,0,z-b.p.z);const D=v1.length(),T=D/sp;const crv=cv??rand(-1,1)*2.4*(p.st.tec/10);v1.divideScalar(T);v1.y=(y-b.p.y)/T+G*T/2;const lx=v1.z/hyp(v1.x,v1.z),lz=-v1.x/hyp(v1.x,v1.z);v1.x-=lx*crv*T/2;v1.z-=lz*crv*T/2;this.kick(p,v1,{shot:{p,t:0,T,ax:lx*crv,az:lz*crv,sp,k}});this.stat.shots[p.team]++;this.emit('shot',{p,sp,D,wk:this.wk||0});this.wk=0;this.planGK(1-p.team);this.fx.burst('dot',b.p,8,3,{col:'#fff',s:.16,life:.25})}
 planGK(t){const g=this.GK(t),b=this.b,L=this.dims.L;if(g.stun>0||b.own)return;const pr=this.predict(-g.dir*L*.985);if(!pr||Math.abs(pr.z)>GW/2+.5||pr.y>this.court.gh+.5)return;const on=Math.abs(pr.z)<GW/2&&pr.y<this.court.gh;const hum=this.humans.some(h=>h.team!==t);const sk=(this.humans.length&&!hum)?.94:this.d.gk;const react=mix(.32,.07,sk)+rand(0,.07);const dz=pr.z-g.pos.z,need=Math.max(0,Math.abs(dz)-.7),tm=Math.max(0,pr.t-react);const reach=.5+tm*(4.9+g.st.def*.17);const sp=b.v.length();let P=need<reach*.62?1:need<reach?.8:.2;/* lốp: thủ môn đứng cao thì chịu, đứng sát vạch thì bắt dễ */if(b.shot?.k==='chip')P=Math.abs(g.pos.x+g.dir*L)>1.3?.28:.95;else if(b.shot?.k==='fin')P*=.8;P*=mix(.7,1,sk)*cl(1.25-sp/62-(pr.y>1.5?.14:0)+(pr.t>.5?.16:0));const save=on&&Math.random()<Math.min(.95,P*1.06);
  g.plan={t:pr.t,z:pr.z,y:pr.y,save,ck:save&&Math.random()<cl(1.5-sp/21-(Math.abs(dz)>1.2?.25:0)-(pr.y>1.6?.3:0),.04,.8),react,dv:Math.abs(dz)>.5,on,go:false}}
 /** bay người: c = điểm chạm bóng, T = còn bao lâu tới lúc chạm, ok = có với tới không */
 dive(g,c,T,ok=true,end=.95){const s=g.ch.scale,dz=c.z-g.pos.z,sd=Math.sign(dz)||1,y=c.y/s,hip=cl(.2+.46*y,.29,1.08),cs=cl((y-hip)/1.1,.05,.85),th=Math.acos(cs),lat=Math.sin(th)*1.1*s,tl=T+.1+.24*hip;
  return g.play('dive',tl+end,{side:sd*g.dir>0?-1:1,T,th,hip,tl,c:c.clone(),dz:sd*Math.max(.05,Math.abs(dz)-lat)*(ok?1:.74),ok})}
 predict(x){const p=this.b.p.clone(),v=this.b.v.clone(),s=this.b.shot;for(let t=0;t<2.4;t+=.015){if(s){v.x+=s.ax*.015;v.z+=s.az*.015}v.y-=G*.015;p.addScaledVector(v,.015);if(p.y<R){p.y=R;v.y=Math.abs(v.y)>.9?-v.y*this.court.rest:0}if((x>0&&p.x>=x)||(x<0&&p.x<=x))return{t,z:p.z,y:p.y};if(Math.abs(p.z)>this.dims.W)return null}return null}
 /** vô-lê, đánh đầu, ngả bàn đèn khi bóng đang bổng */
 tryAerial(p,z){const b=this.b;if(b.own||p.stun>0||(b.lockP===p&&b.lock>.12&&b.v.y>3))return false;const at=t=>v1.set(b.p.x+b.v.x*t,b.p.y+b.v.y*t-G*t*t/2,b.p.z+b.v.z*t);
  for(const[tc,kind]of[[.38,'bike'],[.24,'header'],[.2,'volley']]){const q=at(tc);const d=hyp(q.x-p.pos.x,q.z-p.pos.z);const gd=hyp(p.dir*this.dims.L-q.x,q.z);
   if(kind==='bike'&&q.y>1.25&&q.y<2.35&&d<2.1&&gd<13&&(this.fromSelf(p)||Math.sin(p.yaw)*p.dir<.2||Math.random()<.4))return this.bike(p,q.clone(),z,tc);
   if(kind==='header'&&q.y>1.45&&q.y<2.5&&d<1.5)return this.header(p,q.clone(),z,tc);
   if(kind==='volley'&&q.y>.2&&q.y<1.3&&d<1.5){const c=q.clone(),m=this.leg(p,p.dir*this.dims.L,0,c),wk=this.weak(p,m);p.play('shoot',.62,{m,tc,by:c.y/p.ch.scale,cp:c,off:.42,turn:new V(p.dir*this.dims.L,0,0),fire:()=>{b.p.copy(c);const D=hyp(p.dir*this.dims.L-c.x,c.z);this.wk=wk;this.launch(p,p.dir*this.dims.L,rand(.4,1.7),this.aim(p,z)+rand(-.5,.5)*(D/10)*(p.ctl?.7:this.d.err)+rand(-.35,.35)*wk,(18+p.st.sho*.6)*(1-.07*wk));this.emit('volley',{p});this.addFire(p.team,14)}});p.cd=.7;return true}}
  return false}
 fromSelf(p){return this.b.last===p}
 bike(p,c,z,tc){const b=this.b,L=this.dims.L;const goalA=Math.atan2(p.dir*L-c.x,-c.z);p.yaw=goalA+PI;const s=p.ch.scale;const H=cl((c.y-.74*s)/s,.62,1.7);p.play('bike',1.3,{tc,hipH:H,cp:c,off:-.36,lockYaw:goalA+PI,fire:()=>{b.p.copy(c);this.launch(p,p.dir*L,rand(.5,1.75),this.aim(p,z)+rand(-.45,.45)*(p.ctl?.6:this.d.err),19+p.st.sho*.65);this.b.shot.bike=1;this.emit('bike',{p});this.score_(p,'bike',true)}});p.stun=.0;p.cd=1.5;this.slow=.55;return true}
 header(p,c,z,tc){const b=this.b,L=this.dims.L;const top=1.66*p.ch.scale;p.jumpTo=Math.max(0,c.y-top);p.play('header',.6,{tc,air:c.y>top+.08,cp:c,off:.18,jump:Math.max(0,c.y-top),turn:new V(p.dir*L,0,0),fire:()=>{b.p.copy(c);const D=hyp(p.dir*L-c.x,c.z);if(D<11)this.launch(p,p.dir*L,rand(.3,1.7),this.aim(p,z)+rand(-.4,.4),13.5+p.st.sho*.3+p.def.h*2);else{const q=this.bestMate(p,p.dir,0);q&&this.doPass(p,q)}this.emit('header',{p})}});p.cd=.7;return true}
 // ---- cú sút đặc biệt
 startSpecial(p){this.fire[p.team]=0;this.b.inGoal=false;for(const q of this.players)if(q!==p&&!q.gk){v1.subVectors(q.pos,p.pos).setY(0);const d=v1.length();if(d<3){if(d<.01)v1.set(-p.dir,0,.5);v1.normalize().multiplyScalar(3).add(p.pos);q.pos.x=cl(v1.x,-this.dims.L+.4,this.dims.L-.4);q.pos.z=cl(v1.z,-this.dims.W+.4,this.dims.W-.4);q.act=null}}this.state='special';this.st=0;this.sp={p,ph:0,def:p.def.sp};p.act=null;p.vel.set(0,0,0);p.yaw=Math.atan2(p.dir*this.dims.L-p.pos.x,-p.pos.z);p.play('charge',9);this.b.own=p;this.emit('special',{p})}
 special(dt){const s=this.sp,p=s.p,b=this.b,L=this.dims.L;this.st+=dt;if(s.ph===0){this.ts=.06;s.em=(s.em||0)+dt*26;while(s.em>1){s.em--;this.fx.aura(s.def,p.pos,p.h,dt)}const f=v1.set(Math.sin(p.yaw),0,Math.cos(p.yaw));b.p.set(p.pos.x+f.x*.5,R,p.pos.z+f.z*.5);p.an.update(dt,{pos:p.pos,yaw:p.yaw,vel:v2.set(0,0,0),act:p.act,look:null});p.act.t+=dt;if(this.st>1.75){s.ph=1;this.st=0;p.play('shoot',.62,{m:p.def.ft==='L'?-1:1,tc:.2,by:.1})}}
  else if(s.ph===1){this.ts=.3;p.act.t+=dt*.45;p.an.update(dt*.45,{pos:p.pos,yaw:p.yaw,vel:v2.set(0,0,0),act:p.act,look:b.p});if(p.act.t>=.2){s.ph=2;this.st=0;const g=this.GK(1-p.team);s.a=b.p.clone();s.z=(g.pos.z>0?-1:1)*GW*.36;s.y=this.court.bar?1.55:1.25;s.save=Math.random()<(this.humans.length&&this.humans.some(h=>h.team===p.team)?[.1,.18,.28][this.diff]:.3)+Math.max(0,hyp(p.dir*L-p.pos.x,p.pos.z)-9)*.05;if(s.save){s.z*=.4}const D=s.a.distanceTo(v1.set(p.dir*L,s.y,s.z));s.T=Math.max(.62,D/19)*(s.def.path==='lob'||s.def.path==='float'?1.4:1);b.own=null;b.last=p;b.passTo=null;this.stat.shots[p.team]++;this.emit('spkick',{p});s.dive=false}}
  else{this.ts=mix(.5,.9,cl(this.st/s.T));const u0=this.st/s.T,u=Math.min(1,u0),q=s.def.path,D=v1.set(p.dir*L-s.a.x,0,s.z-s.a.z),dl=D.length();const nx=-D.z/dl,nz=D.x/dl;const e=q==='heavy'||q==='heavy2'?u*u*.35+u*.65:u;let lat=0,h=0;const B=Math.sin(u*PI);
   if(q==='curve')lat=2.4*B;if(q==='curve2'){lat=-2.2*B;h=1.0*B}if(q==='zigzag'){const k=u*5;lat=(1-u)*1.5*(Math.abs((k%2)-1)*2-1)}if(q==='zigzag2'){const k=u*7;lat=(1-u)*1.1*(Math.floor(k)%2?1:-1);h=.5*B}if(q==='spiral'){lat=Math.cos(u*20)*.75*B;h=Math.abs(Math.sin(u*20))*.9*B}if(q==='wobble'){lat=Math.sin(u*15)*.7*B;h=.7*B}if(q==='lob')h=4.6*B;if(q==='dip')h=2.4*Math.sin(Math.pow(u,.7)*PI);if(q==='float'){h=1.6*B+Math.sin(u*18)*.25*B;lat=Math.sin(u*9)*1.0*B}if(q==='heavy2')h=1.2*Math.abs(Math.sin(u*PI*2))*(1-u*.4);if(q==='rocket')h=.25*B;
   b.prev.copy(b.p);b.p.set(s.a.x+D.x*e+nx*lat,Math.max(R,mix(s.a.y,s.y,u)+h),s.a.z+D.z*e+nz*lat);b.v.subVectors(b.p,b.prev).divideScalar(Math.max(dt,.004));this.fx.shotTrail(s.def,b.p);p.act&&(p.act.t+=dt,p.act.t>p.act.dur&&(p.act=null));
   for(const o of this.players)if(o.team!==p.team&&!o.gk&&o.stun<=0&&o.pos.distanceTo(v2.copy(b.p).setY(0))<1.1&&b.p.y<1.9){this.beat(p,o,true);o.vel.set(b.v.x*.18,0,b.v.z*.18+rand(-2,2))}
   const g=this.GK(1-p.team);if(!s.dive&&u>.5){s.dive=true;this.dive(g,v2.set(g.pos.x+g.dir*.16,s.y,s.z),Math.max(.14,s.T*(1-u)*.72),s.save)}
   if(u>=1){this.state='play';this.ts=.8;const sv=s.save;this.sp=null;b.shot={p,t:0,ax:0,az:0,sp:26,special:1};if(sv){b.v.set(-p.dir*7,4.5,rand(-4,4));b.shot=null;b.lock=0;this.stat.save[1-p.team]++;this.emit('save',{g,p,special:true})}else{b.v.set(p.dir*24,-1.2,0);b.lock=.4;b.lockP=null}this.fx.burst('star',b.p,16,6,{cols:s.def.col,s:.35,life:.6,br:1.5})}}
 }
 // ---- tranh bóng
 /** kind: poke tắc đứng, tỳ vai; hard lao vào tắc mạnh; slide xoạc. Bỏ trống thì tự chọn theo khoảng cách */
 tackle(p,kind){if(p.cd>0||p.stun>0)return;const b=this.b,d=hyp(b.p.x-p.pos.x,b.p.z-p.pos.z);const slide=kind?kind==='slide':d>1.35||p.sprint,hard=kind==='hard';p.play(slide?'slide':'poke',slide?.86:hard?.6:.38,{kind,turn:b.p.clone(),tk:slide?[.1,.46]:hard?[.1,.4]:[.1,.2],m:Math.random()<.3?-1:1});p.cd=slide?1.15:hard?.95:.55;if(slide||hard){const f=v1.subVectors(b.p,p.pos).setY(0).normalize();p.yaw=Math.atan2(f.x,f.z);p.slv=f.clone().multiplyScalar(Math.max(6.2,p.vel.length()*1.1))}this.emit('tackle',{p,slide})}
 tackleHit(p){const b=this.b,a=p.act;const fx=Math.sin(p.yaw),fz=Math.cos(p.yaw),X=p.pos.x+fx*.62,Z=p.pos.z+fz*.62;const d=hyp(b.p.x-X,b.p.z-Z);if(d>(a.n==='slide'?.72:.68)||b.p.y>.7||b.held)return;a.hitd=true;const o=b.own;if(o&&o.team===p.team)return;
  if(o){const ev=!o.read&&o.act?.trick&&(t=>t[0]<=o.act.t&&o.act.t<=t[1])(TRICKS[o.act.trick].ev);if(ev||o.iv>0){this.beat(o,p,a.n==='slide'?false:false);return}
   const back=Math.cos(angd(o.yaw,p.yaw))>.5;let P=.58+(p.st.def-o.st.tec)*.045+(a.n==='slide'?.1:a.kind==='hard'?.15:0)-(back?a.kind==='poke'?.08:.22:0)-(o.st.str-p.st.str)*(a.kind==='poke'?.035:.02);if(!p.ctl)P*=mix(.75,1.15,(this.diff)/2);if(!o.ctl&&p.ctl)P+=.1;if(Math.random()>P){this.emit('miss',{p,o});return}
   o.play('trip',.5);o.stun=.42;o.charge=0;this.emit('steal',{p,o})}
  b.own=null;b.script=null;b.last=p;b.passTo=null;b.shot=null;b.lockP=o;b.lock=.6;const s=a.n==='slide'?5.5:3.6;b.v.set(fx*s+rand(-1,1),a.n==='slide'?1.6:.6,fz*s+rand(-1.4,1.4));this.fx.burst('dust',v1.copy(b.p).setY(.1),6,1.8,{col:'#efe0c8',s:.2,s1:.5,life:.45,fy:.3})}
 // ---- AI
 ai(p,dt){const b=this.b,D=this.d,L=this.dims.L,W=this.dims.W,own=b.own;p.think-=dt;p.sprint=false;p.hp=false;
  if(this.mode==='train'&&p.team===1){v1.set([2.6,5.4,7.6,9.4][p.i],0,[0,-2.6,2.6,0][p.i]);p.want.set(0,0,0);if(p.pos.distanceTo(v1)>.7&&(!b.own||b.own.pos.distanceTo(p.pos)>2.5))this.go(p,v1,.35);p.face(b.p.x-p.pos.x,b.p.z-p.pos.z,dt,5);return}
  if(this.mode==='train'){v1.set(-5.5-p.i*1.1,0,-this.dims.W+.9);p.want.set(0,0,0);if(p.pos.distanceTo(v1)>.5)this.go(p,v1,.6);else p.face(b.p.x-p.pos.x,b.p.z-p.pos.z,dt,5);return}
  if(own===p){this.aiBall(p,dt);return}
  if(p.run&&p.run.t>0){p.run.t-=dt;p.want.set(p.run.x,0,cl(-p.pos.z*.1,-.3,.3)+p.run.z);p.sprint=true;return}
  if(!own){// bóng tự do
   if(b.passTo===p||this.chaser(p.team)===p&&!(b.passTo&&this.time-b.at<(b.passTo.team===p.team?1.5:D.react+(b.easy||0)))){const q=this.intercept(p);this.go(p,q,1);p.sprint=p.pos.distanceTo(q)>1.6;if(b.p.y>1.1&&b.v.y<1&&p.cd<=0&&hyp(p.dir*L-p.pos.x,p.pos.z)<8.5&&b.p.distanceTo(p.pos)<2.4&&Math.random()<dt*(1+this.diff*2.4))this.tryAerial(p,0);return}}
  const att=own?own.team===p.team:b.last?.team===p.team;
  if(att){if(p.think<=0){p.think=rand(.7,1.3);this.spot(p)}this.go(p,p.tgt,.92);p.sprint=p.pos.distanceTo(p.tgt)>4;if(p.pos.distanceTo(p.tgt)<.6)p.face(b.p.x-p.pos.x,b.p.z-p.pos.z,dt,7)}
  else{const mates=this.T(p.team).filter(q=>!q.ctl||q===p);const c=own||b.last||this.players[0];const srt=this.T(p.team).filter(q=>q.stun<=0).sort((a,d)=>a.pos.distanceTo(c.pos)-d.pos.distanceTo(c.pos));const fr=srt.filter(q=>!q.ctl),two=this.help[p.team]>this.time&&fr[1]===p,press=fr[0]===p||two;p.hp=two||press&&this.help[p.team]>this.time;const gx=-p.dir*L;
   if(press&&!c.gk){const d=p.pos.distanceTo(c.pos);v1.set(gx-c.pos.x,0,-c.pos.z).normalize();const k=d>3?1.4:.85;v2.copy(c.pos).addScaledVector(c.vel,.22).addScaledVector(v1,k);if(two){const s=Math.sign((p.pos.z-c.pos.z)||1);v2.z+=s*.8;v2.x-=v1.x*k*.5}this.go(p,v2,1);p.sprint=d>(p.hp?1.8:3.4);if(d<2.4)p.face(c.pos.x-p.pos.x,c.pos.z-p.pos.z,dt,12);
    if(own&&p.cd<=0&&d<1.55&&Math.random()<dt*2.1*(p.hp?2:1)*D.tack*(own.act?.trick?(own.read?2.4:.7):1)*(own.vel.length()<1.2?1.5:1))this.tackle(p);else if(own&&p.cd<=0&&d<2.6&&d>1.7&&this.diff>0&&Math.random()<dt*.22*D.tack)this.tackle(p)}
   else{const opp=this.T(1-p.team).filter(q=>q!==c);const me=mates.filter(q=>q!==srt.filter(z=>!z.ctl)[0]).indexOf(p);let m=opp[Math.max(0,me)%opp.length]||c;const other=opp.sort((a,d)=>a.pos.distanceTo(p.pos)-d.pos.distanceTo(p.pos))[0];m=Math.random()<.02?other:m;v1.set(gx-m.pos.x,0,-m.pos.z).normalize();v2.copy(m.pos).addScaledVector(v1,1.6);v2.z=mix(v2.z,c.pos.z*.5,.2);v2.x=mix(v2.x,gx*.45,.22);this.go(p,v2,.9);if(p.pos.distanceTo(v2)<1)p.face(b.p.x-p.pos.x,b.p.z-p.pos.z,dt,7)}}}
 chaser(t){return this._ch[t]}
 intercept(p){const b=this.b,q=v3.copy(b.p);const s=p.maxSpd(this.d);let v=hyp(b.v.x,b.v.z);const a=this.court.roll+.5;for(let t=.05;t<1.8;t+=.1){const d=b.air?v*t:Math.max(0,v*t-a*t*t/2);const k=v?d/v:0;q.set(b.p.x+b.v.x*k,0,b.p.z+b.v.z*k);q.x=cl(q.x,-this.dims.L+.3,this.dims.L-.3);q.z=cl(q.z,-this.dims.W+.3,this.dims.W-.3);const y=b.p.y+b.v.y*t-G*t*t/2;if(hyp(q.x-p.pos.x,q.z-p.pos.z)<s*t+.35&&(y<1.2||!b.air))break}return q}
 spot(p){const b=this.b,L=this.dims.L,W=this.dims.W;let best=-1e9;const role=this.T(p.team).filter(q=>q!==b.own).indexOf(p);/* 0: chạy lên, 1: quanh bóng, 2: ở lại phòng thủ */for(let i=0;i<11;i++){const fw=role===0?rand(1.5,7.5):role===1?rand(-3.5,4.5):rand(-7,-1.5);const x=cl(b.p.x+p.dir*fw*L/14,-L+2,L-2),z=rand(-W+1,W-1);v1.set(x,0,z);let s=this.open(v1,p.team)*.9+this.laneFree(b.p,v1,p.team)*2.6+x*p.dir*.13-Math.abs(v1.distanceTo(b.p)-6)*.28;for(const q of this.T(p.team))if(q!==p)s-=Math.max(0,4-q.pos.distanceTo(v1))*.6;s-=v1.distanceTo(p.pos)*.07;if(s>best){best=s;p.tgt.copy(v1)}}}
 go(p,q,k=1){v1.subVectors(q,p.pos).setY(0);const d=v1.length();if(d<.12){p.want.set(0,0,0);return}p.want.copy(v1).multiplyScalar(Math.min(1,d/.7)*k/d)}
 aiBall(p,dt){const b=this.b,D=this.d,L=this.dims.L,W=this.dims.W;if(p.act&&!p.act.soft){return}const gx=p.dir*L,gd=hyp(gx-p.pos.x,p.pos.z),opp=this.near(p,3,1.5),od=opp?opp.pos.distanceTo(p.pos):9;p.hold=(p.hold||0)+dt;const calm=this.kt<3.2;
  if(p.want2pass){const q=p.want2pass;p.want2pass=null;this.pass(p,0,0,{to:q,run:true});return}
  if(b.retTo&&b.retTo!==p&&b.retTo.team===p.team){const q=b.retTo;b.retTo=null;this.pass(p,0,0,{to:q,lead:1.1});if(p.act)p.act.t=.05;return}
  if(p.think<=0){p.think=D.think*rand(.7,1.4);const clear=this.laneFree(p.pos,v1.set(gx,0,0),p.team);
   if(this.fire[p.team]>=100&&gd<13&&p.hold>.35){this.startSpecial(p);return}
   if(!calm&&gd<10.5&&Math.abs(p.pos.z)<W*.85&&Math.random()<(.1+.36*clear)*(1-.18*this.weak(p,this.leg(p,gx,0)))*cl(1.7-gd/7,.1,1)*(p.st.sho/7)){this.shoot(p,rand(.25,.88),0);return}
   const hum=this.humans.find(h=>h.team===p.team);
   if(od<2.1&&p.cd<=0&&Math.random()<D.trick*(p.st.tec/6)){const r=Math.random();const front=opp&&(opp.pos.x-p.pos.x)*p.dir>0;p.ts=opp?-Math.sign(opp.pos.z-p.pos.z||1):0;this.trick(p,front&&od<2&&r<.24?'nutmeg':r<.42?'stepover':r<.58?'elastico':r<.76?'roulette':r<.86?'rainbow':r<.93?'sombrero':'drag');return}
   const m=this.bestMate(p,p.dir*.4,0);if(m&&p.hold>.3){const rm=this.route(p,m).m,f=cl(.55+rm*.9),prog=(m.pos.x-p.pos.x)*p.dir,op=this.open(m.pos,p.team);const u=(od<1.9?.42:.06)+f*.22+cl(prog/9,-.25,.3)+(op>2.5?.14:-.14)+(p.hold>3?.35:0)-(p.st.tec-p.st.pas)*.02;if(f>.5&&Math.random()<u*.62){Math.random()<.18&&prog>-3?this.oneTwo(p,p.dir,0):this.pass(p,0,0,{to:m,run:prog>1});return}}
   p.dz=rand(-.5,.5)}
  // rê bóng: về gôn, né người và né tường
  v1.set(gx-p.dir*1.5-p.pos.x,0,(p.dz||0)*4-p.pos.z*(gd<9?.9:.25)).normalize();for(const q of this.players)if(q.team!==p.team){v2.subVectors(p.pos,q.pos).setY(0);const d=v2.length();if(d<3.4){const ah=(q.pos.x-p.pos.x)*p.dir>-.4;v2.divideScalar(d||1);const k=(3.4-d)/3.4*(ah?1.25:.4);const s=Math.sign(v2.z*p.dir||1);v1.x+=v2.x*k*.5;v1.z+=(v2.z*.8+.35*Math.sign(v2.z||rand(-1,1)))*k}}
  const wz=W-Math.abs(p.pos.z);if(wz<1.4)v1.z-=Math.sign(p.pos.z)*(1.4-wz)*1.1;if(gd<2.6)v1.x*=.2;p.want.copy(v1.normalize()).multiplyScalar(calm?.6:1);p.sprint=!calm&&od>2.6&&gd>6&&p.stam>.3}
 // ---- thủ môn
 keeper(p,dt){const rs=this.rush[p.team]>this.time,b=this.b,L=this.dims.L,gx=-p.dir*L;if(p.stun>0)return;const pl=p.plan;if(this.b.own===p){p.want.set(0,0,0);p.hold=(p.hold||0)+dt;if(p.hold>1.0&&(!p.act||p.act.soft)){const q=this.T(p.team).filter(a=>a.stun<=0).sort((a,c)=>this.open(c.pos,p.team)+this.laneFree(p.pos,c.pos,p.team)*2-this.open(a.pos,p.team)-this.laneFree(p.pos,a.pos,p.team)*2)[0];if(q)p.play('throwin',.62,{tc:.32,turn:q.pos.clone(),fire:()=>{const D=q.pos.distanceTo(p.pos),T=.35+D*.052;v1.subVectors(q.pos,b.p).setY(0).addScaledVector(q.vel,T*.6).divideScalar(T);v1.y=G*T/2-(b.p.y-.2)/T;this.kick(p,v1,{to:q});q.tgt.copy(q.pos)}})}return}
  if(pl){pl.t-=dt;pl.react-=dt;if(b.own){p.plan=null}else{if(!pl.go&&(pl.react<=0&&pl.t<(pl.dv?.44:.34)||pl.save&&pl.t<.24)){pl.go=true;const x=p.pos.x+p.dir*.16,q=this.predict(x)||pl,T=Math.max(.09,q.t),dz=q.z-p.pos.z;pl.tc=T;const c=v2.set(x,Math.min(q.y,2.15),q.z);if(pl.on&&Math.abs(dz)>(T<.16?.75:.42)){pl.dv=true;this.dive(p,c,T,pl.save)}else{pl.dv=false;p.play('catch_',T+.6,{y:c.y/p.ch.scale,T,c:c.clone()});if(c.y>1.75)p.vy=1.7}}
    if(!pl.go||!pl.dv)this.go(p,v3.set(p.pos.x,0,cl(pl.z,-GW/2,GW/2)),1);
    // đang bay: bám theo đường bóng thật, bóng đổi hướng thì chịu
    if(pl.go){const q=this.predict(p.pos.x+p.dir*.16),a=p.act;if(!q||pl.cz!==undefined&&Math.abs(q.z-pl.cz)>.8){p.plan=null;return}pl.cz??=q.z;pl.tc=q.t;if(a?.c&&a.c!==b.p){a.c.z=q.z;a.c.y=Math.min(q.y,2.15)}}
    if(pl.save&&pl.go&&pl.tc<=dt*.75){p.plan=null;if(Math.abs(b.p.z-p.pos.z)>1.7*p.ch.scale)return;if(b.shot)this.stat.save[p.team]++;b.shot=null;if(pl.ck){this.hold(p);this.emit('catch',{g:p,p:b.last})}else{b.v.set(p.dir*rand(3.5,7),rand(1.5,4.5),(Math.sign(b.p.z)||1)*rand(2.5,6));b.passTo=null;b.lock=.25;b.lockP=p;b.last=p;this.emit('save',{g:p,p:b.last})}this.fx.burst('star',b.p,7,3,{col:'#fff',s:.24,life:.35});return}if(pl.t<-.25)p.plan=null}return}
  if(p.act&&(p.act.n==='dive'||p.act.n==='catch_'&&!p.act.soft)){p.want.set(0,0,0);return}
  const o=b.own;if(o&&o.team!==p.team&&this.mode!=='train'){const od=hyp(o.pos.x-gx,o.pos.z*.8);
   if(od<(rs?13:4.6)){v3.set(gx,0,0).sub(b.p).setY(0);const l=v3.length()||1;v3.multiplyScalar(Math.min(.55,.3*l)/l).add(b.p).setY(0);this.go(p,v3,1);p.sprint=rs||od<3.6;p.face(b.p.x-p.pos.x,b.p.z-p.pos.z,dt,14);const dd=hyp(b.p.x-p.pos.x,b.p.z-p.pos.z);
    if(dd<.95&&p.cd<=0&&b.p.y<1.6){p.cd=.75;const P=(o.act?.trick?.42:.68)*mix(.75,1.1,this.d.gk);if(Math.random()<P){o.stun=.35;o.charge=0;if(o.act)o.act=null;this.dive(p,b.p,.13,true,.7);this.hold(p);b.lockP=o;b.lock=.5;this.emit('grab',{g:p,p:o})}else{p.stun=.55;this.dive(p,b.p,.13,false,.55)}}return}}
  const d=hyp(b.p.x-p.pos.x,b.p.z-p.pos.z),bx=Math.abs(b.p.x-gx);if(!b.own&&bx<(rs?10:3.4)&&Math.abs(b.p.z)<(rs?6:3.4)&&b.v.length()<9&&(!b.passTo||b.passTo.team!==p.team)){this.go(p,v3.set(b.p.x,0,b.p.z),1);p.sprint=d>1.2;if(d<1.15&&!p.act&&b.p.y<1.5&&b.lockP!==p)p.play('catch_',.7,{soft:1,y:b.p.y/p.ch.scale,T:.14,c:b.p});if(d<.62&&b.p.y<1.9&&b.lockP!==p){this.hold(p);this.emit('grab',{g:p})}}
  else{const adv=b.own&&b.own.team!==p.team&&bx<6?1.5:.65;this.go(p,v3.set(gx+p.dir*adv,0,cl(b.p.z*(bx<6?.42:.2),-GW/2+.35,GW/2-.35)),.8);p.sprint=false}p.face(b.p.x-p.pos.x,b.p.z-p.pos.z,dt,10)}
 hold(p){const b=this.b,a=p.act;b.own=p;b.held=true;b.ht=0;b.hl=null;b.v.set(0,0,0);b.shot=null;b.passTo=null;b.last=p;p.hold=0;p.plan=null;if(a?.n==='catch_'){a.h=a.t;a.dur=Math.max(a.dur,a.t+.7)}else if(a?.n!=='dive')p.play('catch_',.75,{soft:1,y:b.p.y/p.ch.scale,T:0,h:0})}
 /** bóng trong tay thủ môn: từ chỗ bắt được ôm dần vào ngực, lúc ném thì theo tay phải */
 carry(p,dt){const b=this.b,B=p.ch.bones,ch=B.chest,a=p.act;b.ht=(b.ht||0)+dt;ch.updateWorldMatrix(true,true);if(!b.hl||b.ht<.05)b.hl=ch.worldToLocal((b.hl||new V).copy(b.p));const k=S(.05,.48,b.ht);v2.copy(b.hl).lerp(v1.set(0,-.08,.29),k);v2.z+=Math.sin(k*PI)*.12;ch.localToWorld(v2);if(a?.n==='throwin'){B.handR.localToWorld(v1.set(.02,-.13,.04));v2.lerp(v1,S(.02,.18,a.t))}v2.y=Math.max(R,v2.y);b.p.copy(v2);b.v.set(0,0,0)}
 /** tay thủ môn phải với tới đâu trong khung này */
 hands(p){const b=this.b,a=p.act;if(b.held&&b.own===p)return a?.n==='throwin'?{p:b.p,w:1-S(.02,.12,a.t),sep:.11}:{p:b.p,w:1,sep:.11};if(!a||!a.c)return null;const T=a.T,t=a.t;let w=S(T*.3,T*.88,t);const o=p.hq||(p.hq=new V);if(t<=T+.02){o.copy(a.c);const d=b.p.distanceTo(a.c);if(a.ok!==false&&d<.7)o.lerp(b.p,1-d/.7)}else w*=1-S(T+.03,T+.26,t);return{p:o,w,sep:.1,one:a.n==='dive'&&a.th<1.25&&!p.plan?.ck?-a.side:0}}
 take(p){const b=this.b,prev=b.last;const sp=b.v.length();b.own=p;b.script=null;b.shot=null;const pt=b.passTo;b.passTo=null;p.hold=0;p.run=null;p.charge=0;p.pc=0;p.iv=Math.max(p.iv||0,0);b.hv=null;this.cushion(p,sp);if(b.wallBy){if(b.wallBy===p&&b.wallHit){this.emit('wallpass',{p});this.chainWall(p)}b.wallBy=null}b.wallHit=false;
  if(prev!==p&&!p.act&&sp>3.5)p.play(b.p.y>.75?'chest':'trap',b.p.y>.75?.35:.2,{soft:1,m:Math.random()<.5?-1:1});
  if(prev&&prev.team!==p.team){this.emit('turnover',{p,prev})}else if(prev&&prev!==p&&b.ret){if(b.ret!==p){if(p.ctl)b.retTo=null;else{b.retTo=b.ret;p.think=.0}}}if(b.retDone===p){b.retDone=null;this.emit('onetwoDone',{p});this.addFire(p.team,12);this.chainName(p,'BẬT TƯỜNG ĐÔI')}if(b.retTo)b.retDone=b.retTo;else if(prev?.team!==p.team)b.retDone=null;b.ret=null;b.last=p;this.assign()}
 chainName(p,n){const c=this.chain[p.team];c.n=c.t>0?c.n+1:1;c.t=4.6;c.last=n;this.emit('chain',{p,name:n,n:c.n,opp:true,g:12})}
 chainWall(p){this.addFire(p.team,14*(this.court.wallFire||1));this.chainName(p,'BẬT TƯỜNG')}
 // ---- vòng lặp
 update(rdt){// rdt thời gian thật
  const s=this.state;if(this.slow>0){this.slow-=rdt;}
  if(s==='special'){this.special(rdt)}else{const want=this.slow>0?.38:s==='goal'?(this.st<.5?.35:1):1;this.ts=mix(this.ts,want,1-Math.exp(-rdt*10))}
  const dt=Math.min(.034,rdt)*this.ts;this.dt=dt;this.time+=s==='play'?dt:0;U.excite.value=this.excite=Math.max(0,this.excite-rdt*(s==='goal'?.05:.35));
  for(const c of this.chain)if(c.t>0&&s==='play'){c.t-=dt;if(c.t<=0)c.n=0}
  if(s==='intro'){this.st+=rdt;if(this.st>(this.introT||3.4)){this.state='ready';this.st=0;this.emit('ready',{})}}
  else if(s==='ready'){this.st+=rdt;if(this.st>1){this.state='play';this.st=0;this.emit('whistle',{})}}
  else if(s==='goal'){this.st+=rdt;if(this.st>3.3)this.afterGoal()}
  else if(s==='half'){this.st+=rdt;if(this.st>3.8){this.setup(this.half===2?1-this.kick1:Math.random()<.5?0:1);this.state='ready';this.st=0;this.emit('ready',{})}}
  if(s==='play'){this.kt+=dt;const b=this.b;if(this.half<3){this.clock-=dt;/* cú sút đang bay thì chờ nó xong rồi mới thổi còi */if(this.clock<=0&&(!b.shot||this.clock<-2.5))return this.whistleOff()}if(b.own)this.stat.poss[b.own.team]+=dt;for(const h of this.humans)this.human(h,dt)}
  if(this.state!=='special'||this.sp.ph>0)this.sim(dt);else this.sim(dt,true);
  if(s!=='end')this.record(rdt)}
 /** hết giờ: nghỉ giữa hiệp, hoà thì đá tiếp tới bàn thắng vàng, còn lại là xong trận */
 whistleOff(){const[a,c]=this.score;this.clock=0;if(this.half===2&&a!==c){this.win=a>c?0:1;return this.over()}this.half++;this.clock=this.half===2?this.len:0;this.state='half';this.st=0;for(const p of this.players){p.charge=0;p.run=null;p.plan=null;p.want.set(0,0,0)}this.emit('half',{gold:this.half===3})}
 afterGoal(){const[a,c]=this.score;if(this.half===3||this.half===2&&this.clock<=0&&a!==c)this.win=a>c?0:1;this.emit('replay',this.win!==undefined?{final:true}:{})}
 resume(){const g=this.lastGoal;this.rec.length=0;if(this.win!==undefined)return this.over();if(this.clock<=0)return this.whistleOff();
  this.setup(this.mode==='train'?0:1-g.team);this.state='ready';this.st=.2}
 over(){this.rec.length=0;{this.state='end';this.st=0;const W=this.dims.W;this.players.forEach((p,i)=>{p.act=null;p.stun=0;p.vel.set(0,0,0);p.want.set(0,0,0);p.an.first=true;const w=p.team===this.win;p.pos.set((p.i-NF/2)*1.12,0,w?2.2:-2.2-(p.i%2)*.6);p.yaw=w?0:PI*(p.i%2?.8:-.8);p.play(w?p.def.cel:(p.i%2?'sad':'headhold'),99)});this.b.own=null;this.b.p.set(.6,R,3);this.b.v.set(0,0,0);this.emit('end',{})}}
 sim(dt,frozen){const b=this.b,D=this.dims;if(this.state==='play'){if(this.mode==='train'){const h=this.humans[0]?.p,far=b.own?b.own!==h:b.v.length()<1.6||!b.wallBy&&h&&b.p.distanceTo(h.pos)>9;this.idle=far?(this.idle||0)+dt:0;if(this.idle>1.6||this.call){this.call=0;this.idle=0;this.recall()}}this.assign();this._ch=[0,1].map(t=>{let m=null,bd=1e9;for(const p of this.T(t)){if(p.stun>0||p.ctl)continue;const q=this.intercept(p);const d=hyp(q.x-p.pos.x,q.z-p.pos.z)/p.maxSpd(this.d);if(d<bd){bd=d;m=p}}const h=this.T(t).find(p=>p.ctl);if(h&&b.passTo!==m&&t===h.team){const q=this.intercept(h);if(hyp(q.x-h.pos.x,q.z-h.pos.z)<bd*3)return null}return m})}
  for(const p of this.players){if(frozen&&this.sp&&p===this.sp.p)continue;p.cd-=dt;p.boost-=dt;p.iv=(p.iv||0)-dt;if(p.stun>0)p.stun-=dt;
   if(this.state==='play'){if(p.gk)this.keeper(p,dt);else if(!p.ctl){if(p.stun<=0){this.ai(p,dt);if(b.own!==p&&!p.run)for(const q of this.players)if(q!==p&&q.team===p.team&&!q.gk){const d=q.pos.distanceTo(p.pos),r=p.hp?1.1:b.passTo===p?1.6:b.own?.team===p.team?4.4:3;if(d<r&&d>.01&&(q.ctl||q.i<p.i||b.own===q))p.want.addScaledVector(v1.subVectors(p.pos,q.pos).setY(0),(1-d/r)*1.4/d)}}}}else if(this.state==='goal')this.celebrate(p,dt);else if(this.state!=='end')p.want.set(0,0,0);
   this.move(p,dt)}
  this.separate();if(!(this.state==='special'))this.ball(dt);if(this.state==='play')this.nick(dt);
  for(const p of this.players){if(this.sp&&p===this.sp.p&&this.sp.ph<2)continue;const look=this.state==='end'||this.state==='goal'&&p.act?null:b.p;p.an.update(dt,{pos:p.pos,yaw:p.yaw,vel:p.vel,act:p.act,look:b.own===p&&!p.gk?(hyp(p.vel.x,p.vel.z)>4&&!(p.tw>.3)?null:b.p):b.own===p&&b.ht>.5?null:look,air:p.pos.y>.04,hands:p.gk?this.hands(p):null,touch:b.own===p&&p.tw>0?{i:p.tf,p:b.p,w:p.tw}:null,ready:p.gk&&!p.act&&b.own!==p&&Math.abs(b.p.x-p.pos.x)<11?2:(p.ctl&&b.own&&b.own.team!==p.team&&!p.act&&b.p.distanceTo(p.pos)<3)})}}
 celebrate(p,dt){const g=this.lastGoal;if(!g)return;const w=p.team===g.team;if(w&&!p.gk){const c=v3.set(cl(g.p.pos.x*.75,-this.dims.L+4,this.dims.L-4),0,this.dims.W*.42);if(p===g.p){this.go(p,c,.85);if((p.pos.distanceTo(c)<.5||this.st>1.6)&&!p.act){p.play(p.def.cel,9);}if(p.act&&p.act.dur===9)p.want.set(0,0,0),p.face(0,1,dt,9)}else{const q=v2.copy(g.p.pos);q.x+=[-1.6,1.6,-.8,.9][p.i%4];q.z-=[.6,.6,1.5,1.6][p.i%4];this.go(p,q,1);if(p.pos.distanceTo(q)<.5){p.want.set(0,0,0);p.face(g.p.pos.x-p.pos.x,1,dt,8);if(!p.act){p.play(p.def.cel,9);}}if(!p.act&&p.pos.y<=0&&this.st>1.2&&Math.random()<dt*2)p.vy=3.2}}else if(w){p.want.set(0,0,0);if(!p.act)p.play(p.def.cel,9)}else{p.want.set(0,0,0);if(!p.gk&&this.st<1.9){this.go(p,v3.set(-p.dir*(3.5+p.i*1.7),0,(p.i-1.5)*2.5-1),.55)}else if(!p.act)p.play(p.i%2&&!p.def.hat?'headhold':'sad',9)}}
 move(p,dt){const a=p.act,b=this.b;let tvx=0,tvz=0,acc=26;const has=b.own===p&&!b.held;const sp=p.maxSpd(this.d)*(has?.9:1)*(p.charge>0?.78:1);const wl=Math.min(1,hyp(p.want.x,p.want.z));if(p.stun<=0&&wl>.05){const k=sp*wl/hyp(p.want.x,p.want.z);tvx=p.want.x*k;tvz=p.want.z*k}
  if(has&&(!a||a.soft)&&p.stun<=0){// với theo bóng: bóng lệch hướng chạy thì bước tới bóng trước đã
   const x=b.p.x-p.pos.x,z=b.p.z-p.pos.z,d=hyp(x,z),s=p.ch.scale;if(d>.5*s&&d<2){if(wl<.05){const k=Math.min(2.6,(d-.4*s)*7)/d;tvx=x*k;tvz=z*k}else{const q=S(.55,1.5,Math.abs(angd(Math.atan2(tvx,tvz),Math.atan2(x,z))))*S(.55*s,(p.cu?.75:.9)*s,d)*.96,m=Math.max(hyp(tvx,tvz),3.2)/d;tvx=mix(tvx,x*m,q);tvz=mix(tvz,z*m,q)}}}
  {const v=p.vel,m=v.x*tvx+v.z*tvz;acc=m<0||hyp(tvx,tvz)<hyp(v.x,v.z)*.7?27:15.5+p.st.spd*1.05}// chạy đà theo tốc độ, hãm thì nhanh hơn
  if(p.sprint&&wl>.3)p.stam=Math.max(0,p.stam-dt*.17);else p.stam=Math.min(1,p.stam+dt*.2);
  if(a){a.t+=dt;const fx=Math.sin(p.yaw),fz=Math.cos(p.yaw);
   if(a.trick&&TRICKS[a.trick]){const T=TRICKS[a.trick],sp0=p.maxSpd(this.d)*.92,mv=T.mv?T.mv(a.t):[1,0];const y=a.y0,cx=Math.sin(y),cz=Math.cos(y);const l=(mv[1]||0)*(a.m||1);tvx=(cx*mv[0]+cz*l)*sp0;tvz=(cz*mv[0]-cx*l)*sp0;acc=60;if(a.trick==='nutmeg'){const u=a.t/.42;const s=a.sd||(a.sd=Math.random()<.5?-1:1);const lt=Math.cos(u*PI)*.85*s;tvx=(cx+cz*lt)*sp0;tvz=(cz-cx*lt)*sp0}
    if(!a.done&&a.t>=T.ev[0]+.1){a.done=true;const near=a.opp&&a.opp.pos.distanceTo(p.pos)<2.6;const q=a.opp;if(near&&!q.gk&&!p.read){const P=a.trick==='nutmeg'?.93:(p.ctl?.42:.24)+p.st.tec*.045;if(Math.random()<P)this.beat(p,q,a.trick==='nutmeg'&&Math.random()<.6)}if(a.trick!=='heel')this.score_(p,a.trick,near)}
    if(T.free&&!a.fr&&a.t>=T.free){a.fr=true;this.flick(p,a.trick)}
    if(a.trick==='heel'&&!a.fr&&a.t>=.2){a.fr=true;this.doPass(p,p.hm,{});this.score_(p,'heel',true)}
    p.iv=Math.max(p.iv,.12)}
   else if(a.n==='slide'){if(a.t<.5){tvx=p.slv.x*(1-a.t*1.3);tvz=p.slv.z*(1-a.t*1.3);acc=90;if(Math.random()<.5)this.fx.add('dust',p.pos.x+fx*.4,.08,p.pos.z+fz*.4,{s:.15,s1:.5,life:.5,col:'#efe0c8',vy:.4})}else tvx=tvz=0}
   else if(a.cp){const k=a.t<a.tc;if(k){const ax=a.lockYaw??p.yaw;const tx=a.cp.x-Math.sin(ax)*a.off*p.ch.scale,tz=a.cp.z-Math.cos(ax)*a.off*p.ch.scale,rm=Math.max(.02,a.tc-a.t);tvx=(tx-p.pos.x)/rm;tvz=(tz-p.pos.z)/rm;const m=hyp(tvx,tvz);if(m>9){tvx*=9/m;tvz*=9/m}acc=400;if(a.jump)p.pos.y=a.jump*Math.sin(cl(a.t/a.tc)*PI/2)}else{tvx*=.1;tvz*=.1;if(a.jump)p.pos.y=a.jump*Math.max(0,1-Math.pow((a.t-a.tc)/.26,2))}}
   else if(a.fire){tvx*=.55;tvz*=.55;if(has&&!a.fd){// đặt chân trụ cạnh bóng
     const rm=Math.max(.03,a.tc-a.t),y=a.turn?Math.atan2(a.turn.x-p.pos.x,a.turn.z-p.pos.z):p.yaw,s=p.ch.scale,k=(a.sx||.1)*(a.m||1)*s;tvx=(b.p.x+b.v.x*rm*.6-(Math.sin(y)*.4*s-Math.cos(y)*k)-p.pos.x)/rm;tvz=(b.p.z+b.v.z*rm*.6-(Math.cos(y)*.4*s+Math.sin(y)*k)-p.pos.z)/rm;const m=hyp(tvx,tvz);if(m>7.5){tvx*=7.5/m;tvz*=7.5/m}acc=70}}
   else if(a.n==='dive'){acc=1e4;tvx=0;const u=a.t/a.T,k=a.t<=a.T?(u<.34?u/.34:1)/.83:a.t<a.tl?.62:.62*Math.exp(-(a.t-a.tl)*7);tvz=a.dz/a.T*k;if(Math.abs(tvz)>9)tvz=Math.sign(tvz)*9;if(a.t<a.tl)p.face(p.dir,0,dt,16);if(!a.ld&&a.t>=a.tl){a.ld=true;this.fx.burst('dust',v1.set(p.pos.x,.08,p.pos.z),7,1.6,{col:'#efe0c8',s:.18,s1:.5,life:.5,fy:.3})}}
   else if(a.n==='poke'){if(a.kind==='hard'){const k=a.t<.38?1-a.t:0;tvx=p.slv.x*k;tvz=p.slv.z*k;acc=80}else{tvx*=.6;tvz*=.6}}
   else if(!a.soft&&this.state==='play'&&p.stun<=0&&a.n!=='dive'){}
   if(a.turn&&a.t<(a.tc||.2)+.05)p.face(a.turn.x-p.pos.x,a.turn.z-p.pos.z,dt,24);if(a.lockYaw!==undefined)p.yaw=a.lockYaw;
   if(a.tk&&!a.hitd&&a.t>=a.tk[0]&&a.t<=a.tk[1])this.tackleHit(p);
   if(a.fire&&!a.fd&&a.t>=a.tc){a.fd=true;if(a.cp?!b.own&&b.p.distanceTo(a.cp)<1.0:b.own===p)a.fire()}
   if(a.t>=a.dur){p.act=null;/* tự bấm xoạc hay lao vào mà hụt thì mất nhịp */if(a.kind&&!a.hitd&&a.kind!=='poke')p.stun=a.kind==='slide'?.35:.2;if(a.trick&&TRICKS[a.trick]?.boost){p.boost=TRICKS[a.trick].boost;}p.pos.y=a.jump?0:p.pos.y}}
  if(p.vy){p.pos.y+=p.vy*dt;p.vy-=11*dt;if(p.pos.y<=0){p.pos.y=0;p.vy=0}}else if(!p.act)p.pos.y=0;
  const dx=tvx-p.vel.x,dz=tvz-p.vel.z,dl=hyp(dx,dz),mx=acc*dt;if(dl>mx){p.vel.x+=dx/dl*mx;p.vel.z+=dz/dl*mx}else{p.vel.x=tvx;p.vel.z=tvz}
  p.pos.x+=p.vel.x*dt;p.pos.z+=p.vel.z*dt;const L=this.dims.L-.44,W=this.dims.W-.42;p.pos.x=cl(p.pos.x,-L,L);p.pos.z=cl(p.pos.z,-W,W);
  if((!p.act||p.act.soft)&&p.stun<=0&&!(p.gk&&this.state==='play')&&hyp(p.vel.x,p.vel.z)>.6)p.face(p.vel.x,p.vel.z,dt,has?13:12);
  if(p.vel.length()>5.8&&Math.random()<dt*9)this.fx.add('dust',p.pos.x,.06,p.pos.z,{s:.08,s1:.3,life:.4,col:'#f4e6d0',a:.7,vy:.3})}
 flick(p,k){const b=this.b,fx=Math.sin(p.act.y0),fz=Math.cos(p.act.y0);if(k==='nutmeg'){v1.set(fx*8.2,.2,fz*8.2);this.kick(p,v1,{lock:.3});b.passTo=p}else{const v=Math.max(2.2,hyp(p.vel.x,p.vel.z));if(k==='rainbow')v1.set(fx*(v+1.7),6.9,fz*(v+1.7));else v1.set(fx*(v*.75+.7),6.1,fz*(v*.75+.7));this.kick(p,v1,{lock:.42});b.passTo=p}}
 recall(){const b=this.b,h=this.humans[0]?.p;if(!h||b.own===h)return;const d=v1.subVectors(h.pos,b.p).setY(0),D=d.length();if(b.own){b.own=null;b.held=false}b.shot=null;b.wallBy=null;b.script=null;b.lock=0;const T=.45+D*.055;b.v.copy(d).divideScalar(T);b.v.y=G*T/2-.6;b.passTo=h;this.emit('kick',{p:h,s:6,pos:b.p})}
 separate(){const P=this.players;for(let it=0;it<2;it++)for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],c=P[j];const dx=c.pos.x-a.pos.x,dz=c.pos.z-a.pos.z,d=hyp(dx,dz),gh=a.act?.trick||c.act?.trick||a.iv>0||c.iv>0,m=(gh?.6:.92)*(a.def.b+c.def.b)/2;if(d<m&&d>1e-4){const k=(m-d)/d*.5,wa=c.st.str/(a.st.str+c.st.str);a.pos.x-=dx*k*2*wa;a.pos.z-=dz*k*2*wa;c.pos.x+=dx*k*2*(1-wa);c.pos.z+=dz*k*2*(1-wa)}}}
 ball(dt){const b=this.b,p=b.own;b.prev.copy(b.p);if(b.lock>0)b.lock-=dt;
  if(p){const a=p.act,s=p.ch.scale,y=a?.y0??p.yaw,fx=Math.sin(y),fz=Math.cos(y);let l=null;
   if(b.held){this.carry(p,dt);return}
   if(a?.trick){const T=TRICKS[a.trick];if(a.trick==='roulette'){const u=a.t/.66;const an=y+u*PI*2*a.m*.0+.0;l=[Math.sin(u*PI)*.18*a.m,R,mix(.42,.34,Math.sin(u*PI))]}else l=T.ball?T.ball(a.t):[0,R,.42];l=[l[0]*(a.m||1),l[1],l[2]]}
   else if(a?.fire&&!a.fd){if(a.t<a.tc-.075){this.free(dt,9);return}l=[-(a.sx||.1)*(a.m||1),R,.4]}
   if(!l){this.dribble(p,dt);return}
   v1.set(p.pos.x+(fx*l[2]+fz*l[0])*s,l[1],p.pos.z+(fz*l[2]-fx*l[0])*s);v1.x=cl(v1.x,-this.dims.L+R,this.dims.L-R);v1.z=cl(v1.z,-this.dims.W+R,this.dims.W-R);p.tt=9;p.tw=0;b.p.lerp(v1,1-Math.exp(-dt*(a.trick?mix(12,36,cl(a.t/.12)):42)));if(dt>0)b.v.subVectors(b.p,b.prev).divideScalar(dt);this.roll(dt);b.air=false;return}
  const n=Math.max(1,Math.ceil(b.v.length()*dt/.06)),h=dt/n;for(let i=0;i<n;i++)this.step(h);this.roll(dt);
  if(this.state==='play'){const sp=b.v.length();let bp=null,bd=9;for(const q of this.players){if(q.stun>0||(q===b.lockP&&b.lock>0)||q.gk||this.mode==='train'&&!q.ctl||(q.act&&!q.act.soft))continue;const d=hyp(b.p.x-q.pos.x,b.p.z-q.pos.z),rch=(b.passTo===q?.7:b.passTo&&b.passTo.team!==q.team&&sp>5&&b.last!==b.passTo?b.last?.ctl?.33:.4:.52)*q.ch.scale+(q.ctl?.08:0);if(b.shot&&q.team===b.shot.p.team||b.passTo&&b.passTo!==q&&b.passTo.team===q.team&&b.last!==b.passTo&&this.time-b.at<1.5)continue;if(d<rch&&b.p.y<(b.passTo===q?1.35:1.05)&&d<bd){bd=d;bp=q}}
   if(bp){if(sp>14.5||b.shot&&sp>10){if(Math.random()<.4+bp.st.def*.03){v1.set(b.p.x-bp.pos.x,0,b.p.z-bp.pos.z).normalize();b.v.set(b.v.x*-.18+v1.x*2.5,rand(1,3.4),b.v.z*.25+v1.z*3);b.shot=null;b.passTo=null;b.lockP=bp;b.lock=.16;const g=this.GK(bp.team);g.plan=null;this.emit('block',{p:bp})}else{b.lockP=bp;b.lock=.3}}else if(!this.heavy(bp))this.take(bp)}
   // chống kẹt
   if(sp<.4&&!b.own){this.stk=(this.stk||0)+dt;if(this.stk>3){this.stk=0;b.v.set(rand(-3,3),2,-Math.sign(b.p.z)*3)}}else this.stk=0}}
 /** bóng đang có chủ nhưng lăn tự do giữa hai lần chạm */
 free(dt,a){const b=this.b,v=b.v,D=this.dims,s=hyp(v.x,v.z),k=s?Math.max(0,s-a*dt)/s:0;v.x*=k;v.z*=k;if(b.p.y>R+.004||v.y>.05){v.y-=G*dt;b.p.y+=v.y*dt;if(b.p.y<=R){b.p.y=R;v.y=v.y<-1?-v.y*.38:0}}else{b.p.y=R;v.y=0}b.p.x+=v.x*dt;b.p.z+=v.z*dt;if(Math.abs(b.p.x)>D.L-R){b.p.x=Math.sign(b.p.x)*(D.L-R);v.x*=-.3}if(Math.abs(b.p.z)>D.W-R){b.p.z=Math.sign(b.p.z)*(D.W-R);v.z*=-.3}b.air=false;this.roll(dt)}
 /** rê bóng: mỗi nhịp chân đẩy bóng tới trước một đoạn rồi chạy theo. tt: từ lần chạm trước, tau: bao lâu thì chạm lại, tf: chân sẽ chạm */
 dribble(p,dt){const b=this.b,s=p.ch.scale,an=p.an,v=hyp(p.vel.x,p.vel.z),wl=Math.min(1,hyp(p.want.x,p.want.z)),x=b.p.x-p.pos.x,z=b.p.z-p.pos.z,d=hyp(x,z);p.tt=(p.tt??9)+dt;p.tau??=0;
  const go=wl>.08&&p.stun<=0,wa=go?Math.atan2(p.want.x,p.want.z):p.yaw,low=b.p.y<.42;
  if(go||v>1.4){const turn=Math.abs(angd(p.ta??wa,wa)),reach=(turn>.5?.86:.7)*s;
   if(low&&d<reach&&(p.tt>=p.tau-.01||turn>.5&&p.tt>.12))this.touchBall(p,wa,v,go)
   this.free(dt,p.tt<=p.tau?p.bd||3:2.2)}
  else{// đứng lại: gầm giày ghìm bóng trước mũi chân
   const tx=p.pos.x+Math.sin(p.yaw)*.4*s-Math.cos(p.yaw)*.05,tz=p.pos.z+Math.cos(p.yaw)*.4*s+Math.sin(p.yaw)*.05;if(d<.85*s&&low){const k=1-Math.exp(-dt*9),q=Math.min(1,2.4/(hyp(tx-b.p.x,tz-b.p.z)*7+.01));b.v.x=mix(b.v.x,(tx-b.p.x)*7*q,k);b.v.z=mix(b.v.z,(tz-b.p.z)*7*q,k);p.ta=p.yaw;p.tau=0}this.free(dt,1)}
  // chân nào sắp chạm bóng
  const left=p.tau-p.tt;p.tw=low&&d<.95*s&&v>.6?left>=0?S(.13,.02,left):S(.1,.0,-left):0;
  if(b.own===p&&d>1.75*s){b.own=null;b.passTo=p;b.last=p}}
 /** một lần chạm: đặt vận tốc sao cho đúng tau giây sau bóng lại nằm trước chân */
 touchBall(p,wa,v,go){const b=this.b,s=p.ch.scale,an=p.an,tec=p.st.tec,sp=go?p.maxSpd(this.d)*.9*(p.charge>0?.78:1)*Math.min(1,hyp(p.want.x,p.want.z)):v*.5,r=cl(Math.max(v,sp*.7)/6.5),fast=p.sprint&&go;
  let L=(mix(.06,.27,r*r)+(fast?.2:0))*(1.3-.05*tec)*(p.charge>0?.5:1)*(this.open(p.pos,p.team)<1.5?.7:1)*rand(.85,1.15),t0=mix(.3,.46,r)+(fast?.14:0);
  // canh cho lần chạm sau rơi đúng lúc một chân vung tới
  let tau=t0,bd=9;for(const i of[0,1]){const c=an.duty+.6*(1-an.duty);let q=((c-(an.ph+i*.5)%1)%1+1)%1*an.T;for(let n=0;n<4;n++,q+=an.T){const e=Math.abs(q-t0);if(q>.18&&e<bd){bd=e;tau=q;p.tf=i}}}
  const fx=Math.sin(wa),fz=Math.cos(wa),sd=p.tf?-1:1,ux=p.vel.x-fx*sp,uz=p.vel.z-fz*sp,ta=Math.min(tau,hyp(ux,uz)/24)*.5/tau,vx=fx*sp+ux*ta*(2-ta*2),vz=fz*sp+uz*ta*(2-ta*2),d0=.4*s+.04;let X=p.pos.x+vx*tau+fx*d0+fz*sd*.07-b.p.x,Z=p.pos.z+vz*tau+fz*d0-fx*sd*.07-b.p.z;
  const e=(11-tec)*.011*rand(-1,1)*r;[X,Z]=[X+Z*e,Z-X*e];const D=hyp(X,Z)||.01,a=Math.min(8*L/(tau*tau),D/tau/tau*1.9),v0=D/tau+a*tau/2;b.v.x=X/D*v0;b.v.z=Z/D*v0;if(b.p.y<R+.02&&r>.6&&Math.random()<.4)b.v.y=rand(.3,.7);p.bd=a;p.tau=tau;p.tt=0;p.cu=false;p.ta=wa;p.nt=(p.nt||0)+1}
 /** đỡ hỏng: bóng bật ra khỏi chân, ai nhanh hơn thì được. Kỹ thuật càng cao càng hiếm */
 heavy(p){const b=this.b;if(this.mode==='train'||b.hv===p||b.last===p||p.gk)return false;const sp=b.v.length(),v=hyp(p.vel.x,p.vel.z);if(sp<4)return false;const h=.21-.024*p.st.tec+(sp-7)*.014+(b.p.y>.5?.06:0)+(v>5?.03:0)+(this.open(p.pos,p.team)<1.2?.03:0)-(p.ctl?.03:0);if(Math.random()>cl(h,.005,.34))return false;
  const go=hyp(p.want.x,p.want.z)>.1,a=go?Math.atan2(p.want.x,p.want.z):p.yaw,k=rand(2.6,4.1),l=rand(-1.7,1.7);b.v.set(b.v.x*.2+Math.sin(a)*k+Math.cos(a)*l,rand(.7,2),b.v.z*.2+Math.cos(a)*k-Math.sin(a)*l);b.hv=p;b.last=p;b.lockP=p;b.lock=.26;b.passTo=p;b.shot=null;b.ret=null;b.wallBy=null;p.play('trap',.24,{soft:1,m:Math.random()<.5?-1:1});this.emit('heavy',{p});return true}
 /** đỡ được: bóng nảy nhẹ khỏi chân rồi mới vào nhịp rê */
 cushion(p,sp){const b=this.b,q=cl(1.12-.06*p.st.tec+(sp-7)*.03-(p.ctl?.05:0),.12,.95),go=hyp(p.want.x,p.want.z)>.1,a=go?Math.atan2(p.want.x,p.want.z):p.yaw,s=p.ch.scale,t=.3+.1*q,f=.42*s+.5*q*rand(.6,1.1),l=.42*q*rand(-1,1),v=p.maxSpd(this.d)*.85*(go?1:0);const X=p.pos.x+mix(p.vel.x,Math.sin(a)*v,.6)*t+Math.sin(a)*f+Math.cos(a)*l-b.p.x,Z=p.pos.z+mix(p.vel.z,Math.cos(a)*v,.6)*t+Math.cos(a)*f-Math.sin(a)*l-b.p.z;b.v.x=X/t+X*2.2;b.v.z=Z/t+Z*2.2;b.v.y=b.p.y>.5?-.4:sp>5?rand(.5,1.5)*q:0;p.bd=hyp(X,Z)*4.4/t;p.tau=t;p.tt=0;p.ta=a;p.tf=0;p.cu=true}
 /** bóng đẩy hơi xa mà đối phương đứng gần hơn thì bị hớt mất */
 nick(dt){const b=this.b,o=b.own;this.nk=(this.nk||0)-dt;if(!o||o.gk||b.held||this.nk>0||o.iv>0||o.act&&!o.act.soft||this.mode==='train')return;const d=hyp(b.p.x-o.pos.x,b.p.z-o.pos.z);if(d<.92*o.ch.scale||b.p.y>.6)return;for(const q of this.players){if(q.team===o.team||q.gk||q.stun>0||q.act&&!q.act.soft)continue;const e=hyp(b.p.x-q.pos.x,b.p.z-q.pos.z);if(e<.31*q.ch.scale&&e<d-.45){this.nk=2.5;o.charge=0;this.emit('steal',{p:q,o,nick:1});this.take(q);return}}}
 roll(dt){const b=this.b;v1.subVectors(b.p,b.prev);const d=hyp(v1.x,v1.z);if(d>1e-5){const q=new THREE.Quaternion().setFromAxisAngle(v2.set(v1.z/d,0,-v1.x/d),d/R*(b.p.y>.3?.5:1));b.q.premultiply(q)}}
 step(h){const b=this.b,p=b.p,v=b.v,D=this.dims,c=this.court;if(b.shot){b.shot.t+=h;if(p.y>R+.02||b.shot.t<.3){v.x+=b.shot.ax*h;v.z+=b.shot.az*h}}const air=p.y>R+.005||v.y>.05;b.air=air;if(air){v.y-=G*h;if(c.windy&&p.y>1&&!b.shot)v.x+=1.3*h;const dr=1-.06*h;v.x*=dr;v.z*=dr}p.addScaledVector(v,h);
  if(p.y<=R){p.y=R;if(v.y<-.95){this.emit('bounce',{s:-v.y,pos:p});v.y*=-c.rest;v.x*=.9;v.z*=.9;if(c.bump){v.x+=rand(-.5,.5);v.z+=rand(-.5,.5);v.y*=rand(.75,1.25)}if(c.id==='alley'&&c0(this))this.fx.burst('drop',p,5,1.6,{col:'#cfe0ff',s:.07,life:.35,up:1.4,g:9})}else{v.y=0;const s=hyp(v.x,v.z),k=Math.max(0,s-(c.roll+s*.09)*h)/(s||1);v.x*=k;v.z*=k}}
  if(Math.abs(p.z)>D.W-R){const s=Math.sign(p.z);p.z=s*(D.W-R);if(v.z*s>.0){const sp=Math.abs(v.z);v.z*=-c.wall;if(sp>1.5){this.emit('wall',{s:sp,pos:p});b.wallHit=true;if(b.wallBy)this.emit('wallhit',{p:b.wallBy});if(b.shot&&b.shot.t>.15)b.shot=null}}}
  const ax=Math.abs(p.x),sx=Math.sign(p.x);const inG=Math.abs(p.z)<GW/2,L=D.L;
  if(ax>L-.25&&ax<L+.2){// cột, xà
   if(c.bar!==undefined&&c.bar){for(const e of[-1,1])this.post(p.x-sx*L,p.z-e*GW/2,'xz',p.y<c.gh+.1);if(inG)this.post(p.x-sx*L,p.y-c.gh,'xy',true)}else for(const e of[-1,1])if(p.y<.65)this.post(p.x-sx*L,p.z-e*GW/2,'xz',true,.18)}
  if(ax>L-R){if(b.inGoal||(inG&&p.y<c.gh)){if(!b.inGoal&&ax>L+R&&this.state==='play'){b.inGoal=true;this.goal(sx)}if(b.inGoal){if(ax>L+GD-.1){p.x=sx*(L+GD-.1);if(Math.abs(v.x)>1){const G2=this.court.goals[sx>0?1:0];G2.hit(p.z,p.y,Math.min(1.2,Math.abs(v.x)/16));this.emit('net',{s:Math.abs(v.x),pos:p})}v.x*=-.12;v.z*=.35;v.y*=.5}if(ax<L+R&&v.x*sx<0)v.x*=-.1;if(Math.abs(p.z)>GW/2-R){p.z=Math.sign(p.z)*(GW/2-R);v.z*=-.3}if(p.y>c.gh-R&&c.bar){p.y=c.gh-R;v.y=-Math.abs(v.y)*.3}}}
   else{p.x=sx*(L-R);if(v.x*sx>0){const sp=Math.abs(v.x);v.x*=-c.wall*(p.y>.9?.5:1);if(sp>1.5)this.emit('wall',{s:sp,pos:p});if(b.shot){const s=b.shot;b.shot=null;this.GK(sx>0?1:0).plan=null;if(this.state==='play'){this.emit('wide',{p:s.p,over:p.y>c.gh&&inG,D:Math.abs(p.z)})}}}}}else if(b.inGoal&&this.state==='play')b.inGoal=false}
 post(dx,dy,ax,on,rr=.055){if(!on)return;const d=hyp(dx,dy),m=R+rr,v=this.b.v,p=this.b.p;if(d>=m||d<1e-5)return;const nx=dx/d,ny=dy/d;p.x+=nx*(m-d);const vn=ax==='xz'?v.x*nx+v.z*ny:v.x*nx+v.y*ny;if(ax==='xz')p.z+=ny*(m-d);else p.y+=ny*(m-d);if(vn<0){const k=1.62*vn;v.x-=k*nx;if(ax==='xz')v.z-=k*ny;else v.y-=k*ny;if(this.b.shot){this.emit('post',{p:this.b.shot.p,s:-vn,pos:p});this.b.shot=null}}}
 goal(sx){const t=sx>0?0:1,b=this.b;let p=b.last;const own=p.team!==t;if(own)p=this.lastAtt?.team===t?this.lastAtt:this.T(t).sort((a,c)=>a.pos.distanceTo(b.p)-c.pos.distanceTo(b.p))[0];if(!own&&!b.shot)this.stat.shots[t]++;this.score[t]++;this.lastGoal={team:t,p,own,special:!!b.shot?.special,bike:!!b.shot?.bike,at:this.rec.length};(this.goals||(this.goals=[])).push({t,own,n:p.def.name});this.state='goal';this.st=0;this.excite=1.3;this.addFire(1-t,22);this.players.forEach(q=>{q.charge=0;if(q.act&&!['bike','dive','stumble','shoot'].includes(q.act.n))q.act=null});this.fx.confetti(this.court.L,this.court.W);this.emit('goal',this.lastGoal)}
 // ---- ghi hình để chiếu lại
 record(rdt){this.rt=(this.rt||0)+rdt;if(this.rt<1/62)return;const dt=this.rt;this.rt=0;const n=this.players.length,f=this.rec.length>=420?this.rec.shift():new Float32Array(n*78+9);let o=0;for(const p of this.players){const g=p.ch.group,h=p.ch.bones.hips;f[o++]=g.position.x;f[o++]=g.position.y;f[o++]=g.position.z;f[o++]=g.rotation.y;f[o++]=h.position.x;f[o++]=h.position.y;f[o++]=h.position.z;f[o++]=p.ch.uEx.value;for(const b of p.ch.blist){f[o++]=b.quaternion.x;f[o++]=b.quaternion.y;f[o++]=b.quaternion.z;f[o++]=b.quaternion.w}o+=2}const b=this.b;f[o++]=b.p.x;f[o++]=b.p.y;f[o++]=b.p.z;f[o++]=b.q.x;f[o++]=b.q.y;f[o++]=b.q.z;f[o++]=b.q.w;f[o++]=dt;f[o++]=b.shot?1:0;this.rec.push(f)}
 play(i){const f=this.rec[Math.max(0,Math.min(this.rec.length-1,i|0))];if(!f)return;let o=0;for(const p of this.players){const g=p.ch.group,h=p.ch.bones.hips;g.position.set(f[o],f[o+1],f[o+2]);g.rotation.y=f[o+3];h.position.set(f[o+4],f[o+5],f[o+6]);p.ch.uEx.value=f[o+7];o+=8;for(const b of p.ch.blist){b.quaternion.set(f[o],f[o+1],f[o+2],f[o+3]);o+=4}o+=2}this.rb={p:new V(f[o],f[o+1],f[o+2]),q:new THREE.Quaternion(f[o+3],f[o+4],f[o+5],f[o+6]),dt:f[o+7]};return this.rb}
 dispose(){this.players.forEach(p=>p.ch.dispose())}
}
const c0=m=>m.court.isNight,p0=c=>c.pos.x+c.dir*.42;
TRICKS.bike={n:'NGẢ BÀN ĐÈN',pts:34,dur:0,ev:[9,9]};
