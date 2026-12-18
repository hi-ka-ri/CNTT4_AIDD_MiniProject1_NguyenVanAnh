# Đặc tả ứng dụng: Thư viện câu lạc bộ Đọc sách

Người duyệt: pthongnhung · Trạng thái: đã duyệt

## User story

Là chị Ngọc (người phụ trách thư viện câu lạc bộ Đọc sách), mình muốn quản lý mượn, trả, theo dõi sách quá hạn và tra cứu nhanh sách theo từ khóa tên sách hoặc tác giả kèm tình trạng còn hay hết bản, để thay sổ tay và trả lời ngay khi các bạn nhắn hỏi.

## Các cách đã cân nhắc

- Cách 1 (đã chọn): Thêm lệnh riêng `search <từ khóa>` tìm chuỗi con không dấu, không phân biệt hoa thường trên cả tên sách và tên tác giả, giữ thứ tự gốc trong `books.json`, in thêm nhãn `| còn` hoặc `| hết` ở cuối mỗi dòng. Khớp trực tiếp với yêu cầu của chị Ngọc ("gõ một chữ là ra", "gõ không dấu, gõ chữ thường", "cho chị biết luôn còn bản không để trả lời còn hay hết", "không cần phân trang hay sắp xếp cầu kỳ").
- Cách 2 (không chọn): Thêm cờ `--filter` vào lệnh `books`. Không chọn vì dài hơn khi chị Ngọc cần gõ nhanh và dễ làm thay đổi hành vi của lệnh hợp đồng `books`.
- Cách 3 (không chọn): Tách hai lệnh `search-name` và `search-author`. Không chọn vì chị Ngọc chỉ muốn gõ một chữ là ra cả sách theo chủ đề lẫn theo tác giả.

## Quy ước lệnh mở `search <từ khóa>`

- Cú pháp: `node src/app.js search <từ khóa>` (nhiều từ sau `search` được ghép bằng một dấu cách và bỏ khoảng trắng thừa hai đầu).
- Tìm khớp chuỗi con sau khi bỏ dấu tiếng Việt (gồm cả `đ`/`Đ` thành `d`) và đưa về chữ thường trên cả `name` và `author` của từng sách.
- Giữ nguyên thứ tự xuất hiện trong `books.json`.
- Mỗi sách khớp in một dòng ra `console.log` (mã thoát 0): `<mã> | <tên> | <tác giả> | còn <số bản còn>/<số bản> | <còn|hết>` (`còn` nếu số bản còn > 0, `hết` nếu số bản còn = 0).
- Không có sách khớp: in `Không tìm thấy sách khớp "<từ khóa>"` ra `console.log` (mã thoát 0).
- Thiếu từ khóa hoặc chỉ có khoảng trắng: in `Cách dùng: node src/app.js search <từ khóa>` ra `console.error` (mã thoát 1).
- Không thay đổi bất kỳ tệp dữ liệu nào; thêm dòng mô tả lệnh `search` vào khối `Cách dùng:` của `src/app.js`.

## Tiêu chí chấp nhận

1. Xem danh sách sách: `node scripts/try.js books` → in đủ 8 sách theo thứ tự gốc, gồm `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2` → mã thoát 0.
2. Mượn sách hợp lệ (bạn đọc có phiếu đến hạn đúng hôm nay vẫn chưa quá hạn): `node scripts/try.js borrow S03 BD05` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
3. Mượn sách với mã viết thường không phân biệt hoa thường: `node scripts/try.js borrow s03 bd05` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
4. Mượn sách ghi phiếu mới và giảm số bản còn của sách: `node scripts/try.js borrow S03 BD05 + books` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` → mã thoát 0.
5. Mượn sách thiếu tham số: `node scripts/try.js borrow S01` → `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` → mã thoát 1.
6. Mượn sách không tồn tại (giữ nguyên chữ viết thường người dùng gõ): `node scripts/try.js borrow s99 bd01` → `Không có sách s99` → mã thoát 1.
7. Mượn sách với bạn đọc không tồn tại: `node scripts/try.js borrow S01 BD09` → `Không có bạn đọc BD09` → mã thoát 1.
8. Thứ tự kiểm lỗi mượn sách ưu tiên không có sách trước không có bạn đọc: `node scripts/try.js borrow S99 BD09` → `Không có sách S99` → mã thoát 1.
9. Mượn sách bị chặn vì bạn đọc có phiếu quá hạn: `node scripts/try.js borrow S05 BD04` → `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
10. Mượn sách bị chặn vì bạn đọc đang giữ đủ 3 cuốn: `node scripts/try.js borrow S03 BD03` → `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.
11. Mượn sách bị chặn vì sách đã hết bản: `node scripts/try.js borrow S02 BD05` → `Sách S02 đã hết bản` → mã thoát 1.
12. Thứ tự kiểm lỗi mượn sách ưu tiên bạn đọc quá hạn trước sách hết bản: `node scripts/try.js borrow S02 BD04` → `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
13. Mượn sách báo lỗi thì dữ liệu giữ nguyên: `node scripts/try.js borrow S02 BD05 + books` → `Sách S02 đã hết bản` và `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` → mã thoát 0.
14. Trả sách trước hạn với mã phiếu viết thường: `node scripts/try.js return pm004` → `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0.
15. Trả sách đúng ngày đến hạn không bị tính trễ: `node scripts/try.js return PM008` → `Đã trả phiếu PM008: S01 của BD05` → mã thoát 0.
16. Trả sách trễ hạn kèm số ngày trễ: `node scripts/try.js return PM003` → `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` → mã thoát 0.
17. Trả sách thiếu mã phiếu: `node scripts/try.js return` → `Cách dùng: node src/app.js return <mã phiếu>` → mã thoát 1.
18. Trả sách với mã phiếu không tồn tại: `node scripts/try.js return PM999` → `Không có phiếu PM999` → mã thoát 1.
19. Trả sách với phiếu đã trả trước đó: `node scripts/try.js return PM001` → `Phiếu PM001 đã trả ngày 02/12/2026` → mã thoát 1.
20. Trả xong phiếu quá hạn thì bạn đọc được phép mượn tiếp: `node scripts/try.js return PM003 + borrow S05 BD04` → `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` và `Đã tạo phiếu PM010: S05 cho BD04, hạn trả 01/01/2027` → mã thoát 0.
21. Xem danh sách phiếu quá hạn sắp theo hạn sớm trước và không tính phiếu đến hạn đúng hôm nay: `node scripts/try.js overdue` → `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` → mã thoát 0.
22. Xem phiếu quá hạn khi đã trả hết phiếu quá hạn: `node scripts/try.js return PM003 + return PM009 + overdue` → `Không có phiếu quá hạn` → mã thoát 0.
23. Gõ lệnh không tồn tại in khối hướng dẫn: `node scripts/try.js unknown` → `Cách dùng:` → mã thoát 1.
24. Tìm sách theo chủ đề không dấu viết thường kèm trạng thái còn bản: `node scripts/try.js search mang` → `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3 | còn` → mã thoát 0.
25. Tìm sách theo tên tác giả không dấu: `node scripts/try.js search hung` → `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2 | còn` → mã thoát 0.
26. Tìm sách với cụm nhiều từ khớp nhiều cuốn, phân biệt còn hay hết bản: `node scripts/try.js search "du lieu"` → `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1 | hết` và `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2 | còn` → mã thoát 0.
27. Tìm sách có chữ đ không dấu ở tên tác giả: `node scripts/try.js search do` → `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1 | còn` → mã thoát 0.
28. Tìm sách không khớp cuốn nào: `node scripts/try.js search python` → `Không tìm thấy sách khớp "python"` → mã thoát 0.
29. Tìm sách thiếu từ khóa báo lỗi cách dùng: `node scripts/try.js search` → `Cách dùng: node src/app.js search <từ khóa>` → mã thoát 1.
30. Tìm sách phản ánh ngay tình trạng hết bản sau khi mượn: `node scripts/try.js borrow S05 BD05 + search "thuyet trinh"` → `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 0/1 | hết` → mã thoát 0.

## Ngoài phạm vi

- Không làm lệnh thêm, sửa hoặc xóa đầu sách và bạn đọc (chị Ngọc tự sửa tệp JSON khi cần).
- Không phân trang, không sắp xếp nâng cao hoặc lọc theo nhiều tiêu chí kết hợp cho kết quả `search`.
- Không tìm kiếm mờ theo lỗi chính tả (fuzzy search) hay gợi ý từ khóa gần đúng.
- Không tính tiền phạt quá hạn, không gia hạn phiếu mượn, không gửi thông báo tự động qua email hay tin nhắn.
- Không xây dựng giao diện web, giao diện đồ họa hay cài đặt thêm thư viện npm ngoài Node.js chuẩn.
