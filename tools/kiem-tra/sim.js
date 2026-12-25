PHUI.test=1;PHUI.cfg.seen=1;const out=[];const T0=performance.now();
for(const c of [0,1,2,3]){const ev={};PHUI.start({court:c,night:c%2,mode:'watch'});PHUI.auto();const M=PHUI.M;const lg=M.on?.bind(M);let t=0,stuck=0,mxStuck=0,lp=M.b.p.clone(),nan=0,gt=[],ls=0,own=[0,0,0],states={},seg=0;
 while(t<420&&PHUI.app.mode!=='result'&&M.state!=='end'&&performance.now()-T0<50000){PHUI.frame(1/60,false);t+=1/60;states[M.state]=(states[M.state]||0)+1;if(M.state==='play'){seg+=1/60;if(M.b.p.distanceTo(lp)>1.2){lp.copy(M.b.p);stuck=0}else stuck+=1/60;mxStuck=Math.max(mxStuck,stuck);own[M.b.own?M.b.own.team:2]++}if(!isFinite(M.b.p.x))nan++;const s=M.score[0]+M.score[1];if(s!==ls){ls=s;gt.push(seg|0);seg=0}}
 for(const k in states)states[k]=+(states[k]/60).toFixed(0);out.push({c,score:M.score,t:t|0,end:M.state,mode:PHUI.app.mode,mxStuck:+mxStuck.toFixed(1),nan,gt,own:own.map(x=>x/60|0),states,stat:M.stat||M.stats})}
out
