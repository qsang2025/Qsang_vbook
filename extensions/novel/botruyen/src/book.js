// book.js — danh sach truyen (execute(url, page) -> items, next).
//
// Renderer danh sach dung chung cho home/genre: tai trang danh sach
// qua WebView (file helper.js, cong chong bot JS cua botruyen.com)
// roi trich muc truyen tong quat. Phan trang: chua xac dinh cau truc
// sau cong nen ban v1 chi tra trang dau (next = "").
// Tai len: file config.js, file config-helpers.js, file fetch-helpers.js,
// file safe-first.js, file helper.js.
// Tuong thich Rhino ES6: chi dung var/function, noi chuoi bang +.
load('config.js');
load('config-helpers.js');
load('fetch-helpers.js');
load('safe-first.js');
load('helper.js');

function execute(url, page) {
    var listUrl = normalizeBotUrl(url);
    if (!listUrl) listUrl = BASE_URL + "/";
    var r = fetchBotDoc(listUrl);
    if (r.error) return Response.error(r.error);
    var items = parseGenericList(r.doc);
    if (items.length === 0) {
        return Response.error("Không đọc được danh sách truyện: " + listUrl);
    }
    return Response.success(items, "");
}
