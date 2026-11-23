// toc.js — Muc luc (execute(url) -> chapters).
//
// Trich link chuong tong quat qua WebView (file helper.js): the a co
// text/href chua dau hieu chuong. DOM sau cong chua xac dinh (nghien
// cuu 228/229) — chot selector sau device test tren may that.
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
    var items = extractChapters(r.doc);
    if (items.length === 0) {
        return Response.error("Không đọc được mục lục.");
    }
    return Response.success(items);
}
