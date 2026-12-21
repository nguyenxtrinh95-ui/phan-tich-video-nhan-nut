// Dựng STT 5 REVEAL LOGO & TÊN CỔNG (00:14–00:20 của video chính) cho lễ ra mắt BDX - bản 6 người bấm.
// Theo kịch bản "KB_Video bấm nút_Ra mắt BDX" - tab V2_Bấm nút 6 người, STT 5.
// Cần chạy dung_video_cho.jsx → dung_dem_nguoc.jsx → dung_hoi_tu.jsx → dung_lan_toa.jsx trước.
// Logo lấy từ thư mục project: bdx-logo-white.png, Logo_Bộ_Khoa_học_và_Công_nghệ_năm_2025.png.
// File phải lưu UTF-8 CÓ BOM. Log ghi vào build_log_stt5.txt cạnh file script.
//
// Mốc thời gian trong đoạn (cộng 14 s ra timecode video chính):
//   0,0–0,8  mạng lưới STT 4 thu về tâm (lõi sáng), hạt bị hút vào
//   0,75–1,0 một quả cầu sáng bay từ tâm lên vị trí logo, nổ sáng lúc 1,0 (15,0 s) - đặt chime ở đây
//   1,0–1,6  logo BDX hiện ra; 1,6 ánh kim quét ngang logo, lặp mỗi 3 s
//   1,7–2,9  CHÍNH THỨC RA MẮT / CỔNG HỖ TRỢ CHUYỂN ĐỔI SỐ DOANH NGHIỆP / bdx.gov.vn chạy lên
//   1,8–3,2  nửa dưới: dải line-art phát sáng (nhà máy, cửa hàng, văn phòng, AI, biểu đồ) vẽ ra từ giữa
//   màn phụ: logo Bộ KH&CN + logo BDX, chữ CHÍNH THỨC RA MẮT cỡ lớn; giữ tới hết (20 s)
(function () {
    var LOG = [];
    function log(s) { LOG.push(s); }
    var HERE = new File($.fileName).parent.fsName;
    var LOG_FILE = new File(HERE + "/build_log_stt5.txt");
    function writeLog() {
        LOG_FILE.encoding = "UTF-8";
        LOG_FILE.open("w"); LOG_FILE.write(LOG.join("\n")); LOG_FILE.close();
    }

    var FPS = 30, SEG_START = 14, SEG = 6;
    var MAIN_W = 3328, MAIN_H = 1536, SIDE_W = 1200, SIDE_H = 1536;
    var CYAN = [0.25, 0.85, 1.0], VIOLET = [0.62, 0.42, 1.0], WHITE = [1, 1, 1],
        ICE = [0.6, 0.92, 1.0], GOLD = [1.0, 0.86, 0.55], PINK = [0.88, 0.45, 1.0];
    var CORE = [1664, 560];                 // tâm lõi sáng (STT 3, 4)
    var LOGO_C = [1664, 245];               // tâm logo BDX trên màn chính
    var T_BURST = 1.0, T_SHINE = 1.6;
    var LEFT_NAME = "VIDEO CHINH - LED phu TRAI 1200x1536";
    var RIGHT_NAME = "VIDEO CHINH - LED phu PHAI 1200x1536";
    var BDX_FILE = "bdx-logo-white.png";
    var BO_FILE = "Logo_Bộ_Khoa_học_và_Công_nghệ_năm_2025.png";

    var proj = app.project;

    // ---------- tiện ích (giống các script trước) ----------
    function findItem(name, type) {
        for (var i = 1; i <= proj.numItems; i++) {
            var it = proj.item(i);
            if (it.name === name && (!type || it.typeName === type)) return it;
        }
        return null;
    }
    function getFootage(fileName) {
        var it = findItem(fileName, "Footage");
        if (it) return it;
        var f = new File(proj.file.parent.fsName + "/" + fileName);
        if (!f.exists) throw new Error("Không thấy file logo " + f.fsName);
        it = proj.importFile(new ImportOptions(f));
        log("Đã import " + fileName);
        return it;
    }
    function fontPS(family, style, fallback) {
        try {
            var arr = app.fonts.getFontsByFamilyNameAndStyleName(family, style);
            if (arr && arr.length) return arr[0].postScriptName;
        } catch (e) {}
        return fallback;
    }
    function f3(v) { return (Math.round(v * 1000) / 1000).toString(); }
    function tr(layer, name) { return layer.property("ADBE Transform Group").property(name); }
    function addGroup(parent, name) {
        var root = parent.property("ADBE Root Vectors Group") || parent.property("ADBE Vectors Group");
        var g = root.addProperty("ADBE Vector Group");
        g.name = name;
        return g;
    }
    function vecs(g) { return g.property("ADBE Vectors Group"); }
    function gtr(g, name) { return g.property("ADBE Vector Transform Group").property(name); }
    function addEllipse(g, d, pos) {
        var e = vecs(g).addProperty("ADBE Vector Shape - Ellipse");
        e.property("ADBE Vector Ellipse Size").setValue([d, d]);
        if (pos) e.property("ADBE Vector Ellipse Position").setValue(pos);
        return e;
    }
    function addRect(g, w, h, pos, round) {
        var e = vecs(g).addProperty("ADBE Vector Shape - Rect");
        e.property("ADBE Vector Rect Size").setValue([w, h]);
        if (pos) e.property("ADBE Vector Rect Position").setValue(pos);
        if (round) e.property("ADBE Vector Rect Roundness").setValue(round);
        return e;
    }
    function addPath(g, verts, inT, outT, closed) {
        var s = new Shape();
        s.vertices = verts;
        var a = [], b = [];
        for (var i = 0; i < verts.length; i++) { a.push(inT ? inT[i] : [0, 0]); b.push(outT ? outT[i] : [0, 0]); }
        s.inTangents = a;
        s.outTangents = b;
        s.closed = closed;
        var p = vecs(g).addProperty("ADBE Vector Shape - Group");
        p.property("ADBE Vector Shape").setValue(s);
        return p;
    }
    function addStroke(g, color, width, opacity) {
        var s = vecs(g).addProperty("ADBE Vector Graphic - Stroke");
        s.property("ADBE Vector Stroke Color").setValue(color);
        s.property("ADBE Vector Stroke Width").setValue(width);
        s.property("ADBE Vector Stroke Opacity").setValue(opacity);
        s.property("ADBE Vector Stroke Line Cap").setValue(2);
        s.property("ADBE Vector Stroke Line Join").setValue(2);
        return s;
    }
    function addFill(g, color, opacity) {
        var f = vecs(g).addProperty("ADBE Vector Graphic - Fill");
        f.property("ADBE Vector Fill Color").setValue(color);
        f.property("ADBE Vector Fill Opacity").setValue(opacity);
        return f;
    }
    function addTrim(g, start, end) {
        var t = vecs(g).addProperty("ADBE Vector Filter - Trim");
        t.property("ADBE Vector Trim Start").setValue(start);
        t.property("ADBE Vector Trim End").setValue(end);
        return t;
    }
    function addGlow(layer, threshold, radius, intensity) {
        try {
            var fx = layer.property("ADBE Effect Parade").addProperty("ADBE Glo2");
            fx.property("ADBE Glo2-0002").setValue(threshold);
            fx.property("ADBE Glo2-0003").setValue(radius);
            fx.property("ADBE Glo2-0004").setValue(intensity);
            return fx;
        } catch (e) { log("Glow lỗi trên " + layer.name + ": " + e.toString()); }
        return null;
    }
    function addBlur(layer, amount) {
        try {
            var fx = layer.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2");
            fx.property("ADBE Gaussian Blur 2-0001").setValue(amount);
            fx.property("ADBE Gaussian Blur 2-0003").setValue(0);
            return fx;
        } catch (e) { log("Blur lỗi trên " + layer.name + ": " + e.toString()); }
        return null;
    }
    function newShape(c, name, pos) {
        var L = c.layers.addShape();
        L.name = name;
        tr(L, "ADBE Position").setValue(pos || [0, 0]);
        tr(L, "ADBE Anchor Point").setValue([0, 0]);
        return L;
    }
    // chữ căn giữa; nếu rộng quá maxW thì thu cỡ chữ lại cho vừa
    function addText(comp, name, text, font, size, color, pos, tracking, maxW, strokeColor, strokeW) {
        var L = comp.layers.addText(text);
        L.name = name;
        var tp = L.property("ADBE Text Properties").property("ADBE Text Document");
        function apply(sz) {
            var td = tp.value;
            td.resetCharStyle();
            td.resetParagraphStyle();
            td.font = font;
            td.fontSize = sz;
            td.applyFill = true;
            td.fillColor = color;
            if (strokeColor) {
                td.applyStroke = true;
                td.strokeColor = strokeColor;
                td.strokeWidth = strokeW;
                td.strokeOverFill = false;
            } else td.applyStroke = false;
            td.tracking = tracking || 0;
            td.justification = ParagraphJustification.CENTER_JUSTIFY;
            tp.setValue(td);
        }
        apply(size);
        var r = L.sourceRectAtTime(0, false);
        if (maxW && r.width > maxW) {
            apply(Math.floor(size * maxW / r.width));
            r = L.sourceRectAtTime(0, false);
        }
        tr(L, "ADBE Anchor Point").setValue([r.left + r.width / 2, r.top + r.height / 2]);
        tr(L, "ADBE Position").setValue(pos);
        return L;
    }
    function removeLayersWithPrefix(comp, prefix) {
        for (var i = comp.numLayers; i >= 1; i--) {
            if (comp.layer(i).name.indexOf(prefix) === 0) comp.layer(i).remove();
        }
    }

    // ---------- biểu thức dùng chung ----------
    function popScale(t0, from, peak, base) {
        return "var t0 = " + f3(t0) + ", b = " + base + ";\n" +
            "var s = time < t0 ? " + from + " * b / 100 : (time < t0 + 0.35 ? ease(time, t0, t0 + 0.35, " + from + ", " + peak + ") * b / 100 : ease(time, t0 + 0.35, t0 + 0.7, " + peak + ", 100) * b / 100); [s, s]";
    }
    function fadeIn(t0, d) { return "linear(time, " + f3(t0) + ", " + f3(t0 + d) + ", 0, 100)"; }
    // chữ chạy lên: trượt 60 px từ dưới, mờ dần vào
    function riseIn(L, t0) {
        var p = tr(L, "ADBE Position").value;
        tr(L, "ADBE Position").expression = "var t0 = " + f3(t0) + "; value + [0, time < t0 ? 60 : ease(time, t0, t0 + 0.6, 60, 0)]";
        tr(L, "ADBE Opacity").expression = fadeIn(t0, 0.45);
        var bl = addBlur(L, 0);
        if (bl) bl.property("ADBE Gaussian Blur 2-0001").expression = "var t0 = " + f3(t0) + "; time < t0 ? 14 : ease(time, t0, t0 + 0.5, 14, 0)";
    }
    // ánh kim quét ngang trong track matte của `target` (bản sao ẩn làm matte)
    function addMetalShine(c, target, w, h, t0, period) {
        var M = target.duplicate();
        M.name = target.name + " (matte anh kim)";
        var B = c.layers.addShape(); B.name = target.name + " - anh kim quet";
        var g1 = addGroup(B, "vien trang"); addRect(g1, 150, h * 2.2, [0, 0]); addFill(g1, WHITE, 70);
        var g2 = addGroup(B, "loi vang"); addRect(g2, 60, h * 2.2, [0, 0]); addFill(g2, GOLD, 100);
        tr(B, "ADBE Rotate Z").setValue(20);
        addBlur(B, 18);
        var c0 = tr(target, "ADBE Position").value;
        tr(B, "ADBE Position").expression =
            "var t0 = " + f3(t0) + ", per = " + period + ", d = 0.8;\n" +
            "var u = time < t0 ? -1 : ((time - t0) % per) / d;\n" +
            "[" + c0[0] + " + (u < 0 || u > 1 ? -9999 : (u - 0.5) * " + (w * 1.4) + "), " + c0[1] + "]";
        B.setTrackMatte(M, TrackMatteType.ALPHA);
        M.enabled = false;
        return B;
    }

    // ================= ICON NÉT cho dải line-art (tâm (0,0), cao ~200 px) =================
    function drawIcon(L, kind, color) {
        var g = addGroup(L, kind);
        if (kind === "van phong") {
            addPath(g, [[-50, 95], [-50, -95], [30, -95], [30, 95]], null, null, false);
            addPath(g, [[30, 95], [30, -30], [80, -30], [80, 95]], null, null, false);
            for (var r = 0; r < 6; r++) for (var k = 0; k < 2; k++) addRect(g, 16, 14, [-28 + k * 34, -72 + r * 28]);
            addRect(g, 14, 14, [55, -6]); addRect(g, 14, 14, [55, 26]); addRect(g, 14, 14, [55, 58]);
        } else if (kind === "cua hang") {
            addPath(g, [[-85, -25], [-68, -80], [68, -80], [85, -25]], null, null, false);
            var xs = [-85, -42.5, 0, 42.5, 85], v = [], iT = [], oT = [];
            for (var i = 0; i < xs.length; i++) { v.push([xs[i], -25]); iT.push([0, 28]); oT.push([0, 28]); }
            addPath(g, v, iT, oT, false);
            addPath(g, [[-72, -5], [-72, 95], [72, 95], [72, -5]], null, null, false);
            addPath(g, [[-18, 95], [-18, 30], [18, 30], [18, 95]], null, null, false);
            addRect(g, 30, 26, [-46, 32]); addRect(g, 30, 26, [46, 32]);
        } else if (kind === "nha may") {
            addPath(g, [[-95, 95], [-95, 10], [-50, -25], [-50, 10], [-5, -25], [-5, 10], [40, -25], [40, 10], [55, 10], [55, -95], [80, -95], [80, 95]], null, null, true);
            addRect(g, 20, 20, [-70, 50]); addRect(g, 20, 20, [-28, 50]); addRect(g, 20, 20, [14, 50]);
        } else if (kind === "AI") {
            addRect(g, 130, 130, [0, 0], 16);
            addRect(g, 84, 84, [0, 0], 8);
            for (var p = -1; p <= 1; p++) {
                addPath(g, [[p * 34, -65], [p * 34, -92]], null, null, false);
                addPath(g, [[p * 34, 65], [p * 34, 92]], null, null, false);
                addPath(g, [[-65, p * 34], [-92, p * 34]], null, null, false);
                addPath(g, [[65, p * 34], [92, p * 34]], null, null, false);
            }
            // chữ "AI" bằng nét
            addPath(g, [[-30, 22], [-16, -22], [-2, 22]], null, null, false);
            addPath(g, [[-24, 6], [-8, 6]], null, null, false);
            addPath(g, [[20, -22], [20, 22]], null, null, false);
            addPath(g, [[10, -22], [30, -22]], null, null, false);
            addPath(g, [[10, 22], [30, 22]], null, null, false);
        } else {   // bieu do
            addPath(g, [[-95, -95], [-95, 95], [95, 95]], null, null, false);
            var hs = [50, 85, 70, 125];
            for (var b = 0; b < hs.length; b++) addRect(g, 26, hs[b], [-60 + b * 42, 95 - hs[b] / 2 - 6]);
            addPath(g, [[-75, 20], [-30, -20], [5, 0], [70, -70]], null, null, false);
            addPath(g, [[45, -72], [72, -72], [72, -45]], null, null, false);
        }
        addStroke(g, color, 6, 100);
        return g;
    }

    // ================= PRECOMP STT 5 MÀN CHÍNH =================
    function buildMainSeg(pre, stt4Main, bdx, FONT_B, FONT_S) {
        var c = proj.items.addComp("STT5 reveal logo - LED chinh", MAIN_W, MAIN_H, 1, SEG, FPS);
        c.parentFolder = pre;

        // quầng + tia sáng sau logo
        var halo = newShape(c, "quang sau logo", LOGO_C);
        var hg = addGroup(halo, "quang"); addEllipse(hg, 900); addFill(hg, VIOLET, 45);
        tr(halo, "ADBE Scale").expression = "var s = time < " + T_BURST + " ? 0 : ease(time, " + T_BURST + ", " + (T_BURST + 0.8) + ", 30, 100) * [1.5, 0.75]; s";
        tr(halo, "ADBE Opacity").expression = "time < " + T_BURST + " ? 0 : 70 + 15 * Math.sin((time - " + T_BURST + ") * 2)";
        addBlur(halo, 140);
        halo.blendingMode = BlendingMode.ADD;

        var rays = newShape(c, "tia sang sau logo", LOGO_C);
        for (var k = 0; k < 28; k++) {
            var ang = k * Math.PI / 14, r1 = (k % 2) ? 900 : 1300;
            var rg = addGroup(rays, "tia " + (k + 1));
            addPath(rg, [[Math.cos(ang) * 200, Math.sin(ang) * 200], [Math.cos(ang) * r1, Math.sin(ang) * r1]], null, null, false);
            addStroke(rg, ICE, (k % 2) ? 3 : 6, 100);
        }
        tr(rays, "ADBE Rotate Z").expression = "time * 6";
        tr(rays, "ADBE Opacity").expression = "time < " + T_BURST + " ? 0 : linear(time, " + T_BURST + ", " + (T_BURST + 0.25) + ", 0, 90) - linear(time, " + (T_BURST + 0.25) + ", " + (T_BURST + 1.5) + ", 0, 65)";
        rays.blendingMode = BlendingMode.ADD;
        addBlur(rays, 4);

        // mạng lưới STT 4 thu về tâm (khung cuối của STT 4 đứng hình, co về lõi)
        var N = c.layers.add(stt4Main);
        N.name = "mang luoi STT4 thu ve tam";
        N.timeRemapEnabled = true;
        N.property("ADBE Time Remapping").expression = "Math.min(4.96 + time, 4.96)";
        tr(N, "ADBE Anchor Point").setValue(CORE);
        tr(N, "ADBE Position").setValue(CORE);
        tr(N, "ADBE Scale").expression = "var s = ease(time, 0, 0.8, 100, 2); [s, s]";
        tr(N, "ADBE Opacity").expression = "linear(time, 0.5, 0.85, 100, 0)";
        N.outPoint = 1;
        try {
            var rb = N.property("ADBE Effect Parade").addProperty("CC Radial Fast Blur");
            rb.property(1).setValue(CORE);
            rb.property(2).expression = "ease(time, 0, 0.7, 0, 85)";
        } catch (e) { log("Không thêm được CC Radial Fast Blur: " + e.toString()); }

        // hạt bị hút về tâm
        for (var p = 0; p < 50; p++) {
            var D = newShape(c, "hat thu ve " + (p + 1));
            var dg = addGroup(D, "hat"); addEllipse(dg, 6 + (p % 4) * 3); addFill(dg, (p % 3) ? ICE : WHITE, 100);
            var head = "seedRandom(index, true);\nvar a = random(0, 2 * Math.PI), R0 = random(700, 1800), d = random(0.45, 0.8);\n" +
                "var u = Math.min(time / d, 1);\n";
            tr(D, "ADBE Position").expression = head +
                "var r = R0 * Math.pow(1 - u, 2);\n[" + CORE[0] + " + Math.cos(a + u) * r, " + CORE[1] + " + Math.sin(a + u) * r * 0.55]";
            tr(D, "ADBE Opacity").expression = head + "u >= 1 ? 0 : 100 * Math.min(u / 0.1, 1)";
            D.blendingMode = BlendingMode.ADD;
            D.outPoint = 1;
        }

        // quả cầu sáng bay từ tâm lên logo rồi nổ
        var orb = newShape(c, "cau sang len logo");
        var og = addGroup(orb, "cau"); addEllipse(og, 120); addFill(og, WHITE, 100);
        tr(orb, "ADBE Position").expression =
            "var u = ease(time, 0.7, " + T_BURST + ", 0, 1); [" + CORE[0] + ", " + CORE[1] + " + (" + (LOGO_C[1] - CORE[1]) + ") * u]";
        tr(orb, "ADBE Scale").expression = "var s = time < 0.6 ? ease(time, 0.3, 0.6, 0, 100) : (time < " + T_BURST + " ? 100 : ease(time, " + T_BURST + ", " + (T_BURST + 0.25) + ", 260, 0)); [s, s]";
        orb.blendingMode = BlendingMode.ADD;
        addBlur(orb, 12);
        addGlow(orb, 10, 80, 3.0);

        for (var w = 0; w < 2; w++) {
            var S = newShape(c, "song no logo " + (w + 1), LOGO_C);
            var sg = addGroup(S, "song"); addEllipse(sg, 400); addStroke(sg, w ? ICE : WHITE, w ? 10 : 22, 100);
            var t0 = T_BURST + w * 0.12;
            tr(S, "ADBE Scale").expression = "var s = time < " + f3(t0) + " ? 0 : ease(time, " + f3(t0) + ", " + f3(t0 + 1.0) + ", 40, " + (w ? 900 : 650) + "); [s, s * 0.8]";
            tr(S, "ADBE Opacity").expression = "time < " + f3(t0) + " ? 0 : linear(time, " + f3(t0) + ", " + f3(t0 + 1.0) + ", 100, 0)";
            S.blendingMode = BlendingMode.ADD;
            addGlow(S, 20, 30, 1.6);
        }

        // logo BDX
        var LG = c.layers.add(bdx);
        LG.name = "logo BDX";
        tr(LG, "ADBE Position").setValue(LOGO_C);
        var base = 72;
        tr(LG, "ADBE Scale").expression = popScale(T_BURST, 60, 106, base);
        tr(LG, "ADBE Opacity").expression = fadeIn(T_BURST, 0.3);
        var lgGlow = addGlow(LG, 50, 30, 1.0);
        if (lgGlow) lgGlow.property("ADBE Glo2-0004").expression = "var t0 = " + T_BURST + "; time < t0 ? 0 : 0.5 + 1.8 * Math.exp(-3 * (time - t0))";
        addMetalShine(c, LG, bdx.width * base / 100, bdx.height * base / 100, T_SHINE, 3);

        // chữ: CHÍNH THỨC RA MẮT / tên cổng / website
        var y1 = 520, y2 = 632, y3 = 738;
        var T1 = addText(c, "chu CHINH THUC RA MAT", "CHÍNH THỨC RA MẮT", FONT_B, 84, ICE, [1664, y1], 120, 1600);
        riseIn(T1, 1.7);
        addGlow(T1, 50, 16, 1.0);
        var T2 = addText(c, "chu TEN CONG", "CỔNG HỖ TRỢ CHUYỂN ĐỔI SỐ DOANH NGHIỆP", FONT_B, 104, WHITE, [1664, y2], 10, 2900, CYAN, 3);
        riseIn(T2, 2.0);
        addGlow(T2, 60, 18, 0.9);
        addMetalShine(c, T2, 2700, 120, 2.9, 3);
        var T3 = addText(c, "chu WEBSITE", "bdx.gov.vn", FONT_S, 66, CYAN, [1664, y3], 160, 1200);
        riseIn(T3, 2.3);
        addGlow(T3, 40, 14, 1.2);

        // hai vạch hai bên dòng CHÍNH THỨC RA MẮT, vẽ từ trong ra
        var half = T1.sourceRectAtTime(0, false).width / 2 + 40;
        var deco = newShape(c, "vach hai ben chu");
        for (var sd = -1; sd <= 1; sd += 2) {
            var dg2 = addGroup(deco, sd < 0 ? "trai" : "phai");
            addPath(dg2, [[1664 + sd * half, y1], [1664 + sd * (half + 420), y1]], null, null, false);
            addStroke(dg2, CYAN, 4, 100);
            addTrim(dg2, 0, 0).property("ADBE Vector Trim End").expression = "ease(time, 1.9, 2.6, 0, 100)";
            var dot = addGroup(deco, "cham " + (sd < 0 ? "trai" : "phai"));
            addEllipse(dot, 14, [1664 + sd * half, y1]); addFill(dot, WHITE, 100);
            gtr(dot, "ADBE Vector Group Opacity").expression = fadeIn(1.9, 0.3);
        }
        deco.blendingMode = BlendingMode.ADD;
        addGlow(deco, 20, 12, 1.4);

        // nửa dưới: dải line-art phát sáng (có bị người che cũng không sao)
        var kinds = ["nha may", "cua hang", "van phong", "bieu do", "AI", "bieu do", "van phong", "cua hang", "nha may"];
        var baseY = 1290, step = 362;
        var ground = newShape(c, "duong nen line-art");
        for (var gs = -1; gs <= 1; gs += 2) {
            var gg = addGroup(ground, gs < 0 ? "trai" : "phai");
            addPath(gg, [[1664, baseY], [gs < 0 ? 40 : MAIN_W - 40, baseY]], null, null, false);
            addStroke(gg, VIOLET, 5, 100);
            addTrim(gg, 0, 0).property("ADBE Vector Trim End").expression = "ease(time, 1.8, 2.8, 0, 100)";
        }
        ground.blendingMode = BlendingMode.ADD;
        addGlow(ground, 20, 16, 1.4);
        for (var i = 0; i < kinds.length; i++) {
            var cx = 1664 + (i - 4) * step, dist = Math.abs(i - 4);
            var IL = newShape(c, "line-art " + (i + 1) + " " + kinds[i], [cx, baseY - 105]);
            var ig = drawIcon(IL, kinds[i], (i % 2) ? CYAN : PINK);
            var ti = 2.0 + dist * 0.22;
            addTrim(ig, 0, 0).property("ADBE Vector Trim End").expression = "ease(time, " + f3(ti) + ", " + f3(ti + 0.6) + ", 0, 100)";
            tr(IL, "ADBE Opacity").expression = "var t0 = " + f3(ti) + "; time < t0 ? 0 : 75 + 25 * Math.sin((time - t0) * 2.2 + " + i + ")";
            IL.blendingMode = BlendingMode.ADD;
            addGlow(IL, 20, 18, 1.5);
        }

        // hạt sáng bay lên, giữ không khí tới hết
        for (var q = 0; q < 40; q++) {
            var R = newShape(c, "hat bay len " + (q + 1));
            var rg2 = addGroup(R, "hat"); addEllipse(rg2, 5 + (q % 3) * 3); addFill(rg2, (q % 2) ? GOLD : ICE, 100);
            var hd = "seedRandom(index, true);\nvar x = random(0, " + MAIN_W + "), sp = random(60, 160), ph = random(0, 1);\n" +
                "var y = " + MAIN_H + " - ((ph * " + MAIN_H + " + time * sp) % " + MAIN_H + ");\n";
            tr(R, "ADBE Position").expression = hd + "[x + 20 * Math.sin(time + ph * 6), y]";
            tr(R, "ADBE Opacity").expression = hd + "time < " + T_BURST + " ? 0 : 70 * Math.min((time - " + T_BURST + ") / 0.6, 1)";
            R.blendingMode = BlendingMode.ADD;
        }
        return c;
    }

    // ================= PRECOMP STT 5 MÀN PHỤ (mỗi bên một comp vì có chữ, không lật được) =================
    function buildSideSeg(pre, stt4Side, bdx, bo, FONT_B, mirror) {
        var c = proj.items.addComp("STT5 reveal logo - LED phu " + (mirror ? "PHAI" : "TRAI"), SIDE_W, SIDE_H, 1, SEG, FPS);
        c.parentFolder = pre;
        var inner = mirror ? [0, 700] : [SIDE_W, 700];

        var halo = newShape(c, "quang", [600, 640]);
        var hg = addGroup(halo, "quang"); addEllipse(hg, 900); addFill(hg, VIOLET, 40);
        tr(halo, "ADBE Opacity").expression = "time < " + T_BURST + " ? 0 : linear(time, " + T_BURST + ", " + (T_BURST + 0.6) + ", 0, 80)";
        addBlur(halo, 150);
        halo.blendingMode = BlendingMode.ADD;

        // STT 4 màn phụ đứng hình rồi thu về mép trong (phía màn chính)
        var N = c.layers.add(stt4Side);
        N.name = "STT4 man phu thu ve";
        N.timeRemapEnabled = true;
        N.property("ADBE Time Remapping").expression = "4.96";
        tr(N, "ADBE Anchor Point").setValue([SIDE_W, 700]);
        tr(N, "ADBE Position").setValue(inner);
        tr(N, "ADBE Scale").expression = "var s = ease(time, 0, 0.8, 100, 2); [" + (mirror ? "-s" : "s") + ", s]";
        tr(N, "ADBE Opacity").expression = "linear(time, 0.45, 0.8, 100, 0)";
        N.blendingMode = BlendingMode.ADD;
        N.outPoint = 1;

        // chớp nổ cùng lúc với màn chính
        var S = newShape(c, "song no", [600, 640]);
        var sg = addGroup(S, "song"); addEllipse(sg, 300); addStroke(sg, WHITE, 18, 100);
        tr(S, "ADBE Scale").expression = "var s = time < " + T_BURST + " ? 0 : ease(time, " + T_BURST + ", " + (T_BURST + 0.9) + ", 30, 500); [s, s]";
        tr(S, "ADBE Opacity").expression = "time < " + T_BURST + " ? 0 : linear(time, " + T_BURST + ", " + (T_BURST + 0.9) + ", 100, 0)";
        S.blendingMode = BlendingMode.ADD;
        addGlow(S, 20, 30, 1.6);

        // hai logo: Bộ KH&CN (trái) + BDX (phải)
        var boH = 230, bdxW = 480;
        var boS = boH / bo.height * 100, bdxS = bdxW / bdx.width * 100;
        var gap = 60, total = boH * bo.width / bo.height + gap + bdxW;
        var x0 = 600 - total / 2;
        var LB = c.layers.add(bo); LB.name = "logo Bo KH&CN";
        tr(LB, "ADBE Position").setValue([x0 + boH * bo.width / bo.height / 2, 270]);
        tr(LB, "ADBE Scale").expression = popScale(T_BURST + 0.1, 60, 108, boS);
        tr(LB, "ADBE Opacity").expression = fadeIn(T_BURST + 0.1, 0.3);
        var LD = c.layers.add(bdx); LD.name = "logo BDX";
        tr(LD, "ADBE Position").setValue([x0 + total - bdxW / 2, 270]);
        tr(LD, "ADBE Scale").expression = popScale(T_BURST + 0.25, 60, 108, bdxS);
        tr(LD, "ADBE Opacity").expression = fadeIn(T_BURST + 0.25, 0.3);
        addGlow(LD, 50, 20, 0.8);
        addMetalShine(c, LD, bdxW, bdx.height * bdxS / 100, T_SHINE + 0.2, 3);

        // vạch ngăn
        var sep = newShape(c, "vach ngan");
        var gsep = addGroup(sep, "vach");
        addPath(gsep, [[160, 470], [1040, 470]], null, null, false);
        addStroke(gsep, CYAN, 4, 100);
        var tsep = addTrim(gsep, 50, 50);
        tsep.property("ADBE Vector Trim Start").expression = "ease(time, 1.5, 2.1, 50, 0)";
        tsep.property("ADBE Vector Trim End").expression = "ease(time, 1.5, 2.1, 50, 100)";
        sep.blendingMode = BlendingMode.ADD;
        addGlow(sep, 20, 12, 1.4);

        // CHÍNH THỨC RA MẮT cỡ lớn
        var A = addText(c, "chu CHINH THUC", "CHÍNH THỨC", FONT_B, 170, WHITE, [600, 650], 0, 1060, CYAN, 4);
        riseIn(A, 1.6);
        addGlow(A, 55, 24, 1.1);
        addMetalShine(c, A, 1060, 200, 2.6, 3);
        var B = addText(c, "chu RA MAT", "RA MẮT", FONT_B, 230, WHITE, [600, 885], 0, 1060, CYAN, 5);
        riseIn(B, 1.9);
        addGlow(B, 55, 28, 1.1);
        addMetalShine(c, B, 900, 260, 2.75, 3);
        return c;
    }

    app.beginUndoGroup("Dung STT5 reveal logo BDX");
    try {
        if (!proj) throw new Error("Chưa mở project");
        if (!proj.file) throw new Error("Project chưa được lưu (cần đường dẫn để tìm logo)");
        var main = findItem("VIDEO CHINH - LED chinh 3328x1536", "Composition");
        var left = findItem(LEFT_NAME, "Composition");
        var right = findItem(RIGHT_NAME, "Composition");
        var root = findItem("VIDEO CHINH", "Folder");
        var stt4Main = findItem("STT4 lan toa - LED chinh", "Composition");
        var stt4Side = findItem("STT4 lan toa - LED phu (huong trai)", "Composition");
        if (!main || !left || !right || !root) throw new Error("Chưa có video chính đủ 3 màn: chạy các script STT 2, 3 trước");
        if (!stt4Main || !stt4Side) throw new Error("Chưa có STT 4: chạy dung_lan_toa.jsx trước");
        var bdx = getFootage(BDX_FILE);
        var bo = getFootage(BO_FILE);
        var FONT_B = fontPS("Be Vietnam", "ExtraBold", fontPS("Be Vietnam Pro", "ExtraBold", "Arial-BoldMT"));
        var FONT_S = fontPS("Be Vietnam", "SemiBold", fontPS("Be Vietnam Pro", "SemiBold", "Arial-BoldMT"));
        log("Font: " + FONT_B + " / " + FONT_S + " | logo BDX " + bdx.width + "x" + bdx.height + ", Bộ " + bo.width + "x" + bo.height);

        var oldPre = findItem("_precomp STT5", "Folder");
        if (oldPre) { oldPre.remove(); log("Đã xóa precomp STT 5 cũ."); }
        var pre = proj.items.addFolder("_precomp STT5");
        pre.parentFolder = root;

        var segMain = buildMainSeg(pre, stt4Main, bdx, FONT_B, FONT_S);
        var segL = buildSideSeg(pre, stt4Side, bdx, bo, FONT_B, false);
        var segR = buildSideSeg(pre, stt4Side, bdx, bo, FONT_B, true);

        function placeSeg(comp, seg) {
            removeLayersWithPrefix(comp, "STT5");
            var S = comp.layers.add(seg);
            S.name = "STT5 - reveal logo (00:14-00:20)";
            S.startTime = SEG_START;
            S.outPoint = SEG_START + SEG;
            S.blendingMode = BlendingMode.NORMAL;
            for (var i = 1; i <= comp.numLayers; i++) {
                if (comp.layer(i).name.indexOf("HUONG DAN") === 0) comp.layer(i).moveToBeginning();
            }
        }
        placeSeg(main, segMain);
        placeSeg(left, segL);
        placeSeg(right, segR);

        log("Xong STT 5. " + segMain.name + " (" + segMain.numLayers + " layer) | " + segL.name + " / " + segR.name + " (" + segL.numLayers + " layer)");
    } catch (e) {
        log("LỖI: " + e.toString() + (e.line ? " (dòng " + e.line + ")" : ""));
    }
    app.endUndoGroup();
    writeLog();
})();
