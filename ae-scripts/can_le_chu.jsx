// Thu nho lop chu bi sat le trong cac comp ma VIDEO CHINH dung (STT..., VIDEO CHO...).
// Le toi thieu: man chinh (rong >= 2000 px) 160 px = 40 cm; man phu 120 px = 30 cm (400 px/m).
// Lop chu co mep trai/phai gan hon muc nay bi thu nho deu quanh anchor de vua khung.
// Lop cung ten + " (matte..." (matte cua vet sang) duoc thu nho cung ti le.
// Lop co scale keyframe/expression hoac co parent thi chi bao, khong sua. Sao luu project truoc khi sua.
(function () {
    function leToiThieu(comp) { return comp.width >= 2000 ? 160 : 120; }
    var proj = app.project;
    if (!proj.file) { alert("Hay mo project truoc."); return; }
    var LOG = [];
    if (proj.dirty) proj.save();
    var bak = new File(proj.file.fsName.replace(/\.aep$/i, "") + "_saoluu_truoc_can_le_chu.aep");
    if (!bak.exists) proj.file.copy(bak.fsName);
    LOG.push("Sao luu: " + bak.fsName);

    function bounds(L, cp) {   // mep trai/phai nho nhat cua lop chu tren 11 thoi diem
        var tg = L.property("ADBE Transform Group"), sc = tg.property("ADBE Scale"), an = tg.property("ADBE Anchor Point"), ps = tg.property("ADBE Position");
        var t0 = Math.max(0, L.inPoint), t1 = Math.min(cp.duration, L.outPoint), b = null;
        for (var q = 0; q <= 10; q++) {
            var t = t0 + (t1 - t0) * q / 10, r = L.sourceRectAtTime(t, false);
            if (r.width <= 0) continue;
            var S = sc.valueAtTime(t, false), A = an.valueAtTime(t, false), P = ps.valueAtTime(t, false);
            var x0 = P[0] + (r.left - A[0]) * S[0] / 100, x1 = P[0] + (r.left + r.width - A[0]) * S[0] / 100;
            if (!b) b = { x0: x0, x1: x1, P: P[0] }; else { b.x0 = Math.min(b.x0, x0); b.x1 = Math.max(b.x1, x1); }
        }
        return b;
    }

    var comps = [], seen = {};
    for (var i = 1; i <= proj.numItems; i++) {
        var c = proj.item(i); if (!(c instanceof CompItem) || !/^VIDEO CHINH/.test(c.name)) continue;
        for (var j = 1; j <= c.numLayers; j++) { var s = c.layer(j).source; if (s instanceof CompItem && !seen[s.id]) { seen[s.id] = 1; comps.push(s); } }
    }
    app.beginUndoGroup("Can le chu");
    try {
        for (var n = 0; n < comps.length; n++) {
            var cp = comps[n], MIN = leToiThieu(cp);
            for (var k = 1; k <= cp.numLayers; k++) {
                var L = cp.layer(k);
                if (!(L instanceof TextLayer) || !L.enabled) continue;
                var b = bounds(L, cp); if (!b) continue;
                var m = Math.min(b.x0, cp.width - b.x1);
                if (m >= MIN) continue;
                var sc = L.property("ADBE Transform Group").property("ADBE Scale");
                if (L.parent || sc.numKeys || (sc.expressionEnabled && sc.expression)) { LOG.push("  CHI BAO (scale co key/expr/parent): " + cp.name + " > " + L.name + " le " + Math.round(m) + " px"); continue; }
                // thu nho quanh anchor: khoang cach tu P toi mep xa nhat phai <= khoang cho phep phia do
                var f = Math.min((b.P - MIN) / (b.P - b.x0), (cp.width - MIN - b.P) / (b.x1 - b.P));
                f = Math.min(f, 1);
                var targets = [L];
                for (var k2 = 1; k2 <= cp.numLayers; k2++) {
                    var M = cp.layer(k2);
                    if (M !== L && M.name.indexOf(L.name + " (matte") === 0) targets.push(M);
                }
                for (var z = 0; z < targets.length; z++) {
                    var T = targets[z], tsc = T.property("ADBE Transform Group").property("ADBE Scale");
                    var lk = T.locked; T.locked = false;
                    var v = tsc.value; v[0] *= f; v[1] *= f; tsc.setValue(v);
                    T.locked = lk;
                }
                var b2 = bounds(L, cp);
                LOG.push("  " + cp.name + " > " + L.name + (targets.length > 1 ? " (+" + (targets.length - 1) + " matte)" : "") +
                    ": le " + Math.round(m) + " -> " + Math.round(Math.min(b2.x0, cp.width - b2.x1)) + " px, scale x" + f.toFixed(3) +
                    " = " + sc.value[0].toFixed(1) + "%");
            }
        }
    } catch (e) { LOG.push("LOI: " + e.toString() + " (dong " + e.line + ")"); }
    app.endUndoGroup();
    var dir = new Folder(proj.file.parent.fsName + "/scripts"); if (!dir.exists) dir = proj.file.parent;
    var lf = new File(dir.fsName + "/can_le_chu_log.txt");
    lf.encoding = "UTF-8"; lf.open("w"); lf.write(LOG.join("\n")); lf.close();
    if (!$.global.KHONG_ALERT) alert(LOG.join("\n"));
})();
