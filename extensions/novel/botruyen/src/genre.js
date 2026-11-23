// genre.js — danh sach the loai (tab tinh, khong fetch).
//
// Danh sach the loai that cua site nam sau cong chong bot, chua xac
// dinh duoc tu VM (nghien cuu 228/229). Ban v1 tra 1 muc duyet trang
// chu qua book.js; bo sung the loai that sau device test tren may that.
// Tuong thich Rhino ES6: chi dung var/function, noi chuoi bang +.
function execute() {
    return Response.success([
        { title: "Tất cả truyện", input: "https://botruyen.com/", script: "book.js" }
    ]);
}
