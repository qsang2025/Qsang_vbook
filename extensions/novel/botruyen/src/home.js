// home.js — Tab trang chu (chi tra tab tinh, khong fetch).
//
// Quy tac nha 6.9: tab dau tien phai la tab tinh, fetch loi o do se
// chan ca trang chu. Cac tab tro ve book.js (renderer danh sach qua
// WebView) voi input la URL danh sach. Cau truc chuyen muc cua site
// sau cong chua xac dinh (nghien cuu 228/229) nen ban v1 chi co tab
// trang chu; them tab chuyen muc sau device test tren may that.
// Tuong thich Rhino ES6: chi dung var/function, noi chuoi bang +.
function execute() {
    return Response.success([
        { title: "Trang chủ", input: "https://botruyen.com/", script: "book.js" }
    ]);
}
