# PHỦI

Game bóng đá đường phố 3D, 5 đấu 5, chạy trong trình duyệt trên máy tính và điện thoại.

**Chơi ngay: https://nghiadao1.github.io/phui/**

## Chơi
Mở link ở trên. Muốn chơi không cần mạng thì tải `PHUI.html` về máy rồi bấm đúp, chỉ cần một file đó (riêng phòng online vẫn cần mạng). Trên máy tính nên dùng Chrome hoặc Edge.

Mỗi trận hai hiệp, mỗi hiệp 1, 2, 3 hoặc 5 phút (chọn ở màn chọn sân hoặc Cài đặt). Hoà thì đá tiếp, ai ghi bàn trước là thắng. Hết giờ mà pha bóng còn nguy hiểm thì đá cho xong pha đó mới thổi còi (đồng hồ hiện BÙ GIỜ).

Phím bấm luôn hiện ở mép dưới màn chơi; tắt được trong **Cài đặt**. Đồng đội có vòng trắng dưới chân là người sẽ nhận bóng nếu bấm chuyền.

| Phím | Việc |
|---|---|
| WASD hoặc mũi tên | Chạy (giữ Shift trái: chạy nhanh) |
| J | Chuyền, đổi người |
| K | Giữ để sút; tắc bóng khi không có bóng |
| L + hướng | Kỹ thuật (thêm Shift để ra chiêu khác) |
| I | Bật tường |
| Dấu cách | Tuyệt chiêu khi đầy thanh Lửa |
| C (màn chọn người) | Đổi đồ, đổi skin |
| H / P | Ẩn giao diện / chụp ảnh |

**Chân thuận:** chân thuận luôn 5 điểm, chân nghịch từ 3 đến 5. Sút chân nghịch thì bóng yếu và dễ lệch hơn, nên ngoặt bóng về chân thuận trước khi sút.

| Cầu thủ | Trái | Phải |
|---|---|---|
| Tí Sún, Khoa Cận, Ông Năm Dép | 5 | **5** |
| Cô Sáu Vé Số | **5** | 5 |
| Loan Mắm, Cường Xích Lô, Tuấn Hoả Tốc | 4 | **5** |
| Bảy Đá Bào, Trinh Phượng, Tài Tông Đơ, Kim Loa Kéo | **5** | 4 |
| Hùng Bò, Sơn Điện, Út Lúa, Tèo Ông Địa, Bác Ba Còi | 3 | **5** |
| Mập Bánh Bao, Linh Cà Kheo | **5** | 3 |

**Điện thoại:** xoay ngang máy. Kéo ngón trái để chạy, kéo xa hẳn ra để chạy nhanh. Bốn nút bên phải tự đổi theo tình huống, mũi tên quanh nút là hướng vuốt được:

| Có bóng | Chạm | Vuốt |
|---|---|---|
| CHUYỀN | chuyền sệt | ↑ bổng · ↓ bật tường · ← → căng ngang |
| CHỌC KHE | chọc khe sệt, chạm hai lần: nảy nhẹ | ↑ chọc khe bổng |
| SÚT | giữ càng lâu càng mạnh, bóng bổng: vô-lê, đánh đầu | ↓ cứa lòng · ↑ lốp · ← sút giả · → uy lực |
| NHANH / KỸ THUẬT | giữ: chạy nhanh, chạm: ngón tủ của cầu thủ | bốn kỹ thuật chọn trong Cài đặt |
| CHIÊU | hiện ra khi đầy Lửa | |

| Mất bóng | Chạm | Vuốt |
|---|---|---|
| ÁP SÁT / TẮC | giữ: tự áp sát, chạm: tắc đứng | ← tắc mạnh |
| XOẠC | xoạc, hụt thì mất nhịp | |
| GỌI HỖ TRỢ | thêm một đồng đội vây bóng | ↓ thủ môn lao ra |
| ĐỔI NGƯỜI | sang cầu thủ gần bóng nhất | |
| PHÁ BÓNG | thay nút Sút hoặc Xoạc khi bóng gần gôn nhà | |

Trên iPhone, mở bằng Safari rồi chọn **Chia sẻ → Thêm vào MH chính** để chơi toàn màn hình.

Tay cầm và hai người chung máy: xem phím trong **Cài đặt** hoặc lúc tạm dừng.

## Đá online với bạn bè
1. Mọi người cùng mở link web ở trên (hoặc cùng một bản `PHUI.html`).
2. Một người vào **Đá online → Tạo phòng**, bấm **Gửi link mời**. Bạn bè mở link là tới thẳng phòng.
3. Không có link thì vào **Đá online**, gõ mã 5 ký tự, bấm **Vào phòng**.
4. Chọn nhân vật, chọn phe (chung phe để đá với máy, khác phe để đá với nhau). Chủ phòng chọn sân rồi bấm **Ra sân!**

Tối đa 8 người, chỗ trống do máy đá. Chủ phòng rời thì phòng đóng. Hai máy nối thẳng với nhau, máy chủ công cộng của PeerJS chỉ giúp tìm phòng. Mạng nào chặn nối thẳng (hay gặp ở 4G, mạng công ty) thì không vào được, thử đổi sang Wi-Fi khác.

## Bình luận viên
Anh Ba Loa Phường bình luận bằng chữ và giọng nói tiếng Việt. Giọng nói do AI tạo (ZeroTTS, giọng Tiến Đạt), thu sẵn và nằm trong file game nên máy nào nghe cũng giống nhau, không cần mạng. Chọn tắt, bật hoặc tiếng loa phường ở **Cài đặt → Giọng bình luận**.

Thêm câu: sửa `src/talk.js`, rồi thu tiếng theo hướng dẫn đầu file `tools/giong/thu.py` (cần macOS). Câu chưa thu vẫn hiện chữ. Tiếng hô "VÀOOO!" đầu câu thu riêng và ghép vào lúc phát, nên chỉ cần thu phần sau.

## Quà sinh nhật
Bản chung vào thẳng màn hình chính. Đoạn phim sinh nhật chỉ chạy ở bản tặng riêng, tức bản được đóng gói kèm tên người nhận. Ở bản đó, lần đầu mở game sẽ có một đoạn phim chúc mừng. Xem lại bằng nút **Quà sinh nhật** ở menu. Muốn đổi tên, lời chúc, chữ ký: sửa mục `GIFT` ở đầu `src/birthday.js` rồi đóng gói lại.

Làm bản tặng riêng mà không đưa tên lên git: tạo `qua-tang/loi.json` dạng `{"ten":"…","loi":"…","tu":"…"}` (mục nào bỏ trống thì dùng chữ mặc định), rồi chạy `node build.mjs --qua=qua-tang/loi.json --out=qua-tang/PHUI.html`.

## Sửa và đóng gói lại
Cần Node.js:

```
npm install
node build.mjs
```

- `index.html`: trang mở đầu của link web, chuyển sang `PHUI.html`
- `src/`: mã nguồn (skin: `skins.js`, online: `net.js` và `online.js`, cảm ứng: `touch.js` và `cmd.js`, sinh nhật: `birthday.js`)
- `QUYET-DINH.md`: các quyết định khi làm
- `licences.txt`: giấy phép của thư viện và phông chữ

Bản Windows (`PHUI.exe` trong file zip, cần Mono): `node build.mjs` rồi `node tools/windows/dong-goi.mjs`. Bản tặng: `node tools/windows/dong-goi.mjs qua-tang/PHUI.html qua-tang/ten-file.zip`.
