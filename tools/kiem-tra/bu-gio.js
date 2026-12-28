// Hết giờ: đặt đồng hồ về 0 trong từng tình huống, xem còi thổi sau bao lâu và vì sao
PHUI.test=1;PHUI.cfg.seen=1;const out=[],T0=performance.now();PHUI.start({court:0,night:0,mode:'watch'});PHUI.auto();const M=PHUI.M,b=()=>M.b;const mk=(p,x,z)=>{p.pos.set(x,0,z);p.vel.set(0,0,0);p.act=null;p.stun=0;p.plan=null};
const S={'bóng ở giữa sân':()=>{const p=M.T(0)[1];M.players.filter(q=>q.team&&!q.gk).forEach((q,i)=>mk(q,3+i*2,i*3-4));mk(p,-4,2);b().p.set(-3.6,.115,2);b().own=p},
'bóng sâu sân nhà':()=>{const p=M.T(0)[1];mk(p,-13,3);b().p.set(-12.6,.115,3);b().own=p;b().last=p},
'đang tấn công gần gôn':()=>{const p=M.T(0)[1];mk(p,11,2);b().p.set(11.4,.115,2);b().own=p;b().last=p},
'phản công trống trước mặt':()=>{const p=M.T(0)[1];M.players.filter(q=>q.team&&!q.gk).forEach((q,i)=>mk(q,-8-i,i*3-4));mk(p,1,0);b().p.set(1.4,.115,0);b().own=p;b().last=p},
'cú sút đang bay':()=>{const p=M.T(0)[1];mk(p,9,1);b().p.set(9.4,.115,1);b().own=p;b().last=p;M.shoot(p,.6,.2)},
'thủ môn ôm bóng':()=>{M.hold(M.GK(1))}};
for(const h of[1,2])for(const k in S){const w=[],kq={};for(let i=0;i<12&&performance.now()-T0<55000;i++){M.state='play';M.half=h;M.late=null;M.score[0]=1;M.score[1]=0;const c=b();c.own=null;c.v.set(0,0,0);c.shot=null;c.held=false;c.passTo=null;c.inGoal=false;c.script=null;M.sp=null;M.win=undefined;S[k]();M.clock=.01;let t=0,ghi=0;while(t<40){PHUI.frame(1/60,false);t+=1/60;if(M.state==='goal'&&!ghi)ghi=1;if(['half','end'].includes(M.state))break}
  w.push(t);const r=(ghi?'có bàn':'không bàn')+'→'+M.state;kq[r]=(kq[r]||0)+1}w.sort((a,c)=>a-c);out.push(`hiệp ${h} · ${k}: giữa ${w[w.length>>1]?.toFixed(1)}s, dài nhất ${w.at(-1)?.toFixed(1)}s ${JSON.stringify(kq)}`)}out.join('\n')
