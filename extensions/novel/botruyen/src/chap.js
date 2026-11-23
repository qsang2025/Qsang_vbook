// chap.js — Noi dung chuong qua WebView (execute(url) -> html, title).
//
// Trang chuong nam sau cong chong bot JS (nghien cuu 228/229) nen doc
// qua Engine.newBrowser trong file helper.js (launch -> poll html()
// den khi qua cong), roi trich cac doan van tong quat. Chi noi dung
// free: chuong doi dang nhap/tra phi thi bao loi, khong bypass.
// Tai len: file config.js, file config-helpers.js, file fetch-helpers.js,
// file safe-first.js, file cleanHtml.js, file helper.js.
// Tuong thich Rhino ES6: chi dung var/function, noi chuoi bang +.
load('config.js');
load('config-helpers.js');
load('fetch-helpers.js');
load('safe-first.js');
load('cleanHtml.js');
load('helper.js');

function execute(url) {
    url = normalizeBotUrl(url);
    if (!url) return Response.error("Đường dẫn chương không hợp lệ.");
    var r = fetchBotDoc(url);
    if (r.error) return Response.error(r.error);
    var out = extractChapterHtml(r.doc);
    if (out.error) return Response.error(out.error);
    return Response.success(cleanHtml(out.html), out.title);
}
