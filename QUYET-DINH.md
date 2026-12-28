# Nhật ký quyết định

| Chuyện | Chọn | Vì sao |
|---|---|---|
| Công nghệ | three.js + một file `PHUI.html` | Bấm đúp là chơi, không cần máy chủ; chỉ gọi mạng khi vào phòng online |
| Blender | Không cài | Ổ chỉ trống 17 GB, phải chừa 10 GB; dựng hình bằng mã là đủ và file nhẹ |
| Phong cách | Tô màu 3 nấc, viền mực vẽ ở bước hậu kỳ | Viền đều ở mọi khoảng cách, rẻ hơn vẽ hai lần |
| Phông | Bungee, Lobster, Baloo 2 | Gần chữ biển hiệu vẽ tay, đủ dấu tiếng Việt, giấy phép OFL |
| Âm thanh | Tổng hợp ngay trong trình duyệt | Không vướng bản quyền, không tăng dung lượng |
| Chân | Bàn chân trụ khoá xuống đất rồi mới tính khớp gối | Để không trượt chân |
| Màu áo | Vào trận đội ta đỏ, đội bạn xanh; ở màn chọn giữ đồ riêng | Dễ phân biệt khi đá |
| Công viên | Gôn là hai ba lô, không có xà | Đúng kiểu đá công viên; bóng quá đầu là hết |
| Thủ môn | Băng ra tranh bóng khi đối thủ rê vào sát gôn | Trước đó cứ 5 giây có một bàn |
| Kỹ thuật | Người chơi qua người dễ hơn máy | Người bấm phải được sướng tay |
| Luật sân | Trường: Lửa đầy nhanh. Công viên: bóng lăn chậm. Hẻm: tường nảy mạnh, bật tường gấp đôi Lửa. Tập thể: gạch nảy lung tung, có gió | Mỗi sân đá một kiểu |
| Thủng lưới | Chữ khác, màu khác lúc ghi bàn; đội thua cúi đầu đi ra | Nhìn là biết ai vừa ghi |
| Tuyệt chiêu | Đẩy người khác ra xa, giấu bảng điểm và bảng phím | Cảnh quay chỉ có ngôi sao và quả bóng |
| Máy xem đá | Chủ yếu góc cao bên biên, bỏ góc sát đất | Góc thấp hay bị người che bóng |
| Thủ môn bay | Lấy đà, đạp đất, với tay đúng đường bóng thật, đáp nghiêng rồi chống dậy; tay luôn đưa tới bóng (`reach` trong `src/anim.js`) | Trước đó cả người xoay như tấm ván, bóng chạm mặt chứ không chạm tay |
| Số người | 5 đấu 5 kể cả thủ môn; người thứ tư ở lại phía sau | Đúng kiểu sân phủi, và luôn có người nhận chuyền về |
| Thời gian | Hai hiệp tính giờ thay cho chạm 5 bàn, hoà thì đá bàn thắng vàng; không đổi sân giữa hiệp | Trận dài ngắn tuỳ chọn. Không đổi sân để người chơi khỏi lộn hướng tấn công |
| Chuyền | Đón đầu theo thời gian bóng lăn thật, thử 6 điểm quanh người nhận và lấy điểm khó bị cắt nhất; người nhận tự nhích tới đón bóng (`route`, `meet` trong `src/match.js`) | Trước đó chỉ khoảng 55% đường chuyền tới đúng người, giờ khoảng 80% |
| Vòng trắng | Hiện dưới chân đồng đội sắp được chuyền | Biết trước bóng đi đâu thì mới thấy chuyền chính xác |
| Lửa | Đầy chậm hơn trước | Trận dài hơn, tuyệt chiêu ra liên tục thì hết đặc biệt |
| Cảm ứng | Cần gạt hiện ở chỗ ngón tay đặt xuống, kéo xa là chạy nhanh | Bớt được một nút, và không phải nhìn xuống tìm cần |
| Gói tin online | Góc xương nén còn 32 bit | Thêm hai người mà vẫn gọn trong một gói mạng |
| Rê bóng | Bóng lăn tự do giữa hai lần chạm, mỗi nhịp chân đẩy một lần, chạy nhanh thì đẩy xa hơn | Bóng gắn một điểm trước chân nhìn như dính. Đổi lại đẩy xa quá thì bị hớt mất |
| Đỡ bước một | Kỹ thuật thấp dễ đỡ hỏng hơn, bóng càng mạnh càng khó; Tập sân thì không bao giờ hỏng | Để chỉ số kỹ thuật có nghĩa, nhưng chỉ hỏng khoảng 2 lần mỗi phút cho cả trận |
| Dáng chạy | Mỗi nhân vật một dáng: ông Năm khom, Mập lắc hông, Bảy đi êm | Trước đó ai cũng chạy giống nhau |
| Phát lại | Bỏ góc sau lưới, thêm góc chéo cao | Lưới và thủ môn che mất cú sút |
| Bóng | Có vòng sáng mờ dưới bóng | Đường ướt ban đêm phản chiếu nhiều, khó thấy bóng |
| Vừa giao bóng | Máy đá chậm khoảng 3 giây đầu | Người chơi kịp nhận bóng và nhìn người |
| Sân trường đêm | Hội trại: lều, lửa trại, băng rôn | Đêm phải có chuyện riêng, không chỉ tối đi |
| Hai người chơi | Phím nhắc hiện 13 giây đầu | Phím của người 1 khác lúc chơi một mình |
| Đồ hoạ | Ba mức, tự hạ khi máy yếu | Yêu cầu có mức thấp hơn |
| Múa tại chỗ | Từ chiêu thứ tư mà không tiến lên thì bị đọc bài: không thêm Lửa, dễ mất bóng | Trước đó đứng góc sân múa một phím cũng thắng |
| Tập sân | Vào thẳng sân trường, đồng đội đứng ngoài, bóng tự về chân | Để tập một mình không bị giành bóng |
| Màn kết quả | Đội thắng đứng bên trái, bảng điểm bên phải | Chữ không che mặt nhân vật |
| Tuyệt chiêu của Tí Sún | Có cái ná khổng lồ thật trên sân | Tên chiêu là "Ná thun vút" thì phải thấy ná |
| Skin | Nhại dáng và màu, đặt tên vui, không dùng logo hay tên thật | Nhìn là nhận ra mà không chép nguyên nhân vật của người khác |
| Skin và chỉ số | Skin chỉ đổi ngoại hình, tên, câu nói và tuyệt chiêu; chỉ số giữ nguyên | Chọn đồ theo sở thích, không ai thiệt |
| Skin trong trận | Giữ nguyên đồ, thêm băng tay màu đội; tắt được trong Cài đặt | Có skin mà vào trận mất áo thì phí |
| Online | Máy chủ phòng chạy trận, máy khác gửi phím và nhận tư thế | Trận có yếu tố ngẫu nhiên, để mỗi máy tự tính thì lệch nhau |
| Vẽ ở máy khách | Trễ một chút (khoảng 35 đến 200 ms tuỳ mạng) rồi nội suy | Mất gói vẫn mượt |
| Điều khiển online | Mặc định mỗi người giữ một cầu thủ | Nhiều người mà tự đổi thì dễ giành nhau |
| Tạm dừng online | Không dừng trận, chỉ mở bảng | Một người dừng thì cả phòng phải chờ |
| Giọng bình luận | Thu sẵn bằng ZeroTTS, giọng Tiến Đạt, nhúng vào file game; mỗi câu thu 5 bản, giữ bản sôi nổi nhất | Giọng đọc của trình duyệt nghe máy móc và khác nhau tuỳ máy; đổi lại file nặng thêm vài MB, thêm câu phải thu lại |
| Tiếng hô bàn thắng | "Vàooo" thu riêng 6 kiểu ngân dài, ghép với câu lúc phát | Hô dài mới có năng lượng, đổi kiểu cho khỏi nhàm mà không phải thu lại từng câu |
| Nén tiếng | AAC 24 kHz, 32 kbps | Trình duyệt nào cũng phát được; Opus nhẹ hơn nhưng Safari cũ không đọc |
| Nhịp bình luận | Chừa khoảng nghỉ, chỉ bàn thắng và pha suýt vào được ngắt câu, câu nguội thì bỏ (`src/caster.js`) | Trước đó nói liên tục và cắt ngang nhau, nghe như cãi lộn |
| Lời bình luận | Câu không chứa tên, trừ câu bàn thắng riêng của từng nhân vật | Để thu tiếng sẵn được mà không phải ghép tên |
| Cụm nút điện thoại | Bốn nút đổi theo có bóng hay mất bóng, vuốt trên nút để ra động tác khác. Vuốt ăn ngay khi ngón tay đi đủ xa; bấm sớm thì giữ lại gần nửa giây chờ bóng tới | Theo kiểu FC Mobile mà bạn gửi. Phím và tay cầm giữ nguyên như cũ |
| Xoạc, tắc mạnh hụt | Mất nhịp một chút, không có thổi phạt | Đá phủi không có trọng tài, nhưng bấm bừa vẫn phải trả giá |
| Phá bóng | Thay Sút khi có bóng, thay Xoạc khi bóng đang vô chủ, chỉ ở gần gôn nhà | Lúc đối phương đang dắt bóng thì nút Xoạc cần hơn |
| Chân thuận | Chân thuận luôn 5 điểm, chân nghịch 3 đến 5. Mỗi điểm kém: bóng yếu đi 7% và lệch thêm. Bóng nằm lệch hẳn bên nào thì sút chân bên đó, bóng ở giữa thì dùng chân thuận | Người chơi có lý do ngoặt bóng về chân thuận trước khi sút |
| Chia điểm chân nghịch | Tổng chỉ số thấp hoặc khéo chân thì 5 (Tí, Khoa, Ông Năm), người sút mạnh hay toàn diện thì 3 (Hùng, Sơn, Út, Mập, Linh), còn lại 4 | Bù cho người yếu, ghìm người mạnh |
| Kích thước sân | Trường 38×22,4 · Công viên 40×24,8 · Hẻm 36×16,2 · Tập thể 37×21,2 m, gần gấp đôi diện tích bản đầu; camera lùi và cao hơn chút | Cỡ cũ làm cho 3 đấu 3, đá 5 người thì chật. Hẻm 47 vẫn hẹp nhất để giữ kiểu chơi bật tường |
| Phim sinh nhật | Chỉ có ở bản tặng riêng | Bản chung cho mọi người chơi, vào thẳng game |
| Quà sinh nhật | Mở đầu bằng "bấm phím bất kỳ" | Trình duyệt chỉ cho phát nhạc sau khi người dùng bấm |
| Đỡ bước một | Người nhận hãm được cả bóng nhanh, bóng nằm trong vòng 1 m trước chân; kỹ thuật thấp vẫn có lúc đỡ hỏng (dưới 1 trên 10 lần) nhưng bóng bật theo đà chạy | Trước đó bóng dài dội khỏi người như trúng tường, văng tới 5 m |
| Chạm một | Đẩy bóng theo hướng cần gạt, không theo hướng đang chạy đón bóng | Chạy ngược về đón mà bóng lại hất về sau |
| Đoán đường bóng | Tính trước 3 giây cả nảy, lăn chậm dần và dội tường. Người chơi được dẫn tới bóng, máy đổi chỗ ngay khi có đường chuyền | Trước đó người chạy một nơi, bóng rơi một nẻo |
| Bù giờ | Hết giờ mà bóng gần gôn hoặc phản công trống trải thì đá tiếp, tới khi thủ môn ôm bóng, đội thủ lấy được bóng, bóng ra xa hoặc vào gôn. Tối đa khoảng 14 giây kể từ cú sút cuối | Đang sút mà thổi còi thì tức |
| Sáu nhân vật mới | Tuấn Hoả Tốc, Cô Sáu Vé Số, Tài Tông Đơ, Tèo Ông Địa, Bác Ba Còi, Kim Loa Kéo, mỗi người hai skin. Tự nghĩ ra hết, không nhại người thật hay nhân vật có bản quyền | Nghề và nét quen của xóm, nhìn bóng dáng từ xa đã phân biệt được |
| Tiếng cho câu mới | Chưa thu: bàn thắng của người mới vẫn hô "VÀO", phần sau hiện chữ | Công cụ thu chỉ chạy trên macOS. Thu thêm theo tools/giong |

## Cấu trúc
- `PHUI.html`: game, chỉ cần file này.
- `src/`: mã nguồn. Đóng gói lại: `node build.mjs`.
- `tools/play.mjs`: chơi thử tự động bằng phím thật trong Chrome chạy ngầm.
- `tools/kiem-tra/`: mô phỏng trận, dò bóng kẹt, đo tốc độ, tay cầm giả lập, đá trọn giải, đỡ bước một, nhận bóng, chạy chỗ, bù giờ.
- `licences.txt`: giấy phép.
