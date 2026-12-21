// Dựng STT 2 ĐẾM NGƯỢC (00:00–00:05 của video chính) cho lễ ra mắt BDX - bản 6 người bấm.
// Theo kịch bản "KB_Video bấm nút_Ra mắt BDX" - tab V2_Bấm nút 6 người, STT 2.
// Cần chạy dung_video_cho.jsx trước (dùng lại precomp và comp của video chờ).
// File phải lưu UTF-8 CÓ BOM. Log ghi vào build_log_stt2.txt cạnh file script.
//
// Tạo (nếu chưa có) comp video chính 20 s cho màn chính và màn phụ; STT 2 nằm trong precomp
// riêng ở giây 0–5. Chạy lại chỉ thay phần STT 2, không đụng các phần khác của video chính.
(function () {
    var LOG = [];
    function log(s) { LOG.push(s); }
    var LOG_FILE = new File(new File($.fileName).parent.fsName + "/build_log_stt2.txt");
    $.evalFile(new File(new File($.fileName).parent.fsName + "/bo_tri_nut.jsx"));
    var BT = BO_TRI_NUT;                        // bố cục vòng nút: 6 vòng (mặc định) hoặc 5 vòng (project "5nut")
    function writeLog() {
        LOG_FILE.encoding = "UTF-8";
        LOG_FILE.open("w"); LOG_FILE.write(LOG.join("\n")); LOG_FILE.close();
    }

    var FPS = 30, MAIN_DUR = 20, SEG = 5;      // video chính 20 s; STT 2 dài 5 s
    var MAIN_W = 3328, MAIN_H = 1536, SIDE_W = 1200, SIDE_H = 1536;
    var CYAN = [0.25, 0.85, 1.0], VIOLET = [0.62, 0.42, 1.0], WHITE = [1, 1, 1],
        PINK = [0.88, 0.45, 1.0], ICE = [0.6, 0.92, 1.0];
    var FADE_IN = 0.5;                          // video chờ mờ dần trong 0,5 s đầu

    var proj = app.project;

    // ---------- tiện ích (giống dung_video_cho.jsx) ----------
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
    // Offset của nét đứt bị ẩn tới khi được addProperty tường minh.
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
    function addGlow(layer, threshold, radius, intensity, colorA, colorB) {
        try {
            var fx = layer.property("ADBE Effect Parade").addProperty("ADBE Glo2");
            fx.property("ADBE Glo2-0002").setValue(threshold); // Glow Threshold (%)
            fx.property("ADBE Glo2-0003").setValue(radius);    // Glow Radius
            fx.property("ADBE Glo2-0004").setValue(intensity); // Glow Intensity
            if (colorA) {
                try {
                    fx.property("ADBE Glo2-0007").setValue(2);      // Glow Colors: A & B Colors
                    fx.property("ADBE Glo2-0012").setValue(colorA); // Color A
                    fx.property("ADBE Glo2-0013").setValue(colorB); // Color B
                } catch (e2) { log("Không đặt màu glow cho " + layer.name + ": " + e2.toString()); }
            }
            return fx;
        } catch (e) { log("Glow lỗi trên " + layer.name + ": " + e.toString()); }
        return null;
    }
    function addBlur(layer, amount) {
        try {
            var fx = layer.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2");
            fx.property("ADBE Gaussian Blur 2-0001").setValue(amount);
            fx.property("ADBE Gaussian Blur 2-0003").setValue(0); // không cắt vệt mờ theo biên layer
            return fx;
        } catch (e) { log("Blur lỗi trên " + layer.name + ": " + e.toString()); }
        return null;
    }
    function addText(comp, name, text, font, size, color, pos, tracking, strokeColor, strokeW) {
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
        if (strokeColor) {
            td.applyStroke = true;
            td.strokeColor = strokeColor;
            td.strokeWidth = strokeW;
            td.strokeOverFill = false;
        } else {
            td.applyStroke = false;
        }
        td.tracking = tracking || 0;
        td.justification = ParagraphJustification.CENTER_JUSTIFY;
        tp.setValue(td);
        var r = L.sourceRectAtTime(0, false);
        tr(L, "ADBE Anchor Point").setValue([r.left + r.width / 2, r.top + r.height / 2]);
        tr(L, "ADBE Position").setValue(pos);
        return L;
    }
    // chùm đèn sân khấu (giống video chờ)
    function makeBeams(comp, xs, length, spread, opacity, dur) {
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
            tr(B, "ADBE Rotate Z").expression = base.toFixed(2) + " + 7 * Math.sin(2 * Math.PI * (time * " + ((i % 2) + 1) + " / 15 + " + (i * 0.17).toFixed(2) + "))";
            tr(B, "ADBE Opacity").expression = "70 + 30 * Math.sin(2 * Math.PI * (time * 3 / 15 + " + (i * 0.23).toFixed(2) + "))";
        }
    }
    function makeFloorScan(comp, y0, passes, count) {
        for (var s = 0; s < count; s++) {
            var sc = comp.layers.addShape(); sc.name = "vet quet luoi " + (s + 1);
            var g = addGroup(sc, "vet"); addRect(g, comp.width, 6, 0); addFill(g, [0.75, 0.6, 1], 100);
            addBlur(sc, 10);
            sc.blendingMode = BlendingMode.ADD;
            var ph = (s / count).toFixed(3);
            tr(sc, "ADBE Position").expression =
                "var p = (time * " + passes + " / 15 + " + ph + ") % 1; [thisComp.width / 2, " + y0 + " + p * p * (thisComp.height - " + y0 + ")]";
            tr(sc, "ADBE Opacity").expression =
                "var p = (time * " + passes + " / 15 + " + ph + ") % 1; 80 * Math.sin(Math.PI * p)";
        }
    }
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
        tr(C, "ADBE Opacity").expression = "60 + 40 * Math.sin(2 * Math.PI * time * 5 / 15)";
        addGlow(C, 30, 14, 1.0);
        return C;
    }
    function removeLayersWithPrefix(comp, prefix) {
        for (var i = comp.numLayers; i >= 1; i--) {
            if (comp.layer(i).name.indexOf(prefix) === 0) comp.layer(i).remove();
        }
    }

    // ---------- biểu thức nhịp đếm ----------
    // kick: 1 ngay đầu mỗi giây rồi tắt dần (nhịp đếm), dùng trong precomp STT 2 (thời gian 0–5 s)
    var KICK = "var f = time % 1; var kick = Math.exp(-5 * f);\n";

    // ================= PRECOMP: HẠT VỠ (số tan thành hạt), 1 s =================
    function makeBurst(pre, name, size, count, spMin, spMax) {
        var c = proj.items.addComp(name, size, size, 1, 1, FPS);
        c.parentFolder = pre;
        for (var i = 0; i < count; i++) {
            var L = c.layers.addShape();
            L.name = "manh " + (i + 1);
            var g = addGroup(L, "cham");
            addEllipse(g, 4 + Math.random() * 9);
            addFill(g, (i % 3 === 0) ? CYAN : ((i % 3 === 1) ? WHITE : PINK), 100);
            tr(L, "ADBE Position").expression = [
                "seedRandom(index, true);",
                "var a = random(0, 2 * Math.PI), sp = random(" + spMin + ", " + spMax + ");",
                "var r0 = random(0, " + (size * 0.12).toFixed(0) + ");",
                "var d = r0 + sp * (1 - Math.exp(-4 * time));",
                "[thisComp.width / 2 + Math.cos(a) * d, thisComp.height / 2 + Math.sin(a) * d]"
            ].join("\n");
            tr(L, "ADBE Opacity").expression = "seedRandom(index, true); var life = random(0.45, 0.95); time < life ? 100 * (1 - time / life) : 0";
        }
        return c;
    }

    // ================= PRECOMP STT 2 MÀN CHÍNH =================
    function buildMainSeg(pre, ring, FONT_NUM, FONT_WORD) {
        var c = proj.items.addComp("STT2 dem nguoc - LED chinh", MAIN_W, MAIN_H, 1, SEG, FPS);
        c.parentFolder = pre;
        var cx = MAIN_W / 2;
        var centers = BT.centers, inT = BT.inT, outT = BT.outT, NR = BT.n;

        // đường nối 6 vòng: vạch chạy nhanh dần
        var link = c.layers.addShape(); link.name = "duong noi cac vong";
        tr(link, "ADBE Position").setValue([0, 0]); tr(link, "ADBE Anchor Point").setValue([0, 0]);
        var lg1 = addGroup(link, "nen duong"); addPath(lg1, centers, inT, outT, false); addStroke(lg1, VIOLET, 3, 55, 0, 0);
        var lg2 = addGroup(link, "vach chay"); addPath(lg2, centers, inT, outT, false); addStroke(lg2, CYAN, 5, 90, 26, 34);
        flowDash(link, "vach chay", "-(time * 24 + 30 * time * time)");
        link.blendingMode = BlendingMode.ADD;
        addGlow(link, 30, 16, 1.2);

        // sao chổi mỗi nhịp đếm, chạy trái sang phải trong 0,6 s
        var comet = c.layers.addShape(); comet.name = "sao choi moi nhip";
        tr(comet, "ADBE Position").setValue([0, 0]); tr(comet, "ADBE Anchor Point").setValue([0, 0]);
        var cmg = addGroup(comet, "duoi"); addPath(cmg, centers, inT, outT, false);
        addStroke(cmg, WHITE, 10, 100, 0, 0);
        var trim = addTrim(cmg, 0, 0);
        var cT = "var f = time % 1; var u = Math.min(f / 0.6, 1) * 115;\n";
        trim.property("ADBE Vector Trim End").expression = cT + "Math.min(100, u)";
        trim.property("ADBE Vector Trim Start").expression = cT + "Math.max(0, Math.min(100, u - 15))";
        tr(comet, "ADBE Opacity").expression = "(time % 1) < 0.65 ? 100 : 0";
        comet.blendingMode = BlendingMode.ADD;
        addGlow(comet, 10, 30, 2.5);

        // 6 vòng: xoay nhanh dần (time remap), sáng mạnh dần, lóe và phát sóng mỗi nhịp
        // bản 5 nút: chữ thứ r hiện thì vòng r (trái sang phải) bừng sáng và giữ sáng
        function litTerm(r, a, b) {
            return BT.words ? " + (time >= " + r + " ? " + a + " + " + b + " * Math.exp(-4 * (time - " + r + ")) : 0)" : "";
        }
        for (var r2 = 0; r2 < NR; r2++) {
            var R = c.layers.add(ring);
            R.name = "vong " + (r2 + 1);
            tr(R, "ADBE Position").setValue(centers[r2]);
            tr(R, "ADBE Rotate Z").setValue(r2 * 23);
            R.timeRemapEnabled = true;
            // tốc độ 1x lúc đầu, tăng tuyến tính lên 4x ở giây 5
            R.property("ADBE Time Remapping").expression = "(time + 0.3 * time * time) % 15";
            tr(R, "ADBE Scale").expression = BT.scaleExpr(KICK + "var s = 100 + 1.2 * time + 5 * kick" + litTerm(r2, 3, 8) + "; [s, s]");
            R.blendingMode = BlendingMode.ADD;
            // vòng chưa tới lượt chữ của mình thì mờ, tới lượt thì bừng sáng và giữ
            if (BT.words) tr(R, "ADBE Opacity").expression = "linear(time, " + r2 + ", " + (r2 + 0.15) + ", 45, 100)";
            var gl = addGlow(R, 65, 18, 0.5);
            if (gl) gl.property("ADBE Glo2-0004").expression = KICK + "0.45 + 0.22 * time + 0.9 * kick" + litTerm(r2, 0.5, 1.6);

            var W2 = c.layers.addShape(); W2.name = "song moi nhip " + (r2 + 1);
            var wg = addGroup(W2, "song"); addEllipse(wg, 400); addStroke(wg, ICE, 6, 100, 0, 0);
            tr(W2, "ADBE Position").setValue(centers[r2]);
            tr(W2, "ADBE Scale").expression = BT.scaleExpr("var f = time % 1, u = Math.min(f / 0.8, 1); var s = 100 + 50 * u; [s, s]");
            tr(W2, "ADBE Opacity").expression = "var f = time % 1, u = Math.min(f / 0.8, 1); 80 * (1 - u)";
            W2.blendingMode = BlendingMode.ADD;
            addGlow(W2, 20, 20, 1.5);
        }

        if (BT.words) {
            // bản 5 nút: thay số 5→1 bằng 5 chữ, phía trên hàng vòng
            addWordCountdown(c, [cx, 400], BT.words, FONT_WORD);
        } else {
            // ---- số đếm ở giữa lòng vòng cung, phía trên vòng 3 và 4 ----
            var NUM_Y = 200;
            var NUM_SIZE = 330;
            addCountdown(c, [cx, NUM_Y], NUM_SIZE, 300, FONT_NUM, 1.0, 0.08, 1.4);
        }
        return c;
    }

    // đếm bằng chữ (bản 5 nút): mỗi giây một chữ hiện ra theo vệt ánh sáng lướt từ trái sang phải,
    // thanh tiến trình ngang thu dần về giữa (không còn ngoặc hai bên)
    function addWordCountdown(c, center, words, FONT_W) {
        var BAR = 1500, by = center[1] + 125, SIZE = 180;   // thanh ở y 525, trên mép vòng (~590)
        var SW = 0.45;                                      // thời gian vệt sáng lướt hết chữ
        var base = c.layers.addShape(); base.name = "thanh dem nen";
        var bg1 = addGroup(base, "nen"); addPath(bg1, [[-BAR / 2, 0], [BAR / 2, 0]], null, null, false); addStroke(bg1, VIOLET, 6, 70, 0, 0);
        tr(base, "ADBE Position").setValue([center[0], by]);
        tr(base, "ADBE Opacity").expression = "linear(time, 0, 0.4, 0, 100)";
        base.blendingMode = BlendingMode.ADD;
        addGlow(base, 30, 14, 1.0);

        var prog = c.layers.addShape(); prog.name = "thanh dem";
        var pg = addGroup(prog, "thanh"); addPath(pg, [[-BAR / 2, 0], [BAR / 2, 0]], null, null, false); addStroke(pg, CYAN, 9, 100, 0, 0);
        var t = addTrim(pg, 0, 100);
        t.property("ADBE Vector Trim Start").expression = "50 * (time % 1)";
        t.property("ADBE Vector Trim End").expression = "100 - 50 * (time % 1)";
        tr(prog, "ADBE Position").setValue([center[0], by]);
        tr(prog, "ADBE Opacity").expression = "linear(time, 0, 0.4, 0, 100)";
        prog.blendingMode = BlendingMode.ADD;
        addGlow(prog, 20, 24, 1.6);

        for (var i = 0; i < words.length; i++) {
            var T = addText(c, "chu " + (i + 1), words[i], FONT_W, SIZE, WHITE, center, 40, CYAN, 4);
            T.inPoint = i; T.outPoint = i + 1;
            var tl = "var t = time - inPoint;\n";
            tr(T, "ADBE Scale").expression = tl +
                "var s = t > 0.72 ? linear(t, 0.72, 1, 100, 106) : 100; [s, s]";
            tr(T, "ADBE Opacity").expression = tl +
                "t > 0.72 ? linear(t, 0.72, 0.98, 100, 0) : 100";
            var w = T.sourceRectAtTime(i + 0.5, false).width, h = T.sourceRectAtTime(i + 0.5, false).height;
            // matte cho vệt sáng: bản sao chữ, không hiệu ứng (tạo trước khi thêm wipe/blur/glow)
            var M = T.duplicate(); M.name = "chu " + (i + 1) + " (matte vet sang)";
            // chữ hiện dần từ trái sang phải theo vệt sáng
            try {
                var wp = T.property("ADBE Effect Parade").addProperty("ADBE Linear Wipe");
                wp.property(1).expression = tl + "linear(t, 0, " + SW + ", 100, 0)";
                wp.property(2).setValue(270);
                wp.property(3).setValue(60);
            } catch (e) { log("Linear Wipe lỗi: " + e.toString()); }
            var bl = addBlur(T, 0);
            if (bl) bl.property("ADBE Gaussian Blur 2-0001").expression = tl + "t > 0.72 ? linear(t, 0.72, 1, 0, 14) : 0";
            addGlow(T, 45, 16, 1.3, CYAN, VIOLET);
            var x0 = center[0] - w / 2, x1 = center[0] + w / 2;   // vệt sáng trùng mép hiện chữ của Linear Wipe
            var sweepX = tl + "var u = linear(t, 0, " + SW + ", 0, 1);\n";
            // dải sáng trắng lướt trên mặt chữ (theo matte chữ)
            var S = c.layers.addShape(); S.name = "chu " + (i + 1) + " - vet sang";
            var sg = addGroup(S, "dai sang"); addRect(sg, 110, h * 2.2, 0); addFill(sg, WHITE, 100);
            tr(S, "ADBE Rotate Z").setValue(18);
            tr(S, "ADBE Position").expression = sweepX + "[" + x0 + " + u * " + (x1 - x0) + ", " + center[1] + "]";
            tr(S, "ADBE Opacity").expression = tl + "t < " + (SW + 0.1) + " ? 100 : 0";
            addBlur(S, 14);
            S.inPoint = i; S.outPoint = i + 1;
            S.moveBefore(M);
            try { S.setTrackMatte(M, TrackMatteType.ALPHA); M.enabled = false; }
            catch (e2) { log("setTrackMatte lỗi: " + e2.toString()); }
            // vệt sáng đứng (lóe) chạy theo mép hiện chữ, không bị matte
            var F = c.layers.addShape(); F.name = "chu " + (i + 1) + " - loe sang";
            var fg = addGroup(F, "loe"); addRect(fg, 14, h * 1.9, 7); addFill(fg, WHITE, 100);
            var fg2 = addGroup(F, "quang"); addRect(fg2, 90, h * 1.5, 45); addFill(fg2, CYAN, 45);
            tr(F, "ADBE Rotate Z").setValue(18);
            tr(F, "ADBE Position").expression = sweepX + "[" + x0 + " + u * " + (x1 - x0) + ", " + center[1] + "]";
            tr(F, "ADBE Opacity").expression = tl + "t < " + SW + " ? Math.min(t / 0.05, 1) * 100 : linear(t, " + SW + ", " + (SW + 0.12) + ", 100, 0)";
            F.inPoint = i; F.outPoint = i + 1;
            F.blendingMode = BlendingMode.ADD;
            addBlur(F, 10);
            addGlow(F, 10, 40, 2.0, CYAN, VIOLET);
            for (var k = -1; k <= 1; k++) {
                var B = c.layers.add(findItem("STT2 hat vo", "Composition"));
                B.name = "hat vo chu " + (i + 1) + "." + (k + 2);
                B.startTime = i + 0.7;
                tr(B, "ADBE Position").setValue([center[0] + k * w * 0.33, center[1]]);
                B.blendingMode = BlendingMode.ADD;
                addGlow(B, 30, 12, 1.5);
            }
            log("Chữ " + (i + 1) + ": " + words[i] + " rộng " + Math.round(w) + " px");
        }
    }

    // vòng đếm giờ + số 5→1 + hạt vỡ; dùng cho cả màn chính và màn phụ
    function addCountdown(c, center, numSize, ringD, FONT_NUM, burstScale, glowR, glowI) {
        // vòng nền mờ + vạch chia xoay
        var base = c.layers.addShape(); base.name = "vong dem gio nen";
        var bg1 = addGroup(base, "vong nen"); addEllipse(bg1, ringD); addStroke(bg1, VIOLET, ringD * 0.02, 60, 0, 0);
        var bg2 = addGroup(base, "vach chia"); addEllipse(bg2, ringD * 1.08); addStroke(bg2, ICE, ringD * 0.03, 35, 2, ringD * 0.035);
        tr(base, "ADBE Position").setValue(center);
        tr(base, "ADBE Rotate Z").expression = "time * 30";
        tr(base, "ADBE Opacity").expression = "linear(time, 0, 0.4, 0, 100)";
        base.blendingMode = BlendingMode.ADD;

        // cung cạn dần trong mỗi giây
        var prog = c.layers.addShape(); prog.name = "vong dem gio";
        var pg = addGroup(prog, "cung"); addEllipse(pg, ringD); addStroke(pg, CYAN, ringD * 0.03, 100, 0, 0);
        var t = addTrim(pg, 0, 100);
        t.property("ADBE Vector Trim End").expression = "100 * (1 - (time % 1))";
        tr(prog, "ADBE Position").setValue(center);
        tr(prog, "ADBE Opacity").expression = "linear(time, 0, 0.4, 0, 100)";
        prog.blendingMode = BlendingMode.ADD;
        addGlow(prog, 20, ringD * 0.06, 1.6);

        // 5 số, mỗi số 1 giây: phóng từ 170% về 100%, cuối giây phình nhẹ, nhòe và tan
        for (var n = 5; n >= 1; n--) {
            var i = 5 - n;            // giây bắt đầu
            var T = addText(c, "so " + n, String(n), FONT_NUM, numSize, WHITE, center, 0, CYAN, Math.max(4, numSize * 0.02));
            T.inPoint = i; T.outPoint = i + 1;
            var tl = "var t = time - inPoint;\n";
            tr(T, "ADBE Scale").expression = tl +
                "var s = t < 0.28 ? ease(t, 0, 0.28, 170, 100) : (t > 0.72 ? linear(t, 0.72, 1, 100, 118) : 100); [s, s]";
            tr(T, "ADBE Opacity").expression = tl +
                "t < 0.12 ? linear(t, 0, 0.12, 0, 100) : (t > 0.72 ? linear(t, 0.72, 0.98, 100, 0) : 100)";
            var bl = addBlur(T, 0);
            if (bl) bl.property("ADBE Gaussian Blur 2-0001").expression = tl + "t > 0.72 ? linear(t, 0.72, 1, 0, " + (numSize * 0.08).toFixed(0) + ") : 0";
            addGlow(T, 45, numSize * glowR, glowI, CYAN, VIOLET);

            var B = c.layers.add(findItem("STT2 hat vo", "Composition"));
            B.name = "hat vo so " + n;
            B.startTime = i + 0.7;
            tr(B, "ADBE Position").setValue(center);
            tr(B, "ADBE Scale").setValue([100 * burstScale, 100 * burstScale]);
            B.blendingMode = BlendingMode.ADD;
            addGlow(B, 30, 12, 1.5);
        }
    }

    // ================= PRECOMP STT 2 MÀN PHỤ =================
    function buildSideSeg(pre, FONT_NUM) {
        var c = proj.items.addComp("STT2 dem nguoc - LED phu", SIDE_W, SIDE_H, 1, SEG, FPS);
        c.parentFolder = pre;
        // số đếm cỡ lớn (chữ cao ~720 px) trong vòng Ø980, giữa màn, trên vùng người che
        addCountdown(c, [600, 640], 1000, 980, FONT_NUM, 2.6, 0.04, 0.8);
        return c;
    }

    app.beginUndoGroup("Dung STT2 dem nguoc BDX");
    try {
        if (!proj) throw new Error("Chưa mở project");
        var ring = findItem("Vong cong nghe", "Composition");
        var standbyMain = findItem("VIDEO CHO - LED chinh 3328x1536", "Composition");
        var standbySide = findItem("VIDEO CHO - LED phu 1200x1536", "Composition");
        var pMain = findItem("Hat sang - LED chinh", "Composition");
        var pSide = findItem("Hat sang - LED phu", "Composition");
        var data = findItem("Dong du lieu", "Composition");
        var bgMain = findItem("background_3328x1536.png", "Footage");
        var bgSide = findItem("background_1200x1536.png", "Footage");
        if (!ring || !standbyMain || !standbySide || !pMain || !pSide || !data)
            throw new Error("Chưa có bản dựng video chờ: chạy dung_video_cho.jsx trước");
        if (!bgMain || !bgSide) throw new Error("Không thấy ảnh nền trong project");

        var FONT_NUM = fontPS("Chakra Petch", "Bold", fontPS("Be Vietnam", "ExtraBold", "Arial-BoldMT"));
        log("Font số: " + FONT_NUM);

        // ---------- thư mục, dọn bản STT 2 cũ ----------
        var root = findItem("VIDEO CHINH", "Folder");
        if (!root) root = proj.items.addFolder("VIDEO CHINH");
        var oldPre = findItem("_precomp STT2", "Folder");
        if (oldPre) { oldPre.remove(); log("Đã xóa precomp STT 2 cũ."); }
        var pre = proj.items.addFolder("_precomp STT2");
        pre.parentFolder = root;

        makeBurst(pre, "STT2 hat vo", 600, 44, 120, 320).name = "STT2 hat vo";
        var FONT_WORD = fontPS("Be Vietnam", "ExtraBold", fontPS("Be Vietnam Pro", "ExtraBold", "Arial-BoldMT"));
        log("Bố cục: " + BT.mode);
        var segMain = buildMainSeg(pre, ring, FONT_NUM, FONT_WORD);
        var segSide = buildSideSeg(pre, FONT_NUM);

        // ---------- comp video chính (tạo nếu chưa có, kèm lớp nền chạy suốt 20 s) ----------
        var main = findItem("VIDEO CHINH - LED chinh 3328x1536", "Composition");
        if (!main) {
            main = proj.items.addComp("VIDEO CHINH - LED chinh 3328x1536", MAIN_W, MAIN_H, 1, MAIN_DUR, FPS);
            main.parentFolder = root;
            var b = main.layers.add(bgMain); b.name = "NEN - anh nen";
            makeBeams(main, [500, 1100, 1664, 2228, 2828], 1350, 520, 9, MAIN_DUR);
            makeFloorScan(main, 1110, 3, 2);
            var d = main.layers.add(data); d.name = "NEN - dong du lieu"; d.blendingMode = BlendingMode.ADD;
            var p = main.layers.add(pMain); p.name = "NEN - hat sang + bokeh"; p.blendingMode = BlendingMode.ADD;
            addGlow(p, 40, 18, 1.2);
            for (var k = 1; k <= main.numLayers; k++) {
                var L = main.layer(k);
                if (L.name.indexOf("NEN") !== 0) L.name = "NEN - " + L.name;
                L.outPoint = MAIN_DUR;
            }
            // guide: vùng bị che
            var gd = main.layers.addShape(); gd.name = "HUONG DAN - vung bi che 700px";
            var gg = addGroup(gd, "vung che"); addRect(gg, MAIN_W, 700, 0); addFill(gg, [1, 0.2, 0.2], 18);
            tr(gd, "ADBE Position").setValue([MAIN_W / 2, MAIN_H - 350]);
            gd.guideLayer = true;
            log("Tạo comp " + main.name);
        }
        // màn phụ: sau STT 3 đã tách thành TRÁI / PHẢI (dung_hoi_tu.jsx)
        var sideL = findItem("VIDEO CHINH - LED phu TRAI 1200x1536", "Composition");
        var sideR = findItem("VIDEO CHINH - LED phu PHAI 1200x1536", "Composition");
        var side = findItem("VIDEO CHINH - LED phu 1200x1536", "Composition");
        if (!side && !sideL && !sideR) {
            side = proj.items.addComp("VIDEO CHINH - LED phu 1200x1536", SIDE_W, SIDE_H, 1, MAIN_DUR, FPS);
            side.parentFolder = root;
            var sb = side.layers.add(bgSide); sb.name = "NEN - anh nen";
            makeBeams(side, [260, 600, 940], 1300, 420, 9, MAIN_DUR);
            makeFloorScan(side, 1120, 3, 1);
            var sp = side.layers.add(pSide); sp.name = "NEN - hat sang roi + bokeh"; sp.blendingMode = BlendingMode.ADD;
            addGlow(sp, 40, 14, 1.2);
            makeCorners(side, 36, 110, CYAN);
            for (var k2 = 1; k2 <= side.numLayers; k2++) {
                var L2 = side.layer(k2);
                if (L2.name.indexOf("NEN") !== 0) L2.name = "NEN - " + L2.name;
                L2.outPoint = MAIN_DUR;
            }
            log("Tạo comp " + side.name);
        }

        // ---------- đặt STT 2 vào video chính ----------
        function placeSeg(comp, seg, standby) {
            removeLayersWithPrefix(comp, "STT2");
            var S = comp.layers.add(seg);
            S.name = "STT2 - dem nguoc (00:00-00:05)";
            S.startTime = 0;
            S.blendingMode = BlendingMode.ADD;
            // video chờ chồng lên, mờ dần: khung đầu giống hệt khung đầu video chờ
            var O = comp.layers.add(standby);
            O.name = "STT2 - noi tu video cho (mo dan)";
            O.startTime = 0;
            O.outPoint = FADE_IN + 0.05;
            tr(O, "ADBE Opacity").expression = "linear(time, 0, " + FADE_IN + ", 100, 0)";
            // giữ guide ở trên cùng
            for (var i = 1; i <= comp.numLayers; i++) {
                if (comp.layer(i).name.indexOf("HUONG DAN") === 0) comp.layer(i).moveToBeginning();
            }
        }
        placeSeg(main, segMain, standbyMain);
        var sides = [];
        if (sideL) sides.push(sideL);
        if (sideR) sides.push(sideR);
        if (!sides.length) sides.push(side);
        for (var si = 0; si < sides.length; si++) placeSeg(sides[si], segSide, standbySide);

        // ---------- comp xem thử ghép 3 màn ----------
        var prevName = "XEM THU - VIDEO CHINH ghep 3 man (khong xuat)";
        if (!findItem(prevName, "Composition")) {
            var prev = proj.items.addComp(prevName, SIDE_W * 2 + MAIN_W, MAIN_H, 1, MAIN_DUR, FPS);
            prev.parentFolder = root;
            var p1 = prev.layers.add(sideL || side); tr(p1, "ADBE Position").setValue([SIDE_W / 2, MAIN_H / 2]); p1.name = "LED phu trai";
            var p2 = prev.layers.add(main); tr(p2, "ADBE Position").setValue([SIDE_W + MAIN_W / 2, MAIN_H / 2]); p2.name = "LED chinh";
            var p3 = prev.layers.add(sideR || side); tr(p3, "ADBE Position").setValue([SIDE_W + MAIN_W + SIDE_W / 2, MAIN_H / 2]); p3.name = "LED phu phai";
        }

        log("Xong STT 2. " + segMain.name + " (" + segMain.numLayers + " layer) | " + segSide.name + " (" + segSide.numLayers + " layer)");
    } catch (e) {
        log("LỖI: " + e.toString() + (e.line ? " (dòng " + e.line + ")" : ""));
    }
    app.endUndoGroup();
    writeLog();
})();
