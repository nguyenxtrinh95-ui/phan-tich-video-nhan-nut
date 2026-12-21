// Dựng STT 3 BẤM NÚT – HỘI TỤ (00:05–00:09 của video chính) cho lễ ra mắt BDX - bản 6 người bấm.
// Theo kịch bản "KB_Video bấm nút_Ra mắt BDX" - tab V2_Bấm nút 6 người, STT 3.
// Cần chạy dung_video_cho.jsx và dung_dem_nguoc.jsx trước.
// File phải lưu UTF-8 CÓ BOM. Log ghi vào build_log_stt3.txt cạnh file script.
//
// Mốc thời gian trong đoạn (cộng 5 s để ra timecode video chính):
//   0,00  bấm: 6 vòng lóe sáng, phát sóng; 6 tia bắn từ các vòng vào tâm (giữa vòng 3 và 4)
//   0,55  tia chạm tâm, lõi sáng vành 6 điểm bừng lên; năng lượng tiếp tục chảy vào lõi
//   0,6–3,7  vòng tắt dần, lõi xoay nhanh dần, tia sáng quanh lõi mạnh dần
//   3,72  chớp trắng toàn màn (00:08:22) - đặt tiếng boom ở khung này
//   3,9–4,6  flash tắt dần, còn lõi sáng làm điểm xuất phát cho STT 4
// Màn phụ tách thành TRÁI và PHẢI: tia chạy từ mép ngoài vào mép trong (phía màn chính).
(function () {
    var LOG = [];
    function log(s) { LOG.push(s); }
    var LOG_FILE = new File(new File($.fileName).parent.fsName + "/build_log_stt3.txt");
    $.evalFile(new File(new File($.fileName).parent.fsName + "/bo_tri_nut.jsx"));
    var BT = BO_TRI_NUT;                        // bố cục vòng nút: 6 vòng (mặc định) hoặc 5 vòng (project "5nut")
    function writeLog() {
        LOG_FILE.encoding = "UTF-8";
        LOG_FILE.open("w"); LOG_FILE.write(LOG.join("\n")); LOG_FILE.close();
    }

    var FPS = 30, SEG_START = 5, SEG = 4.6;     // đoạn 5–9 s, đuôi flash kéo tới 9,6 s
    var FLASH = 3.72;                           // khung chớp trắng (thời gian trong đoạn)
    var MAIN_W = 3328, MAIN_H = 1536, SIDE_W = 1200, SIDE_H = 1536;
    var CYAN = [0.25, 0.85, 1.0], VIOLET = [0.62, 0.42, 1.0], WHITE = [1, 1, 1],
        ICE = [0.6, 0.92, 1.0];
    var CORE = [1664, 560];                     // tâm hội tụ: giữa vòng 3 và vòng 4
    var SIDE_NAME = "VIDEO CHINH - LED phu 1200x1536";
    var LEFT_NAME = "VIDEO CHINH - LED phu TRAI 1200x1536";
    var RIGHT_NAME = "VIDEO CHINH - LED phu PHAI 1200x1536";

    var proj = app.project;

    // ---------- tiện ích (giống dung_video_cho.jsx) ----------
    function findItem(name, type) {
        for (var i = 1; i <= proj.numItems; i++) {
            var it = proj.item(i);
            if (it.name === name && (!type || it.typeName === type)) return it;
        }
        return null;
    }
    function tr(layer, name) { return layer.property("ADBE Transform Group").property(name); }
    function addGroup(layer, name) {
        var g = layer.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
        g.name = name;
        return g;
    }
    function vecs(g) { return g.property("ADBE Vectors Group"); }
    function groupOpacity(g) { return g.property("ADBE Vector Transform Group").property("ADBE Vector Group Opacity"); }
    function addEllipse(g, d, pos) {
        var e = vecs(g).addProperty("ADBE Vector Shape - Ellipse");
        e.property("ADBE Vector Ellipse Size").setValue([d, d]);
        if (pos) e.property("ADBE Vector Ellipse Position").setValue(pos);
        return e;
    }
    function addRect(g, w, h) {
        var e = vecs(g).addProperty("ADBE Vector Shape - Rect");
        e.property("ADBE Vector Rect Size").setValue([w, h]);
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
            fx.property("ADBE Gaussian Blur 2-0003").setValue(0); // không cắt vệt mờ theo biên layer
            return fx;
        } catch (e) { log("Blur lỗi trên " + layer.name + ": " + e.toString()); }
        return null;
    }
    function removeLayersWithPrefix(comp, prefix) {
        for (var i = comp.numLayers; i >= 1; i--) {
            if (comp.layer(i).name.indexOf(prefix) === 0) comp.layer(i).remove();
        }
    }

    // ---------- biểu thức dùng chung ----------
    // trượt của tia: 0→1 trong [t0, t0+d], nhanh dần
    function beamTrim(t0, d) {
        var u = "var u = Math.min(Math.max((time - " + t0 + ") / " + d + ", 0), 1);\n";
        return {
            end: u + "100 * u * u",
            start: u + "var v = Math.max(0, (u - 0.35) / 0.65); 100 * v * v * (time > " + (t0 + d) + " ? 0 : 1) + (time > " + (t0 + d) + " ? 100 : 0)"
        };
    }
    // chớp trắng: lên 3,55→3,72, giữ tới 3,9, tắt dần tới 4,6
    var FLASH_EXPR = "time < 3.55 ? 0 : (time < " + FLASH + " ? linear(time, 3.55, " + FLASH + ", 0, 100) : (time < 3.9 ? 100 : linear(time, 3.9, 4.6, 100, 0)))";
    // dòng năng lượng chảy sau khi tia chạm đích, mạnh dần tới lúc flash
    var STREAM_OPA = "time < 0.5 ? 0 : (time < " + FLASH + " ? linear(time, 0.5, 0.8, 0, 60) + linear(time, 1, 3.6, 0, 40) : 0)";

    function addFlash(c) {
        var F = c.layers.addSolid(WHITE, "chop trang toan man", c.width, c.height, 1, SEG);
        tr(F, "ADBE Opacity").expression = FLASH_EXPR;
        return F;
    }

    // ================= PRECOMP: LÕI SÁNG VÀNH 6 ĐIỂM =================
    function makeCore(pre) {
        var c = proj.items.addComp(BT.coreName, 900, 900, 1, SEG, FPS);
        c.parentFolder = pre;
        var ctr = [450, 450];

        var halo = c.layers.addShape(); halo.name = "quang tim";
        var hg = addGroup(halo, "quang"); addEllipse(hg, 640); addFill(hg, VIOLET, 35);
        addBlur(halo, 90);
        tr(halo, "ADBE Position").setValue(ctr);

        var arcs = c.layers.addShape(); arcs.name = "cung ngoai";
        for (var a = 0; a < 3; a++) {
            var ag = addGroup(arcs, "cung " + (a + 1)); addEllipse(ag, 700); addStroke(ag, VIOLET, 10, 90, 0, 0);
            var t = addTrim(ag, 0, 18);
            t.property("ADBE Vector Trim Offset").setValue(a * 120);
        }
        tr(arcs, "ADBE Position").setValue(ctr);
        tr(arcs, "ADBE Rotate Z").expression = "-time * 160";
        arcs.blendingMode = BlendingMode.ADD;

        var rim = c.layers.addShape(); rim.name = "vanh " + BT.n + " diem";   // mỗi điểm là một người bấm
        var rg = addGroup(rim, "vanh"); addEllipse(rg, 600); addStroke(rg, CYAN, 8, 100, 0, 0);
        for (var d = 0; d < BT.n; d++) {
            var ang = d * 2 * Math.PI / BT.n - Math.PI / 2;
            var dg = addGroup(rim, "diem sang " + (d + 1));
            addEllipse(dg, 54, [Math.cos(ang) * 300, Math.sin(ang) * 300]);
            addFill(dg, WHITE, 100);
        }
        tr(rim, "ADBE Position").setValue(ctr);
        rim.blendingMode = BlendingMode.ADD;
        addGlow(rim, 30, 26, 2.0);

        var dash = c.layers.addShape(); dash.name = "vanh dut trong";
        var dsg = addGroup(dash, "vanh dut"); addEllipse(dsg, 440); addStroke(dsg, ICE, 5, 85, 14, 18);
        tr(dash, "ADBE Position").setValue(ctr);
        tr(dash, "ADBE Rotate Z").expression = "time * 220";
        dash.blendingMode = BlendingMode.ADD;

        var core = c.layers.addShape(); core.name = "loi trang";
        var cg1 = addGroup(core, "loi mo"); addEllipse(cg1, 260); addFill(cg1, ICE, 80);
        var cg2 = addGroup(core, "loi"); addEllipse(cg2, 140); addFill(cg2, WHITE, 100);
        tr(core, "ADBE Position").setValue(ctr);
        tr(core, "ADBE Scale").expression = "var s = 100 + 8 * Math.sin(time * 2 * Math.PI * 3); [s, s]";
        core.blendingMode = BlendingMode.ADD;
        addBlur(core, 18);
        addGlow(core, 20, 60, 2.5);
        return c;
    }

    // ================= PRECOMP STT 3 MÀN CHÍNH =================
    function buildMainSeg(pre, ring, coreComp) {
        var c = proj.items.addComp("STT3 hoi tu - LED chinh", MAIN_W, MAIN_H, 1, SEG, FPS);
        c.parentFolder = pre;
        var cx = MAIN_W / 2;
        var centers = BT.centers, inT = BT.inT, outT = BT.outT, NR = BT.n;

        // đường nối của STT 2 tắt nhanh lúc bấm
        var link = c.layers.addShape(); link.name = "duong noi cac vong (tat)";
        tr(link, "ADBE Position").setValue([0, 0]); tr(link, "ADBE Anchor Point").setValue([0, 0]);
        var lg = addGroup(link, "vach chay"); addPath(lg, centers, inT, outT, false); addStroke(lg, CYAN, 5, 90, 26, 34);
        flowDash(link, "vach chay", "-(750 + 144 * time)");
        tr(link, "ADBE Opacity").expression = "linear(time, 0, 0.35, 100, 0)";
        link.blendingMode = BlendingMode.ADD;
        addGlow(link, 30, 16, 1.2);

        // 6 vòng: tiếp tốc độ cuối STT 2 (4x), lóe lúc bấm rồi tắt dần khi năng lượng rút vào lõi
        for (var r2 = 0; r2 < NR; r2++) {
            var R = c.layers.add(ring);
            R.name = "vong " + (r2 + 1);
            tr(R, "ADBE Position").setValue(centers[r2]);
            tr(R, "ADBE Rotate Z").setValue(r2 * 23);
            R.timeRemapEnabled = true;
            R.property("ADBE Time Remapping").expression = "(12.5 + 4 * time + 1.2 * time * time) % 15";
            tr(R, "ADBE Scale").expression = BT.scaleExpr(
                "var s = 106 + 12 * Math.exp(-6 * time) - (time > 0.6 ? linear(time, 0.6, 1.4, 0, 12) : 0); [s, s]");
            tr(R, "ADBE Opacity").expression =
                "time < 0.6 ? 100 : (time < 1.4 ? linear(time, 0.6, 1.4, 100, 40) : (time < 3.6 ? linear(time, 1.4, 3.6, 40, 25) : linear(time, 3.6, " + FLASH + ", 25, 0)))";
            R.blendingMode = BlendingMode.ADD;
            var gl = addGlow(R, 65, 18, 0.5);
            if (gl) gl.property("ADBE Glo2-0004").expression = "1.55 + 2 * Math.exp(-6 * time) - linear(time, 0.6, 1.4, 0, 0.8)";

            var W = c.layers.addShape(); W.name = "song luc bam " + (r2 + 1);
            var wg = addGroup(W, "song"); addEllipse(wg, 400); addStroke(wg, WHITE, 10, 100, 0, 0);
            tr(W, "ADBE Position").setValue(centers[r2]);
            tr(W, "ADBE Scale").expression = BT.scaleExpr("var s = ease(time, 0, 0.7, 100, 190); [s, s]");
            tr(W, "ADBE Opacity").expression = "linear(time, 0, 0.7, 100, 0)";
            W.blendingMode = BlendingMode.ADD;
            addGlow(W, 20, 24, 1.5);
        }

        // 6 tia: từ tâm mỗi vòng cong nhẹ lên rồi vào lõi; sau khi chạm đích còn dòng năng lượng chảy vào
        var bt = beamTrim(0.05, 0.5);
        for (var b = 0; b < NR; b++) {
            var P = centers[b], dx = CORE[0] - P[0], dy = CORE[1] - P[1], ad = Math.abs(dx);
            var verts = [P, CORE], iT = [[0, 0], [-dx * 0.3, -0.12 * ad]], oT = [[dx * 0.4, dy * 0.4 - 0.25 * ad], [0, 0]];
            var B = c.layers.addShape(); B.name = "tia nang luong " + (b + 1);
            tr(B, "ADBE Position").setValue([0, 0]); tr(B, "ADBE Anchor Point").setValue([0, 0]);
            var g1 = addGroup(B, "tia"); addPath(g1, verts, iT, oT, false); addStroke(g1, WHITE, 16, 100, 0, 0);
            var t1 = addTrim(g1, 0, 0);
            t1.property("ADBE Vector Trim End").expression = bt.end;
            t1.property("ADBE Vector Trim Start").expression = bt.start;
            var g2 = addGroup(B, "dong chay"); addPath(g2, verts, iT, oT, false); addStroke(g2, CYAN, 6, 100, 40, 60);
            groupOpacity(g2).expression = STREAM_OPA;
            B.blendingMode = BlendingMode.ADD;
            addGlow(B, 15, 30, 2.0);
        }
        for (var b2 = 0; b2 < NR; b2++) flowDash(c.layer("tia nang luong " + (b2 + 1)), "dong chay", "-(time * 260 + 60 * time * time)");

        // hạt năng lượng bị hút vào lõi
        for (var p = 0; p < 70; p++) {
            var D = c.layers.addShape(); D.name = "hat hut vao " + (p + 1);
            var dg = addGroup(D, "hat"); addEllipse(dg, 6 + (p % 4) * 3); addFill(dg, (p % 3) ? ICE : WHITE, 100);
            var head = "seedRandom(index, true);\n" +
                "var a0 = random(0, 2 * Math.PI), R0 = random(450, 1500), per = random(0.45, 0.9), ph = random(0, 1);\n" +
                "var u = (time / per + ph) % 1;\n";
            tr(D, "ADBE Position").expression = head +
                "var r = R0 * Math.pow(1 - u, 2), a = a0 + 1.6 * u;\n" +
                "[" + CORE[0] + " + Math.cos(a) * r, " + CORE[1] + " + Math.sin(a) * r * 0.55]";
            tr(D, "ADBE Opacity").expression = head +
                "var w = time < 0.5 || time > " + FLASH + " ? 0 : linear(time, 0.5, 1.0, 0, 100);\n" +
                "w * Math.min(u / 0.15, 1) * Math.min((1 - u) / 0.1, 1)";
            D.blendingMode = BlendingMode.ADD;
        }

        // tia sáng quanh lõi, mạnh dần trước flash
        var rays = c.layers.addShape(); rays.name = "tia sang quanh loi";
        for (var k = 0; k < 24; k++) {
            var ang = k * Math.PI / 12, r0 = 280, r1 = (k % 2) ? 1100 : 1500;
            var rg = addGroup(rays, "tia " + (k + 1));
            addPath(rg, [[Math.cos(ang) * r0, Math.sin(ang) * r0], [Math.cos(ang) * r1, Math.sin(ang) * r1]], null, null, false);
            addStroke(rg, ICE, (k % 2) ? 5 : 9, 60, 0, 0);
        }
        tr(rays, "ADBE Position").setValue(CORE);
        tr(rays, "ADBE Rotate Z").expression = "time * 25";
        tr(rays, "ADBE Opacity").expression = "time < 3.9 ? linear(time, 2.2, " + FLASH + ", 0, 100) : linear(time, 3.9, 4.4, 100, 0)";
        rays.blendingMode = BlendingMode.ADD;
        addBlur(rays, 6);
        addGlow(rays, 20, 30, 1.5);

        // lõi sáng vành 6 điểm: bừng lên khi tia chạm, xoay nhanh dần, sau flash chậm lại
        var C = c.layers.add(coreComp);
        C.name = "loi sang vanh " + BT.n + " diem";
        tr(C, "ADBE Position").setValue(CORE);
        tr(C, "ADBE Scale").expression = [
            "var s;",
            "if (time < 0.5) s = 0;",
            "else if (time < 0.85) s = ease(time, 0.5, 0.85, 0, 115);",
            "else if (time < 1.1) s = ease(time, 0.85, 1.1, 115, 100);",
            "else if (time < " + FLASH + ") s = linear(time, 1.1, " + FLASH + ", 100, 125) + 4 * Math.sin(time * 2 * Math.PI * 3);",
            "else s = ease(time, " + FLASH + ", 4.6, 140, 100);",
            "[s, s]"
        ].join("\n");
        tr(C, "ADBE Rotate Z").expression =
            "var T = " + FLASH + ", R = 40 * T + 90 * T * T;\n" +
            "time < T ? 40 * time + 90 * time * time : R + 709 * (1 - Math.exp(-3 * (time - T))) / 3 + 30 * (time - T)";
        C.blendingMode = BlendingMode.ADD;

        // sóng lớn lúc flash
        var S = c.layers.addShape(); S.name = "song no luc flash";
        var sg = addGroup(S, "song"); addEllipse(sg, 600); addStroke(sg, WHITE, 30, 100, 0, 0);
        tr(S, "ADBE Position").setValue(CORE);
        tr(S, "ADBE Scale").expression = "var s = time < " + FLASH + " ? 0 : ease(time, " + FLASH + ", 4.5, 50, 900); [s, s]";
        tr(S, "ADBE Opacity").expression = "time < " + FLASH + " ? 0 : linear(time, " + FLASH + ", 4.5, 100, 0)";
        S.blendingMode = BlendingMode.ADD;
        addGlow(S, 20, 40, 2.0);

        addFlash(c);
        return c;
    }

    // ================= PRECOMP STT 3 MÀN PHỤ (hướng màn TRÁI: mép ngoài x=0, mép trong x=1200) =================
    function buildSideSeg(pre) {
        var c = proj.items.addComp("STT3 hoi tu - LED phu (huong trai)", SIDE_W, SIDE_H, 1, SEG, FPS);
        c.parentFolder = pre;
        var yAim = 560;

        // vệt sáng ở mép trong, phía màn chính
        var edge = c.layers.addShape(); edge.name = "vet sang mep trong";
        var eg = addGroup(edge, "vet"); addRect(eg, 140, 1100); addFill(eg, CYAN, 100);
        tr(edge, "ADBE Position").setValue([SIDE_W, yAim]);
        tr(edge, "ADBE Opacity").expression = "time < " + FLASH + " ? linear(time, 0.3, 0.55, 0, 45) + linear(time, 1, 3.6, 0, 40) : linear(time, 3.9, 4.6, 85, 0)";
        edge.blendingMode = BlendingMode.ADD;
        addBlur(edge, 120);

        // 6 tia ngang từ mép ngoài vào mép trong, chụm dần về phía màn chính
        var bt = beamTrim(0.05, 0.42);
        for (var i = 0; i < BT.n; i++) {
            var y0 = 300 + i * 700 / (BT.n - 1), y1 = yAim + (y0 - yAim) * 0.25;
            var verts = [[-20, y0], [SIDE_W + 20, y1]];
            var B = c.layers.addShape(); B.name = "tia sang " + (i + 1);
            tr(B, "ADBE Position").setValue([0, 0]); tr(B, "ADBE Anchor Point").setValue([0, 0]);
            var g1 = addGroup(B, "tia"); addPath(g1, verts, null, null, false); addStroke(g1, WHITE, 14, 100, 0, 0);
            var t1 = addTrim(g1, 0, 0);
            t1.property("ADBE Vector Trim End").expression = bt.end;
            t1.property("ADBE Vector Trim Start").expression = bt.start;
            var g2 = addGroup(B, "dong chay"); addPath(g2, verts, null, null, false); addStroke(g2, CYAN, 5, 100, 40, 60);
            groupOpacity(g2).expression = STREAM_OPA;
            B.blendingMode = BlendingMode.ADD;
            addGlow(B, 15, 26, 2.0);
            flowDash(B, "dong chay", "-(time * 260 + 60 * time * time)");
        }

        // hạt chạy vào phía màn chính, nhanh dần
        for (var p = 0; p < 40; p++) {
            var D = c.layers.addShape(); D.name = "hat chay vao " + (p + 1);
            var dg = addGroup(D, "hat"); addEllipse(dg, 6 + (p % 4) * 3); addFill(dg, (p % 3) ? ICE : WHITE, 100);
            var head = "seedRandom(index, true);\n" +
                "var y0 = random(260, 1080), ph = random(0, 1), k = random(0.8, 1.3);\n" +
                "var u = (ph + k * (0.6 * time + 0.15 * time * time)) % 1;\n";
            tr(D, "ADBE Position").expression = head +
                "[-20 + u * " + (SIDE_W + 40) + ", y0 + (" + yAim + " - y0) * 0.75 * u]";
            tr(D, "ADBE Opacity").expression = head +
                "var w = time < 0.4 || time > " + FLASH + " ? 0 : linear(time, 0.4, 0.9, 0, 100);\n" +
                "w * Math.min(u / 0.1, 1) * Math.min((1 - u) / 0.1, 1)";
            D.blendingMode = BlendingMode.ADD;
        }

        addFlash(c);
        return c;
    }

    app.beginUndoGroup("Dung STT3 hoi tu BDX");
    try {
        if (!proj) throw new Error("Chưa mở project");
        var ring = findItem("Vong cong nghe", "Composition");
        var main = findItem("VIDEO CHINH - LED chinh 3328x1536", "Composition");
        var root = findItem("VIDEO CHINH", "Folder");
        if (!ring) throw new Error("Chưa có bản dựng video chờ: chạy dung_video_cho.jsx trước");
        if (!main || !root) throw new Error("Chưa có video chính: chạy dung_dem_nguoc.jsx trước");

        // ---------- tách màn phụ thành TRÁI / PHẢI (hướng tia ngược nhau) ----------
        var left = findItem(LEFT_NAME, "Composition");
        var right = findItem(RIGHT_NAME, "Composition");
        if (!left) {
            left = findItem(SIDE_NAME, "Composition");
            if (!left) throw new Error("Không thấy comp màn phụ: chạy dung_dem_nguoc.jsx trước");
            left.name = LEFT_NAME;
            log("Đổi tên comp màn phụ thành " + LEFT_NAME);
        }
        if (!right) {
            right = left.duplicate();
            right.name = RIGHT_NAME;
            right.parentFolder = root;
            log("Tạo " + RIGHT_NAME + " (nhân bản từ màn trái)");
        }

        // ---------- thư mục, dọn bản STT 3 cũ ----------
        var oldPre = findItem("_precomp STT3", "Folder");
        if (oldPre) { oldPre.remove(); log("Đã xóa precomp STT 3 cũ."); }
        var pre = proj.items.addFolder("_precomp STT3");
        pre.parentFolder = root;

        var coreComp = makeCore(pre);
        var segMain = buildMainSeg(pre, ring, coreComp);
        var segSide = buildSideSeg(pre);

        function placeSeg(comp, seg, mirror) {
            removeLayersWithPrefix(comp, "STT3");
            var S = comp.layers.add(seg);
            S.name = "STT3 - hoi tu (00:05-00:09)";
            S.startTime = SEG_START;
            S.outPoint = SEG_START + SEG;
            S.blendingMode = BlendingMode.ADD;
            if (mirror) tr(S, "ADBE Scale").setValue([-100, 100]);
            for (var i = 1; i <= comp.numLayers; i++) {
                if (comp.layer(i).name.indexOf("HUONG DAN") === 0) comp.layer(i).moveToBeginning();
            }
        }
        placeSeg(main, segMain, false);
        placeSeg(left, segSide, false);
        placeSeg(right, segSide, true);  // màn phải: lật ngang để tia chạy từ mép phải vào

        // ---------- comp xem thử: màn trái / phải dùng đúng comp ----------
        var prev = findItem("XEM THU - VIDEO CHINH ghep 3 man (khong xuat)", "Composition");
        if (prev) {
            for (var j = 1; j <= prev.numLayers; j++) {
                var L = prev.layer(j);
                if (L.name === "LED phu trai" && L.source !== left) L.replaceSource(left, false);
                if (L.name === "LED phu phai" && L.source !== right) L.replaceSource(right, false);
            }
        }

        log("Xong STT 3. " + segMain.name + " (" + segMain.numLayers + " layer) | " + segSide.name + " (" + segSide.numLayers + " layer)");
    } catch (e) {
        log("LỖI: " + e.toString() + (e.line ? " (dòng " + e.line + ")" : ""));
    }
    app.endUndoGroup();
    writeLog();
})();
