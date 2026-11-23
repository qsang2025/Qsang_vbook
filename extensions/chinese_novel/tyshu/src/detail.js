// detail.js — Chi tiet truyen 天涯书库 (tyshu.cc).
//
// Trang chi tiet /<cat>/<id>/ (HTML tinh, kiem chung live 2026-11-23):
// - Ten truyen o h1 (vd "昆仑").
// - Tac gia o link /writer/<id>/ sau chu "作者：".
// - Mo ta o meta description; bia o meta og:image (file .jpg that).
// - Co dong "更新：<thoi gian>" — ghi vao detail.
// - Site KHONG ghi trang thai 完结/连载 nen khong tra ongoing
//   (app dung mac dinh), khong doan.
// - The loai suy tu doan dau cua URL (/wuxia/ -> 武侠小说), tra ve
//   o genres de bam mo danh sach the loai do.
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
    var detailUrl = normalizeUrl(url);
    if (!detailUrl) return Response.error("Link truyện không hợp lệ.");

    var r = fetchTyshuDoc(detailUrl);
    if (r.error) return Response.error(r.error);
    var doc = r.doc;

    var h1El = safeFirst(doc.select("h1"));
    if (h1El === null) {
        return Response.error("Không tìm thấy thông tin truyện.");
    }
    var name = cleanText(h1El.text());
    if (!name) return Response.error("Không tìm thấy thông tin truyện.");

    var authorEl = safeFirst(doc.select("a[href*='/writer/']"));
    var author = authorEl === null ? "" : cleanText(authorEl.text());

    var descEl = safeFirst(doc.select("meta[name=description]"));
    var description = descEl === null ? "" : cleanText(descEl.attr("content"));

    var coverEl = safeFirst(doc.select('meta[property="og:image"]'));
    var cover = coverEl === null ? "" : absUrl(coverEl.attr("content"));

    var detail = "";
    var bodyText = doc.text() || "";
    var upd = bodyText.match(/更新[：:]\s*([0-9]{4}-[0-9]{2}-[0-9]{2}[^<\n]*)/);
    if (upd) detail = "更新：" + cleanText(upd[1]);

    var genres = [];
    var m = detailUrl.match(/\/([a-z]+)\/\d+\/?$/);
    if (m) {
        var catPath = "/" + m[1] + "/";
        var catTitle = tyshuCategoryTitle(catPath);
        if (catTitle) {
            genres.push({ title: catTitle, input: catPath, script: "gen.js" });
        }
    }

    return Response.success({
        name: name,
        author: author,
        cover: cover,
        description: description,
        detail: detail,
        url: detailUrl,
        type: "novel",
        genres: genres
    });
}
