// helper.js — Ham dung chung cho 天涯书库 (tyshu.cc).
//
// Site EmpireCMS, HTML tinh phia server (kiem chung live 2026-11-23):
// - 15 the loai: /ys/ 影视原著, /wuxia/ 武侠小说, /yq/ 言情小说,
//   /xuanhuan/ 网络小说, /dushi/ 都市文学, /xdwx/ 中国文学,
//   /waiguo/ 外国名著, /kehuan/ 科幻小说, /etwx/ 儿童文学,
//   /guanchang/ 官场小说, /gudian/ 古典小说, /guoxue/ 国学经典,
//   /kbly/ 恐怖灵异, /rwzj/ 人物传记, /zttl/ 侦探推理.
// - Trang the loai: toan bo truyen tren 1 trang (vd /wuxia/ co 608
//   truyen), KHONG phan trang — /wuxia/<so>/ la trang truyen (id so),
//   khong phai trang danh sach. Danh sach o ol.list-featured li:
//   h3 > a (ten truyen, href /<cat>/<id>/) + span > a (tac gia,
//   href /writer/<id>/). Danh sach KHONG co anh bia.
// - Chi tiet /<cat>/<id>/: h1 la ten truyen; tac gia o link
//   /writer/<id>/ sau chu "作者："; mo ta o meta description; bia o
//   meta og:image (file .jpg that tren www.tyshu.cc); co dong
//   "更新：<thoi gian>". Site KHONG ghi trang thai 完结/连载 nen
//   detail.js khong tra ongoing (mac dinh cua app).
// - Muc luc: toan bo chuong tren trang chi tiet, link dang
//   /<cat>/<id>/<cid>.html (vd 昆仑: 87 chuong).
// - Chuong: noi dung o article.article-post, cac doan <p> (thut dau
//   dong bang khoang trang toan chieu). Doc du, khong dang nhap.
// - Tim kiem: form POST /e/search/index.php (keyboard, show=title,
//   tempid=1). Tu may tram bi Cloudflare 403 — chua kiem chung duoc
//   markup ket qua; search.js parse link truyen tong quat va bao loi
//   ro rang neu fetch that bai.
//
// LUU Y ve file lib: file nay duoc cac script khac tai len, nen KHONG
// duoc tai them file nao khac o day. Script nao dung helper nay phai
// tai truoc theo thu tu: file config.js, file config-helpers.js,
// file fetch-helpers.js, file rate-limit.js, file safe-first.js,
// file helper.js.
// Tuong thich Rhino ES6: chi dung var/function, noi chuoi bang +.

// Danh sach the loai (duong dan -> ten hien thi), kiem chung live 23/11.
var TYSHU_CATEGORIES = [
    { title: "武侠小说", path: "/wuxia/" },
    { title: "言情小说", path: "/yq/" },
    { title: "网络小说", path: "/xuanhuan/" },
    { title: "都市文学", path: "/dushi/" },
    { title: "影视原著", path: "/ys/" },
    { title: "中国文学", path: "/xdwx/" },
    { title: "外国名著", path: "/waiguo/" },
    { title: "科幻小说", path: "/kehuan/" },
    { title: "古典小说", path: "/gudian/" },
    { title: "国学经典", path: "/guoxue/" },
    { title: "官场小说", path: "/guanchang/" },
    { title: "恐怖灵异", path: "/kbly/" },
    { title: "侦探推理", path: "/zttl/" },
    { title: "人物传记", path: "/rwzj/" },
    { title: "儿童文学", path: "/etwx/" }
];

// Fetch 1 trang HTML co pacing chong rate-limit (AGENTS.md muc 6.11).
// Duong chinh: pacedFetch() (file rate-limit.js). Neu domain chinh loi
// mang/5xx thi thu lan luot cac mirror trong MIRROR_LIST (cung pacing).
// Tra ve { doc: Document } khi thanh cong, hoac { error: "tieng Viet" }.
function fetchTyshuDoc(url, options) {
    var candidates = [url];
    var i = 0;
    for (i = 0; i < MIRROR_LIST.length; i++) {
        var alt = String(url).replace(/^https?:\/\/[^\/]+/, MIRROR_LIST[i]);
        if (alt !== url) candidates.push(alt);
    }
    var lastError = "";
    for (i = 0; i < candidates.length; i++) {
        var res = null;
        try {
            res = pacedFetch(candidates[i], options || {});
        } catch (e) {
            lastError = "Không tải được trang (lỗi mạng): " + url;
            continue;
        }
        if (!res) {
            lastError = "Không tải được trang: " + url;
            continue;
        }
        if (res.error === "cooldown") {
            return { error: rateLimitErrorMessage("天涯书库", pacedHostOf(candidates[i]), res.cooldownRemainingMs) };
        }
        if (!res.ok) {
            var st = res.status || 0;
            if (st === 429 || st === 405) {
                return { error: rateLimitErrorMessage("天涯书库", pacedHostOf(candidates[i]), res.cooldownRemainingMs) };
            }
            if (st) {
                lastError = "Không tải được trang (HTTP " + st + "): " + url;
                continue;
            }
            lastError = "Không tải được trang (lỗi mạng): " + url;
            continue;
        }
        var doc = null;
        try {
            doc = docFromResponse(res.res, candidates[i]);
        } catch (e2) {
            lastError = "Không đọc được nội dung trang: " + url;
            continue;
        }
        if (!doc) {
            lastError = "Không đọc được nội dung trang: " + url;
            continue;
        }
        return { doc: doc };
    }
    return { error: lastError || ("Không tải được trang: " + url) };
}

// Link truyen hop le: dang /<cat>/<id>/ (id la so). Loai link tac gia
// (/writer/...), link chuong (.html) va cac trang tinh khac.
function isTyshuStoryLink(href) {
    if (!href) return false;
    var s = String(href).replace(/[?#].*$/, "");
    return /\/[a-z]+\/\d+\/?$/.test(s);
}

// Parser 1 dong truyen trong ol.list-featured (trang the loai).
// Tra ve doi tuong truyen hoac null neu khong phai dong truyen.
function parseTyshuRow(el) {
    var linkEl = safeFirst(el.select("h3 a"));
    if (linkEl === null) linkEl = safeFirst(el.select("a"));
    if (linkEl === null) return null;
    var link = absUrl(linkEl.attr("href"));
    if (!isTyshuStoryLink(link)) return null;
    var name = cleanText(linkEl.text());
    if (!name) return null;
    var authorEl = safeFirst(el.select("a[href*='/writer/']"));
    var author = authorEl === null ? "" : cleanText(authorEl.text());
    return {
        name: name,
        cover: "",
        link: link,
        description: author,
        tag: "",
        host: siteOrigin()
    };
}

// Parser ca danh sach ol.list-featured: duyet cac dong, bo trung link.
function parseTyshuList(doc) {
    var items = [];
    var seen = {};
    var rows = doc.select("ol.list-featured li");
    var i = 0;
    for (i = 0; i < rows.size(); i++) {
        var item = parseTyshuRow(rows.get(i));
        if (item && !seen[item.link]) {
            seen[item.link] = true;
            items.push(item);
        }
    }
    return items;
}

// Tim ten the loai theo duong dan ("/wuxia/" -> "武侠小说"), "" neu khong co.
function tyshuCategoryTitle(path) {
    var i = 0;
    for (i = 0; i < TYSHU_CATEGORIES.length; i++) {
        if (TYSHU_CATEGORIES[i].path === path) return TYSHU_CATEGORIES[i].title;
    }
    return "";
}
