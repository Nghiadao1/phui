import * as THREE from 'three';
const V=THREE.Vector3,Q=THREE.Quaternion;
export const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x, mix=(a,b,t)=>a+(b-a)*t, S=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const angd=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
// khoá hoạt hoạ: k=[t,giá trị,...]
const kf=(t,...k)=>{if(t<=k[0])return k[1];for(let i=2;i<k.length;i+=2)if(t<k[i])return mix(k[i-1],k[i+1],S(k[i-2],k[i],t));return k[k.length-1]};
const kv=(t,...k)=>{if(t<=k[0])return k[1].slice();for(let i=2;i<k.length;i+=2)if(t<k[i]){const u=S(k[i-2],k[i],t);return k[i-1].map((v,j)=>mix(v,k[i+1][j]??0,u))}return k[k.length-1].slice()};
const sin=Math.sin,cos=Math.cos,PI=Math.PI;
// Mỗi clip ghi vào P (tư thế) và F (đích bàn chân: [x,y,z,gập]); 'hold' = ghim xuống đất
export const CLIPS={
 pass(t,a,P,F){F.L='hold';F.R=kv(t,0,[-.12,.12,-.05,.2],.07,[-.16,.2,-.34,.5],a.tc,[-.1,.1,.3,-.05],.27,[.03,.26,.52,-.2],.42,[-.09,.09,.12,0]);P.hy=-.05;P.lean=kf(t,0,.12,a.tc,.16,.42,.08);P.tw=kf(t,0,0,.07,.3,.27,-.3,.42,0);P.aL=[-.5,.55];P.aR=[.6,.4];P.eL=P.eR=-.7},
 shoot(t,a,P,F){const c=a.tc;F.L='hold';F.R=kv(t,0,[-.12,.15,-.2,.3],c*.55,[-.2,.46,-.52,1.1],c,[-.07,Math.max(.1,a.by||.1),.36,.45],c+.13,[.12,.72,.66,.2],c+.3,[.05,.4,.42,.1],c+.42,[-.09,.09,.1,0]);P.hy=kf(t,0,-.04,c*.6,-.09,c+.12,.02,c+.4,0);P.lean=kf(t,0,.1,c*.55,-.16,c,.12,c+.14,.3,c+.42,.08);P.roll=kf(t,0,0,c,-.16,c+.4,0);P.tw=kf(t,0,0,c*.55,.65,c+.12,-.6,c+.42,0);P.aL=[kf(t,0,0,c*.6,-1.1,c+.13,.7,c+.4,0),kf(t,0,.4,c*.6,1.1,c+.4,.4)];P.aR=[kf(t,0,0,c*.6,.7,c+.13,-.9,c+.4,0),.7];P.eL=P.eR=-.6;P.ex=3},
 header(t,a,P,F){const c=a.tc;P.lean=kf(t,0,.1,c*.6,-.42,c+.05,.55,c+.3,.1);P.head=kf(t,0,0,c*.6,-.3,c+.05,.45,c+.3,0);P.aL=[kf(t,0,-.4,c*.6,.7,c+.1,-.8),1];P.aR=[kf(t,0,-.4,c*.6,.7,c+.1,-.8),1];P.eL=P.eR=-1.2;if(a.air){F.sp='hip';F.L=[.1,-.62,-.32,.9];F.R=[-.1,-.7,-.2,.9]}P.ex=3},
 bike(t,a,P,F){const c=a.tc;P.abs=kf(t,0,.8,c*.45,.72,c,a.hipH||1.05,c+.13,.95,c+.36,.24,c+.62,.24,1.3,.85);P.pit=kf(t,0,0,c*.45,-.25,c,-1.72,c+.14,-1.95,c+.36,-1.25,c+.6,-.9,1.3,0);F.sp=t>c+.55?0:'hip';
  if(t>c+.55){F.L=[.14,.09,.25,0];F.R=[-.14,.09,.05,0]}else{F.L=kv(t,0,[.1,-.78,0,0],c*.6,[.1,-.1,.62,.3],c,[.1,-.72,.2,.8],c+.3,[.12,-.45,.5,0]);F.R=kv(t,0,[-.1,-.78,0,0],c*.55,[-.1,-.74,.05,.6],c,[-.07,.34,.74,.7],c+.12,[-.05,.6,.5,.6],c+.32,[-.12,-.55,.45,0])}
  P.aL=[kf(t,0,0,c,-.6,c+.36,.9),1.35];P.aR=[kf(t,0,0,c,-.6,c+.36,.9),1.35];P.eL=P.eR=-.35;P.head=.35;P.lean=.1;P.ex=3;P.fast=1},
 slide(t,a,P,F){P.abs=kf(t,0,.8,.14,.3,.5,.26,.85,.86);P.pit=kf(t,0,0,.14,-.85,.5,-.9,.85,0);F.R=kv(t,0,[-.1,.1,.2,0],.14,[-.05,.13,.86,-.5],.5,[-.05,.13,.82,-.5],.85,[-.1,.09,.05,0]);F.L=kv(t,0,[.1,.1,0,0],.14,[.24,.12,.28,.2],.5,[.24,.12,.28,.2],.85,[.1,.09,0,0]);P.aL=[.9,.9];P.aR=[-.6,.9];P.eL=-.2;P.eR=-.7;P.ex=3;P.fast=1},
 poke(t,a,P,F){F.L='hold';F.R=kv(t,0,[-.1,.1,.1,0],.13,[-.02,.13,.7,-.2],.22,[.06,.12,.62,0],.38,[-.1,.09,.05,0]);P.hy=kf(t,0,0,.13,-.16,.38,0);P.lean=.2;P.aL=[-.8,.9];P.aR=[.6,.9];P.ex=3},
 stumble(t,a,P,F){P.abs=kf(t,0,.8,.16,.7,.36,.22,.62,.22,1,.86);P.pit=kf(t,0,0,.16,-.3,.36,-.75,.62,-.55,1,0);F.L=kv(t,0,[.1,.1,0,0],.36,[.24,.1,.6,-.4],.62,[.2,.09,.42,0],1,[.1,.09,0,0]);F.R=kv(t,0,[-.1,.1,0,0],.2,[-.16,.42,.5,-.3],.36,[-.24,.14,.66,-.5],.62,[-.2,.09,.4,0],1,[-.1,.09,0,0]);P.aL=[kf(t,0,-1.6,.36,.9,1,0),1.2];P.aR=[kf(t,0,-2.2,.36,.9,1,0),1.2];P.eL=P.eR=-.3;P.ex=3;P.fast=1},
 trip(t,a,P,F){P.hy=kf(t,0,0,.2,-.14,.6,0);P.lean=kf(t,0,.1,.2,.5,.6,.1);P.roll=.3*sin(t*13)*(1-t/.6);P.aL=[-1+sin(t*20),1.2];P.aR=[-1-sin(t*20),1.2];P.ex=3},
 // --- kỹ thuật
 stepover(t,a,P,F){const h=.31;if(t<h)F.R=kv(t,0,[-.1,.12,.1,.1],.09,[.06,.34,.42,.3],.17,[-.1,.38,.66,.1],.24,[-.36,.22,.42,.1],h,[-.26,.09,.12,0]);else F.L=kv(t-h,0,[.1,.12,.1,.1],.09,[-.06,.34,.42,.3],.17,[.1,.38,.66,.1],.24,[.36,.22,.42,.1],h,[.26,.09,.12,0]);P.sx=kf(t,0,0,.2,-.13,.48,.13,.62,0);P.roll=kf(t,0,0,.2,.2,.48,-.2,.62,0);P.hy=-.1;P.lean=.28;P.tw=kf(t,0,0,.2,.35,.48,-.35,.62,0);P.aL=[-.3,.8];P.aR=[-.3,.8];P.ex=1},
 nutmeg(t,a,P,F){F.R=kv(t,0,[-.1,.12,-.05,.2],.12,[-.04,.1,.42,.35],.22,[.02,.2,.6,.1],.4,[-.1,.09,.2,0]);P.hy=-.09;P.lean=.3;P.roll=kf(t,0,0,.15,.16,.4,0);P.aL=[-.8,.7];P.aR=[.7,.7];P.ex=1},
 elastico(t,a,P,F){F.L='hold';F.R=kv(t,0,[-.1,.12,.15,.1],.1,[-.02,.13,.4,.1],.2,[-.34,.15,.45,.1],.31,[.24,.14,.44,.1],.42,[0,.1,.2,0]);P.hy=-.12;P.lean=.28;P.sx=kf(t,0,0,.2,-.12,.34,.12,.42,0);P.roll=kf(t,0,0,.2,.26,.34,-.26,.42,0);P.aL=[-.3,1];P.aR=[-.3,1];P.ex=1},
 drag(t,a,P,F){F.L='hold';F.R=kv(t,0,[-.1,.15,.2,0],.1,[-.04,.31,.44,-.1],.32,[-.04,.31,-.12,.1],.42,[-.12,.1,-.15,0],.5,[-.1,.09,0,0]);P.hy=-.08;P.lean=kf(t,0,.2,.32,-.04,.5,.1);P.aL=[-.6,.9];P.aR=[.4,.9];P.ex=1},
 rainbow(t,a,P,F){F.R=kv(t,0,[-.08,.12,.3,.2],.12,[-.05,.17,.32,.4],.26,[-.03,.3,.02,.6],.4,[-.1,.1,.1,0]);F.L=kv(t,0,[.08,.09,.1,0],.2,[.04,.14,-.02,.4],.34,[.02,.72,-.42,1.3],.46,[.06,.4,-.2,.7],.62,[.1,.09,.15,0]);P.hy=kf(t,0,-.1,.3,-.05,.4,.06,.62,0);P.lean=kf(t,0,.25,.3,.52,.62,.12);P.head=-.35;P.aL=[.5,1.1];P.aR=[.5,1.1];P.eL=P.eR=-.4;P.ex=1},
 roulette(t,a,P,F){const d=.66;P.yaw=S(0,d,t)*PI*2*(a.m||1)*(a.m||1);F.R=kv(t,0,[-.08,.15,.2,0],.12,[-.02,.31,.36,0],.26,[-.05,.3,-.05,0],.4,[-.12,.09,-.1,0],d,[-.1,.09,.1,0]);F.L=kv(t,0,[.1,.09,0,0],.26,[.12,.12,.1,0],.4,[.02,.31,.3,0],.54,[.02,.3,0,0],d,[.1,.09,0,0]);P.hy=-.08;P.lean=.12;P.aL=[-.2,1.15];P.aR=[-.2,1.15];P.eL=P.eR=-.6;P.ex=1},
 heel(t,a,P,F){F.L='hold';F.R=kv(t,0,[-.1,.15,.1,0],.12,[-.05,.3,.62,-.2],a.tc,[-.05,.12,.3,-.1],.3,[-.06,.34,-.42,.6],.44,[-.1,.09,0,0]);P.hy=-.05;P.lean=kf(t,0,.1,.2,.3,.44,.08);P.head=-.1;P.aL=[-.7,.7];P.aR=[.5,.9];P.ex=2},
 sombrero(t,a,P,F){F.L='hold';F.R=kv(t,0,[-.1,.12,.1,0],.12,[-.05,.06,.42,-.35],.26,[-.04,.55,.52,-.5],.4,[-.1,.09,.12,0]);P.hy=kf(t,0,0,.12,-.14,.28,.03,.4,0);P.lean=kf(t,0,.2,.26,-.08,.4,.05);P.head=-.3;P.aL=[-.5,1];P.aR=[-.5,1];P.ex=1},
 trap(t,a,P,F){F.L='hold';F.R=kv(t,0,[-.1,.16,.2,0],.08,[-.06,.13,.42,-.25],.2,[-.1,.1,.15,0]);P.hy=-.06;P.aL=[-.2,.6];P.aR=[-.2,.6]},
 chest(t,a,P,F){P.lean=kf(t,0,.1,.12,-.4,.35,.1);P.aL=[.5,1];P.aR=[.5,1]},
 juggle(t,a,P,F){const T=a.T,k=Math.floor(t/T),u=(t/T)%1,r=k%2===0;const f=[(r?-1:1)*.07,kf(u,0,.36,.22,.2,.4,.09,.72,.1,.9,.26,1,.36),kf(u,0,.4,.3,.2,.7,.05,1,.4),kf(u,0,-.35,.4,0,1,-.35)];const o=[(r?1:-1)*.1,.085,-.02,0];if(u<.42||u>.7){}const nx=u>.55;const g=[(r?1:-1)*.07,f[1],f[2],f[3]];
  if(!nx){F[r?'R':'L']=f;F[r?'L':'R']=o}else{F[r?'L':'R']=g;F[r?'R':'L']=[-o[0],o[1],o[2],0]}P.hy=-.035+.02*cos(u*PI*2);P.lean=.06;P.head=.22-.3*sin(u*PI);P.aL=[-.25+.15*sin(t*4),.55];P.aR=[-.25-.15*sin(t*4),.55];P.eL=P.eR=-.75;P.roll=(r?1:-1)*.05*cos(u*PI*2)},
 charge(t,a,P,F){F.L=[.19,.09,.2,0];F.R=[-.21,.09,-.3,.2];P.hy=-.2+.008*sin(t*50);P.lean=.42;P.head=-.42;P.tw=.35;P.aL=[-.5,.5];P.aR=[.95,.6];P.eL=-1.7;P.eR=-1.3;P.ex=3},
 throwin(t,a,P,F){const c=a.tc;F.L=kv(t,0,[.12,.09,.05,0],c*.7,[.12,.13,.34,-.2],c,[.12,.09,.36,0],.62,[.12,.09,.2,0]);F.R=kv(t,0,[-.13,.09,-.05,0],c,[-.14,.1,-.26,.5],.62,[-.13,.09,-.1,.1]);P.hy=kf(t,0,-.04,c*.6,-.1,c,-.06,.62,-.02);P.tw=kf(t,0,0,c*.6,.75,c+.06,-.65,.62,0);P.lean=kf(t,0,.08,c*.6,-.14,c+.05,.32,.62,.08);P.aR=[kf(t,0,-.9,c*.6,-3.05,c,-2.2,c+.16,-.5,.62,-.1),kf(t,0,.1,c*.6,.5,.62,.2)];P.eR=kf(t,0,-1.3,c*.6,-1.35,c,-.18,.62,-.5);P.aL=[kf(t,0,-.9,c*.6,-1.35,c+.08,.5,.62,.1),.4];P.eL=-.7;P.ex=2},
 // bay người: T = lúc chạm bóng, tl = lúc đáp đất, th = độ nghiêng, hip = tầm hông khi chạm bóng
 dive(t,a,P,F){const s=a.side,T=a.T??.3,tl=a.tl??T+.3,th=a.th??1.2,hp=a.hip??.6,t0=Math.min(.13,T*.42),e=a.dur,N=s>0?'L':'R',O=s>0?'R':'L';
  P.abs=kf(t,0,.8,t0,mix(.62,.5,cl(1-hp)),T,hp,tl,.2,tl+.3,.19,e-.3,.4,e,.86);P.rol=-s*kf(t,0,0,t0,.3,T,th,tl,1.5,tl+.32,1.46,e-.3,.55,e,0);P.pit=kf(t,t0,0,T,-.06,tl,.12,tl+.3,.2,e-.3,.5,e,0);P.tw=s*kf(t,0,0,t0,.3,T,-.2,tl,-.45,tl+.3,-.3,e,0);P.roll=-s*kf(t,0,0,t0,-.12,T,.1,tl,.12,e,0);P.lean=kf(t,0,.3,t0,.42,T,.02,tl,.16,e-.3,.4,e,.12);
  if(t<t0){F[N]=[s*.3,.09,.08,0];F[O]=[-s*.17,.09,-.02,.2]}
  else if(t<e-.42){F.sp='hip';const u=t-t0;F[N]=kv(t,t0,[s*.1,-.62,-.04,.5],mix(t0,T,.55),[s*.03,-.87,-.12,1.1],T,[s*.04,-.84,-.2,1.2],tl,[s*.06,-.72,.02,.9],tl+.16,[s*.1,-.68,.16,.6],e-.42,[s*.12,-.42,.22,.3]);F[O]=kv(t,t0,[-s*.12,-.66,.02,.4],mix(t0,T,.55),[-s*.12,-.42,.32,.7],T,[-s*.2,-.56,.26,.8],tl,[-s*.26,-.72,.1,.9],tl+.16,[-s*.34,-.74,.02,.8],e-.42,[-s*.16,-.5,.26,.4])}
  else{F[N]=[s*.16,.1,-.2,.7];F[O]=[-s*.18,.09,.2,0]}
  const g=S(tl+.25,e-.35,t),q=S(e-.3,e,t),w=S(t0*.6,T*.85,t);const near=[mix(mix(.6,-2.9,w),mix(-1.2,-.2,q),g),mix(mix(.5,.2,w),.5,g)],far=[mix(mix(.4,-2.55,w),-.5,g),mix(mix(.6,.25,w),.45,g)];P['a'+N]=near;P['a'+O]=far;P['e'+N]=mix(mix(-1,-.15,w),-.25,g);P['e'+O]=mix(mix(-1,-.3,w),-.9,g);P.head=kf(t,0,0,T,-.2,tl,-.05,e,0);P.ex=3;P.fast=1},
 // bắt bóng đứng: y = tầm bóng, h = lúc đã ôm được bóng
 catch_(t,a,P,F){const y=a.y??1,T=a.T||0,up=a.h===undefined?0:S(.14,.62,t-a.h),lo=(1-S(.3,.95,y))*S(0,Math.max(.12,T*.85),t)*(1-up),hi=S(1.3,1.7,y)*S(0,Math.max(.08,T*.9),t)*(1-S(T+.1,T+.42,t)),im=a.h===undefined?0:kf(t-a.h,0,0,.07,1,.3,0);
  P.hy=-.08-.4*lo+.05*hi-.04*im;P.lean=.18+.66*lo-.16*hi-.2*im*(1-lo);P.head=-.1*hi+.12*lo;if(lo>.12||!a.soft){F.L=[.15,.09+.05*hi,.14+.14*lo,-.2*hi];F.R=[-.17,.09+.05*hi,-.06-.26*lo,.12+.85*lo+.4*hi]}P.aL=[mix(-1.05,-2.75,hi)+.35*lo,.05];P.aR=[mix(-1.05,-2.75,hi)+.35*lo,.05];P.eL=P.eR=mix(-1.0,-.3,Math.max(hi,lo));P.ex=T&&t<T+.1?3:0;P.fast=T&&T<.25?1:0},
 lift(t,a,P,F){F.L=[.15,.09,.04,0];F.R=[-.15,.09,0,0];const u=S(0,.5,t);P.aL=[-2.95*u,.02];P.aR=[-2.95*u,.02];P.eL=P.eR=-.18;P.head=-.32*u;P.hy=.025*Math.abs(sin(t*5));P.roll=.06*sin(t*2.5);P.ex=2;P.fz=1},
 // --- ăn mừng / dáng đứng riêng
 plane(t,a,P){P.aL=[-.1,1.5+.15*sin(t*6)];P.aR=[-.1,1.5-.15*sin(t*6)];P.eL=P.eR=-.05;P.roll=.22*sin(t*3);P.lean=.25;P.head=-.3;P.ex=2},
 flex(t,a,P,F){const u=S(0,.3,t);F.L=[.2,.09,.02,0];F.R=[-.2,.09,.02,0];P.aL=[-.25,1.45*u];P.aR=[-.25,1.45*u];P.eL=P.eR=-2.15*u;P.fz=1;P.hy=-.06+.02*sin(t*9);P.lean=-.08;P.ex=t%1.6<.8?2:3},
 sassy(t,a,P,F){F.L=[.1,.09,.06,0];F.R=[-.13,.09,-.02,0];P.sx=.05*sin(t*4);P.roll=.12*sin(t*4);P.aL=[.35,.75];P.eL=-1.75;P.hipL=1;P.aR=[-.75+.15*sin(t*8),.85];P.eR=-1.45+.3*sin(t*8);P.head=-.05;P.ex=1},
 pedal(t,a,P,F){const w=t*9;F.L=[.1,.32+.16*sin(w),.2+.16*cos(w),0];F.R=[-.1,.09,.0,0];P.hy=-.05;P.aL=[-1.1,.25];P.aR=[-1.1,.25];P.eL=P.eR=-.55;P.lean=.25;P.ex=2},
 cool(t,a,P,F){F.L=[.14,.09,.05,0];F.R=[-.14,.09,0,0];P.aL=[-.72,-.28];P.aR=[-.8,-.28];P.eL=-1.75;P.eR=-1.65;P.head=.12;P.lean=-.05;P.ex=0},
 spin(t,a,P,F){P.yaw=S(.1,1.0,t)*PI*2;P.aL=[-.3,2.2];P.aR=[-.3,1.3];P.eL=-.1;P.eR=-.4;F.L=[.09,.13,0,.3];F.R=t<1?[-.1,.42,-.12,.8]:[-.13,.09,-.1,0];P.ex=2},
 think(t,a,P,F){F.L=[.1,.09,.05,0];F.R=[-.12,.09,0,0];P.aR=[-1.25,-.18];P.eR=-2.05+.08*sin(t*6);P.aL=[-.55,-.25];P.eL=-1.5;P.head=.1;P.ex=0},
 shock(t,a,P,F){const j=sin(t*70);F.L=[.2,.09,.03,0];F.R=[-.2,.09,.0,0];P.aL=[-.2,1.5+.12*j];P.aR=[-.2,1.5-.12*j];P.eL=P.eR=-1.3+.1*j;P.fz=1;P.hy=-.06+.012*j;P.head=-.12+.05*j;P.ex=3},
 wave(t,a,P,F){F.L=[.14,.09,.04,0];F.R=[-.14,.09,0,0];P.aR=[-.35,2.2+.28*sin(t*7)];P.eR=-.45;P.aL=[.3,.7];P.eL=-1.7;P.roll=.05*sin(t*3.5);P.ex=2},
 belly(t,a,P,F){F.L=[.17,.09,.04,0];F.R=[-.17,.09,0,0];const p=Math.abs(sin(t*7));P.aL=[-.5,.62];P.aR=[-.5,.62];P.eL=-1.0-.25*p;P.eR=-1.25+.25*p;P.lean=-.16;P.hy=-.03+.02*p;P.ex=2},
 point(t,a,P,F){F.L=[.16,.09,.05,0];F.R=[-.12,.09,-.05,0];P.aR=[-.3,2.3];P.eR=-.1;P.aL=[.35,.75];P.eL=-1.75;P.head=-.45;P.roll=-.06;P.ex=1},
 dep(t,a,P,F){F.L=[.12,.09,.05,0];F.R=[-.14,.09,0,0];P.aR=[-.75+.35*sin(t*10),2.05];P.eR=-.75+.35*sin(t*10);P.aL=[.45,.35];P.eL=-1.3;P.lean=.2;P.ex=t%1<.5?2:3},
 // --- dáng của skin và màn sinh nhật
 siu(t,a,P,F){const u=t%3.2;P.yaw=S(.14,.52,u)*PI*2;P.hy=kf(u,0,0,.12,-.22,.3,.3,.5,.02,.62,-.17,.9,-.07);if(u>.14&&u<.5){F.sp='hip';F.L=[.12,-.62,-.1,.7];F.R=[-.12,-.62,-.1,.7];P.aL=[-.4,1.3];P.aR=[-.4,1.3]}else{F.L=[.27,.09,.04,0];F.R=[-.27,.09,.04,0];const d=S(.5,.62,u);P.aL=[mix(-1.6,.55,d),mix(.4,.42,d)];P.aR=[mix(-1.6,.55,d),mix(.4,.42,d)]}P.eL=P.eR=-.06;P.lean=u>.5?-.1:.1;P.head=-.12;P.ex=2},
 giao(t,a,P,F){const u=t%2.4,k=S(.1,.5,u)*(1-S(2,2.35,u)),w=S(.9,1.1,u);F.L=[.13,.09,.12*k,0];F.R=[-.14,.09,-.04,0];P.lean=.1+.28*k*(1-w);P.hy=-.03-.05*k;P.aL=[mix(-.3,-1.35,k),.02];P.eL=mix(-1.2,-.35,k);P.aR=[mix(mix(-.3,-1.35,k),-1.15,w),mix(.02,.3,w)];P.eR=mix(mix(-1.2,-.35,k),-1.5,w);P.head=-.1;P.ex=2},
 dem(t,a,P,F){const u=t%1.1,k=S(0,.25,u)*(1-S(.45,.8,u));F.L=[.13,.09,.05,0];F.R=[-.13,.09,-.02,0];P.sx=.04*sin(t*3);P.roll=.08*sin(t*3);P.aL=[-1.0,-.12];P.eL=-1.35;P.aR=[mix(-.95,-1.35,k),mix(-.2,-.05,k)];P.eR=mix(-1.4,-2.15,k);P.head=-.04-.1*k;P.ex=t%3.3<2.2?0:2},
 chai(t,a,P,F){const w=sin(t*4);F.L=[.16,.09,.08,0];F.R=[-.14,.09,-.04,0];P.lean=-.1;P.aR=[-2.35+.18*w,.55];P.eR=-1.75-.25*w;P.aL=[.35,.75];P.eL=-1.75;P.head=-.12+.05*w;P.roll=.07;P.tw=.18;P.ex=1},
 quat(t,a,P,F){const w=sin(t*5),v=sin(t*12);F.L=[.2,.09+.09*Math.max(0,w),.05,0];F.R=[-.2,.09+.09*Math.max(0,-w),.05,0];P.roll=.17*w;P.sx=.05*w;P.hy=-.07+.03*Math.abs(w);P.lean=-.12;P.aL=[-.55,.75];P.eL=-1.35;P.aR=[-.75+.18*v,1.25];P.eR=-1.75+.2*v;P.ex=2},
 coi(t,a,P,F){const u=t%2,k=S(.05,.25,u)*(1-S(.85,1.02,u)),m=S(1.05,1.25,u)*(1-S(1.8,1.98,u));F.L=[.11,.09,.03,0];F.R=[-.11,.09,.0,0];P.yaw=0;P.aL=[mix(-.1,-.2,k),mix(.15,1.5,k)];P.eL=-.05;P.aR=[mix(-.1,-2.95,k)+mix(0,-1.4,m),.08];P.eR=mix(-.1,-.05,k)-1.0*m;P.head=-.1;P.tw=.1*k-.1*m;P.ex=3},
 hat(t,a,P,F){const w=sin(t*3.4);F.L=[.2,.09,.1,0];F.R=[-.16,.09,-.06,.15];P.lean=-.16;P.head=-.28+.06*w;P.roll=.09*w;P.hy=-.06+.02*Math.abs(sin(t*6.8));P.aR=[-.95,.2];P.eR=-1.95;P.aL=[-1.5-.5*w,1.0];P.eL=-.35;P.ex=2},
 zen(t,a,P,F){P.hy=-.34;F.L=[.2,.12,.24,0];F.R=[-.2,.12,.24,0];P.aL=[-.35,.62];P.aR=[-.35,.62];P.eL=P.eR=-1.35+.03*sin(t*2);P.head=.05;P.ex=1},
 kame(t,a,P,F){const u=t%2.6,k=S(1.0,1.18,u);F.L=[.2,.09,.22,0];F.R=[-.2,.09,-.24,.1];P.hy=-.14;P.tw=mix(.55,-.1,k);P.lean=.14;P.aL=[mix(-.55,-1.45,k),mix(-.45,-.14,k)];P.aR=[mix(.25,-1.45,k),mix(.12,-.14,k)];P.eL=P.eR=mix(-1.5,-.12,k);P.ex=k>.5?2:3},
 clap(t,a,P,F){const o=Math.abs(sin(t*(a.w||6.5)));F.L=[.13,.09,.03,0];F.R=[-.13,.09,.03,0];P.aL=[-1.12,-.2+.34*o];P.aR=[-1.12,-.2+.34*o];P.eL=P.eR=-.95;P.hy=-.03+.025*sin(t*6.5);P.roll=.06*sin(t*3.25);P.head=-.05;P.ex=2},
 cheer(t,a,P,F){F.L=[.15,.09,.03,0];F.R=[-.15,.09,.03,0];P.aL=[-.25,2.45+.25*sin(t*11)];P.aR=[-.25,2.45-.25*sin(t*11)];P.eL=P.eR=-.2;P.head=-.15;P.hy=.02*sin(t*11);P.ex=2},
 shh(t,a,P,F){F.L=[.13,.09,.05,0];F.R=[-.13,.09,-.02,0];P.aR=[-1.28,-.3];P.eR=-2.02;P.aL=[-.5,.3];P.eL=-1.1;P.hy=-.12;P.lean=.2;P.head=-.08;P.roll=.04*sin(t*2);P.ex=0},
 sad(t,a,P,F){F.L=[.13,.09,.02,0];F.R=[-.13,.09,.0,0];P.lean=.28;P.head=.45;P.aL=[-.35,.05];P.aR=[-.35,.05];P.eL=P.eR=-.15;P.hy=-.05;P.ex=3},
 headhold(t,a,P,F){F.L=[.14,.09,.02,0];F.R=[-.14,.09,.0,0];P.aL=[-2.1,.75];P.aR=[-2.1,.75];P.eL=P.eR=-2.0;P.lean=-.05;P.head=.1;P.ex=3},
};
const _a=new V,_b=new V,_c=new V,_d=new V,_x=new V,_y=new V,_z=new V,_m=new THREE.Matrix4,qH=new Q,qT=new Q,qS=new Q,qF=new Q,q0=new Q,_e=new THREE.Euler;
const UP=new V(0,1,0);
// dáng chạy riêng: bob nhún, sway lắc hông, arm đánh tay, out khuỳnh tay, cad nhịp chân, lift nhấc chân, stoop khom, wide dạng chân
const GAIT={tuan:{arm:1.15,cad:.95,stoop:.07,lift:1.08},sau:{sway:1.7,arm:.8,cad:.93,lift:.8},tai:{bob:.85,arm:.9,stoop:-.05,sway:1.2},teo:{sway:2.1,bob:1.45,out:.2,wide:1.3,lift:1.1},ba:{wide:1.2,arm:.85,out:.1,cad:1.06,lift:.9,stoop:-.04},kim:{sway:1.9,bob:1.15,out:.12,arm:.95},ti:{bob:1.35,arm:1.2,cad:.92,lift:1.1},hung:{sway:1.8,arm:.85,out:.14,wide:1.3,stoop:.05,cad:1.04},loan:{sway:1.6,arm:.9},cuong:{wide:1.3,sway:1.25,lift:.95},bay:{bob:.75,arm:.7,stoop:-.03},trinh:{bob:1.12,lift:1.12,arm:1.05},khoa:{arm:.75,out:.08,lift:.85,stoop:.06},son:{arm:1.12,bob:1.1},ut:{arm:1.1,out:.08,lift:1.05},map:{sway:2.3,bob:1.2,arm:.7,out:.24,wide:1.35,lift:.8},linh:{cad:1.08,lift:1.15,arm:1.05},nam:{stoop:.15,arm:.6,cad:.9,lift:.7,bob:.8},gk1:{wide:1.15,out:.06},gk2:{bob:1.05}};
const DG={bob:1,sway:1,arm:1,out:0,cad:1,lift:1,stoop:0,wide:1};
export class Animator{
 constructor(ch){this.c=ch;this.g={...DG,...GAIT[String(ch.def?.id||'').split('.')[0]]};this.T=.8;this.duty=.6;this.wd=1;this.fw=1;this.sw=0;this.iw=0;this.ph=Math.random();this.f=[0,1].map(i=>({w:new V,from:new V,sw:false,t:0,y:0,p:0,yaw:0,cur:new V,k:0,u:0}));this.P=null;this.first=true;this.sp=0;this.blink=2;this.lookY=0;this.lookX=0;this.tIdle=Math.random()*9;this.ax=0;this.az=0;this.lv=new V}
 home(i,pos,yaw,out){const s=(i?-1:1)*this.c.hx*this.c.scale*1.25*this.g.wide*this.wd;return out.set(pos.x+cos(yaw)*s,0,pos.z-sin(yaw)*s)}
 /** o:{pos,yaw,vel,act,look,ready} */
 update(dt,o){const c=this.c,s=c.scale,{pos,yaw,vel}=o,v=Math.hypot(vel.x,vel.z);const act=o.act;this.tIdle+=dt;this.sp=mix(this.sp,v,1-Math.exp(-dt*14));const sp=this.sp,r=cl(sp/6.5);
  if(this.first){this.first=false;for(const i of[0,1]){this.home(i,pos,yaw,this.f[i].w);this.f[i].cur.copy(this.f[i].w).setY(c.ankle*s);this.f[i].yaw=yaw}}
  if(dt>0){_a.set((vel.x-this.lv.x)/dt,0,(vel.z-this.lv.z)/dt);const k=1-Math.exp(-dt*9);const fx=sin(yaw),fz=cos(yaw);this.ax=mix(this.ax,cl((_a.x*fx+_a.z*fz)/22,-1,1),k);this.az=mix(this.az,cl((_a.x*fz-_a.z*fx)/22,-1,1),k);this.lv.copy(vel)}
  // tư thế gốc
  const G=this.g,T=this.T=mix(.86,.5,r)*Math.sqrt(s)*G.cad*(1-.16*cl(this.ax)),duty=this.duty=mix(.62,.3,S(.1,.7,r));const mov=sp>.35&&!o.air;if(mov)this.ph=(this.ph+dt/T)%1;
  // chạy lùi, chạy ngang thì người không đổ về trước
  {const fx=sin(yaw),fz=cos(yaw),k=1-Math.exp(-dt*10),q=v>.3?1/v:0;this.fw=mix(this.fw,q?(vel.x*fx+vel.z*fz)*q:1,k);this.sw=mix(this.sw,q?(vel.x*fz-vel.z*fx)*q:0,k)}this.wd=mix(this.wd,o.ready?1.75:1,1-Math.exp(-dt*8));
  const w=this.ph*PI*2,run=S(.3,2.5,sp),br=sin(this.tIdle*2.1),cw=cos(w),sg=this.tIdle*.8,am=run*mix(.35,1,r)*G.arm*mix(.55,1,Math.abs(this.fw)),idl=1-run;
  const P={hy:-.025-.05*r+(mov?-.032*G.bob*mix(.6,1.25,r)*cos(2*(w-duty*PI)):.006*br),sx:idl*.022*sin(sg)+run*.016*G.sway*(1-.5*r)*sin(w),lean:.04+G.stoop+(.05*r+.16*r*r)*this.fw+this.ax*.3,roll:-this.az*.32-this.sw*.07*run+idl*.02*sin(sg),tw:run*mix(.14,.24,r)*cw,hr:run*mix(.05,.085,r)*G.sway*sin(w),head:-.04-.13*r-G.stoop*.6,aL:[am*cw+.05+.12*r,.13+.07*r+G.out+.1*r*cw],aR:[-am*cw+.05+.12*r,.13+.07*r+G.out-.1*r*cw],eL:-.28-1.0*r+.38*r*cw,eR:-.28-1.0*r-.38*r*cw,pit:0,rol:0,yaw:0,ex:sp>5.5?3:0,abs:0};
  if(o.ready){const n=o.ready===2?1:0,bb=Math.abs(sin(this.tIdle*5.2));P.hy-=.13+.05*n+(n?.022*bb:0);P.lean+=.24+.05*n;P.aL=[-.52+.06*br-.12*n,.6];P.aR=[-.52-.06*br-.12*n,.6];P.eL=P.eR=-.8-.12*n}
  const F={sp:0};if(act&&CLIPS[act.n]){const m=act.m<0;CLIPS[act.n](act.t,act,P,F);if(m){[P.aL,P.aR]=[P.aR,P.aL];[P.eL,P.eR]=[P.eR,P.eL];P.tw*=-1;P.roll*=-1;P.sx*=-1;P.yaw*=-1;P.rol*=-1;const l=F.L;F.L=F.R;F.R=l;for(const k of['L','R'])if(Array.isArray(F[k]))F[k][0]*=-1}}
  if(!this.P){this.P={};for(const k in P)this.P[k]=Array.isArray(P[k])?[...P[k]]:P[k]}
  // lò xo: thân và tay tới trễ và lố nhẹ, nên động tác nối nhau mềm hơn
  const X=this.P,W=P.fast?40:act&&!act.soft?30:21,Z=P.fast?.95:.72,n2=dt>.012?2:1,h=dt/n2;if(!this.Xv){this.Xv={};for(const k in P)this.Xv[k]=Array.isArray(P[k])?[0,0]:0}const XV=this.Xv;
  const spr=(x,v,t,w)=>{for(let i=0;i<n2;i++){v+=((t-x)*w*w-2*Z*w*v)*h;x+=v*h}sv=v;return x};let sv=0;
  for(const n of['hy','sx','lean','roll','tw','head','eL','eR','pit','rol','hr']){X[n]=spr(X[n],XV[n],P[n],n==='hy'||n==='hr'||n==='tw'?Math.max(W,28):W);XV[n]=sv}for(const n of['aL','aR'])for(const i of[0,1]){X[n][i]=spr(X[n][i],XV[n][i],P[n][i],W);XV[n][i]=sv}X.yaw=P.yaw;
  const baseH=c.hipY*s*(1+X.hy);const hipT=P.abs?P.abs*s:baseH;this.hh=this.hh===undefined?hipT:mix(this.hh,hipT,P.abs||this.wasAbs?1-Math.exp(-dt*32):1);this.wasAbs=P.abs?1:Math.max(0,(this.wasAbs||0)-dt*4);
  // hông
  const yy=yaw+X.yaw;c.group.position.set(pos.x,0,pos.z);c.group.rotation.y=yy;const hb=c.bones.hips;hb.position.set(X.sx,(this.hh+pos.y)/s,-X.lean*.05);
  qH.setFromEuler(_e.set(X.pit+X.lean*.35,X.tw*.5,X.rol+X.roll*.5+X.hr,'YXZ'));hb.quaternion.copy(qH);
  const E=(b,x,y,z,o='XYZ')=>c.bones[b].quaternion.setFromEuler(_e.set(x,y,z,o));
  E('spine',X.lean*.35,-X.tw*.6,X.roll*.25-X.hr*.75);E('chest',X.lean*.35,-X.tw*.9,X.roll*.25);
  let ly=0,lx=0;if(o.look){_a.copy(o.look).sub(_b.set(pos.x,pos.y+c.sh*s+.2,pos.z));const d=Math.hypot(_a.x,_a.z);ly=cl(angd(yy,Math.atan2(_a.x,_a.z)),-1.15,1.15);if(d<.3)ly=0;lx=cl(-Math.atan2(_a.y,Math.max(.6,d)),-.6,.6)}
  const kl=1-Math.exp(-dt*9);this.lookY=mix(this.lookY,ly,kl);this.lookX=mix(this.lookX,lx,kl);E('neck',this.lookX*.4+X.head*.4-X.lean*.4,this.lookY*.4,-X.roll*.4,'YXZ');E('head',this.lookX*.6+X.head*.6-X.lean*.3,this.lookY*.5+X.tw*.4,-X.roll*.4,'YXZ');
  E('armL',X.aL[0],0,X.aL[1],'ZXY');E('armR',X.aR[0],0,-X.aR[1],'ZXY');
  if(P.fz){E('foreL',0,0,-X.eL);E('foreR',0,0,X.eR)}else{E('foreL',X.eL,P.hipL?-.9:0,X.eL<-1.3?-.25:0,'YXZ');E('foreR',X.eR,0,X.eR<-1.3?.25:0,'YXZ')}
  if(o.hands&&o.hands.w>.01)this.reach(o.hands);
  // --- bàn chân
  const sy=sin(yy),cy=cos(yy);
  for(const i of[0,1]){const f=this.f[i],fr=(this.ph+i*.5)%1;let tx,ty=c.ankle*s,tz,pt=0;const ov=F[i?'R':'L'],hold=ov==='hold',arr=Array.isArray(ov);
   if(o.air&&!arr){this.home(i,pos,yaw,_a);f.w.copy(_a);f.sw=false;f.p=.7;_a.y=pos.y+ty*1+(i?.14:.02);_c.copy(_a)}
   else if(!mov||hold){ // đứng: bước từng chân về chỗ
    this.home(i,pos,yaw,_a);const o2=this.f[1-i];
    if(f.run){f.run=false;if(f.sw&&!hold){f.sw=true;f.t=Math.max(f.u,.2);f.from.copy(f.cur)}else{f.sw=false;f.w.set(f.cur.x,0,f.cur.z)}}
    if(!f.sw&&(hold?f.w.distanceTo(_a)>.36*s:(f.w.distanceTo(_a)>.13||Math.abs(angd(f.yaw,yaw))>.5)&&!o2.sw)){f.sw=true;f.t=0;f.from.copy(f.w).setY(ty)}
    if(f.sw){f.t+=dt/.2;if(f.t>=1){f.sw=false;f.w.copy(_a);f.yaw=yaw;_c.copy(_a).setY(ty)}else{const u=S(0,1,f.t);_c.lerpVectors(f.from,_a,u);_c.y=mix(f.from.y,ty,u)+sin(f.t*PI)*.08;f.yaw=mix(f.yaw,f.yaw+angd(f.yaw,yaw),u)}}else _c.set(f.w.x,ty,f.w.z)}
   else if(fr<duty){ // chân trụ: ghim cứng vào mặt sân
    if(f.sw||!f.run){f.sw=false;f.run=true;f.w.set(f.cur.x,0,f.cur.z);f.yaw=yaw}
    const u=fr/duty;pt=S(.5,1,u)*mix(.5,1.05,r);_c.set(f.w.x+sin(f.yaw)*.12*s*(1-cos(pt)),ty+.12*s*sin(pt),f.w.z+cos(f.yaw)*.12*s*(1-cos(pt)))}
   else{if(!f.sw||!f.run){f.sw=true;f.run=true;f.from.copy(f.cur)}
    const u=(fr-duty)/(1-duty);f.u=u;const ahead=(1-u)*(1-duty)*T+duty*T*.46;const wd=(i?-1:1)*c.hx*s*mix(1,.55,r)*G.wide*mix(1,this.wd,1-r);
    _a.set(pos.x+vel.x*ahead+cos(yaw)*wd,ty,pos.z+vel.z*ahead-sin(yaw)*wd);const e=S(.05*r,1,u);_c.lerpVectors(f.from,_a,e);_c.y=mix(f.from.y,ty,S(0,.8,u))+sin(Math.pow(u,mix(.8,.68,r))*PI)*mix(.065,.36,r)*G.lift*mix(.6,1,Math.abs(this.fw))*s;pt=kf(u,0,mix(.5,1.05,r),.3,mix(.5,1.3,r),.78,-.22,1,-.1*r);
    // chân chạm bóng khi rê
    const tc=o.touch;if(tc&&tc.i===i){const k=tc.w*.85;_c.x=mix(_c.x,tc.p.x-sin(yaw)*.17*s,k);_c.z=mix(_c.z,tc.p.z-cos(yaw)*.17*s,k);_c.y=mix(_c.y,ty+.03*s,k);pt=mix(pt,.12,k)}}
   // chân có động tác riêng
   let hip=false;if(arr)f.ol=ov.slice();if(arr||f.k>0&&f.ol){const ov=f.ol;if(F.sp==='hip'||!arr&&f.wh){hip=true;_b.set(ov[0],ov[1],ov[2]).applyQuaternion(qH).add(hb.position)}else _b.set(ov[0],ov[1]+(o.air?pos.y/s:0),ov[2]);_d.set(pos.x+(_b.x*cy+_b.z*sy)*s,_b.y*s,pos.z+(-_b.x*sy+_b.z*cy)*s);if(arr&&f.wh!==undefined&&f.wh!==hip&&f.k>.5){f.off=(f.off||new V).copy(f.cur).sub(_d);f.ok=1}if(f.ok>.01){f.ok*=Math.exp(-dt*13);_d.addScaledVector(f.off,f.ok)}f.wh=hip;if(arr){f.k=Math.min(1,f.k+dt*(P.fast?16:14));f.lp=ov[3]}}if(!arr)f.k=Math.max(0,f.k-dt*8);
   if(f.k>0){f.ovw=(f.ovw||new V).copy(_d);const kk=S(0,1,f.k);_c.lerp(f.ovw,kk);pt=mix(pt,f.lp,kk);if(!arr&&!hold){f.from.copy(_c);f.w.set(_c.x,0,_c.z)}else if(arr){f.w.set(_c.x,0,_c.z);f.yaw=yaw;f.sw=true;f.t=.3;f.from.copy(_c)}}
   if(!hip)_c.y=Math.max(_c.y,ty*.98);f.cur.copy(_c);f.p=mix(f.p,pt,1-Math.exp(-dt*30));
   // IK 2 khúc trong hệ nhóm
   tx=(_c.x-pos.x)/s;tz=(_c.z-pos.z)/s;_a.set(tx*cy-tz*sy,_c.y/s,tx*sy+tz*cy);const sd=i?-1:1;_b.set(sd*c.hx,-.03,0).applyQuaternion(qH).add(hb.position);_d.subVectors(_a,_b);let L=_d.length();const A=c.thigh,B=c.shin;_d.divideScalar(L||1);L=cl(L,.12,(A+B)*.998);
   _x.set(sd*(P.wide||.14),0,1).applyQuaternion(qH);_x.addScaledVector(_d,-_x.dot(_d));if(_x.lengthSq()<.01)_x.set(0,1,0).applyQuaternion(qH).addScaledVector(_d,-_d.y);_x.normalize();const ca=(A*A+L*L-B*B)/(2*A*L),sa=Math.sqrt(Math.max(0,1-ca*ca));
   const kx=_b.x+_d.x*A*ca+_x.x*A*sa,ky=_b.y+_d.y*A*ca+_x.y*A*sa,kz=_b.z+_d.z*A*ca+_x.z*A*sa;const ex=_b.x+_d.x*L,ey=_b.y+_d.y*L,ez=_b.z+_d.z*L;
   const pole=_z.copy(_x);basis(qT,_y.set(_b.x-kx,_b.y-ky,_b.z-kz),pole);basis(qS,_y.set(kx-ex,ky-ey,kz-ez),pole);
   const n=i?'R':'L';c.bones['thigh'+n].quaternion.copy(q0.copy(qH).invert()).multiply(qT);c.bones['shin'+n].quaternion.copy(q0.copy(qT).invert()).multiply(qS);
   if(hip&&f.k>.5&&ov)qF.copy(qH).multiply(q0.setFromEuler(_e.set(f.p-(f.ol[1]>-.3?1.2:0),0,0)));else qF.setFromEuler(_e.set(f.p,angd(yy,f.yaw)*(f.sw?0:1)+sd*.12,0,'YXZ'));
   c.bones['foot'+n].quaternion.copy(q0.copy(qS).invert()).multiply(qF)}
  // nét mặt
  this.blink-=dt;if(this.blink<-.1)this.blink=1.5+Math.random()*3.5;c.uEx.value=P.ex||(this.blink<0?1:0);
 }
 foot(i,out){return out.copy(this.f[i].cur)}
 /** đưa hai bàn tay tới bóng: h={p: tâm bóng, w: mức, sep: khoảng cách tay tới tâm, one: chỉ một tay (1 trái, -1 phải)} */
 reach(h){const B=this.c.bones,ch=B.chest;ch.updateWorldMatrix(true,false);_a.copy(h.p);ch.worldToLocal(_a);
  for(const i of[0,1]){const sd=i?-1:1,n=i?'R':'L',ar=B['arm'+n],fo=B['fore'+n],A=fo.position.length(),L2=B['hand'+n].position.length()+.05,w=h.w*(h.one&&h.one!==sd?.35:1);
   _b.copy(_a);_b.x+=sd*(h.sep??.1);_b.z-=.02;_d.subVectors(_b,ar.position);let L=_d.length();_d.divideScalar(L||1);L=cl(L,.14,(A+L2)*.995);
   _x.set(sd*.75,-.55,-.55);_x.addScaledVector(_d,-_x.dot(_d));if(_x.lengthSq()<.01)_x.set(sd,0,0).addScaledVector(_d,-_d.x*sd);_x.normalize();const ca=(A*A+L*L-L2*L2)/(2*A*L),sa=Math.sqrt(Math.max(0,1-ca*ca));
   _c.copy(_d).multiplyScalar(A*ca).addScaledVector(_x,A*sa);/* khuỷu, tính từ vai */_z.copy(_x).negate();basis(qT,_y.copy(_c).negate(),_z);_y.copy(_d).multiplyScalar(L).sub(_c).negate();basis(qS,_y,_z);
   ar.quaternion.slerp(qT,w);fo.quaternion.slerp(q0.copy(qT).invert().multiply(qS),w)}}
}
const bx=new V,by=new V,bz=new V;
function basis(q,y,z){by.copy(y).normalize();bz.copy(z).addScaledVector(by,-z.dot(by)).normalize();bx.crossVectors(by,bz);_m.makeBasis(bx,by,bz);q.setFromRotationMatrix(_m)}
