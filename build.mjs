import * as esbuild from 'esbuild'; import fs from 'fs';
const f=(p,s)=>fs.readFileSync(`node_modules/@fontsource/${p}/files/${p}-${s}-normal.woff2`).toString('base64');
const range={latin:'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',vietnamese:'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB'};
let css='';
for(const [p,fam,ws] of [['bungee','Bungee',[400]],['lobster','Lobster',[400]],['baloo-2','Baloo',[700,800]]])for(const w of ws)for(const s of ['vietnamese','latin'])
 css+=`@font-face{font-family:${fam};font-weight:${w};src:url(data:font/woff2;base64,${f(p,s+'-'+w)}) format('woff2');unicode-range:${range[s]}}\n`;
// bản tặng riêng: node build.mjs --qua=qua-tang/loi.json --out=qua-tang/PHUI.html (thư mục qua-tang/ không lên git)
const qua=process.argv.find(a=>a.startsWith('--qua='))?.slice(6);const loi=qua?JSON.parse(fs.readFileSync(qua,'utf8')):{};
const r=await esbuild.build({entryPoints:['src/main.js'],bundle:true,minify:!process.argv.includes('--dev'),format:'iife',write:false,target:'es2022',legalComments:'none',logLevel:'error',charset:'utf8',define:{__QUA__:JSON.stringify(loi)}});
// tiếng bình luận: mỗi file là một câu, tên file là mã của câu (tools/giong)
const giong=fs.existsSync('src/giong')?Object.fromEntries(fs.readdirSync('src/giong').filter(f=>f.endsWith('.m4a')).sort().map(f=>[f.slice(0,-4),fs.readFileSync('src/giong/'+f).toString('base64')])):{};
const js=r.outputFiles[0].text.replace(/<\/script/g,'<\\/script');
const html=fs.readFileSync('src/index.html','utf8').replace('/*CSS*/',()=>css+fs.readFileSync('src/style.css','utf8')).replace('/*GIONG*/',()=>JSON.stringify(giong)).replace('/*JS*/',()=>js);
fs.writeFileSync(process.argv.find(a=>a.startsWith('--out='))?.slice(6)||'PHUI.html',html);console.log('PHUI.html',(html.length/1024|0)+'KB');
