// genre.js — danh sach the loai 天涯书库 (tyshu.cc).
// Danh sach tinh 15 the loai (kiem chung live 2026-11-23, xem
// TYSHU_CATEGORIES trong file helper.js); moi muc tro ve gen.js.
// Tuong thich Rhino ES6: chi dung var/function, noi chuoi bang +.
load('config.js');
load('config-helpers.js');
load('fetch-helpers.js');
load('rate-limit.js');
load('safe-first.js');
load('helper.js');

function execute() {
    var genres = [];
    var i = 0;
    for (i = 0; i < TYSHU_CATEGORIES.length; i++) {
        genres.push({
            title: TYSHU_CATEGORIES[i].title,
            input: TYSHU_CATEGORIES[i].path,
            script: "gen.js"
        });
    }
    return Response.success(genres);
}
