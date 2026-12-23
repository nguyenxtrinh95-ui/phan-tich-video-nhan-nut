// STT 5 - 2 màn LED phụ: giữ logo ở vị trí cũ, bỏ chữ "CHÍNH THỨC / RA MẮT" và vạch ngăn,
// thay bằng nội dung website BDX (https://bdx.tkstandardtech.com/) tách lớp, nền là nền video (không lấy nền website).
//   LED phụ TRÁI: tiêu đề "Cùng doanh nghiệp Việt Nam chuyển đổi số toàn diện", thẻ hành trình đánh giá, chọn vai trò, 2 nút, thanh số liệu.
//   LED phụ PHẢI: sơ đồ "Kết nối các bên / Báo cáo đánh giá tự động" và sơ đồ "Hệ sinh thái dịch vụ" (logo tâm, đường nối, 6 icon).
// Ảnh từng lớp + vị trí (layout.json) nằm trong thư mục web_bdx cạnh file project.
// Mỗi bên dựng một precomp "STT5 web - LED phu TRAI/PHAI" đặt vào comp "STT5 reveal logo - LED phu ..." dưới logo.
// Chạy lại: dựng lại precomp, không nhân đôi. File phải lưu UTF-8 CÓ BOM.
(function () {
    var proj = app.project;
    var ROOT = proj.file.parent.fsName, ASSET = ROOT + "/web_bdx/";
    var LOG = [], logFile = new File(ROOT + "/scripts/dung_web_stt5_log.txt");
    function log(s) { LOG.push(s); }
    function findItem(n, folder) {
        for (var i = 1; i <= proj.numItems; i++) { var it = proj.item(i); if (it.name === n && (!folder || it.parentFolder === folder)) return it; }
        return null;
    }
    function tr(L, n) { return L.property("ADBE Transform Group").property(n); }
    var T0 = 1.2;                   // nội dung web bắt đầu hiện sau lóe sáng đầu STT 5
    var ANIM = {
        h1: [0.3, "rise", 1], journey: [0.75, "rise"], toggle: [1.1, "rise"], btn0: [1.3, "pop"], btn1: [1.45, "pop"], shelf: [1.7, "riseBig"],
        diagram0: [0.2, "wipe"], text0a: [1.0, "rise"], text0b: [1.15, "rise"],
        logo1: [0.9, "pop"], lines1: [1.1, "iris"], text1: [2.3, "rise"]
    };
    for (var k = 0; k < 6; k++) ANIM["node" + k] = [1.5 + 0.12 * k, "pop"];

    function animate(L, a, idx) {
        var t = (T0 + a[0]).toFixed(2), type = a[1];
        var op = tr(L, "ADBE Opacity"), pos = tr(L, "ADBE Position"), sc = tr(L, "ADBE Scale");
        if (type === "rise" || type === "riseBig") {
            var d = type === "rise" ? 50 : 110;
            op.expression = "linear(time, " + t + ", " + t + " + 0.5, 0, 100)";
            pos.expression = "var u = ease(time, " + t + ", " + t + " + 0.7, 0, 1); [value[0], value[1] + " + d + " * (1 - u)]";
        } else if (type === "pop") {
            op.expression = "linear(time, " + t + ", " + t + " + 0.15, 0, 100)";
            var s = "var u = (time - " + t + ") / 0.55; var k = u <= 0 ? 0 : (u >= 1 ? 1 : 1 - Math.exp(-6 * u) * Math.cos(10 * u));\n";
            if (L.name === "logo1") s += "var p = time > " + t + " + 0.6 ? 1 + 0.035 * Math.sin(2 * Math.PI * 0.8 * (time - " + t + ")) : 1;\n";
            else s += "var p = 1;\n";
            sc.expression = s + "[value[0] * k * p, value[1] * k * p]";
            if (/^node/.test(L.name))       // icon nổi nhẹ
                pos.expression = "[value[0], value[1] + 5 * Math.sin(2 * Math.PI * 0.45 * time + " + idx + ")]";
        } else if (type === "wipe") {
            op.expression = "linear(time, " + t + ", " + t + " + 0.2, 0, 100)";
            var w = L.property("ADBE Effect Parade").addProperty("ADBE Linear Wipe");
            w.property("ADBE Linear Wipe-0001").expression = "linear(time, " + t + ", " + t + " + 1.2, 100, 0)";
            w.property("ADBE Linear Wipe-0002").setValue(270);
            w.property("ADBE Linear Wipe-0003").setValue(160);
        } else if (type === "iris") {           // đường nối toả ra từ logo tâm
            var W = L.source.width, H = L.source.height, cx = W / 2, cy = H / 2, R = Math.sqrt(W * W + H * H) / 2, q = 0.5523;
            var sh = new Shape();
            sh.vertices = [[cx, cy - R], [cx + R, cy], [cx, cy + R], [cx - R, cy]];
            sh.inTangents = [[-R * q, 0], [0, -R * q], [R * q, 0], [0, R * q]];
            sh.outTangents = [[R * q, 0], [0, R * q], [-R * q, 0], [0, -R * q]];
            sh.closed = true;
            var m = L.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
            m.property("ADBE Mask Shape").setValue(sh);
            m.property("ADBE Mask Feather").setValue([90, 90]);
            m.property("ADBE Mask Offset").expression = "ease(time, " + t + ", " + t + " + 1.0, " + (-R).toFixed(0) + ", 60)";
            // chấm sáng chạy dọc đường nối
            var g = L.property("ADBE Effect Parade").addProperty("ADBE Glo2");
            g.property("ADBE Glo2-0002").setValue(40); g.property("ADBE Glo2-0003").setValue(18);
            g.property("ADBE Glo2-0004").expression = "0.6 + 0.4 * Math.sin(2 * Math.PI * 0.7 * time)";
        }
        if (a[2]) {                              // ánh sáng lướt qua tiêu đề (CC Light Sweep)
            try {
                var ls = L.property("ADBE Effect Parade").addProperty("CC Light Sweep");
                var sw = L.source.width, sh2 = L.source.height, ts = parseFloat(t) + 0.7;
                ls.property(1).expression = "[linear(time, " + ts.toFixed(2) + ", " + (ts + 1.0).toFixed(2) + ", " + (-0.3 * sw).toFixed(0) + ", " + (1.3 * sw).toFixed(0) + "), " + (sh2 / 2).toFixed(0) + "]";
                ls.property(2).setValue(-25);     // hướng
                ls.property(4).setValue(sw * 0.08); // độ rộng
                ls.property(5).setValue(90);      // cường độ
            } catch (e) { log("CC Light Sweep lỗi: " + e.toString()); }
        }
    }

    app.beginUndoGroup("STT5 web LED phu");
    try {
        log("==== " + new Date().toString() + " | " + proj.file.fsName);
        var lf = new File(ASSET + "layout.json"); lf.encoding = "UTF-8"; lf.open("r"); var txt = lf.read(); lf.close();
        var LAY = eval("(" + txt + ")");
        var fold = findItem("_web_bdx");
        if (!fold) fold = proj.items.addFolder("_web_bdx");
        var sides = ["TRAI", "PHAI"];
        for (var si = 0; si < sides.length; si++) {
            var side = sides[si];
            var host = findItem("STT5 reveal logo - LED phu " + side);
            if (!host) { log("Không thấy comp STT5 phụ " + side); continue; }
            var name = "STT5 web - LED phu " + side;
            var old = findItem(name); if (old) old.remove();
            var c = proj.items.addComp(name, host.width, host.height, 1, host.duration, host.frameRate);
            c.parentFolder = host.parentFolder;
            var n = 0;
            for (var i = 0; i < LAY.length; i++) {
                var e = LAY[i]; if (e.side !== side) continue;
                var foot = findItem(e.file, fold);
                if (!foot) { foot = proj.importFile(new ImportOptions(new File(ASSET + e.file))); foot.parentFolder = fold; }
                var L = c.layers.add(foot);
                L.name = e.name;
                tr(L, "ADBE Position").setValue([e.x, e.y]);
                tr(L, "ADBE Scale").setValue([e.s, e.s]);
                if (ANIM[e.name]) animate(L, ANIM[e.name], i);
                n++;
            }
            // tắt chữ và vạch ngăn, giữ logo
            for (var j = 1; j <= host.numLayers; j++) {
                var H = host.layer(j);
                if (/^chu (CHINH THUC|RA MAT)/.test(H.name) || H.name === "vach ngan" || H.name === "web BDX") {
                    if (H.name === "web BDX") { H.remove(); j--; continue; }
                    H.enabled = false;
                }
            }
            var W = host.layers.add(c); W.name = "web BDX";
            var lg = null;
            for (var j2 = host.numLayers; j2 >= 1; j2--) if (/^logo BDX$/.test(host.layer(j2).name)) lg = host.layer(j2);
            if (lg) W.moveAfter(lg);
            log(side + ": " + n + " lớp web; tắt chữ + vạch ngăn; precomp đặt dưới logo BDX");
        }
        log("Xong");
    } catch (err) { log("LỖI: " + err.toString() + " (dòng " + err.line + ")"); }
    app.endUndoGroup();
    logFile.encoding = "UTF-8"; logFile.open("w"); logFile.write(LOG.join("\n")); logFile.close();
})();
