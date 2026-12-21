// Bản "bg xanh": sửa tại chỗ trong project đang mở, không dựng lại cảnh.
//  1. Thay nền: background_3328x1536.png / background_1200x1536.png -> 2 video trong "Bg ver2"
//     (footage được thay ở mọi comp đang dùng, cho lặp để đủ 20 s của video chính).
//  2. Đổi màu tím/hồng thành xanh công nghệ trong các comp đã dựng (thư mục VIDEO CHO, VIDEO CHINH,
//     _precomp*): màu shape, hiệu ứng (Glow, Fill...), màu chữ, màu solid. Giữ nguyên độ sáng và độ bão hoà.
//  3. Bỏ nét đứt nối các nút ở STT 2 (layer "duong noi cac vong" + "sao choi moi nhip").
// Chạy lại được: nền đã thay thì bỏ qua, màu đã xanh thì không đổi nữa. File phải lưu UTF-8 CÓ BOM.
(function () {
    var proj = app.project;
    var dir = proj.file.parent.fsName;
    var logFile = new File(dir + "/scripts/doi_nen_xanh_log.txt");
    function log(s) { logFile.encoding = "UTF-8"; logFile.open("a"); logFile.writeln(s); logFile.close(); }
    function findItem(name, type) {
        for (var i = 1; i <= proj.numItems; i++) {
            var it = proj.item(i);
            if (it.name === name && (!type || it.typeName === type)) return it;
        }
        return null;
    }

    // ---------- 1. thay nền ----------
    var BG = [["background_3328x1536.png", "Bg ver2/background_led_chinh_3328x1536_motion.mp4"],
              ["background_1200x1536.png", "Bg ver2/background_led_phu_1200x1536_motion.mp4"]];
    function replaceBg(oldName, rel) {
        var f = new File(dir + "/" + rel);
        if (!f.exists) throw new Error("Không thấy " + f.fsName);
        var it = findItem(oldName, "Footage") || findItem(f.name, "Footage") || findItem(decodeURI(f.name), "Footage");
        if (!it) { log("Không thấy footage " + oldName + ", bỏ qua"); return; }
        if (it.name === oldName) it.replace(f);
        it.mainSource.loop = 3;                       // 15 s x 3 = 45 s, đủ cho video chính 20 s
        var n = 0;
        for (var u = 0; u < it.usedIn.length; u++) {
            var c = it.usedIn[u];
            for (var j = 1; j <= c.numLayers; j++) {
                var L = c.layer(j);
                if (L.source !== it) continue;
                L.inPoint = Math.max(0, L.startTime);
                L.outPoint = c.duration;
                n++;
            }
        }
        log("Nền " + oldName + " -> " + it.name + " (" + it.duration + " s, lặp 3 lần), " + n + " layer ở " + it.usedIn.length + " comp");
    }

    // ---------- 2. đổi màu ----------
    function rgb2hsl(c) {
        var r = c[0], g = c[1], b = c[2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
        var h = 0, s = 0, l = (mx + mn) / 2, d = mx - mn;
        if (d > 1e-6) {
            s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
            if (mx === r) h = (g - b) / d + (g < b ? 6 : 0);
            else if (mx === g) h = (b - r) / d + 2;
            else h = (r - g) / d + 4;
            h *= 60;
        }
        return [h, s, l];
    }
    function hsl2rgb(h, s, l) {
        function f(n) {
            var k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
            return l - a * Math.max(-1, Math.min(k - 3, Math.min(9 - k, 1)));
        }
        return [f(0), f(8), f(4)];
    }
    // tím (245–285°) -> xanh dương 218°, hồng tím (285–345°) -> xanh da trời 200°
    function remap(c) {
        var hsl = rgb2hsl(c);
        if (hsl[1] < 0.15 || hsl[0] < 245 || hsl[0] > 345) return null;
        var nh = hsl[0] < 285 ? 218 : 200;
        var o = hsl2rgb(nh, hsl[1], hsl[2]);
        if (c.length > 3) o.push(c[3]);
        return o;
    }
    var nColor = 0, nText = 0;
    function walk(p) {
        for (var i = 1; i <= p.numProperties; i++) {
            var q = p.property(i);
            if (!q) continue;
            if (q.propertyType === PropertyType.PROPERTY) {
                if (q.propertyValueType !== PropertyValueType.COLOR) continue;
                try {
                    if (q.numKeys > 0) {
                        for (var k = 1; k <= q.numKeys; k++) { var nk = remap(q.keyValue(k)); if (nk) { q.setValueAtKey(k, nk); nColor++; } }
                    } else { var nv = remap(q.value); if (nv) { q.setValue(nv); nColor++; } }
                } catch (e) {}
            } else walk(q);
        }
    }
    function recolorText(L) {
        var st = L.property("ADBE Text Properties").property("ADBE Text Document");
        if (st.numKeys > 0) return;
        var td = st.value, ch = false;
        try { if (td.applyFill) { var a = remap(td.fillColor); if (a) { td.fillColor = a; ch = true; } } } catch (e) {}
        try { if (td.applyStroke) { var b = remap(td.strokeColor); if (b) { td.strokeColor = b; ch = true; } } } catch (e2) {}
        if (ch) { st.setValue(td); nText++; }
    }
    function inBuiltFolder(it) {
        for (var f = it.parentFolder; f && f !== proj.rootFolder; f = f.parentFolder)
            if (f.name === "VIDEO CHO" || f.name === "VIDEO CHINH" || f.name.indexOf("_precomp") === 0) return true;
        return false;
    }

    app.beginUndoGroup("Doi nen xanh");
    try {
        log("==== " + new Date().toString() + " | " + proj.file.fsName);
        for (var b = 0; b < BG.length; b++) replaceBg(BG[b][0], BG[b][1]);

        var comps = [], solids = {};
        for (var i = 1; i <= proj.numItems; i++) {
            var it = proj.item(i);
            if (it instanceof CompItem && inBuiltFolder(it)) comps.push(it);
        }
        for (var k = 0; k < comps.length; k++) {
            var c = comps[k];
            for (var j = 1; j <= c.numLayers; j++) {
                var L = c.layer(j);
                walk(L);
                if (L instanceof TextLayer) recolorText(L);
                if (L.source && L.source.mainSource instanceof SolidSource) solids[L.source.id] = L.source;
            }
        }
        var nSolid = 0;
        for (var id in solids) { var sc = remap(solids[id].mainSource.color); if (sc) { solids[id].mainSource.color = sc; nSolid++; } }
        log("Đổi màu trong " + comps.length + " comp: " + nColor + " thuộc tính màu, " + nText + " lớp chữ, " + nSolid + " solid");

        // ---------- 3. bỏ nét đứt nối các nút ở STT 2 ----------
        var s2 = findItem("STT2 dem nguoc - LED chinh", "Composition"), nr = 0;
        if (s2) for (var r = s2.numLayers; r >= 1; r--) {
            var nm = s2.layer(r).name;
            if (nm === "duong noi cac vong" || nm === "sao choi moi nhip") { s2.layer(r).remove(); nr++; }
        }
        log("STT2: bỏ " + nr + " layer nét đứt nối các nút");
        log("Xong");
    } catch (e) {
        log("LỖI: " + e.toString() + " (dòng " + e.line + ")");
    }
    app.endUndoGroup();
})();
