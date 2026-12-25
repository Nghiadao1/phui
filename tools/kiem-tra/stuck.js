PHUI.test=1;PHUI.cfg.seen=1;const out=[];const T0=performance.now();let sum=0;
for(let r=0;r<40&&performance.now()-T0<30000;r++){PHUI.start({court:r%4,night:0,mode:'watch'});PHUI.auto();const M=PHUI.M;let st=0,lp=M.b.p.clone(),t=0;
while(PHUI.app.mode!=='result'&&t<300&&performance.now()-T0<30000){PHUI.frame(1/60,false);t+=1/60;sum+=1/60;if(PHUI.app.mode!=='match'||M.state!=='play'){st=0;continue}if(M.b.p.distanceTo(lp)>1.2){lp.copy(M.b.p);st=0}else st+=1/60;
if(st>3.5&&out.length<5){const f=v=>+v.toFixed(2);out.push({b:[f(M.b.p.x),f(M.b.p.y),f(M.b.p.z)],v:f(M.b.v.length()),own:M.b.own?.def.id,ot:M.b.own?.team,gk:!!M.b.own?.gk,held:M.b.held,lock:M.b.lock,sc:!!M.b.script,pt:M.b.passTo?.def.id,P:M.players.map(p=>[p.def.id,p.team,f(p.pos.x),f(p.pos.z),p.act?.n,f(p.stun),f(p.vel.length()),f(p.hold||0)].join())});st=-60}}}
({sum:sum|0,out})
