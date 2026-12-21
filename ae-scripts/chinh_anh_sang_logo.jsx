// Chỉnh ánh sáng quanh logo BDX (STT5 + màn chờ) sang tông xanh công nghệ cho khớp nền Bg ver2:
// - tia sáng sau logo, quầng sáng sau logo, sóng nổ, cầu sáng: đổi màu sang xanh dương/xanh lơ bão hoà
// - Glow của lớp logo BDX: chuyển từ màu gốc (trắng) sang 2 màu A/B xanh lơ -> xanh dương
// Đặt giá trị tuyệt đối nên chạy lại bao nhiêu lần cũng như nhau. File phải lưu UTF-8 CÓ BOM.
(function () {
    var proj = app.project;
    var logFile = new File(proj.file.parent.fsName + "/scripts/chinh_anh_sang_logo_log.txt");
    function log(s) { logFile.encoding = "UTF-8"; logFile.open("a"); logFile.writeln(s); logFile.close(); }

    // tên lớp -> màu mới cho mọi Fill/Stroke trong shape
    var SHAPE_COLORS = [
        { re: /^tia sang sau logo$/i, col: [0.18, 0.58, 1.0] },
        { re: /^quang sau logo$/i, col: [0.03, 0.28, 0.92] },
        { re: /^song no logo \d+$/i, col: [0.45, 0.82, 1.0] },
        { re: /^cau sang len logo$/i, col: [0.50, 0.86, 1.0] },
        { re: /^LOGO BDX - vet sang$/i, col: [0.50, 0.86, 1.0] }
    ];
    var GLOW_A = [0.62, 0.90, 1.0, 1], GLOW_B = [0.06, 0.38, 1.0, 1];

    function recolorShape(L, col) {
        var n = 0;
        function walk(g) {
            for (var i = 1; i <= g.numProperties; i++) {
                var p = g.property(i);
                if (p.matchName === "ADBE Vector Graphic - Fill" || p.matchName === "ADBE Vector Graphic - Stroke") {
                    var c = p.property(p.matchName === "ADBE Vector Graphic - Fill" ? "ADBE Vector Fill Color" : "ADBE Vector Stroke Color");
                    if (c.numKeys) { for (var k = c.numKeys; k >= 1; k--) c.removeKey(k); }
                    c.setValue(col); n++;
                } else if (p.propertyType !== PropertyType.PROPERTY && p.matchName !== "ADBE Vector Materials Group") walk(p);
            }
        }
        walk(L.property("ADBE Root Vectors Group"));
        return n;
    }

    app.beginUndoGroup("Chinh anh sang logo");
    try {
        log("==== " + new Date().toString() + " | " + proj.file.fsName);
        var comps = [];
        for (var i = 1; i <= proj.numItems; i++) if (proj.item(i) instanceof CompItem) comps.push(proj.item(i));
        for (var ci = 0; ci < comps.length; ci++) {
            var c = comps[ci];
            for (var j = 1; j <= c.numLayers; j++) {
                var L = c.layer(j);
                if (L instanceof ShapeLayer) {
                    for (var s = 0; s < SHAPE_COLORS.length; s++) if (SHAPE_COLORS[s].re.test(L.name)) {
                        log("  " + c.name + " | " + L.name + ": đổi " + recolorShape(L, SHAPE_COLORS[s].col) + " màu");
                    }
                }
                var src = L.source ? L.source.name : "";
                if (/^bdx-logo/i.test(src) && !/matte/i.test(L.name)) {
                    var fx = L.property("ADBE Effect Parade");
                    for (var e = 1; e <= fx.numProperties; e++) {
                        var f = fx.property(e);
                        if (f.matchName !== "ADBE Glo2") continue;
                        f.property("ADBE Glo2-0007").setValue(2);      // Glow Colors: A & B
                        f.property("ADBE Glo2-0012").setValue(GLOW_A);
                        f.property("ADBE Glo2-0013").setValue(GLOW_B);
                        log("  " + c.name + " | " + L.name + ": glow -> xanh lơ/xanh dương");
                    }
                }
            }
        }
        log("Xong");
    } catch (e2) { log("LỖI: " + e2.toString() + " (dòng " + e2.line + ")"); }
    app.endUndoGroup();
})();
