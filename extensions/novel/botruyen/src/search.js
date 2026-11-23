// search.js — Tim kiem theo tu khoa (execute(query, page) -> items, next).
//
// Endpoint/form tim kiem cua site nam sau cong chong bot, chua xac
// dinh duoc tu VM (nghien cuu 228/229). Ban v1 dung WebView mo trang
// chu, tim form tim kiem cua chinh site (input search/q/keyword/key),
// dien tu khoa bang callJs roi submit form (mau jjwxc search.js) —
// form tu encode theo charset cua document. Khong thay form thi bao
// loi ro rang, khong doan endpoint. Ket qua parse tong quat.
// Tai len: file config.js, file config-helpers.js, file fetch-helpers.js,
// file safe-first.js, file helper.js.
// Tuong thich Rhino ES6: chi dung var/function, noi chuoi bang +.
load('config.js');
load('config-helpers.js');
load('fetch-helpers.js');
load('safe-first.js');
load('helper.js');

function execute(query, page) {
    var q = cleanText(query);
    if (!q) return Response.error("Hãy nhập từ khóa tìm kiếm.");
    if (typeof Engine === "undefined" || !Engine || !Engine.newBrowser) {
        return Response.error("Tìm kiếm cần WebView của app (Engine không khả dụng).");
    }
    var doc = null;
    var b = Engine.newBrowser();
    try {
        b.launch(BASE_URL + "/", 15000);
        for (var t0 = 0; t0 < 8; t0++) {
            sleep(1000);
            doc = b.html(6000);
            if (doc && !isGateDoc(doc)) break;
        }
        if (!doc || isGateDoc(doc)) {
            return Response.error(botGateError(BASE_URL + "/"));
        }
        var js = "(function(){var sels=['input[type=search]','input[name=q]','input[name=keyword]','input[name=key]','input[name=query]','input[name=search]'];var i=null;for(var j=0;j<sels.length;j++){i=document.querySelector(sels[j]);if(i){break;}}if(!i){return 'NOINPUT';}i.value=" + JSON.stringify(q) + ";var f=i.form;if(!f){return 'NOFORM';}f.submit();return 'SUBMITTED';})()";
        var res = b.callJs(js, 8000);
        var resText = "";
        try { resText = String(res.text() || ""); } catch (e) { resText = ""; }
        if (resText.indexOf("NOINPUT") !== -1 || resText.indexOf("NOFORM") !== -1) {
            return Response.error("Chưa xác định được form tìm kiếm của botruyen.com. Hãy duyệt truyện từ trang chủ.");
        }
        for (var t = 0; t < 10; t++) {
            sleep(800);
            doc = b.html(6000);
            if (doc && !isGateDoc(doc)) {
                var items0 = parseGenericList(doc);
                if (items0.length > 0) break;
            }
        }
    } catch (e2) {
        return Response.error("Lỗi trình duyệt tìm kiếm: " + String(e2));
    } finally {
        try { b.close(); } catch (e3) {}
    }
    if (!doc) return Response.error("Không đọc được trang kết quả tìm kiếm.");
    var items = parseGenericList(doc);
    if (items.length === 0) return Response.error("Không tìm thấy \"" + q + "\"");
    return Response.success(items, "");
}
