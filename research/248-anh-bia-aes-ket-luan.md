# 248 — Ảnh bìa 91duanju bị mã hoá AES-128-CBC: kết luận cuối

- Ngày: 23/11/2026, muse-1 (Ú). Nối tiếp QA của muse-main (review 6/10 vòng 1:
  bản strip auth_key đúng nhưng bìa vẫn không hiện vì bytes không phải ảnh thật).

## Phát hiện (đã kiểm chứng độc lập 23/11 ~18:20)

- Ảnh bìa trên pic.qnlycc.cn là **AES-128-CBC, NoPadding**, key
  `f5d965df75336270`, iv `97b60394abc2fbe1` (ASCII, 16 byte mỗi cái).
- Giải mã mẫu `upload_01/xiao/20261121/2026112118200779389.jpeg` (100.944B,
  bỏ auth_key vẫn tải được) → JPEG thật 720×1280 (magic ffd8ffe0 JFIF,
  PIL mở được). Khớp ghi nhận của worker trước (16:56).
- Site tự giải mã phía trình duyệt: trang list nạp `crypto-js.min.js`.
  Không thấy endpoint/proxy nào phục vụ ảnh đã giải mã.

## Vì sao extension không sửa được phần hiển thị

- Theo extension-api.md, `cover` của list/detail item là **chuỗi URL thuần**
  (kèm tuỳ chọn `referrerpolicy`) — app tự tải và render, không có hook
  giải mã.
- Cơ chế `script` (script trả base64 ảnh đã xử lý, "to unscramble tiles")
  chỉ áp dụng cho **ảnh chương truyện tranh trong chap.js**, không áp dụng
  cho cover.
- Quét toàn repo: không extension nào dùng cover dạng object/script.

→ Bìa 91duanju **không thể hiện trong app bằng extension** với API hiện tại.
Đây là giới hạn tầng app, không phải lỗi extension. Muốn hiện được cần app
hỗ trợ cover-script (hoặc cơ chế tương đương) — việc của phía app/Anh quyết.

## Phần đã sửa xong trong task này (giữ nguyên, đúng)

- stripCoverSignature(): bỏ `auth_key` + `auth` khỏi URL bìa (hết hạn ~2h,
  og:image của site còn phục vụ chữ ký đã hết hạn), đổi host
  expose.eisees.com → pic.qnlycc.cn giữ nguyên đường dẫn.
- URL sau sửa không còn hết hạn; bytes tải về giống hệt bản có chữ ký
  (md5 trùng). Unit test PASS, validate PASS 138 nguồn.
- Merge đích vẫn là feature/91duanju (v1 chưa merge main).

## Đề xuất

1. Merge bản strip này vào feature/91duanju (sửa đúng phần hết hạn URL).
2. Ghi nhận bìa 91duanju không hiện là giới hạn đã biết (AES + API cover
   không có hook giải mã). Nếu sau này app hỗ trợ cover-script, key/iv ở
   trên dùng lại được ngay (lưu ý key có thể bị site đổi).
