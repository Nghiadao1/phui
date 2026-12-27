import {TP} from './touch.js';
const down=new Set(),pressed=new Set(),released=new Set();export const keys={down,pressed};
const block=new Set(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab','Slash','Quote']);
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.target.tagName==='INPUT')return;if(block.has(e.code))e.preventDefault();if(!e.repeat){down.add(e.code);pressed.add(e.code)}});
addEventListener('keyup',e=>{down.delete(e.code);released.add(e.code)});addEventListener('blur',()=>{down.clear()});
const M1={up:['KeyW','ArrowUp'],dn:['KeyS','ArrowDown'],lf:['KeyA','ArrowLeft'],rt:['KeyD','ArrowRight'],pass:['KeyJ'],shoot:['KeyK'],trick:['KeyL'],wall:['KeyI'],special:['Space'],sprint:['ShiftLeft','ShiftRight']};
const M2A={up:['KeyW'],dn:['KeyS'],lf:['KeyA'],rt:['KeyD'],pass:['KeyC'],shoot:['KeyV'],trick:['KeyB'],wall:['KeyF'],special:['KeyG','Space'],sprint:['ShiftLeft']};
const M2B={up:['ArrowUp'],dn:['ArrowDown'],lf:['ArrowLeft'],rt:['ArrowRight'],pass:['Comma','Numpad1'],shoot:['Period','Numpad2'],trick:['Slash','Numpad3'],wall:['Semicolon','Numpad5'],special:['Quote','Numpad0'],sprint:['ShiftRight','NumpadEnter']};
const PB={pass:[0],shoot:[2,1],trick:[5],wall:[4],special:[3],sprint:[7,6]},ACT=['pass','shoot','trick','wall','special'];
export const pads=()=>[...(navigator.getGamepads?.()||[])].filter(p=>p&&p.connected);
export class Input{constructor(mode,pad){this.touch=mode===0;this.map=mode===0?M1:mode===1?M2A:M2B;this.pad=pad;this.x=0;this.z=0;this.sprint=false;this.hit={};this.held={};this.rel={};this.pp={};this.used='kb'}
 mute(){this.x=this.z=0;this.sprint=false;for(const k of ACT){this.hit[k]=false;this.rel[k]=this.held[k];this.held[k]=false}}
 poll(){const a=k=>k.some(c=>down.has(c)),h=k=>k.some(c=>pressed.has(c)),r=k=>k.some(c=>released.has(c)),m=this.map;let x=a(m.rt)-a(m.lf),z=a(m.dn)-a(m.up);const g=this.pad>=0?pads()[this.pad]:null;if(g){const gx=Math.abs(g.axes[0])>.2?g.axes[0]:0,gz=Math.abs(g.axes[1])>.2?g.axes[1]:0;if(gx||gz){x=gx;z=gz;this.used='pad'}const b=i=>g.buttons[i]?.pressed;if(b(12)||b(13)||b(14)||b(15)){x=b(15)-b(14);z=b(13)-b(12)}}const tp=this.touch&&TP.on?TP:null;if(tp){if(tp.x||tp.z){x=tp.x;z=tp.z}this.used='touch'}else if(this.used==='touch')this.used='kb';const l=Math.hypot(x,z);if(l>1){x/=l;z/=l}this.x=x;this.z=z;
  for(const k of ACT){const gp=g?PB[k].some(i=>g.buttons[i]?.pressed):false,pd=gp||!!tp&&(tp.down.has(k)||tp.tap.has(k)),was=this.pp[k];this.hit[k]=h(m[k])||(pd&&!was);this.held[k]=a(m[k])||pd;this.rel[k]=(r(m[k])&&!a(m[k]))||(!pd&&was);this.pp[k]=pd;tp?.tap.delete(k);if(gp)this.used='pad'}this.sprint=a(m.sprint)||(g?PB.sprint.some(i=>g.buttons[i]?.pressed):false)||!!tp?.sprint}}
export const endFrame=()=>{pressed.clear();released.clear()};
let pw=[];export function padMenu(){const p=pads()[0];if(!p)return{};const n=p.buttons.map(b=>b.pressed),ax=p.axes[0]||0,ay=p.axes[1]||0;n[20]=ay<-.6;n[21]=ay>.6;n[22]=ax<-.6;n[23]=ax>.6;const e=i=>n[i]&&!pw[i];const o={ok:e(0),back:e(1),alt:e(3),start:e(9),up:e(12)||e(20),down:e(13)||e(21),left:e(14)||e(22),right:e(15)||e(23)};pw=n;return o}
