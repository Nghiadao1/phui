# Chơi thử PHỦI bằng phím thật (Chrome chạy ngầm, 1920x1080)
- Mở game:  `PORT=9334 node tools/play.mjs open`   · Đóng: `PORT=9334 node tools/play.mjs close`
- Ra lệnh:  `PORT=9334 node tools/play.mjs tap:Enter wait:800 hold:KeyD:900 shot:critic1/ten`  (nhiều bước nối nhau trong một lệnh)
- Bước: tap:Phím | hold:Phím:ms | down:Phím | up:Phím | wait:ms | shot:tên (lưu shots/tên.jpg) | click:x,y
- Giữ hướng và bấm kèm: `down:KeyD tap:KeyL wait:300 up:KeyD`. Mã phím: KeyW KeyA KeyS KeyD KeyJ KeyK KeyL KeyI Space ShiftLeft Enter Escape ArrowUp…
- Ghép ảnh: `PORT=9334 node tools/grid.mjs critic1/ghep 3 critic1/a critic1/b critic1/c`
- `play.mjs` mở game với `?thu` để bỏ qua đoạn phim sinh nhật. Xem phim: gõ `PHUI.gift()` trong bảng điều khiển của trình duyệt.
