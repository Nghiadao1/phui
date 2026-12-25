import http from 'http';import fs from 'fs';
http.createServer((q,r)=>{ if(q.url.startsWith('/shot')&&q.method=='POST'){let b='';q.on('data',d=>b+=d).on('end',()=>{fs.mkdirSync('shots',{recursive:true});fs.writeFileSync('shots/'+q.url.split('=')[1].replace(/[^\w-]/g,'')+'.jpg',Buffer.from(b.split(',')[1],'base64'));r.end('ok')});return}
 r.setHeader('content-type','text/html; charset=utf-8');r.setHeader('cache-control','no-store');r.end(fs.readFileSync('PHUI.html'))}).listen(5177,'127.0.0.1');
