// chap.js (video: buoc 1 cua chap -> track) — liet ke cac server cua
// mot tap phim tren HHTQ IO (hhtq.io/xem/<slug>/tap-<N>).
// Server that nam trong .server-links cua trang xem; cac link
// ?server= con lai tren trang la danh sach tap (ep-tile), khong phai
// server (khao sat live 23/11/2026, task 257).
// Tuong thich Rhino ES6: chi dung var/function, noi chuoi bang +.
load('config.js');
load('config-helpers.js');
load('fetch-helpers.js');
load('rate-limit.js');
load('safe-first.js');
load('helper.js');

function execute(url) {
    url = normalizeUrl(url);
    var tracks = [];
    var seen = {};

    tracks.push({ title: "Server Mặc Định (HLS/MP4)", data: url });
    seen[url] = true;

    rateLimitDelay(siteOrigin(), 400, 1000);
    var doc = fetchDoc(url);
    if (doc) {
        var svLinks = doc.select(".server-links a[href*='?server=']");
        if (svLinks.size() === 0) {
            var currentPath = url.split("?")[0];
            var allLinks = doc.select("a[href*='?server=']");
            var j = 0;
            for (j = 0; j < allLinks.size(); j++) {
                var cand = allLinks.get(j);
                var candHref = String(cand.attr("href") || "");
                if (!candHref) continue;
                if (absUrl(candHref).split("?")[0] !== currentPath) continue;
                var candFull = absUrl(candHref);
                if (seen[candFull]) continue;
                seen[candFull] = true;
                var candLabel = cleanText(cand.text()) || ("Server " + (tracks.length + 1));
                tracks.push({ title: candLabel, data: candFull });
            }
        } else {
            var i = 0;
            for (i = 0; i < svLinks.size(); i++) {
                var a = svLinks.get(i);
                var href = String(a.attr("href") || "");
                if (!href) continue;
                var full = absUrl(href);
                if (seen[full]) continue;
                seen[full] = true;
                var label = cleanText(a.text()) || ("Server " + (tracks.length + 1));
                tracks.push({ title: label, data: full });
            }
        }
    }

    tracks.push({
        title: "Webview Trang Nguồn",
        data: JSON.stringify({ type: "web", url: url })
    });
    return Response.success(tracks);
}
