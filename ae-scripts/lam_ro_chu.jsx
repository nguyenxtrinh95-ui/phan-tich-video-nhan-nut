// Bản "bg xanh": tách chữ và nút khỏi nền video nhiều chi tiết. Sửa tại chỗ, chạy lại được.
//  1. Ngay trên layer nền video (background_led_*_motion.mp4) ở comp VIDEO CHO / VIDEO CHINH:
//     - "NEN - lam mo nen": adjustment layer Gaussian Blur nhẹ cho nền bớt sắc, không tranh với chữ;
//     - "NEN - dai toi sau chu": dải xanh đen mép mềm sau vùng chữ + hàng nút.
//  2. Mọi lớp chữ đang hiện trong các comp đã dựng: thêm Drop Shadow tối, không lệch, toả mềm
//     (quầng tối quanh chữ). Bỏ qua layer matte (đang tắt) để không làm sai vệt ánh kim.
// File phải lưu UTF-8 CÓ BOM.
(function () {
    var BLUR = 10;                               // độ nhoè nền
    var NAVY = [0.0, 0.03, 0.12];
    var proj = app.project;
    var logFile = new File(proj.file.parent.fsName + "/scripts/lam_ro_chu_log.txt");
    function log(s) { logFile.encoding = "UTF-8"; logFile.open("a"); logFile.writeln(s); logFile.close(); }
    function tr(l, n) { return l.property("ADBE Transform Group").property(n); }
    function hasLayer(c, name) { for (var i = 1; i <= c.numLayers; i++) if (c.layer(i).name === name) return true; return false; }
    function inFolder(it, names) {
        for (var f = it.parentFolder; f && f !== proj.rootFolder; f = f.parentFolder)
            for (var k = 0; k < names.length; k++) if (f.name === names[k] || (names[k] === "_precomp" && f.name.indexOf("_precomp") === 0)) return true;
        return false;
    }
    function addBand(c, bg) {
        var main = c.width > 2000;
        // chính: phủ y -300..820 (chữ tiêu đề + hàng nút); phụ: phủ y -300..1200 (logo + chữ)
        var top = -300, bottom = main ? 820 : 1200, op = main ? 60 : 50;
        var S = c.layers.addShape(); S.name = "NEN - dai toi sau chu";
        var g = S.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
        var v = g.property("ADBE Vectors Group");
        v.addProperty("ADBE Vector Shape - Rect").property("ADBE Vector Rect Size").setValue([c.width + 800, bottom - top]);
        var f = v.addProperty("ADBE Vector Graphic - Fill");
        f.property("ADBE Vector Fill Color").setValue(NAVY);
        tr(S, "ADBE Position").setValue([c.width / 2, (top + bottom) / 2]);
        tr(S, "ADBE Opacity").setValue(op);
        var b = S.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2");
        b.property("ADBE Gaussian Blur 2-0001").setValue(main ? 170 : 190);
        b.property("ADBE Gaussian Blur 2-0003").setValue(0);
        S.inPoint = 0; S.outPoint = c.duration;
        S.moveBefore(bg);
        return S;
    }
    function addSoften(c, bg) {
        var A = c.layers.addSolid([0, 0, 0], "NEN - lam mo nen", c.width, c.height, 1, c.duration);
        A.adjustmentLayer = true;
        var b = A.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2");
        b.property("ADBE Gaussian Blur 2-0001").setValue(BLUR);
        b.property("ADBE Gaussian Blur 2-0003").setValue(1);     // lặp mép, không viền tối
        A.moveBefore(bg);
        return A;
    }

    app.beginUndoGroup("Lam ro chu tren nen");
    try {
        log("==== " + new Date().toString() + " | " + proj.file.fsName);
        var nBg = 0, nTxt = 0;
        for (var i = 1; i <= proj.numItems; i++) {
            var c = proj.item(i);
            if (!(c instanceof CompItem)) continue;
            var built = inFolder(c, ["VIDEO CHO", "VIDEO CHINH", "_precomp"]);
            if (!built) continue;
            // 1. nền
            if (inFolder(c, ["VIDEO CHO", "VIDEO CHINH"]) && !hasLayer(c, "NEN - dai toi sau chu")) {
                for (var j = 1; j <= c.numLayers; j++) {
                    var L = c.layer(j);
                    if (L.source && /^background_led_.*motion/i.test(L.source.name)) {
                        addSoften(c, L);
                        addBand(c, c.layer(L.index - 1)); // ngay dưới lớp làm mờ, trên nền
                        log("  " + c.name + ": thêm lớp làm mờ nền + dải tối");
                        nBg++;
                        break;
                    }
                }
            }
            // 2. quầng tối quanh chữ
            for (var t = 1; t <= c.numLayers; t++) {
                var T = c.layer(t);
                if (!(T instanceof TextLayer) || !T.enabled || /matte/i.test(T.name)) continue;
                var fx = T.property("ADBE Effect Parade"), has = false;
                for (var e = 1; e <= fx.numProperties; e++) if (fx.property(e).name === "quang toi sau chu") has = true;
                if (has) continue;
                var ds = fx.addProperty("ADBE Drop Shadow");
                ds.name = "quang toi sau chu";
                ds.property("ADBE Drop Shadow-0001").setValue(NAVY);
                ds.property("ADBE Drop Shadow-0002").setValue(190);  // độ đậm (thang 0–255)
                ds.property("ADBE Drop Shadow-0004").setValue(0);    // không lệch
                ds.property("ADBE Drop Shadow-0005").setValue(c.width > 2000 ? 60 : 45);
                nTxt++;
            }
        }
        log("Thêm lớp nền ở " + nBg + " comp, quầng tối cho " + nTxt + " lớp chữ");
    } catch (e2) { log("LỖI: " + e2.toString() + " (dòng " + e2.line + ")"); }
    app.endUndoGroup();
})();
