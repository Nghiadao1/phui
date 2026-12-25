# Nhật ký quyết định

| Chuyện | Chọn | Vì sao |
|---|---|---|
| Công nghệ | three.js + một file `PHUI.html` | Bấm đúp là chơi, không cần máy chủ, không gọi mạng |
| Blender | Không cài | Ổ chỉ trống 17 GB, phải chừa 10 GB; dựng hình bằng mã là đủ và cho file dưới 1 MB |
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

## Cấu trúc
- `PHUI.html`: game, chỉ cần file này.
- `src/`: mã nguồn. Đóng gói lại: `node build.mjs`.
- `tools/play.mjs`: chơi thử tự động bằng phím thật trong Chrome chạy ngầm.
- `tools/kiem-tra/`: mô phỏng trận, dò bóng kẹt, đo tốc độ, tay cầm giả lập, đá trọn giải.
- `licences.txt`: giấy phép.
