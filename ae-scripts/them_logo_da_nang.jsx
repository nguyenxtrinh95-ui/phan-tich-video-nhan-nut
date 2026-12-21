// Thêm logo Đà Nẵng vào giữa logo Bộ KH&CN và logo BDX ở mọi comp có cặp logo này
// (màn phụ STT 1 video chờ, màn phụ STT 5). Sửa tại chỗ, không dựng lại cảnh:
//  - logo Đà Nẵng = bản sao layer logo Bộ (giữ nguyên hiệu ứng, biểu thức, thời gian xuất hiện)
//    được thay nguồn bằng một precomp cùng khung với logo Bộ, nên cỡ hiện ra bằng logo Bộ;
//  - nhóm layer logo Bộ và nhóm logo BDX (kèm matte + vệt sáng) được dời ngang bằng null cha,
//    để 3 logo nằm giữa màn, khoảng cách giữ như cũ.
// Comp đã có logo Đà Nẵng thì bỏ qua. File logo: "Logo Da Nang.png" cạnh file .aep.
// File phải lưu UTF-8 CÓ BOM.
(function () {
    var DN_FILE = "Logo Da Nang.png";
    var BO_FILE = "Logo_Bộ_Khoa_học_và_Công_nghệ_năm_2025.png";
    var proj = app.project;
    var logFile = new File((proj.file ? proj.file.parent.fsName : Folder.temp.fsName) + "/scripts/them_logo_da_nang_log.txt");
    function log(s) { logFile.encoding = "UTF-8"; logFile.open("a"); logFile.writeln(s); logFile.close(); }
    function tr(l, n) { return l.property("ADBE Transform Group").property(n); }
    function findItem(name, type) {
        for (var i = 1; i <= proj.numItems; i++) {
            var it = proj.item(i);
            if (it.name === name && (!type || it.typeName === type)) return it;
        }
        return null;
    }
    function getFootage(fileName) {
        var it = findItem(fileName, "Footage");
        if (it) return it;
        var f = new File(proj.file.parent.fsName + "/" + fileName);
        if (!f.exists) throw new Error("Không thấy file " + f.fsName);
        it = proj.importFile(new ImportOptions(f));
        log("Đã import " + fileName);
        return it;
    }
    function lc(s) { return s.toLowerCase(); }
    function findLayer(c, nameLc) {
        for (var i = 1; i <= c.numLayers; i++) if (lc(c.layer(i).name) === nameLc) return c.layer(i);
        return null;
    }
    // dời cả nhóm layer có tên bắt đầu bằng base.name bằng một null cha
    function shiftGroup(c, base, dx) {
        if (Math.abs(dx) < 0.5) return;
        var N = c.layers.addNull(c.duration);
        N.name = "dich " + base.name;
        N.enabled = false;
        tr(N, "ADBE Anchor Point").setValue([0, 0]);
        tr(N, "ADBE Position").setValue([0, 0]);
        var n = 0;
        for (var i = 1; i <= c.numLayers; i++) {
            var L = c.layer(i);
            if (L === N || L.parent) continue;
            if (L.name === base.name || L.name.indexOf(base.name + " ") === 0) { L.parent = N; n++; }
        }
        tr(N, "ADBE Position").setValue([dx, 0]);
        log("  dời " + n + " layer nhóm \"" + base.name + "\" " + Math.round(dx) + " px");
    }

    app.beginUndoGroup("Them logo Da Nang");
    try {
        log("==== " + new Date().toString() + " | " + proj.file.fsName);
        var bo = getFootage(BO_FILE), dn = getFootage(DN_FILE);
        // precomp cùng khung với logo Bộ: biểu thức scale của bản sao vẫn cho đúng cỡ
        var pc = findItem("LOGO DA NANG (khung logo Bo)", "Composition");
        if (!pc) {
            pc = proj.items.addComp("LOGO DA NANG (khung logo Bo)", bo.width, bo.height, 1, 30, 30);
            var D0 = pc.layers.add(dn);
            var s = Math.min(bo.width / dn.width, bo.height / dn.height) * 100;
            tr(D0, "ADBE Scale").setValue([s, s]);
            tr(D0, "ADBE Position").setValue([bo.width / 2, bo.height / 2]);
            D0.outPoint = pc.duration;
            log("Precomp " + pc.width + "x" + pc.height + ", logo Đà Nẵng " + dn.width + "x" + dn.height + " scale " + s.toFixed(1) + "%");
        }
        var done = 0, comps = [];
        for (var i = 1; i <= proj.numItems; i++) if (proj.item(i) instanceof CompItem) comps.push(proj.item(i));
        for (var k = 0; k < comps.length; k++) {
            var c = comps[k];
            var B = findLayer(c, "logo bo kh&cn"), X = findLayer(c, "logo bdx");
            if (!B || !X) continue;
            var upper = B.name === B.name.toUpperCase();
            var dnName = upper ? "LOGO DA NANG" : "logo Da Nang";
            if (findLayer(c, lc(dnName))) { log(c.name + ": đã có logo Đà Nẵng, bỏ qua"); continue; }
            var tEnd = c.duration * 0.9;
            var sB = tr(B, "ADBE Scale").valueAtTime(tEnd, false)[0] / 100;
            var sX = tr(X, "ADBE Scale").valueAtTime(tEnd, false)[0] / 100;
            var pB = tr(B, "ADBE Position").valueAtTime(tEnd, false), pX = tr(X, "ADBE Position").valueAtTime(tEnd, false);
            var wB = B.source.width * sB, wX = X.source.width * sX;
            var gap = (pX[0] - wX / 2) - (pB[0] + wB / 2);
            var total = wB + gap + wB + gap + wX, x0 = c.width / 2 - total / 2;
            var cB = x0 + wB / 2, cD = x0 + wB + gap + wB / 2, cX = x0 + 2 * wB + 2 * gap + wX / 2;
            log(c.name + ": logo cao " + Math.round(wB) + " px, khoảng cách " + Math.round(gap) + " px, cụm 3 logo rộng " + Math.round(total) + " / " + c.width);

            var D = B.duplicate();
            D.replaceSource(pc, false);
            D.name = dnName;
            var posD = tr(D, "ADBE Position");
            if (posD.expressionEnabled && posD.expression !== "") posD.expression = "value + [" + (cD - pB[0]) + ", 0]";
            else posD.setValue([cD, pB[1]]);
            D.moveBefore(B);

            shiftGroup(c, B, cB - pB[0]);
            shiftGroup(c, X, cX - pX[0]);
            log("  tâm x: Bộ " + Math.round(cB) + ", Đà Nẵng " + Math.round(cD) + ", BDX " + Math.round(cX) + ", y " + Math.round(pB[1]));
            done++;
        }
        log("Xong: thêm logo Đà Nẵng vào " + done + " comp");
    } catch (e) {
        log("LỖI: " + e.toString() + " (dòng " + e.line + ")");
    }
    app.endUndoGroup();
})();
