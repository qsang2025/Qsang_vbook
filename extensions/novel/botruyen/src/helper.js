// helper.js — ham dung chung cua extension Botruyen (botruyen.com).
//
// - fetchBotDoc(url): doc 1 trang qua WebView (Engine.newBrowser) vi
//   site dung sau cong chong bot JS (nghien cuu 228/229): launch roi
//   poll html() cho den khi body co du van ban va khong con la trang
//   cong ("Loading...", trang challenge, trang trong). Neu Engine
//   khong kha dung thi fallback fetchDoc cua file fetch-helpers.js
//   (fetch thuong + browser fallback san co). Tra ve { doc } hoac
//   { error: "tieng Viet" }. Khong bypass captcha/tuong tac: cong doi
//   tuong tac thi bao loi kem huong dan mo trinh duyet trong app.
// - parseGenericList(doc): trich danh sach truyen tong quat tu cac
//   the a co anh + ten (DOM sau cong chua xac dinh — ban v1).
// - extractChapters(doc): trich link chuong theo dau hieu "Chuong"
//   trong text hoac href.
// - extractChapterHtml(doc): trich noi dung chuong tu cac the p trong
//   vung noi dung lon nhat; kiem tra dang nhap/VIP (chi doc free).
//
// File nay duoc tai boi cac script khac; no khong tai them file nao.
// Tuong thich Rhino ES6: chi dung var/function, noi chuoi bang +.

function botGateError(url) {
    return "Chưa qua được cổng chống bot của botruyen.com.\n\n" +
        "Hướng dẫn:\n" +
        "1. Mở icon Trình duyệt tích hợp trong app vBook.\n" +
        "2. Truy cập: " + url + "\n" +
        "3. Chờ trang tải xong (hoàn tất xác minh nếu site yêu cầu).\n" +
        "4. Sau khi vào được trang, quay lại đây và tải lại truyện.";
}

function isGateDoc(doc) {
    if (!doc) return true;
    var title = "";
    var bodyText = "";
    try { title = String(doc.select("title").text() || ""); } catch (e) { title = ""; }
    try { bodyText = String(doc.select("body").text() || ""); } catch (e2) { bodyText = ""; }
    if (/^loading\.?\.?\.?$/i.test(title.trim())) return true;
    if (bodyText.trim().length < 200) return true;
    try {
        if (isChallengeDoc(doc)) return true;
    } catch (e3) {}
    return false;
}

// URL hien tai cua WebView (rong neu khong doc duoc). Dung de biet
// trinh duyet dang o cong ben thu ba (ngoai botruyen.com) hay da quay
// ve site — cong botruyen chuyen huong qua ten mien xoay (nghien cuu
// 228: zairuc -> torbacku -> adeli-msh) nen chi nhin DOM la chua du.
function browserHref(b) {
    try {
        var r = b.callJs("String(location.href)", 4000);
        return String(r.text() || "");
    } catch (e) {
        return "";
    }
}

function isBotHref(href) {
    return String(href || "").indexOf("botruyen.com") !== -1;
}

// Mo url trong WebView b va cho qua cong chong bot: shell "Loading..."
// -> ?ch=1 (JWT + sid) -> cong ben thu ba xoay ten mien -> quay ve
// botruyen.com. Ban v1 chi poll DOM 8 vong nen device test 23/11
// (muse-main) van ket cong o search/book. Ban v2: poll kem location.href
// toi ~30 giay; dang o ten mien cong thi cho tiep, ve lai botruyen.com
// va DOM khong con la trang cong thi xong. Het vong dau ma chua qua
// thi mo lai url 1 lan (cookie cong co the da duoc set o vong dau).
// Tra ve doc khi qua cong, null khi khong qua duoc. Khong dong b.
function waitPastGate(b, url) {
    var doc = null;
    var attempt = 0;
    for (attempt = 0; attempt < 2; attempt++) {
        try {
            if (typeof b.launchAsync === "function") {
                b.launchAsync(url);
            } else {
                b.launch(url, 15000);
            }
        } catch (e) {
            return null;
        }
        var maxPoll = attempt === 0 ? 24 : 8;
        var offHost = 0;
        for (var t = 0; t < maxPoll; t++) {
            doc = b.html(1200);
            var href = browserHref(b);
            if (href && !isBotHref(href)) {
                offHost = offHost + 1;
                if (offHost > 18) break;
                continue;
            }
            if (doc && !isGateDoc(doc)) return doc;
        }
        if (doc && !isGateDoc(doc)) return doc;
    }
    return null;
}

function fetchBotDoc(url) {
    url = normalizeBotUrl(url);
    if (!url) return { error: "Đường dẫn không hợp lệ." };
    if (typeof Engine !== "undefined" && Engine && Engine.newBrowser) {
        var b = Engine.newBrowser();
        try {
            var doc = waitPastGate(b, url);
            if (doc) {
                return { doc: doc };
            }
            return { error: botGateError(url) };
        } catch (e) {
            return { error: botGateError(url) };
        } finally {
            try { b.close(); } catch (e2) {}
        }
    }
    var fdoc = fetchDoc(url);
    if (!fdoc) return { error: botGateError(url) };
    if (isGateDoc(fdoc)) return { error: botGateError(url) };
    return { doc: fdoc };
}

// Mot muc truyen tu 1 the a (kem anh bia neu co trong cung khoi cha).
function botItemFromAnchor(a, doc) {
    var href = a.attr("href") || "";
    if (!href || href === "#" || href.indexOf("javascript:") === 0) return null;
    var link = absUrl(normalizeBotUrl(href));
    if (!link) return null;
    if (link.indexOf("botruyen.com") === -1) return null;
    var name = cleanText(a.attr("title")) || cleanText(a.text());
    var cover = "";
    var img = safeFirst(a.select("img"));
    if (img !== null) {
        cover = img.attr("src") || img.attr("data-src") || "";
        if (!name) name = cleanText(img.attr("alt"));
    }
    if (!name || name.length < 3) return null;
    return { name: name, cover: cover ? absUrl(cover) : "", link: link, description: "", tag: "", host: siteOrigin() };
}

function parseGenericList(doc) {
    var items = [];
    var seen = {};
    var anchors = doc.select("a[href]");
    for (var i = 0; i < anchors.size(); i++) {
        var one = botItemFromAnchor(anchors.get(i), doc);
        if (one !== null && !seen[one.link]) {
            seen[one.link] = true;
            items.push(one);
        }
        if (items.length >= 60) break;
    }
    return items;
}

function isChapterLink(text, href) {
    var t = String(text || "");
    var h = String(href || "").toLowerCase();
    if (/chuong|chapter/i.test(t)) return true;
    if (h.indexOf("chuong") !== -1 || h.indexOf("chapter") !== -1) return true;
    return false;
}

function extractChapters(doc) {
    var items = [];
    var seen = {};
    var anchors = doc.select("a[href]");
    for (var i = 0; i < anchors.size(); i++) {
        var a = anchors.get(i);
        var href = a.attr("href") || "";
        var name = cleanText(a.text());
        if (!href || !name) continue;
        if (!isChapterLink(name, href)) continue;
        var link = absUrl(normalizeBotUrl(href));
        if (!link || seen[link]) continue;
        seen[link] = true;
        items.push({ name: name, url: link, description: "", lock: false, pay: false });
    }
    return items;
}

function extractChapterHtml(doc) {
    var bodyText = "";
    try { bodyText = String(doc.select("body").text() || ""); } catch (e) { bodyText = ""; }
    var low = bodyText.toLowerCase();
    if (low.indexOf("đăng nhập để đọc") !== -1 || low.indexOf("vui lòng đăng nhập") !== -1) {
        return { error: "Chương này yêu cầu đăng nhập nên không đọc được miễn phí." };
    }
    if (low.indexOf("mua chương") !== -1 || low.indexOf("nạp vip") !== -1) {
        return { error: "Chương này cần trả phí nên không đọc được miễn phí." };
    }
    var title = "";
    var h1 = safeFirst(doc.select("h1"));
    if (h1 !== null) title = cleanText(h1.text());
    if (!title) title = cleanText(doc.select("title").text());
    var html = "";
    var ps = doc.select("article p, main p, #content p, .content p, body p");
    for (var i = 0; i < ps.size(); i++) {
        var pt = cleanText(ps.get(i).text());
        if (pt && pt.length >= 10) html += "<p>" + pt + "</p>";
    }
    if (!html) {
        var bt = cleanText(bodyText);
        if (bt.length >= 200) html = "<p>" + bt + "</p>";
    }
    if (!html) return { error: "Không đọc được nội dung chương (trang trống). Hãy thử lại sau." };
    return { html: html, title: title };
}
