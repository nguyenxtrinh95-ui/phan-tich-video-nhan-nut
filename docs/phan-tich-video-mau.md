# Phân tích video mẫu: "Visual Led - Nhấn Nút Phát Động Ra Mắt Công Trình Thanh Niên"

Nguồn: https://www.youtube.com/watch?v=7LN34hw3Pd4 (bản tải về máy để phân tích).
Đây **không phải video quay thật** mà là **bản dựng 3D mô phỏng sân khấu** (logo LD Design – Thiết kế linh động), dùng để khách hàng xem trước visual màn LED cho nghi thức nhấn nút. Không có người hay bàn tay thật: hành động nhấn nút được thể hiện bằng hiệu ứng trên màn LED.

## Thông số kỹ thuật

- Dài 29,07 giây, 1920×1080, 60 khung hình/giây, H.264. Âm thanh AAC stereo 44,1 kHz.
- Sân khấu: màn LED chính ở giữa và hai màn LED dọc hai bên. Màn trái ghi "Ra mắt Công trình Thanh niên", màn phải ghi "Số hóa Di tích Lịch sử và Thắng cảnh Quốc gia Ba Hòn", có logo Đoàn và MobiFone. Ngoài ra có giàn truss, đèn moving head xen kẽ tím và vàng, sàn thảm đỏ, bậc thang và loa line array.

## Diễn biến theo thời gian

| Thời gian | Màn LED chính | Máy quay | Âm thanh |
|---|---|---|---|
| 0–2s | Nền xanh dương công nghệ, 5 vòng tròn HUD xếp ngang, giữa mỗi vòng là biểu tượng bàn tay (chỗ để 5 đại biểu đặt tay) | Toàn cảnh chính diện, đẩy vào rất chậm | Có một tiếng hiệu ứng ngắn, lặng khoảng 0,4s, rồi nhạc vào ở khoảng 1,8s |
| 2–7s | Đếm ngược 5 → 1, số dạng neon hồng–tím phía trên 5 vòng tròn, đổi số khoảng mỗi 1 giây | Tiếp tục dolly in | Có các nhịp nhấn theo số đếm |
| ~7–8s | Hết đếm: biểu tượng bàn tay biến mất, 5 vòng tròn sáng lên thành lõi phát sáng (lúc "nhấn nút") | Vào gần màn LED | Nhạc mạnh dần |
| 8–12s | 5 vòng tròn quay và tỏa sáng mạnh hơn. Phía dưới hiện dần đường nét kiến trúc: cổng khu di tích Hòn Đất, tượng đài, tháp | Lia ngang sang phải theo vòng cung | Âm lượng tăng lên khoảng −12 dB |
| 12–14s | 5 vòng tròn trượt vào nhau và hợp thành một | Lướt qua loa line array bên phải (tạo cảm giác tiền cảnh) | Cao trào, to nhất khoảng −10 dB |
| 15–17s | Khối hợp nhất bùng sáng trắng, rồi thu lại thành một khung vuông | Vòng ra phía sau loa, nhìn chéo sân khấu | Vẫn ở mức cao |
| 17–21s | Màn reveal: mã QR, dòng chữ "Công trình thanh niên – Số hóa di tích lịch sử và thắng cảnh quốc gia Ba Hòn", phía dưới là phong cảnh di tích dạng nét sáng | Kéo lùi và nâng cao lên góc nhìn trên cao | Bắt đầu nhỏ dần từ khoảng 19,5s |
| 21–29s | Giữ nguyên khung hình kết | Kéo ra xa và lên cao, kết bằng toàn cảnh chính diện | Tắt dần, im lặng hoàn toàn từ khoảng 24s |

Mức âm thanh (RMS lớn nhất trong mỗi nửa giây) đo bằng `astats` của ffmpeg: khoảng −22 dB ở đầu, −12 đến −10 dB ở cao trào (9–15s), từ 20s giảm xuống −28 đến −32 dB, tắt hẳn từ 24s.

## Nhận xét

- **Cấu trúc kịch bản gồm 4 nhịp**: chờ → đếm ngược → kích hoạt và hợp nhất → reveal. Đây là kiểu kịch bản chuẩn cho nghi thức nhấn nút khởi động hoặc ra mắt.
- **Ý nghĩa của 5 nút hợp thành 1**: tượng trưng cho 5 đại biểu (hoặc 5 đơn vị) cùng chung tay. Đây là điểm nhấn hay nhất của visual.
- **Màu sắc**: chủ đạo xanh dương công nghệ, hợp với chủ đề "số hóa". Số đếm neon hồng tạo tương phản tốt. Mã QR ở cuối gắn trực tiếp với sản phẩm số hóa.
- **Điểm yếu nhỏ**:
  - Màn đếm ngược hơi nhanh (khoảng 1 giây mỗi số). Ở sự kiện thật, MC thường cần 1,5–2 giây mỗi số.
  - Đoạn 21–24s nhạc nhỏ dần nhưng hình gần như đứng yên, rồi có thêm 5 giây im lặng ở cuối.
  - Chữ tiêu đề trên LED chính lúc reveal khá nhỏ so với kích thước màn, khán giả ngồi xa sẽ khó đọc.

## Gợi ý dựng lại

- After Effects: 5 vòng HUD (shape layer, hoặc Saber/Element), số đếm neon (Glow), lúc kích hoạt dùng Scale, Glow và Light Burst, phần hợp nhất làm bằng animate Position cộng Motion Blur, phần reveal dùng Trapcode/Optical Flares.
- Nên tách làm 2 file: một file loop màn chờ (biểu tượng bàn tay nhấp nháy, phát lặp vô hạn) và một file từ lúc đếm ngược đến reveal, để kỹ thuật viên bấm phát đúng lúc trên Resolume hoặc vMix.

## Cách trích khung hình đã dùng

Trên máy Windows chưa có ffmpeg, nên phiên này cài tạm `ffmpeg-static` và `ffprobe-static` qua npm vào một thư mục riêng, rồi chạy:

```powershell
# Thông số video
ffprobe -v error -show_entries format=duration,bit_rate:stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels -of default=nw=1 video.mp4

# Bảng ảnh ghép 4x4, 2 khung/giây, có in timecode
ffmpeg -i video.mp4 -vf "fps=2,scale=480:-1,drawtext=text='%{pts\:hms}':x=8:y=8:fontsize=22:fontcolor=yellow:box=1:boxcolor=black@0.6,tile=4x4" -q:v 3 sheet_%02d.jpg

# Khung hình rõ nét tại một thời điểm
ffmpeg -ss 7.6 -i video.mp4 -frames:v 1 -vf "scale=1280:-1" -q:v 3 key_7.6.jpg

# Mức âm thanh theo thời gian
ffmpeg -i video.mp4 -af "astats=metadata=1:reset=43,ametadata=print:key=lavfi.astats.Overall.RMS_level" -vn -f null NUL
```

Ảnh khung hình trích ra không được đưa vào kho vì đó là nội dung của video gốc (có logo và số điện thoại của đơn vị khác).
