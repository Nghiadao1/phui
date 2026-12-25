import * as THREE from 'three';
import {toon,canvasTex} from './gfx.js';
const V=THREE.Vector3,S=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export const BN=['hips','spine','chest','neck','head','armL','foreL','handL','armR','foreR','handR','thighL','shinL','footL','thighR','shinR','footR'];
const B=Object.fromEntries(BN.map((n,i)=>[n,i]));
const PAR=[-1,0,1,2,3,2,5,6,2,8,9,0,11,12,0,14,15];
const mul=(c,k)=>'#'+new THREE.Color(c).multiplyScalar(k).getHexString();

class Skin{ // gom lưới có gán xương
 constructor(){this.p=[];this.c=[];this.i=[];this.si=[];this.sw=[];this.uv=[];this.n=[];this.b=[]}
 push(g,col,wf,bias){g.computeVertexNormals();const o=this.p.length/3,P=g.attributes.position,N=g.attributes.normal,c=new THREE.Color();
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);this.p.push(x,y,z);this.n.push(N.getX(i),N.getY(i),N.getZ(i));
   c.set(typeof col==='function'?col(x,y,z,i):col);this.c.push(c.r,c.g,c.b);this.b.push(bias?bias(x,y,z):0);const w=typeof wf==='number'?[[wf,1]]:wf(x,y,z);
   for(let k=0;k<4;k++){this.si.push(w[k]?w[k][0]:0);this.sw.push(w[k]?w[k][1]:0)}}
  const I=g.index;if(I)for(let i=0;i<I.count;i++)this.i.push(o+I.array[i]);else for(let i=0;i<P.count;i++)this.i.push(o+i)}
 geo(uv){const g=new THREE.BufferGeometry(),f=(n,a,k)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,k));f('position',this.p,3);f('normal',this.n,3);f('color',this.c,3);f('aB',this.b,1);if(uv)f('uv',this.uv,2);
  g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(this.si,4));f('skinWeight',this.sw,4);g.setIndex(this.i);return g}
}
// ống theo các vòng ellip; r:[y,x,z,rx,rz] ; ax 'z' thì vòng nằm trên mặt xy
function loft(rs,seg=14,ax='y',th0=0,th1=Math.PI*2,cap=true){const p=[],ix=[];const full=th1-th0>6.28;const n=full?seg:seg+1;
 rs.forEach(r=>{for(let j=0;j<n;j++){const a=th0+(th1-th0)*j/seg;const c=Math.sin(a)*r[3],s=Math.cos(a)*r[4];ax==='y'?p.push(r[1]+c,r[0],r[2]+s):p.push(r[1]+c,r[2]+s,r[0])}});
 for(let i=0;i<rs.length-1;i++)for(let j=0;j<seg;j++){const a=i*n+j,b=i*n+(j+1)%n,c=a+n,d=b+n;ax==='y'?ix.push(a,b,d,a,d,c):ix.push(a,d,b,a,c,d)}
 if(full&&cap)for(const e of [0,rs.length-1]){const r=rs[e],o=p.length/3;ax==='y'?p.push(r[1],r[0],r[2]):p.push(r[1],r[2],r[0]);for(let j=0;j<n;j++){const a=e*n+j,b=e*n+(j+1)%n;((e===0)===(ax==='y'))?ix.push(o,b,a):ix.push(o,a,b)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);return g}
const xf=(g,x,y,z,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0)=>g.applyMatrix4(new THREE.Matrix4().compose(new V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new V(sx,sy,sz)));
const sph=(x,y,z,sx,sy,sz,s=12)=>xf(new THREE.SphereGeometry(1,s,Math.max(6,s*.7|0)),x,y,z,sx,sy,sz);

// ---------- Khuôn mặt vẽ tay: 4 biểu cảm + số áo ----------
const C=384;
function drawFace(x,d,k){const f=d.face,W=C,cx=W/2;x.save();x.translate(k*W,0);x.beginPath();x.rect(0,0,W,W);x.clip();x.fillStyle=d.skin;x.fillRect(0,0,W,W);x.translate(cx,214);x.scale(1.27,1.27);x.translate(-cx,-214);
 const ink='#20120f',e=f.eye||1,ey=172,ex=62;x.lineCap='round';x.lineJoin='round';
 if(f.cheek||d.fem||k===2){x.fillStyle='rgba(235,80,60,.25)';for(const s of[-1,1]){x.beginPath();x.ellipse(cx+s*92,228,30,18,0,0,7);x.fill()}}
 if(f.old){x.strokeStyle=mul(d.skin,.62);x.lineWidth=4;x.globalAlpha=.4+.5*f.old;for(const s of[-1,1]){x.beginPath();x.moveTo(cx+s*34,232);x.quadraticCurveTo(cx+s*64,250,cx+s*62,284);x.stroke();x.beginPath();x.moveTo(cx+s*100,176);x.lineTo(cx+s*118,166);x.moveTo(cx+s*100,186);x.lineTo(cx+s*120,190);x.stroke()}if(f.old>.8){x.beginPath();x.moveTo(cx-44,84);x.quadraticCurveTo(cx,74,cx+44,84);x.moveTo(cx-36,66);x.quadraticCurveTo(cx,56,cx+36,66);x.stroke()}x.globalAlpha=1}
 for(const s of[-1,1]){const X=cx+s*ex;x.fillStyle=x.strokeStyle=ink;
  if(k===1||k===2){x.lineWidth=10;x.beginPath();k===2?x.arc(X,ey+14,24*e,Math.PI*1.12,Math.PI*1.88):x.arc(X,ey-10,24*e,Math.PI*.15,Math.PI*.85);x.stroke()}
  else{const h=(k===3?.72:1)*30*e,w=25*Math.sqrt(e);x.fillStyle='#fffdf6';x.beginPath();x.ellipse(X,ey,w,h,0,0,7);x.fill();x.save();x.clip();x.fillStyle=f.white?'#5a4334':'#3a2018';x.beginPath();x.ellipse(X-s*4,ey+2,16*Math.sqrt(e),21*e,0,0,7);x.fill();x.fillStyle='#0c0605';x.beginPath();x.ellipse(X-s*4,ey+2,8,12*e,0,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(X-s*4-6,ey-8,6,0,7);x.fill();x.fillStyle='rgba(30,10,20,.28)';x.fillRect(X-40,ey-h,80,h*.42);x.restore();
   x.lineWidth=d.fem?11:9;x.beginPath();x.ellipse(X,ey,w+1,h+1,0,Math.PI*1.06,Math.PI*1.94);x.stroke();if(f.lash){x.lineWidth=6;x.beginPath();x.moveTo(X+s*w,ey-h*.4);x.lineTo(X+s*(w+14),ey-h*.85);x.stroke()}
   x.lineWidth=3;x.globalAlpha=.5;x.beginPath();x.ellipse(X,ey,w,h,0,Math.PI*.25,Math.PI*.75);x.stroke();x.globalAlpha=1}
  const by=ey-46*Math.max(.85,e)-(k===2?8:0),tl=k===3?16:k===1?-4:3;x.strokeStyle=f.white?'#f4f2ec':mul(d.hc==='#d9e8ef'?'#7f98a3':d.hc,.8);x.lineWidth=13*(f.brow||1);x.beginPath();x.moveTo(X-s*28,by+tl);x.quadraticCurveTo(X,by-10,X+s*30,by+2-tl*.3);x.stroke()}
 // miệng
 const my=272;x.strokeStyle=ink;x.lineWidth=8;const open=(w,h)=>{x.fillStyle='#5a1417';x.beginPath();x.moveTo(cx-w,my-8);x.quadraticCurveTo(cx,my-2,cx+w,my-8);x.quadraticCurveTo(cx+w*.8,my+h,cx,my+h);x.quadraticCurveTo(cx-w*.8,my+h,cx-w,my-8);x.fill();x.save();x.clip();x.fillStyle='#fffaf0';x.fillRect(cx-w,my-12,w*2,h*.36+6);if(f.gap){x.fillStyle='#5a1417';x.fillRect(cx+2,my-12,17,h*.36+8)}x.fillStyle='#e0605a';x.beginPath();x.ellipse(cx,my+h,w*.55,h*.4,0,0,7);x.fill();x.restore();x.stroke()};
 if(k===2)open(58,58);else if(k===3){x.fillStyle='#fffaf0';x.beginPath();x.roundRect(cx-40,my-12,80,30,10);x.fill();x.stroke();x.lineWidth=4;x.beginPath();x.moveTo(cx-40,my+3);x.lineTo(cx+40,my+3);for(const q of[-20,0,20]){x.moveTo(cx+q,my-12);x.lineTo(cx+q,my+18)}x.stroke()}
 else{const m=f.mouth;if(m==='grin')open(44,32);else if(m==='o'){x.fillStyle='#5a1417';x.beginPath();x.ellipse(cx,my+4,14,16,0,0,7);x.fill();x.stroke()}else{x.beginPath();if(m==='flat'){x.moveTo(cx-34,my+4);x.quadraticCurveTo(cx,my-3,cx+34,my+6)}else if(m==='smirk'){x.moveTo(cx-30,my+6);x.quadraticCurveTo(cx+10,my+16,cx+42,my-12)}else{x.moveTo(cx-42,my-8);x.quadraticCurveTo(cx,my+26,cx+42,my-8)}x.stroke()}
  if(d.fem&&m!=='grin'){x.strokeStyle='#c2453f';x.lineWidth=5;x.beginPath();x.moveTo(cx-14,my+22);x.quadraticCurveTo(cx,my+27,cx+14,my+22);x.stroke()}}
 if(f.mole){x.fillStyle=ink;x.beginPath();x.arc(cx+66,my-14,5,0,7);x.fill()}
 if(d.beard==='stubble'){x.fillStyle='rgba(20,15,20,.2)';x.beginPath();x.ellipse(cx,my+30,120,70,0,0,7);x.fill()}
 x.restore()}
export function faceTex(d,shirt,trim){return canvasTex(C*5,C,(x)=>{for(let k=0;k<4;k++)drawFace(x,d,k);x.fillStyle=shirt;x.fillRect(C*4,0,C,C);x.textAlign='center';x.fillStyle=trim;x.strokeStyle='rgba(20,10,20,.75)';x.lineWidth=10;x.lineJoin='round';
 x.font='230px Bungee';x.strokeText(d.no,C*4.5,300);x.fillText(d.no,C*4.5,300);x.font='46px Bungee';const n=d.name.split(' ').pop().toUpperCase();x.fillText(n,C*4.5,72)})}

export const TEAM=[{c:'#dc372e',d:'#ffd23e',n:'ĐỎ'},{c:'#1f6fe0',d:'#ffffff',n:'XANH'}];
let uidN=10;
/** Dựng nhân vật: trả về group, bones, kích thước để hoạt hoạ */
export function buildChar(d,team=-1){
 const sk=new Skin(),fc=new Skin(),b=d.b,hs=d.head||1,fem=d.fem?1:0;
 const isGK=!!d.glove;const shirt=team>=0&&!isGK?TEAM[team].c:d.shirt,trim=team>=0&&!isGK?TEAM[team].d:d.trim;
 const lg=d.leg||1,hipY=.88*lg,kn=.47*lg,sh=hipY+.468,armX=.19*Math.pow(b,.75)*(fem?.92:1),hx=.088*Math.pow(b,.6),up=y=>hipY+(y-.88);
 const J={hips:[0,hipY,0],spine:[0,up(1.0),0],chest:[0,up(1.17),0],neck:[0,up(1.415),0],head:[0,up(1.49),.01],armL:[armX,sh-.03,0],foreL:[armX+.015,sh-.30,0],handL:[armX+.02,sh-.55,0],armR:[-armX,sh-.03,0],foreR:[-armX-.015,sh-.30,0],handR:[-armX-.02,sh-.55,0],thighL:[hx,hipY-.03,0],shinL:[hx,kn,.005],footL:[hx,.085,0],thighR:[-hx,hipY-.03,0],shinR:[-hx,kn,.005],footR:[-hx,.085,0]};
 const bones=BN.map((n,i)=>{const o=new THREE.Bone();o.name=n;const p=J[n],q=PAR[i]>=0?J[BN[PAR[i]]]:[0,0,0];o.position.set(p[0]-q[0],p[1]-q[1],p[2]-q[2]);return o});PAR.forEach((p,i)=>p>=0&&bones[p].add(bones[i]));
 // --- thân áo
 const by=d.belly||1,wT=(x,y)=>{const a=S(up(.94),up(1.06),y),c=S(up(1.1),up(1.24),y);return[[B.hips,(1-a)],[B.spine,a*(1-c)],[B.chest,a*c]]};
 const T=fem?[.128,.105,.115,.122,.128,.118]:[.145,.138,.152,.17,.178,.156];
 const crop=d.top==='crop',longHem=d.top==='baba'||d.top==='pyjama';const hem=crop?1.03:longHem?.78:.86;
 const tr=(k)=>{const y0=[hem,.95,1.05,1.17,1.28,1.355];return[[up(hem),0,.005,(T[0]+(longHem?.045:.024))*b,.112*b*by+(longHem?.032:.006)],[up(Math.max(hem+.02,.95)),0,.012*by,T[1]*b*1.04*(by>1?1.12:1),.106*b*by],[up(Math.max(1.05,hem+.04)),0,.014*by,T[2]*b*(by>1?1.1:1),.106*b*by],[up(1.17),0,.006,T[3]*b,.108*b*(fem?1.06:1)*(by>1?1.12:1)],[up(1.28),0,-.004,T[4]*b,.1*b],[up(1.345),0,-.008,T[5]*Math.pow(b,.8),.08*b],[up(1.385),0,-.004,.085,.066],[up(1.405),0,.002,.062,.058]].map(r=>[r[0],r[1],r[2],r[3]*k,r[4]*k])};
 const skinc=d.skin,top=d.top;
 const shirtCol=(x,y,z,i)=>{const fr=z>.02,ay=y-up(0),sa=Math.abs(Math.sin((i%56)/56*Math.PI*2));
  if(top==='tank'){const q=(i%128)/128*Math.PI*2,sn=Math.abs(Math.sin(q));if(ay>1.36)return skinc;if(ay>1.265&&sn>.8)return skinc;if(ay>1.31&&Math.cos(q)>0&&sn<.44)return skinc;return shirt}
  if(top==='open')return fr&&sa<.3?trim==='#ffd23e'||trim==='#ffffff'?'#f6eeda':trim:shirt;
  if(top==='shirt'||top==='pyjama'||top==='baba')return fr&&sa<.115?trim:(top==='pyjama'&&Math.round(Math.atan2(x,z)*5)%2===0)?mul(shirt,.82):shirt;
  if(top==='vest'){const vs=team===1?'#e6ecf2':'#f3f7a8';return ay>1.12&&ay<1.18||Math.abs(sa-.56)<.13?vs:shirt}
  if(top==='polo')return ay>1.14&&ay<1.24?trim:shirt; if(top==='tee')return ay<.9?trim:shirt; if(top==='crop')return Math.abs(x+(ay-1.2)*.9)<.045?trim:shirt; if(top==='long')return ay>1.27?trim:shirt; return shirt};
 const dense=(rs,n=3)=>{const o=[];for(let i=0;i<rs.length-1;i++)for(let k=0;k<n;k++){const t=k/n;o.push(rs[i].map((v,q)=>v+(rs[i+1][q]-v)*t))}o.push(rs.at(-1));return o};
 sk.push(loft(dense(tr(1),top==='tank'||top==='crop'?14:6),top==='tank'||top==='crop'?128:56),shirtCol,wT,(x,y)=>.075*S(up(1.12),up(.95),y));
 if(crop||top==='open')sk.push(loft([[up(.9),0,0,.118*b,.09*b],[up(1.1),0,0,.112*b,.09*b]],16),skinc,wT);
 if(top==='apron'){const R=tr(1.1),cr='#f4ead2',ed='#e2482e',pn=(rs,a,e)=>sk.push(loft(dense(rs,4),40,'y',-a,a,false),(x,y,z,i)=>{const c=Math.abs(i%41-20),r=i/41|0,N=(rs.length-1)*4;return c>18||r<(e?1:0)||r>=N?ed:cr},wT,()=>.05);const m=R[2].map((v,q)=>v+(R[3][q]-v)*.12),t=R[3].map((v,q)=>v+(R[4][q]-v)*.62);pn([[up(.76),0,.03,T[1]*b*1.26,.142*b*by],[R[1][0],0,R[1][2]+.012,R[1][3]*1.04,R[1][4]*1.05],R[2].map((v,q)=>q>2?v*.985:v),m.map((v,q)=>q>2?v*.965:v)],1.12,1);pn([R[2],R[3],t].map(r=>[r[0],r[1],r[2]+.006,r[3]*1.0,r[4]*1.03]),.66,0)}
 // cổ áo, khăn
 if(['shirt','polo','open','pyjama'].includes(top))sk.push(xf(new THREE.TorusGeometry(.068,.016,6,18),0,up(1.392),.004,1,1,1,1.45),top==='polo'?trim:shirt,B.chest);
 if(d.scarfRed){sk.push(xf(new THREE.TorusGeometry(.074,.02,6,18),0,up(1.395),.006,1,1,1,1.4),'#e01f26',B.chest);for(const s of[-1,1])sk.push(xf(new THREE.ConeGeometry(.03,.15,4),s*.022,up(1.28),.118*b,1,1,.4,0,0,s*.22),'#e01f26',B.chest)}
 if(d.scarf){const chk=(x,y,z)=>((Math.floor(x*45)+Math.floor(y*45)+Math.floor(z*45))&1)?'#f6f2e8':'#26222a';sk.push(xf(new THREE.TorusGeometry(.082,.03,8,28),0,up(1.39),.005,1,1,1,1.4),chk,B.chest);sk.push(loft(dense([[up(1.12),.06,.125*b,.035,.012],[up(1.38),.05,.085*b,.03,.02]],6),8),chk,B.chest)}
 // --- quần
 const pc=d.short,lp=d.longPants;sk.push(loft([[up(.835),0,0,.1*b,.08*b*by],[up(.87),0,.003,(fem?.146:.142)*b,.1*b*by],[up(.95),0,.008,(fem?.125:.138)*b,.1*b*by],[up(.99),0,.01,.13*b,.095*b*by]],20),pc,B.hips);
 for(const s of[1,-1]){const L=s>0,th=B[L?'thighL':'thighR'],si=B[L?'shinL':'shinR'],ft=B[L?'footL':'footR'],X=s*hx,m=Math.pow(b,.7),cf=d.calf||1;
  const wL=(x,y)=>{const k=S(kn-.06,kn+.06,y),h=S(hipY-.05,hipY+.04,y),a=S(.13,.06,y);return[[th,k*(1-h)],[B.hips,h],[si,(1-k)*(1-a)],[ft,a]]};
  const leg=[[.075,X,-.008,.036,.04],[.12,X,-.008,.034*m,.038*m],[.2,X,-.014,.043*m*cf,.05*m*cf],[.3*lg,X,-.02,.055*m*cf,.063*m*cf],[.38*lg,X,-.012,.05*m,.056*m],[kn-.03,X,.004,.048*m,.054*m],[kn+.02,X,.008,.052*m,.058*m],[kn+.14,X,.002,.064*m,.07*m],[hipY-.1,X,0,.074*m,.082*m],[hipY,X-s*.016,0,.055*m,.07*m]];
  const sockY=d.sock?.33*lg:0;sk.push(loft(dense(leg,6).filter(r=>r[0]<(lp?.3*lg:kn+.2)),14),(x,y)=>y<sockY?(y>sockY-.05?trim:d.sock):skinc,wL);
  if(lp)sk.push(loft(dense([[.13,X,-.005,.078*m,.082*m],[.3*lg,X,-.012,.076*m,.08*m],[kn,X,.004,.074*m,.08*m],[kn+.2,X,.002,.084*m,.092*m],[hipY-.08,X,0,.086*m,.096*m],[hipY,X-s*.016,0,.066*m,.08*m]],2),14),pc,wL);
  else sk.push(loft(dense([[kn+.075,X,.004,.092*m,.098*m],[kn+.09,X,.004,.09*m,.096*m],[hipY-.12,X,.002,.088*m,.097*m],[hipY-.05,X-s*.004,0,.08*m,.09*m],[hipY+.01,X-s*.016,0,.062*m,.076*m]],2),14),(x,y,z)=>top!=='shirt'&&y<kn+.085?trim:pc,wL);
  // bàn chân
  const fw=.05*Math.pow(b,.3),dep=d.shoe==='dep',bare=d.shoe==='bare';
  const shoe=[[-.085,X,.05,.03,.035],[-.075,X,.055,.042,.05],[-.02,X,.062,.044,.058],[.05,X,.05,fw,.045],[.12,X,.043,fw*1.08,.036],[.175,X,.036,fw*.9,.028],[.2,X,.03,fw*.5,.016]].map(r=>dep||bare?[r[0],r[1],r[2]+(dep?.012:-.003),r[3]*.9,r[4]*.86]:r);
  sk.push(loft(shoe,12,'z'),dep||bare?skinc:(x,y,z)=>(z>.02&&z<.09&&y>.055)?d.shoe2:d.shoe,ft);
  if(dep){sk.push(xf(new THREE.BoxGeometry(fw*2.25,.026,.3),X,.014,.055),d.shoe2,ft);sk.push(xf(new THREE.TorusGeometry(fw*1.02,.014,5,12,Math.PI),X,.03,.1,1,1.15,1.7),d.shoe2,ft)}
  else if(!bare){const so=loft(shoe.map(r=>[r[0],r[1],.012,r[3]*1.08,.014]),12,'z');sk.push(so,'#f7f3ea',ft)}
  // --- tay
  const ar=B[L?'armL':'armR'],fo=B[L?'foreL':'foreR'],ha=B[L?'handL':'handR'],AX=s*armX,am=Math.pow(b,.85)*(fem?.86:1),ey=sh-.30;
  const wA=(x,y)=>{const k=S(ey-.05,ey+.05,y),c=S(sh-.02,sh+.05,y)*.6,h=S(sh-.52,sh-.57,y);return[[ar,k*(1-c)],[B.chest,c],[fo,(1-k)*(1-h)],[ha,h]]};
  const arm=[[sh-.56,s*(armX+.02),0,.024,.028],[sh-.5,s*(armX+.02),0,.027*am,.03*am],[sh-.38,s*(armX+.017),0,.038*am,.04*am],[ey,s*(armX+.012),0,.036*am,.038*am],[sh-.18,s*(armX+.006),0,.046*am,.048*am],[sh-.06,AX,0,.054*am,.056*am],[sh-.012,AX-s*.012,-.002,.05*am,.053*am],[sh+.016,AX-s*.034,-.004,.036*am,.044*am],[sh+.03,AX-s*.056,-.004,.014,.024]];
  const LS=top==='long'||top==='pyjama'||top==='baba',cutA=top==='tank'||top==='crop'?9:LS?sh-.44:sh-(top==='shirt'?.12:.15);sk.push(loft(dense(arm,6).filter(r=>r[0]<cutA),12),skinc,wA);{const hs2=(top==='tank'||top==='crop')?0:.012;sk.push(sph(AX-s*.028,sh-.045,-.002,.062*am+hs2,.066*am+hs2,.058*am+hs2,14),hs2?shirt:skinc,()=>[[B.chest,.62],[ar,.38]])}
  const long=top==='long'||top==='pyjama'||top==='baba',yb=long?sh-.5:top==='tank'||top==='crop'?sh-.02:sh-(top==='shirt'?.2:.23);
  if(top!=='tank'&&top!=='crop'){const sl=(y)=>{for(let i=0;i<arm.length-1;i++)if(y>=arm[i][0]&&y<=arm[i+1][0]){const t=(y-arm[i][0])/(arm[i+1][0]-arm[i][0]);return arm[i].map((v,q)=>v+(arm[i+1][q]-v)*t)}return arm.at(-1)};const rs=[];for(let i=0;i<=7;i++){const y=yb+(sh+.02-yb)*i/7,r=sl(y);rs.push([y+.004,r[1],r[2],r[3]+.009+(1-i/7)*.010,r[4]+.010+(1-i/7)*.010])}
   rs.push([sh+.036,AX-s*.056,-.004,.022,.032]);sk.push(loft(dense(rs,2),12),(x,y)=>y<yb+.03&&top!=='apron'?trim:(top==='pyjama'&&Math.round(Math.atan2(x-AX,.0001+Math.abs(y))*40)%2)?mul(shirt,.88):shirt,wA)}
  const hc=d.glove||skinc,g=d.glove?1.35:1.14,HY=sh-.6,HX=s*(armX+.02);sk.push(sph(HX,HY,.004,.024*g,.05*g,.038*g),hc,ha);sk.push(sph(HX-s*.006,HY-.045*g,.006,.02*g,.034*g,.034*g,10),hc,ha);sk.push(sph(HX-s*.012,HY+.012,.036*g,.013*g,.032*g,.015*g,8),hc,ha);
  if(d.glove)sk.push(xf(new THREE.CylinderGeometry(.044,.04,.05,12),HX,HY+.06,0),trim,ha)}
 // --- cổ, đầu
 sk.push(loft([[up(1.36),0,-.004,.055*(fem?.85:1),.055],[up(1.44),0,0,.046*(fem?.85:1)*Math.sqrt(b),.05],[up(1.52),0,.008,.046*(fem?.85:1)*Math.sqrt(b),.05]],12),skinc,(x,y)=>{const k=S(up(1.38),up(1.46),y);return[[B.chest,1-k],[B.neck,k]]});
 const HC=[0,up(1.634)+.02*(hs-1),.018],R=.166*hs;
 const hp=(th,ph,k=1)=>{// th quanh trục y (0=trước), ph 0 đỉnh→π
  const y=Math.cos(ph),r=Math.sin(ph);let w=1-(y<0?.2*Math.pow(-y,1.2)*(fem?1.25:.85):0),zf=1.04-.05*S(-.05,-.4,y);const jaw=.02*S(-.15,-.55,y);const fl=Math.cos(th)>0?1-.06*Math.pow(Math.cos(th),4):1.05;
  return new V(HC[0]+Math.sin(th)*r*w*R*.96*k,HC[1]+y*R*1.13*k,HC[2]+Math.cos(th)*r*w*R*zf*fl*k+(Math.cos(th)>0?jaw:0))};
 const patch=(t0,t1,p0,p1,nt,np,k,uvf)=>{const p=[],ix=[],uv=[];for(let i=0;i<=np;i++)for(let j=0;j<=nt;j++){const u=j/nt,v=i/np,ph=p0+(p1-p0)*v,th=t0+(t1-t0)*u;const kk=typeof k==='function'?k(th,ph):k,q=hp(th,ph,kk);p.push(q.x,q.y,q.z);uv.push(u,v)}
  for(let i=0;i<np;i++)for(let j=0;j<nt;j++){const a=i*(nt+1)+j,c=a+nt+1;ix.push(a,c,a+1,a+1,c,c+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.userData.uv=uv;return g};
 sk.push(patch(-Math.PI,Math.PI,.001,3.14,28,20,1),skinc,B.head);
 const fg=patch(-.98,.98,.72,2.5,18,18,1.012);fc.push(fg,'#ffffff',B.head);for(let i=0;i<=18;i++)for(let j=0;j<=18;j++){const o=(i*19+j)*3,w=.62*Math.sin(Math.PI*j/18)*Math.sin(Math.PI*i/18),n=new V(fc.n[o],fc.n[o+1],fc.n[o+2]).multiplyScalar(1-w).addScaledVector(new V(0,.3,.95),w).normalize();fc.n[o]=n.x;fc.n[o+1]=n.y;fc.n[o+2]=n.z}for(let i=0;i<fg.userData.uv.length;i+=2)fc.uv.push(fg.userData.uv[i]*.2,1-fg.userData.uv[i+1]);
 if(top!=='open'&&top!=='apron'){const rs=dense(tr(1.03).slice(2,6),3),bg=loft(rs,12,'y',Math.PI-.86,Math.PI+.86);fc.push(bg,'#ffffff',wT);for(let i=0;i<rs.length;i++)for(let j=0;j<=12;j++)fc.uv.push(.8+.2*(j/12),i/(rs.length-1))}
 for(const s of[1,-1]){const e=hp(s*1.52,1.62);sk.push(sph(e.x,e.y,e.z,.018*hs,.036*hs,.026*hs,10),skinc,B.head)}
 {const n=hp(0,1.72);sk.push(sph(n.x,n.y,n.z+.004,.017*hs*(d.fem?.8:1.1),.018*hs,.02*hs,10),mul(skinc,.97),B.head)}
 // --- tóc
 const hc=d.hc,H=d.hair,cap=(f,k=1.09,z)=>sk.push(patch(-Math.PI,Math.PI,.001,1,36,12,k),hc,B.head);
 const shell=(line,k,cl=hc)=>{const g=patch(-Math.PI,Math.PI,0,1,36,12,1),p=g.attributes.position;let q=0;for(let i=0;i<=12;i++)for(let j=0;j<=36;j++){const th=-Math.PI+2*Math.PI*j/36,ph=.001+(line(Math.abs(th))-.001)*i/12,v=hp(th,ph,(typeof k==='function'?k(th,ph):k)*(i===12?.985:1));p.setXYZ(q++,v.x,v.y,v.z)}sk.push(g,cl,B.head)};
 const tuft=(th,ph,l,r,tilt=0,yw=0,c=hc,k=1.02)=>{const o=hp(th,ph,k),n=o.clone().sub(new V(...HC)).normalize().applyAxisAngle(new V(1,0,0),tilt).applyAxisAngle(new V(0,1,0),yw);const g=new THREE.ConeGeometry(r,l,7);g.translate(0,l*.42,0);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),n));g.translate(o.x,o.y,o.z);sk.push(g,c,B.head)};
 const line=(f,sd,bk)=>t=>t<.75?f+(sd-f)*S(.45,.75,t)*.6:t<1.45?f+(sd-f)*(.6+.4*S(.75,1.4,t)):sd+(bk-sd)*S(1.6,2.2,t);const hatOn=!!d.hat;
 if(H==='short'){shell(line(.86,1.55,2.38),1.075);if(!hatOn)for(let i=0;i<9;i++)tuft(-.7+i*.175,.75,.07,.035,.7)}
 if(H==='buzz')shell(line(.8,1.5,2.35),1.03);
 if(H==='messy'){shell(line(.84,1.6,2.38),1.09);for(let i=0;i<34;i++){const a=i*2.4,p=.12+.95*Math.sqrt(i/34);tuft(a,Math.abs(((a+Math.PI)%(2*Math.PI))-Math.PI)<.9?p*.85:p*1.5,.1,.04,.35*Math.cos(a*3),.3*Math.sin(i))}}
 if(H==='spiky'){shell(line(.84,1.55,2.38),1.06);if(hatOn)for(let i=0;i<17;i++){const a=.85+i/16*4.58;tuft(a,1.42+.22*(i%2),.12,.036,0)}else for(let i=0;i<26;i++)tuft(i*2.4,.1+.9*Math.sqrt(i/26),.14,.036,-.2)}
 if(H==='under'){shell(line(.86,1.5,2.35),1.025,mul(hc,.62));shell(line(.8,1.3,1.4),(t,p)=>1.1+.05*Math.max(0,Math.cos(t)));for(let i=0;i<14;i++)tuft(-1+i*.15,.72,.15,.042,.9-i*.02,.5)}
 if(H==='bowl')shell(t=>t<.95?1.08:t<1.3?1.08+(t-.95)*2:1.8+S(1.5,2.2,t)*.35,(t,p)=>1.1+.05*S(.6,1.1,p));
 if(H==='bob')shell(t=>t<.62?.95+.25*Math.sin(t*4):t<.95?.95+(t-.62)*4:2.35,(t,p)=>1.1+.14*S(1.3,2.3,p));
 if(H==='pony'||H==='bun'){shell(line(.78,1.45,2.62),1.075);if(H==='pony'){for(const s of[-1,1])tuft(s*.72,.95,.17,.032,1.9,s*.1);const o=hp(Math.PI,.95,1.1);sk.push(sph(o.x,o.y,o.z,.034,.034,.034),d.shirt,B.head);sk.push(loft(dense([[o.y-.32,0,o.z-.10,.008,.008],[o.y-.22,0,o.z-.115,.038,.034],[o.y-.08,0,o.z-.09,.052,.045],[o.y+.02,0,o.z-.045,.04,.04],[o.y+.045,0,o.z-.01,.015,.02]],2),10),hc,B.head)}
  else{sk.push(sph(0,HC[1]+R*1.12,HC[2]-R*.55,.068,.062,.068,14),hc,B.head);sk.push(xf(new THREE.CylinderGeometry(.005,.005,.24,5),0,HC[1]+R*1.15,HC[2]-R*.55,1,1,1,.2,0,1.2),'#f3c93d',B.head);for(const s of[-1,1])tuft(s*.8,.98,.15,.026,1.9,s*.1)}}
 if(H==='bald'){const g=patch(1.3,2*Math.PI-1.3,1.0,2.45,30,12,(t,p)=>{const m=Math.min(t,2*Math.PI-t);return .97+.09*S(1.32,1.7,m)*S(1.02+.25*S(2.2,3.1,m),1.3+.2*S(2.2,3.1,m),p)*S(2.42,2.05,p)});sk.push(g,hc,B.head)}
 // --- râu, kính, mũ
 if(d.beard==='mous')for(const s of[1,-1])sk.push(xf(new THREE.SphereGeometry(1,12,8),...(p=>[p.x,p.y,p.z+.004])(hp(s*.17,1.955,1.02)),.036,.0135,.013,0,s*.3,-s*.28),mul(hc,.8),B.head);
 if(d.beard==='long'){sk.push(loft(dense([[HC[1]-R*2.05,0,HC[2]+.1,.006,.006],[HC[1]-R*1.6,0,HC[2]+.115,.035,.025],[HC[1]-R*1.05,0,HC[2]+.105,.06,.035],[HC[1]-R*.88,0,HC[2]+.1,.03,.03]],3),10),hc,B.head);for(const s of[1,-1])sk.push(xf(new THREE.SphereGeometry(1,12,8),...(p=>[p.x,p.y,p.z+.006])(hp(s*.2,1.98,1.03)),.046,.015,.015,0,s*.35,-s*.5),hc,B.head)}
 if(d.glasses){for(const s of[1,-1]){const p=hp(s*.41,1.47,1.08);sk.push(xf(new THREE.TorusGeometry(.05*hs,.0075,6,20),p.x,p.y,p.z+.008,1,1,1,0,s*.36,0),'#1d1a22',B.head);const a=hp(s*.62,1.5,1.08),c=hp(s*1.5,1.52,1.05);const l=a.distanceTo(c),g=new THREE.CylinderGeometry(.006,.006,l,5);g.rotateX(Math.PI/2);g.lookAt(c.clone().sub(a));g.translate((a.x+c.x)/2,(a.y+c.y)/2,(a.z+c.z)/2);sk.push(g,'#1d1a22',B.head)}const p=hp(0,1.5,1.09);sk.push(xf(new THREE.BoxGeometry(.035,.009,.009),p.x,p.y,p.z+.012),'#1d1a22',B.head)}
 if(d.face.straw){const p=hp(.24,2.05,1.02);sk.push(xf(new THREE.CylinderGeometry(.004,.004,.13,5),p.x+.03,p.y+.012,p.z+.055,1,1,1,1.3,0,-.5),'#d9c04a',B.head)}
 if(d.band)sk.push(loft([[HC[1]+R*.42,0,HC[2],R*1.03,R*1.08],[HC[1]+R*.62,0,HC[2],R*.96,R*1.02]],24),d.band,B.head);
 const ht=HC[1]+R*.62;
 if(d.hat==='phot'){sk.push(loft([[ht-.01,0,HC[2],R*1.75,R*1.8],[ht+.008,0,HC[2],R*1.78,R*1.83],[ht+.012,0,HC[2],R*1.1,R*1.16],[ht+.05,0,HC[2],R*1.05,R*1.1]],28),(x,y)=>y>ht+.01&&y<ht+.055?'#5a3a28':d.hatc,B.head);sk.push(loft([[ht+.045,0,HC[2],R*1.05,R*1.1],[ht+.13,0,HC[2],R*.9,R*.98],[ht+.14,0,HC[2],R*.5,R*.7]],24),d.hatc,B.head)}
 if(d.hat==='hard'){sk.push(xf(new THREE.SphereGeometry(1,24,10,0,7,0,Math.PI/2),0,ht-.01,HC[2],R*1.16,R*.98,R*1.2),d.hatc,B.head);sk.push(loft([[ht-.018,0,HC[2]+.02,R*1.28,R*1.42],[ht-.002,0,HC[2]+.02,R*1.26,R*1.4]],24),d.hatc,B.head);sk.push(xf(new THREE.BoxGeometry(.035,.03,R*2.1),0,ht+R*.93,HC[2]),'#fff6c8',B.head)}
 if(d.hat==='nonla'){const g=new THREE.ConeGeometry(R*2.25,R*1.35,32,9,true);sk.push(xf(g,0,ht+R*.42,HC[2]),(x,y,z,i)=>(Math.floor(i/33)%2)?d.hatc:mul(d.hatc,.84),B.head);const u=new THREE.ConeGeometry(R*2.24,R*1.33,32,1,true);u.index.array.reverse();sk.push(xf(u,0,ht+R*.41,HC[2]),mul(d.hatc,.6),B.head)}
 if(d.hat==='chef'){sk.push(loft([[ht-.02,0,HC[2],R*1.08,R*1.13],[ht+.08,0,HC[2],R*1.08,R*1.13]],24),'#ffffff',B.head);for(let i=0;i<7;i++){const a=i/7*6.283;sk.push(sph(Math.cos(a)*.085,ht+.125,HC[2]+Math.sin(a)*.085,.08,.075,.08,12),d.hatc,B.head)}sk.push(sph(0,ht+.16,HC[2],.1,.075,.1,12),d.hatc,B.head)}
 // --- lắp ráp
 const id=uidN;uidN=10+(uidN-9)%70;const uEx={value:0};
 const m1=new THREE.SkinnedMesh(sk.geo(),toon({vertexColors:true,id,paint:.35,key:'skin',rim:.55,vHead:'attribute float aB;',vPost:'\nif(aB>0.){float nz=mvPosition.z+aB;gl_Position.z=(projectionMatrix[2][2]*nz+projectionMatrix[3][2])*(gl_Position.w/-nz);}'}));
 const tx=faceTex(d,shirt,trim);
 const m2=new THREE.SkinnedMesh(fc.geo(true),toon({map:tx,id,paint:.35,key:'face',rim:.3,uniforms:{uEx},vHead:'uniform float uEx;',nrm:'\n#ifdef USE_MAP\nif(uv.x<.21)vMapUv.x+=uEx*.2;\n#endif'}));
 const g=new THREE.Group();g.add(bones[0],m1,m2);g.updateMatrixWorld(true);const sl=new THREE.Skeleton(bones);m1.bind(sl);m2.bind(sl);
 for(const m of[m1,m2]){m.frustumCulled=false;m.castShadow=m===m1;m.receiveShadow=m===m1}
 const s=d.h;g.scale.setScalar(s);
 return{group:g,bones:Object.fromEntries(BN.map((n,i)=>[n,bones[i]])),blist:bones,scale:s,uEx,hipY,kn,sh,ankle:.085,thigh:hipY-.03-kn,shin:kn-.085,hx,def:d,mats:[m1.material,m2.material],
  dispose(){m1.geometry.dispose();m2.geometry.dispose();tx.dispose();m1.material.dispose();m2.material.dispose();sl.dispose()}}
}
