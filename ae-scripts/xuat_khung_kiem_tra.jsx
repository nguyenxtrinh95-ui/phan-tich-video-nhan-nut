// Saves PNG stills of the standby comps into a "khung_kiem_tra" folder next to this script.
// Read-only for the project. Times are chosen to show: loop start, the light wave across
// the rings (0.3-1.6 s), the title light sweep (2.2-4.2 s), mid loop and the last frame.
(function () {
    var here = new File($.fileName).parent.fsName;
    var dir = new Folder(here + "/khung_kiem_tra");
    if (!dir.exists) dir.create();
    var log = [];
    function find(name) {
        for (var i = 1; i <= app.project.numItems; i++) {
            var it = app.project.item(i);
            if (it.name === name && it instanceof CompItem) return it;
        }
        return null;
    }
    var jobs = [
        ["XEM THU - ghep 3 man (khong xuat)", "ghep", [0, 0.75, 1.5, 3.2, 7.5, 14.966]],
        ["VIDEO CHO - LED chinh 3328x1536", "chinh", [0, 0.9, 3.2]],
        ["VIDEO CHO - LED phu 1200x1536", "phu", [0, 2.9]]
    ];
    for (var j = 0; j < jobs.length; j++) {
        var c = find(jobs[j][0]);
        if (!c) { log.push("khong thay comp " + jobs[j][0]); continue; }
        for (var k = 0; k < jobs[j][2].length; k++) {
            var t = jobs[j][2][k];
            var f = new File(dir.fsName + "/" + jobs[j][1] + "_" + t.toFixed(2) + ".png");
            try { c.saveFrameToPng(t, f); log.push("ok " + f.name); }
            catch (e) { log.push("LOI " + f.name + " " + e.toString()); }
        }
    }
    var o = new File(dir.fsName + "/log.txt");
    o.encoding = "UTF-8"; o.open("w"); o.write(log.join("\n")); o.close();
})();
