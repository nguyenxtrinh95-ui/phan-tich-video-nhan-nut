// Kéo dài STT 2 ĐẾM NGƯỢC: mỗi nhịp từ 1 s lên BEAT giây (như video tham chiếu "VIDEO BAM NUT - LED chinh 3328x1536_1"),
// STT 3–5 lùi theo, video chính dài thêm 5 × (BEAT − 1) giây.
// Cách làm (sửa tại chỗ, không dựng lại):
// - Trong 2 precomp STT 2: mọi biểu thức (trừ time remap, xoay, offset nét đứt = chuyển động liên tục) đọc "thời gian nhịp" tB
//   thay cho time: phần hiện chữ (0,55 s đầu) và phần tan + vỡ hạt (0,35 s cuối) chạy đúng tốc độ cũ, đoạn giữa giữ chữ kéo dài.
//   In/out của chữ, số, hạt vỡ đổi sang thời gian thật tương ứng.
// - Trong comp VIDEO CHINH (chính, trái, phải, xem thử): lớp STT3/4/5 lùi; lớp nền kéo dài (precomp nền ngắn hơn thì lặp).
// Chạy 1 lần (đánh dấu trong biểu thức, chạy lại sẽ bỏ qua). File phải lưu UTF-8 CÓ BOM.
(function () {
    var BEAT = 2, A = 0.55, E = 0.35;          // giây/nhịp; đoạn đầu và cuối nhịp giữ tốc độ gốc
    var OLD_SEG = 5, NEW_SEG = 5 * BEAT, SHIFT = NEW_SEG - OLD_SEG;
    var proj = app.project;
    var logFile = new File(proj.file.parent.fsName + "/scripts/keo_dai_stt2_log.txt");
    function log(s) { logFile.encoding = "UTF-8"; logFile.open("a"); logFile.writeln(s); logFile.close(); }
    function findComp(n) { for (var i = 1; i <= proj.numItems; i++) { var it = proj.item(i); if (it instanceof CompItem && it.name === n) return it; } return null; }

    var MFN = "function M_(t){var B=" + BEAT + ",a=" + A + ",e=" + E + ";if(t>=5*B)return 5+(t-5*B);if(t<0)return t;" +
        "var k=Math.floor(t/B),u=t-k*B;return k+(u<a?u:(u<B-e?a+(u-a)*(1-e-a)/(B-e-a):1-e+(u-B+e)));}\n";
    // thời gian nhịp (0–5) -> thời gian thật (0–5×BEAT)
    function inv(v) {
        if (v >= 5) return 5 * BEAT + (v - 5);
        var k = Math.floor(v), f = v - k;
        if (f < A) return k * BEAT + f;
        if (f < 1 - E) return k * BEAT + A + (f - A) * (BEAT - E - A) / (1 - E - A);
        return k * BEAT + (BEAT - E) + (f - (1 - E));
    }
    var SKIP = { "ADBE Time Remapping": 1, "ADBE Rotate Z": 1, "ADBE Vector Stroke Offset": 1 };
    function remapExprs(g, n) {
        for (var i = 1; i <= g.numProperties; i++) {
            var p = g.property(i);
            if (p.propertyType === PropertyType.PROPERTY) {
                // vòng xoay nhanh dần: giữ tốc độ cuối như cũ (4×) khi STT 2 dài gấp BEAT
                if (p.matchName === "ADBE Time Remapping" && p.expression && p.expression.indexOf("0.3 * time * time") >= 0) {
                    p.expression = p.expression.replace("0.3 * time * time", (0.3 / BEAT).toFixed(3) + " * time * time"); n.c++;
                    continue;
                }
                if (!p.canSetExpression || !p.expression || SKIP[p.matchName] || p.expression.indexOf("M_(") >= 0) continue;
                var body = p.expression.replace(/\btime\b/g, "tB").replace(/\binPoint\b/g, "iB").replace(/\boutPoint\b/g, "oB");
                p.expression = MFN + "var tB = M_(time), iB = M_(inPoint), oB = M_(outPoint);\n" + body;
                n.c++;
            } else remapExprs(p, n);
        }
    }
    function retimeSeg(c) {
        if (!c) return;
        // lưu thời điểm cũ (thời gian nhịp) trước khi đổi
        var info = [];
        for (var j = 1; j <= c.numLayers; j++) { var L = c.layer(j); info.push([L, L.startTime, L.inPoint, L.outPoint]); }
        c.duration = Math.max(c.duration, NEW_SEG + 1);
        var n = { c: 0 };
        for (var q = 0; q < info.length; q++) {
            var L = info[q][0], st = info[q][1], ip = info[q][2], op = info[q][3];
            remapExprs(L, n);
            if (/^hat vo/.test(L.name)) {               // precomp vỡ hạt: giữ tốc độ, chỉ dời thời điểm
                L.startTime = inv(st);
            } else if (op - ip <= 1.01 && op <= OLD_SEG + 0.01) {   // chữ/số của một nhịp
                L.inPoint = inv(ip); L.outPoint = inv(op);
            } else {
                if (op >= OLD_SEG - 0.01) L.outPoint = Math.max(op, NEW_SEG);
            }
        }
        log("  " + c.name + ": " + n.c + " biểu thức đổi sang thời gian nhịp, dài " + c.duration + " s");
    }
    function shiftMain(c) {
        if (!c) return;
        var D0 = c.duration, D = D0 + SHIFT;
        c.duration = D;
        for (var j = 1; j <= c.numLayers; j++) {
            var L = c.layer(j), nm = L.name;
            if (/^STT[345]/.test(nm)) { L.startTime += SHIFT; continue; }
            if (/^STT2 - dem nguoc/.test(nm)) { L.outPoint = NEW_SEG; continue; }
            if (/^STT2/.test(nm)) continue;
            // nền / hướng dẫn: lớp chạy hết video thì kéo tới hết; lớp kết thúc sớm (nền hạt 15 s) dài thêm SHIFT
            var newOut = (L.outPoint >= D0 - 0.01) ? D : L.outPoint + SHIFT;
            if (L.source instanceof CompItem && L.source.duration < newOut - L.startTime - 0.01 && !L.timeRemapEnabled) {
                var dur = L.source.duration;
                L.timeRemapEnabled = true;
                L.property("ADBE Time Remapping").expression = "(time - startTime) % " + (dur - 1 / c.frameRate).toFixed(4);
            }
            L.outPoint = newOut;
        }
        log("  " + c.name + ": dài " + D + " s");
    }

    app.beginUndoGroup("Keo dai STT2");
    try {
        log("==== " + new Date().toString() + " | " + proj.file.fsName + " | nhịp " + BEAT + " s");
        var seg = findComp("STT2 dem nguoc - LED chinh");
        if (!seg) throw new Error("Không thấy STT2 dem nguoc - LED chinh");
        if (seg.duration > OLD_SEG + 0.5) throw new Error("STT 2 đã được kéo dài (" + seg.duration + " s) - bỏ qua");
        retimeSeg(seg);
        retimeSeg(findComp("STT2 dem nguoc - LED phu"));
        var mains = ["VIDEO CHINH - LED chinh 3328x1536", "VIDEO CHINH - LED phu TRAI 1200x1536", "VIDEO CHINH - LED phu PHAI 1200x1536"];
        for (var m = 0; m < mains.length; m++) shiftMain(findComp(mains[m]));
        // comp xem thử ghép 3 màn
        for (var i = 1; i <= proj.numItems; i++) {
            var it = proj.item(i);
            if (it instanceof CompItem && /^XEM THU - VIDEO CHINH/.test(it.name)) {
                it.duration += SHIFT;
                for (var k = 1; k <= it.numLayers; k++) it.layer(k).outPoint = it.duration;
                log("  " + it.name + ": dài " + it.duration + " s");
            }
        }
        log("Xong");
    } catch (e) { log("LỖI: " + e.toString() + " (dòng " + e.line + ")"); }
    app.endUndoGroup();
})();
