// STT 5 - 2 màn LED phụ: giữ logo ở vị trí cũ, bỏ chữ "CHÍNH THỨC / RA MẮT" và vạch ngăn,
// thay bằng nội dung website BDX (https://bdx.tkstandardtech.com/) CHUYỂN ĐỘNG ĐÚNG NHƯ TRÊN WEBSITE:
// chuỗi PNG nền trong suốt chụp từng khung bằng tools/web_capture/seq.js (thời gian ảo: CSS animation, SVG, timer JS),
// không lấy nền website, đặt trên nền video.
//   LED phụ TRÁI: web_bdx/seq/hero - tiêu đề hiện mờ dần + trồi lên, thẻ hành trình đổi nội dung, thanh tiến trình chạy, 2 nút.
//   LED phụ PHẢI: web_bdx/seq/ketnoi - sơ đồ "BDX kết nối" (nét đứt chạy, chấm sáng, báo cáo mới);
//                 web_bdx/seq/hesinhthai - hệ sinh thái dịch vụ (vệt sáng chạy trên đường nối, icon nhấp nháy).
// Mỗi bên dựng precomp "STT5 web - LED phu TRAI/PHAI" đặt vào comp "STT5 reveal logo - LED phu ..." ngay dưới logo BDX.
// Chạy lại: dựng lại precomp, không nhân đôi. File phải lưu UTF-8 CÓ BOM.
(function () {
    var proj = app.project;
    var ROOT = proj.file.parent.fsName, SEQ = ROOT + "/web_bdx/seq/";
    var LOG = [], logFile = new File(ROOT + "/scripts/dung_web_stt5_log.txt");
    function log(s) { LOG.push(s); }
    function findItem(n, folder) {
        for (var i = 1; i <= proj.numItems; i++) { var it = proj.item(i); if (it.name === n && (!folder || it.parentFolder === folder)) return it; }
        return null;
    }
    function tr(L, n) { return L.property("ADBE Transform Group").property(n); }
    var T0 = 1.2;                   // nội dung web bắt đầu sau lóe sáng đầu STT 5
    // vị trí (px trên LED 1200x1536) và tỉ lệ; LED phải căn giữa theo khung bao nội dung (nhãn icon làm ảnh lệch tâm), vùng y 475-1497
    var LAY = [
        { side: "TRAI", name: "hero", x: 600, y: 960, s: 92.5, intro: false },
        { side: "PHAI", name: "ketnoi", x: 625.5, y: 653.6, s: 104, intro: true, d: 0 },
        { side: "PHAI", name: "hesinhthai", x: 567.6, y: 1154.7, s: 108, intro: true, d: 0.35 }
    ];

    app.beginUndoGroup("STT5 web LED phu");
    try {
        log("==== " + new Date().toString() + " | " + proj.file.fsName);
        var fold = findItem("_web_bdx");
        if (!fold) fold = proj.items.addFolder("_web_bdx");
        var sides = ["TRAI", "PHAI"];
        for (var si = 0; si < sides.length; si++) {
            var side = sides[si];
            var host = findItem("STT5 reveal logo - LED phu " + side);
            if (!host) { log("Không thấy comp STT5 phụ " + side); continue; }
            var name = "STT5 web - LED phu " + side;
            var old = findItem(name); if (old) old.remove();
            var c = proj.items.addComp(name, host.width, host.height, 1, host.duration, host.frameRate);
            c.parentFolder = host.parentFolder;
            for (var i = 0; i < LAY.length; i++) {
                var e = LAY[i]; if (e.side !== side) continue;
                var foot = null;
                for (var q = 1; q <= proj.numItems; q++) { var it = proj.item(q); if (it.parentFolder === fold && it instanceof FootageItem && it.name.indexOf(e.name + "_") === 0) foot = it; }
                if (!foot) {
                    var io = new ImportOptions(new File(SEQ + e.name + "/" + e.name + "_0000.png"));
                    io.sequence = true; io.forceAlphabetical = true;
                    foot = proj.importFile(io); foot.parentFolder = fold;
                }
                foot.mainSource.conformFrameRate = 30;
                foot.mainSource.alphaMode = AlphaMode.STRAIGHT;
                var L = c.layers.add(foot);
                L.name = "web " + e.name;
                L.startTime = T0;
                tr(L, "ADBE Position").setValue([e.x, e.y]);
                tr(L, "ADBE Scale").setValue([e.s, e.s]);
                if (e.intro) {          // vùng phải không có hiệu ứng vào sẵn trên web: hiện dần + trồi nhẹ
                    var t = (T0 + e.d).toFixed(2);
                    tr(L, "ADBE Opacity").expression = "linear(time, " + t + ", " + t + " + 0.6, 0, 100)";
                    tr(L, "ADBE Position").expression = "var u = ease(time, " + t + ", " + t + " + 0.8, 0, 1); [value[0], value[1] + 60 * (1 - u)]";
                }
                log(side + ": " + e.name + " " + foot.width + "x" + foot.height + " " + foot.duration.toFixed(2) + " s");
            }
            // tắt chữ và vạch ngăn, giữ logo; bỏ precomp web cũ
            for (var j = host.numLayers; j >= 1; j--) {
                var H = host.layer(j);
                if (H.name === "web BDX") { H.remove(); continue; }
                if (/^chu (CHINH THUC|RA MAT)/.test(H.name) || H.name === "vach ngan") H.enabled = false;
            }
            var W = host.layers.add(c); W.name = "web BDX";
            var lg = null;
            for (var j2 = host.numLayers; j2 >= 1; j2--) if (host.layer(j2).name === "logo BDX") lg = host.layer(j2);
            if (lg) W.moveAfter(lg);
        }
        // ảnh tĩnh của bản trước không dùng nữa
        for (var r = proj.numItems; r >= 1; r--) {
            var it2 = proj.item(r);
            if (it2.parentFolder === fold && it2 instanceof FootageItem && it2.usedIn.length === 0) it2.remove();
        }
        log("Xong");
    } catch (err) { log("LỖI: " + err.toString() + " (dòng " + err.line + ")"); }
    app.endUndoGroup();
    logFile.encoding = "UTF-8"; logFile.open("w"); logFile.write(LOG.join("\n")); logFile.close();
})();
