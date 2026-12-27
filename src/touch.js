// Điều khiển cảm ứng cho điện thoại: cần gạt bên trái (đẩy hết cỡ là chạy nhanh), nút bên phải.
// Input đọc TP giống như đọc một tay cầm, nên phần trận đấu và online không cần biết người chơi dùng gì.
const $=s=>document.querySelector(s);
export const TP={on:false,x:0,z:0,sprint:false,run:false,jock:false,down:new Set(),tap:new Set(),q:[]};
/** máy cảm ứng: hiện nút ngay từ đầu; chạm lần đầu cũng bật, gõ phím thì tắt */
export const isTouch=()=>document.body.classList.contains('touch');
const set=v=>{document.body.classList.toggle('touch',v);if(!v)clear()};
/** bốn nút theo tình huống. n: chữ, tap: chạm, u d l r: vuốt lên, xuống, trái, phải (lệnh, chữ hiện ra), hold: giữ để lấy đà, run: giữ để chạy. Nút không có cú vuốt nào thì ăn ngay lúc chạm xuống */
const CALL={n:'XIN BÓNG',tap:'call'},SHOOT={n:'SÚT',hold:'shoot',u:['chip','LỐP BÓNG'],d:['fin','CỨA LÒNG'],l:['fake','SÚT GIẢ'],r:['pow','SÚT UY LỰC']},OUT={n:'PHÁ BÓNG',tap:'clear'};
const PAD={
 att:{a:{n:'CHUYỀN',tap:'pass',u:['lob','CHUYỀN BỔNG'],d:['give','BẬT TƯỜNG'],l:['flatL','CĂNG NGANG'],r:['flatR','CĂNG NGANG']},b:{n:'CHỌC KHE',tap:'thru',two:'thru2',u:['thrulob','CHỌC KHE BỔNG']},c:SHOOT,d:{n:'NHANH\nKỸ THUẬT',run:'run',tap:'skill',u:1,d:1,l:1,r:1}},
 mate:{a:CALL,b:null,c:SHOOT,d:{n:'NHANH',run:'run'}},
 def:{a:{n:'ĐỔI NGƯỜI',tap:'switch'},b:{n:'GỌI HỖ TRỢ',tap:'second',d:['rush','THỦ MÔN RA']},c:{n:'XOẠC',tap:'slide'},d:{n:'ÁP SÁT\nTẮC',run:'jock',tap:'poke',l:['hard','TẮC MẠNH']}}};
const DIR=['u','r','d','l'];let cur={},sk=[],lastThru=0;
let pad,base,knob,sid=null,ox=0,oz=0,R=60;const who=new Map(),el={};
export function clear(){TP.x=TP.z=0;TP.sprint=false;TP.down.clear();TP.tap.clear();who.clear();TP.run=TP.jock=false;TP.q.length=0;sid=null;if(!pad)return;pad.classList.remove('hold','fast');base.style.transform=knob.style.transform='';for(const k in el)el[k].classList.remove('on')}
/** onPause: bấm nút tạm dừng */
export function initTouch(onPause){pad=$('#pad');pad.innerHTML=`<div class="stick"><i></i><u></u></div><div class="btns">${['a','b','c','d'].map(k=>`<button class="tb s${k}" data-k="${k}" tabindex="-1"><b></b>${DIR.map(d=>`<i class="${d}"></i>`).join('')}</button>`).join('')}<button class="tb sp" data-k="sp" tabindex="-1"><b>CHIÊU</b></button><em></em></div><button class="ps" tabindex="-1" aria-label="Tạm dừng"></button>`;base=pad.querySelector('.stick i');knob=pad.querySelector('.stick u');for(const b of pad.querySelectorAll('.tb'))el[b.dataset.k]=b;
 const zone=pad.querySelector('.stick');
 const move=e=>{let x=e.clientX-ox,y=e.clientY-oz;const d=Math.hypot(x,y),far=d/R;
  // kéo quá xa thì gốc cần đi theo ngón tay, đổi hướng không phải kéo ngược cả đoạn dài
  if(far>1.7){ox+=x*(1-1.7*R/d);oz+=y*(1-1.7*R/d);x=e.clientX-ox;y=e.clientY-oz}const l=Math.hypot(x,y)||1,k=l<R*.16?0:Math.min(1,l/(R*.62));TP.x=x/l*k;TP.z=y/l*k;TP.sprint=l>R*1.12;pad.classList.toggle('fast',TP.sprint);const m=Math.min(l,R*1.25);place(base,ox,oz);place(knob,ox+x/l*m,oz+y/l*m)};
 const place=(q,x,y)=>{const r=zone.getBoundingClientRect();q.style.transform=`translate(${x-r.left}px,${y-r.top}px) translate(-50%,-50%)`;q.style.left='0';q.style.top='0'};
 zone.addEventListener('pointerdown',e=>{if(sid!==null)return;e.preventDefault();sid=e.pointerId;R=base.offsetWidth/2||60;ox=e.clientX;oz=e.clientY;try{zone.setPointerCapture(sid)}catch{}pad.classList.add('hold');move(e)});
 zone.addEventListener('pointermove',e=>{if(e.pointerId===sid)move(e)});
 const end=e=>{if(e.pointerId!==sid)return;sid=null;TP.x=TP.z=0;TP.sprint=false;pad.classList.remove('hold','fast');for(const q of[base,knob])q.style.cssText=''};for(const t of['pointerup','pointercancel','lostpointercapture'])zone.addEventListener(t,end);
 // nút: chạm, giữ, vuốt. Vuốt ăn ngay khi ngón tay đi đủ xa, không đợi nhấc lên. Đổi tình huống giữa chừng thì ngón đang đè vẫn theo nút lúc chạm xuống
 const box=pad.querySelector('.btns'),say=box.querySelector('em');let st=0;
 const tell=(k,s)=>{const b=el[k];say.textContent=s;say.style.left=b.offsetLeft+b.offsetWidth/2+'px';say.style.top=b.offsetTop+'px';say.classList.remove('on');void say.offsetWidth;say.classList.add('on');clearTimeout(st);st=setTimeout(()=>say.classList.remove('on'),650)};
 const send=c=>{if(TP.q.length<4)TP.q.push(c)};
 const free=w=>{if(![...who.values()].some(o=>o!==w&&o.k===w.k))el[w.k].classList.remove('on');if(w.b?.hold)TP.down.delete(w.b.hold);if(w.b?.run)TP[w.b.run]=false};
 box.addEventListener('pointerdown',e=>{const q=e.target.closest('.tb');if(!q)return;e.preventDefault();const k=q.dataset.k,b=k==='sp'?{tap:'special'}:cur[k];if(!b||q.classList.contains('off'))return;const w={k,b,x:e.clientX,y:e.clientY,t:performance.now(),done:false};who.set(e.pointerId,w);q.classList.add('on');try{box.setPointerCapture(e.pointerId)}catch{}
  if(b.hold){TP.down.add(b.hold);TP.tap.add(b.hold)}else if(b.run)TP[b.run]=true;else if(b.two&&w.t-lastThru<330){send(b.two);tell(k,'CHỌC KHE NẢY');lastThru=0;w.done=true}else if(b.tap&&!DIR.some(d=>b[d])){send(b.tap);w.done=true}});
 box.addEventListener('pointermove',e=>{const w=who.get(e.pointerId);if(!w||w.done)return;const x=e.clientX-w.x,y=e.clientY-w.y;if(Math.hypot(x,y)<Math.max(15,el.a.offsetWidth*.26))return;const i=Math.abs(x)>Math.abs(y)?(x>0?1:3):y>0?2:0,g=w.b[DIR[i]];if(!g)return;w.done=true;const o=g===1?sk[i]:g;send(o[0]);tell(w.k,o[1]);if(w.b.hold)TP.down.delete(w.b.hold)});
 const up=e=>{const w=who.get(e.pointerId);if(!w)return;who.delete(e.pointerId);free(w);const b=w.b,t=performance.now();if(!w.done&&e.type==='pointerup'&&b.tap&&(!b.run||t-w.t<230)){send(b.tap);if(b.two)lastThru=t}};for(const t of['pointerup','pointercancel','lostpointercapture'])box.addEventListener(t,up);
 pad.querySelector('.ps').onclick=onPause;
 addEventListener('blur',clear);addEventListener('contextmenu',e=>{if(isTouch())e.preventDefault()});
 // iPhone vẫn phóng to khi chụm hai ngón dù đã khoá trong thẻ viewport
 for(const t of['gesturestart','dblclick'])document.addEventListener(t,e=>{if(isTouch())e.preventDefault()});
 if(matchMedia('(hover:none) and (pointer:coarse)').matches)set(true);
 addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!isTouch())set(true)},true);addEventListener('keydown',e=>{if(isTouch()&&e.target.tagName!=='INPUT'&&e.isTrusted&&/^(Key|Arrow|Space|Shift)/.test(e.code))set(false)},true)}
/** hiện hay ẩn cụm nút. mode: att có bóng, mate đồng đội có bóng, def mất bóng; home: bóng gần gôn nhà; lock: không được đổi người; sk: bốn kỹ thuật [lệnh, chữ] theo thứ tự lên, phải, xuống, trái */
let last='';export function drawTouch(show,o={}){if(!pad)return;const on=show&&isTouch();if(on!==TP.on){TP.on=on;if(!on)clear()}const s=[on,o.mode,o.home,o.loose,o.lock,o.call,o.sp,o.sk].join('|');if(s===last)return;last=s;pad.classList.toggle('on',on);if(!on)return;const m=PAD[o.mode];cur={...m};if(o.home&&(o.mode==='att'||o.mode==='def'&&o.loose))cur.c=OUT;if(o.mode==='mate')cur.a={...CALL,n:o.call};sk=o.sk;pad.dataset.m=o.mode;
 for(const k of['a','b','c','d']){const b=cur[k],e=el[k];if(b){const t=e.firstChild,n=b.n;if(t.textContent!==n)t.textContent=n;e.classList.toggle('lg',n.replace(/\n.*/,'').length<7&&!n.includes(' '))}e.classList.toggle('off',!b||o.lock&&b.tap==='switch');e.classList.toggle('clr',b===OUT);for(const i of e.querySelectorAll('i'))i.hidden=!b?.[i.className]}
 el.sp.hidden=!o.sp}
