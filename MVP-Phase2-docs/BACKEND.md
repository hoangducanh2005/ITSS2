# Nguyễn Thái Giang - Backend & DevOps Engineer

> **Greenfield:** Repo chỉ có docs. Đọc [BOOTSTRAP.md](BOOTSTRAP.md) trước. Được phép tạo source mới theo stack và ownership chung; các tham chiếu tới code cũ chỉ áp dụng nếu code đó thật sự tồn tại. Không dừng vì thiếu project manifest. Không tự scaffold project riêng.


## 1. Scope

Owner #1, #2, #3, #4, #14, #15, #18. Chịu trách nhiệm contract, database, server-side state transitions, authorization, demo, Vercel và Neon. Nếu combo cần server-side support, phối hợp với Thắng thay vì chuyển ownership feature. Đọc [INTEGRATION-CONTRACT.md](INTEGRATION-CONTRACT.md).

## 2. Tasks

### Nền tảng server (bổ sung)

- Sau khi nhận baseline, tạo users, courses/classes fixture, swap_matches, session demo có kiểm chứng phía server, seed và API list/detail. Dùng synthetic data; không phụ thuộc tài khoản QLĐT thật.
- Tạo PostgreSQL runtime với Drizzle/Neon; cung cấp migration dialect SQLite và D1 theo sheet, ghi rõ môi trường đã test. Không tự claim hỗ trợ 3 runtime.

### #1 - API Contract

- Dùng contract greenfield đã đề xuất trong INTEGRATION-CONTRACT.md; xác nhận hoặc điều chỉnh cùng nhóm trước khi tích hợp.
- Công bố endpoint, method, request, response, trạng thái, quyền gọi, lỗi tiếng Việt và ví dụ mock cho Đức Anh/Thắng. Phải có đường lấy trạng thái (tái sử dụng endpoint GET hiện hữu nếu có), đồng ý, từ chối, chốt giờ; quy tắc trả contact.
- Thống nhất canonical match ID, actor A/B, cách tính UI state, timezone, error codes, hành vi duplicate/conflict. Ghi contract đã thống nhất vào repo; mọi thay đổi báo cả nhóm.

### #2 - DB migration

- Tạo hoặc mở rộng bảng `swap_matches` theo sheet và schema hiện hữu. Bảo đảm lưu được ID hai bên, xác nhận từng người, trạng thái match, thời gian đổi, thời điểm cập nhật; dùng foreign key/constraint phù hợp khả năng DB.
- Không chỉ lưu một status nếu không thể khôi phục được ai đã đồng ý. Không sao chép contact vào bảng match khi có thể đọc qua quan hệ user với kiểm tra quyền.
- Migration cho SQLite, Cloudflare D1 và PostgreSQL/Neon theo yêu cầu sheet. Kiểm tra dialect, transaction/conditional update và migration runner thực tế; không giả định cùng một câu SQL chạy trên mọi DB.
- Migration không được phá dữ liệu hiện có; không tự reset DB thật. Kiểm tra migration trên môi trường an toàn trước khi chạy production.

### #3 - API đồng ý/từ chối

- Xác thực actor từ session/token server, không tin user ID do client gửi. Chỉ A/B của match được truy cập hoặc thao tác.
- Đồng ý lưu xác nhận của actor; hai người đồng ý mới mở khóa contact. Từ chối hợp lệ chuyển match sang trạng thái kết thúc, không được hồi sinh bởi request đồng ý/chốt giờ.
- Dùng transaction hoặc atomic conditional update phù hợp từng DB để xử lý request đồng thời. Retry/duplicate không tạo trạng thái mâu thuẫn, không nhân bản match.
- Trả state mới nhất và lỗi nghiệp vụ rõ ràng theo contract.

### #4 - API chốt giờ và contact

- Chỉ cho actor hợp lệ chốt giờ khi đủ hai đồng ý. Validate input và timezone; lưu thời gian chuẩn hóa, trả giá trị để UI hiển thị.
- Không tự động hủy/đăng ký trên QLĐT. Sau khi chốt, trả trạng thái đã chốt giờ; quy tắc chốt lại/hủy sau chốt phải được nhóm thống nhất, mặc định đề xuất khóa cho MVP nếu chưa có yêu cầu khác.
- Contact chỉ được server trả cho A/B khi đủ hai đồng ý và match không bị từ chối. Áp dụng cho tất cả endpoint/list/detail/mutation liên quan, tránh rò rỉ qua nested data, error, cache hoặc log.
- Khi request chốt giờ cạnh tranh hoặc đến khi state không còn hợp lệ, đảm bảo update nguyên tử và trả conflict/response đã thống nhất.

### #14 - Demo data

- Tạo dữ liệu giả cho bốn trạng thái UI, bao gồm đủ dữ liệu cho hai vai trò A/B. Có thể thêm case từ chối để kiểm thử.
- Phối hợp Thắng chuẩn bị một file combo JSON mẫu đúng schema/version. Demo không chứa thông tin cá nhân thật.
- Seed theo script mới có tài liệu, không trùng lặp khi chạy lại, không ghi đè hồ sơ người dùng thật.

### #15 - Deploy Vercel

- Kiểm tra build, test, environment variables, kết nối Neon và migration trên nhánh đã tích hợp. Dùng migration runner đã triển khai; xác minh bảng mới được tạo thành công.
- Không đưa secrets vào Git hoặc tài liệu. Kiểm tra endpoint và dữ liệu demo trên URL thật, gửi URL cho nhóm để #16 chạy.
- Xác minh cấu hình production không dùng mock/local DB ngoài chủ đích. Nếu một môi trường DB chưa kiểm tra được, báo rõ giới hạn thay vì xác nhận đã đạt.

### #18 - Fix API và redeploy

- Xử lý bug server/DB từ QA, bổ sung test hồi quy tương ứng; phối hợp Đức Anh khi cần thay contract.
- Redeploy bản fix đã tích hợp cả UI liên quan, xác minh API, migration và link thật, báo Thắng retest.

## 3. Deliverables / handoff

- API contract đã chốt, migration + backend code, demo seed và URL Vercel đã kiểm tra.
- Hướng dẫn chạy test/migration dựa trên lệnh thực tế repo, thông báo thay đổi API, danh sách bug đã fix. Không gửi credentials qua chat/PR.

## 4. Acceptance checklist

- [ ] Actor A/B và outsider được phân quyền đúng cho mọi thao tác.
- [ ] Xác nhận độc lập, hai phía đồng ý, từ chối terminal, chốt giờ và invalid input hoạt động đúng.
- [ ] Contact bị ẩn server-side trước khi đủ đồng ý, không rò rỉ khi outsider truy cập.
- [ ] Concurrent/duplicate requests không làm sai state hoặc ghi đè giờ ngoài quy tắc.
- [ ] Migration đã kiểm tra trên các DB được yêu cầu hoặc ghi rõ blocker còn lại.
- [ ] Demo hợp lệ, build/test đạt, Vercel + Neon hoạt động, không chứa secrets.
