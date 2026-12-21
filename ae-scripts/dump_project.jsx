// Read-only: write a description of the open project to a text file.
(function () {
    var out = [];
    var p = app.project;
    out.push("FILE: " + (p.file ? p.file.fsName : "(unsaved)"));
    out.push("ITEMS: " + p.numItems);
    for (var i = 1; i <= p.numItems; i++) {
        var it = p.item(i);
        var line = i + " | " + it.typeName + " | " + it.name + " | parent=" + it.parentFolder.name;
        if (it instanceof CompItem) {
            line += " | " + it.width + "x" + it.height + " @" + it.frameRate + " dur=" + it.duration + " layers=" + it.numLayers;
        } else if (it instanceof FootageItem) {
            line += " | " + it.width + "x" + it.height + " dur=" + it.duration;
            if (it.file) line += " | " + it.file.fsName;
        }
        out.push(line);
        if (it instanceof CompItem) {
            for (var j = 1; j <= it.numLayers; j++) {
                var L = it.layer(j);
                var s = "    L" + j + " " + L.name + " [" + (L.source ? L.source.name : (L.matchName)) + "] in=" + L.inPoint.toFixed(2) + " out=" + L.outPoint.toFixed(2);
                try { s += " pos=" + L.property("ADBE Transform Group").property("ADBE Position").value.toString(); } catch (e) {}
                try { s += " scale=" + L.property("ADBE Transform Group").property("ADBE Scale").value.toString(); } catch (e) {}
                try {
                    var fx = L.property("ADBE Effect Parade");
                    for (var k = 1; k <= fx.numProperties; k++) s += " fx:" + fx.property(k).name;
                } catch (e) {}
                if (L instanceof TextLayer) {
                    try { s += " text=\"" + L.property("ADBE Text Properties").property("ADBE Text Document").value.text.replace(/[\r\n]/g, " / ") + "\""; } catch (e) {}
                }
                out.push(s);
            }
        }
    }
    var f = new File("D:/Test/_phan_tich_video/project_dump.txt");
    f.encoding = "UTF-8";
    f.open("w");
    f.write(out.join("\n"));
    f.close();
})();
