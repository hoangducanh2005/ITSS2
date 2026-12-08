# MVP Phase 2 - Work allocation

> **Greenfield:** Repo chỉ có docs. Đọc [BOOTSTRAP.md](BOOTSTRAP.md) trước. Được phép tạo source mới theo stack và ownership chung; các tham chiếu tới code cũ chỉ áp dụng nếu code đó thật sự tồn tại. Không dừng vì thiếu project manifest. Không tự scaffold project riêng.


## 1. Objective

Hoàn thiện các chức năng Phase 2 của hệ thống hỗ trợ đăng ký và đổi lớp học: xác nhận đổi lớp hai phía, hướng dẫn lần đầu, cải thiện trang chủ, nhập/xuất lịch dự phòng, kiểm thử và triển khai môi trường thật.

Nguồn yêu cầu: [MVP(Phase2)開発進捗管理シート - B](https://docs.google.com/spreadsheets/d/1YCbmq22dFSBpI9ec94-ILBrHQbHmhF7HiPVmXbntNvo/edit?gid=1705377566). Tài liệu này là kế hoạch triển khai đề xuất, không xác nhận trạng thái thực tế của source code. Không thay đổi Google Sheet.

## 2. Ownership

| Thành viên | Vai trò | Task | Tài liệu |
|---|---|---|---|
| Hoàng Đức Anh | Frontend | #5, #6, #7, #11, #17, #19, #20 | [FRONTEND.md](FRONTEND.md) |
| Nguyễn Thái Giang | Backend & DevOps | #1, #2, #3, #4, #14, #15, #18 | [BACKEND.md](BACKEND.md) |
| Hoàng Văn Thắng | Feature & QA | #8, #9, #10, #12, #13, #16 | [FEATURE-QA.md](FEATURE-QA.md) |

Chuyển #12 và #13 từ Giang sang Thắng để xử lý import/export combo như một feature độc lập, ưu tiên client-side với model combo mới. Nếu cần thay đổi DB/API, Giang chịu trách nhiệm phần server và Thắng giữ ownership tính năng. Chuyển #20 từ Thắng sang Đức Anh để thống nhất ảnh chụp UI, slide và PDF. Thắng cung cấp kết quả QA để Đức Anh xác nhận trước khi cập nhật PDF. Các task còn lại giữ nguyên chủ sở hữu.

## 3. Full task register

Ngoài 20 task gốc: Đức Anh sở hữu bootstrap và shell/matching list; Giang sở hữu DB/auth/fixtures nền tảng; Thắng sở hữu combo editor, copy code và wishes demo. Đây là các công việc bổ sung vì không có Phase 1 source; không khẳng định thay thế toàn bộ Phase 1.

| ID | Công việc | Owner | Dependency chính |
|---|---|---|---|
| #1 | Thống nhất API contract | Giang | Chốt contract greenfield |
| #2 | DB lưu trạng thái matching | Giang | #1, schema mới |
| #3 | API đồng ý/từ chối | Giang | #1, #2 |
| #4 | API chốt giờ/mở liên hệ | Giang | #1, #2, #3 |
| #5 | Matching UI với mock | Đức Anh | #1 (có thể dựng layout trước) |
| #6 | Kết nối UI với API | Đức Anh | #3, #4, #5 |
| #7 | Chọn giờ và hướng dẫn đổi lớp | Đức Anh | #1, #4; UI có thể dùng mock |
| #8 | Test API | Thắng | #1; chạy thật khi #3, #4 sẵn sàng |
| #9 | Nội dung onboarding | Thắng | PDF/kịch bản hiện có |
| #10 | Onboarding lần đầu | Thắng | #9, điểm neo UI của #11 |
| #11 | Cải thiện trang chủ | Đức Anh | Bootstrap, route mới |
| #12 | Xuất combo JSON | Thắng | Schema combo mới |
| #13 | Nhập combo JSON | Thắng | Schema chung với #12 |
| #14 | Dữ liệu demo | Giang | #2, #3, #4 và mẫu JSON từ Thắng |
| #15 | Deploy Vercel/Neon | Giang | Tích hợp các feature, migration |
| #16 | System test trên môi trường thật | Thắng | #15 |
| #17 | Fix UI | Đức Anh | Bug từ #16 |
| #18 | Fix API và redeploy | Giang | Bug từ #16, #17 nếu có |
| #19 | Cập nhật slide | Đức Anh | UI ổn định sau fix |
| #20 | Retest bug + cập nhật PDF | Đức Anh | #17, #18, kết quả QA của Thắng |

## 4. Workflow

1. Đức Anh thực hiện bootstrap chung theo BOOTSTRAP.md, commit và đưa baseline vào main qua workflow nhóm; mọi người tạo nhánh feature từ baseline. Cả nhóm đọc contract và tài liệu riêng.
2. Giang chốt API contract với Đức Anh và Thắng. Đức Anh đồng thời chốt điểm neo onboarding trên trang chủ với Thắng. Thắng dùng schema combo v1 và xây editor tối thiểu.
3. Code song song: Đức Anh dùng mock khớp contract; Giang làm migration và API; Thắng viết test theo contract, onboarding và JSON feature. Không cần đợi mọi nhánh hoàn tất để bắt đầu.
4. Tích hợp từng PR nhỏ, review các thay đổi dùng chung. Frontend chuyển sang API thật, test API thật, chạy build/test trước khi merge vào nhánh tích hợp của repo.
5. Giang deploy; Thắng kiểm thử trên URL thật ở desktop và mobile 375px. Mỗi bug có owner rõ ràng; Đức Anh sửa UI, Giang sửa API/DB và deploy lại. Thắng retest; Đức Anh cập nhật slide/PDF sau khi giao diện ổn định.

## 5. Git collaboration

- Tuân theo workflow và branch protection hiện có. Nếu chưa có quy ước, dùng ba nhánh đề xuất `feat/phase2-frontend`, `feat/phase2-backend`, `feat/phase2-feature-qa` và PR vào nhánh tích hợp được nhóm thống nhất.
- Đức Anh sở hữu trang chủ/matching UI, API client và UI dùng chung bị ảnh hưởng. Giang sở hữu server routes, DB, migration, cấu hình deploy. Thắng sở hữu onboarding module, combo import/export và test. Khi cần sửa file do người khác sở hữu, phối hợp trước để tránh ghi đè.
- Onboarding nên tích hợp qua component riêng và các điểm neo ổn định, hạn chế sửa cùng file trang chủ. Mọi thay đổi contract phải thông báo cho hai người còn lại và cập nhật tài liệu/test/mock đồng bộ.
- Không commit secrets, dữ liệu cá nhân thật, credentials, file build hoặc migration chưa kiểm tra. Không force-push nhánh chung.

## 6. Definition of Done

- [ ] Matching có đủ 4 trạng thái theo sheet và trạng thái từ chối được xử lý an toàn.
- [ ] Người ngoài match không thể thao tác; thông tin liên hệ không xuất hiện trong bất kỳ response nào khi chưa đủ hai đồng ý.
- [ ] Chốt giờ thành công, có hướng dẫn thao tác trên QLĐT; không tự động hủy/đăng ký lớp.
- [ ] Trang chủ thể hiện rõ trước/sau đăng ký; onboarding lần đầu, bỏ qua và xem lại hoạt động.
- [ ] Combo xuất/nhập JSON đúng schema/version; file sai không phá dữ liệu hiện tại.
- [ ] Migration được kiểm tra cho các môi trường yêu cầu trong sheet; build và test liên quan chạy thành công.
- [ ] URL Vercel hoạt động với DB Neon, demo có dữ liệu giả đủ kịch bản.
- [ ] Chạy kịch bản phỏng vấn lần 2 trên desktop/mobile 375px, retest lỗi đã sửa.
- [ ] Slide/PDF cập nhật ảnh thật sau khi fix; không dùng thông tin cá nhân thật.
- [ ] Cập nhật tiến độ, vấn đề, hướng xử lý trên sheet và báo nhóm Messenger.

Không đánh dấu hoàn thành nếu mới chỉ có mock, chưa kiểm tra API thật hoặc chưa xác nhận luồng liên quan. Các lỗi chặn luồng chính, rò rỉ dữ liệu, migration/deploy và mất dữ liệu phải được xử lý trước khi coi MVP sẵn sàng.
