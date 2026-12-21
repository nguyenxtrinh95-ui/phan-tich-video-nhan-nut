// Dựng VIDEO CHỜ (loop 15 s) cho lễ ra mắt BDX - bản 6 người bấm. Bản 2: hiệu ứng bắt mắt.
// Theo kịch bản "KB_Video bấm nút_Ra mắt BDX" - tab V2_Bấm nút 6 người, STT 1.
// File phải lưu UTF-8 CÓ BOM, nếu không ExtendScript đọc sai chữ tiếng Việt.
// Chạy lại được: script xóa thư mục "VIDEO CHO" cũ (chỉ thư mục do script tạo) rồi dựng lại.
// Log ghi vào build_log.txt cạnh file script.
(function () {
    var LOG = [];
    function log(s) { LOG.push(s); }
    var LOG_FILE = new File(new File($.fileName).parent.fsName + "/build_log.txt");
    $.evalFile(new File(new File($.fileName).parent.fsName + "/bo_tri_nut.jsx"));
    var BT = BO_TRI_NUT;                  // bố cục vòng nút: 6 vòng (mặc định) hoặc 5 vòng (project "5nut")
    function writeLog() {
        LOG_FILE.encoding = "UTF-8";
        LOG_FILE.open("w"); LOG_FILE.write(LOG.join("\n")); LOG_FILE.close();
    }

    var FPS = 30, DUR = 15;               // 450 khung; mọi chu kỳ chia hết 15 s => loop liền mạch
    var MAIN_W = 3328, MAIN_H = 1536, SIDE_W = 1200, SIDE_H = 1536;
    var CHASE = 5;                        // sóng sáng chạy qua 6 vòng mỗi 5 s (3 lần / loop)

    var CYAN = [0.25, 0.85, 1.0], VIOLET = [0.62, 0.42, 1.0], WHITE = [1, 1, 1],
        PINK = [0.88, 0.45, 1.0], ICE = [0.6, 0.92, 1.0];

    var proj = app.project;

    // ---------- tiện ích ----------
    function findItem(name, type) {
        for (var i = 1; i <= proj.numItems; i++) {
            var it = proj.item(i);
            if (it.name === name && (!type || it.typeName === type)) return it;
        }
        return null;
    }
    function fontPS(family, style, fallback) {
        try {
            var arr = app.fonts.getFontsByFamilyNameAndStyleName(family, style);
            if (arr && arr.length) return arr[0].postScriptName;
        } catch (e) {}
        return fallback;
    }
    function tr(layer, name) { return layer.property("ADBE Transform Group").property(name); }
    function addGroup(layer, name) {
        var g = layer.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
        g.name = name;
        return g;
    }
    function vecs(g) { return g.property("ADBE Vectors Group"); }
    function addEllipse(g, d) {
        var e = vecs(g).addProperty("ADBE Vector Shape - Ellipse");
        e.property("ADBE Vector Ellipse Size").setValue([d, d]);
        return e;
    }
    function addRect(g, w, h, r) {
        var e = vecs(g).addProperty("ADBE Vector Shape - Rect");
        e.property("ADBE Vector Rect Size").setValue([w, h]);
        if (r) e.property("ADBE Vector Rect Roundness").setValue(r);
        return e;
    }
    function addPath(g, verts, inT, outT, closed) {
        var s = new Shape();
        s.vertices = verts;
        s.inTangents = inT || [];
        s.outTangents = outT || [];
        if (!inT) { for (var i = 0; i < verts.length; i++) { s.inTangents.push([0, 0]); s.outTangents.push([0, 0]); } }
        s.closed = closed;
        var p = vecs(g).addProperty("ADBE Vector Shape - Group");
        p.property("ADBE Vector Shape").setValue(s);
        return p;
    }
    function addStroke(g, color, width, opacity, dash, gap) {
        var s = vecs(g).addProperty("ADBE Vector Graphic - Stroke");
        s.property("ADBE Vector Stroke Color").setValue(color);
        s.property("ADBE Vector Stroke Width").setValue(width);
        s.property("ADBE Vector Stroke Opacity").setValue(opacity);
        s.property("ADBE Vector Stroke Line Cap").setValue(2);
        if (dash) {
            var ds = s.property("ADBE Vector Stroke Dashes");
            ds.addProperty("ADBE Vector Stroke Dash 1").setValue(dash);
            ds.addProperty("ADBE Vector Stroke Gap 1").setValue(gap);
        }
        return s;
    }
    // Cho nét đứt chạy. Khi thêm dash bằng script, Offset vẫn bị ẩn cho tới khi được
    // addProperty tường minh. Lỗi thì ghi log và bỏ qua hiệu ứng này.
    function flowDash(layer, groupName, expr) {
        try {
            var ds = layer.property("ADBE Root Vectors Group").property(groupName)
                .property("ADBE Vectors Group").property("ADBE Vector Graphic - Stroke")
                .property("ADBE Vector Stroke Dashes");
            var off = ds.canAddProperty("ADBE Vector Stroke Offset")
                ? ds.addProperty("ADBE Vector Stroke Offset")
                : ds.property("ADBE Vector Stroke Offset");
            off.expression = expr;
        } catch (e) { log("Không cho nét đứt chạy được trên " + layer.name + "/" + groupName + ": " + e.toString()); }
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
            fx.property("ADBE Glo2-0002").setValue(threshold); // Glow Threshold (%)
            fx.property("ADBE Glo2-0003").setValue(radius);    // Glow Radius
            fx.property("ADBE Glo2-0004").setValue(intensity); // Glow Intensity
            return fx;
        } catch (e) { log("Glow lỗi trên " + layer.name + ": " + e.toString()); }
        return null;
    }
    function addBlur(layer, amount) {
        try {
            var fx = layer.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2");
            fx.property("ADBE Gaussian Blur 2-0001").setValue(amount);
            fx.property("ADBE Gaussian Blur 2-0003").setValue(0); // tắt Repeat Edge Pixels: không cắt vệt mờ theo biên layer
        } catch (e) { log("Blur lỗi trên " + layer.name + ": " + e.toString()); }
    }
    function addText(comp, name, text, font, size, color, pos, tracking, maxW, leading) {
        var L = comp.layers.addText(text);
        L.name = name;
        var tp = L.property("ADBE Text Properties").property("ADBE Text Document");
        var td = tp.value;
        td.resetCharStyle();
        td.resetParagraphStyle();
        td.font = font;
        td.fontSize = size;
        td.applyFill = true;
        td.fillColor = color;
        td.applyStroke = false;
        td.tracking = tracking || 0;
        td.justification = ParagraphJustification.CENTER_JUSTIFY;
        if (leading) { td.autoLeading = false; td.leading = leading; }
        tp.setValue(td);
        // canh tâm theo khối chữ thật, rồi thu nhỏ nếu vượt bề ngang cho phép
        var r = L.sourceRectAtTime(0, false);
        tr(L, "ADBE Anchor Point").setValue([r.left + r.width / 2, r.top + r.height / 2]);
        tr(L, "ADBE Position").setValue(pos);
        var sc = 100;
        if (maxW && r.width > maxW) {
            sc = 100 * maxW / r.width;
            tr(L, "ADBE Scale").setValue([sc, sc]);
            log(name + ": thu nhỏ còn " + sc.toFixed(1) + "% để vừa " + maxW + " px");
        }
        return L;
    }
    // Vệt sáng lướt qua chữ: bản sao chữ làm matte, dải màu chạy ngang mỗi `period` giây.
    // Dùng chế độ Normal (không phải Add): Add lên chữ trắng thì không thấy gì.
    function addShine(comp, textLayer, period, phase, color, peak) {
        if (peak === undefined) peak = 90;
        var rr = textLayer.sourceRectAtTime(0, false);
        var k = tr(textLayer, "ADBE Scale").value[0] / 100;
        var w = rr.width * k, h = rr.height * k;
        var p = tr(textLayer, "ADBE Position").value;
        var matte = textLayer.duplicate();
        matte.name = textLayer.name + " (matte vet sang)";
        var fxp = matte.property("ADBE Effect Parade");
        while (fxp.numProperties > 0) fxp.property(1).remove();
        var S = comp.layers.addShape();
        S.name = textLayer.name + " - vet sang";
        var g = addGroup(S, "dai sang");
        addRect(g, Math.max(160, h * 1.6), h * 3, 0);
        addFill(g, color, 100);
        tr(S, "ADBE Rotate Z").setValue(22);
        addBlur(S, 16);
        S.moveBefore(matte);
        var x0 = p[0] - w / 2 - 300, x1 = p[0] + w / 2 + 300;
        tr(S, "ADBE Position").expression =
            "var P = " + period + ", T = 1.6;\n" +
            "var t = ((time - " + phase + ") % P + P) % P;\n" +
            "var u = Math.min(t / T, 1);\n" +
            "[" + x0 + " + u * " + (x1 - x0) + ", " + p[1] + "]";
        tr(S, "ADBE Opacity").expression =
            "var P = " + period + ", T = 1.6; var t = ((time - " + phase + ") % P + P) % P; t < T ? " + peak + " : 0";
        try {
            S.setTrackMatte(matte, TrackMatteType.ALPHA);
            matte.enabled = false;
        } catch (e) {
            log("setTrackMatte lỗi (" + e.toString() + "), bỏ vệt sáng trên " + textLayer.name);
            S.remove(); matte.remove();
        }
    }

    // ---------- logo thật (màn phụ) ----------
    var BDX_FILE = "bdx-logo-white.png";                          // 938x475, chữ trắng
    var BO_FILE = "Logo_Bộ_Khoa_học_và_Công_nghệ_năm_2025.png";   // 670x670, huy hiệu tròn
    var LOGO_Y = 240, BO_H = 220, BDX_W = 480, LOGO_GAP = 56;
    function getFootage(fileName) {
        var it = findItem(fileName, "Footage");
        if (it) return it;
        var f = new File(proj.file.parent.fsName + "/" + fileName);
        if (!f.exists) throw new Error("Không thấy file logo " + f.fsName);
        it = proj.importFile(new ImportOptions(f));
        log("Đã import " + fileName);
        return it;
    }
    function placeLogos(side) {
        var bo = getFootage(BO_FILE), bdx = getFootage(BDX_FILE);
        var sBo = BO_H / bo.height * 100, sBdx = BDX_W / bdx.width * 100;
        var wBo = bo.width * sBo / 100;
        var x0 = SIDE_W / 2 - (wBo + LOGO_GAP + BDX_W) / 2;
        var lBo = side.layers.add(bo); lBo.name = "LOGO BO KH&CN";
        tr(lBo, "ADBE Scale").setValue([sBo, sBo]);
        tr(lBo, "ADBE Position").setValue([x0 + wBo / 2, LOGO_Y]);
        lBo.outPoint = DUR;
        var lBdx = side.layers.add(bdx); lBdx.name = "LOGO BDX";
        tr(lBdx, "ADBE Scale").setValue([sBdx, sBdx]);
        tr(lBdx, "ADBE Position").setValue([x0 + wBo + LOGO_GAP + BDX_W / 2, LOGO_Y]);
        lBdx.outPoint = DUR;
        addGlow(lBdx, 70, 18, 0.45);
        // vệt sáng lướt qua 2 logo, chu kỳ CHASE (chia hết 15 s => loop liền)
        // không chạy vệt sáng trên huy hiệu Bộ: dải sáng phủ trắng cả logo tròn, mất màu
        addShine(side, lBdx, CHASE, 1.2, WHITE, 70);
        log("Logo: Bộ " + Math.round(wBo) + "x" + BO_H + " tại x " + Math.round(x0 + wBo / 2) +
            ", BDX " + BDX_W + "x" + Math.round(bdx.height * sBdx / 100) + " tại x " + Math.round(x0 + wBo + LOGO_GAP + BDX_W / 2) + ", y " + LOGO_Y);
        return [lBo, lBdx];
    }

    // ---------- biểu thức lặp đúng 15 s ----------
    function exprMover(dirX, dirY, distX, distY) {
        return [
            "seedRandom(index, true);",
            "var L = " + DUR + ", W = thisComp.width, H = thisComp.height;",
            "var x0 = random(0, W), y0 = random(0, H);",
            "var k = Math.floor(random(1, 3));",
            "var ph = random(0, 1), sw = random(8, 30), n = Math.floor(random(1, 4));",
            "var x = x0 + " + dirX + " * time * (" + distX + ") * k / L;",
            "var y = y0 + " + dirY + " * time * (" + distY + ") * k / L;",
            "x = ((x % W) + W) % W; y = ((y % H) + H) % H;",
            (dirX === 0 ? "x += sw * Math.sin(2 * Math.PI * (time * n / L + ph));" : ""),
            "[x, y]"
        ].join("\n");
    }
    var EXPR_TWINKLE = [
        "seedRandom(index, true);",
        "var b = random(35, 95), n = Math.floor(random(1, 6)), ph = random(0, 1);",
        "b * (0.55 + 0.45 * Math.sin(2 * Math.PI * (time * n / " + DUR + " + ph)))"
    ].join("\n");
    // bokeh: lơ lửng quanh vị trí gốc (dao động 1 hoặc 2 chu kỳ / 15 s)
    var EXPR_BOKEH_POS = [
        "seedRandom(index, true);",
        "var L = " + DUR + ", W = thisComp.width, H = thisComp.height;",
        "var x0 = random(0, W), y0 = random(H * 0.22, H * 0.75);",
        "var ax = random(30, 120), ay = random(40, 140), n = Math.floor(random(1, 3)), ph = random(0, 1);",
        "[x0 + ax * Math.sin(2 * Math.PI * (time * n / L + ph)), y0 + ay * Math.cos(2 * Math.PI * (time * n / L + ph))]"
    ].join("\n");
    var EXPR_BOKEH_OP = [
        "seedRandom(index, true);",
        "var b = random(6, 22), n = Math.floor(random(1, 4)), ph = random(0, 1);",
        "b * (0.5 + 0.5 * Math.sin(2 * Math.PI * (time * n / " + DUR + " + ph)))"
    ].join("\n");
    // nhịp sóng sáng cho vòng thứ r (0..5): b = 0..1..0 trong 0,7 s
    function chaseExpr(r, body) {
        return "var P = " + CHASE + ", D = 0.2, r = " + r + ";\n" +
            "var t = ((time - 0.3 - r * D) % P + P) % P;\n" +
            "var b = t < 0.7 ? Math.sin(Math.PI * t / 0.7) : 0;\n" + body;
    }

    function makeParticles(comp, count, dirY, sizeMin, sizeMax) {
        for (var i = 0; i < count; i++) {
            var L = comp.layers.addShape();
            L.name = "hat " + (i + 1);
            var g = addGroup(L, "cham");
            addEllipse(g, sizeMin + Math.random() * (sizeMax - sizeMin));
            addFill(g, (i % 3 === 0) ? CYAN : ((i % 3 === 1) ? WHITE : PINK), 100);
            tr(L, "ADBE Position").expression = exprMover(0, dirY, 0, "H");
            tr(L, "ADBE Opacity").expression = EXPR_TWINKLE;
        }
    }
    function makeBokeh(comp, count, dMin, dMax) {
        for (var i = 0; i < count; i++) {
            var L = comp.layers.addShape();
            L.name = "bokeh " + (i + 1);
            var g = addGroup(L, "dom");
            addEllipse(g, dMin + Math.random() * (dMax - dMin));
            addFill(g, (i % 2) ? VIOLET : CYAN, 100);
            addStroke(g, WHITE, 2, 60, 0, 0);
            addBlur(L, 4 + Math.random() * 10);
            tr(L, "ADBE Position").expression = EXPR_BOKEH_POS;
            tr(L, "ADBE Opacity").expression = EXPR_BOKEH_OP;
        }
    }
    // chùm đèn sân khấu chiếu từ trên xuống, lắc nhẹ
    function makeBeams(comp, xs, length, spread, opacity) {
        for (var i = 0; i < xs.length; i++) {
            var B = comp.layers.addShape();
            B.name = "chum den " + (i + 1);
            var g = addGroup(B, "chum");
            addPath(g, [[0, 0], [-spread / 2, length], [spread / 2, length]], null, null, true);
            addFill(g, (i % 2) ? VIOLET : ICE, opacity);
            addBlur(B, 40);
            B.blendingMode = BlendingMode.ADD;
            tr(B, "ADBE Position").setValue([xs[i], -40]);
            var base = (xs[i] - comp.width / 2) / comp.width * -30;
            tr(B, "ADBE Rotate Z").expression = base.toFixed(2) + " + 7 * Math.sin(2 * Math.PI * (time * " + ((i % 2) + 1) + " / " + DUR + " + " + (i * 0.17).toFixed(2) + "))";
            tr(B, "ADBE Opacity").expression = "70 + 30 * Math.sin(2 * Math.PI * (time * 3 / " + DUR + " + " + (i * 0.23).toFixed(2) + "))";
        }
    }
    // vệt sáng quét trên lưới sàn
    function makeFloorScan(comp, y0, passes, count) {
        for (var s = 0; s < count; s++) {
            var sc = comp.layers.addShape(); sc.name = "vet quet luoi " + (s + 1);
            var g = addGroup(sc, "vet"); addRect(g, comp.width, 6, 0); addFill(g, [0.75, 0.6, 1], 100);
            addBlur(sc, 10);
            sc.blendingMode = BlendingMode.ADD;
            var ph = (s / count).toFixed(3);
            tr(sc, "ADBE Position").expression =
                "var p = (time * " + passes + " / " + DUR + " + " + ph + ") % 1; [thisComp.width / 2, " + y0 + " + p * p * (thisComp.height - " + y0 + ")]";
            tr(sc, "ADBE Opacity").expression =
                "var p = (time * " + passes + " / " + DUR + " + " + ph + ") % 1; 80 * Math.sin(Math.PI * p)";
        }
    }
    // khung góc HUD
    function makeCorners(comp, inset, len, color) {
        var W = comp.width, H = comp.height;
        var C = comp.layers.addShape(); C.name = "khung goc HUD";
        var pts = [
            [[inset, inset + len], [inset, inset], [inset + len, inset]],
            [[W - inset - len, inset], [W - inset, inset], [W - inset, inset + len]],
            [[inset, H - inset - len], [inset, H - inset], [inset + len, H - inset]],
            [[W - inset - len, H - inset], [W - inset, H - inset], [W - inset, H - inset - len]]
        ];
        for (var i = 0; i < 4; i++) {
            var g = addGroup(C, "goc " + (i + 1));
            addPath(g, pts[i], null, null, false);
            addStroke(g, color, 5, 100, 0, 0);
        }
        tr(C, "ADBE Position").setValue([0, 0]);
        tr(C, "ADBE Anchor Point").setValue([0, 0]);
        tr(C, "ADBE Opacity").expression = "60 + 40 * Math.sin(2 * Math.PI * time * 5 / " + DUR + ")";
        addGlow(C, 30, 14, 1.0);
        return C;
    }

    app.beginUndoGroup("Dung video cho BDX v2");
    try {
        if (!proj) throw new Error("Chưa mở project");
        // ---------- dọn bản dựng cũ ----------
        var old = findItem("VIDEO CHO", "Folder");
        if (old) { old.remove(); log("Đã xóa thư mục VIDEO CHO cũ."); }

        var bgMain = findItem("background_3328x1536.png", "Footage");
        var bgSide = findItem("background_1200x1536.png", "Footage");
        if (!bgMain || !bgSide) throw new Error("Không thấy ảnh nền background_3328x1536.png / background_1200x1536.png trong project");

        var root = proj.items.addFolder("VIDEO CHO");
        var pre = proj.items.addFolder("_precomp");
        pre.parentFolder = root;

        var FONT_TITLE = fontPS("Be Vietnam", "ExtraBold", "Arial-BoldMT");
        var FONT_SUB = fontPS("Be Vietnam", "SemiBold", "Arial-BoldMT");
        var FONT_TECH = fontPS("Chakra Petch", "SemiBold", "Arial-BoldMT");
        log("Font: " + FONT_TITLE + " / " + FONT_SUB + " / " + FONT_TECH);

        // ================= PRECOMP: VÒNG CÔNG NGHỆ (600x600, Ø400) =================
        var ring = proj.items.addComp("Vong cong nghe", 600, 600, 1, DUR, FPS);
        ring.parentFolder = pre;

        var halo = ring.layers.addShape(); halo.name = "quang sang nen";
        var hg = addGroup(halo, "quang"); addEllipse(hg, 440); addFill(hg, VIOLET, 16);
        addBlur(halo, 50);
        tr(halo, "ADBE Opacity").expression = "80 + 20 * Math.sin(2 * Math.PI * time * 5 / " + DUR + ")";

        function ringLayer(name, d, color, width, opacity, dash, gap, turns, startRot) {
            var L = ring.layers.addShape(); L.name = name;
            var g = addGroup(L, name); addEllipse(g, d);
            var st = addStroke(g, color, width, opacity, dash, gap);
            tr(L, "ADBE Rotate Z").expression = (startRot || 0) + " + time * " + (360 * turns / DUR);
            return L;
        }
        // 4 cung sáng chạy quanh vành ngoài (chu vi ~1257 => 4 x (180 + 134))
        ringLayer("vanh ngoai mo", 400, CYAN, 2, 45, 0, 0, 0, 0);
        ringLayer("4 cung sang", 400, ICE, 7, 100, 180, 134, 2, 10);
        ringLayer("vach chia", 374, ICE, 12, 35, 2.5, 13, -1, 0);
        ringLayer("vanh cung tim", 332, VIOLET, 22, 75, 150, 50, -2, 30);
        ringLayer("vanh dut trong", 270, CYAN, 3, 80, 12, 9, 3, 0);
        ringLayer("vanh manh", 236, WHITE, 2, 45, 0, 0, 0, 0);

        // vệt radar quét: 3 cung trim chồng nhau, mờ dần về phía đuôi
        var radar = ring.layers.addShape(); radar.name = "radar quet";
        var radarSpec = [[0, 6, 55], [6, 14, 26], [14, 26, 10]];
        for (var q = 0; q < radarSpec.length; q++) {
            var rg = addGroup(radar, "cung " + (q + 1));
            addEllipse(rg, 200);
            addStroke(rg, CYAN, 46, radarSpec[q][2], 0, 0);
            addTrim(rg, radarSpec[q][0], radarSpec[q][1]);
        }
        tr(radar, "ADBE Rotate Z").expression = "-time * " + (360 * 3 / DUR);
        radar.blendingMode = BlendingMode.ADD;

        // chấm sáng bay theo quỹ đạo vành tím
        var orb = ring.layers.addShape(); orb.name = "cham quy dao";
        var og = addGroup(orb, "cham"); addEllipse(og, 18); addFill(og, WHITE, 100);
        og.property("ADBE Vector Transform Group").property("ADBE Vector Position").setValue([0, -166]);
        tr(orb, "ADBE Rotate Z").expression = "time * " + (360 * 2 / DUR);
        addGlow(orb, 20, 14, 1.2);

        // lõi sáng thở (5 nhịp / 15 s)
        var core = ring.layers.addShape(); core.name = "loi sang";
        var cg = addGroup(core, "loi ngoai"); addEllipse(cg, 160); addFill(cg, CYAN, 28);
        var cg3 = addGroup(core, "vien loi"); addEllipse(cg3, 130); addStroke(cg3, WHITE, 3, 70, 0, 0);
        var cg2 = addGroup(core, "loi trong"); addEllipse(cg2, 74); addFill(cg2, WHITE, 80);
        tr(core, "ADBE Scale").expression = "var s = 100 + 7 * Math.sin(2 * Math.PI * time * 5 / " + DUR + "); [s, s]";
        tr(core, "ADBE Opacity").expression = "78 + 22 * Math.sin(2 * Math.PI * time * 5 / " + DUR + ")";

        // ================= PRECOMP: HẠT SÁNG, BOKEH, DÒNG DỮ LIỆU =================
        var pMain = proj.items.addComp("Hat sang - LED chinh", MAIN_W, MAIN_H, 1, DUR, FPS);
        pMain.parentFolder = pre;
        makeBokeh(pMain, 22, 30, 110);
        makeParticles(pMain, 90, -1, 3, 9);   // trôi lên chậm
        var pSide = proj.items.addComp("Hat sang - LED phu", SIDE_W, SIDE_H, 1, DUR, FPS);
        pSide.parentFolder = pre;
        makeBokeh(pSide, 10, 30, 90);
        makeParticles(pSide, 45, 1, 3, 8);    // rơi chậm (đúng kịch bản màn phụ)

        var data = proj.items.addComp("Dong du lieu", MAIN_W, MAIN_H, 1, DUR, FPS);
        data.parentFolder = pre;
        for (var i = 0; i < 28; i++) {
            var D = data.layers.addShape(); D.name = "dong " + (i + 1);
            var dg = addGroup(D, "vach");
            addRect(dg, 80 + Math.random() * 320, 2, 1);
            addFill(dg, (i % 2) ? CYAN : VIOLET, 100);
            tr(D, "ADBE Position").expression = exprMover((i % 2) ? 1 : -1, 0, "W", 0);
            tr(D, "ADBE Opacity").expression = "seedRandom(index, true); random(15, 45)";
        }

        // ================= COMP MÀN CHÍNH =================
        var main = proj.items.addComp("VIDEO CHO - LED chinh 3328x1536", MAIN_W, MAIN_H, 1, DUR, FPS);
        main.parentFolder = root;
        var lBg = main.layers.add(bgMain); lBg.name = "nen"; lBg.outPoint = DUR;

        makeBeams(main, [500, 1100, 1664, 2228, 2828], 1350, 520, 9);
        makeFloorScan(main, 1110, 3, 2);

        var lData = main.layers.add(data); lData.name = "dong du lieu";
        lData.blendingMode = BlendingMode.ADD; lData.outPoint = DUR;

        var lPm = main.layers.add(pMain); lPm.name = "hat sang + bokeh";
        lPm.blendingMode = BlendingMode.ADD;
        addGlow(lPm, 40, 18, 1.2);

        // vị trí 6 vòng: Ø400, cách 100, vòng cung võng (2 vòng ngoài cao hơn 2 vòng giữa 80 px)
        var cx = MAIN_W / 2;
        // (bố cục lấy từ bo_tri_nut.jsx: 6 vòng như trên, hoặc 5 vòng Ø320 thẳng hàng cho project "5nut")
        var dxs = BT.dxs, centers = BT.centers, NR = BT.n;
        log("Bố cục: " + BT.mode);

        // đường dữ liệu nối 6 vòng + sao chổi chạy trước sóng sáng
        var inT = [], outT = [];
        for (var c = 0; c < NR; c++) { inT.push([-170, 0]); outT.push([170, 0]); }
        var link = main.layers.addShape(); link.name = "duong noi cac vong";
        tr(link, "ADBE Position").setValue([0, 0]); tr(link, "ADBE Anchor Point").setValue([0, 0]);
        var lg1 = addGroup(link, "nen duong"); addPath(lg1, centers, inT, outT, false); addStroke(lg1, VIOLET, 3, 55, 0, 0);
        var lg2 = addGroup(link, "vach chay"); addPath(lg2, centers, inT, outT, false);
        addStroke(lg2, CYAN, 5, 90, 26, 34);
        flowDash(link, "vach chay", "-time * 60 * 6 / " + DUR);   // 6 chu kỳ dash (60 px) / 15 s
        link.blendingMode = BlendingMode.ADD;
        addGlow(link, 30, 16, 1.2);

        var comet = main.layers.addShape(); comet.name = "sao choi";
        tr(comet, "ADBE Position").setValue([0, 0]); tr(comet, "ADBE Anchor Point").setValue([0, 0]);
        var cmg = addGroup(comet, "duoi"); addPath(cmg, centers, inT, outT, false);
        addStroke(cmg, WHITE, 10, 100, 0, 0);
        var trim = addTrim(cmg, 0, 0);
        var cometT = "var P = " + CHASE + ", T = 1.3; var t = ((time % P) + P) % P; var u = Math.min(t / T, 1) * 112;\n";
        trim.property("ADBE Vector Trim End").expression = cometT + "Math.min(100, u)";
        trim.property("ADBE Vector Trim Start").expression = cometT + "Math.max(0, Math.min(100, u - 12))";
        tr(comet, "ADBE Opacity").expression = "var P = " + CHASE + "; var t = ((time % P) + P) % P; t < 1.45 ? 100 : 0";
        comet.blendingMode = BlendingMode.ADD;
        addGlow(comet, 10, 30, 2.5);

        // 6 vòng: lệch góc xoay, lóe sáng theo sóng, kèm vòng sóng lan tỏa
        for (var r2 = 0; r2 < NR; r2++) {
            var R = main.layers.add(ring);
            R.name = "vong " + (r2 + 1);
            tr(R, "ADBE Position").setValue(centers[r2]);
            tr(R, "ADBE Rotate Z").setValue(r2 * 23);
            tr(R, "ADBE Scale").expression = BT.scaleExpr(chaseExpr(r2, "var s = 100 + 6 * b; [s, s]"));
            R.blendingMode = BlendingMode.ADD;
            var gl = addGlow(R, 65, 18, 0.5);
            if (gl) gl.property("ADBE Glo2-0004").expression = chaseExpr(r2, "0.45 + 1.3 * b");

            var W2 = main.layers.addShape(); W2.name = "song lan toa " + (r2 + 1);
            var wg = addGroup(W2, "song"); addEllipse(wg, 400); addStroke(wg, ICE, 6, 100, 0, 0);
            tr(W2, "ADBE Position").setValue(centers[r2]);
            var waveT = "var P = " + CHASE + ", D = 0.2, r = " + r2 + ", T = 1.4;\n" +
                "var t = ((time - 0.3 - r * D) % P + P) % P; var u = t < T ? t / T : 1;\n";
            tr(W2, "ADBE Scale").expression = BT.scaleExpr(waveT + "var s = 100 + 55 * u; [s, s]");
            tr(W2, "ADBE Opacity").expression = waveT + "t < T ? 85 * (1 - u) : 0";
            W2.blendingMode = BlendingMode.ADD;
            addGlow(W2, 20, 20, 1.5);
            log("vong " + (r2 + 1) + ": tâm (" + centers[r2][0] + ", " + centers[r2][1].toFixed(1) + "), mép trên " + (centers[r2][1] - BT.ringR).toFixed(0) + ", mép dưới " + (centers[r2][1] + BT.ringR).toFixed(0));
        }

        // tên lễ, dải y 80–220, có gạch chân chảy sáng và vệt sáng lướt qua chữ
        var tMain = addText(main, "TEN LE", "LỄ RA MẮT CỔNG HỖ TRỢ CHUYỂN ĐỔI SỐ DOANH NGHIỆP",
            FONT_TITLE, 112, WHITE, [cx, 150], 30, 3000);
        addGlow(tMain, 60, 22, 0.7);
        addShine(main, tMain, CHASE, 2.6, [0.3, 0.8, 1]);
        var ul = main.layers.addShape(); ul.name = "gach chan ten le";
        var ug = addGroup(ul, "gach"); addRect(ug, 2200, 4, 2); addFill(ug, VIOLET, 70);
        var ug2 = addGroup(ul, "vach chay"); addPath(ug2, [[-1100, 0], [1100, 0]], null, null, false);
        addStroke(ug2, CYAN, 4, 100, 40, 40);
        flowDash(ul, "vach chay", "time * 80 * 3 / " + DUR);
        tr(ul, "ADBE Position").setValue([cx, 238]);
        ul.blendingMode = BlendingMode.ADD;
        addGlow(ul, 30, 14, 1.0);

        // ---- layer hướng dẫn (guide: không xuất khi render) ----
        var guide = main.layers.addShape(); guide.name = "HUONG DAN - vung bi che 700px";
        var gg = addGroup(guide, "vung che"); addRect(gg, MAIN_W, 700, 0); addFill(gg, [1, 0.2, 0.2], 18);
        addStroke(gg, [1, 0.3, 0.3], 4, 80, 30, 20);
        tr(guide, "ADBE Position").setValue([cx, MAIN_H - 350]);
        guide.guideLayer = true;
        var gs = main.layers.addShape(); gs.name = "HUONG DAN - dai ten le y80-220";
        var gsg = addGroup(gs, "dai"); addRect(gsg, MAIN_W - 40, 140, 0); addStroke(gsg, [1, 1, 0], 3, 70, 20, 14);
        tr(gs, "ADBE Position").setValue([cx, 150]);
        gs.guideLayer = true;
        for (var v = 0; v < NR; v++) {
            var isLead = false;
            for (var li = 0; li < BT.leaders.length; li++) if (BT.leaders[li] === v) isLead = true;
            var gt = addText(main, "HUONG DAN - vi tri " + (v + 1), "VỊ TRÍ " + (v + 1) + (isLead ? "\r(lãnh đạo cao nhất)" : ""),
                FONT_SUB, 52 * Math.min(1, BT.k * 2), [1, 0.85, 0.2], [cx + dxs[v], 1000], 0, Math.min(460, Math.abs(dxs[1] - dxs[0]) - 20));
            gt.guideLayer = true;
        }

        // ================= COMP MÀN PHỤ =================
        var side = proj.items.addComp("VIDEO CHO - LED phu 1200x1536", SIDE_W, SIDE_H, 1, DUR, FPS);
        side.parentFolder = root;
        var sBg = side.layers.add(bgSide); sBg.name = "nen"; sBg.outPoint = DUR;
        makeBeams(side, [260, 600, 940], 1300, 420, 9);
        makeFloorScan(side, 1120, 3, 1);
        var lPs = side.layers.add(pSide); lPs.name = "hat sang roi + bokeh";
        lPs.blendingMode = BlendingMode.ADD;
        addGlow(lPs, 40, 14, 1.2);
        makeCorners(side, 36, 110, CYAN);

        // 2 logo thật phía trên: Bộ KH&CN (trái) + BDX (phải), lấy từ thư mục chứa file .aep
        placeLogos(side);

        var tA = addText(side, "LE RA MAT", "LỄ RA MẮT", FONT_TITLE, 120, [0.36, 0.78, 1], [600, 560], 60, 1040);
        addGlow(tA, 60, 22, 0.8);
        addShine(side, tA, CHASE, 2.2, WHITE);
        var tB = addText(side, "TEN CONG", "CỔNG HỖ TRỢ\rCHUYỂN ĐỔI SỐ DOANH NGHIỆP", FONT_TITLE, 92, WHITE, [600, 790], 10, 1060, 122);
        addGlow(tB, 60, 18, 0.5);
        addShine(side, tB, CHASE, 2.6, [0.3, 0.8, 1]);
        var ln = side.layers.addShape(); ln.name = "vach ngan";
        var lng = addGroup(ln, "vach"); addRect(lng, 520, 4, 2); addFill(lng, VIOLET, 80);
        var lng2 = addGroup(ln, "vach chay"); addPath(lng2, [[-260, 0], [260, 0]], null, null, false);
        addStroke(lng2, CYAN, 4, 100, 30, 30);
        flowDash(ln, "vach chay", "time * 60 * 3 / " + DUR);
        tr(ln, "ADBE Position").setValue([600, 960]);
        ln.blendingMode = BlendingMode.ADD;
        addGlow(ln, 30, 16, 1.0);
        var tC = addText(side, "WEBSITE", "bdx.gov.vn", FONT_TECH, 96, [0.55, 0.9, 1], [600, 1060], 40, 1000);
        addGlow(tC, 60, 18, 0.8);

        // ================= COMP XEM THỬ GHÉP 3 MÀN =================
        var prev = proj.items.addComp("XEM THU - ghep 3 man (khong xuat)", SIDE_W * 2 + MAIN_W, MAIN_H, 1, DUR, FPS);
        prev.parentFolder = root;
        var p1 = prev.layers.add(side); tr(p1, "ADBE Position").setValue([SIDE_W / 2, MAIN_H / 2]); p1.name = "LED phu trai";
        var p2 = prev.layers.add(main); tr(p2, "ADBE Position").setValue([SIDE_W + MAIN_W / 2, MAIN_H / 2]); p2.name = "LED chinh";
        var p3 = prev.layers.add(side); tr(p3, "ADBE Position").setValue([SIDE_W + MAIN_W + SIDE_W / 2, MAIN_H / 2]); p3.name = "LED phu phai";

        log("Xong. Comp: " + main.name + " (" + main.numLayers + " layer) | " + side.name + " (" + side.numLayers + " layer) | " + prev.name);
    } catch (e) {
        log("LỖI: " + e.toString() + (e.line ? " (dòng " + e.line + ")" : ""));
    }
    app.endUndoGroup();
    writeLog();
})();
