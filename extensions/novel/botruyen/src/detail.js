// detail.js — Chi tiet truyen (execute(url) -> detail).
//
// Parse tong quat qua WebView (file helper.js): ten tu h1/title, bia
// tu og:image/anh dau, mo ta tu meta description. DOM sau cong chua
// xac dinh (nghien cuu 228/229) — chot selector sau device test.
// Tai len: file config.js, file config-helpers.js, file fetch-helpers.js,
// file safe-first.js, file helper.js.
// Tuong thich Rhino ES6: chi dung var/function, noi chuoi bang +.
load('config.js');
load('config-helpers.js');
load('fetch-helpers.js');
load('safe-first.js');
load('helper.js');

function execute(url) {
    url = normalizeBotUrl(url);
    if (!url) return Response.error("Đường dẫn truyện không hợp lệ.");
    var r = fetchBotDoc(url);
    if (r.error) return Response.error(r.error);
    var doc = r.doc;

    var name = "";
    var h1 = safeFirst(doc.select("h1"));
    if (h1 !== null) name = cleanText(h1.text());
    if (!name) name = cleanText(doc.select("title").text());
    if (!name) return Response.error("Không đọc được tên truyện.");

    var cover = "";
    var og = safeFirst(doc.select("meta[property=og:image]"));
    if (og !== null) cover = og.attr("content") || "";
    if (!cover) {
        var img = safeFirst(doc.select("img"));
        if (img !== null) cover = img.attr("src") || img.attr("data-src") || "";
    }
    if (cover) cover = absUrl(cover);

    var desc = "";
    var md = safeFirst(doc.select("meta[name=description]"));
    if (md !== null) desc = cleanText(md.attr("content"));

    var bodyText = "";
    try { bodyText = String(doc.select("body").text() || ""); } catch (e) { bodyText = ""; }
    var ongoing = true;
    if (bodyText.indexOf("Hoàn thành") !== -1 || bodyText.indexOf("Đã full") !== -1) ongoing = false;

    return Response.success({
        name: name,
        author: "",
        cover: cover,
        description: desc,
        detail: "",
        url: url,
        type: "novel",
        format: "novel",
        ongoing: ongoing,
        genres: []
    });
}
