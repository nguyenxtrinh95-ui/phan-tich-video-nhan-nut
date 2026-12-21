# phan-tich-video-nhan-nut

Phân tích và dựng visual LED cho nghi thức nhấn nút ra mắt: phân tích video mẫu, phân tích kịch bản, và script After Effects dựng video chờ cho lễ ra mắt Cổng hỗ trợ chuyển đổi số doanh nghiệp (bdx.gov.vn), bản 6 người bấm.

## Nội dung

| Đường dẫn | Nội dung |
|---|---|
| `docs/phan-tich-video-mau.md` | Phân tích video mẫu "Visual Led - Nhấn Nút Phát Động Ra Mắt Công Trình Thanh Niên" (timeline, âm thanh, nhận xét, cách trích khung hình bằng ffmpeg) |
| `docs/phan-tich-kich-ban-6-nguoi.md` | Phân tích kịch bản "V2_Bấm nút 6 người": kiểm tra thông số màn, vấn đề cần sửa, điểm cần làm rõ |
| `ae-scripts/dung_video_cho.jsx` | Script After Effects dựng VIDEO CHỜ (STT 1, loop 15 s, 30 fps) cho màn chính 3328×1536 và màn phụ 1200×1536 |
| `ae-scripts/chay_dung_video_cho.jsx` | Script bọc: chạy `dung_video_cho.jsx` qua `$.evalFile` và ghi `chay_log.txt` |
| `ae-scripts/xuat_khung_kiem_tra.jsx` | Xuất ảnh PNG các khung hình kiểm tra vào thư mục `khung_kiem_tra` cạnh script |
| `ae-scripts/dump_project.jsx` | Script chỉ đọc: ghi danh sách comp, layer, footage của project đang mở ra file text |

## Dựng video chờ (STT 1)

1. Mở project After Effects đã import hai ảnh nền đúng tên `background_3328x1536.png` và `background_1200x1536.png`.
2. Bật **Edit > Preferences > Scripting & Expressions > Allow Scripts to Write Files and Access Network** (script ghi file log).
3. Chạy **File > Scripts > Run Script File...** và chọn `ae-scripts/dung_video_cho.jsx`. Log nằm ở `build_log.txt` cạnh file script.

Chạy từ dòng lệnh bằng `AfterFX.exe -r` **không hoạt động nếu đường dẫn script có dấu cách** (ví dụ `...\Bamnut thang12\scripts\...`): AE không chạy gì và không báo lỗi. Khi đó đặt một script bọc ở đường dẫn không có dấu cách và gọi `$.evalFile` tới file thật, như `chay_dung_video_cho.jsx` đang làm.

`dung_video_cho.jsx` phải giữ mã hóa **UTF-8 có BOM**, nếu không ExtendScript đọc sai chữ tiếng Việt.

### Nội dung dựng

Script tạo thư mục `VIDEO CHO` trong project (chạy lại sẽ xóa thư mục cũ rồi dựng lại):

- `VIDEO CHO - LED chinh 3328x1536`
  - 6 vòng HUD Ø400 px xếp vòng cung võng (tâm y 500–577, mép trên 300, mép dưới 777). Mỗi vòng gồm 4 cung sáng chạy quanh vành, vạch chia, vành cung tím xoay ngược, vệt radar quét, chấm sáng bay theo quỹ đạo và lõi sáng thở nhịp.
  - Sóng sáng chạy từ vòng 1 sang vòng 6, cứ 5 giây một lần (0,3 s, 5,3 s, 10,3 s): sao chổi chạy dọc đường dữ liệu nối các vòng, từng vòng lóe sáng rồi phát vòng sóng lan tỏa.
  - Đường dữ liệu nối 6 vòng với vạch sáng chảy liên tục.
  - Tên lễ ở dải y 80–220, gạch chân chảy sáng, vệt sáng xanh lướt qua chữ mỗi 5 giây.
  - Nền: chùm đèn sân khấu lắc nhẹ, bokeh lơ lửng, hạt sáng trôi lên, dòng dữ liệu, vệt quét trên lưới sàn.
- `VIDEO CHO - LED phu 1200x1536`: khung góc HUD nhấp nháy, khung giữ chỗ 2 logo, "LỄ RA MẮT", tên cổng và bdx.gov.vn (có vệt sáng lướt qua chữ), chùm đèn, bokeh và hạt sáng rơi.
- `XEM THU - ghep 3 man (khong xuat)`: ghép 3 màn cạnh nhau để xem thử.
- `_precomp`: vòng công nghệ, hạt sáng và bokeh, dòng dữ liệu.

Mọi chuyển động dùng biểu thức có chu kỳ chia hết 15 s, nên video lặp liền mạch. Layer tên `HUONG DAN - ...` là guide layer (vùng bị che 700 px, dải tên lễ, vị trí đứng 1–6) và không xuất khi render.

Font dùng: Be Vietnam (ExtraBold, SemiBold) và Chakra Petch SemiBold; nếu máy không có thì dùng Arial Bold.

### Lưu ý khi viết script AE

- Trong ExtendScript của AE, nối chuỗi với đối tượng lỗi (`"..." + e`) sinh ra lỗi mới và che mất lỗi gốc: luôn dùng `e.toString()`.
- Thêm dash cho stroke bằng script thì thuộc tính Offset vẫn bị ẩn cho tới khi `addProperty("ADBE Vector Stroke Offset")`.
- Gaussian Blur với **Repeat Edge Pixels** bật sẽ cắt vệt mờ theo biên layer shape (quầng sáng thành hình đa giác).
- Vệt sáng chế độ Add lên chữ trắng không thấy được: dùng dải màu chế độ Normal trong track matte của chữ.

### Còn phải làm

- Thay hai khung giữ chỗ `THAY LOGO BO KH&CN`, `THAY LOGO BDX` bằng file logo thật.
- Thêm nhạc ambient công nghệ loop 15 s.
- Render (chưa render): chốt với đơn vị LED codec, fps, xuất 1 file ghép hay 3 file riêng.
