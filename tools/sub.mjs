// node tools/sub.mjs <<< JSON [[file,old,new],...]  (thay chuỗi chính xác, báo lỗi nếu không thấy)
import fs from 'fs';import {pathToFileURL} from 'url';
const L=(await import(pathToFileURL(process.argv[2]).href)).default;let bad=0;for(const[f,a,b]of L){const p='src/'+f;let s=fs.readFileSync(p,'utf8');if(!s.includes(a)){console.log('KHÔNG THẤY',f,a.slice(0,70));bad++;continue}fs.writeFileSync(p,s.split(a).join(b))}console.log('xong',L.length-bad,'/',L.length);
