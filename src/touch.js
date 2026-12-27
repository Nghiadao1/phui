// Điều khiển cảm ứng cho điện thoại: cần gạt bên trái (đẩy hết cỡ là chạy nhanh), nút bên phải.
// Input đọc TP giống như đọc một tay cầm, nên phần trận đấu và online không cần biết người chơi dùng gì.
const $=s=>document.querySelector(s);
export const TP={on:false,x:0,z:0,sprint:false,down:new Set(),tap:new Set()};
/** máy cảm ứng: hiện nút ngay từ đầu; chạm lần đầu cũng bật, gõ phím thì tắt */
export const isTouch=()=>document.body.classList.contains('touch');
const set=v=>{document.body.classList.toggle('touch',v);if(!v)clear()};
const B=[['shoot','SÚT'],['pass','CHUYỀN'],['trick','KỸ THUẬT'],['wall','TƯỜNG'],['special','CHIÊU']];
let pad,base,knob,sid=null,ox=0,oz=0,R=60;const who=new Map(),el={};
export function clear(){TP.x=TP.z=0;TP.sprint=false;TP.down.clear();TP.tap.clear();who.clear();sid=null;if(!pad)return;pad.classList.remove('hold','fast');base.style.transform=knob.style.transform='';for(const k in el)el[k].classList.remove('on')}
/** onPause: bấm nút tạm dừng */
export function initTouch(onPause){pad=$('#pad');pad.innerHTML=`<div class="stick"><i></i><u></u></div><div class="btns">${B.map(([k,n])=>`<button class="tb ${k}" data-k="${k}" tabindex="-1"><b>${n}</b></button>`).join('')}</div><button class="ps" tabindex="-1" aria-label="Tạm dừng"></button>`;base=pad.querySelector('.stick i');knob=pad.querySelector('.stick u');for(const b of pad.querySelectorAll('.tb'))el[b.dataset.k]=b;
 const zone=pad.querySelector('.stick');
 const move=e=>{let x=e.clientX-ox,y=e.clientY-oz;const d=Math.hypot(x,y),far=d/R;
  // kéo quá xa thì gốc cần đi theo ngón tay, đổi hướng không phải kéo ngược cả đoạn dài
  if(far>1.7){ox+=x*(1-1.7*R/d);oz+=y*(1-1.7*R/d);x=e.clientX-ox;y=e.clientY-oz}const l=Math.hypot(x,y)||1,k=l<R*.16?0:Math.min(1,l/(R*.62));TP.x=x/l*k;TP.z=y/l*k;TP.sprint=l>R*1.12;pad.classList.toggle('fast',TP.sprint);const m=Math.min(l,R*1.25);place(base,ox,oz);place(knob,ox+x/l*m,oz+y/l*m)};
 const place=(q,x,y)=>{const r=zone.getBoundingClientRect();q.style.transform=`translate(${x-r.left}px,${y-r.top}px) translate(-50%,-50%)`;q.style.left='0';q.style.top='0'};
 zone.addEventListener('pointerdown',e=>{if(sid!==null)return;e.preventDefault();sid=e.pointerId;R=base.offsetWidth/2||60;ox=e.clientX;oz=e.clientY;try{zone.setPointerCapture(sid)}catch{}pad.classList.add('hold');move(e)});
 zone.addEventListener('pointermove',e=>{if(e.pointerId===sid)move(e)});
 const end=e=>{if(e.pointerId!==sid)return;sid=null;TP.x=TP.z=0;TP.sprint=false;pad.classList.remove('hold','fast');for(const q of[base,knob])q.style.cssText=''};for(const t of['pointerup','pointercancel','lostpointercapture'])zone.addEventListener(t,end);
 // nút: trượt ngón từ nút này sang nút kia không tính, nhả ở đâu cũng là nhả
 const box=pad.querySelector('.btns');box.addEventListener('pointerdown',e=>{const b=e.target.closest('.tb');if(!b)return;e.preventDefault();const k=b.dataset.k;who.set(e.pointerId,k);TP.down.add(k);TP.tap.add(k);b.classList.add('on');try{box.setPointerCapture(e.pointerId)}catch{}});
 const up=e=>{const k=who.get(e.pointerId);if(!k)return;who.delete(e.pointerId);if(![...who.values()].includes(k)){TP.down.delete(k);el[k].classList.remove('on')}};for(const t of['pointerup','pointercancel','lostpointercapture'])box.addEventListener(t,up);
 pad.querySelector('.ps').onclick=onPause;
 addEventListener('blur',clear);addEventListener('contextmenu',e=>{if(isTouch())e.preventDefault()});
 // iPhone vẫn phóng to khi chụm hai ngón dù đã khoá trong thẻ viewport
 for(const t of['gesturestart','dblclick'])document.addEventListener(t,e=>{if(isTouch())e.preventDefault()});
 if(matchMedia('(hover:none) and (pointer:coarse)').matches)set(true);
 addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!isTouch())set(true)},true);addEventListener('keydown',e=>{if(isTouch()&&e.target.tagName!=='INPUT'&&e.isTrusted&&/^(Key|Arrow|Space|Shift)/.test(e.code))set(false)},true)}
/** hiện hay ẩn cụm nút; lab: chữ trên nút theo tình huống, fire: % Lửa */
let last='';export function drawTouch(show,o={}){if(!pad)return;const on=show&&isTouch();if(on!==TP.on){TP.on=on;if(!on)clear()}const s=on+'|'+o.shoot+'|'+o.pass+'|'+(o.fire|0)+'|'+o.ball;if(s===last)return;last=s;pad.classList.toggle('on',on);if(!on)return;const t=(k,v)=>{const b=el[k].firstChild;if(b.textContent!==v)b.textContent=v};t('shoot',o.shoot);t('pass',o.pass);for(const k of['trick','wall'])el[k].classList.toggle('off',!o.ball);el.special.classList.toggle('ready',o.fire>=100&&o.ball);el.special.classList.toggle('off',o.fire<100||!o.ball);el.special.style.setProperty('--f',Math.min(100,o.fire)+'%')}
