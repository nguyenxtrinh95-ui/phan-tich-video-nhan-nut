// Thay 2 khung giữ chỗ logo ở VIDEO CHỜ (màn phụ) bằng logo thật, sửa ngay trong project đang mở.
// Không dựng lại cả VIDEO CHO, nên STT2–STT5 (đang dùng comp video chờ) giữ nguyên.
// Chạy lại được: xóa khung "THAY LOGO ..." và các layer logo cũ do script này tạo rồi đặt lại.
// Logo lấy từ thư mục chứa file .aep: bdx-logo-white.png, Logo_Bộ_Khoa_học_và_Công_nghệ_năm_2025.png.
// Bố cục giống placeLogos() trong dung_video_cho.jsx. File phải lưu UTF-8 CÓ BOM.
(function () {
    var LOG = [];
    function log(s) { LOG.push(s); }
    var LOG_FILE = new File(new File($.fileName).parent.fsName + "/thay_logo_log.txt");
    function writeLog() {
        LOG_FILE.encoding = "UTF-8";
        LOG_FILE.open("w"); LOG_FILE.write(LOG.join("\n")); LOG_FILE.close();
    }

    var DUR = 15, SIDE_W = 1200, CHASE = 5, WHITE = [1, 1, 1];
    var SIDE_COMP = "VIDEO CHO - LED phu 1200x1536";
    var BDX_FILE = "bdx-logo-white.png";
    var BO_FILE = "Logo_Bộ_Khoa_học_và_Công_nghệ_năm_2025.png";
    var LOGO_Y = 240, BO_H = 220, BDX_W = 480, LOGO_GAP = 56;

    var proj = app.project;

    function findItem(name, type) {
        for (var i = 1; i <= proj.numItems; i++) {
            var it = proj.item(i);
            if (it.name === name && (!type || it.typeName === type)) return it;
        }
        return null;
    }
    function tr(layer, name) { return layer.property("ADBE Transform Group").property(name); }
    function addGroup(layer, name) {
        var g = layer.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
        g.name = name;
        return g;
    }
    function vecs(g) { return g.property("ADBE Vectors Group"); }
    function addRect(g, w, h, r) {
        var e = vecs(g).addProperty("ADBE Vector Shape - Rect");
        e.property("ADBE Vector Rect Size").setValue([w, h]);
        if (r) e.property("ADBE Vector Rect Roundness").setValue(r);
        return e;
    }
    function addFill(g, color, opacity) {
        var f = vecs(g).addProperty("ADBE Vector Graphic - Fill");
        f.property("ADBE Vector Fill Color").setValue(color);
        f.property("ADBE Vector Fill Opacity").setValue(opacity);
        return f;
    }
    function addGlow(layer, threshold, radius, intensity) {
        try {
            var fx = layer.property("ADBE Effect Parade").addProperty("ADBE Glo2");
            fx.property("ADBE Glo2-0002").setValue(threshold);
            fx.property("ADBE Glo2-0003").setValue(radius);
            fx.property("ADBE Glo2-0004").setValue(intensity);
            return fx;
        } catch (e) { log("Glow lỗi trên " + layer.name + ": " + e.toString()); }
        return null;
    }
    function addBlur(layer, amount) {
        try {
            var fx = layer.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2");
            fx.property("ADBE Gaussian Blur 2-0001").setValue(amount);
            fx.property("ADBE Gaussian Blur 2-0003").setValue(0);
        } catch (e) { log("Blur lỗi trên " + layer.name + ": " + e.toString()); }
    }
    function addShine(comp, target, period, phase, color, peak) {
        var rr = target.sourceRectAtTime(0, false);
        var k = tr(target, "ADBE Scale").value[0] / 100;
        var w = rr.width * k, h = rr.height * k;
        var p = tr(target, "ADBE Position").value;
        var matte = target.duplicate();
        matte.name = target.name + " (matte vet sang)";
        var fxp = matte.property("ADBE Effect Parade");
        while (fxp.numProperties > 0) fxp.property(1).remove();
        var S = comp.layers.addShape();
        S.name = target.name + " - vet sang";
        var g = addGroup(S, "dai sang");
        addRect(g, Math.max(160, h * 1.6), h * 3, 0);
        addFill(g, color, 100);
        tr(S, "ADBE Rotate Z").setValue(22);
        addBlur(S, 16);
        S.moveBefore(matte);
        S.outPoint = DUR;
        var x0 = p[0] - w / 2 - 300, x1 = p[0] + w / 2 + 300;
        tr(S, "ADBE Position").expression =
            "var P = " + period + ", T = 1.6;\n" +
            "var t = ((time - " + phase + ") % P + P) % P;\n" +
            "var u = Math.min(t / T, 1);\n" +
            "[" + x0 + " + u * " + (x1 - x0) + ", " + p[1] + "]";
        tr(S, "ADBE Opacity").expression =
            "var P = " + period + ", T = 1.6; var t = ((time - " + phase + ") % P + P) % P; t < T ? " + peak + " : 0";
        try {
            S.setTrackMatte(matte, TrackMatteType.ALPHA);
            matte.enabled = false;
        } catch (e) {
            log("setTrackMatte lỗi (" + e.toString() + "), bỏ vệt sáng trên " + target.name);
            S.remove(); matte.remove();
        }
    }
    function getFootage(fileName) {
        var it = findItem(fileName, "Footage");
        if (it) return it;
        var f = new File(proj.file.parent.fsName + "/" + fileName);
        if (!f.exists) throw new Error("Không thấy file logo " + f.fsName);
        it = proj.importFile(new ImportOptions(f));
        log("Đã import " + fileName);
        return it;
    }

    app.beginUndoGroup("Thay logo video cho");
    try {
        var side = findItem(SIDE_COMP, "Composition");
        if (!side) throw new Error("Không thấy comp " + SIDE_COMP);

        // xóa khung giữ chỗ + logo cũ (nếu chạy lại)
        var removed = [];
        for (var i = side.numLayers; i >= 1; i--) {
            var L = side.layer(i), n = L.name;
            if (n.indexOf("THAY LOGO") === 0 || n.indexOf("LOGO BO KH&CN") === 0 || n.indexOf("LOGO BDX") === 0) {
                removed.push(n); L.remove();
            }
        }
        log("Đã xóa " + removed.length + " layer: " + removed.join(" | "));

        var bo = getFootage(BO_FILE), bdx = getFootage(BDX_FILE);
        var sBo = BO_H / bo.height * 100, sBdx = BDX_W / bdx.width * 100;
        var wBo = bo.width * sBo / 100;
        var x0 = SIDE_W / 2 - (wBo + LOGO_GAP + BDX_W) / 2;
        var lBo = side.layers.add(bo); lBo.name = "LOGO BO KH&CN";
        tr(lBo, "ADBE Scale").setValue([sBo, sBo]);
        tr(lBo, "ADBE Position").setValue([x0 + wBo / 2, LOGO_Y]);
        lBo.outPoint = DUR;
        var lBdx = side.layers.add(bdx); lBdx.name = "LOGO BDX";
        tr(lBdx, "ADBE Scale").setValue([sBdx, sBdx]);
        tr(lBdx, "ADBE Position").setValue([x0 + wBo + LOGO_GAP + BDX_W / 2, LOGO_Y]);
        lBdx.outPoint = DUR;
        addGlow(lBdx, 70, 18, 0.45);
        // không chạy vệt sáng trên huy hiệu Bộ: dải sáng phủ trắng cả logo tròn, mất màu
        addShine(side, lBdx, CHASE, 1.2, WHITE, 70);
        log("Logo: Bộ " + Math.round(wBo) + "x" + BO_H + " tại x " + Math.round(x0 + wBo / 2) +
            ", BDX " + BDX_W + "x" + Math.round(bdx.height * sBdx / 100) + " tại x " +
            Math.round(x0 + wBo + LOGO_GAP + BDX_W / 2) + ", y " + LOGO_Y);
        log("XONG");
    } catch (e) {
        log("LỖI: " + e.toString() + (e.line ? " (dòng " + e.line + ")" : ""));
    }
    app.endUndoGroup();
    writeLog();
})();
