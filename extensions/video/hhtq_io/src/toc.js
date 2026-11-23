// toc.js — muc luc cac tap cua mot phim tren HHTQ IO (hhtq.io).
// Trang phim co 2 panel tap: Vietsub (tap don tap-<N>) va Thuyet minh
// (nhieu tap gop tap-<A>-<B>, tap-<N>-p<K>...). Uu tien tap don theo tung
// so tap; tap gop chi dung khi so tap do khong co ban don, tranh mo nham
// video gop 5 tap khi bam mot tap le (khao sat live 23/11/2026, task 257).
// Tuong thich Rhino ES6: chi dung var/function, noi chuoi bang +.
load('config.js');
load('config-helpers.js');
load('fetch-helpers.js');
load('rate-limit.js');
load('safe-first.js');
load('helper.js');

function execute(url) {
    url = toDetailUrl(normalizeUrl(url));
    rateLimitDelay(siteOrigin(), 400, 1000);
    var doc = fetchDocWithFallback(url, MIRROR_LIST);
    if (!doc) return Response.error("Không tải được danh sách tập: " + url);

    var epLinks = doc.select("a[href*='/xem/']");
    var singles = [];
    var grouped = [];
    var specials = [];
    var i = 0;
    for (i = 0; i < epLinks.size(); i++) {
        var a = epLinks.get(i);
        var href = String(a.attr("href") || "");
        if (!href) continue;
        var cleanHref = absUrl(href).split("?")[0];
        var num = episodeNumber(cleanHref);
        if (num <= 0) num = episodeNumber(a.text());
        var keyMatch = cleanHref.match(/\/tap-([^\/?#]+)/i);
        var keyStr = keyMatch ? keyMatch[1] : "";
        var isGrouped = keyStr !== "" && !/^\d+$/.test(keyStr);
        var entry = {
            num: num,
            name: num > 0 ? ("Tập " + num) : (cleanText(a.text()) || "Tập Full"),
            url: cleanHref
        };
        if (num > 0 && !isGrouped) singles.push(entry);
        else if (num > 0) grouped.push(entry);
        else specials.push(entry);
    }

    var byNum = {};
    var list = [];
    for (i = 0; i < singles.length; i++) {
        var key1 = String(singles[i].num);
        if (byNum[key1]) continue;
        byNum[key1] = true;
        list.push(singles[i]);
    }
    for (i = 0; i < grouped.length; i++) {
        var key2 = String(grouped[i].num);
        if (byNum[key2]) continue;
        byNum[key2] = true;
        list.push(grouped[i]);
    }
    var seenSpecial = {};
    for (i = 0; i < specials.length; i++) {
        if (seenSpecial[specials[i].url]) continue;
        seenSpecial[specials[i].url] = true;
        list.push(specials[i]);
    }

    if (list.length === 0) return Response.error("Phim này chưa có tập nào: " + url);

    list.sort(function (x, y) { return x.num - y.num; });

    var chapters = [];
    for (i = 0; i < list.length; i++) {
        chapters.push({
            name: list[i].name,
            url: list[i].url,
            description: "",
            lock: false,
            pay: false
        });
    }
    return Response.success(chapters);
}
