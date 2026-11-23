// config.js — cau hinh goc cua extension Botruyen (botruyen.com).
//
// BASE_URL mac dinh la domain chinh; nguoi dung doi domain trong cai dat
// (config DOMAIN trong plugin.json) thi gia tri do override qua bien
// DOMAIN duoc app inject, nam trong try/catch. MIRRORS override sau cung.
// Ca hai phep override deu nam trong try/catch: neu app khong inject
// bien do thi BASE_URL mac dinh van dung duoc. Luu y: DOMAIN / MIRRORS
// la bien do app inject — chi duoc THAM CHIEU trong try/catch, KHONG
// duoc khai bao var trung ten. Ten noi bo dung o day la MIRROR_LIST.
// Site chua biet mirror nao (nghien cuu 228/229 chi thay cong ben thu ba
// xoay ten mien, khong phai mirror noi dung) nen danh sach mac dinh rong.
//
// DAC BIET (nghien cuu 228 ngay 22/11/2026 + probe 23/11/2026):
// - botruyen.com khong co API cong khai qua request thuong: shell
//   "Loading..." 474 byte -> cong JS (JWT + sid) -> cong ben thu ba
//   xoay ten mien (zairuc -> torbacku -> adeli-msh). Noi dung chi hien
//   sau khi JS chay qua cong trong trinh duyet that.
// - Vi vay moi script noi dung doc qua WebView (file helper.js).
//   Fetch dung UA mac dinh cua runtime (khong xoay UA — quy tac nha 6.10).
// - Cau truc URL truyen/chuong va DOM sau cong: Chua xac dinh (VM khong
//   qua duoc cong, Chromium headless bi Hatch chan — nghien cuu 229).
//   Ban v1 parse tong quat, cho device test tren may that de chot selector.
//
// LUU Y: file nay duoc tai boi cac script khac, nen KHONG duoc tai them
// file nao khac o day. Script nao can helper thi tu tai file lib do o
// dau file cua chinh no.
// Tuong thich Rhino ES6: chi dung var/function, noi chuoi bang +.

var BASE_URL = "https://botruyen.com";

try {
    if (typeof DOMAIN !== "undefined" && DOMAIN) {
        BASE_URL = DOMAIN;
    }
} catch (e) {
}

// Tach chuoi mirror cach nhau bang dau phay (hoac mang co san) thanh mang
// cac base URL sach (bo khoang trang va dau "/" cuoi).
function parseMirrorList(value) {
    var list = [];
    var parts = [];
    var i = 0;
    if (typeof value === "string") {
        parts = value.split(",");
        for (i = 0; i < parts.length; i++) {
            var u = parts[i].replace(/^\s+|\s+$/g, "").replace(/\/+$/, "");
            if (u) list.push(u);
        }
        return list;
    }
    if (value instanceof Array) {
        for (i = 0; i < value.length; i++) {
            var v = String(value[i]).replace(/^\s+|\s+$/g, "").replace(/\/+$/, "");
            if (v) list.push(v);
        }
        return list;
    }
    return list;
}

// Danh sach mirror mac dinh (khop voi config MIRRORS trong plugin.json).
var MIRROR_LIST = [];

try {
    if (typeof MIRRORS !== "undefined" && MIRRORS) {
        var injected = parseMirrorList(MIRRORS);
        if (injected.length > 0) MIRROR_LIST = injected;
    }
} catch (e) {
}

// BASE_URL khong bao gio nam trong danh sach mirror (tranh thu lap chinh no).
(function () {
    var kept = [];
    var k = 0;
    for (k = 0; k < MIRROR_LIST.length; k++) {
        if (MIRROR_LIST[k] !== BASE_URL) kept.push(MIRROR_LIST[k]);
    }
    MIRROR_LIST = kept;
})();

// Chuan hoa URL ve host botruyen.com:
// - //botruyen.com/... -> https://botruyen.com/...
// - https://www.botruyen.com/... -> https://botruyen.com/...
// - GIU NGUYEN path + query + fragment (query co the chua id chuong).
function normalizeBotUrl(url) {
    var s = String(url === undefined || url === null ? "" : url).trim();
    if (!s) return "";
    if (s.indexOf("//") === 0) s = "https:" + s;
    s = s.replace(/^https?:\/\/www\.botruyen\.com/i, "https://botruyen.com");
    s = s.replace(/^https?:\/\/botruyen\.com/i, "https://botruyen.com");
    return s;
}
