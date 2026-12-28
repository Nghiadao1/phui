// Điều phối thoại: gom sự kiện, chừa khoảng nghỉ, câu nào nguội rồi thì bỏ. Chữ trên màn hình luôn đi cùng tiếng.
import {say as pick} from './talk.js';
import * as VO from './voice.js';
// 4 bàn thắng, hết trận · 3 suýt vào, đầu hiệp · 2 pha đẹp · 1 chuyện nhỏ · 0 lấp chỗ trống
const PR={half:4,goal:4,goalsp:4,goalbike:4,own:4,win:4,save:3,savesp:3,post:3,bike:3,start:3,late:3,replay:3,match:3,equal:3,far:3,nutmeg:2,rainbow:2,volley:2,header:2,fire:2,combo:2,grab:2,wide:2,over:2,catch:2,shot:0,idle:0};
const GAP=[8,3,1.5,.8,0],LIFE=[.2,.35,.7,.75,9],ODDS={shot:.25,miss:.3,drag:.3,stepover:.35,heel:.4,block:.3,wallpass:.4,steal:.6,replay:.33};
const SLOT={start:2.5,late:1.2,replay:2.6,match:2.5,equal:2.5,far:2.5,fire:2.5};// các câu này chờ được lâu hơn
let q=null,cur=null,end=-99,until=0,log=[],show=()=>{},hide=()=>{},quiet=0;
export const bind=(s,h)=>{show=s;hide=h};
const now=()=>performance.now()/1000;
/** ghi nhận một chuyện đáng nói; o: {ctx, own, wait} */
export function tell(k,o={}){const pr=PR[k]??1,t=now()+(o.wait||0);if(ODDS[k]&&Math.random()>ODDS[k])return;if(t<quiet&&pr<4)return;if(q&&(q.pr>pr||q.pr===pr&&pr<4))return;q={k,o,pr,t}}
export function stop(){q=null;VO.stop();if(cur){cur=null;end=now();hide(0)}}
/** thôi nói một nhóm câu (ví dụ vừa bấm bỏ qua chiếu lại) */
export function drop(k){if(q?.k===k)q=null;if(cur?.k===k)stop()}
/** im lặng một lúc, dành chỗ cho cảnh tuyệt chiêu */
export function hush(s){stop();quiet=now()+s}
export const silence=()=>cur?0:now()-end;
export function tick(){const t=now();if(cur&&!VO.busy()&&t>=until){cur=null;end=t;hide(700)}
 if(!q||t<q.t+(q.pr===4?0:.12))return;const age=t-q.t,life=SLOT[q.k]||LIFE[q.pr];
 if(cur){if(q.pr===4||q.pr===3&&cur.pr===0){if(cur.pr===4&&t-cur.t<1.2)return;VO.stop();cur=null;end=t-9}else{if(age>life)q=null;return}}
 if(t-end<GAP[q.pr]){if(age>life)q=null;return}
 log=log.filter(x=>t-x<60);if(q.pr<3&&log.length>=10){q=null;return}
 const{k,o,pr}=q;q=null;const s=pick(k,o.ctx,o.own);if(!s)return;const v=VO.speak(s);cur={k,pr,t};log.push(t);until=v===true?t+.3:t+.7+s.length*.055;show(s)}
