// Dựng lại toàn bộ STT 1→5 trong project đang mở (dùng khi đổi bố cục vòng nút, ví dụ project "5nut").
// Xóa thư mục "VIDEO CHINH" (chỉ chứa comp do script tạo) vì dựng lại video chờ sẽ làm mất nguồn
// của các layer nền trong đó, rồi chạy lần lượt 5 script. Log tổng ở dung_lai_toan_bo_log.txt,
// log từng bước ở build_log*.txt như thường lệ. File phải lưu UTF-8 CÓ BOM.
(function () {
    var HERE = new File($.fileName).parent.fsName;
    var LOG = [];
    var LOG_FILE = new File(HERE + "/dung_lai_toan_bo_log.txt");
    function log(s) { LOG.push(new Date().toTimeString().substr(0, 8) + "  " + s); }
    function writeLog() { LOG_FILE.encoding = "UTF-8"; LOG_FILE.open("w"); LOG_FILE.write(LOG.join("\n")); LOG_FILE.close(); }
    function readText(name) {
        var f = new File(HERE + "/" + name);
        if (!f.exists) return "(không có " + name + ")";
        f.encoding = "UTF-8"; f.open("r"); var s = f.read(); f.close(); return s;
    }
    var proj = app.project;
    try {
        if (!proj || !proj.file) throw new Error("Chưa mở / chưa lưu project");
        $.evalFile(new File(HERE + "/bo_tri_nut.jsx"));
        log("Project: " + decodeURI(proj.file.name) + " | bố cục: " + BO_TRI_NUT.mode);
        for (var i = proj.numItems; i >= 1; i--) {
            var it = proj.item(i);
            if (it.typeName === "Folder" && it.name === "VIDEO CHINH") { it.remove(); log("Đã xóa thư mục VIDEO CHINH cũ"); break; }
        }
        var steps = [
            ["dung_video_cho.jsx", "build_log.txt"],
            ["dung_dem_nguoc.jsx", "build_log_stt2.txt"],
            ["dung_hoi_tu.jsx", "build_log_stt3.txt"],
            ["dung_lan_toa.jsx", "build_log_stt4.txt"],
            ["dung_reveal_logo.jsx", "build_log_stt5.txt"]
        ];
        for (var s = 0; s < steps.length; s++) {
            $.evalFile(new File(HERE + "/" + steps[s][0]));
            var txt = readText(steps[s][1]);
            var bad = txt.indexOf("LỖI") >= 0;
            log(steps[s][0] + (bad ? " -> CÓ LỖI" : " -> xong"));
            if (bad) { log(txt); throw new Error("Dừng ở " + steps[s][0]); }
        }
        log("XONG");
    } catch (e) {
        log("LỖI: " + e.toString() + (e.line ? " (dòng " + e.line + ")" : ""));
    }
    writeLog();
})();
