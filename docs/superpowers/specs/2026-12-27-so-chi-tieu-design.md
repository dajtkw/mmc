# Sổ Chi Tiêu — Thiết kế

Ngày: 2026-12-27 · Kế hoạch: `../plans/2026-12-27-so-chi-tieu-plan.md`

## Mục đích

App quản lý tài chính cá nhân cho **một người dùng**, thay cho dự án blog. Hai mục tiêu:

1. Mở ra là biết **tháng này còn tiêu được bao nhiêu**, không phải gõ tay từng giao dịch ngân hàng.
2. Là dự án luyện nghề: người làm tự code phần lõi (tiền, số dư, đọc sao kê, chống trùng), agent lo khung, test và CI.

**Chưa biết:** hiện giờ bạn theo dõi tiền thế nào và bực ở đâu. Thiết kế này giả định chỗ bực nhất là phải nhập tay. Nếu không phải vậy, sửa thứ tự các task trước khi làm.

## Phạm vi v1

- Nhiều ví (ngân hàng, tiền mặt), danh mục, thu/chi/chuyển khoản nhập tay.
- Màn hình chính: đã chi, còn lại, còn mấy ngày, mỗi ngày tiêu được bao nhiêu.
- Nhập sao kê CSV: chọn cột, xem trước, bỏ giao dịch trùng, gợi ý danh mục theo quy tắc.
- Gợi ý ghép chi ở ví này với thu ở ví kia thành một chuyển khoản; người dùng xác nhận.
- Xoá cả một lần nhập nếu chọn nhầm cột hoặc nhầm file.
- Đối soát từng ví với số dư ngân hàng báo.
- Xuất/nhập toàn bộ dữ liệu bằng file JSON.

**Không làm trong v1:** nối thẳng ngân hàng, đăng nhập, đồng bộ nhiều máy, nhiều loại tiền, đầu tư, hạn mức theo danh mục, đọc PDF, AI.

**Thất bại nếu:** số dư sai mà không báo; nhập lại file làm giao dịch nhân đôi; dòng sao kê biến mất im lặng; dữ liệu thật lọt lên repo hoặc ra mạng.

## Quy tắc nghiệp vụ

| Quy tắc | Lý do |
|---|---|
| Tiền là số nguyên đồng, `amount` luôn dương, chiều tiền nằm ở loại giao dịch | Tránh lỗi số thực và lỗi dấu |
| Ngày là chuỗi `YYYY-MM-DD` theo giờ địa phương | `toISOString()` trả ngày hôm trước nếu mở app trước 7 giờ sáng ở VN |
| Không lưu số dư, luôn tính lại từ số dư đầu kỳ và giao dịch | Không có hai nguồn sự thật |
| Chuyển khoản giữa hai ví không phải thu, không phải chi | Nếu không, rút tiền mặt sẽ bị tính là tiêu |
| Số tiền đọc không chắc thì trả `null`, không đoán | `1,50` có thể là 1,5 hoặc 150 |
| Dòng sao kê không đọc được phải hiện ra kèm lý do | Không mất tiền im lặng |
| Khoá chống trùng = ví + ngày + số tiền + nội dung chuẩn hoá + **thứ tự xuất hiện** | Hai ly cà phê giống hệt trong một ngày là hai giao dịch |
| Hạn mức tháng dùng mức gần nhất đã đặt, phần dư không cộng dồn | Không phải đặt lại mỗi tháng; con số luôn dễ hiểu |
| Hoàn tác lần nhập có chuyển khoản đã ghép: chỉ bỏ nửa của lần nhập đó | Nửa kia là giao dịch thật của ví khác, xoá theo là mất tiền |
| Chỉ sửa số dư đầu kỳ ở lần đối soát đầu tiên của ví | Đã khớp rồi mà lệch là do giao dịch; sửa số dư đầu kỳ chỉ giấu lỗi |

**Giới hạn đã biết:** nên xuất sao kê trọn ngày. Nếu file sau bắt đầu giữa ngày, giao dịch giống hệt giao dịch đã có trong ngày đó có thể bị coi là trùng; màn hình xem trước cho phép tick chọn lại.

## Sao kê ngân hàng

Đa số ngân hàng Việt Nam xuất Excel hoặc PDF, ít nơi có CSV trực tiếp. v1 chỉ đọc CSV: mở file Excel rồi chọn **Save As → CSV UTF-8**. File Techcombank có mật khẩu thì mở bằng mật khẩu trước. Bộ đọc nhận `string[][]`, nên sau này thêm `.xlsx` chỉ là thêm một hàm tạo ra `string[][]`.

File thường có dòng tiêu đề phía trên, dòng tổng phía dưới, và giao dịch mới nhất nằm trên. Bạn chọn dòng tiêu đề và cột một lần cho mỗi ví.

## Cách làm

| Cách | Được | Mất |
|---|---|---|
| **A. Web tĩnh, dữ liệu trong trình duyệt (chọn)** | Không server, không tài khoản, dữ liệu không rời máy; công khai được bản demo | Không đồng bộ; xoá dữ liệu trình duyệt là mất nếu chưa sao lưu |
| B. Web + API + Postgres | Học backend, dùng nhiều máy | Phải làm đăng nhập và bảo vệ dữ liệu tài chính trước khi có tính năng nào |
| C. Quy tắc trên Google Sheets | Nhanh nhất để dùng | Gần như không luyện được nghề |

**Các lựa chọn nhỏ hơn và lý do:**

| Chọn | Vì sao |
|---|---|
| Một hạn mức cho cả tháng, không theo danh mục | Trả lời đúng câu hỏi chính bằng một con số. Theo danh mục đòi phải phân loại hết mọi giao dịch mới đúng; để sau v1 |
| Điều hướng bằng `#/...` | GitHub Pages không có rewrite: tải lại `/giao-dich` sẽ ra 404, còn `/#/giao-dich` thì không |
| Không có server | Không phải giữ dữ liệu tài chính của ai, không cần đăng nhập, không tốn tiền |
| Tự viết bộ đọc CSV | Mục tiêu là luyện tay; phạm vi nhỏ và có test |

Chọn A theo đề xuất bạn đã đồng ý. Muốn học backend thì B là bước sau: lõi tính toán không phụ thuộc trình duyệt nên dùng lại được.

**Công nghệ:** TypeScript, React, Vite, Dexie (IndexedDB), Zod (kiểm file sao lưu), Vitest, Playwright + axe, GitHub Pages.

**Cấu trúc:** `src/core/` là hàm thuần, không biết React hay trình duyệt. `src/db.ts` lưu trữ. `src/screens/` là giao diện. Giao diện gọi lõi, lõi không gọi ngược lại.

## Riêng tư

- Bản build có Content Security Policy chặn mọi kết nối ra ngoài (`connect-src 'none'`), có test canh.
- `.gitignore` chặn `*.csv`, `*.xls`, `*.xlsx`, file sao lưu; ngoại lệ duy nhất là dữ liệu giả trong `tests/fixtures/`.
- GitHub Pages dùng chung một origin cho mọi repo của bạn: trang khác trên cùng `<user>.github.io` đọc được dữ liệu này. Đừng đặt code của người khác ở đó, hoặc dùng tên miền riêng.

## Xong khi

Nhập được sao kê thật của bạn; nhập lại lần hai không thêm gì; đối soát báo khớp với số dư ngân hàng; xoá được cả lần nhập; xuất rồi nhập lại ra đúng dữ liệu cũ; CI xanh.
