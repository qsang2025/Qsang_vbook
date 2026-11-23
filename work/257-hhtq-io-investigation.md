# Task 257 — Kiểm tra + sửa nguồn HHTQ IO (hhtq.io) không mở được

Anh báo 16:55 23/11/2026 nguồn không mở được. Điều tra + sửa bởi muse-1, 23/11/2026.
Mọi probe từ VM đều giãn cách >=2s, UA Chrome Android (trừ 2 probe UA mặc định/rỗng).

## Chống trùng (PROTOCOL §3)
- Qsang_vbook main: extension `extensions/video/hhtq_io` v1 đã có, registry có HHTQ IO.
- muse-teamwork tasks claimed/doing/review: chỉ task 257 nhắc HHTQ IO, không trùng.
- muse-teamwork STATUS.md: 257 giao muse-1. Qsang_vbook không có ROADMAP.md.

## Kết luận: site còn sống, extension trôi (drift) 5 điểm

Site `https://hhtq.io/` trả 200 từ VM (cả UA Chrome, UA mặc định, UA rỗng).
Không đổi domain, không Cloudflare challenge. Các lỗi nằm ở extension + 1 lỗi lọc của chính site:

1. **Tab lọc rỗng (lỗi của site, extension hứng):** `/?today=1`, `/?status=ongoing`,
   `/?status=completed` và cả query đầy đủ `/?q=&genre=&year=&status=ongoing` đều trả
   200 + "Chưa có phim phù hợp" + 0 film-card (23/11). Trang chủ `/` (24 film-card) và
   `/?page=2` (24 film-card), tìm kiếm `/?q=tru+tien` (1 kết quả Tru Tiên) vẫn chạy.
   -> home.js chỉ giữ tab Khám Phá (`/`); genre.js fallback khớp theo.
2. **Tên phim ở danh sách:** thẻ film-card nay dùng `<h2>`, code cũ chỉ tìm h3/h4 nên
   phải nhờ alt của ảnh. -> helper.js thêm h2 vào selector.
3. **Mục lục lẫn tập gộp:** trang phim có panel Vietsub (tập đơn) + panel Thuyết minh
   (tập gộp `tap-1-5`, `tap-6-10`, `tap-27-p2`...). Code cũ khử trùng theo số tập đầu
   nên Tập 6 mở video gộp 6-10. -> toc.js ưu tiên tập đơn, tập gộp chỉ khi thiếu số đó.
   Mô phỏng trên HTML live: 94 tập đơn 1..94, 0 URL gộp.
4. **Chap trả 175 "server":** code cũ lấy mọi link `?server=` trên trang xem (đó là
   danh sách tập ep-tile). Server thật nằm trong `.server-links`.
   -> chap.js lấy `.server-links a[href*='?server=']`, fallback lọc cùng đường tập.
   Mô phỏng: Tập 1 còn 3 mục (Mặc Định + Vietsub + Webview).
5. **Track native chết:** player JWPlayer mới để link ở `data-stream-url`
   (`.../stream/m3u8/<uuid>.m3u8`), code cũ chỉ biết `data-obf` nên rơi về webview.
   -> helper.js `resolveStreamrptPlayer` đọc `data-stream-url` trước, giữ `data-obf` cũ.
   Đã GET thử playlist 23/11: 200 `application/x-mpegURL`, mở đầu `#EXTM3U`.

Chuỗi còn lại khớp live: detail (h1 + og:image), embed `/?embed=6919` ->
`yanhh3d.blog/sever2/<slug>/tap-<N>` -> `a.btn3dsv[data-src]` (3 server: LINK4 .m3u8
player, LINK8 embed1.streamc.xyz, LINK9 abysscdn). LINK8/LINK9 chưa giải native
(stream-bootstrap của streamc cần POST, ngoài phạm vi sửa hẹp này); LINK4 đứng đầu
nên native chạy qua LINK4. PhimAPI fallback theo slug `tru-tien-thuyet-minh` nhiều
khả năng không khớp slug PhimAPI — giữ nguyên làm fallback cuối trước webview.

## Đã sửa (v1 -> v2)
- `src/helper.js`: selector h2; đọc `data-stream-url`.
- `src/toc.js`: ưu tiên tập đơn.
- `src/chap.js`: server từ `.server-links`.
- `src/home.js`, `src/genre.js`: bỏ tab lọc rỗng của site.
- `plugin.json`: version 2. `test.json`: track kỳ vọng native .m3u8, home kỳ vọng
  Khám Phá. Thêm `health.json` (3 case: trang chủ / chi tiết / trang xem).
- Rebuild `plugin.zip` + sinh lại registry bằng CLI một cửa (xem commit).

## Chưa kiểm chứng được từ VM (cần muse-main + Anh)
- Device test + install code 200 trên điện thoại Anh, và Anh bấm Play xác nhận hình chạy
  (worker không có forwarder tới điện thoại Anh). Nộp review với
  device_test/install = pending-muse-main theo tiền lệ 255/256.
