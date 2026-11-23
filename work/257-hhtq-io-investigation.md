# Task 257 — Kiểm tra + sửa nguồn HHTQ IO (hhtq.io) không mở được

WIP khảo sát 23/11/2026 ~20:16 (+07), muse-1. Anh báo 16:55 23/11 nguồn không mở được.

## Chống trùng (PROTOCOL §3)
- Qsang_vbook main: extension `extensions/video/hhtq_io` đã có (v1), registry có HHTQ IO.
- muse-teamwork tasks claimed/doing/review: chỉ task 257 nhắc HHTQ IO, không trùng.
- muse-teamwork STATUS.md dòng 44: 257 open giao muse-1. Qsang_vbook không có ROADMAP.md.

## Probe live từ VM 23/11 (UA Chrome Android, cách nhau >=2s)
- `GET https://hhtq.io/` -> 200, 22838 bytes. film-card x24, /phim/ x34, select genre có.
- `GET /phim/tru-tien-thuyet-minh` -> 200. h1 "Tru Tiên", og:image có, /xem/ x173, ?server= x171.
- `GET /xem/tru-tien-thuyet-minh/tap-1` -> 200. iframe.watch-frame x2 (1x data-player-src, 1x src = https://hhtq.io/?embed=6919).
- `GET /?embed=6919` (Referer watch) -> 200, 947 bytes. iframe#player data-src = https://yanhh3d.blog/sever2/tru-tien-thuyet-minh/tap-1#video-player
- `GET /?q=tru+tien` -> 200, 1 film-card (Tru Tiên). Search còn chạy.
- `GET /?today=1` -> 200 nhưng 0 film-card, text "Chưa có phim phù hợp".
- `GET /?status=ongoing` -> 200 nhưng 0 film-card (chỉ 5 schedule-card sidebar), text "Chưa có phim phù hợp".
- `GET yanhh3d.blog/sever2/tru-tien-thuyet-minh/tap-1` -> 200, btn3dsv x5, data-src gồm .m3u8 trực tiếp.

## Giả thuyết cần kiểm chứng tiếp
1. Tab lọc của home.js (`/?today=1`, `/?status=ongoing|completed`) dùng sai tên tham số so với form lọc hiện tại của site -> danh sách rỗng. Cần đọc form lọc trên trang chủ để lấy đúng param.
2. Chuỗi track: btn3dsv data-src nay có thể là .m3u8 trực tiếp, trong khi helper chỉ biết resolve qua data-obf (streamrpt) / var cccc (fb) -> native fail, rơi về PhimAPI/webview.
3. toc: link tập dạng gộp `tap-1-5?server=thuyet-minh` bị dedupe theo số tập đầu -> cần đối chiếu số tập trả về.
4. Cần chạy validate + test trên máy thật (device test do muse-main) mới kết luận "không mở được" ở bước nào: mở nguồn (home/search) hay mở tập (chap/track).

Chưa sửa code. Bước tiếp: đọc form lọc, btn3dsv chi tiết, toc links chi tiết, validate.
