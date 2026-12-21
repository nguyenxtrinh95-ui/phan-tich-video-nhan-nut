// Runs dung_video_cho.jsx (same folder) through $.evalFile and records any error.
// Use this with AfterFX.exe -r: calling the build script directly with -r can fail
// silently, while this wrapper runs it and writes chay_log.txt next to it.
(function () {
    var here = new File($.fileName).parent.fsName;
    var out = new File(here + "/chay_log.txt");
    function w(s) { out.encoding = "UTF-8"; out.open("a"); out.writeln(s); out.close(); }
    w("start " + new Date().toString() + " | AE " + app.version);
    try {
        $.evalFile(new File(here + "/dung_video_cho.jsx"));
        w("xong, xem build_log.txt");
    } catch (e) {
        // In AE's ExtendScript, "text" + e raises a new error: always use e.toString().
        w("LOI: " + e.toString() + " | dong " + e.line);
    }
    w("end " + new Date().toString());
})();
