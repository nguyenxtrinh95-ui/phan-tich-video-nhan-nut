// Day noi dung "VIDEO CHINH" xuong cho khop man LED thuc te (man treo cao hon thiet ke).
// Man chinh 8,32 x 3,84 m = 3328 x 1536 px, man phu 3 x 3,84 m = 1200 x 1536 px -> 400 px/m.
// DAY_CM = 40 -> 160 px.
// Cach lam: KHONG doi lop STT trong comp VIDEO CHINH (doi ca comp se lo mep tren bi cat cua comp con
// thanh vet ngang o y=160). Thay vao do, vao tung comp STT ma VIDEO CHINH dung, doi cac lop noi dung
// xuong DY px; giu nguyen lop nen (nen, chum den, hat sang, dong du lieu, khung HUD, chop trang toan man,
// lop chinh mau/adjustment, HUONG DAN). Lop co parent di theo parent. Lop la comp STT khac da duoc xu ly
// thi khong doi them (tranh day 2 lan). Vi tri co expression: boc lai thanh eval(expr) + DY.
// Comp VIDEO CHO (video cho, cung chieu tren cac man nay va noi vao dau VIDEO CHINH) cung duoc ha;
// dat HA_VIDEO_CHO = false neu chi muon ha VIDEO CHINH.
// Moi comp da xu ly duoc ghi dau vao comment -> chay lai khong day 2 lan. Sao luu project truoc khi sua.
(function () {
    var DAY_CM = 40, PX_PER_M = 400;
    var DY = Math.round(DAY_CM / 100 * PX_PER_M);
    var MARK = "day_xuong_" + DAY_CM + "cm";
    var HA_VIDEO_CHO = true;
    var GIU = /^(nen|NEN|chum den|hat sang|dong du lieu|khung goc HUD|chop trang|MAU - doi mau|HUONG DAN)/i;
    var proj = app.project;
    if (!proj.file) { alert("Hay mo project truoc."); return; }
    var LOG = [];
    var bak = new File(proj.file.fsName.replace(/\.aep$/i, "") + "_saoluu_truoc_" + MARK + ".aep");
    if (proj.dirty) proj.save();
    if (!bak.exists) proj.file.copy(bak.fsName);
    LOG.push("Sao luu: " + bak.fsName + "  (DY = " + DY + " px)");

    function q(s) { return '"' + String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\r?\n/g, "\\n").replace(/\r/g, "\\n") + '"'; }
    function shiftProp(prop, isY1D, is3D) {
        if (prop.expressionEnabled && prop.expression) {
            var off = isY1D ? String(DY) : (is3D ? "[0," + DY + ",0]" : "[0," + DY + "]");
            prop.expression = "// " + MARK + "\nvar __goc = eval(" + q(prop.expression) + ");\nadd(__goc, " + off + ");";
            return "expr";
        }
        if (prop.numKeys) {
            for (var k = 1; k <= prop.numKeys; k++) {
                var v = prop.keyValue(k);
                if (isY1D) v += DY; else v[1] += DY;
                prop.setValueAtKey(k, v);
            }
            return "keys";
        }
        var v2 = prop.value;
        if (isY1D) v2 += DY; else v2[1] += DY;
        prop.setValue(v2);
        return "value";
    }

    // 1) cac comp STT ma VIDEO CHINH dung
    var S = {}, list = [];
    for (var i = 1; i <= proj.numItems; i++) {
        var c = proj.item(i);
        if (!(c instanceof CompItem) || !/^VIDEO CHINH/.test(c.name)) continue;
        for (var j = 1; j <= c.numLayers; j++) {
            var L = c.layer(j), s = L.source;
            if (!/^STT/.test(L.name) || !(s instanceof CompItem) || (!HA_VIDEO_CHO && /^VIDEO CHO/.test(s.name)) || S[s.id]) continue;
            S[s.id] = true; list.push(s);
        }
    }
    app.beginUndoGroup("Day VIDEO CHINH xuong " + DAY_CM + " cm");
    try {
        for (var n = 0; n < list.length; n++) {
            var comp = list[n];
            if (comp.comment.indexOf(MARK) >= 0) { LOG.push("bo qua (da day): " + comp.name); continue; }
            var moved = 0, kept = [];
            for (var k2 = 1; k2 <= comp.numLayers; k2++) {
                var ly = comp.layer(k2);
                if (ly.parent) continue;
                if (GIU.test(ly.name) || ly.adjustmentLayer || ly instanceof CameraLayer || ly instanceof LightLayer) { kept.push(ly.name); continue; }
                if (ly.source instanceof CompItem && S[ly.source.id]) { kept.push(ly.name + " (comp STT da day)"); continue; }
                var tg = ly.property("ADBE Transform Group"), p = tg.property("ADBE Position");
                var wasLocked = ly.locked; ly.locked = false;
                if (p.dimensionsSeparated) shiftProp(tg.property("ADBE Position_1"), true, false);
                else shiftProp(p, false, ly.threeDLayer);
                ly.locked = wasLocked;
                moved++;
            }
            comp.comment = (comp.comment ? comp.comment + " | " : "") + MARK;
            LOG.push(comp.name + ": doi " + moved + " lop; giu: " + kept.join(", "));
        }
    } catch (e) { LOG.push("LOI: " + e.toString() + " (dong " + e.line + ")"); }
    app.endUndoGroup();
    var dir = new Folder(proj.file.parent.fsName + "/scripts"); if (!dir.exists) dir = proj.file.parent;
    var f = new File(dir.fsName + "/day_video_chinh_xuong_log.txt");
    f.encoding = "UTF-8"; f.open("w"); f.write(LOG.join("\n")); f.close();
    if (!$.global.KHONG_ALERT) alert(LOG.join("\n"));
})();
