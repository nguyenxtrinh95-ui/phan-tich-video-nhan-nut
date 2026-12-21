# Phân tích kịch bản visual LED bấm nút – bản 6 người (lễ ra mắt BDX)

Nguồn: Google Sheet "KB_Video bấm nút_Ra mắt BDX", tab "V2_Bấm nút 6 người" (file còn tab "V2_Bấm nút 5 người", chưa phân tích).
Kịch bản gồm một video chờ chạy lặp và một video chính dài 20 giây, chia 5 phân đoạn: video chờ (loop) → đếm ngược (0–5s) → bấm nút, hội tụ (5–9s) → lan tỏa, kết nối (9–14s) → reveal logo và tên cổng (14–20s).

## Tổng quan

Kịch bản có tư duy dàn dựng thật: tính vùng màn bị người đứng che, phân vai cho màn phụ, có ghi chú cho điều phối sân khấu. Mạch nội dung rõ: chờ → đếm ngược → 6 tia hội tụ → mạng lưới lan ra cả nước → reveal logo. Ý "6 người bấm thành 6 tia hội tụ thành 1 lõi" ăn khớp với số người bấm, và phần bản đồ doanh nghiệp liên quan trực tiếp đến cổng chuyển đổi số.

## Các thông số đã kiểm tra lại

- **Kích thước canvas đúng**: 8,32 m × 3,84 m ra 3328 × 1536 px, tức 400 px mỗi mét (tương ứng pitch 2,5 mm). Màn phụ 3 × 3,84 m ra 1200 × 1536 px, đúng tỷ lệ 25:32. Tỷ lệ 13:6 cũng đúng.
- **6 vòng tròn vừa màn**: 6 × 400 px + 5 × 100 px = 2900 px, còn dư khoảng 214 px (khoảng 0,53 m) mỗi bên. Tâm hai vòng liền nhau cách 500 px, tức 1,25 m, đủ chỗ cho mỗi lãnh đạo đứng trước một vòng.

## Vấn đề cần sửa

1. **Số đếm ngược không đủ chỗ trên màn chính (phân đoạn 2).** Tên lễ nằm ở y 80–220, các vòng bắt đầu từ y 300, và hai vòng giữa chỉ thấp hơn hai vòng ngoài khoảng 80 px. Vì vậy khoảng trống "phía trên vòng 3 và 4" chỉ còn chừng 80–150 px, tức khoảng 20–40 cm ngoài thực tế. Số đếm cỡ đó rất khó đọc trên màn 8 m.
   Có hai cách: cho tên lễ mờ đi trong lúc đếm rồi đặt số cao khoảng 500–600 px vào vùng y 100–700, hoặc để số hiện chồng lên giữa cụm vòng tròn và các vòng tối bớt đi trong lúc đếm.
2. **Mép dưới các vòng tròn sát đầu người đứng.** Người đứng che đến khoảng y 836 (1,7 m tính từ đáy màn), còn mép dưới các vòng ở y 800, chỉ cách khoảng 9 cm. Với người cao 1,75–1,8 m, hoặc với khán giả và máy quay ở hàng đầu nhìn từ dưới lên (sân khấu cao 0,8 m), đầu người sẽ che lên mép vòng.
   Nên đẩy cụm vòng lên khoảng 60–100 px, hoặc giảm đường kính xuống khoảng 360 px. Cũng cần hỏi đơn vị LED xem đáy màn có được kê cao hơn mặt sân khấu không.
3. **Thiếu đoạn giữ hình ở cuối.** Video kết thúc ở giây 20 nhưng không có hướng dẫn gì sau đó, trong khi ngay sau reveal thường là lúc chụp ảnh lưu niệm và MC đọc tuyên bố, kéo dài 1–3 phút. Nên thêm phân đoạn 6 "Loop kết" giữ logo BDX, tên cổng và website cùng hiệu ứng nền nhẹ, xuất thành file riêng.
4. **Video chờ không chỉ dẫn chỗ đặt tay.** Nếu bấm tượng trưng (không có bục nút thật), nên thêm biểu tượng bàn tay nhấp nháy trong từng vòng, như video mẫu đã làm.

## Điểm nên làm rõ thêm

- **Đồng bộ lúc bấm**: thời điểm "1" kết thúc và flash bắn ra phải rơi đúng 00:05. Nên ghi rõ đại biểu ấn tay khi nghe "1" hay khi nghe tiếng boom. Nếu cả hội trường đếm, mỗi số thường kéo dài hơn 1 giây; có thể cân nhắc 1,2–1,5 giây mỗi số, hoặc để MC đếm theo video.
- **Cue cho pháo giấy và khói lạnh**: ghi timecode cue (00:05:00) trong một danh sách cue riêng cho tổ hiệu ứng, không chỉ để trong cột ghi chú.
- **Flash trắng toàn màn**: giới hạn khoảng 3–4 khung hình và không nhấp nháy liên tục, để máy quay không bị cháy sáng và tránh gây khó chịu cho khán giả.
- **Phần bản đồ (phân đoạn 4)**: bản đồ Việt Nam dáng dọc trong 55% phía trên của màn ngang 8 m sẽ khá hẹp, Hoàng Sa và Trường Sa dễ bị quá nhỏ. Nên ghi kích thước tối thiểu (ví dụ bản đồ cao khoảng 750 px, tên quần đảo đọc được), hoặc cho bản đồ tràn sang hai màn phụ.
- **Âm thanh lúc chuyển từ màn chờ sang đếm ngược**: bấm play giữa vòng lặp sẽ làm nhạc nền bị cắt đột ngột. Nên có một nhịp whoosh hoặc riser ở đầu phân đoạn 2.
- **Logo**: xác nhận đúng logo cơ quan chủ trì (Bộ KH&CN) và logo BDX bản chính thức, có file vector.
- **Bàn giao file**: ghi rõ là 3 file (loop chờ, video chính, loop kết), mỗi file có bản cho màn chính và màn phụ hay một file ghép, kèm codec và fps theo yêu cầu đơn vị LED.
