# Kế hoạch triển khai: Thư viện câu lạc bộ Đọc sách

**Spec:** `docs/specs/library.md`

Chia làm 6 task nhỏ độc lập theo thứ tự phụ thuộc. Mọi thao tác đọc/ghi dữ liệu dùng `readData` và `writeData` trong `src/store.js`, ngày hiện tại dùng `today()` trong `src/dates.js`, không sửa `data/`, không sửa `test/contract.test.js` hay `docs/contract.md`, không cài gói npm.

### Task 1: Tiện ích chuẩn hóa và lệnh `books`

**Files:**
- Create: `src/helpers.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData` (`src/store.js`)
- Produces: `normalizeCode`, `normalizeText`, `countBorrowed`, `availableCopies`, `formatBookLine`, `nextLoanCode` (`src/helpers.js`), `handleBooks` (`src/app.js`)

**Các bước:**
1. Tạo `src/helpers.js` xuất các hàm CommonJS:
   - `normalizeCode(code)`: cắt khoảng trắng hai đầu và chuyển chữ hoa (`String(code || '').trim().toUpperCase()`).
   - `normalizeText(text)`: chuẩn hóa NFD, bỏ dấu thanh, đổi `đ`/`Đ` thành `d`, chuyển chữ thường, gộp nhiều khoảng trắng về một dấu cách và cắt khoảng trắng hai đầu.
   - `countBorrowed(bookCode, loans)`: đếm số phiếu có `return_date === null` và `normalizeCode(loan.book) === normalizeCode(bookCode)`.
   - `availableCopies(book, loans)`: trả `book.copies - countBorrowed(book.code, loans)`.
   - `formatBookLine(book, loans)`: trả chuỗi `${book.code} | ${book.name} | ${book.author} | còn ${availableCopies(book, loans)}/${book.copies}`.
   - `nextLoanCode(loans)`: tìm phần số lớn nhất trong mã phiếu hiện có (mặc định 0 nếu mảng rỗng), cộng 1 và đệm đủ 3 chữ số với tiền tố `PM`.
2. Cập nhật `src/app.js`: thêm `handleBooks()` đọc `books` và `loans` qua `readData`, trả `{ code: 0, lines: books.map(b => formatBookLine(b, loans)) }`. Trong `run(params)`, lấy tên lệnh từ `params[0]`; nếu là `books` thì gọi `handleBooks()`, ngược lại trả `{ code: 1, errors: USAGE }`.
3. Kiểm tra bằng các lệnh dưới đây rồi dừng lại để người duyệt đọc diff (không chạy git commit).

- Run: `node scripts/try.js books`
- Expected: in 8 dòng theo thứ tự gốc, gồm `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`, cuối cùng `mã thoát 0`
- Run: `node scripts/try.js unknown`
- Expected: in khối bắt đầu bằng `Cách dùng:` và `mã thoát 1`

### Task 2: Tạo phiếu mượn và kiểm tra đầu vào cho `borrow`

**Files:**
- Create: `src/borrow.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`normalizeCode`, `nextLoanCode` từ `src/helpers.js`), `readData`, `writeData` (`src/store.js`), `today`, `addDays`, `formatDate` (`src/dates.js`)
- Produces: `borrowBook` (`src/borrow.js`)

**Các bước:**
1. Tạo `src/borrow.js` xuất `borrowBook(args)`:
   - Kiểm tra bước 1: lấy `rawBook = String(args[0] || '').trim()` và `rawReader = String(args[1] || '').trim()`. Nếu thiếu một trong hai, trả `{ code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] }`.
   - Đọc `books`, `readers`, `loans` qua `readData`.
   - Kiểm tra bước 2: tìm sách khớp `normalizeCode(rawBook)`. Không thấy thì trả `{ code: 1, errors: ['Không có sách ' + rawBook] }`.
   - Kiểm tra bước 3: tìm bạn đọc khớp `normalizeCode(rawReader)`. Không thấy thì trả `{ code: 1, errors: ['Không có bạn đọc ' + rawReader] }`.
   - Tạo phiếu mới với `code: nextLoanCode(loans)`, `book: book.code`, `reader: reader.code`, `borrow_date: today()`, `due_date: addDays(borrowDate, 14)`, `return_date: null`. Ghi lại `loans` qua `writeData('loans', loans)`.
   - Trả `{ code: 0, lines: ['Đã tạo phiếu ' + code + ': ' + book.code + ' cho ' + reader.code + ', hạn trả ' + formatDate(dueDate)] }`.
2. Cập nhật `src/app.js` để nối lệnh `borrow` sang `borrowBook(params.slice(1))`.
3. Chạy các lệnh kiểm dưới đây rồi dừng lại để người duyệt đọc diff.

- Run: `node scripts/try.js borrow S03 BD05`
- Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `mã thoát 0`
- Run: `node scripts/try.js borrow s03 bd05`
- Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `mã thoát 0`
- Run: `node scripts/try.js borrow S03 BD05 + books`
- Expected: có dòng `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`, kết thúc `mã thoát 0`
- Run: `node scripts/try.js borrow S01`
- Expected: `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` và `mã thoát 1`
- Run: `node scripts/try.js borrow s99 bd01`
- Expected: `Không có sách s99` và `mã thoát 1`
- Run: `node scripts/try.js borrow S01 BD09`
- Expected: `Không có bạn đọc BD09` và `mã thoát 1`
- Run: `node scripts/try.js borrow S99 BD09`
- Expected: `Không có sách S99` và `mã thoát 1`

### Task 3: Ba quy định chặn mượn sách cho `borrow`

**Files:**
- Modify: `src/borrow.js`

**Interfaces:**
- Consumes: Task 1 (`normalizeCode`, `availableCopies` từ `src/helpers.js`), Task 2 (`borrowBook` từ `src/borrow.js`), `today` (`src/dates.js`)
- Produces: `hasOverdueLoan`, `countReaderLoans` và đủ 6 bước kiểm tra trong `borrowBook` (`src/borrow.js`)

**Các bước:**
1. Thêm hai hàm phụ trong `src/borrow.js`:
   - `hasOverdueLoan(readerCode, loans, currentDate)`: trả `true` nếu có phiếu `return_date === null`, cùng `readerCode` (so theo `normalizeCode`) và `loan.due_date < currentDate` (đến hạn đúng `currentDate` chưa tính quá hạn).
   - `countReaderLoans(readerCode, loans)`: đếm số phiếu `return_date === null` của bạn đọc đó.
2. Trong `borrowBook`, ngay sau kiểm tra bước 3 (trước khi ghi `loans.json`), thêm đúng thứ tự ba kiểm tra sau:
   - Bước 4: nếu `hasOverdueLoan(reader.code, loans, currentDate)` → trả `{ code: 1, errors: [reader.code + ' có sách quá hạn, cần trả trước khi mượn'] }`.
   - Bước 5: nếu `countReaderLoans(reader.code, loans) >= 3` → trả `{ code: 1, errors: [reader.code + ' đang mượn 3 cuốn, không mượn thêm được'] }`.
   - Bước 6: nếu `availableCopies(book, loans) <= 0` → trả `{ code: 1, errors: ['Sách ' + book.code + ' đã hết bản'] }`.
3. Đảm bảo gặp lỗi nào thì trả ngay mã thoát 1 mà không gọi `writeData`. Chạy lệnh kiểm rồi dừng để người duyệt đọc diff.

- Run: `node scripts/try.js borrow S05 BD04`
- Expected: `BD04 có sách quá hạn, cần trả trước khi mượn` và `mã thoát 1`
- Run: `node scripts/try.js borrow S03 BD03`
- Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được` và `mã thoát 1`
- Run: `node scripts/try.js borrow S02 BD05`
- Expected: `Sách S02 đã hết bản` và `mã thoát 1`
- Run: `node scripts/try.js borrow S02 BD04`
- Expected: `BD04 có sách quá hạn, cần trả trước khi mượn` và `mã thoát 1`
- Run: `node scripts/try.js borrow S02 BD05 + books`
- Expected: có dòng `Sách S02 đã hết bản` và `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, kết thúc `mã thoát 0`

### Task 4: Lệnh `return` trả sách đúng hạn và trễ hạn

**Files:**
- Create: `src/returnBook.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`normalizeCode` từ `src/helpers.js`), `readData`, `writeData` (`src/store.js`), `today`, `daysBetween`, `formatDate` (`src/dates.js`)
- Produces: `returnBook` (`src/returnBook.js`)

**Các bước:**
1. Tạo `src/returnBook.js` xuất `returnBook(args)`:
   - Kiểm tra bước 1: lấy `rawLoan = String(args[0] || '').trim()`. Nếu rỗng, trả `{ code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] }`.
   - Đọc `loans` qua `readData('loans')`.
   - Kiểm tra bước 2: tìm phiếu khớp `normalizeCode(rawLoan)`. Không thấy thì trả `{ code: 1, errors: ['Không có phiếu ' + rawLoan] }`.
   - Kiểm tra bước 3: nếu `loan.return_date !== null`, trả `{ code: 1, errors: ['Phiếu ' + loan.code + ' đã trả ngày ' + formatDate(loan.return_date)] }`.
   - Gán `loan.return_date = today()`, ghi lại qua `writeData('loans', loans)`.
   - Tính `lateDays = daysBetween(loan.due_date, currentDate)`. Nếu `lateDays > 0` thêm hậu tố ` (trễ ${lateDays} ngày)` vào cuối câu `Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}`, ngược lại không thêm hậu tố. Trả mã thoát 0.
2. Cập nhật `src/app.js` để nối lệnh `return` sang `returnBook(params.slice(1))`.
3. Chạy các lệnh kiểm rồi dừng lại để người duyệt đọc diff.

- Run: `node scripts/try.js return pm004`
- Expected: `Đã trả phiếu PM004: S03 của BD03` và `mã thoát 0`
- Run: `node scripts/try.js return PM008`
- Expected: `Đã trả phiếu PM008: S01 của BD05` và `mã thoát 0`
- Run: `node scripts/try.js return PM003`
- Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` và `mã thoát 0`
- Run: `node scripts/try.js return`
- Expected: `Cách dùng: node src/app.js return <mã phiếu>` và `mã thoát 1`
- Run: `node scripts/try.js return PM999`
- Expected: `Không có phiếu PM999` và `mã thoát 1`
- Run: `node scripts/try.js return PM001`
- Expected: `Phiếu PM001 đã trả ngày 02/12/2026` và `mã thoát 1`
- Run: `node scripts/try.js return PM003 + borrow S05 BD04`
- Expected: có dòng `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` và `Đã tạo phiếu PM010: S05 cho BD04, hạn trả 01/01/2027`, kết thúc `mã thoát 0`

### Task 5: Lệnh `overdue` liệt kê phiếu quá hạn

**Files:**
- Create: `src/overdue.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData` (`src/store.js`), `today`, `daysBetween`, `formatDate` (`src/dates.js`)
- Produces: `listOverdue` (`src/overdue.js`)

**Các bước:**
1. Tạo `src/overdue.js` xuất `listOverdue()`:
   - Đọc `loans` qua `readData('loans')` và `currentDate = today()`.
   - Lọc các phiếu có `loan.return_date === null && loan.due_date < currentDate`.
   - Sắp xếp tăng dần theo `due_date`, nếu cùng hạn thì tăng dần theo `code`.
   - Nếu danh sách rỗng, trả `{ code: 0, lines: ['Không có phiếu quá hạn'] }`.
   - Ngược lại, mỗi phiếu định dạng `${loan.code} | ${loan.book} | ${loan.reader} | hạn ${formatDate(loan.due_date)} | trễ ${daysBetween(loan.due_date, currentDate)} ngày`, trả mã thoát 0.
2. Cập nhật `src/app.js` để nối lệnh `overdue` sang `listOverdue()`.
3. Chạy các lệnh kiểm và `npm test` rồi dừng lại để người duyệt đọc diff.

- Run: `node scripts/try.js overdue`
- Expected: hai dòng `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày`, cuối cùng `mã thoát 0`
- Run: `node scripts/try.js return PM003 + return PM009 + overdue`
- Expected: có dòng `Không có phiếu quá hạn` và `mã thoát 0`
- Run: `npm test`
- Expected: `pass 18`, `fail 0`

### Task 6: Lệnh `search` tìm sách không dấu và cập nhật `AGENTS.md`

**Files:**
- Create: `src/search.js`
- Modify: `src/app.js`
- Modify: `AGENTS.md`
- Test: `test/search.test.js`

**Interfaces:**
- Consumes: Task 1 (`normalizeText`, `availableCopies`, `formatBookLine` từ `src/helpers.js`), `readData` (`src/store.js`)
- Produces: `searchBooks` (`src/search.js`), dòng lệnh `search` trong `USAGE` (`src/app.js`), bộ test `test/search.test.js`

**Các bước:**
1. Tạo `src/search.js` xuất `searchBooks(args)`:
   - Ghép `rawQuery = args.join(' ').trim().replace(/\s+/g, ' ')`. Nếu rỗng, trả `{ code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] }`.
   - Chuẩn hóa `query = normalizeText(rawQuery)`.
   - Đọc `books` và `loans` qua `readData`. Lọc các sách theo đúng thứ tự trong `books.json` có `normalizeText(book.name).includes(query)` hoặc `normalizeText(book.author).includes(query)`.
   - Nếu không khớp cuốn nào, trả `{ code: 0, lines: ['Không tìm thấy sách khớp "' + rawQuery + '"'] }`.
   - Nếu có kết quả, mỗi sách in `${formatBookLine(book, loans)} | ${availableCopies(book, loans) > 0 ? 'còn' : 'hết'}`, trả mã thoát 0.
2. Cập nhật `src/app.js`: thêm dòng `  node src/app.js search <từ khóa>                tìm sách theo tên hoặc tác giả` vào `USAGE` và nối lệnh `search` sang `searchBooks(params.slice(1))`.
3. Tạo `test/search.test.js` kiểm tra lệnh `search` qua `node --test` (tìm theo tên không dấu, tìm theo tác giả, nhiều từ, chữ `đ`, không khớp, thiếu từ khóa, phản ánh sau khi mượn).
4. Cập nhật mục `## Lệnh` trong `AGENTS.md` thêm dòng chạy thử `node scripts/try.js search mang` (giữ tổng số dòng có chữ không quá 60).
5. Chạy các lệnh kiểm và `npm test` rồi dừng lại để người duyệt đọc diff.

- Run: `node scripts/try.js search mang`
- Expected: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3 | còn` và `mã thoát 0`
- Run: `node scripts/try.js search hung`
- Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2 | còn` và `mã thoát 0`
- Run: `node scripts/try.js search "du lieu"`
- Expected: hai dòng `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1 | hết` và `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2 | còn`, cuối cùng `mã thoát 0`
- Run: `node scripts/try.js search do`
- Expected: `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1 | còn` và `mã thoát 0`
- Run: `node scripts/try.js search python`
- Expected: `Không tìm thấy sách khớp "python"` và `mã thoát 0`
- Run: `node scripts/try.js search`
- Expected: `Cách dùng: node src/app.js search <từ khóa>` và `mã thoát 1`
- Run: `node scripts/try.js borrow S05 BD05 + search "thuyet trinh"`
- Expected: có dòng `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 0/1 | hết` và `mã thoát 0`
- Run: `npm test`
- Expected: `pass 25`, `fail 0`
