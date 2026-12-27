/** kỹ thuật có thể gắn vào bốn hướng vuốt của nút Kỹ thuật */
export const SKILLS=['stepover','nutmeg','elastico','drag','rainbow','roulette','heel','sombrero'];
/** lệnh một lần từ cụm nút điện thoại; thứ tự này cũng là mã gửi qua mạng, đổi thì phải đổi VER */
export const CMD=['','pass','lob','give','flatL','flatR','thru','thru2','thrulob','fin','chip','pow','fake','skill','special','call','poke','hard','slide','second','rush','switch','clear',...SKILLS.map(k=>'sk:'+k)];
