// Thêm khung bo tròn (dạng viên thuốc: nền xanh đen trong mờ, viền xanh sáng có glow) sau mọi lớp chữ
// "bdx.gov.vn" trong project. Khung là layer con của lớp chữ: đi theo vị trí/scale của chữ,
// độ mờ lấy theo Opacity của chữ. Nếu khung chạm dòng chữ phía trên thì đẩy chữ website xuống.
// Sửa tại chỗ, chạy lại được (khung cũ bị xoá rồi dựng lại).
// File phải lưu UTF-8 CÓ BOM.
(function () {
    var URL = "bdx.gov.vn";
    var FILL = [0.005, 0.03, 0.11], STROKE = [0.45, 0.85, 1.0];
    var proj = app.project;
    var logFile = new File(proj.file.parent.fsName + "/scripts/them_khung_website_log.txt");
    function log(s) { logFile.encoding = "UTF-8"; logFile.open("a"); logFile.writeln(s); logFile.close(); }
    function tr(l, n) { return l.property("ADBE Transform Group").property(n); }

    function addBox(c, T) {
        var name = T.name + " - khung";
        for (var d = c.numLayers; d >= 1; d--) if (c.layer(d).name === name) c.layer(d).remove();
        var tv = Math.min(c.duration - 0.05, Math.max(T.inPoint, c.duration * 0.9));
        var r = T.sourceRectAtTime(tv, false);
        var size = T.property("ADBE Text Properties").property("ADBE Text Document").value.fontSize;
        var padX = size * 0.75, padY = size * 0.32;
        var w = r.width + 2 * padX, h = r.height + 2 * padY;
        var cx = r.left + r.width / 2, cy = r.top + r.height / 2;

        // khung chạm dòng chữ phía trên? -> đẩy chữ website xuống (toạ độ comp, scale 100)
        function compRect(L) {
            var rr = L.sourceRectAtTime(tv, false), p = tr(L, "ADBE Position").valueAtTime(tv, false), a = tr(L, "ADBE Anchor Point").value;
            return { l: p[0] - a[0] + rr.left, r: p[0] - a[0] + rr.left + rr.width, t: p[1] - a[1] + rr.top, b: p[1] - a[1] + rr.top + rr.height };
        }
        var me = compRect(T), boxTop = me.t - padY, need = 0;
        for (var o = 1; o <= c.numLayers; o++) {
            var O = c.layer(o);
            if (O === T || !(O instanceof TextLayer) || !O.enabled || O.parent || /matte/i.test(O.name)) continue;
            if (O.outPoint <= tv || O.inPoint > tv) continue;
            var q = compRect(O);
            if ((q.t + q.b) / 2 >= (me.t + me.b) / 2 || q.r < me.l - padX || q.l > me.r + padX) continue;   // dòng có tâm nằm trên, giao theo chiều ngang
            need = Math.max(need, q.b + size * 0.35 - boxTop);
        }
        if (need > 0) {
            var pp = tr(T, "ADBE Position"), pv = pp.value;
            pp.setValue([pv[0], pv[1] + need]);
            log("  " + c.name + ": đẩy \"" + T.name + "\" xuống " + Math.round(need) + " px cho khung không chạm dòng trên");
        }

        var B = c.layers.addShape(); B.name = name;
        var g = B.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group"); g.name = "khung";
        var v = g.property("ADBE Vectors Group");
        var rc = v.addProperty("ADBE Vector Shape - Rect");
        rc.property("ADBE Vector Rect Size").setValue([w, h]);
        rc.property("ADBE Vector Rect Position").setValue([cx, cy]);
        rc.property("ADBE Vector Rect Roundness").setValue(h / 2);
        var st = v.addProperty("ADBE Vector Graphic - Stroke");
        st.property("ADBE Vector Stroke Color").setValue(STROKE);
        st.property("ADBE Vector Stroke Width").setValue(Math.max(3, size * 0.05));
        var fl = v.addProperty("ADBE Vector Graphic - Fill");
        fl.property("ADBE Vector Fill Color").setValue(FILL);
        fl.property("ADBE Vector Fill Opacity").setValue(90);
        try {
            var gl = B.property("ADBE Effect Parade").addProperty("ADBE Glo2");
            gl.property("ADBE Glo2-0002").setValue(70);   // ngưỡng: chỉ viền sáng mới toả
            gl.property("ADBE Glo2-0003").setValue(size * 0.12);
            gl.property("ADBE Glo2-0004").setValue(0.6);
        } catch (e) { log("  Glow lỗi: " + e.toString()); }

        B.inPoint = T.inPoint; B.outPoint = T.outPoint;
        B.parent = T;                                   // toạ độ khung = toạ độ lớp chữ
        tr(B, "ADBE Anchor Point").setValue([0, 0]);
        tr(B, "ADBE Position").setValue([0, 0]);
        tr(B, "ADBE Scale").setValue([100, 100]);
        tr(B, "ADBE Rotate Z").setValue(0);
        tr(B, "ADBE Opacity").expression = "thisLayer.parent.transform.opacity";
        B.moveAfter(T);
        log("  " + c.name + ": khung " + Math.round(w) + "x" + Math.round(h) + " sau lớp \"" + T.name + "\"");
        return true;
    }

    app.beginUndoGroup("Them khung website");
    try {
        log("==== " + new Date().toString() + " | " + proj.file.fsName);
        var comps = [], n = 0;
        for (var i = 1; i <= proj.numItems; i++) if (proj.item(i) instanceof CompItem) comps.push(proj.item(i));
        for (var k = 0; k < comps.length; k++) {
            var c = comps[k], texts = [];
            for (var j = 1; j <= c.numLayers; j++) {
                var L = c.layer(j);
                if (!(L instanceof TextLayer) || !L.enabled || L.parent || /matte/i.test(L.name)) continue;
                var s = String(L.property("ADBE Text Properties").property("ADBE Text Document").value.text);
                if (s.replace(/\s/g, "").toLowerCase() === URL) texts.push(L);
            }
            for (var t = 0; t < texts.length; t++) if (addBox(c, texts[t])) n++;
        }
        log("Xong: thêm " + n + " khung website");
    } catch (e2) { log("LỖI: " + e2.toString() + " (dòng " + e2.line + ")"); }
    app.endUndoGroup();
})();
