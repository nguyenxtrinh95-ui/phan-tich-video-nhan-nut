// Kiểm tra font trong project đang mở sau khi chuyển máy.
// - Liệt kê mọi font các lớp chữ dùng, đánh dấu font THIẾU trên máy này.
// - Font thiếu có bản thay trong bảng THAY (vd. "Be Vietnam" cũ -> "Be Vietnam Pro" cùng độ đậm) thì tự đổi,
//   kể cả lớp chữ có keyframe Source Text. Font thiếu không có bản thay thì chỉ ghi vào log.
// Đặt DOI = false để chỉ kiểm tra, không đổi gì.
// Log: <thư mục project>/scripts/kiem_tra_font_log.txt (hoặc cạnh project nếu không có thư mục scripts).
(function () {
    var DOI = true;
    // họ font thiếu -> họ font thay (giữ nguyên độ đậm/kiểu)
    var THAY = {
        "Be Vietnam": "Be Vietnam Pro"      // khớp cả "BeVietnam"
    };
    var DU_PHONG = "Arial";               // nếu họ thay không có đúng kiểu này
    var proj = app.project;
    if (!proj.file) { alert("Hãy lưu/mở project trước."); return; }
    var dir = new Folder(proj.file.parent.fsName + "/scripts");
    if (!dir.exists) dir = proj.file.parent;
    var LOG = [];
    function log(s) { LOG.push(s); }

    var cacheOk = {};
    function installed(ps) {
        if (cacheOk[ps] !== undefined) return cacheOk[ps];
        var ok = false;
        try { var a = app.fonts.getFontsByPostScriptName(ps); ok = a && a.length > 0 && !a[0].isSubstitute; } catch (e) { ok = true; }
        return (cacheOk[ps] = ok);
    }
    // so tên họ font bỏ qua dấu cách và hoa/thường: "BeVietnam" (bản cũ lưu trong project) = "Be Vietnam"
    function chuan(s) { return String(s).replace(/\s+/g, "").toLowerCase(); }
    function thayFor(fam) {
        for (var t in THAY) if (chuan(t) === chuan(fam)) return THAY[t];
        return null;
    }
    function replacement(td) {
        var fam = td.fontFamily, sty = td.fontStyle, to = thayFor(fam);
        if (!to) return null;
        var arr = [];
        try { arr = app.fonts.getFontsByFamilyNameAndStyleName(to, sty); } catch (e) {}
        if (arr && arr.length) return arr[0].postScriptName;
        try { arr = app.fonts.getFontsByFamilyNameAndStyleName(DU_PHONG, /Bold|Black|Heavy/i.test(sty) ? "Bold" : "Regular"); } catch (e2) {}
        return (arr && arr.length) ? arr[0].postScriptName : null;
    }

    var used = {}, changed = 0, layersSeen = 0;
    app.beginUndoGroup("Kiem tra font");
    try {
        log("==== " + new Date().toString() + "  " + proj.file.fsName);
        for (var i = 1; i <= proj.numItems; i++) {
            var c = proj.item(i);
            if (!(c instanceof CompItem)) continue;
            for (var j = 1; j <= c.numLayers; j++) {
                var L = c.layer(j);
                if (!(L instanceof TextLayer)) continue;
                layersSeen++;
                var st = L.property("ADBE Text Properties").property("ADBE Text Document");
                var n = st.numKeys, idxs = [];
                if (n === 0) idxs.push(0); else for (var k = 1; k <= n; k++) idxs.push(k);
                for (var q = 0; q < idxs.length; q++) {
                    var td = idxs[q] ? st.keyValue(idxs[q]) : st.value;
                    var ps = td.font;
                    var key = ps + " | " + td.fontFamily + " " + td.fontStyle;
                    if (!used[key]) used[key] = { ok: installed(ps), n: 0, where: c.name + " > " + L.name };
                    used[key].n++;
                    if (used[key].ok || !DOI) continue;
                    var to = replacement(td);
                    if (!to) continue;
                    var wasLocked = L.locked; L.locked = false;
                    td.font = to;
                    if (idxs[q]) st.setValueAtKey(idxs[q], td); else st.setValue(td);
                    L.locked = wasLocked;
                    changed++;
                    used[key].to = to;
                }
            }
        }
        var miss = 0;
        log("Lớp chữ: " + layersSeen);
        for (var kk in used) {
            var u = used[kk];
            if (!u.ok) miss++;
            log((u.ok ? "  OK     " : "  THIẾU  ") + kk + "  (" + u.n + " lần, vd: " + u.where + ")" + (u.to ? "  -> đổi sang " + u.to : ""));
        }
        log("Font thiếu: " + miss + ", đã đổi " + changed + " giá trị chữ.");
    } catch (err) { log("LỖI: " + err.toString() + " (dòng " + err.line + ")"); }
    app.endUndoGroup();
    var f = new File(dir.fsName + "/kiem_tra_font_log.txt");
    f.encoding = "UTF-8"; f.open("w"); f.write(LOG.join("\n")); f.close();
    alert(LOG.join("\n").slice(0, 3000));
})();
