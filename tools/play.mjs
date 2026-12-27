// Chơi game thật bằng phím thật. node tools/play.mjs open|close  hoặc một chuỗi bước:
//  tap:KeyJ  hold:KeyD:800  down:KeyD  up:KeyD  wait:500  shot:ten  click:x,y  eval:JS   (PORT=9333 mặc định)
import {spawn} from 'node:child_process';import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {pathToFileURL} from 'node:url';
const PORT=+(process.env.PORT||9333),root=path.resolve(import.meta.dirname,'..'),a=process.argv.slice(2),sl=ms=>new Promise(r=>setTimeout(r,ms));
const prof=path.join(os.tmpdir(),'phui-chrome-'+PORT);
if(a[0]==='open'){const exe=['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'].find(f=>fs.existsSync(f));if(!exe){console.log('Không tìm thấy Chrome hoặc Edge');process.exit(1)}
 spawn(exe,['--headless=new','--remote-debugging-port='+PORT,'--user-data-dir='+prof,'--window-size=1920,1080','--no-first-run','--no-default-browser-check','--disable-extensions','--disable-background-networking','--mute-audio','--hide-scrollbars','--force-device-scale-factor=1',pathToFileURL(path.join(root,a[1]||'PHUI.html')).href+'?thu'],{detached:true,stdio:'ignore'}).unref();await sl(6000);a.length=0;a.push('eval:[innerWidth,innerHeight,location.protocol,PHUI.app.mode]')}
const list=await(await fetch(`http://127.0.0.1:${PORT}/json`)).json(),pg=list.find(t=>t.type==='page');
const ws=new WebSocket(pg.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const wait={},errs=[];
ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id)wait[d.id]?.(d);else if(d.method==='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text)};
const cmd=(method,params={})=>new Promise(r=>{const i=++id;wait[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
await cmd('Runtime.enable');await cmd('Emulation.setDeviceMetricsOverride',{width:1920,height:1080,deviceScaleFactor:1,mobile:false});await cmd('Emulation.setFocusEmulationEnabled',{enabled:true});
const VK={Enter:13,Escape:27,Space:32,ArrowLeft:37,ArrowUp:38,ArrowRight:39,ArrowDown:40,ShiftLeft:16,ShiftRight:16,Comma:188,Period:190,Slash:191,Semicolon:186,Quote:222};
const key=(code,down)=>{const k=code.startsWith('Key')?code[3].toLowerCase():code==='Space'?' ':code.replace(/(Left|Right)$/,m=>code.startsWith('Shift')?'':m);return cmd('Input.dispatchKeyEvent',{type:down?'rawKeyDown':'keyUp',code,key:code==='Enter'?'Enter':k,windowsVirtualKeyCode:VK[code]||code.charCodeAt(3)||0,...(down&&code==='Enter'?{type:'keyDown',text:'\r'}:{})})};
if(a[0]==='close'){await cmd('Browser.close');process.exit()}
for(const s of a){const i=s.indexOf(':'),op=s.slice(0,i),v=s.slice(i+1);
 if(op==='go'){await cmd('Page.navigate',{url:v.startsWith('/')?'http://127.0.0.1:5177'+v:pathToFileURL(path.join(root,v||'PHUI.html')).href+'?thu'});await sl(1500);for(let k=0;k<60;k++){const r=await cmd('Runtime.evaluate',{expression:"window.PHUI&&PHUI.app.mode==='title'",returnByValue:true});if(r.result?.result?.value)break;await sl(250)}}
 else if(op==='wait')await sl(+v);else if(op==='down')await key(v,1);else if(op==='up')await key(v,0);
 else if(op==='tap'){await key(v,1);await sl(70);await key(v,0);await sl(60)}
 else if(op==='hold'){const[c,t]=v.split(':');await key(c,1);await sl(+t);await key(c,0)}
 else if(op==='click'){const[x,y]=v.split(',').map(Number);for(const t of['mouseMoved','mousePressed','mouseReleased'])await cmd('Input.dispatchMouseEvent',{type:t,x,y,button:t==='mouseMoved'?'none':'left',clickCount:1})}
 else if(op==='shot'){const r=await cmd('Page.captureScreenshot',{format:'jpeg',quality:85});fs.mkdirSync(path.dirname(path.join(root,'shots',v)),{recursive:true});fs.writeFileSync(path.join(root,'shots',v+'.jpg'),Buffer.from(r.result.data,'base64'));console.log('shots/'+v+'.jpg')}
 else if(op==='eval'){const r=await cmd('Runtime.evaluate',{expression:v,awaitPromise:true,returnByValue:true,replMode:true});console.log(JSON.stringify(r.result.result?.value??r.result.exceptionDetails?.exception?.description))}}
if(errs.length)console.log('LỖI:',errs.slice(0,5));ws.close();
