// STT 2 - 2 màn LED phụ: thay đếm số cũ bằng đếm số theo mẫu "VIDEO BAM NUT - LED phu PHAI 1200x1536_1"
// (comp 文字-5 ... 文字-1 lấy từ project bamnut 12-21.aep: nổ năng lượng, sóng xung kích, vòng sáng, hạt bay, số kim loại),
// đổi màu xanh -> tím cho đồng bộ nền (lớp điều chỉnh Hue/Saturation phía trên).
// Mỗi số trùng nhịp 2 s của chữ trên màn chính (STT 2 dài 10 s), số nổ ra ngay đầu nhịp.
// Nguyên liệu: nếu project đã có folder "__peek_1" (bamnut 12-21 nhập tạm) thì lấy từ đó, không thì tự nhập bamnut 12-21.aep.
// Chạy lại: dựng lại phần đếm số, không nhân đôi.
(function () {
    var proj = app.project;
    var LOG = [], logFile = new File(proj.file.parent.fsName + "/scripts/dem_so_led_phu_mau_log.txt");
    function log(s) { LOG.push(s); }
    var HUE = 65;                         // xanh (~205°) -> tím (~270°)
    var BEAT = 2, LEAD = 0.3, OVER = 0.12, SEG = 10;
    function findIn(f, n) {
        for (var i = 1; i <= f.numItems; i++) {
            var it = f.item(i);
            if (it.name === n && it instanceof CompItem) return it;
            if (it instanceof FolderItem) { var r = findIn(it, n); if (r) return r; }
        }
        return null;
    }
    function top(n) { for (var i = 1; i <= proj.numItems; i++) if (proj.item(i).name === n && proj.item(i).parentFolder === proj.rootFolder) return proj.item(i); return null; }
    app.beginUndoGroup("Dem so LED phu theo mau");
    try {
        log("==== " + new Date().toString());
        var dest = top("_dem so mau 12-21");
        var nums = [];
        if (dest) { for (var n = 1; n <= 5; n++) nums[n] = findIn(dest, "\u6587\u5b57-" + n); }
        if (!dest || !nums[5]) {
            var peek = top("__peek_1");
            if (!peek) { peek = proj.importFile(new ImportOptions(new File(proj.file.parent.fsName + "/bamnut 12-21.aep"))); peek.name = "__peek_1"; }
            if (!dest) dest = proj.items.addFolder("_dem so mau 12-21");
            // gom các item 文字-1..5 dùng tới (đệ quy theo nguồn lớp)
            var need = [], seen = {};
            function collect(it) {
                if (seen[it.id]) return; seen[it.id] = true; need.push(it);
                if (it instanceof CompItem) for (var j = 1; j <= it.numLayers; j++) { var s = it.layer(j).source; if (s) collect(s); }
            }
            for (var m = 1; m <= 5; m++) { nums[m] = findIn(peek, "\u6587\u5b57-" + m); if (!nums[m]) throw new Error("Không thấy comp 文字-" + m); collect(nums[m]); }
            for (var q = 0; q < need.length; q++) {
                var it = need[q];
                var inPeek = false, f = it.parentFolder;
                while (f && f !== proj.rootFolder) { if (f === peek) { inPeek = true; break; } f = f.parentFolder; }
                if (inPeek) it.parentFolder = dest;
            }
            log("Chép " + need.length + " item nguyên liệu vào _dem so mau 12-21");
            peek.remove();
            var p0 = top("__peek_0"); if (p0) p0.remove();
        }
        var comps = [];
        for (var i = 1; i <= proj.numItems; i++) {
            var c = proj.item(i);
            if (c instanceof CompItem && /^STT2 dem nguoc - LED phu/.test(c.name)) comps.push(c);
        }
        for (var k = 0; k < comps.length; k++) {
            var c = comps[k];
            // bỏ bản đếm mẫu cũ (nếu chạy lại), tắt đếm số cũ
            for (var j = c.numLayers; j >= 1; j--) {
                var L = c.layer(j);
                if (/^MAU - /.test(L.name)) { L.locked = false; L.remove(); continue; }
                if (L.enabled) { L.enabled = false; L.comment = "tat boi dem_so_led_phu_mau"; }
            }
            for (var d = 5; d >= 1; d--) {
                var idx = 5 - d;                       // nhịp 0..4
                var st = idx * BEAT - LEAD;
                var N = c.layers.add(nums[d]);
                N.name = "MAU - so " + d;
                N.startTime = st;
                N.inPoint = Math.max(0, st);
                N.outPoint = (d === 1) ? SEG : (idx + 1) * BEAT - LEAD + OVER;
                var T = N.property("ADBE Transform Group");
                T.property("ADBE Anchor Point").setValue([960, 540]);
                T.property("ADBE Position").setValue([c.width / 2, 640]);
                T.property("ADBE Scale").setValue([130, 130]);
            }
            var adj = c.layers.addSolid([1, 1, 1], "MAU - doi mau tim", c.width, c.height, 1, c.duration);
            adj.adjustmentLayer = true;
            var hs = adj.property("ADBE Effect Parade").addProperty("ADBE HUE SATURATION");
            var ok = false;
            for (var e = 1; e <= hs.numProperties; e++) {
                var pr = hs.property(e);
                if (pr.matchName === "ADBE HUE SATURATION-0004" || pr.name === "Master Hue") { try { pr.setValue(HUE); ok = true; break; } catch (ee) {} }
            }
            if (!ok) { try { hs.property(4).setValue(HUE); ok = true; } catch (e2) { log("Không đặt được Master Hue: " + e2); } }
            adj.moveToBeginning();
            log(c.name + ": 5 số theo mẫu + lớp đổi màu (hue " + HUE + (ok ? "" : " LỖI") + ")");
        }
        log("Xong");
    } catch (err) { log("LỖI: " + err.toString() + " (dòng " + err.line + ")"); }
    app.endUndoGroup();
    logFile.encoding = "UTF-8"; logFile.open("w"); logFile.write(LOG.join("\n")); logFile.close();
})();
