# Hoàng Văn Thắng - Feature Engineer & QA

Onboarding, combo lịch dự phòng, danh sách mong muốn và bộ kiểm thử QA nằm trên nhánh `feat/phase2-feature-qa`. Các ca API và đổi lớp cần checkout tích hợp với `feat/phase2-backend`.

## 1. Scope

Owner #8, #9, #10, #12, #13, #16. Chịu trách nhiệm onboarding, combo import/export, API test và system test. Hỗ trợ retest #20 (Đức Anh là owner PDF). Xây combo editor/model mới theo contract v1; nếu cần API/DB mới, thống nhất với Giang trước. Đọc [INTEGRATION-CONTRACT.md](INTEGRATION-CONTRACT.md).

## 2. Tasks

### Nền tảng feature (bổ sung)

- Tạo combo editor tối thiểu cho courseCode, classCode, alternativeClassCodes; thêm/xóa/sửa, sao chép mã lớp và lưu localStorage. Tạo màn wishes demo nhập/xóa mã lớp mong muốn (localStorage); không tuyên bố có thuật toán matching Phase 1.
- Dùng schema v1 của contract, Zod và fixture tổng hợp. Tạo test Vitest/Playwright thực tế sau khi có baseline.

### #9 - Nội dung onboarding

- Viết 4-5 bước ngắn bằng tiếng Việt, bao quát lịch dự phòng, sao chép mã lớp, nguyện vọng và đổi lớp. Dùng nhân vật dẫn chuyện theo PDF hiện có, không tự thay branding.
- Nội dung nói đúng thao tác và tên nút hiện tại; phân biệt chức năng trước đăng ký và sau đăng ký.

### #10 - Onboarding lần đầu

- Tạo module/component riêng, lưu trạng thái đã xem/bỏ qua bằng `localStorage` theo convention repo; xử lý trường hợp storage không khả dụng mà không làm hỏng UI.
- Tự hiện lần đầu; có nút Tiếp, Bỏ qua và “Xem lại hướng dẫn” trên menu. Khi chạy lại, đi đúng trình tự và không làm mất dữ liệu người dùng.
- Dùng điểm neo UI đã thống nhất với Đức Anh; nếu mục tiêu chưa render, xử lý an toàn (chờ phù hợp hoặc bỏ qua bước), không highlight sai nút. Không sửa file trang chủ đồng thời với Đức Anh khi chưa phối hợp.
- Kiểm tra ở 375px: tooltip/overlay không tràn, không che thao tác tiếp theo, có thể đóng/bỏ qua.

### #12 - Xuất combo JSON

- Dùng model combo v1 mới và localStorage; thống nhất schema cùng #13.
- Nút “Tải combo” xuất `.json` gồm thông tin học phần, mã lớp, lớp thay thế và số phiên bản định dạng; dùng schema canonical v1.
- Ưu tiên export client-side nếu dữ liệu đã đầy đủ và không cần server. Không đưa token, contact, dữ liệu cá nhân hoặc internal state không cần thiết vào file.
- File xuất có thể nhập lại để phục hồi chính xác nội dung nghiệp vụ; gửi một file mẫu cho Giang dùng demo.

### #13 - Nhập combo JSON

- Nút “Nạp combo”, đọc file JSON, kiểm tra khả năng parse, version hỗ trợ, kiểu dữ liệu, trường bắt buộc và cấu trúc combo; không tin dữ liệu file tải lên.
- Chỉ cập nhật state sau khi toàn bộ file hợp lệ. File lỗi hoặc phiên bản không hỗ trợ trả thông báo tiếng Việt, giữ nguyên combo đang có. Không render raw HTML từ file.
- Dùng store/persistence mới của combo editor. Nếu cần ghi DB, phối hợp Giang để xác định API/authorization; không bypass server validation.
- Kiểm tra round-trip export -> import, file JSON lỗi, version sai, thiếu field, kiểu sai và file rỗng.

### #8 - API tests

- Viết test theo contract #1 và framework hiện có, có fixtures riêng cho A/B và outsider; chạy trên môi trường test an toàn, không mutate dữ liệu production thật.
- Kiểm thử A đồng ý, B đồng ý, một phía đồng ý không được thấy contact, hai phía đồng ý mới mở contact, từ chối, chốt giờ, invalid input, quyền truy cập.
- Thêm test retry/concurrent khi phù hợp khả năng test harness; xác minh reject là terminal và chốt giờ không thành công khi chưa đủ consent.
- Báo Giang lỗi có reproduction steps; không sửa test để hợp thức hóa hành vi sai nghiệp vụ.

### #16 - System test

- Đọc kịch bản phỏng vấn lần 2 hiện có, chạy đúng ba nhiệm vụ thực tế trên URL Vercel bằng desktop và mobile 375px. Không tự giả định nội dung ba nhiệm vụ khi chưa có kịch bản.
- Kiểm tra bổ sung: phân luồng trang chủ, onboarding first/replay/skip, import/export, matching hai tài khoản, contact visibility, chốt giờ và hướng dẫn QLĐT. Demo bằng tài khoản giả/test.
- Ghi bug vào cột vấn đề trên sheet và báo Messenger: ID, môi trường, bước tái hiện, expected/actual, bằng chứng, loại UI/API, owner và trạng thái. Lỗi UI gửi Đức Anh, API/DB gửi Giang.
- Retest trên bản đã redeploy và ghi rõ pass/fail. Gửi kết quả cho Đức Anh để cập nhật PDF/slide. Không tự đánh dấu pass nếu chưa chạy được kịch bản hoặc chưa có URL thật.

## 3. Deliverables / handoff

- Onboarding component + nội dung, combo export/import + JSON mẫu, API tests.
- Báo cáo system test và bug list, bằng chứng retest và các blocker còn lại. Chuyển JSON mẫu cho Giang, điểm tích hợp onboarding cho Đức Anh.

## 4. Acceptance checklist

- [x] Onboarding lần đầu, bỏ qua, chuyển bước và xem lại hoạt động. Điều khiển và thẻ được hướng dẫn đều hiển thị ở 375 px.
- [x] Export tạo file đúng version và cấu trúc combo. Import khôi phục đúng dữ liệu.
- [x] File sai giữ nguyên combo hiện có và hiện lỗi tiếng Việt.
- [x] API tests kiểm tra consent, từ chối, chốt giờ, xác thực và hiển thị liên hệ.
- [ ] Kịch bản phỏng vấn lần 2 chạy trên desktop/mobile URL thật, bug được phân loại và retest.
- [x] Build và các bộ test kỹ thuật đạt. Mẫu JSON và kết quả QA có trong repo.

## 5. Chạy kiểm thử và demo

- [File combo mẫu v1](combo-mau-v1.json) dùng dữ liệu giả. Nút **Nạp combo** kiểm tra file JSON UTF-8 tối đa 256 KB và thay combo sau khi toàn bộ dữ liệu hợp lệ. Nút **Tải combo** xuất cùng schema. Combo, mong muốn và trạng thái hướng dẫn được lưu riêng trong `localStorage`.
- Điểm gắn onboarding gồm `home-combo`, `class-code-copy`, `combo-transfer`, `wishes`, `home-swap` và nút `onboarding-replay`. Khi điểm gắn chưa hiện, bước đó vẫn giải thích thao tác và bảng hướng dẫn bỏ qua việc tô điểm gắn.
- Kiểm tra riêng nhánh tính năng bằng `npm ci`, `npm run lint`, `npm test`, `npm run build` và `npm run typecheck`.

Để kiểm thử hệ thống, chạy bản đã tích hợp hai nhánh, với API thật và PostgreSQL riêng cho QA. Migrate và seed DB bằng các lệnh trong `MVP-Phase2-docs/BACKEND-RUNBOOK.md` của nhánh backend. Chọn một trình duyệt Playwright đã cài hoặc chỉ định `CHROME_PATH`.

```sh
export PHASE2_QA_BASE_URL=http://127.0.0.1:3000
# Truyền PHASE2_QA_DATABASE_URL qua môi trường chạy, trỏ tới DB QA của URL trên.
npx playwright test --config playwright.qa.config.ts
```

Đối với Vercel Preview, đặt `PHASE2_QA_BASE_URL` thành origin của preview và cấp `PHASE2_QA_VERCEL_OIDC` từ phiên phát triển được dự án cho phép. Nếu phiên đó không có quyền truy cập, môi trường chạy có thể cung cấp `PHASE2_QA_VERCEL_BYPASS` tạm thời. Bộ test tạo ID match riêng, dọn đúng các ID này sau khi chạy và từ chối chạy trên domain demo production. Dùng `--project api` cho API HTTP hoặc `--project desktop --project mobile` cho hai kích thước trình duyệt.

## 6. Báo cáo QA ngày 08/12/2026

| Môi trường | Ca kiểm thử | Kết quả |
|---|---|---|
| Nhánh tính năng | Lint, TypeScript, Next build và Vitest | Đạt, 11 bài Vitest |
| Bản tích hợp, PostgreSQL cục bộ | Lint, TypeScript, Next build, Vitest, API HTTP, trình duyệt desktop và 375 px | Đạt, 15 bài Vitest, 14 bài QA và 2 bài Playwright hiện có |
| Vercel Preview, Neon riêng cho QA | Quyền A/B/outsider, input, consent, từ chối, chốt giờ và request đồng thời | Đạt, 4 bài API HTTP |
| Vercel Preview, Chrome desktop 1366 px và mobile 375 px | Onboarding và lỗi storage, combo và file sai, mong muốn, luồng hai tài khoản đến hướng dẫn QLĐT | Đạt, 5 kịch bản × 2 kích thước |
| Phỏng vấn lần 2 | Ba nhiệm vụ theo kịch bản gốc | Chờ kịch bản gốc. Repo hiện có bản nháp hướng dẫn frontend và slide. |

[Vercel Preview đã xác minh](https://itss2-phase2-bfrwqn7w7-hthanggg0221s-projects.vercel.app) yêu cầu tài khoản Vercel có quyền dự án. Preview kết nối Neon QA riêng với dữ liệu giả.

| ID | Môi trường và cách tái hiện | Mong đợi và thực tế | Owner và trạng thái |
|---|---|---|---|
| QA-01 | Preview, đăng nhập `demo-a`, mở `/swap/demo-match-003` đang **Đã đồng ý** | Đã sửa: UI có nút **Từ chối** trước khi chốt giờ; API giữ trạng thái terminal sau thao tác. E2E local desktop/375 px đã pass. Cần retest trên preview mới. | Đức Anh, #17. Fixed in `main`; chờ redeploy/retest URL thật. |
| QA-02 | Preview đầu tiên, mở trang chủ lần đầu ở 375 px | Thẻ **Lịch dự phòng** cần nằm phía trên bảng hướng dẫn. Bảng ban đầu che nội dung thẻ khi trang đã cuộn tới cuối. Bản sửa chừa vùng cuộn khi bảng mở. | Thắng, #10. Retest đạt ở desktop và 375 px trên preview cuối. |

Tài liệu PDF và nhân vật dẫn chuyện gốc chưa có trong repo. Hướng dẫn hiện dùng thương hiệu Class Swap MVP sẵn có và năm bước tiếng Việt.
