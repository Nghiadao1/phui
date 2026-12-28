// Người chơi nhận bóng: chuyền cho người chơi trong lúc cần gạt để yên, giữ hướng gôn, giữ ngang hoặc ngược; đếm số lần tới được bóng
PHUI.test=1;PHUI.cfg.seen=1;PHUI.start({court:0,night:0,mode:'quick',np:1});PHUI.run(5);const M=PHUI.M,T0=performance.now(),R=Math.random,out=[],h=M.humans[0];h.input.poll=()=>{};const gk=[M.GK(0),M.GK(1)];
for(const[ten,o,D]of[['sệt',{flat:1},9],['bổng',{lob:1},14],['chọc khe',{thru:1},9]])for(const[cg,x,z]of[['để yên',0,0],['hướng gôn',1,0],['chéo',.7,.7],['ngang',0,1],['lùi',-1,0]]){let ok=0,n=0,gan=[],cho=[];
 for(let i=0;i<40&&performance.now()-T0<56000;i++){const A=M.T(0),p=A[0],q=A[1];M.state='play';M.clock=99;M.players.forEach((a,j)=>{a.plan=null;a.stun=a===q?0:99;a.act=null;a.vel.set(0,0,0);a.pos.set(-17+j*.1,0,j%2?10:-10);a.run=null;a.cd=0;a.want.set(0,0,0)});
  p.pos.set(-9,0,(R()-.5)*8);const an=(R()-.5)*1.6;q.pos.set(-9+D*Math.cos(an),0,p.pos.z+D*Math.sin(an)*.8);q.vel.set((R()-.2)*3,0,(R()-.5)*3);const b=M.b;b.p.set(p.pos.x+.4,.115,p.pos.z);b.v.set(0,0,0);b.own=p;b.hv=null;b.shot=null;M.sw(h,q);h.input.x=x;h.input.z=z;M.doPass(p,q,{...o});let t=0,m=9;
  while(t<3.5){h.input.x=x;h.input.z=z;h.input.sprint=false;M.update(1/60);t+=1/60;if(M.state!=='play')break;m=Math.min(m,Math.hypot(b.p.x-q.pos.x,b.p.z-q.pos.z));if(b.own===q)break}
  n++;if(b.own===q){ok++;cho.push(t)}else gan.push(m)}
 const av=a=>a.length?(a.reduce((x,y)=>x+y,0)/a.length).toFixed(2):'-';out.push(`${ten} / cần ${cg}: nhận được ${ok}/${n}, sau ${av(cho)}s, hụt cách ${av(gan)}m`)}out.join('\n')
