# phan-tich-video-nhan-nut

Phân tích và dựng visual LED cho nghi thức nhấn nút ra mắt: phân tích video mẫu, phân tích kịch bản, và script After Effects dựng video chờ cho lễ ra mắt Cổng hỗ trợ chuyển đổi số doanh nghiệp (bdx.gov.vn), bản 6 người bấm.

## Nội dung

| Đường dẫn | Nội dung |
|---|---|
| `docs/phan-tich-video-mau.md` | Phân tích video mẫu "Visual Led - Nhấn Nút Phát Động Ra Mắt Công Trình Thanh Niên" (timeline, âm thanh, nhận xét, cách trích khung hình bằng ffmpeg) |
| `docs/phan-tich-kich-ban-6-nguoi.md` | Phân tích kịch bản "V2_Bấm nút 6 người": kiểm tra thông số màn, vấn đề cần sửa, điểm cần làm rõ |
| `ae-scripts/dung_video_cho.jsx` | Script After Effects dựng VIDEO CHỜ (loop 15 s, 30 fps) cho màn chính 3328×1536 và màn phụ 1200×1536 |
| `ae-scripts/dump_project.jsx` | Script chỉ đọc: ghi danh sách comp, layer, footage của project đang mở ra file text |

## Dùng script dựng video chờ

1. Mở project After Effects đã import hai ảnh nền đúng tên `background_3328x1536.png` và `background_1200x1536.png`.
2. Bật **Edit > Preferences > Scripting & Expressions > Allow Scripts to Write Files and Access Network** (script ghi file log).
3. Chạy **File > Scripts > Run Script File...** và chọn `ae-scripts/dung_video_cho.jsx`, hoặc từ dòng lệnh:
   ```
   "C:\Program Files\Adobe\Adobe After Effects 2026\Support Files\AfterFX.exe" -r "đường\dẫn\dung_video_cho.jsx"
   ```

Script tạo thư mục `VIDEO CHO` trong project, gồm:
- `VIDEO CHO - LED chinh 3328x1536`: nền, vệt sáng quét lưới, dòng dữ liệu, hạt sáng trôi lên, 6 vòng tròn công nghệ Ø400 px xếp vòng cung võng (tâm y 500–577), tên lễ ở dải y 80–220.
- `VIDEO CHO - LED phu 1200x1536`: hạt sáng rơi, khung giữ chỗ 2 logo, "LỄ RA MẮT", tên cổng, bdx.gov.vn.
- `XEM THU - ghep 3 man (khong xuat)`: ghép 3 màn cạnh nhau để xem thử.
- `_precomp`: vòng công nghệ, hạt sáng, dòng dữ liệu.

Mọi chuyển động dùng biểu thức có chu kỳ chia hết 15 s, nên video lặp liền mạch. Layer tên `HUONG DAN - ...` là guide layer (vùng bị che 700 px, dải tên lễ, vị trí đứng 1–6) và không xuất khi render. Chạy lại script sẽ xóa thư mục `VIDEO CHO` cũ rồi dựng lại.

Font dùng: Be Vietnam (ExtraBold, SemiBold) và Chakra Petch SemiBold; nếu máy không có thì dùng Arial Bold.

### Lưu ý

- File log đang ghi cố định vào `D:/Test/_phan_tich_video/build_log.txt`; sửa dòng cuối script nếu máy khác không có thư mục này.
- Script **chưa được xác nhận chạy xong** trên máy dựng: lần chạy đầu chưa thấy file log sau hơn 80 giây. Cần kiểm tra lại trong After Effects.
- Hai khung logo là khung giữ chỗ (`THAY LOGO BO KH&CN`, `THAY LOGO BDX`): thay bằng file logo thật.
- Chưa có nhạc ambient cho video chờ.
