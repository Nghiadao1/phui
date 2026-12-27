// Phòng chơi online P2P. Máy tạo phòng chạy trận thật; máy khác gửi phím bấm lên và nhận tư thế nhân vật về để vẽ.
// Máy chủ PeerJS công cộng chỉ dùng để hai máy tìm thấy nhau; dữ liệu trận đi thẳng giữa các máy (hoặc qua trạm TURN khi mạng chặn).
import * as THREE from 'three';
import {Peer} from 'peerjs';
import {byId} from './skins.js';
import {angd,cl,mix} from './anim.js';
import {NF} from './roster.js';
export const VER='phui-3.3',MAX=NF*2;
export const COL=['#ffe14a','#7df0ff','#5dff6a','#ff9af0','#ffb05a','#c9b3ff','#ff8f80','#c4f07a'];
import {CMD} from './cmd.js';
const AB='ABCDEFGHJKMNPQRSTUVWXYZ23456789',ACT=['pass','shoot','trick','wall','special'],ST=['intro','ready','play','goal','special','end','half'];
const rnd=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>AB[b%AB.length]).join('');
export const cleanCode=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);
export const cleanNick=s=>String(s||'').replace(/[<>&"'`\u0000-\u001f]/g,'').trim().slice(0,12);
const V=THREE.Vector3;
/** chữ từ máy khác gửi sang có thể được in ra màn hình: bỏ các ký tự chèn được mã */
const safe=(k,v)=>typeof v==='string'?v.replace(/[<>&"'`]/g,'').slice(0,300):v;

/** Phím của người ở máy khác. Đếm số lần nhấn/nhả để không rơi phím khi mất gói. */
export class RemoteInput{
 constructor(){this.x=0;this.z=0;this.sprint=false;this.hit={};this.held={};this.rel={};this.used='kb';this.p=[0,0,0,0,0];this.r=[0,0,0,0,0];this.np=[0,0,0,0,0];this.nr=[0,0,0,0,0];this.hd=0;this.seq=-1;this.cmd='';this.jock=this.tp=false;this.cq=[];this.cn=0}
 recv(b){const d=new Uint8Array(b);if(d.length!==20)return;const s=d[0]|d[1]<<8;if(this.seq>=0&&((s-this.seq)&65535)>32767)return;if(this.seq<0){for(let i=0;i<5;i++){this.p[i]=d[6+i];this.r[i]=d[11+i]}this.cn=d[16]}this.seq=s;/* lệnh chạm, vuốt: gói mang ba lệnh gần nhất phòng khi rớt gói */for(let n=Math.min(3,d[16]-this.cn&255);n>0;n--){const c=CMD[d[16+n]];if(c&&this.cq.length<4)this.cq.push(c)}this.cn=d[16];this.x=(d[2]-127)/127;this.z=(d[3]-127)/127;const l=Math.hypot(this.x,this.z);if(l<.05)this.x=this.z=0;else if(l>1){this.x/=l;this.z/=l}this.sprint=!!(d[4]&1);this.jock=!!(d[4]&2);this.tp=!!(d[4]&4);this.hd=d[5];for(let i=0;i<5;i++){this.np[i]=d[6+i];this.nr[i]=d[11+i]}}
 poll(){this.cmd=this.cq.shift()||'';ACT.forEach((k,i)=>{const h=this.np[i]!==this.p[i];let r=this.nr[i]!==this.r[i];this.hit[k]=h;this.held[k]=!!(this.hd>>i&1)||h;if(h){this.p[i]=this.np[i];r=false}this.rel[k]=r;if(r)this.r[i]=this.nr[i]})}
}

const HD=28,PN=13,QN=17,PS=PN+QN*2;// số ô int16: phần đầu, thông tin và góc xương của mỗi người. 10 người vẫn gọn trong một gói mạng (khoảng 1000 byte)
const q15=v=>Math.max(-32767,Math.min(32767,Math.round(v)));
const wrap=a=>a-Math.PI*2*Math.round(a/(Math.PI*2));
/** góc xoay gói trong 32 bit: bỏ số lớn nhất, ba số còn lại mỗi số 10 bit */
const Q4=[0,0,0,0],K10=511*Math.SQRT2;
function pack(q,a,o){Q4[0]=q.x;Q4[1]=q.y;Q4[2]=q.z;Q4[3]=q.w;let m=0;for(let i=1;i<4;i++)if(Math.abs(Q4[i])>Math.abs(Q4[m]))m=i;const s=(Q4[m]<0?-1:1)*K10;let u=m;for(let i=0;i<4;i++)if(i!==m)u=u*1024+Math.max(0,Math.min(1023,Math.round(Q4[i]*s)+512));a[o]=u&65535;a[o+1]=Math.floor(u/65536)}
function unpack(a,o,q){let u=(a[o+1]&65535)*65536+(a[o]&65535),r=0;const m=Math.floor(u/1073741824);for(let i=3;i>=0;i--)if(i!==m){const v=(u%1024-512)/K10;u=Math.floor(u/1024);Q4[i]=v;r+=v*v}Q4[m]=Math.sqrt(Math.max(0,1-r));return q.set(Q4[0],Q4[1],Q4[2],Q4[3])}
function encode(M,T,mid){const n=M.players.length,b=new ArrayBuffer(4+(HD+n*PS)*2);new Float32Array(b,0,1)[0]=T;const a=new Int16Array(b,4),B=M.b,ix=p=>p?M.players.indexOf(p):-1;const q=B.q,qs=(q.w<0?-1:1)*32767;
 a.set([ST.indexOf(M.state),q15(M.st*100),M.score[0],M.score[1],q15(M.fire[0]*100),q15(M.fire[1]*100),M.chain[0].n,M.chain[1].n,q15(M.ts*1000),ix(B.own),B.shot?B.shot.special?2:1:0,ix(M.sp?.p),M.sp?M.sp.ph:0,q15(B.p.x*500),q15(B.p.y*500),q15(B.p.z*500),q15(B.v.x*300),q15(B.v.y*300),q15(B.v.z*300),q15(q.x*qs),q15(q.y*qs),q15(q.z*qs),mid,M.half,q15(Math.min(600,M.clock)*50)]);
 let o=HD;for(const p of M.players){const g=p.ch.group,h=p.ch.bones.hips.position;a[o++]=q15(p.pos.x*1000);a[o++]=q15(p.pos.z*1000);a[o++]=q15(p.pos.y*1000);a[o++]=q15(wrap(p.yaw)*10000);a[o++]=q15(wrap(g.rotation.y)*10000);a[o++]=q15(h.x*8000);a[o++]=q15(h.y*8000);a[o++]=q15(h.z*8000);a[o++]=p.ch.uEx.value;a[o++]=q15(p.vel.x*1000);a[o++]=q15(p.vel.z*1000);a[o++]=q15(p.charge*1000);a[o++]=p.ctl?p.ctl.n:0;
  for(const b of p.ch.blist){pack(b.quaternion,a,o);o+=2}}
 return b}
const _p=new THREE.Quaternion(),_q=new THREE.Quaternion();
const rq=(a,o,q)=>{const x=a[o]/32767,y=a[o+1]/32767,z=a[o+2]/32767;return q.set(x,y,z,Math.sqrt(Math.max(0,1-x*x-y*y-z*z)))};

export class Net{
 /** hooks: room(), start(msg), event(t,d), unrep(), lobby(), left(n), closed(lý do), status(chữ) */
 constructor(hooks){this.h=hooks;this.reset()}
 reset(){this.host=false;this.guest=false;this.on=false;this.code='';this.P=[];this.room=null;this.me=0;this.peer=null;this.c=null;this.T=0;this.sent=0;this.live=false;this.clearPlay()}
 clearPlay(){this.buf=[];this.q=[];this.rt=-1;this.evT=-1;this.lt=undefined;this.gap=0;this.pc=[0,0,0,0,0];this.rc=[0,0,0,0,0];this.is=0;this.li=0;this.cc=0;this.cl=[0,0,0]}
 mk(id){const o={debug:0};if(Net.server)Object.assign(o,Net.server);return new Peer(id,o)}
 err(e){return{network:'Không nối được máy chủ tìm phòng. Kiểm tra mạng rồi thử lại.','server-error':'Máy chủ tìm phòng đang bận, thử lại sau.','socket-error':'Mất kết nối tới máy chủ tìm phòng.','socket-closed':'Mất kết nối tới máy chủ tìm phòng.','browser-incompatible':'Trình duyệt này không hỗ trợ chơi online.','peer-unavailable':'Không tìm thấy phòng này. Kiểm tra lại mã.',webrtc:'Hai máy không nối được với nhau.'}[e?.type]||'Lỗi kết nối, thử lại.'}
 // ---------- chủ phòng
 create(nick,pick,opt={}){this.reset();this.on=this.host=true;this.me=1;this.P=[{n:1,nick,team:0,pick}];this.room={court:0,night:0,diff:1,lock:1,half:2,...opt,playing:0};let tries=0;
  const go=()=>{this.code=rnd(5);const p=this.peer=this.mk('phui-'+this.code.toLowerCase());let ok=false;
   p.on('open',()=>{ok=true;this.ready=true;this.h.room()});
   p.on('connection',c=>this.guestIn(c));p.on('disconnected',()=>{if(this.peer===p&&ok&&!p.destroyed)setTimeout(()=>{try{this.peer===p&&p.disconnected&&!p.destroyed&&p.reconnect()}catch{}},1500)});
   p.on('error',e=>{if(this.peer!==p)return;if(e.type==='unavailable-id'&&!ok&&tries++<5){p.destroy();return go()}if(!ok){this.leave();this.h.closed(this.err(e))}})};
  this.ready=false;go();this.beat()}
 guestIn(c){let P=null;c.on('data',d=>{c.seen=performance.now();if(typeof d!=='string'||d.length>4000)return;let m;try{m=JSON.parse(d,safe)}catch{return}
   if(m.t==='hi'&&!P){if(m.v!==VER)return this.kick(c,'Hai máy đang dùng hai phiên bản game khác nhau. Tải lại cùng một file PHUI.html nhé.');if(this.P.length>=MAX)return this.kick(c,`Phòng đã đủ ${MAX} người.`);let n=2;while(this.P.some(p=>p.n===n))n++;const team=this.P.filter(p=>p.team===0).length<NF?0:1;
    P={n,nick:cleanNick(m.nick)||'Khách '+n,team,pick:'',c,input:new RemoteInput};P.pick=this.free(m.pick,P);this.P.push(P);this.push();this.h.room();return}
   if(!P)return;if(m.t==='set'){if(m.nick!==undefined)P.nick=cleanNick(m.nick)||P.nick;if((m.team===0||m.team===1)&&m.team!==P.team&&this.P.filter(p=>p.team===m.team).length<NF)P.team=m.team;if(m.pick)P.pick=this.free(m.pick,P);this.push();this.h.room()}
   if(m.t==='skip'&&this.live)this.h.skip()});
  const bye=()=>{if(!P||P.gone)return;P.gone=true;this.P=this.P.filter(p=>p!==P);this.h.left(P.n,P.nick);this.all({t:'left',n:P.n,nick:P.nick});this.push();this.h.room()};c.on('close',bye);c.on('error',bye);c.bye=bye;
  this.fast(c,b=>P?.input.recv(b))}
 kick(c,why){try{c.send(JSON.stringify({t:'no',why}))}catch{}setTimeout(()=>c.close(),600)}
 /** không cho hai người chọn trùng nhân vật */
 free(id,P){const d=byId(id)||byId('ti'),b=x=>String(x).split('.')[0],used=this.P.filter(p=>p!==P).map(p=>b(p.pick));if(!used.includes(b(d.id)))return d.id;if(P.pick&&!used.includes(b(P.pick)))return P.pick;return['ti','trinh','bay','khoa','son','ut','hung','loan','cuong','map','linh','nam'].find(k=>!used.includes(k))}
 view(){return{...this.room,code:this.code,list:this.P.map(({n,nick,team,pick})=>({n,nick,team,pick}))}}
 push(){if(this.host)for(const p of this.P)if(p.c)this.to(p.c,{t:'room',room:this.view(),you:p.n})}
 to(c,o){try{c.open&&c.send(JSON.stringify(o))}catch{}}
 all(o){const s=JSON.stringify(o);for(const p of this.P)if(p.c?.open)try{p.c.send(s)}catch{}}
 begin(teams){this.clearPlay();this.T=0;this.acc=1;this.mid=((this.mid||0)+1)%1000;this.live=true;this.room.playing=1;for(const p of this.P)if(p.input){const s=p.input;p.input=new RemoteInput;p.input.seq=-1;p.playing=true}const r=this.room;const m={t:'start',mid:this.mid,lock:r.lock,teams,court:r.court,night:r.night,diff:r.diff,half:r.half,humans:this.P.map(({n,nick,team,pick})=>({n,nick,team,pick}))};for(const p of this.P)if(p.c)this.to(p.c,{...m,you:p.n});this.push();return m}
 stopLive(){this.live=false;if(this.host&&this.room){this.room.playing=0;this.all({t:'lobby'});this.push()}}
 /** bọc emit của trận: gửi sự kiện cho máy khác rồi xử lý tại chỗ */
 wrapEmit(M,emit){return(t,d={})=>{if(t!=='switch'&&t!=='turnover'){const m=M(),o={};for(const k in d){const v=d[k];if(v===null||v===undefined)continue;if(v.ch&&v.def)o[k]={_p:m.players.indexOf(v)};else if(v.isVector3)o[k]={_v:[+v.x.toFixed(2),+v.y.toFixed(2),+v.z.toFixed(2)]};else if(typeof v!=='object'&&typeof v!=='function')o[k]=v}
   const x={t:'e',T:this.T,e:t,d:o,s:m.score};if(t==='end'){x.win=m.win;x.stat=m.stat}if(t==='goal')x.goals=m.goals;this.all(x)}emit(t,d)}}
 wrapFx(fx){const o=Object.create(fx);o.burst=(k,p,n,sp,q={})=>{this.all({t:'x',T:this.T,k,p:[+p.x.toFixed(2),+p.y.toFixed(2),+p.z.toFixed(2)],n,sp,q});fx.burst(k,p,n,sp,q)};o.confetti=(L,W)=>{this.all({t:'c',T:this.T,L,W});fx.confetti(L,W)};return o}
 /** gọi trước mỗi lần trận tính một khung */
 tick(dt){this.T+=dt}
 send(M,dt){this.acc+=dt;const n=this.P.filter(p=>p.c).length;if(!n||this.acc<(n>2?1/31:1/61))return;this.acc=0;const b=encode(M,this.T,this.mid);for(const p of this.P){const f=p.c?.f;if(f?.readyState==='open'&&f.bufferedAmount<60000)try{f.send(b)}catch{}}}
 // ---------- khách
 join(code,nick,pick){this.reset();this.on=this.guest=true;this.code=cleanCode(code);const p=this.peer=this.mk('phui-k'+rnd(12).toLowerCase());let got=false,opened=false;const t0=Date.now(),fail=w=>{if(this.peer!==p)return;this.leave();this.h.closed(w)};
  p.on('error',e=>{if(got||this.peer!==p)return;if(e.type==='peer-unavailable'&&Date.now()-t0<14000){this.h.retry?.();setTimeout(()=>{if(this.peer===p&&!got&&!p.destroyed)dial()},2500);return}fail(this.err(e))});
  p.on('open',()=>{if(!opened){opened=true;dial()}});
  const dial=()=>{if(p.disconnected){fail(this.err({type:'network'}));return}const c=this.c=p.connect('phui-'+this.code.toLowerCase(),{serialization:'raw',reliable:true});c.on('open',()=>{this.to(c,{t:'hi',v:VER,nick,pick})});this.fast(c,b=>this.snap(b));
   c.on('data',d=>{c.seen=performance.now();if(typeof d!=='string')return;let m;try{m=JSON.parse(d,safe)}catch{return}
    if(m.t==='room'){got=true;this.room=m.room;this.P=m.room.list;this.me=m.you;this.h.room()}else if(m.t==='no'){fail(String(m.why))}else if(m.t==='start'){this.clearPlay();this.live=true;this.mid=m.mid;this.me=m.you;this.h.start(m)}else if(m.t==='lobby'){const w=this.live;this.live=false;if(w)this.h.lobby()}
    else if(['e','x','c','unrep','left'].includes(m.t)&&this.live){m.at=performance.now();if(m.T===undefined)m.T=-1;this.q.push(m)}});
   c.on('close',()=>{if(this.c===c)fail(got?'Chủ phòng đã rời, phòng đóng rồi.':'Không vào được phòng.')});c.on('error',()=>{if(this.c===c)fail('Mất kết nối với chủ phòng.')})};
  setTimeout(()=>{if(!got)fail('Chờ lâu quá không vào được. Mạng của một trong hai máy có thể đang chặn kết nối trực tiếp.')},20000);this.beat()}
 set(o){if(this.host){const P=this.P[0];if(o.nick!==undefined)P.nick=cleanNick(o.nick)||P.nick;if(o.team!==undefined&&this.P.filter(p=>p!==P&&p.team===o.team).length<NF)P.team=o.team;if(o.pick)P.pick=this.free(o.pick,P);if(o.room)Object.assign(this.room,o.room);this.push();this.h.room()}else if(this.c)this.to(this.c,{t:'set',...o})}
 // ---------- chung
 /** kênh nhanh, cho phép rơi gói, dùng cho tư thế và phím bấm */
 fast(c,fn){const mk=()=>{if(c.f||!c.peerConnection)return;const f=c.f=c.peerConnection.createDataChannel('f',{negotiated:true,id:77,ordered:false,maxRetransmits:0});f.binaryType='arraybuffer';f.onmessage=e=>{c.seen=performance.now();if(e.data instanceof ArrayBuffer)fn(e.data)}};c.seen=performance.now();mk();c.on('open',()=>{c.seen=performance.now();mk()})}
 beat(){clearInterval(this.hb);this.hb=setInterval(()=>{const t=performance.now(),cs=this.host?this.P.map(p=>p.c).filter(Boolean):this.c?[this.c]:[];for(const c of cs){if(!c.open)continue;this.to(c,{t:'hb'});if(t-c.seen>12000){c.bye?.();c.close()}}},1000)}
 /** quay lại từ app khác: nối lại máy chủ tìm phòng ngay để bạn bè còn thấy phòng */
 wake(){const p=this.peer,t=performance.now();for(const q of this.P)if(q.c)q.c.seen=t;if(this.c)this.c.seen=t;try{if(this.host&&p&&p.disconnected&&!p.destroyed)p.reconnect()}catch{}}
 leave(){clearInterval(this.hb);const p=this.peer;this.reset();if(p)setTimeout(()=>{try{p.destroy()}catch{}},50)}
 skip(){if(this.guest)this.to(this.c,{t:'skip'})}
 input(i){const c=this.c;if(!this.live||c?.f?.readyState!=='open')return;let hd=0;ACT.forEach((k,j)=>{if(i.hit[k])this.pc[j]=this.pc[j]+1&255;if(i.held[k])hd|=1<<j;if(i.rel[k])this.rc[j]=this.rc[j]+1&255});if(i.cmd){this.cc=this.cc+1&255;this.cl=[CMD.indexOf(i.cmd),...this.cl].slice(0,3)}this.is=this.is+1&65535;c.f.send(new Uint8Array([this.is&255,this.is>>8,Math.round(i.x*127)+127,Math.round(i.z*127)+127,(i.sprint?1:0)|(i.jock?2:0)|(i.tp?4:0),hd,...this.pc,...this.rc,this.cc,...this.cl]).buffer)}
 snap(b){if(!this.live||b.byteLength<4+HD*2)return;const T=new Float32Array(b,0,1)[0],a=new Int16Array(b,4),B=this.buf;if(a[22]!==this.mid)return;let i=B.length;while(i&&B[i-1].T>T)i--;if(i&&B[i-1].T===T)return;B.splice(i,0,{T,a});if(B.length>150)B.shift()}
 /** xử lý các sự kiện đã tới giờ; rep: đang chiếu lại thì chỉ chờ lệnh hết chiếu lại */
 pump(M,rep){while(this.q.length){const m=this.q[0];if(!rep()&&m.T>this.rt&&performance.now()-m.at<(m.e==='replay'?140:700))break;this.q.shift();const P=o=>o&&typeof o==='object'?(o._p!==undefined?M.players[o._p]:o._v?new V(...o._v):o):o,old=performance.now()-m.at>2500;
   if(m.t==='unrep'){this.h.unrep();continue}if(m.t==='left'){this.h.left(m.n,cleanNick(m.nick));continue}
   if(m.t==='x'){if(!old)M.fx.burst(m.k,new V(...m.p),Math.min(40,m.n),m.sp,m.q);continue}if(m.t==='c'){M.fx.confetti(m.L,m.W);continue}
   if(old&&!['goal','replay','end','special','spkick'].includes(m.e))continue;const d={};for(const k in m.d)d[k]=P(m.d[k]);M.score[0]=m.s[0];M.score[1]=m.s[1];this.evT=Math.max(this.evT,m.T);
   if(m.e==='goal'){M.lastGoal=d;M.goals=m.goals;M.state='goal';M.st=0;M.excite=1.3}if(m.e==='special'){M.state='special';M.sp={p:d.p,ph:0,def:d.p.def.sp}}if(m.e==='end'){M.win=m.win;M.stat=m.stat;M.state='end'}
   if(m.e==='net')M.court.goals[d.pos.x>0?1:0].hit(d.pos.z,d.pos.y,Math.min(1.2,d.s/16));this.h.event(m.e,d)}}
 /** máy khách: lấy hai mốc tư thế quanh thời điểm đang vẽ rồi nội suy */
 step(M,dt,rep){const B=this.buf,n=B.length;if(n){const nw=B[n-1].T;if(nw!==this.lt){const g=nw-(this.lt??nw);this.lt=nw;this.gap=Math.max(this.gap*.985,Math.min(.25,g))}const want=nw-Math.max(.035,Math.min(.2,this.gap*1.6));if(this.rt<0||Math.abs(want-this.rt)>.4)this.rt=want;else{this.rt+=dt;const e=want-this.rt;this.rt+=cl(e*.08,-dt*.5,dt*.5)}}
  this.pump(M,rep);if(rep())return;
  let i=0;while(i<n&&B[i].T<=this.rt)i++;if(!n)return;const a=B[Math.max(0,i-1)],b=B[Math.min(n-1,i)];const u=b.T>a.T?cl((this.rt-a.T)/(b.T-a.T)):1;this.apply(M,a,b,u,dt);if(i>3)B.splice(0,i-3);
  // hiệu ứng tính tại chỗ cho nhẹ đường truyền
  if(M.sp){const s=M.sp;if(s.ph===0){s.em=(s.em||0)+dt*26;while(s.em>1){s.em--;M.fx.aura(s.def,s.p.pos,s.p.h,dt)}}else if(s.ph===2)M.fx.shotTrail(s.def,M.b.p)}
  for(const p of M.players)if(p.vel.length()>5.8&&Math.random()<dt*9)M.fx.add('dust',p.pos.x,.06,p.pos.z,{s:.08,s1:.3,life:.4,col:'#f4e6d0',a:.7,vy:.3});
  if(M.b.own){const s=M.b.own;s.an.ph=(s.an.ph+dt/mix(.86,.5,cl(s.vel.length()/6.5)))%1}
  M.excite=Math.max(0,M.excite-dt*(M.state==='goal'?.05:.35));if(M.state!=='end')M.record(dt)}
 apply(M,A,Bs,u,dt){const a=A.a,b=Bs.a,c=u<.5?a:b,f=(i,k)=>mix(a[i],b[i],u)/k;if(A.T+.002>=this.evT){const ns=ST[c[0]]||'play';/* bàn thắng và hết trận chỉ đổi khi tin báo đã tới, vì hai kênh có thể tới lệch nhau */if(ns==='goal'&&M.state!=='goal'||ns==='end'&&M.state!=='end')return this.pose(M,a,b,c,f,u);M.state=ns;M.st=c[1]/100;M.score[0]=c[2];M.score[1]=c[3];M.half=c[23];M.clock=c[24]/50;if(c[11]>=0&&M.state==='special'){const p=M.players[c[11]];if(!M.sp||M.sp.p!==p)M.sp={p,def:p.def.sp};M.sp.ph=c[12]}else M.sp=null}
  this.pose(M,a,b,c,f,u)}
 pose(M,a,b,c,f,u){M.fire[0]=c[4]/100;M.fire[1]=c[5]/100;M.chain[0].n=c[6];M.chain[1].n=c[7];M.ts=c[8]/1000;const B=M.b;B.own=c[9]>=0?M.players[c[9]]:null;B.shot=c[10]?{special:c[10]===2,p:B.last}:null;const jb=Math.hypot(b[13]-a[13],b[15]-a[15])/500>2.5;const ub=jb?1:u,fb=(i,k)=>mix(a[i],b[i],ub)/k;B.p.set(fb(13,500),fb(14,500),fb(15,500));B.v.set(f(16,300),f(17,300),f(18,300));B.q.copy(rq(a,19,_p)).slerp(rq(b,19,_q),u);
  let o=HD;for(const p of M.players){const j=Math.hypot(b[o]-a[o],b[o+1]-a[o+1])>900,k=j?1:u,g=(i,s)=>mix(a[o+i],b[o+i],k)/s,ang=i=>{const s=a[o+i]/10000;return j?b[o+i]/10000:s+angd(s,b[o+i]/10000)*k},G=p.ch.group;p.pos.set(g(0,1000),g(2,1000),g(1,1000));p.yaw=ang(3);G.position.set(p.pos.x,0,p.pos.z);G.rotation.y=ang(4);p.ch.bones.hips.position.set(g(5,8000),g(6,8000),g(7,8000));p.ch.uEx.value=c[o+8];p.vel.set(g(9,1000),0,g(10,1000));p.charge=c[o+11]/1000;const n=c[o+12];p.ctl=n?M.humans.find(h=>h.n===n)||null:null;if(p.ctl)p.ctl.p=p;
   let q=o+PN;for(const bn of p.ch.blist){bn.quaternion.copy(unpack(a,q,_p)).slerp(unpack(b,q,_q),k);q+=2}o+=PS}}
}
