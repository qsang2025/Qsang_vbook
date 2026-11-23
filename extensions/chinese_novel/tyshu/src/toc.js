// toc.js — Muc luc 天涯书库 (tyshu.cc).
//
// Muc luc nam ngay tren trang chi tiet /<cat>/<id>/: toan bo chuong
// tren 1 trang, link dang /<cat>/<id>/<cid>.html (kiem chung live
// 2026-11-23: 昆仑 co 87 chuong). Ten chuong lay tu text cua link
// (title attr la ten day du neu text bi cat). Khong can page.js.
// execute(url) — url la URL trang chi tiet.
//
// Load: file config.js, file config-helpers.js, file fetch-helpers.js,
// file rate-limit.js, file safe-first.js, file helper.js.
load('config.js');
load('config-helpers.js');
load('fetch-helpers.js');
load('rate-limit.js');
load('safe-first.js');
load('helper.js');

function execute(url) {
    var detailUrl = normalizeUrl(url);
    if (!detailUrl) return Response.error("Link truyện không hợp lệ.");

    var r = fetchTyshuDoc(detailUrl);
    if (r.error) return Response.error(r.error);
    var doc = r.doc;

    var base = detailUrl.replace(/\/+$/, "");
    var chapters = [];
    var seen = {};
    var links = doc.select("a");
    var i = 0;
    for (i = 0; i < links.size(); i++) {
        var el = links.get(i);
        var link = absUrl(el.attr("href"));
        if (link.indexOf(base + "/") !== 0) continue;
        if (!/\/\d+\.html$/.test(link)) continue;
        if (seen[link]) continue;
        var name = cleanText(el.text());
        if (!name) name = cleanText(el.attr("title"));
        if (!name) continue;
        seen[link] = true;
        chapters.push({ name: name, url: link, host: siteOrigin() });
    }
    if (chapters.length === 0) {
        return Response.error("Không tìm thấy mục lục truyện.");
    }
    return Response.success(chapters);
}
