# Hướng dẫn viết prompt hiệu quả cho AI

Dùng cho các việc lớn mà AI phải tự làm trong thời gian dài: game, app, website, video, báo cáo. Câu hỏi ngắn hằng ngày thì cứ hỏi thẳng.

## 1. Nguyên tắc chính

**Viết như giao việc cho một người giỏi nhưng chưa biết gì về bạn.** AI chỉ biết những gì bạn viết ra.

| Nguyên tắc | Viết yếu | Viết tốt |
|---|---|---|
| Tả bằng vật cụ thể, không dùng tính từ | Làm cho đậm chất Việt Nam | Dãy lớp tường vàng, cây phượng, cột cờ, ghế đá |
| Dùng con số | Có nhiều nhân vật | 12 nhân vật, khác nhau về dáng, chỉ số và cú sút |
| Nói cách bạn sẽ chấm | Làm cho đẹp | Ảnh chụp lúc nào cũng đẹp như game thương mại |
| Nói điều cấm và ranh giới | (không nói) | Không dùng tên, logo, thương hiệu có thật |
| Định thứ tự ưu tiên | Làm hết các mục này | Thiếu thời gian thì bớt số lượng, không bớt chất lượng |
| Bắt kiểm tra bằng sản phẩm thật | Nhớ kiểm tra kỹ | Mở game, chơi hết trận, chụp màn hình, sửa chỗ xấu nhất |
| Đòi báo cáo trung thực | Báo khi xong | Báo cách mở, số đo được, chỗ còn yếu và chưa kiểm tra |

Nên giải thích **lý do** của yêu cầu quan trọng. "Chạy ngoại tuyến vì mình sẽ trình diễn ở nơi không có mạng" giúp AI quyết đúng cả những tình huống bạn không nhắc tới.

## 2. Khung prompt

Chép khung này, điền vào chỗ trong ngoặc, bỏ mục không cần.

```text
Hãy làm [sản phẩm gì] tên là [tên], dành cho [ai dùng, trong hoàn cảnh nào].
Tinh thần là [cảm giác hoặc nguồn cảm hứng].
Giới hạn: [bắt buộc giữ gì, tuyệt đối không làm gì].

Mình sẽ đánh giá theo ba điều: [1], [2], [3].

HÌNH ẢNH
- [phong cách, màu, chữ]
- [cảnh đầu tiên người dùng thấy]
- [từng màn hình hoặc bối cảnh, tả bằng vật cụ thể]

CHỨC NĂNG
- [người dùng làm được gì, kèm con số]
- [điều khiển, góc nhìn, luật]
- [tình huống đặc biệt: lỗi, trống dữ liệu, thua, thoát giữa chừng]

KỸ THUẬT
- Máy đích: [cấu hình, trình duyệt, độ phân giải]
- Hiệu năng: [con số]
- Cách mở: [ví dụ: bấm đúp một file]
- Được dùng: [công cụ, ngân sách, giấy phép]

PHẠM VI
- Bắt buộc phải có: [bản nhỏ nhất vẫn dùng được]
- Mở rộng theo thứ tự: [A] → [B] → [C]

CÁCH LÀM
- Thời gian khoảng [x] tiếng. Chuyện nhỏ tự quyết rồi ghi lại.
- Làm bản chạy được từ đầu đến cuối trước, rồi hoàn thiện một phần,
  rồi mới mở rộng.
- Ghi tiến độ vào PROGRESS.md.
- Mở sản phẩm thật, tự dùng, tìm chỗ tệ nhất rồi sửa.
- Xong thì coi là bản nháp: nhờ một người đánh giá mới (subagent hoặc
  cuộc trò chuyện mới) chê thật khó tính, sửa, rồi lặp lại một lần.
- Cuối cùng báo: cách mở, số đo thực tế, chỗ còn yếu hoặc chưa kiểm tra.
```

## 3. Lỗi hay gặp

1. **Ôm quá nhiều so với thời gian.** Luôn có mức bắt buộc và thứ tự mở rộng.
2. **Quên phần cốt lõi vì nó quá quen với mình.** Ví dụ tả sân bóng rất kỹ nhưng không nói góc máy khi chơi.
3. **Tiêu chí chỉ là cảm tính.** "Đẹp", "sướng" nên đi kèm ví dụ hoặc dấu hiệu nhìn thấy được.
4. **Đòi điều AI không tự kiểm chứng được.** Cảm giác cầm chơi, âm thanh, tay cầm thật, máy bạn đang dùng: những thứ này bạn phải tự thử.
5. **Không nói máy đích khác máy đang làm.** Số đo trên máy này không thay cho máy kia.
6. **Yêu cầu mâu thuẫn nhau.** Ví dụ "một file duy nhất" cùng với rất nhiều model 3D nặng. Hãy nói cái nào quan trọng hơn.

## 4. Nhờ AI khác phỏng vấn bạn

Dán đoạn này vào AI bất kỳ, rồi kể ý tưởng ở cuối.

```text
Mình có một ý tưởng và muốn bạn giúp viết thành prompt hoàn chỉnh
để giao cho AI thực hiện. Chưa làm sản phẩm, chỉ viết prompt.

1. Hỏi mình từng đợt tối đa 4 câu, mỗi câu kèm phương án bạn đề xuất.
   Chỉ hỏi những điều làm thay đổi kết quả.
2. Cần làm rõ: người dùng và hoàn cảnh, tiêu chí đánh giá, chức năng
   cốt lõi, hình ảnh, máy đích, thời gian và công cụ, mức tối thiểu
   bắt buộc, thứ tự cắt giảm.
3. Sau đó viết prompt theo các phần: mở đầu, tiêu chí đánh giá,
   nội dung chi tiết, kỹ thuật, phạm vi, cách làm.
4. Tả bằng vật cụ thể và con số. Cuối cùng liệt kê những chỗ bạn
   tự giả định và chỉ ra yêu cầu nào khó đạt hoặc mâu thuẫn.

Ý tưởng của mình: [viết vào đây]
```

## 5. Kiểm tra trước khi gửi

- [ ] Người chưa biết gì đọc xong có hiểu cần làm gì không?
- [ ] Đã nói sẽ chấm theo tiêu chí nào chưa?
- [ ] Đã có mức bắt buộc và thứ tự ưu tiên chưa?
- [ ] Đã nói máy đích, cách mở, ngân sách chưa?
- [ ] Đã nói khi nào AI được tự quyết, khi nào phải hỏi chưa?
- [ ] Đã yêu cầu tự kiểm tra và báo cáo chỗ còn yếu chưa?

Trước việc xoá dữ liệu, tốn tiền, gửi hay đăng gì ra ngoài, hãy luôn yêu cầu AI hỏi bạn.

## Lưu ý

Đây là kinh nghiệm rút ra từ việc phân tích một prompt mẫu, chưa được đo thử trên nhiều AI. Mỗi AI có công cụ khác nhau: nếu AI không chạy được code hay không có subagent, hãy bỏ các dòng tương ứng.
