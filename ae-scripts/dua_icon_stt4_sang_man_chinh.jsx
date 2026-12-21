// STT 4: đưa icon (văn phòng, cửa hàng, nhà máy) và các đường nối từ hai LED phụ vào màn chính,
// đặt hai bên bản đồ; hai màn phụ để trống (chỉ còn nền).
// - Comp "STT4 lan toa - LED chinh": thêm 2 lớp precomp "STT4 lan toa - LED phu (huong trai)"
//   (trái: giữ nguyên, phải: lật ngang), thu nhỏ SCALE, mép trong đặt tại x = PX_L / PX_R.
//   3 đường "duong sang man trai/phai 1..3" được rút ngắn để nối đúng vào đầu đường của icon.
// - Tắt lớp STT 4 trên 2 màn phụ của video chính và lớp "STT4 man phu thu ve" trong STT 5 màn phụ.
// STT 5 màn chính phát tiếp đuôi comp STT 4 nên icon cũng rút về theo.
// Đặt giá trị tuyệt đối nên chạy lại được. File phải lưu UTF-8 CÓ BOM.
(function () {
    var SIDE_NAME = "STT4 lan toa - LED phu (huong trai)";
    var MAIN_SEG = "STT4 lan toa - LED chinh";
    var SCALE = 82, PX_L = 930, PX_R = 3328 - 930, AY = 700;   // neo: điểm (1200, 700) của comp màn phụ
    var proj = app.project;
    var logFile = new File(proj.file.parent.fsName + "/scripts/dua_icon_stt4_log.txt");
    function log(s) { logFile.encoding = "UTF-8"; logFile.open("a"); logFile.writeln(s); logFile.close(); }
    function tr(l, n) { return l.property("ADBE Transform Group").property(n); }
    function findComp(n) { for (var i = 1; i <= proj.numItems; i++) { var it = proj.item(i); if (it instanceof CompItem && it.name === n) return it; } return null; }
    var k = SCALE / 100;
    function mapY(y) { return AY + (y - AY) * k; }

    // đổi đỉnh cuối (và độ cao khúc ngang) của mọi path trong layer đường sang màn phụ
    function retarget(L, endX, y) {
        var n = 0;
        function walk(g) {
            for (var i = 1; i <= g.numProperties; i++) {
                var p = g.property(i);
                if (p.matchName === "ADBE Vector Shape - Group") {
                    var sp = p.property("ADBE Vector Shape"), s = sp.value, v = s.vertices;
                    if (v.length !== 3) continue;
                    v[1] = [v[1][0], y]; v[2] = [endX, y];
                    s.vertices = v; sp.setValue(s); n++;
                } else if (p.propertyType !== PropertyType.PROPERTY) walk(p);
            }
        }
        walk(L.property("ADBE Root Vectors Group"));
        return n;
    }

    app.beginUndoGroup("Dua icon STT4 sang man chinh");
    try {
        log("==== " + new Date().toString() + " | " + proj.file.fsName);
        var side = findComp(SIDE_NAME), main = findComp(MAIN_SEG);
        if (!side || !main) throw new Error("Không thấy comp STT 4");

        // 1) màn chính: rút ngắn 3 đường sang mỗi bên, nối vào đầu đường icon (x = 1220 của comp màn phụ)
        var SIDE_Y = [640, 700, 760];
        for (var j = 1; j <= main.numLayers; j++) {
            var L = main.layer(j), m = /^duong sang man (trai|phai) (\d)$/.exec(L.name);
            if (!m) continue;
            var left = m[1] === "trai", y0 = mapY(SIDE_Y[parseInt(m[2], 10) - 1]);
            var endX = left ? PX_L + 20 * k : PX_R - 20 * k;
            log("  " + L.name + ": " + retarget(L, endX, y0) + " path -> tới x=" + Math.round(endX) + ", y=" + Math.round(y0));
        }

        // 2) màn chính: thêm 2 cụm icon
        var NAMES = ["icon man phu (trai)", "icon man phu (phai)"];
        for (var d = main.numLayers; d >= 1; d--) {
            var nm = main.layer(d).name;
            if (nm === NAMES[0] || nm === NAMES[1]) main.layer(d).remove();
        }
        var core = null;
        for (var c0 = 1; c0 <= main.numLayers; c0++) if (/^loi sang/.test(main.layer(c0).name)) core = main.layer(c0);
        for (var s = 0; s < 2; s++) {
            var I = main.layers.add(side);
            I.name = NAMES[s];
            I.startTime = 0; I.inPoint = 0; I.outPoint = main.duration;
            tr(I, "ADBE Anchor Point").setValue([side.width, AY]);
            tr(I, "ADBE Position").setValue([s === 0 ? PX_L : PX_R, AY]);
            tr(I, "ADBE Scale").setValue([s === 0 ? SCALE : -SCALE, SCALE]);
            I.blendingMode = BlendingMode.ADD;
            if (core) I.moveAfter(core);
            log("  " + main.name + ": thêm \"" + I.name + "\" mép trong x=" + (s === 0 ? PX_L : PX_R) + ", scale " + SCALE + "%");
        }

        // 3) hai màn phụ để trống: tắt các lớp dùng comp màn phụ STT 4
        for (var i = 1; i <= proj.numItems; i++) {
            var c = proj.item(i);
            if (!(c instanceof CompItem) || c === main) continue;
            for (var q = 1; q <= c.numLayers; q++) {
                var Q = c.layer(q);
                if (Q.source === side && Q.enabled) { Q.enabled = false; log("  " + c.name + ": tắt \"" + Q.name + "\""); }
            }
        }
        log("Xong");
    } catch (e) { log("LỖI: " + e.toString() + " (dòng " + e.line + ")"); }
    app.endUndoGroup();
})();
