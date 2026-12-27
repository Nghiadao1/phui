// Liệt kê mọi câu bình luận cần thu: node tools/giong/cau.mjs > cau.json
import {TALK,TEST,split,key,clean,parts} from '../../src/talk.js';
const o={};for(const k in TALK)for(const l of TALK[k]){const s=parts(split(l)[1])[1];o[key(s)]={nhom:k,doc:clean(s)}}
// tiếng hô ngân dài: ho = các cách viết cho máy đọc, ban = số bản thu mỗi cách, giu = số bản giữ lại, dai = dài tối đa (giây)
o.vao={ho:['Vàaaaaaaaooooooo!','Vàoooooooooooooo!'],ban:8,giu:6,dai:3.4};o.siu={ho:['Siuuuuuuuuuu!'],ban:8,giu:2,dai:2.6};
o[key('Alô alô, loa phường xin chào bà con cô bác!')]={ho:['Alôôôô! Alôôôôôô! Loa phường xin chào bà con cô bác!','Alô, alôôôôôôôô! Loa phường xin chào bà con cô bác!'],ban:5,giu:1,dai:5};
o[key(TEST)]={ho:['Alôôôô! Alôôôôôô! Loa phường nghe rõ trả lời!'],ban:6,giu:1,dai:4.6};
console.log(JSON.stringify(o));
