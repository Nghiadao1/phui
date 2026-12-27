// Đóng gói bản Windows: node tools/windows/dong-goi.mjs [file html] [file zip]
// Cần Mono (lệnh mcs) và zip. File exe chạy bằng .NET Framework có sẵn trong Windows 10/11.
import {execFileSync as run} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
const here=import.meta.dirname,html=path.resolve(process.argv[2]||'PHUI.html'),zip=path.resolve(process.argv[3]||'PHUI-Windows.zip'),t=fs.mkdtempSync(path.join(os.tmpdir(),'phui-'));
try{
 fs.copyFileSync(html,`${t}/PHUI.html`);
 fs.writeFileSync(`${t}/HUONG-DAN.txt`,'\ufeff'+fs.readFileSync(`${here}/HUONG-DAN.txt`,'utf8').replace(/\r?\n/g,'\r\n'));
 run('mcs',['-target:winexe','-platform:anycpu','-optimize+','-codepage:utf8','-r:System.Windows.Forms.dll',`-win32icon:${here}/phui.ico`,`-resource:${t}/PHUI.html,PHUI.html`,`-out:${t}/PHUI.exe`,`${here}/PHUI.cs`],{stdio:'inherit'});
 fs.rmSync(zip,{force:true});run('zip',['-X','-9','-q',zip,'PHUI.exe','PHUI.html','HUONG-DAN.txt'],{cwd:t});
 console.log(path.basename(zip),(fs.statSync(zip).size/1024|0)+'KB');
}finally{fs.rmSync(t,{recursive:true,force:true})}
