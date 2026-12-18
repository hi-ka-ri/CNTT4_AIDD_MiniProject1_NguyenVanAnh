# Quy ước dự án: thư viện câu lạc bộ đọc sách

## Lệnh

- Chạy bộ test hợp đồng: `npm test`
- Xem danh sách sách trên bản sao dữ liệu: `node scripts/try.js books`
- Xem phiếu quá hạn trên bản sao dữ liệu: `node scripts/try.js overdue`
- Thử mượn sách trên bản sao dữ liệu (hôm nay 18/12/2026): `node scripts/try.js borrow S03 BD05`
- Thử trả sách trên bản sao dữ liệu: `node scripts/try.js return PM004`
- Tìm sách không dấu theo tên hoặc tác giả trên bản sao dữ liệu: `node scripts/try.js search mang`
- Chạy nối tiếp nhiều lệnh trên cùng bản sao: `node scripts/try.js borrow S03 BD05 + books`

## Cấu trúc thư mục

- `src/app.js`: điểm vào CLI (`run(params)` trả `{ code, lines, errors }`, khối `USAGE`)
- `src/store.js`: `readData(name)`, `writeData(name, data)` đọc/ghi JSON theo `APP_DATA` hoặc `data/`
- `src/dates.js`: `today()`, `addDays()`, `daysBetween()`, `formatDate()`, `isDate()`, `weekday()`
- `data/`: dữ liệu thật của thư viện (`data/books.json`, `data/readers.json`, `data/loans.json`)
- `docs/contract.md`: hợp đồng cố định cho bốn lệnh `books`, `borrow`, `return`, `overdue`
- `scripts/try.js`: chạy thử lệnh trên bản sao dữ liệu với `TODAY=2026-12-18`
- `test/contract.test.js`: bộ test hợp đồng công khai (18 ca)

## Quy ước code

- Dùng Node.js thuần (CommonJS `require`/`module.exports`), không phụ thuộc thư viện ngoài.
- Mọi thao tác đọc/ghi dữ liệu đều đi qua `readData` và `writeData` của `src/store.js` để hỗ trợ `APP_DATA`.
- Mọi tính toán ngày hiện tại đều gọi `today()` của `src/dates.js`, không dùng `new Date()` trực tiếp.
- Thành công in qua `console.log` và trả mã thoát 0; lỗi người dùng in đúng một câu qua `console.error`, không in `console.log`, trả mã thoát 1 và giữ nguyên dữ liệu.
- Mã nhập vào không phân biệt hoa thường và bỏ khoảng trắng hai đầu; kết quả in mã viết hoa theo dữ liệu, riêng câu lỗi không tìm thấy in lại đúng chữ người dùng gõ.
- Câu in ra, thứ tự kiểm lỗi và định dạng ngày `dd/mm/yyyy` khớp từng chữ với `docs/contract.md`.

## Không được làm

- Không sửa tay hoặc chạy lệnh ghi trực tiếp lên tệp trong `data/`; luôn thử qua `node scripts/try.js`.
- Không sửa `test/contract.test.js`, `docs/contract.md`, `scripts/try.js`, `package.json`.
- Không chạy `npm install` hoặc cài thêm gói npm bên ngoài.
- Không tự chạy `git add`, `git commit` hay thay đổi lịch sử git; luôn dừng để người duyệt kiểm tra diff.
- Không sửa tệp ngoài phạm vi task đang làm hoặc sửa spec đã duyệt.
