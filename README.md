# phan-tich-video-nhan-nut

Phân tích và dựng visual LED cho nghi thức nhấn nút ra mắt: phân tích video mẫu, phân tích kịch bản, và script After Effects dựng video chờ cho lễ ra mắt Cổng hỗ trợ chuyển đổi số doanh nghiệp (bdx.gov.vn), bản 6 người bấm.

## Nội dung

| Đường dẫn | Nội dung |
|---|---|
| `docs/phan-tich-video-mau.md` | Phân tích video mẫu "Visual Led - Nhấn Nút Phát Động Ra Mắt Công Trình Thanh Niên" (timeline, âm thanh, nhận xét, cách trích khung hình bằng ffmpeg) |
| `docs/phan-tich-kich-ban-6-nguoi.md` | Phân tích kịch bản "V2_Bấm nút 6 người": kiểm tra thông số màn, vấn đề cần sửa, điểm cần làm rõ |
| `ae-scripts/dung_video_cho.jsx` | Script After Effects dựng VIDEO CHỜ (STT 1, loop 15 s, 30 fps) cho màn chính 3328×1536 và màn phụ 1200×1536 |
| `ae-scripts/thay_logo_video_cho.jsx` | Thay khung giữ chỗ logo ở màn phụ video chờ bằng logo thật, sửa ngay trong project (không dựng lại STT 1) |
| `ae-scripts/them_logo_da_nang.jsx` | Chèn logo Đà Nẵng (`Logo Da Nang.png`) vào giữa logo Bộ KH&CN và BDX ở mọi comp có cặp logo này (màn phụ STT 1 và STT 5), sửa ngay trong project. Chạy lại sau mỗi lần dựng lại STT 1 hoặc STT 5 |
| `ae-scripts/doi_nen_xanh.jsx` | Bản `bamnut 5nut bg xanh.aep`: thay 2 ảnh nền bằng video trong `Bg ver2` (lặp đủ 20 s), đổi mọi màu tím/hồng trong các comp đã dựng sang xanh công nghệ (giữ độ sáng), bỏ nét đứt nối các nút ở STT 2. Sửa ngay trong project |
| `ae-scripts/giam_chum_den.jsx` | Giảm các chùm đèn sân khấu (`chum den N`, `NEN - chum den N`) còn 30 % độ sáng ở mọi comp, để nền video mới rõ hơn. Sửa ngay trong project |
| `ae-scripts/lam_ro_chu.jsx` | Bản bg xanh: tách chữ và nút khỏi nền video (không làm mờ nền). Thêm dải xanh đen mép mềm sau vùng chữ + hàng nút ngay trên nền, và quầng tối (Drop Shadow không lệch) quanh mọi lớp chữ. Sửa ngay trong project, chạy lại được |
| `ae-scripts/them_khung_website.jsx` | Thêm khung bo tròn (nền xanh đen trong mờ, viền xanh sáng có glow) sau mọi lớp chữ `bdx.gov.vn`; khung là layer con của chữ nên chạy theo chữ; khung chạm dòng trên thì đẩy chữ website xuống. Sửa ngay trong project, chạy lại được (xoá khung cũ, dựng lại) |
| `ae-scripts/chinh_anh_sang_logo.jsx` | Đổi ánh sáng quanh logo BDX (tia sáng, quầng sáng, sóng nổ, cầu sáng sau logo ở STT5 và vệt sáng màn chờ) sang xanh dương/xanh lơ; Glow của lớp logo BDX chuyển sang 2 màu A/B xanh. Đặt giá trị tuyệt đối nên chạy lại được |
| `ae-scripts/dua_icon_stt4_sang_man_chinh.jsx` | STT 4: đưa 3 icon (văn phòng, cửa hàng, nhà máy) và đường nối từ hai LED phụ vào màn chính, hai bên bản đồ (precomp màn phụ thu 82%, bên phải lật ngang); rút ngắn 3 đường sang mỗi bên để nối khớp; tắt lớp STT 4 ở hai màn phụ (kể cả đoạn thu về trong STT 5) nên màn phụ chỉ còn nền. Chạy lại được |
| `ae-scripts/dung_bam_nut_bdx_2622.jsx` | Dựng project MỚI `Bam nut/Bam nut BDX 5 nut.aep` (2622x1080, 25 fps, 5 nút) theo video mẫu `Bam nut/SẢN PHẨM`, dùng nguyên liệu folder `Bam nut`: "1. Dat tay 5 nut" (20 s, màn chờ) và "2. Bam nut 5 nut" (36 s: bấm nút → đếm 5→1 kèm chữ Đồng hành/Khai mở/Kiến tạo/Kết nối/Tăng trưởng → hội tụ → chớp trắng → ra mắt 3 logo, tên cổng, bdx.gov.vn). Có nhạc/âm thanh, đã thêm vào hàng render H.264 (chưa render). Bản cũ được sao lưu khi chạy lại |
| `ae-scripts/bo_tri_nut.jsx` | Bố cục vòng nút dùng chung (6 nút hoặc 5 nút theo tên project) |
| `ae-scripts/dung_lai_toan_bo.jsx` | Dựng lại toàn bộ STT 1→5 trong project đang mở |
| `ae-scripts/dung_dem_nguoc.jsx` | Script dựng STT 2 ĐẾM NGƯỢC (giây 0–5 của video chính 20 s) cho màn chính và màn phụ |
| `ae-scripts/dung_hoi_tu.jsx` | Script dựng STT 3 BẤM NÚT – HỘI TỤ (giây 5–9 của video chính); tách màn phụ thành TRÁI / PHẢI |
| `ae-scripts/dung_lan_toa.jsx` | Script dựng STT 4 LAN TỎA – KẾT NỐI (giây 9–14): bản đồ 34 tỉnh, thành có QĐ. Hoàng Sa, QĐ. Trường Sa, mạng lưới, icon màn phụ |
| `ae-scripts/dung_reveal_logo.jsx` | Script dựng STT 5 REVEAL LOGO & TÊN CỔNG (giây 14–20) |
| `ae-scripts/du_lieu_ban_do_vn.jsx` | Dữ liệu bản đồ đã chiếu sang tọa độ màn chính (sinh tự động, không sửa tay) |
| `tools/tao_du_lieu_ban_do.py` | Sinh `du_lieu_ban_do_vn.jsx` từ `data/ban_do_34_tinh_bdx.json` |
| `data/ban_do_34_tinh_bdx.json` | Ranh giới 34 tỉnh, thành trích từ bản đồ trên bdx.tkstandardtech.com |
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
- `VIDEO CHO - LED phu 1200x1536`: khung góc HUD nhấp nháy, logo Bộ KH&CN (cao 220 px) và logo BDX (rộng 480 px) ở y 240, logo BDX có glow nhẹ và vệt sáng lướt mỗi 5 giây, "LỄ RA MẮT", tên cổng và bdx.gov.vn (có vệt sáng lướt qua chữ), chùm đèn, bokeh và hạt sáng rơi.
- `XEM THU - ghep 3 man (khong xuat)`: ghép 3 màn cạnh nhau để xem thử.
- `_precomp`: vòng công nghệ, hạt sáng và bokeh, dòng dữ liệu.

Logo lấy từ thư mục chứa file .aep (`bdx-logo-white.png`, `Logo_Bộ_Khoa_học_và_Công_nghệ_năm_2025.png`). Với project đã dựng xong STT 2–5, chạy `thay_logo_video_cho.jsx` thay vì dựng lại cả video chờ: dựng lại sẽ tạo comp mới và các STT sau phải chạy lại. Log ở `thay_logo_log.txt`.

Mọi chuyển động dùng biểu thức có chu kỳ chia hết 15 s, nên video lặp liền mạch. Layer tên `HUONG DAN - ...` là guide layer (vùng bị che 700 px, dải tên lễ, vị trí đứng 1–6) và không xuất khi render.

Font dùng: Be Vietnam (ExtraBold, SemiBold) và Chakra Petch SemiBold; nếu máy không có thì dùng Arial Bold.

## Đếm ngược (STT 2)

Chạy `ae-scripts/dung_dem_nguoc.jsx` **sau** `dung_video_cho.jsx` (dùng lại vòng công nghệ, hạt sáng, dòng dữ liệu, ảnh nền). Log ở `build_log_stt2.txt` cạnh script.

- Tạo thư mục `VIDEO CHINH`: comp `VIDEO CHINH - LED chinh 3328x1536`, `VIDEO CHINH - LED phu 1200x1536` (20 s, 30 fps, các lớp `NEN - ...` chạy suốt 20 s) và comp xem thử ghép 3 màn. Các comp này chỉ tạo khi chưa có.
- STT 2 nằm trong `_precomp STT2`; chạy lại script chỉ xóa và dựng lại phần STT 2 (các layer tên bắt đầu bằng `STT2`).
- 0–0,5 s: video chờ chồng lên và mờ dần, nên khung đầu khớp với video chờ.
- Số 5 → 1, mỗi số 1 s: phóng 170 % → 100 %, cuối giây phình nhẹ, nhòe rồi vỡ thành hạt; vòng đếm giờ cạn dần trong mỗi giây.
- Màn chính: tên lễ mờ đi, số (Chakra Petch Bold 330 pt) đặt ở giữa phía trên vòng 3–4 (y ≈ 50–350). 6 vòng xoay nhanh dần tới 4× và sáng dần; mỗi nhịp có lóe sáng, sóng lan và sao chổi chạy dọc đường nối.
- Màn phụ: số 1000 pt (chữ cao ~720 px) trong vòng Ø980.

## Bấm nút – hội tụ (STT 3)

Chạy `ae-scripts/dung_hoi_tu.jsx` sau `dung_dem_nguoc.jsx`. Log ở `build_log_stt3.txt`.

- Lần chạy đầu đổi tên comp màn phụ thành `VIDEO CHINH - LED phu TRAI 1200x1536` và nhân bản ra `... PHAI ...`, vì tia ở hai màn phụ chạy ngược hướng (từ mép ngoài vào phía màn chính). Màn phải dùng cùng precomp, lật ngang. `dung_dem_nguoc.jsx` khi chạy lại sẽ đặt đếm ngược vào cả hai comp.
- Mốc (timecode video chính): 5,00 bấm, 6 vòng lóe và phát sóng, 6 tia bắn vào tâm (giữa vòng 3 và 4) → 5,55 tia chạm, lõi sáng vành 6 điểm bừng lên, hạt năng lượng bị hút vào → vòng tắt dần, lõi xoay nhanh dần, tia sáng quanh lõi mạnh dần → **8,72 chớp trắng toàn màn** (đặt tiếng boom, cue pháo giấy / khói lạnh ở khung này) → 8,9–9,6 flash tắt dần, còn lõi sáng làm điểm xuất phát cho STT 4.
- Màn phụ: 6 tia chụm dần về phía màn chính, hạt chạy vào, vệt sáng ở mép trong, chớp trắng cùng lúc.

## Lan tỏa – kết nối (STT 4)

Chép `dung_lan_toa.jsx` **và** `du_lieu_ban_do_vn.jsx` vào cùng thư mục, chạy `dung_lan_toa.jsx` sau `dung_hoi_tu.jsx`. Log ở `build_log_stt4.txt`.

- Bản đồ theo bản đồ trên website BDX: ranh giới 34 đơn vị hành chính cấp tỉnh (QĐ. Hoàng Sa thuộc Đà Nẵng, QĐ. Trường Sa thuộc Khánh Hòa), cùng phép chiếu (kinh độ × cos 16°), màu mặt trên tím nhạt, mặt bên tím đậm, viền trắng, nhãn "QĐ. Hoàng Sa", "QĐ. Trường Sa". Bản đồ nằm trong y ≈ 37–816, trên vùng bị người che. Nhãn tỉnh Đắk Lắk đặt trùng tâm lõi sáng của STT 3.
- Muốn đổi cỡ, vị trí, số điểm hoặc tốc độ lan: sửa hằng số đầu `tools/tao_du_lieu_ban_do.py`, chạy `python3 tools/tao_du_lieu_ban_do.py`, rồi chạy lại script AE.
- Mốc (timecode video chính): 9,6 lõi sáng thu nhỏ thành tâm mạng, 3 đường dữ liệu mỗi bên chạy sang màn phụ (chạm mép 10,0) → mạng lưới lan theo cây từ lõi tới 34 tỉnh, tỉnh sáng lên khi đường tới (xong 11,7); QĐ. Trường Sa ~10,2, QĐ. Hoàng Sa ~10,3 → 163 điểm sáng doanh nghiệp, hộ kinh doanh bật lên, lưới phụ nối các tỉnh.
- Màn phụ: đường dữ liệu vào từ mép trong ở đúng độ cao đường của màn chính, lan lên; icon văn phòng 10,8, cửa hàng 11,25, nhà máy 11,75.
- Đoạn STT 4 trên màn chính để chế độ Normal (bản đồ có mặt tô; Add sẽ cháy trắng).

## Reveal logo & tên cổng (STT 5)

Chạy `ae-scripts/dung_reveal_logo.jsx` sau `dung_lan_toa.jsx`. Log ở `build_log_stt5.txt`. Script tự import `bdx-logo-white.png` và `Logo_Bộ_Khoa_học_và_Công_nghệ_năm_2025.png` từ thư mục chứa project.

- Mốc (timecode video chính): 14,0–14,8 các tia sáng rút ngược: màn phụ rút về mép trong, màn chính rút từ ngọn về bản đồ và lõi; bản đồ đứng yên, không zoom (comp STT 4 dài thêm 1 s cho đoạn đuôi này, STT 5 phát tiếp) → 14,7–15,0 quả cầu sáng bay lên vị trí logo → **15,0 nổ sáng, logo BDX hiện** (đặt chime ở đây) → 15,6 ánh kim (vàng–trắng) quét ngang logo, lặp mỗi 3 s → 15,7 / 16,0 / 16,3 lần lượt chạy lên: CHÍNH THỨC RA MẮT, CỔNG HỖ TRỢ CHUYỂN ĐỔI SỐ DOANH NGHIỆP, bdx.gov.vn (tất cả trong y < 780) → 16,0–17,5 nửa dưới vẽ dải line-art: nhà máy, cửa hàng, văn phòng, biểu đồ, AI.
- Màn phụ: hai comp riêng TRÁI / PHẢI (có chữ nên không lật). Phần STT 4 thu về mép trong; logo Bộ KH&CN + logo BDX ở trên, CHÍNH THỨC / RA MẮT cỡ lớn có ánh kim quét.
- Giữ hình tới 20 s (tia sáng xoay chậm, hạt bay lên, ánh kim lặp). Chưa có đoạn loop kết thúc riêng nếu MC nói lâu hơn.
- Phải chạy lại STT 5 mỗi khi chạy lại STT 4 (STT 5 dùng comp của STT 4).

## Bản 5 nút (project `bamnut 5nut.aep`)

`ae-scripts/bo_tri_nut.jsx` chứa bố cục vòng nút dùng chung cho STT 1–4 và tự chọn theo tên file project đang mở:

- Tên có `5nut`: 5 vòng Ø140 (thu nhỏ 35 %, bằng cỡ nút trong ảnh mẫu), thẳng hàng ở y 660, cách nhau 550 px (tâm x 564 / 1114 / 1664 / 2214 / 2764). Lõi sáng STT 3–4 có vành 5 điểm. Ở màn chính STT 2, số 5→1 được thay bằng 5 chữ ĐỒNG HÀNH, KHAI MỞ, KIẾN TẠO, KẾT NỐI, TĂNG TRƯỞNG (y 253, cụm chữ nằm giữa mép trên khung và hàng nút, không còn khung ngoặc, có thanh tiến trình thu dần về giữa). Mỗi chữ hiện ra từ trái sang phải trong 0,45 s: Linear Wipe mở chữ (lớp chữ tính hiệu ứng theo toạ độ comp nên dùng `toComp()`), một dải ánh kim trắng lõi vàng nghiêng 20° chạy theo mép mở trong track matte của chữ, giống chữ ở màn phụ STT 5. Vòng chưa tới lượt thì mờ, tới chữ thứ n thì vòng thứ n (tính từ trái) bừng sáng và giữ sáng. Màn phụ vẫn đếm số 5→1.
- Tên khác (`bamnut.aep`): bản 6 nút như cũ, không đổi gì.

Đổi bố cục thì chạy `ae-scripts/dung_lai_toan_bo.jsx`: xóa thư mục `VIDEO CHINH` rồi chạy lần lượt STT 1→5 (log ở `dung_lai_toan_bo_log.txt`). Phải dựng lại cả chuỗi vì dựng lại video chờ làm mất nguồn của các layer nền trong video chính.

### Lưu ý khi viết script AE

- Trong ExtendScript của AE, nối chuỗi với đối tượng lỗi (`"..." + e`) sinh ra lỗi mới và che mất lỗi gốc: luôn dùng `e.toString()`.
- Thêm dash cho stroke bằng script thì thuộc tính Offset vẫn bị ẩn cho tới khi `addProperty("ADBE Vector Stroke Offset")`.
- Gaussian Blur với **Repeat Edge Pixels** bật sẽ cắt vệt mờ theo biên layer shape (quầng sáng thành hình đa giác).
- Vệt sáng chế độ Add lên chữ trắng không thấy được: dùng dải màu chế độ Normal trong track matte của chữ.

### Còn phải làm

- Thêm nhạc ambient công nghệ loop 15 s.
- STT 2: thêm tiếng tick mỗi nhịp và riser dồn tới giây 5.
- STT 3: SFX hút năng lượng + boom đúng 8,72 s.
- STT 4: whoosh theo đường dữ liệu, nhạc cao trào.
- STT 5: chime lúc logo hiện (15,0 s), nhạc giữ cao trào; cân nhắc thêm đoạn loop giữ hình sau 20 s.
- Render (chưa render): chốt với đơn vị LED codec, fps, xuất 1 file ghép hay 3 file riêng.
