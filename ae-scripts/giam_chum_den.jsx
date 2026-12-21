// Giảm độ sáng các chùm đèn sân khấu ("chum den N") trong mọi comp, để nền video mới rõ hơn.
// Sửa tại chỗ: nhân Opacity của mỗi chùm với HE_SO (giữ nhịp nhấp nháy cũ). Chạy lại được:
// layer đã giảm thì bỏ qua. File phải lưu UTF-8 CÓ BOM.
(function () {
    var HE_SO = 0.3, MARK = "// giam chum den";
    var proj = app.project;
    var logFile = new File(proj.file.parent.fsName + "/scripts/giam_chum_den_log.txt");
    function log(s) { logFile.encoding = "UTF-8"; logFile.open("a"); logFile.writeln(s); logFile.close(); }
    app.beginUndoGroup("Giam chum den");
    try {
        log("==== " + new Date().toString() + " | " + proj.file.fsName);
        var n = 0, skip = 0, comps = {};
        for (var i = 1; i <= proj.numItems; i++) {
            var c = proj.item(i);
            if (!(c instanceof CompItem)) continue;
            for (var j = 1; j <= c.numLayers; j++) {
                var L = c.layer(j);
                if (!/^(NEN - )?chum den \d+$/i.test(L.name)) continue;
                var op = L.property("ADBE Transform Group").property("ADBE Opacity");
                var ex = op.expressionEnabled ? op.expression : "";
                if (ex.indexOf(MARK) >= 0) { skip++; continue; }
                if (ex !== "") op.expression = "var _o = (function(){ return " + ex.replace(/;\s*$/, "") + "; })();\n_o * " + HE_SO + " " + MARK;
                else op.setValue(op.value * HE_SO);
                n++; comps[c.name] = (comps[c.name] || 0) + 1;
            }
        }
        for (var k in comps) log("  " + k + ": " + comps[k] + " chùm");
        log("Giảm " + n + " chùm đèn còn " + Math.round(HE_SO * 100) + " % độ sáng, bỏ qua " + skip + " chùm đã giảm");
    } catch (e) { log("LỖI: " + e.toString() + " (dòng " + e.line + ")"); }
    app.endUndoGroup();
})();
