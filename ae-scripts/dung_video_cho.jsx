// Dựng VIDEO CHỜ (loop 15 s) cho lễ ra mắt BDX - bản 6 người bấm.
// Theo kịch bản "KB_Video bấm nút_Ra mắt BDX" - tab V2_Bấm nút 6 người, phân đoạn 1.
// Chạy lại được: script xóa thư mục "VIDEO CHO" cũ (chỉ thư mục do script tạo) rồi dựng lại.
(function () {
    var LOG = [];
    function log(s) { LOG.push(s); }

    var FPS = 30, DUR = 15;               // 450 khung, mọi chuyển động lặp đúng chu kỳ 15 s
    var MAIN_W = 3328, MAIN_H = 1536, SIDE_W = 1200, SIDE_H = 1536;

    var CYAN = [0.25, 0.85, 1.0], VIOLET = [0.62, 0.42, 1.0], WHITE = [1, 1, 1], PINK = [0.85, 0.45, 1.0];

    var proj = app.project;
    if (!proj) { alert("Chưa mở project"); return; }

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
    function setProp(group, name, val) {
        var p = group.property(name);
        if (p) p.setValue(val);
        return p;
    }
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
    function addFill(g, color, opacity) {
        var f = vecs(g).addProperty("ADBE Vector Graphic - Fill");
        f.property("ADBE Vector Fill Color").setValue(color);
        f.property("ADBE Vector Fill Opacity").setValue(opacity);
        return f;
    }
    function groupTransform(g) { return g.property("ADBE Vector Transform Group"); }
    function tr(layer, name) { return layer.property("ADBE Transform Group").property(name); }
    function addGlow(layer, threshold, radius, intensity) {
        try {
            var fx = layer.property("ADBE Effect Parade").addProperty("ADBE Glo2");
            fx.property("ADBE Glo2-0002").setValue(threshold); // Glow Threshold (%)
            fx.property("ADBE Glo2-0003").setValue(radius);    // Glow Radius
            fx.property("ADBE Glo2-0004").setValue(intensity); // Glow Intensity
            return fx;
        } catch (e) { log("Glow lỗi trên " + layer.name + ": " + e); }
    }
    function addBlur(layer, amount) {
        try {
            var fx = layer.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2");
            fx.property("ADBE Gaussian Blur 2-0001").setValue(amount);
            fx.property("ADBE Gaussian Blur 2-0003").setValue(1); // Repeat Edge Pixels
        } catch (e) { log("Blur lỗi trên " + layer.name + ": " + e); }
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
        if (maxW && r.width > maxW) {
            var s = 100 * maxW / r.width;
            tr(L, "ADBE Scale").setValue([s, s]);
            log(name + ": thu nhỏ còn " + s.toFixed(1) + "% để vừa " + maxW + " px");
        }
        return L;
    }

    // Biểu thức lặp đúng 15 s
    function exprMover(dirX, dirY, distX, distY) {
        // vật thể trôi tuyến tính, quấn vòng trong khung comp; số vòng/15 s là số nguyên => loop liền mạch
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

    function makeParticles(comp, count, dirY, sizeMin, sizeMax) {
        for (var i = 0; i < count; i++) {
            var L = comp.layers.addShape();
            L.name = "hat " + (i + 1);
            var g = addGroup(L, "cham");
            var d = sizeMin + Math.random() * (sizeMax - sizeMin);
            addEllipse(g, d);
            var c = (i % 3 === 0) ? CYAN : ((i % 3 === 1) ? WHITE : PINK);
            addFill(g, c, 100);
            tr(L, "ADBE Position").expression = exprMover(0, dirY, 0, "H");
            tr(L, "ADBE Opacity").expression = EXPR_TWINKLE;
        }
    }

    app.beginUndoGroup("Dung video cho BDX");
    try {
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

        // ================= PRECOMP: VÒNG CÔNG NGHỆ (600x600) =================
        var ring = proj.items.addComp("Vong cong nghe", 600, 600, 1, DUR, FPS);
        ring.parentFolder = pre;
        ring.bgColor = [0, 0, 0];

        // quầng sáng nền phía sau vòng
        var halo = ring.layers.addShape(); halo.name = "quang sang nen";
        var hg = addGroup(halo, "quang"); addEllipse(hg, 430); addFill(hg, VIOLET, 22);
        addBlur(halo, 45);

        function ringLayer(name, d, color, width, opacity, dash, gap, turns, startRot) {
            var L = ring.layers.addShape(); L.name = name;
            var g = addGroup(L, name); addEllipse(g, d); addStroke(g, color, width, opacity, dash, gap);
            tr(L, "ADBE Rotate Z").expression = (startRot || 0) + " + time * " + (360 * turns / DUR);
            return L;
        }
        ringLayer("vanh ngoai", 400, CYAN, 5, 100, 70, 18, 1, 0);
        ringLayer("vach chia", 376, WHITE, 12, 45, 2.5, 14, -1, 0);
        ringLayer("vanh cung tim", 330, VIOLET, 20, 90, 200, 90, -2, 30);
        ringLayer("vanh trong", 266, CYAN, 3, 75, 12, 10, 3, 0);
        ringLayer("vanh manh", 232, WHITE, 2, 40, 0, 0, 0, 0);

        // lõi sáng thở nhẹ (5 nhịp / 15 s)
        var core = ring.layers.addShape(); core.name = "loi sang";
        var cg = addGroup(core, "loi ngoai"); addEllipse(cg, 170); addFill(cg, CYAN, 35);
        var cg2 = addGroup(core, "loi trong"); addEllipse(cg2, 92); addFill(cg2, WHITE, 85);
        var breathe = "var s = 100 + 6 * Math.sin(2 * Math.PI * time * 5 / " + DUR + "); [s, s]";
        tr(core, "ADBE Scale").expression = breathe;
        tr(core, "ADBE Opacity").expression = "75 + 25 * Math.sin(2 * Math.PI * time * 5 / " + DUR + ")";

        // ================= PRECOMP: HẠT SÁNG =================
        var pMain = proj.items.addComp("Hat sang - LED chinh", MAIN_W, MAIN_H, 1, DUR, FPS);
        pMain.parentFolder = pre;
        makeParticles(pMain, 90, -1, 3, 9);   // trôi lên chậm
        var pSide = proj.items.addComp("Hat sang - LED phu", SIDE_W, SIDE_H, 1, DUR, FPS);
        pSide.parentFolder = pre;
        makeParticles(pSide, 45, 1, 3, 8);    // rơi chậm (đúng kịch bản màn phụ)

        // ================= PRECOMP: DÒNG DỮ LIỆU =================
        var data = proj.items.addComp("Dong du lieu", MAIN_W, MAIN_H, 1, DUR, FPS);
        data.parentFolder = pre;
        for (var i = 0; i < 26; i++) {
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

        var lBg = main.layers.add(bgMain); lBg.name = "nen";
        lBg.outPoint = DUR;

        // vệt sáng quét trên lưới sàn (2 vệt lệch pha, mỗi vệt 2 lượt / 15 s)
        for (var s = 0; s < 2; s++) {
            var sc = main.layers.addShape(); sc.name = "vet quet luoi " + (s + 1);
            var sg = addGroup(sc, "vet"); addRect(sg, MAIN_W, 6, 0); addFill(sg, [0.7, 0.55, 1], 100);
            addBlur(sc, 10);
            sc.blendingMode = BlendingMode.ADD;
            var ph = s * 0.5;
            tr(sc, "ADBE Position").expression =
                "var p = (time * 2 / " + DUR + " + " + ph + ") % 1; [thisComp.width / 2, 1110 + p * (thisComp.height - 1110)]";
            tr(sc, "ADBE Opacity").expression =
                "var p = (time * 2 / " + DUR + " + " + ph + ") % 1; 70 * Math.sin(Math.PI * p)";
        }

        var lData = main.layers.add(data); lData.name = "dong du lieu";
        lData.blendingMode = BlendingMode.ADD;
        lData.outPoint = DUR;

        var lPm = main.layers.add(pMain); lPm.name = "hat sang";
        lPm.blendingMode = BlendingMode.ADD;
        addGlow(lPm, 40, 18, 1.2);

        // 6 vòng tròn: Ø400, cách 100, vòng cung võng (2 vòng ngoài cao hơn 2 vòng giữa 80 px)
        var cx = MAIN_W / 2;
        var dxs = [-1250, -750, -250, 250, 750, 1250];
        for (var r = 0; r < 6; r++) {
            var dx = dxs[r];
            var y = 580 - 80 * Math.pow(dx / 1250, 2);
            var R = main.layers.add(ring);
            R.name = "vong " + (r + 1);
            tr(R, "ADBE Position").setValue([cx + dx, y]);
            tr(R, "ADBE Rotate Z").setValue(r * 23);  // lệch pha để 6 vòng không giống hệt nhau
            R.blendingMode = BlendingMode.ADD;
            addGlow(R, 55, 25, 1.0);
            log("vong " + (r + 1) + ": tâm (" + (cx + dx) + ", " + y.toFixed(1) + "), mép trên " + (y - 200).toFixed(0) + ", mép dưới " + (y + 200).toFixed(0));
        }

        // tên lễ, dải y 80–220
        var tMain = addText(main, "TEN LE", "LỄ RA MẮT CỔNG HỖ TRỢ CHUYỂN ĐỔI SỐ DOANH NGHIỆP",
            FONT_TITLE, 112, WHITE, [cx, 150], 30, 3000);
        addGlow(tMain, 60, 20, 0.6);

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
        for (var v = 0; v < 6; v++) {
            var gt = addText(main, "HUONG DAN - vi tri " + (v + 1), "VỊ TRÍ " + (v + 1) + ((v === 2 || v === 3) ? "\r(lãnh đạo cao nhất)" : ""),
                FONT_SUB, 52, [1, 0.85, 0.2], [cx + dxs[v], 1000], 0, 460);
            gt.guideLayer = true;
        }

        // ================= COMP MÀN PHỤ =================
        var side = proj.items.addComp("VIDEO CHO - LED phu 1200x1536", SIDE_W, SIDE_H, 1, DUR, FPS);
        side.parentFolder = root;
        var sBg = side.layers.add(bgSide); sBg.name = "nen";
        sBg.outPoint = DUR;

        var ss = side.layers.addShape(); ss.name = "vet quet luoi";
        var ssg = addGroup(ss, "vet"); addRect(ssg, SIDE_W, 6, 0); addFill(ssg, [0.7, 0.55, 1], 100);
        addBlur(ss, 10); ss.blendingMode = BlendingMode.ADD;
        tr(ss, "ADBE Position").expression = "var p = (time * 3 / " + DUR + ") % 1; [thisComp.width / 2, 1120 + p * (thisComp.height - 1120)]";
        tr(ss, "ADBE Opacity").expression = "var p = (time * 3 / " + DUR + ") % 1; 70 * Math.sin(Math.PI * p)";

        var lPs = side.layers.add(pSide); lPs.name = "hat sang roi";
        lPs.blendingMode = BlendingMode.ADD;
        addGlow(lPs, 40, 14, 1.2);

        // chỗ đặt 2 logo: khung giữ chỗ, THAY bằng file logo thật
        function logoBox(name, label, x) {
            var B = side.layers.addShape(); B.name = name;
            var bg_ = addGroup(B, "khung"); addRect(bg_, 300, 180, 16);
            addStroke(bg_, WHITE, 3, 70, 14, 10); addFill(bg_, WHITE, 6);
            tr(B, "ADBE Position").setValue([x, 210]);
            var T = addText(side, name + " - chu", label, FONT_SUB, 34, WHITE, [x, 210], 0, 270);
            T.parent = B;
        }
        logoBox("THAY LOGO BO KH&CN", "LOGO\rBỘ KH&CN", 400);
        logoBox("THAY LOGO BDX", "LOGO\rBDX", 800);

        var tA = addText(side, "LE RA MAT", "LỄ RA MẮT", FONT_TITLE, 120, [0.55, 0.9, 1], [600, 560], 60, 1040);
        addGlow(tA, 60, 20, 0.7);
        var tB = addText(side, "TEN CONG", "CỔNG HỖ TRỢ\rCHUYỂN ĐỔI SỐ DOANH NGHIỆP", FONT_TITLE, 92, WHITE, [600, 790], 10, 1060, 122);
        addGlow(tB, 60, 18, 0.5);
        var ln = side.layers.addShape(); ln.name = "vach ngan";
        var lng = addGroup(ln, "vach"); addRect(lng, 520, 4, 2); addFill(lng, CYAN, 90);
        tr(ln, "ADBE Position").setValue([600, 960]);
        addGlow(ln, 30, 16, 1.0);
        var tC = addText(side, "WEBSITE", "bdx.gov.vn", FONT_TECH, 96, [0.55, 0.9, 1], [600, 1060], 40, 1000);
        addGlow(tC, 60, 18, 0.7);

        // ================= COMP XEM THỬ GHÉP 3 MÀN =================
        var prev = proj.items.addComp("XEM THU - ghep 3 man (khong xuat)", SIDE_W * 2 + MAIN_W, MAIN_H, 1, DUR, FPS);
        prev.parentFolder = root;
        var p1 = prev.layers.add(side); tr(p1, "ADBE Position").setValue([SIDE_W / 2, MAIN_H / 2]); p1.name = "LED phu trai";
        var p2 = prev.layers.add(main); tr(p2, "ADBE Position").setValue([SIDE_W + MAIN_W / 2, MAIN_H / 2]); p2.name = "LED chinh";
        var p3 = prev.layers.add(side); tr(p3, "ADBE Position").setValue([SIDE_W + MAIN_W + SIDE_W / 2, MAIN_H / 2]); p3.name = "LED phu phai";

        log("Xong. Comp: " + main.name + " | " + side.name + " | " + prev.name);
    } catch (e) {
        log("LỖI: " + e.toString() + (e.line ? " (dòng " + e.line + ")" : ""));
    }
    app.endUndoGroup();

    var f = new File("D:/Test/_phan_tich_video/build_log.txt");
    f.encoding = "UTF-8"; f.open("w"); f.write(LOG.join("\n")); f.close();
})();
