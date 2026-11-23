// home.js — cac tab trang chu 天涯书库 (tyshu.cc).
// Tab tinh, khong fetch: moi tab tro ve gen.js voi input la duong dan
// the loai. Khong can tai config.js vi home.js khong fetch gi ca.
// Tuong thich Rhino ES6: chi dung var/function, noi chuoi bang +.
function execute() {
    return Response.success([
        { title: "武侠小说", input: "/wuxia/", script: "gen.js" },
        { title: "言情小说", input: "/yq/", script: "gen.js" },
        { title: "网络小说", input: "/xuanhuan/", script: "gen.js" },
        { title: "都市文学", input: "/dushi/", script: "gen.js" },
        { title: "影视原著", input: "/ys/", script: "gen.js" },
        { title: "古典小说", input: "/gudian/", script: "gen.js" }
    ]);
}
