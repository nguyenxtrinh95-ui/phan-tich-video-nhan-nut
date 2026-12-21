// Bố cục các vòng nút bấm trên màn chính, dùng chung cho STT 1–4.
// Tự chọn theo tên file project đang mở:
//   - tên có "5nut" (ví dụ "bamnut 5nut.aep"): 5 vòng Ø140, cách 318 px, thẳng hàng, màn chính đếm bằng chữ
//     (cỡ và khoảng cách theo ảnh mẫu khách gửi: nút ~85 px, cách ~191 px trên ảnh rộng 2000 px)
//   - còn lại: bản 6 người bấm như cũ (6 vòng Ø400, vòng cung võng, đếm số 5→1)
// File phải lưu UTF-8 CÓ BOM. Các script gọi: $.evalFile(<thư mục script>/bo_tri_nut.jsx) rồi dùng BO_TRI_NUT.
var BO_TRI_NUT = (function () {
    var CX = 1664;
    var name = "";
    try { name = app.project.file ? decodeURI(app.project.file.name) : ""; } catch (e) {}
    var five = /5\s*nut/i.test(name);
    var L = {};
    if (five) {
        L.mode = "5 nut";
        L.n = 5;
        L.dxs = [-636, -318, 0, 318, 636];
        L.y = function (dx) { return 660; };             // thẳng hàng; mép dưới 730, trên vùng người che (836)
        L.k = 0.35;                                       // Ø400 x 0.35 = Ø140
        L.words = ["ĐỒNG HÀNH", "KHAI MỞ", "KIẾN TẠO", "KẾT NỐI", "TĂNG TRƯỞNG"];   // thay số 5→1 ở màn chính
        L.leaders = [2];                                  // vị trí lãnh đạo cao nhất (đếm từ 0)
    } else {
        L.mode = "6 nut";
        L.n = 6;
        L.dxs = [-1250, -750, -250, 250, 750, 1250];
        L.y = function (dx) { return 580 - 80 * Math.pow(dx / 1250, 2); };
        L.k = 1;
        L.words = null;
        L.leaders = [2, 3];
    }
    L.centers = [];
    for (var i = 0; i < L.n; i++) L.centers.push([CX + L.dxs[i], L.y(L.dxs[i])]);
    L.inT = []; L.outT = [];
    for (var j = 0; j < L.n; j++) { L.inT.push([-170, 0]); L.outT.push([170, 0]); }
    L.ringR = 200 * L.k;                                  // bán kính vòng sau khi thu nhỏ
    L.coreName = "STT3 loi sang " + L.n + " diem";
    L.core4Name = "STT4 loi sang " + L.n + " diem";
    // nhân hệ số thu nhỏ vào biểu thức scale kết thúc bằng "[s, s]"
    L.scaleExpr = function (expr) {
        if (L.k === 1) return expr;
        return expr.replace(/\[s, s\]\s*$/, "[s * " + L.k + ", s * " + L.k + "]");
    };
    return L;
})();
