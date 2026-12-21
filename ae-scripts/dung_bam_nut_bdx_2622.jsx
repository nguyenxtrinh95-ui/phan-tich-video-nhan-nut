// Dựng bản video BẤM NÚT BDX (2622x1080, 25 fps, 5 nút) theo cấu trúc video mẫu "SẢN PHẨM":
//   "1. Dat tay 5 nut"  20 s : màn chờ - nền chân trời, logo BDX trên cao, 5 nút bàn tay nhịp sáng
//   "2. Bam nut 5 nut"  36 s :
//      0,0–1,0   5 nút bừng sáng, 5 tia năng lượng bắn lên tâm
//      1,0–11,0  đếm ngược 5→1, mỗi số 2 s: số 3D bạc + chữ (ĐỒNG HÀNH, KHAI MỞ, KIẾN TẠO, KẾT NỐI, TĂNG TRƯỞNG)
//      11,0–13,6 hội tụ: dải hạt xanh và khói xoáy về tâm, nền đẩy vào, lõi sáng lớn dần
//      13,6–14,9 chớp trắng + sóng xung kích
//      14,0–36,0 ra mắt: nền bục sân khấu + mạng plexus, 3 logo, "CHÍNH THỨC RA MẮT",
//                "CỔNG HỖ TRỢ CHUYỂN ĐỔI SỐ DOANH NGHIỆP" (ánh kim quét), khung bdx.gov.vn
// Nguyên liệu lấy trong folder "Bam nut" (kho hiệu ứng của project mẫu, Blue Particles Trail, nền công nghệ, nhạc).
// Tạo project MỚI và lưu thành "Bam nut BDX 5 nut.aep" trong folder "Bam nut" (bản cũ, nếu có, được sao lưu).
// File phải lưu UTF-8 CÓ BOM. Log: dung_bam_nut_bdx_log.txt cạnh script.
(function () {
    var LOG = [];
    function log(s) { LOG.push(s); }
    var HERE = new File($.fileName).parent.fsName;
    function writeLog() { var f = new File(HERE + "/dung_bam_nut_bdx_log.txt"); f.encoding = "UTF-8"; f.open("w"); f.write(LOG.join("\n")); f.close(); }

    var W = 2622, H = 1080, FPS = 25, CX = W / 2;
    var D1 = 20, D2 = 36;
    var ROOT = "D:/Trinh/2026/video/Bamnut thang12/";
    var R = ROOT + "Bam nut/";
    var RES = R + "B\u1EA5m n\u00FAt ph\u00E1t \u0111\u1ED9ng folder/(Footage)/RESOURCE/";
    var O1 = RES + "01/\u5176\u4ED6/", O2 = RES + "02/\u7D20\u6750/";
    var SAVE = R + "Bam nut BDX 5 nut.aep";
    var F = {
        bj: O2 + "bj.mp4",
        palm: O1 + "\u624B\u638C.mov",
        circ: O1 + "\u6269\u6563\u5706" + "2.mov",
        flash: O1 + "\u51FA\u73B0\u6587\u5B57\u7684\u4E2D\u95F4\u95EA\u5149.mov",
        shock: O1 + "\u7206\u5F00\u7684\u51B2\u51FB\u6CE2.mov",
        ring: O1 + "\u79D1\u6280\u5149\u5708" + "03.mov",
        rise: O1 + "\u65CB\u8F6C\u4E0A\u5347\u7684\u5706\u5F62\u7C92\u5B50.mov",
        num: function (n) { return O1 + "\u6587\u5B57-" + n + ".mov"; },
        krak: RES + "Explosion/Footage/Krakatoa_1.mov",
        of: RES + "Explosion/Footage/OF.mov",
        of2: RES + "Explosion/Footage/OF2.mov",
        trail: function (n) { return R + "Blue_Particles_Trail_" + n + ".mov"; },
        plexFg: R + "Plexus Foreground.mov",
        podium: R + "technology-background-information-technology-2025-10-16-04-57-03-utc.mp4",
        plexBg: R + "Backdrop \u0111\u1ED9ng di\u1EC5n \u0111\u00E0n/plexus-futuristic-network-background-v3-2025-12-09-06-53-09-utc.mov",
        globe: R + "blue-digital-globe-glitch-technology-background-2025-10-16-07-40-51-utc.mp4",
        logoBdx: ROOT + "bdx-logo-white.png",
        logoBo: ROOT + "Logo_B\u1ED9_Khoa_h\u1ECDc_v\u00E0_C\u00F4ng_ngh\u1EC7_n\u0103m_2025.png",
        logoDn: ROOT + "Logo Da Nang.png",
        aDong: O2 + "\u549A.mp3",
        aWhoosh: R + "Copied_Bam nut khai mac/whoose-1.mp3",
        aSwoosh: R + "Copied_Bam nut khai mac/swoosh-3-323645.mp3",
        aBoom: R + "explosion-fire-logo-2025-02-10-15-11-18-utc/Explosion Fire Logo.wav",
        aBgmWait: R + "BGM/Epic Motivational/Epic Motivational.wav",
        aBgmReveal: R + "BGM/Epic BGM/Epic Inspiration (short).wav"
    };
    var WORDS = ["\u0110\u1ED2NG H\u00C0NH", "KHAI M\u1EDE", "KI\u1EBEN T\u1EA0O", "K\u1EBET N\u1ED0I", "T\u0102NG TR\u01AF\u1EDENG"];   // cho số 5,4,3,2,1
    var BTN_Y = 725, BTN_GAP = 250, NUM_Y = 420;
    var CYAN = [0.3, 0.85, 1], ICE = [0.7, 0.93, 1], WHITE = [1, 1, 1], GOLD = [1, 0.8, 0.3], NAVY = [0.005, 0.03, 0.11];

    var proj, FOLD = {}, CACHE = {};
    function tr(l, n) { return l.property("ADBE Transform Group").property(n); }
    function f3(v) { return (Math.round(v * 1000) / 1000).toString(); }
    function imp(path) {
        if (CACHE[path]) return CACHE[path];
        var file = new File(path);
        if (!file.exists) throw new Error("Thiếu file: " + path);
        var it = proj.importFile(new ImportOptions(file));
        it.parentFolder = FOLD.footage;
        CACHE[path] = it; return it;
    }
    function fontPS(list, fallback) {
        for (var i = 0; i < list.length; i++) {
            try { var a = app.fonts.getFontsByFamilyNameAndStyleName(list[i][0], list[i][1]); if (a && a.length) return a[0].postScriptName; } catch (e) {}
        }
        return fallback;
    }
    // thêm footage: căn tâm, scale, thời điểm bắt đầu, chế độ hoà trộn; loop = lặp bằng time remap
    function addFoot(c, path, o) {
        var it = imp(path), L = c.layers.add(it);
        o = o || {};
        if (o.name) L.name = o.name;
        if (o.loop) {
            L.timeRemapEnabled = true;
            L.property("ADBE Time Remapping").expression = "time % " + f3(it.duration - 1 / it.frameRate);
            L.inPoint = 0; L.outPoint = c.duration;
        }
        if (o.start !== undefined) L.startTime = o.start;
        var s = o.scale !== undefined ? o.scale : (o.cover ? Math.max(W / it.width, H / it.height) * 100 : 100);
        tr(L, "ADBE Scale").setValue([s, s]);
        tr(L, "ADBE Position").setValue(o.pos || [CX, H / 2]);
        if (o.mode) L.blendingMode = o.mode;
        if (o.opacity !== undefined) tr(L, "ADBE Opacity").setValue(o.opacity);
        if (o.inP !== undefined) L.inPoint = Math.max(L.inPoint, o.inP);
        if (o.outP !== undefined) L.outPoint = Math.min(L.outPoint, o.outP);
        if (o.noAudio && L.hasAudio) L.audioEnabled = false;
        return L;
    }
    function tint(L, black, white) {
        var t = L.property("ADBE Effect Parade").addProperty("ADBE Tint");
        t.property("ADBE Tint-0001").setValue(black); t.property("ADBE Tint-0002").setValue(white);
        return t;
    }
    // mask elip viền mềm theo khung footage: footage nền đen (không tuyệt đối) hoà Screen không lộ khung chữ nhật
    function softMask(L, feather) {
        var w = L.source.width, h = L.source.height, k = 0.5523, cx = w / 2, cy = h / 2;
        var f = Math.min(w, h) * (feather || 0.35), rx = w / 2 - f * 0.6, ry = h / 2 - f * 0.6;   // thu vào để mép footage về 0
        var s = new Shape();
        s.vertices = [[cx, cy - ry], [cx + rx, cy], [cx, cy + ry], [cx - rx, cy]];
        s.inTangents = [[-rx * k, 0], [0, -ry * k], [rx * k, 0], [0, ry * k]];
        s.outTangents = [[rx * k, 0], [0, ry * k], [-rx * k, 0], [0, -ry * k]];
        s.closed = true;
        var m = L.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
        m.property("ADBE Mask Shape").setValue(s);
        m.property("ADBE Mask Feather").setValue([f, f]);
        return m;
    }
    function glow(L, thr, rad, inten, a, b) {
        var g = L.property("ADBE Effect Parade").addProperty("ADBE Glo2");
        g.property("ADBE Glo2-0002").setValue(thr); g.property("ADBE Glo2-0003").setValue(rad); g.property("ADBE Glo2-0004").setValue(inten);
        if (a) { g.property("ADBE Glo2-0007").setValue(2); g.property("ADBE Glo2-0012").setValue(a.concat([1])); g.property("ADBE Glo2-0013").setValue(b.concat([1])); }
        return g;
    }
    function blur(L, v) {
        var b = L.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2");
        b.property("ADBE Gaussian Blur 2-0001").setValue(v); b.property("ADBE Gaussian Blur 2-0003").setValue(0);   // không lặp mép: tránh quầng bị cắt vuông
        return b;
    }
    // shape
    function newShape(c, name) { var L = c.layers.addShape(); L.name = name; tr(L, "ADBE Anchor Point").setValue([0, 0]); tr(L, "ADBE Position").setValue([0, 0]); return L; }
    function addGroup(L, name) { var g = L.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group"); g.name = name; return g; }
    function vecs(g) { return g.property("ADBE Vectors Group"); }
    function gtr(g, n) { return g.property("ADBE Vector Transform Group").property(n); }
    function ellipse(g, d, pos) { var e = vecs(g).addProperty("ADBE Vector Shape - Ellipse"); e.property("ADBE Vector Ellipse Size").setValue([d, d]); if (pos) e.property("ADBE Vector Ellipse Position").setValue(pos); return e; }
    function rect(g, w, h, pos, round) { var r = vecs(g).addProperty("ADBE Vector Shape - Rect"); r.property("ADBE Vector Rect Size").setValue([w, h]); r.property("ADBE Vector Rect Position").setValue(pos || [0, 0]); if (round) r.property("ADBE Vector Rect Roundness").setValue(round); return r; }
    function path(g, pts) { var s = new Shape(); s.vertices = pts; s.closed = false; vecs(g).addProperty("ADBE Vector Shape - Group").property("ADBE Vector Shape").setValue(s); }
    function stroke(g, col, w, op) { var s = vecs(g).addProperty("ADBE Vector Graphic - Stroke"); s.property("ADBE Vector Stroke Color").setValue(col); s.property("ADBE Vector Stroke Width").setValue(w); if (op !== undefined) s.property("ADBE Vector Stroke Opacity").setValue(op); s.property("ADBE Vector Stroke Line Cap").setValue(2); return s; }
    function fill(g, col, op) { var f = vecs(g).addProperty("ADBE Vector Graphic - Fill"); f.property("ADBE Vector Fill Color").setValue(col); if (op !== undefined) f.property("ADBE Vector Fill Opacity").setValue(op); return f; }
    function trim(g) { return vecs(g).addProperty("ADBE Vector Filter - Trim"); }
    // chữ
    var FONT_B, FONT_S;
    function addText(c, name, text, font, size, col, pos, tracking) {
        var L = c.layers.addText(text); L.name = name;
        var tp = L.property("ADBE Text Properties").property("ADBE Text Document"), td = tp.value;
        td.resetCharStyle(); td.resetParagraphStyle();
        td.font = font; td.fontSize = size; td.applyFill = true; td.fillColor = col; td.applyStroke = false;
        td.tracking = tracking || 0; td.justification = ParagraphJustification.CENTER_JUSTIFY;
        tp.setValue(td);
        var r = L.sourceRectAtTime(0, false);
        tr(L, "ADBE Anchor Point").setValue([r.left + r.width / 2, r.top + r.height / 2]);
        tr(L, "ADBE Position").setValue(pos);
        return L;
    }
    // hiện dần: mờ -> rõ, thu từ s0% về 100%, nhoè -> nét
    function reveal(L, t0, d, s0, bl) {
        tr(L, "ADBE Opacity").expression = "linear(time, " + f3(t0) + ", " + f3(t0 + d * 0.6) + ", 0, 100)";
        if (s0) tr(L, "ADBE Scale").expression = "var s = ease(time, " + f3(t0) + ", " + f3(t0 + d) + ", " + s0 + ", 100); [s, s]";
        if (bl) blur(L, 0).property("ADBE Gaussian Blur 2-0001").expression = "ease(time, " + f3(t0) + ", " + f3(t0 + d) + ", " + bl + ", 0)";
    }
    // ánh kim quét qua (dải trắng lõi vàng chạy theo matte là bản sao của lớp T), lặp mỗi `every` giây
    function metalShine(c, T, t0, every) {
        var M = T.duplicate(); M.name = T.name + " (matte anh kim)";
        var r = T.sourceRectAtTime(t0 + 1, false), p = tr(T, "ADBE Position").valueAtTime(t0 + 3, false),
            a = tr(T, "ADBE Anchor Point").value, k = tr(T, "ADBE Scale").valueAtTime(t0 + 3, false)[0] / 100;
        var left = p[0] + (r.left - a[0]) * k - 80, y = p[1] + (r.top + r.height / 2 - a[1]) * k, travel = r.width * k + 160, hh = r.height * k * 2.2;
        var S = newShape(c, T.name + " - anh kim quet");
        var g1 = addGroup(S, "vien trang"); rect(g1, 150, hh); fill(g1, WHITE, 70);
        var g2 = addGroup(S, "loi vang"); rect(g2, 60, hh); fill(g2, [1, 0.86, 0.55], 100);
        tr(S, "ADBE Rotate Z").setValue(20);
        blur(S, 18);
        tr(S, "ADBE Position").expression = "var k = (time - " + f3(t0) + ") % " + every + ", u = k / 1.3;\n[time < " + f3(t0) + " || u > 1 ? -9999 : " + f3(left) + " + u * " + f3(travel) + ", " + f3(y) + "]";
        S.blendingMode = BlendingMode.ADD;
        S.moveBefore(T); M.moveBefore(S);
        S.setTrackMatte(M, TrackMatteType.ALPHA);
        M.enabled = false;
        return S;
    }
    function audio(c, path, start, db, fadeIn, fadeOut) {
        var L = c.layers.add(imp(path));
        L.startTime = start;
        L.name = "AM THANH - " + decodeURI(new File(path).name);
        var lv = L.property("ADBE Audio Group").property("ADBE Audio Levels");
        var e = "var v = " + db + ";";
        if (fadeIn) e += " v = linear(time, " + f3(start) + ", " + f3(start + fadeIn) + ", -48, " + db + ");";
        if (fadeOut) e += " if (time > thisComp.duration - " + fadeOut + ") v = linear(time, thisComp.duration - " + fadeOut + ", thisComp.duration, " + db + ", -48);";
        lv.expression = e + " [v, v]";
        if (L.outPoint > c.duration) L.outPoint = c.duration;
        L.moveToEnd();
        return L;
    }

    // ---------- các khối dùng chung ----------
    function btnX(i) { return CX + (i - 2) * BTN_GAP; }
    function addBackdropA(c, zoom) {
        var bj = addFoot(c, F.bj, { name: "nen chan troi (bj)", cover: true, noAudio: true });
        if (zoom) {
            var s0 = tr(bj, "ADBE Scale").value[0];
            tr(bj, "ADBE Scale").expression = "var s = " + f3(s0) + " * ease(time, " + zoom[0] + ", " + zoom[1] + ", 1, 1.16); [s, s]";
        }
        var ri = addFoot(c, F.rise, { name: "hat xoay bay len", loop: true, scale: W / 3000 * 100, mode: BlendingMode.ADD, opacity: 55 });
        var px = addFoot(c, F.plexFg, { name: "plexus tien canh", loop: true, scale: 137, mode: BlendingMode.SCREEN, opacity: 40 });
        return [bj, ri, px];
    }
    function addTopLogo(c) {
        var it = imp(F.logoBdx), s = 300 / it.width * 100;
        var halo = newShape(c, "quang sau logo tren");
        var hg = addGroup(halo, "quang"); ellipse(hg, 520, [CX, 135]); fill(hg, [0.1, 0.45, 1], 55);
        blur(halo, 90); halo.blendingMode = BlendingMode.ADD;
        var L = addFoot(c, F.logoBdx, { name: "logo BDX tren", scale: s, pos: [CX, 135] });
        glow(L, 60, 25, 0.6, [0.62, 0.9, 1], [0.06, 0.38, 1]);
        return [halo, L];
    }
    // 5 nút: vòng sáng nền + bàn tay (footage) + vòng lan toả; pressAt: thời điểm bấm (video 2)
    function addButtons(c, pressAt, endAt) {
        var out = [];
        for (var i = 0; i < 5; i++) {
            var x = btnX(i), ph = i * 0.4;
            var G = newShape(c, "nut " + (i + 1) + " - quang nen");
            var gg = addGroup(G, "quang"); ellipse(gg, 210, [x, BTN_Y]); fill(gg, [0.1, 0.55, 1], 100);
            blur(G, 45); G.blendingMode = BlendingMode.ADD;
            var base = "45 + 25 * Math.sin(time * 3 + " + f3(ph * 3) + ")";
            tr(G, "ADBE Opacity").expression = pressAt === undefined ? base
                : "time < " + f3(pressAt) + " ? " + base + " : 100 - linear(time, " + f3(pressAt + 0.4) + ", " + f3(pressAt + 1.4) + ", 0, 35)";
            var P = addFoot(c, F.palm, { name: "nut " + (i + 1) + " - ban tay", loop: true, scale: 32, pos: [x, BTN_Y], mode: BlendingMode.ADD });
            var gp = glow(P, 40, 20, 1, [0.62, 0.9, 1], [0.06, 0.38, 1]);
            gp.property("ADBE Glo2-0004").expression = pressAt === undefined ? "1 + 0.4 * Math.sin(time * 3 + " + f3(ph * 3) + ")"
                : "time < " + f3(pressAt) + " ? 1 : 1.4 + 2.5 * Math.exp(-3 * (time - " + f3(pressAt) + "))";
            var C = addFoot(c, F.circ, { name: "nut " + (i + 1) + " - vong lan toa", loop: true, scale: 17, pos: [x, BTN_Y], mode: BlendingMode.SCREEN });
            C.property("ADBE Time Remapping").expression = "(time + " + f3(ph) + ") % 2";
            out.push(G, P, C);
            if (endAt !== undefined) {
                for (var k = 0; k < 3; k++) out[out.length - 1 - k].outPoint = endAt;
                tr(P, "ADBE Opacity").expression = "linear(time, " + f3(endAt - 0.6) + ", " + f3(endAt) + ", 100, 0)";
            }
        }
        return out;
    }

    // ================= VIDEO 1: ĐẶT TAY =================
    function buildWait(pre) {
        var c = proj.items.addComp("1. Dat tay 5 nut", W, H, 1, D1, FPS);
        c.parentFolder = FOLD.out;
        addBackdropA(c);
        addTopLogo(c);
        addButtons(c);
        audio(c, F.aBgmWait, 0, -10, 1.5, 2);
        return c;
    }

    // ================= VIDEO 2: BẤM NÚT =================
    function buildPress() {
        var c = proj.items.addComp("2. Bam nut 5 nut", W, H, 1, D2, FPS);
        c.parentFolder = FOLD.out;
        var END_A = 14.05;                       // hết cảnh A (bị chớp trắng che)
        var A = addBackdropA(c, [11, 13.8]);
        for (var a = 0; a < A.length; a++) A[a].outPoint = END_A;
        var TL = addTopLogo(c);
        for (var t = 0; t < TL.length; t++) { TL[t].outPoint = END_A; tr(TL[t], "ADBE Opacity").expression = "linear(time, 11, 12, 100, 0) * " + (t ? 1 : 0.6); }
        addButtons(c, 0.05, 13.0);

        // tia năng lượng từ 5 nút bắn lên tâm
        for (var i = 0; i < 5; i++) {
            var B = newShape(c, "tia nut " + (i + 1) + " len tam");
            var g = addGroup(B, "tia"); path(g, [[btnX(i), BTN_Y - 70], [btnX(i), BTN_Y - 160], [CX, NUM_Y + 40]]);
            stroke(g, WHITE, 7);
            var tm = trim(g), d0 = 0.1 + Math.abs(i - 2) * 0.04;
            tm.property("ADBE Vector Trim End").expression = "ease(time, " + f3(d0) + ", " + f3(d0 + 0.55) + ", 0, 100)";
            tm.property("ADBE Vector Trim Start").expression = "ease(time, " + f3(d0 + 0.25) + ", " + f3(d0 + 0.8) + ", 0, 100)";
            glow(B, 30, 30, 2, CYAN, [0.05, 0.3, 1]);
            B.blendingMode = BlendingMode.ADD; B.outPoint = 1.2;
            addFoot(c, F.shock, { name: "song xung kich nut " + (i + 1), start: 0, scale: 35, pos: [btnX(i), BTN_Y], mode: BlendingMode.ADD, outP: 1.8 });
        }
        var FL = addFoot(c, F.flash, { name: "chop mo dau dem nguoc", start: 0.2, scale: 60, pos: [CX, NUM_Y], mode: BlendingMode.SCREEN, outP: 2.0 });
        tint(FL, [0, 0, 0], [0.75, 0.92, 1]);
        softMask(FL, 0.4);

        // đếm ngược 5 -> 1
        for (var k = 0; k < 5; k++) {
            var n = 5 - k, t0 = 1 + 2 * k, t1 = t0 + 2;
            var word = addText(c, "chu " + n + " - " + WORDS[k], WORDS[k], FONT_B, 104, WHITE, [0, NUM_Y], 40);
            var wr = word.sourceRectAtTime(0, false), numW = 230, gap = 70, total = numW + gap + wr.width;
            var left = CX - total / 2, nx = left + numW / 2;
            tr(word, "ADBE Position").setValue([left + numW + gap + wr.width / 2, NUM_Y]);
            word.inPoint = t0 + 0.1; word.outPoint = t1;
            reveal(word, t0 + 0.15, 0.6, 115, 25);
            tr(word, "ADBE Opacity").expression += " * linear(time, " + f3(t1 - 0.25) + ", " + f3(t1) + ", 1, 0)";
            glow(word, 55, 30, 0.9, CYAN, [0.05, 0.3, 1]);
            metalShine(c, word, t0 + 0.6, 10);
            // số 3D (footage), số trong footage nằm ở (968, 393)
            var N = addFoot(c, F.num(n), { name: "so " + n, start: t0 - 0.55, pos: [nx - 8, NUM_Y + 147], inP: t0, outP: t1 });
            tr(N, "ADBE Opacity").expression = "linear(time, " + f3(t1 - 0.25) + ", " + f3(t1) + ", 100, 0)";
            tr(N, "ADBE Scale").expression = "var s = ease(time, " + f3(t0) + ", " + f3(t0 + 0.5) + ", 125, 100) * linear(time, " + f3(t1 - 0.3) + ", " + f3(t1) + ", 1, 1.12); [s, s]";
            tr(N, "ADBE Anchor Point").setValue([968, 393]); tr(N, "ADBE Position").setValue([nx, NUM_Y]);
            glow(N, 70, 20, 0.5, ICE, [0.1, 0.45, 1]);
            var C = addFoot(c, F.circ, { name: "vong so " + n, start: t0 - 0.2, scale: 26, pos: [nx, NUM_Y], mode: BlendingMode.SCREEN, outP: t1 });
            C.moveAfter(N);
            var O = addFoot(c, F.of, { name: "loe sang so " + n, start: t0 - 0.5, scale: 70, pos: [nx, NUM_Y], mode: BlendingMode.SCREEN, outP: t0 + 1.2 });
            O.moveAfter(C);
            softMask(O, 0.4);
            var RG = addFoot(c, F.ring, { name: "vong cong nghe chuyen so " + n, start: t1 - 0.7, scale: 70, pos: [nx, NUM_Y], mode: BlendingMode.ADD, outP: t1 + 1 });
            tint(RG, [0, 0.05, 0.2], [0.7, 0.92, 1]);
            audio(c, F.aDong, t0, -4);
        }

        // hội tụ
        var T_C = 10.9;
        for (var j = 1; j <= 9; j++) {
            var TRL = addFoot(c, F.trail(j), { name: "dai hat hoi tu " + j, start: T_C + j * 0.08, scale: 80, pos: [CX, NUM_Y], mode: BlendingMode.ADD, outP: END_A });
            tr(TRL, "ADBE Rotate Z").setValue(j * 40);
        }
        addFoot(c, F.krak, { name: "khoi xoay ve tam", start: T_C + 0.2, scale: 75, pos: [CX, NUM_Y], mode: BlendingMode.ADD, outP: END_A });
        var core = newShape(c, "loi sang hoi tu");
        var cg = addGroup(core, "loi"); ellipse(cg, 240, [0, 0]); fill(cg, WHITE, 100);
        tr(core, "ADBE Position").setValue([CX, NUM_Y]);
        tr(core, "ADBE Scale").expression = "var s = time < 11.6 ? 0 : ease(time, 11.6, 13.7, 10, 320) + 6 * Math.sin(time * 30); [s, s]";
        blur(core, 50); glow(core, 20, 120, 2, ICE, [0.05, 0.35, 1]);
        core.blendingMode = BlendingMode.ADD; core.inPoint = 11.5; core.outPoint = END_A;
        audio(c, F.aSwoosh, T_C, -6);

        // chớp trắng
        var FX = addFoot(c, F.flash, { name: "chop lon", start: 12.85, scale: 150, pos: [CX, NUM_Y], mode: BlendingMode.SCREEN, outP: 15.6 });
        tint(FX, [0, 0, 0], [0.85, 0.95, 1]);
        addFoot(c, F.of2, { name: "loe trang", start: 13.4, scale: 160, pos: [CX, NUM_Y], mode: BlendingMode.ADD, outP: 14.7 });
        var WS = c.layers.addSolid([1, 1, 1], "chop trang", W, H, 1, D2);
        tr(WS, "ADBE Opacity").expression = "time < 13.85 ? linear(time, 13.55, 13.85, 0, 100) : linear(time, 14.1, 14.9, 100, 0)";
        WS.inPoint = 13.5; WS.outPoint = 15;
        addFoot(c, F.shock, { name: "song xung kich lon", start: 13.9, scale: 300, pos: [CX, NUM_Y], mode: BlendingMode.ADD, outP: 15.8 });
        audio(c, F.aBoom, 13.3, -3);

        // ra mắt
        var T_R = 14.0;
        var pod = addFoot(c, F.podium, { name: "nen buc san khau", start: T_R, cover: true, pos: [CX, 430], noAudio: true });
        var pb = addFoot(c, F.plexBg, { name: "mang plexus", start: T_R, cover: true, mode: BlendingMode.SCREEN, opacity: 55, noAudio: true });
        pb.timeRemapEnabled = true; pb.property("ADBE Time Remapping").expression = "(time - inPoint) % 20"; pb.outPoint = D2;
        var gl = addFoot(c, F.globe, { name: "qua cau mo", start: T_R, scale: 85, pos: [CX, 600], mode: BlendingMode.SCREEN, opacity: 30, noAudio: true });
        gl.timeRemapEnabled = true; gl.property("ADBE Time Remapping").expression = "(time - inPoint) % 20"; gl.outPoint = D2;
        var pf = addFoot(c, F.plexFg, { name: "plexus tien canh (ra mat)", start: T_R, scale: 137, mode: BlendingMode.SCREEN, opacity: 45 });
        pf.timeRemapEnabled = true; pf.property("ADBE Time Remapping").expression = "(time - inPoint) % 19.9"; pf.outPoint = D2;
        var rr = addFoot(c, F.rise, { name: "hat xoay bay len (ra mat)", start: T_R, scale: W / 3000 * 100, mode: BlendingMode.ADD, opacity: 60 });
        rr.timeRemapEnabled = true; rr.property("ADBE Time Remapping").expression = "(time - inPoint) % 9.9"; rr.outPoint = D2;
        for (var q = 0; q < 5; q++) { var Lq = [pod, pb, gl, pf, rr][q]; Lq.inPoint = T_R; Lq.outPoint = D2; }
        tr(pod, "ADBE Scale").expression = "var s = value[0] * ease(time, " + T_R + ", " + (T_R + 6) + ", 1.12, 1); [s, s]";

        // 3 logo: Bộ KH&CN | Đà Nẵng | BDX
        var LH = 210, LY = 235;
        var itBo = imp(F.logoBo), itDn = imp(F.logoDn), itBdx = imp(F.logoBdx);
        var wBo = itBo.width * LH / itBo.height, wDn = itDn.width * LH / itDn.height, wBdx = itBdx.width * (LH * 1.05) / itBdx.height, GAP = 90;
        var tot = wBo + wDn + wBdx + 2 * GAP, x0 = CX - tot / 2;
        var spec = [[F.logoBo, itBo, x0 + wBo / 2, LH / itBo.height * 100, 14.35, "logo Bo KH&CN"],
                    [F.logoDn, itDn, x0 + wBo + GAP + wDn / 2, LH / itDn.height * 100, 14.5, "logo Da Nang"],
                    [F.logoBdx, itBdx, x0 + wBo + wDn + 2 * GAP + wBdx / 2, LH * 1.05 / itBdx.height * 100, 14.65, "logo BDX"]];
        var halo = newShape(c, "quang sau 3 logo");
        var hg = addGroup(halo, "quang"); rect(hg, tot + 300, LH + 160, [CX, LY], 120); fill(hg, [0.05, 0.35, 1], 60);
        blur(halo, 110); halo.blendingMode = BlendingMode.ADD; halo.inPoint = T_R;
        tr(halo, "ADBE Opacity").expression = "linear(time, 14.3, 15.2, 0, 70)";
        for (var s = 0; s < spec.length; s++) {
            var LG = addFoot(c, spec[s][0], { name: spec[s][5], pos: [spec[s][2], LY], inP: T_R });
            LG.inPoint = T_R; LG.outPoint = D2;
            var sc = spec[s][3], tt = spec[s][4];
            tr(LG, "ADBE Scale").expression = "var s = " + f3(sc) + " * ease(time, " + f3(tt) + ", " + f3(tt + 0.6) + ", 0.6, 1); [s, s]";
            tr(LG, "ADBE Opacity").expression = "linear(time, " + f3(tt) + ", " + f3(tt + 0.35) + ", 0, 100)";
            if (s === 2) glow(LG, 60, 25, 0.6, [0.62, 0.9, 1], [0.06, 0.38, 1]);
            addFoot(c, F.circ, { name: "vong bung " + spec[s][5], start: tt - 0.25, scale: 28, pos: [spec[s][2], LY], mode: BlendingMode.SCREEN, outP: tt + 1.6 });
        }
        var LB = null;
        for (var z = 1; z <= c.numLayers; z++) if (c.layer(z).name === "logo BDX") LB = c.layer(z);
        if (LB) metalShine(c, LB, 16.0, 5);

        // chữ
        var T1 = addText(c, "chu CHINH THUC RA MAT", "CH\u00CDNH TH\u1EE8C RA M\u1EAET", FONT_S, 66, WHITE, [CX, 470], 160);
        T1.inPoint = T_R; reveal(T1, 15.1, 0.7, 120, 20);
        glow(T1, 60, 20, 0.6, CYAN, [0.05, 0.3, 1]);
        var T2 = addText(c, "chu TEN CONG", "C\u1ED4NG H\u1ED6 TR\u1EE2 CHUY\u1EC2N \u0110\u1ED4I S\u1ed0 DOANH NGHI\u1EC6P", FONT_B, 100, GOLD, [CX, 590], 20);
        T2.inPoint = T_R; reveal(T2, 15.45, 0.8, 112, 30);
        var sh = T2.property("ADBE Effect Parade").addProperty("ADBE Drop Shadow");
        sh.property("ADBE Drop Shadow-0001").setValue([0.01, 0.05, 0.2]); sh.property("ADBE Drop Shadow-0002").setValue(200);
        sh.property("ADBE Drop Shadow-0004").setValue(0); sh.property("ADBE Drop Shadow-0005").setValue(40);
        metalShine(c, T2, 16.4, 4);
        // khung bdx.gov.vn
        var T3 = addText(c, "chu WEBSITE", "bdx.gov.vn", FONT_S, 64, WHITE, [CX, 735], 60);
        T3.inPoint = T_R;
        var r3 = T3.sourceRectAtTime(17, false), bw = r3.width + 110, bh = r3.height + 46;
        var PB = newShape(c, "khung website");
        var pg = addGroup(PB, "khung"); rect(pg, bw, bh, [CX, 735], bh / 2); stroke(pg, [0.45, 0.85, 1], 4); fill(pg, NAVY, 90);
        glow(PB, 70, 14, 0.6);
        PB.inPoint = T_R; PB.moveAfter(T3);
        tr(PB, "ADBE Opacity").expression = "linear(time, 16.1, 16.5, 0, 100)";
        tr(PB, "ADBE Anchor Point").setValue([CX, 735]); tr(PB, "ADBE Position").setValue([CX, 735]);
        tr(PB, "ADBE Scale").expression = "var s = ease(time, 16.1, 16.6, 60, 100); [s, 100]";
        reveal(T3, 16.35, 0.5, 108, 12);
        addFoot(c, F.of, { name: "loe sang quet chu", start: 14.9, scale: 120, pos: [CX, 590], mode: BlendingMode.SCREEN, outP: 18.5 });

        // lớp chớp lên trên cùng để che chuyển cảnh
        var TOPN = ["loe trang", "chop lon", "song xung kich lon", "chop trang"];
        for (var tn = 0; tn < TOPN.length; tn++)
            for (var z2 = 1; z2 <= c.numLayers; z2++) if (c.layer(z2).name === TOPN[tn]) { c.layer(z2).moveToBeginning(); break; }
        // âm thanh
        audio(c, F.aWhoosh, 0, -4);
        audio(c, F.aBgmReveal, 13.6, -8, 0.3, 3);
        return c;
    }

    // ================= CHẠY =================
    try {
        var target = new File(SAVE);
        if (target.exists) {
            var bk = new File(R + "Bam nut BDX 5 nut_saoluu_" + new Date().getTime() + ".aep");
            target.copy(bk.fsName); log("Sao lưu bản cũ: " + bk.fsName);
        }
        if (app.project) {
            if (app.project.file) throw new Error("Đang mở project " + app.project.file.fsName + ": hãy lưu/đóng trước khi chạy");
            app.project.close(CloseOptions.DO_NOT_SAVE_CHANGES);
        }
        app.newProject();
        proj = app.project;
        FOLD.root = proj.items.addFolder("BDX BAM NUT 2622x1080");
        FOLD.out = proj.items.addFolder("VIDEO XUAT"); FOLD.out.parentFolder = FOLD.root;
        FOLD.footage = proj.items.addFolder("_footage"); FOLD.footage.parentFolder = FOLD.root;
        FONT_B = fontPS([["Be Vietnam Pro", "ExtraBold"], ["Be Vietnam", "ExtraBold"], ["Montserrat", "ExtraBold"], ["Be Vietnam Pro", "Bold"]], "Arial-BoldMT");
        FONT_S = fontPS([["Be Vietnam Pro", "SemiBold"], ["Be Vietnam", "SemiBold"], ["Montserrat", "SemiBold"], ["Be Vietnam Pro", "Medium"]], "Arial-BoldMT");
        log("Font: " + FONT_B + " / " + FONT_S);
        app.beginUndoGroup("Dung bam nut BDX");
        var c1 = buildWait(); log("Xong " + c1.name + ": " + c1.numLayers + " layer");
        var c2 = buildPress(); log("Xong " + c2.name + ": " + c2.numLayers + " layer");
        app.endUndoGroup();
        // hàng render (chưa render)
        var outDir = new Folder(R + "SAN PHAM BDX"); outDir.create();
        var comps = [c1, c2];
        for (var i = 0; i < comps.length; i++) {
            var rq = proj.renderQueue.items.add(comps[i]), om = rq.outputModule(1);
            try { om.applyTemplate("H.264 - Match Render Settings - 15 Mbps"); } catch (e) { log("Không áp được mẫu H.264: " + e.toString()); }
            om.file = new File(outDir.fsName + "/" + comps[i].name + " BDX");
        }
        proj.save(target);
        log("Đã lưu: " + target.fsName);
    } catch (e) {
        log("LỖI: " + e.toString() + (e.line ? " (dòng " + e.line + ")" : ""));
    }
    writeLog();
})();
