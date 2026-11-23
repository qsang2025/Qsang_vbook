// home.js — cac tab danh muc tren man hinh chinh cua HHTQ IO (hhtq.io).
// Chi giu tab Kham Pha (trang chu, co phan trang page=): cac bo loc
// today/status cua site tra ve danh sach rong tren chinh website
// (kiem chung live 23/11/2026, task 257) nen khong dua thanh tab.
// Tuong thich Rhino ES6: chi dung var/function, noi chuoi bang +.
load('config.js');

function execute() {
    return Response.success([
        { title: "Khám Phá", input: "/", script: "search.js" }
    ]);
}
