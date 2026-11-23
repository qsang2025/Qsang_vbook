// search.js — Tim kiem truyen tren 天涯书库 (tyshu.cc).
//
// Form tim kiem cua site: POST /e/search/index.php voi cac truong
// keyboard=<tu khoa>, show=title, tempid=1 (kiem chung form live
// 2026-11-23). Tu may tram, endpoint nay bi Cloudflare tra 403 nen
// chua kiem chung duoc markup trang ket qua — parser o day lay moi
// link dang /<cat>/<id>/ co ten hien thi (cung dang link truyen cua
// trang the loai), bo trung theo link. Neu fetch that bai (403/loi
// mang) thi bao loi ro rang bang tieng Viet. Site khong phan trang
// ket qua (chua kiem chung) nen luon tra data2 = "".
// execute(query, page).
//
// Load: file config.js, file config-helpers.js, file fetch-helpers.js,
// file rate-limit.js, file safe-first.js, file helper.js.
load('config.js');
load('config-helpers.js');
load('fetch-helpers.js');
load('rate-limit.js');
load('safe-first.js');
load('helper.js');

function execute(query, page) {
    query = query || "";
    if (!query) return Response.error("Nhập từ khóa để tìm kiếm.");

    var url = BASE_URL + "/e/search/index.php";
    var r = fetchTyshuDoc(url, {
        method: "POST",
        body: { keyboard: query, show: "title", tempid: "1" }
    });
    if (r.error) return Response.error(r.error);

    var items = [];
    var seen = {};
    var links = r.doc.select("a");
    var i = 0;
    for (i = 0; i < links.size(); i++) {
        var el = links.get(i);
        var link = absUrl(el.attr("href"));
        if (!isTyshuStoryLink(link)) continue;
        if (seen[link]) continue;
        var name = cleanText(el.text());
        if (!name) continue;
        seen[link] = true;
        items.push({
            name: name,
            cover: "",
            link: link,
            description: "",
            tag: "",
            host: siteOrigin()
        });
    }
    return Response.success(items, "");
}
