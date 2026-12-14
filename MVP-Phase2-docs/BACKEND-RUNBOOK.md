# Backend và DevOps Phase 2

Demo Vercel dùng Neon riêng tại [itss2-phase2.vercel.app](https://itss2-phase2.vercel.app). Mở trang tổng quan và chọn một trong ba tài khoản demo để bắt đầu.

## Chạy với PostgreSQL

Yêu cầu Node.js 24 và một database PostgreSQL dành riêng cho Phase 2. Sao chép `.env.example` thành `.env.local`, điền `DATABASE_URL`, đặt `DEMO_MODE=true` và giữ `NEXT_PUBLIC_USE_MOCK_API=false`. Tạo giá trị ngẫu nhiên cho `SESSION_SECRET` trên máy của bạn.

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
npm ci
npm run db:migrate
npm run db:seed
npm run dev
```

Mở `/`, chọn tài khoản demo rồi vào mục Đổi lớp. Migration Drizzle nằm trong `migrations/postgres/`. Chạy `npm run db:generate -- --name <ten>` sau khi sửa schema và kiểm tra SQL sinh ra. Với Neon, dùng URL qua pooler cho `DATABASE_URL` và URL trực tiếp cho `DATABASE_URL_UNPOOLED`. Runner migration dùng khóa PostgreSQL để tuần tự hóa các lần chạy vào cùng DB.

`db:seed` yêu cầu `DEMO_MODE=true`. Seed dùng transaction, kiểm tra phần đánh dấu tài khoản demo và bỏ qua ID đã có, kể cả match đã bị thay đổi khi demo. Các danh tính mẫu và địa chỉ `example.test` đều là dữ liệu giả. Chuẩn bị DB demo mới nếu cần chạy lại kịch bản từ đầu.

| Match | Trạng thái ban đầu |
|---|---|
| `demo-match-001` | A và B đang chờ xác nhận |
| `demo-match-002` | A đã xác nhận, B đang chờ |
| `demo-match-003` | Cả hai đã xác nhận |
| `demo-match-004` | Đã chốt giờ |
| `demo-match-005` | Đã từ chối sau khi cả hai từng xác nhận |

Tài khoản `demo-outsider` có danh sách rỗng. File combo mẫu ở [`src/fixtures/demo-combo-v1.json`](../src/fixtures/demo-combo-v1.json).

## SQLite và Cloudflare D1

Hai thư mục `migrations/sqlite/` và `migrations/d1/` cung cấp baseline SQL riêng. Trong hai dialect này, consent là `0` hoặc `1`, còn thời gian dùng chuỗi ISO UTC. API chạy trên PostgreSQL.

```sh
npm run db:migrate:sqlite -- ./phase2.sqlite
```

D1 yêu cầu file cấu hình Wrangler với `d1_databases`, binding trỏ vào database dành cho Phase 2 và `migrations_dir` trỏ vào `migrations/d1` tính từ file cấu hình. Dùng cùng một binding cho hai lệnh kiểm tra cục bộ.

```sh
npx wrangler@4.171.1 d1 migrations apply DB --local --config <wrangler-config>
npx wrangler@4.171.1 d1 migrations list DB --local --config <wrangler-config>
```

Tham khảo [lệnh Wrangler cho D1](https://developers.cloudflare.com/d1/wrangler-commands/).

## Kiểm thử

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

Để chạy bốn bài test tích hợp backend, đặt `PHASE2_TEST_DATABASE_URL` tới PostgreSQL cục bộ đã migrate và seed, rồi chạy `npm test`. Các bài test gọi handler và ghi vào match tạm riêng. Để chạy luồng trình duyệt với API thật, dùng một DB demo mới, đặt `DEMO_MODE=true`, cấu hình `DATABASE_URL` và `SESSION_SECRET`, cài Chromium bằng `npx playwright install chromium` hoặc chỉ định Chrome đã cài qua `CHROME_PATH`, rồi chạy `npm run test:e2e`. Bài test trình duyệt đổi trạng thái của `demo-match-001`.

## Triển khai demo Vercel

Liên kết repo với dự án Vercel dành cho Phase 2, đặt Node.js 24 và kết nối database Neon riêng cho demo. Đặt `DEMO_MODE=true`, `NEXT_PUBLIC_USE_MOCK_API=false` và khai báo `SESSION_SECRET` dạng Secret. Các tài khoản demo có thể được bất kỳ khách truy cập nào chọn, cùng thao tác trên dữ liệu giả dùng chung. Dùng deployment protection khi cần giới hạn người tham gia và tắt `DEMO_MODE` ở môi trường dùng dữ liệu thật.

Chạy migration và seed đúng Neon database của môi trường đích trước khi deploy. Với kết nối Neon Marketplace trên Vercel, có thể truyền cấu hình trực tiếp vào hai lệnh sau.

```sh
npx vercel env run -e production -- npm run db:migrate
npx vercel env run -e production -- npm run db:seed
npx vercel deploy --prod --skip-domain
npx vercel inspect <deployment-url>
npx vercel promote <deployment-url>
```

Sau khi deploy, kiểm tra cookie trên HTTPS, list/detail cho A, B và outsider, quy tắc mở liên hệ theo consent và hướng dẫn QLĐT trên match đã chốt. Chạy bài kiểm thử có ghi trên database QA riêng. Xem [API contract](INTEGRATION-CONTRACT.md) cho status code và payload.

## Kết quả xác minh ngày 08/12/2026

- `lint`, `typecheck`, `build`, sáu bài Vitest và hai bài Playwright dùng API/PostgreSQL thật đều đạt.
- PostgreSQL 18 cục bộ chạy migration và seed lặp lại thành công. SQLite xác minh khóa ngoại, ràng buộc trạng thái và rollback. D1 chạy qua Wrangler local và kiểm tra khóa ngoại. D1 từ xa chưa được kiểm tra.
- Project Vercel `itss2-phase2` kết nối Neon Free ở Singapore và dùng dữ liệu giả. URL demo qua 15 yêu cầu kiểm tra API và ba lượt kiểm tra Chrome ở desktop 1366 px hoặc mobile 375 px. Trên Neon, kiểm tra thêm xác nhận đồng thời, hai yêu cầu chốt giờ cạnh tranh và từ chối terminal. Hai match tạm của lượt kiểm tra ghi đã được dọn.
- Cấu hình `sslmode=verify-full` cho URL Neon dùng mặc định `sslmode=require` để giữ xác minh chứng chỉ và hostname. Sau khi triển khai bản sửa, các kiểm tra API và ghi Neon đều đạt. Truy vấn log mức lỗi của bản deploy mới trả về 0 bản ghi tại thời điểm kiểm tra.
- API và màn chi tiết cho phép từ chối khi đã đủ hai xác nhận nhưng chưa chốt giờ. Regression E2E cho trạng thái **Đã đồng ý** đã được thêm; cần chạy lại trên URL deploy mới sau khi migration/seed và deployment hoàn tất.
