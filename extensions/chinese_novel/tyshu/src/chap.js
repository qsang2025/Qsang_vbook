// chap.js — Noi dung chuong 天涯书库 (tyshu.cc).
//
// Trang chuong /<cat>/<id>/<cid>.html (HTML tinh, kiem chung live
// 2026-11-23): noi dung o article.article-post, cac doan <p> thut
// dau dong bang khoang trang toan chieu. Chuong doc du, khong can
// dang nhap. Tieu de chuong (data2) tach tu <title> dang
// "<ten truyen>：<ten chuong>_by <tac gia>_天涯书库小说在线阅读".
// Chi bao loi khi khong co doan van nao.
// execute(url).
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
    var chapUrl = normalizeUrl(url);
    if (!chapUrl) return Response.error("Link chương không hợp lệ.");

    var r = fetchTyshuDoc(chapUrl);
    if (r.error) return Response.error(r.error);
    var doc = r.doc;

    var articleEl = safeFirst(doc.select("article.article-post"));
    if (articleEl === null) {
        return Response.error("Không tìm thấy nội dung chương.");
    }

    var paras = articleEl.select("p");
    var parts = [];
    var i = 0;
    for (i = 0; i < paras.size(); i++) {
        var t = cleanText(paras.get(i).text());
        if (t) parts.push("<p>" + t + "</p>");
    }
    if (parts.length === 0) {
        return Response.error("Không tìm thấy nội dung chương.");
    }

    var title = "";
    var titleEl = safeFirst(doc.select("title"));
    if (titleEl !== null) {
        var raw = cleanText(titleEl.text());
        var m = raw.match(/：(.+?)_by\s/);
        if (m) title = cleanText(m[1]);
    }

    return Response.success(parts.join("\n"), title);
}
