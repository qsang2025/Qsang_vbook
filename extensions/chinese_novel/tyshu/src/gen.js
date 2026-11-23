// gen.js — Trang danh sach 天涯书库 (tyshu.cc).
//
// Dung chung cho tab trang chu (home.js) va the loai (genre.js): input
// la duong dan the loai ("/wuxia/", "/yq/", ...) hoac URL day du.
// Trang the loai liet ke TOAN BO truyen tren 1 trang (kiem chung live
// 2026-11-23: /wuxia/ co 608 truyen), KHONG phan trang — /wuxia/<so>/
// la trang truyen theo id, khong phai trang danh sach. Vi vay luon
// tra data2 = "" (khong co trang ke). execute(input, page).
//
// Load: file config.js, file config-helpers.js, file fetch-helpers.js,
// file rate-limit.js, file safe-first.js, file helper.js.
load('config.js');
load('config-helpers.js');
load('fetch-helpers.js');
load('rate-limit.js');
load('safe-first.js');
load('helper.js');

function execute(input, page) {
    input = input || "";
    if (!input) input = "/wuxia/";
    var url = input;
    if (url.indexOf("http") !== 0) {
        url = BASE_URL + (url.charAt(0) === "/" ? "" : "/") + url;
    }
    url = normalizeUrl(url);

    var r = fetchTyshuDoc(url);
    if (r.error) return Response.error(r.error);

    var items = parseTyshuList(r.doc);
    return Response.success(items, "");
}
