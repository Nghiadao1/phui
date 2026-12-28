// Đỡ bước một: chuyền thử nhiều loại bóng tới một người đứng hoặc đang chạy, xem bóng văng bao xa sau lần chạm đầu
PHUI.test=1;PHUI.cfg.seen=1;PHUI.start({court:0,night:0,mode:'watch'});PHUI.run(5);const M=PHUI.M,T0=performance.now(),R=Math.random,out=[];const em=M.emit;let ev=null;M.emit=(k,d)=>{if(['block','heavy'].includes(k))ev=k};
const qt=(a,q)=>{a=[...a].sort((x,y)=>x-y);return a.length?+a[Math.min(a.length-1,a.length*q|0)].toFixed(2):null};
for(const[ten,D,o]of[['sệt 8m',8,{flat:1}],['sệt 18m',18,{flat:1}],['bổng 12m',12,{lob:1}],['bổng 18m',18,{lob:1}],['bổng 23m',23,{lob:1}]])for(const tec of[4,7,10]){const mx=[],bad={block:0,heavy:0,mat:0,truot:0};let n=0;
 for(let i=0;i<70&&performance.now()-T0<55000;i++){const A=M.T(0),p=A[0],q=A[1];M.state='play';M.clock=99;M.plan=null;M.players.forEach((a,j)=>{a.stun=a===q?0:99;a.act=null;a.vel.set(0,0,0);a.pos.set(-17+j*.1,0,j%2?10:-10);a.run=null;a.hold=0;a.cd=0;a.want.set(0,0,0)});const run=i%2;q.st={...q.st,tec};
  p.pos.set(-13,0,(R()-.5)*8);q.pos.set(-13+D,0,(R()-.5)*8);if(run)q.vel.set(3+R()*2,0,(R()-.5)*3);const b=M.b;b.p.set(p.pos.x+.4,.115,p.pos.z);b.v.set(0,0,0);b.own=p;b.hv=null;b.shot=null;M.doPass(p,q,o);ev=null;let t=0,c=null,m=0;
  while(t<5){M.update(1/60);t+=1/60;if(M.state!=='play')break;const d=Math.hypot(b.p.x-q.pos.x,b.p.z-q.pos.z);if(c===null){if(b.own===q||ev)c=t}if(ev){bad[ev]++;ev=null}if(c!==null){m=Math.max(m,d);if(t-c>1.1)break}}
  n++;if(c===null)bad.truot++;else{mx.push(m);if(b.own!==q)bad.mat++}q.stun=99}
 out.push(`${ten} kt${tec}: văng giữa ${qt(mx,.5)} p90 ${qt(mx,.9)} max ${qt(mx,1)} | dội ${bad.block} hỏng ${bad.heavy} chưa giữ được ${bad.mat} không chạm ${bad.truot} /${n}`)}out.join('\n')
