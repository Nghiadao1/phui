// Tiếng nói của bình luận viên: các câu đã thu sẵn, nằm ngay trong file game nên không cần mạng và máy nào nghe cũng giống nhau.
// Câu nào chưa thu thì chỉ hiện chữ. Thu thêm: xem tools/giong.
import {sayClip,duck} from './audio.js';
import {key,parts} from './talk.js';
let clips=null,cur=null,t0=0;
/** on: 0 tắt · 1 giọng thường · 2 qua loa phường */
export const conf={on:1,vol:1};
const all=()=>{if(!clips)try{clips=JSON.parse(document.getElementById('giong').textContent)}catch{clips={}}return clips};
// tiếng hô ngân dài có nhiều bản, xoay vòng để hai bàn liền nhau không giống nhau
const turn={};const shout=k=>{const c=all(),n=Object.keys(c).filter(x=>x.startsWith(k)&&x.length===k.length+1).sort();if(!n.length)return null;turn[k]=turn[k]===undefined?Math.random()*n.length|0:(turn[k]+1+(Math.random()*(n.length-1)|0))%n.length;return c[n[turn[k]]]};
/** các đoạn tiếng của một câu. Câu bàn thắng chưa thu phần sau thì vẫn hô tiếng VÀO; câu khác thiếu tiếng thì chỉ hiện chữ */
const get=s=>{const[h,r]=parts(s),c=all(),a=[];if(h)a.push(shout(h));if(r&&(!h||c[key(r)]))a.push(c[key(r)]);return a.length&&a.every(Boolean)?a:null};
export const has=s=>{const[h,r]=parts(s),c=all();return(!h||!!c[h+0])&&(!r||!!c[key(r)])};
const free=()=>{cur=null;duck(false)};
export function stop(){if(cur){cur.stop();free()}}
export const busy=()=>{if(cur&&performance.now()-t0>12000)stop();return!!cur};
/** đọc một câu; trả về false nếu không có tiếng để đọc */
export function speak(s){if(!conf.on||!conf.vol||document.hidden)return false;const b=get(s);if(!b)return false;stop();const me=sayClip(b,conf.on===2,()=>{if(cur===me)free()});if(!me)return false;cur=me;t0=performance.now();duck(true);const r=parts(s)[1];return!r||all()[key(r)]?true:2}
