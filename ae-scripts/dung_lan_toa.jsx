// Dựng STT 4 LAN TỎA – KẾT NỐI (00:09–00:14 của video chính) cho lễ ra mắt BDX - bản 6 người bấm.
// Theo kịch bản "KB_Video bấm nút_Ra mắt BDX" - tab V2_Bấm nút 6 người, STT 4.
// Cần chạy dung_video_cho.jsx, dung_dem_nguoc.jsx, dung_hoi_tu.jsx trước, và có du_lieu_ban_do_vn.jsx
// cùng thư mục (sinh bởi tools/tao_du_lieu_ban_do.py từ bản đồ 34 tỉnh, thành trên bdx.tkstandardtech.com).
// File phải lưu UTF-8 CÓ BOM. Log ghi vào build_log_stt4.txt cạnh file script.
//
// Mốc thời gian trong đoạn (cộng 9 s ra timecode video chính):
//   0,0–0,6  đuôi flash của STT 3 tắt dần
//   0,6      lõi sáng thu nhỏ thành tâm mạng; đường dữ liệu bắn sang hai màn phụ (tới mép lúc ~1,0)
//   0,6–2,7  mạng lưới lan theo cây từ lõi tới 34 tỉnh, thành; tỉnh nào có đường tới thì sáng lên;
//            QĐ. Hoàng Sa (nối từ Đà Nẵng) và QĐ. Trường Sa (nối từ Khánh Hòa) sáng ~1,3
//   0,8–4,3  điểm sáng doanh nghiệp, hộ kinh doanh bật lên khắp nơi; lưới phụ nối các tỉnh với nhau
//   màn phụ: đường dữ liệu tràn sang từ mép trong, lan lên; icon văn phòng, cửa hàng, nhà máy sáng lần lượt
(function () {
    var LOG = [];
    function log(s) { LOG.push(s); }
    var HERE = new File($.fileName).parent.fsName;
    $.evalFile(new File(HERE + "/bo_tri_nut.jsx"));
    var BT = BO_TRI_NUT;                        // chỉ dùng tên lõi sáng (5 hoặc 6 điểm)
    var LOG_FILE = new File(HERE + "/build_log_stt4.txt");
    function writeLog() {
        LOG_FILE.encoding = "UTF-8";
        LOG_FILE.open("w"); LOG_FILE.write(LOG.join("\n")); LOG_FILE.close();
    }

    var FPS = 30, SEG_START = 9, SEG = 5;
    // Comp STT 4 dài thêm TAIL giây (không hiện trong STT 4, layer vẫn cắt ở giây 14):
    // STT 5 phát tiếp đoạn này, các tia sáng rút ngược về bản đồ / lõi rồi mới hiện logo.
    var TAIL = 1, RT = SEG;                     // RT: mốc bắt đầu rút (thời gian trong comp STT 4)
    var MAIN_W = 3328, MAIN_H = 1536, SIDE_W = 1200, SIDE_H = 1536;
    var CYAN = [0.25, 0.85, 1.0], VIOLET = [0.62, 0.42, 1.0], WHITE = [1, 1, 1],
        ICE = [0.6, 0.92, 1.0], GOLD = [1.0, 0.9, 0.62];
    // màu bản đồ theo website (mặt trên tím nhạt, mặt bên tím đậm, viền trắng), chỉnh cho nền tối
    var MAP_TOP = [0.56, 0.44, 0.86], MAP_SIDE = [0.19, 0.13, 0.30];
    var SIDE_Y = [640, 700, 760];               // các đường dữ liệu đi sang màn phụ ở độ cao này
    var T_NET = 0.6, T_EDGE = 1.0;              // bắt đầu lan; lúc đường dữ liệu chạm mép màn chính
    var LEFT_NAME = "VIDEO CHINH - LED phu TRAI 1200x1536";
    var RIGHT_NAME = "VIDEO CHINH - LED phu PHAI 1200x1536";

    var proj = app.project;

    // ---------- tiện ích (giống các script trước) ----------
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
    function addEllipse(g, d) {
        var e = vecs(g).addProperty("ADBE Vector Shape - Ellipse");
        e.property("ADBE Vector Ellipse Size").setValue([d, d]);
        return e;
    }
    function addRect(g, w, h, pos) {
        var e = vecs(g).addProperty("ADBE Vector Shape - Rect");
        e.property("ADBE Vector Rect Size").setValue([w, h]);
        if (pos) e.property("ADBE Vector Rect Position").setValue(pos);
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
    // đường cong từ a tới b với tiếp tuyến ra o (tại a) và vào i (tại b)
    function addCurve(g, a, b, o, i) { return addPath(g, [a, b], [[0, 0], i], [o, [0, 0]], false); }
    function addStroke(g, color, width, opacity, dash, gap) {
        var s = vecs(g).addProperty("ADBE Vector Graphic - Stroke");
        s.property("ADBE Vector Stroke Color").setValue(color);
        s.property("ADBE Vector Stroke Width").setValue(width);
        s.property("ADBE Vector Stroke Opacity").setValue(opacity);
        s.property("ADBE Vector Stroke Line Cap").setValue(2);
        s.property("ADBE Vector Stroke Line Join").setValue(2);
        if (dash) {
            var ds = s.property("ADBE Vector Stroke Dashes");
            ds.addProperty("ADBE Vector Stroke Dash 1").setValue(dash);
            ds.addProperty("ADBE Vector Stroke Gap 1").setValue(gap);
        }
        return s;
    }
    // Offset của nét đứt bị ẩn tới khi được addProperty tường minh.
    function dashFlow(stroke, expr, where) {
        try {
            var ds = stroke.property("ADBE Vector Stroke Dashes");
            var off = ds.canAddProperty("ADBE Vector Stroke Offset")
                ? ds.addProperty("ADBE Vector Stroke Offset")
                : ds.property("ADBE Vector Stroke Offset");
            off.expression = expr;
        } catch (e) { log("Không cho nét đứt chạy được (" + where + "): " + e.toString()); }
    }
    function addFill(g, color, opacity, evenOdd) {
        var f = vecs(g).addProperty("ADBE Vector Graphic - Fill");
        f.property("ADBE Vector Fill Color").setValue(color);
        f.property("ADBE Vector Fill Opacity").setValue(opacity);
        if (evenOdd) { try { f.property("ADBE Vector Fill Rule").setValue(2); } catch (e) {} }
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
    function newShape(c, name) {
        var L = c.layers.addShape();
        L.name = name;
        tr(L, "ADBE Position").setValue([0, 0]);
        tr(L, "ADBE Anchor Point").setValue([0, 0]);
        return L;
    }
    function addText(comp, name, text, font, size, color, pos) {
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
        td.tracking = 20;
        td.justification = ParagraphJustification.CENTER_JUSTIFY;
        tp.setValue(td);
        var r = L.sourceRectAtTime(0, false);
        tr(L, "ADBE Anchor Point").setValue([r.left + r.width / 2, r.top + r.height / 2]);
        tr(L, "ADBE Position").setValue(pos);
        return L;
    }
    function removeLayersWithPrefix(comp, prefix) {
        for (var i = comp.numLayers; i >= 1; i--) {
            if (comp.layer(i).name.indexOf(prefix) === 0) comp.layer(i).remove();
        }
    }
    function pathLen(pts) {
        var L = 0;
        for (var i = 1; i < pts.length; i++) L += Math.sqrt(Math.pow(pts[i][0] - pts[i - 1][0], 2) + Math.pow(pts[i][1] - pts[i - 1][1], 2));
        return L;
    }

    // ---------- biểu thức dùng chung ----------
    function popScale(t0, peak) {
        return "var t0 = " + f3(t0) + ";\n" +
            "var s = time < t0 ? 0 : (time < t0 + 0.2 ? ease(time, t0, t0 + 0.2, 0, " + peak + ") : ease(time, t0 + 0.2, t0 + 0.45, " + peak + ", 100)); [s, s]";
    }
    function revealOpacity(t0, d, max) {
        return "linear(time, " + f3(t0) + ", " + f3(t0 + d) + ", 0, " + (max || 100) + ")";
    }
    // thu nhỏ về 0 khi tia rút qua (biểu thức scale kết thúc bằng "[s, s]")
    function shrinkAt(expr, r0, d) {
        return expr.replace(/\[s, s\]\s*$/, "var kR = time < " + f3(r0) + " ? 1 : ease(time, " + f3(r0) + ", " + f3(r0 + (d || 0.15)) + ", 1, 0); [s * kR, s * kR]");
    }
    // dây dữ liệu: nền mảnh mọc theo đường, đầu sao chổi sáng chạy trước, sau đó gói tin chạy mãi
    // r0–r1: pha rút (đầu xa lùi ngược về điểm xuất phát, sao chổi chạy ngược theo)
    function addDataLine(L, name, buildPath, t0, t1, color, width, r0, r1) {
        var u = "var e = linear(time, " + f3(t0) + ", " + f3(t1) + ", 0, 100) * ease(time, " + f3(r0) + ", " + f3(r1) + ", 1, 0);\n";
        var g1 = addGroup(L, name + " nen");
        buildPath(g1); addStroke(g1, color, width, 75, 0, 0);
        addTrim(g1, 0, 0).property("ADBE Vector Trim End").expression = u + "e";
        var g2 = addGroup(L, name + " sao choi");
        buildPath(g2); addStroke(g2, WHITE, width * 2.4, 100, 0, 0);
        var t2 = addTrim(g2, 0, 0);
        t2.property("ADBE Vector Trim End").expression = u + "e";
        t2.property("ADBE Vector Trim Start").expression = u + "Math.max(0, e - 14)";
        gtr(g2, "ADBE Vector Group Opacity").expression = "(time >= " + f3(t0) + " && time <= " + f3(t1 + 0.08) + ") || (time >= " + f3(r0) + " && time < " + f3(r1) + ") ? 100 : 0";
        var g3 = addGroup(L, name + " goi tin");
        buildPath(g3);
        addTrim(g3, 0, 100).property("ADBE Vector Trim End").expression = u + "time < " + f3(t1) + " ? 100 : e";
        var s3 = addStroke(g3, WHITE, width * 1.4, 100, 5, 46);
        dashFlow(s3, "-time * 140", L.name);
        gtr(g3, "ADBE Vector Group Opacity").expression = "time < " + f3(t1) + " ? 0 : linear(time, " + f3(t1) + ", " + f3(t1 + 0.4) + ", 0, 90)";
    }

    // ================= PRECOMP: BẢN ĐỒ 34 TỈNH =================
    function buildMap(pre, M) {
        var c = proj.items.addComp("STT4 ban do 34 tinh", MAIN_W, MAIN_H, 1, SEG + TAIL, FPS);
        c.parentFolder = pre;
        function addRings(g, polys, dy) {
            for (var p = 0; p < polys.length; p++)
                for (var r = 0; r < polys[p].length; r++) {
                    var v = polys[p][r];
                    if (dy) { var w = []; for (var k = 0; k < v.length; k++) w.push([v[k][0], v[k][1] + dy]); v = w; }
                    addPath(g, v, null, null, true);
                }
        }
        // mặt bên (đổ khối) của mọi tỉnh nằm chung một layer dưới cùng, để không đè lên mặt trên tỉnh bên cạnh
        var sideL = newShape(c, "mat ben ca nuoc");
        for (var sI = 0; sI < M.provinces.length; sI++) {
            var SP = M.provinces[sI];
            var gB = addGroup(sideL, "mat ben " + SP.name);
            addRings(gB, SP.polys, 9); addFill(gB, MAP_SIDE, 100, true);
            gtr(gB, "ADBE Vector Group Opacity").expression = revealOpacity(SP.t + 0.05, 0.5);
        }
        for (var i = 0; i < M.provinces.length; i++) {
            var P = M.provinces[i];
            var L = newShape(c, "tinh " + P.code + " " + P.name);
            var gV = addGroup(L, "vien");
            addRings(gV, P.polys, 0); addStroke(gV, WHITE, 1.8, 90, 0, 0);
            addTrim(gV, 0, 0).property("ADBE Vector Trim End").expression = "linear(time, " + f3(P.t) + ", " + f3(P.t + 0.5) + ", 0, 100)";
            var gS = addGroup(L, "chop sang");
            addRings(gS, P.polys, 0); addFill(gS, [0.85, 0.95, 1], 100, true);
            gtr(gS, "ADBE Vector Group Opacity").expression = "var t0 = " + f3(P.t) + "; time < t0 ? 0 : 45 * Math.exp(-3.5 * (time - t0)) * linear(time, t0, t0 + 0.15, 0, 1)";
            var gT = addGroup(L, "mat tren");
            addRings(gT, P.polys, 0); addFill(gT, MAP_TOP, 72, true);
            gtr(gT, "ADBE Vector Group Opacity").expression = revealOpacity(P.t + 0.05, 0.5);
        }
        // hai quần đảo: đảo sáng trắng, có quầng
        var ISL = [["hoang_sa", "QD Hoang Sa"], ["truong_sa", "QD Truong Sa"]];
        for (var j = 0; j < ISL.length; j++) {
            var I = M.islands[ISL[j][0]];
            var D = newShape(c, ISL[j][1]);
            var gi = addGroup(D, "dao");
            for (var q = 0; q < I.polys.length; q++) addPath(gi, I.polys[q], null, null, true);
            addFill(gi, WHITE, 100, false);
            addStroke(gi, ICE, 2, 100, 0, 0);
            tr(D, "ADBE Opacity").expression = revealOpacity(I.t, 0.4);
            addGlow(D, 20, 14, 1.6);
        }
        return c;
    }

    // ================= PRECOMP STT 4 MÀN CHÍNH =================
    function buildMainSeg(pre, M, mapComp, coreComp, FONT) {
        var c = proj.items.addComp("STT4 lan toa - LED chinh", MAIN_W, MAIN_H, 1, SEG + TAIL, FPS);
        c.parentFolder = pre;
        var CORE = M.core;
        // lịch rút: tia sang màn phụ rút RT+0.25..0.55, cây mạng rút từ ngọn về gốc trong RT+0.35..0.8
        var TM = 0;
        for (var q0 = 0; q0 < M.edges.length; q0++) TM = Math.max(TM, M.edges[q0].t1);
        function rAt(t) { return RT + 0.35 + 0.4 * (1 - Math.min(t, TM) / TM); }

        // bản đồ
        var mapL = c.layers.add(mapComp);
        mapL.name = "ban do 34 tinh";
        // không glow bản đồ: mặt tím nhạt sẽ cháy trắng

        // lưới phụ nối các tỉnh với nhau
        var mesh = newShape(c, "luoi phu ket noi");
        for (var m = 0; m < M.mesh.length; m++) {
            var E = M.mesh[m];
            var g = addGroup(mesh, "noi " + (m + 1));
            addCurve(g, E.a, E.b, E.o, E.i);
            var st = addStroke(g, ICE, 2, 100, 6, 12);
            dashFlow(st, "-time * 40", "luoi phu");
            gtr(g, "ADBE Vector Group Opacity").expression = revealOpacity(E.t0, 0.6, 55) + " * linear(time, " + f3(RT + 0.3) + ", " + f3(RT + 0.6) + ", 1, 0)";
        }
        mesh.blendingMode = BlendingMode.ADD;

        // đường dữ liệu theo cây, mỗi cạnh một layer
        for (var e = 0; e < M.edges.length; e++) {
            var ED = M.edges[e];
            var L = newShape(c, "duong du lieu toi " + ED.to);
            (function (ED) {
                addDataLine(L, "duong", function (g) { addCurve(g, ED.a, ED.b, ED.o, ED.i); }, ED.t0, ED.t1, CYAN, 3, rAt(ED.t1), rAt(ED.t0));
            })(ED);
            L.blendingMode = BlendingMode.ADD;
            addGlow(L, 30, 10, 0.9);
        }

        // đường dữ liệu tràn sang hai màn phụ
        for (var s = 0; s < SIDE_Y.length; s++) {
            for (var side = -1; side <= 1; side += 2) {
                var y = SIDE_Y[s], kx = CORE[0] + side * (150 + (y - SIDE_Y[0]));
                var pts = [CORE, [kx, y], [side < 0 ? -20 : MAIN_W + 20, y]];
                var X = newShape(c, "duong sang man " + (side < 0 ? "trai " : "phai ") + (s + 1));
                (function (pts) {
                    addDataLine(X, "duong", function (g) { addPath(g, pts, null, null, false); }, T_NET + s * 0.04, T_EDGE + s * 0.04, CYAN, 4, RT + 0.25 + s * 0.03, RT + 0.55 + s * 0.03);
                })(pts);
                X.blendingMode = BlendingMode.ADD;
                addGlow(X, 20, 16, 1.6);
            }
        }

        // điểm sáng doanh nghiệp, hộ kinh doanh
        var DCOL = [GOLD, WHITE, ICE];
        var dl = newShape(c, "diem sang doanh nghiep");
        for (var d = 0; d < M.dots.length; d++) {
            var O = M.dots[d];
            var gd = addGroup(dl, "diem " + (d + 1));
            addEllipse(gd, O.s); addFill(gd, DCOL[O.k], 100);
            gtr(gd, "ADBE Vector Position").setValue(O.p);
            gtr(gd, "ADBE Vector Scale").expression = shrinkAt(popScale(O.t0, 170), rAt(O.t0));
            gtr(gd, "ADBE Vector Group Opacity").expression =
                "var t0 = " + f3(O.t0) + "; time < t0 ? 0 : 65 + 25 * Math.sin((time - t0) * 6 + " + (d % 7) + ")";
        }
        addGlow(dl, 40, 7, 0.8);

        // nút mạng: chấm + vòng, bật lên khi đường tới, phát sóng
        var nl = newShape(c, "nut mang luoi");
        for (var n = 0; n < M.nodes.length; n++) {
            var N = M.nodes[n];
            if (N.t <= T_NET + 0.001) continue;    // nút gốc là lõi sáng
            var gn = addGroup(nl, "nut " + N.name);
            var g1 = addGroup(gn, "cham"); addEllipse(g1, 14); addFill(g1, WHITE, 100);
            var g2 = addGroup(gn, "vong"); addEllipse(g2, 34); addStroke(g2, CYAN, 3, 100, 0, 0);
            gtr(gn, "ADBE Vector Position").setValue(N.pos);
            gtr(gn, "ADBE Vector Scale").expression = shrinkAt(popScale(N.t, 170), rAt(N.t));
            var gw = addGroup(nl, "song " + N.name);
            addEllipse(gw, 30); addStroke(gw, ICE, 3, 100, 0, 0);
            gtr(gw, "ADBE Vector Position").setValue(N.pos);
            gtr(gw, "ADBE Vector Scale").expression = "var t0 = " + f3(N.t) + "; var s = time < t0 ? 0 : ease(time, t0, t0 + 0.7, 100, 320); [s, s]";
            gtr(gw, "ADBE Vector Group Opacity").expression = "var t0 = " + f3(N.t) + "; time < t0 ? 0 : linear(time, t0, t0 + 0.7, 90, 0)";
        }
        nl.blendingMode = BlendingMode.ADD;
        addGlow(nl, 30, 10, 1.0);

        // nhãn quần đảo (như trên website)
        var lbl = [["hoang_sa", "QĐ. Hoàng Sa"], ["truong_sa", "QĐ. Trường Sa"]];
        for (var b = 0; b < lbl.length; b++) {
            var T = addText(c, "nhan " + lbl[b][1], lbl[b][1], FONT, 30, [0.88, 0.93, 1], M.island_labels[lbl[b][0]]);
            tr(T, "ADBE Opacity").expression = revealOpacity(M.islands[lbl[b][0]].t + 0.2, 0.5) + " * linear(time, " + f3(RT + 0.3) + ", " + f3(RT + 0.55) + ", 1, 0)";
        }

        // lõi sáng: tiếp từ STT 3 (cùng góc xoay), thu nhỏ thành tâm mạng
        var C = c.layers.add(coreComp);
        C.name = "loi sang (tam mang)";
        tr(C, "ADBE Position").setValue(CORE);
        C.startTime = -4;                       // thời gian trong lõi = thời gian STT 3
        C.inPoint = T_NET;
        C.outPoint = SEG + TAIL;
        tr(C, "ADBE Rotate Z").expression =
            "var tt = time + 4, T = 3.72, R = 40 * T + 90 * T * T;\n" +
            "R + 709 * (1 - Math.exp(-3 * (tt - T))) / 3 + 30 * (tt - T)";
        tr(C, "ADBE Scale").expression =
            "var s = time < 1.5 ? ease(time, " + T_NET + ", 1.5, 100, 26) : 26 + 2 * Math.sin((time - 1.5) * 2 * Math.PI * 1.5); [s, s]";
        C.blendingMode = BlendingMode.ADD;
        return c;
    }

    // ================= ICON NÉT (văn phòng, cửa hàng, nhà máy), tâm (0,0), cao ~120 px =================
    function drawIcon(L, kind) {
        var g = addGroup(L, "icon " + kind);
        if (kind === "van phong") {
            addPath(g, [[-34, 52], [-34, -58], [22, -58], [22, 52]], null, null, false);
            addPath(g, [[22, 52], [22, -18], [54, -18], [54, 52]], null, null, false);
            addPath(g, [[-58, 52], [62, 52]], null, null, false);
            for (var r = 0; r < 4; r++) for (var k = 0; k < 2; k++) addRect(g, 12, 12, [-20 + k * 22, -40 + r * 22]);
            addRect(g, 10, 10, [38, 2]); addRect(g, 10, 10, [38, 24]);
        } else if (kind === "cua hang") {
            addPath(g, [[-58, -28], [-46, -62], [46, -62], [58, -28]], null, null, false);
            var xs = [-58, -29, 0, 29, 58], v = [], iT = [], oT = [];
            for (var i = 0; i < xs.length; i++) { v.push([xs[i], -28]); iT.push([0, 20]); oT.push([0, 20]); }
            addPath(g, v, iT, oT, false);
            addPath(g, [[-48, -14], [-48, 52], [48, 52], [48, -14]], null, null, false);
            addPath(g, [[-12, 52], [-12, 12], [12, 12], [12, 52]], null, null, false);
            addRect(g, 20, 18, [-30, 14]); addRect(g, 20, 18, [30, 14]);
        } else {
            addPath(g, [[-62, 52], [-62, -4], [-32, -26], [-32, -4], [-2, -26], [-2, -4], [28, -26], [28, -4], [38, -4], [38, -66], [56, -66], [56, 52]], null, null, true);
            addPath(g, [[-72, 52], [70, 52]], null, null, false);
            addRect(g, 14, 14, [-44, 22]); addRect(g, 14, 14, [-16, 22]); addRect(g, 14, 14, [12, 22]);
        }
        addStroke(g, WHITE, 5, 100, 0, 0);
        return g;
    }

    // ================= PRECOMP STT 4 MÀN PHỤ (hướng màn TRÁI: mép trong x=1200) =================
    function buildSideSeg(pre) {
        var c = proj.items.addComp("STT4 lan toa - LED phu (huong trai)", SIDE_W, SIDE_H, 1, SEG + TAIL, FPS);
        c.parentFolder = pre;
        var SPEED = 720;
        var t0 = T_EDGE - 0.05;
        // ba đường vào icon (khớp 3 đường từ màn chính) + hai nhánh trang trí rẽ ra từ đường 1 và 3,
        // không bắt đầu ở mép trong, để ở mép màn chỉ có đúng 3 tia nối sang
        var routes = [
            { pts: [[1220, SIDE_Y[0]], [990, SIDE_Y[0]], [760, 410], [760, 362]], icon: "van phong", c: [760, 255], arrive: 1.75 },
            { pts: [[1220, SIDE_Y[1]], [720, SIDE_Y[1]], [500, 480], [418, 480]], icon: "cua hang", c: [310, 480], arrive: 2.25 },
            { pts: [[1220, SIDE_Y[2]], [1010, SIDE_Y[2]], [830, 940], [618, 940]], icon: "nha may", c: [510, 940], arrive: 2.75 },
            { pts: [[1110, SIDE_Y[0]], [1110, 180], [980, 50]], icon: null, from: 0, at: 110 },
            { pts: [[1100, SIDE_Y[2]], [1100, 820], [330, 820], [160, 650], [160, 120]], icon: null, from: 2, at: 120 }
        ];
        for (var r = 0; r < routes.length; r++) {
            var R = routes[r];
            var dur = pathLen(R.pts) / SPEED;
            var a, b;
            if (R.from !== undefined) {
                // nhánh: bắt đầu khi xung sáng của đường mẹ đi tới điểm rẽ
                var P = routes[R.from];
                a = P.a + (P.b - P.a) * R.at / P.len; b = a + dur;
                R.r0 = RT; R.r1 = RT + 0.25;           // nhánh rút xong trước khi đường mẹ lùi qua điểm rẽ
            } else {
                a = Math.max(t0, R.arrive - dur); b = a + dur;
                if (a > t0) { b = R.arrive; }
            }
            if (R.r0 === undefined) { R.r0 = RT; R.r1 = RT + 0.35; }   // rút về mép trong, sang màn chính
            R.a = a; R.b = b; R.len = pathLen(R.pts); R.t = b;
            var L = newShape(c, "duong du lieu " + (r + 1) + (R.icon ? " - " + R.icon : ""));
            (function (pts) {
                addDataLine(L, "duong", function (g) { addPath(g, pts, null, null, false); }, a, b, CYAN, 4, R.r0, R.r1);
            })(R.pts);
            // chấm ở các góc gãy
            var gk = addGroup(L, "cham goc");
            for (var k = 1; k < R.pts.length - 1; k++) {
                var e = vecs(gk).addProperty("ADBE Vector Shape - Ellipse");
                e.property("ADBE Vector Ellipse Size").setValue([14, 14]);
                e.property("ADBE Vector Ellipse Position").setValue(R.pts[k]);
            }
            addFill(gk, WHITE, 100);
            gtr(gk, "ADBE Vector Group Opacity").expression = revealOpacity(a + 0.2, 0.3) + " * linear(time, " + f3(R.r0) + ", " + f3(R.r1) + ", 1, 0)";
            L.blendingMode = BlendingMode.ADD;
            addGlow(L, 20, 16, 1.6);
        }
        // icon: huy hiệu tròn bật lên khi đường tới, rồi nhịp sáng
        for (var i = 0; i < routes.length; i++) {
            var Q = routes[i];
            if (!Q.icon) continue;
            var I = c.layers.addShape(); I.name = "icon " + Q.icon;
            tr(I, "ADBE Position").setValue(Q.c);
            var gb = addGroup(I, "huy hieu");
            addEllipse(gb, 190); addStroke(gb, CYAN, 5, 100, 0, 0); addFill(gb, VIOLET, 30);
            var go = addGroup(I, "vanh dut");
            addEllipse(go, 228); addStroke(go, ICE, 3, 80, 10, 14);
            gtr(go, "ADBE Vector Rotation").expression = "time * 40";
            drawIcon(I, Q.icon);
            tr(I, "ADBE Scale").expression = shrinkAt(popScale(Q.t, 125), Q.r0, 0.2);
            I.blendingMode = BlendingMode.ADD;
            var gl = addGlow(I, 30, 18, 1.2);
            if (gl) gl.property("ADBE Glo2-0004").expression =
                "var t0 = " + f3(Q.t) + "; time < t0 ? 0 : 1.1 + 2.4 * Math.exp(-4 * (time - t0)) + 0.25 * Math.sin((time - t0) * 5)";
            var W = c.layers.addShape(); W.name = "song icon " + Q.icon;
            var gw = addGroup(W, "song"); addEllipse(gw, 190); addStroke(gw, WHITE, 6, 100, 0, 0);
            tr(W, "ADBE Position").setValue(Q.c);
            tr(W, "ADBE Scale").expression = "var t0 = " + f3(Q.t) + "; var s = time < t0 ? 0 : ease(time, t0, t0 + 0.8, 100, 190); [s, s]";
            tr(W, "ADBE Opacity").expression = "var t0 = " + f3(Q.t) + "; time < t0 ? 0 : linear(time, t0, t0 + 0.8, 100, 0)";
            W.blendingMode = BlendingMode.ADD;
            log("Màn phụ: icon " + Q.icon + " sáng lúc " + f3(Q.t + SEG_START) + " s");
        }
        // điểm sáng lấp lánh
        var dl = newShape(c, "diem sang");
        for (var d = 0; d < 36; d++) {
            var gd = addGroup(dl, "diem " + (d + 1));
            addEllipse(gd, 6 + (d % 4) * 3); addFill(gd, (d % 3) ? ICE : GOLD, 100);
            var x = 80 + Math.random() * 1040, y = 120 + Math.random() * 1000, td = 1.3 + Math.random() * 3.0;
            gtr(gd, "ADBE Vector Position").setValue([x, y]);
            gtr(gd, "ADBE Vector Scale").expression = popScale(td, 220);
            gtr(gd, "ADBE Vector Group Opacity").expression =
                "var t0 = " + f3(td) + "; time < t0 ? 0 : 60 + 40 * Math.sin((time - t0) * 6 + " + (d % 7) + ")";
        }
        tr(dl, "ADBE Opacity").expression = "linear(time, " + f3(RT) + ", " + f3(RT + 0.3) + ", 100, 0)";
        dl.blendingMode = BlendingMode.ADD;
        addGlow(dl, 30, 10, 1.6);
        return c;
    }

    app.beginUndoGroup("Dung STT4 lan toa BDX");
    try {
        if (!proj) throw new Error("Chưa mở project");
        var dataFile = new File(HERE + "/du_lieu_ban_do_vn.jsx");
        if (!dataFile.exists) throw new Error("Thiếu du_lieu_ban_do_vn.jsx cạnh script");
        $.evalFile(dataFile);
        var M = BAN_DO_VN;
        log("Dữ liệu bản đồ: " + M.provinces.length + " tỉnh, " + M.edges.length + " đường, " + M.dots.length + " điểm");

        var main = findItem("VIDEO CHINH - LED chinh 3328x1536", "Composition");
        var left = findItem(LEFT_NAME, "Composition");
        var right = findItem(RIGHT_NAME, "Composition");
        var root = findItem("VIDEO CHINH", "Folder");
        var core3 = findItem(BT.coreName, "Composition");
        if (!main || !root) throw new Error("Chưa có video chính: chạy dung_dem_nguoc.jsx trước");
        if (!left || !right || !core3) throw new Error("Chưa có STT 3: chạy dung_hoi_tu.jsx trước");
        var FONT = fontPS("Be Vietnam", "SemiBold", fontPS("Be Vietnam Pro", "SemiBold", "Arial-BoldMT"));

        var oldPre = findItem("_precomp STT4", "Folder");
        if (oldPre) { oldPre.remove(); log("Đã xóa precomp STT 4 cũ."); }
        var pre = proj.items.addFolder("_precomp STT4");
        pre.parentFolder = root;

        // lõi riêng cho STT 4 (chạy lại STT 3 không làm mất layer này), kéo dài đủ thời lượng
        var core = core3.duplicate();
        core.name = BT.core4Name;
        core.parentFolder = pre;
        core.duration = 10;
        for (var k = 1; k <= core.numLayers; k++) core.layer(k).outPoint = 10;

        var mapComp = buildMap(pre, M);
        var segMain = buildMainSeg(pre, M, mapComp, core, FONT);
        var segSide = buildSideSeg(pre);

        function placeSeg(comp, seg, mirror, normal) {
            removeLayersWithPrefix(comp, "STT4");
            var S = comp.layers.add(seg);
            S.name = "STT4 - lan toa ket noi (00:09-00:14)";
            S.startTime = SEG_START;
            S.outPoint = SEG_START + SEG;
            // màn chính để Normal: bản đồ có mặt tô, cộng sáng lên nền tím sẽ cháy trắng
            S.blendingMode = normal ? BlendingMode.NORMAL : BlendingMode.ADD;
            if (mirror) tr(S, "ADBE Scale").setValue([-100, 100]);
            for (var i = 1; i <= comp.numLayers; i++) {
                if (comp.layer(i).name.indexOf("HUONG DAN") === 0) comp.layer(i).moveToBeginning();
            }
        }
        placeSeg(main, segMain, false, true);
        placeSeg(left, segSide, false);
        placeSeg(right, segSide, true);

        log("Xong STT 4. " + segMain.name + " (" + segMain.numLayers + " layer) | " + segSide.name + " (" + segSide.numLayers + " layer)");
    } catch (e) {
        log("LỖI: " + e.toString() + (e.line ? " (dòng " + e.line + ")" : ""));
    }
    app.endUndoGroup();
    writeLog();
})();
