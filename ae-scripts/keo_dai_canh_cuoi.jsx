// Kéo dài cảnh cuối (STT 5 reveal logo) thêm EXTRA giây; video chính dài thêm EXTRA giây.
// - Comp STT 5 (màn chính, 2 màn phụ, precomp web): tăng độ dài; lớp chạy tới hết comp thì kéo tới hết,
//   nguồn precomp ngắn hơn thì lặp lại (time remap), chuỗi PNG website nạp lại (đã chụp dài hơn bằng tools/web_capture/seq.js).
// - Comp VIDEO CHINH (chính, trái, phải, xem thử): tăng độ dài; lớp chạy tới hết video thì kéo tới hết, nền ngắn hơn thì lặp.
// Độ dài gốc: STT 5 = 6 s, video chính = 25 s (chạy lại an toàn). File phải lưu UTF-8 CÓ BOM.
(function () {
    var EXTRA = 5;
    var proj = app.project;
    var LOG = [], logFile = new File(proj.file.parent.fsName + "/scripts/keo_dai_canh_cuoi_log.txt");
    function log(s) { LOG.push(s); }
    // orig: độ dài ban đầu; lớp có outPoint trong [orig, orig + EXTRA) được kéo tới hết -> chạy lại không cộng 2 lần
    function extendComp(c, orig) {
        var D = orig + EXTRA, n = 0;
        if (c.duration < D) c.duration = D;
        for (var j = 1; j <= c.numLayers; j++) {
            var L = c.layer(j);
            if (L.outPoint < orig - 0.05 || L.outPoint >= D - 0.01) continue;
            var lk = L.locked; L.locked = false;
            var need = D - L.startTime;
            if (L.source instanceof CompItem && !L.timeRemapEnabled && L.source.duration < need - 0.01) {
                var dur = L.source.duration;
                L.timeRemapEnabled = true;
                L.property("ADBE Time Remapping").expression = "(time - startTime) % " + (dur - 1 / c.frameRate).toFixed(4);
            }
            L.outPoint = D;
            L.locked = lk;
            n++;
        }
        log("  " + c.name + ": " + orig + " -> " + D + " s, kéo " + n + " lớp");
    }
    app.beginUndoGroup("Keo dai canh cuoi");
    try {
        log("==== " + new Date().toString() + " | thêm " + EXTRA + " s");
        // nạp lại chuỗi PNG website (số khung mới)
        for (var i = 1; i <= proj.numItems; i++) {
            var it = proj.item(i);
            if (it instanceof FootageItem && it.parentFolder.name === "_web_bdx" && it.file) {
                var f = it.file, fps = it.mainSource.conformFrameRate;
                it.replaceWithSequence(f, true);
                it.mainSource.conformFrameRate = fps || 30;
                it.mainSource.alphaMode = AlphaMode.STRAIGHT;
                log("  nạp lại " + it.name + ": " + it.duration.toFixed(2) + " s");
            }
        }
        var stt5 = [], mains = [];
        for (var k = 1; k <= proj.numItems; k++) {
            var c = proj.item(k);
            if (!(c instanceof CompItem)) continue;
            if (/^STT5 /.test(c.name)) stt5.push(c);
            if (/^VIDEO CHINH - /.test(c.name) || /^XEM THU - VIDEO CHINH/.test(c.name)) mains.push(c);
        }
        for (var a = 0; a < stt5.length; a++) extendComp(stt5[a], 6);
        for (var b = 0; b < mains.length; b++) extendComp(mains[b], 25);
        log("Xong");
    } catch (e) { log("LỖI: " + e.toString() + " (dòng " + e.line + ")"); }
    app.endUndoGroup();
    logFile.encoding = "UTF-8"; logFile.open("w"); logFile.write(LOG.join("\n")); logFile.close();
})();
