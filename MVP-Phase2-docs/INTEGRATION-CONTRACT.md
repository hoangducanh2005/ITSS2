# Shared integration contract - MVP Phase 2

## 1. Status and ground rules

Contract v1 được triển khai ở `src/app/api/` và dùng schema chung tại `src/lib/contracts/`. Hướng dẫn chạy migration, seed và kiểm thử nằm ở [BACKEND-RUNBOOK.md](BACKEND-RUNBOOK.md).

## 2. Matching state model

Trạng thái UI phụ thuộc vào người đang đăng nhập. Backend phải lưu hoặc suy ra consent của A và B độc lập, trạng thái từ chối và giờ đã chốt.

| Điều kiện | UI cho actor | Hành động API được phép |
|---|---|---|
| Actor chưa đồng ý, match vẫn mở | Chờ bạn đồng ý | Đồng ý / Từ chối |
| Actor đã đồng ý, người kia chưa | Chờ đối phương | Chờ / Từ chối |
| Hai bên đã đồng ý, chưa chốt giờ | Đã đồng ý | Xem liên hệ / Chốt giờ / Từ chối |
| Hai bên đã đồng ý, đã chốt giờ | Đã chốt giờ | Xem liên hệ, thời gian, hướng dẫn QLĐT |
| Match đã từ chối | Đã từ chối | Không đồng ý/chốt giờ, không trả liên hệ |

Bốn trạng thái đầu mô tả luồng UI theo actor. Backend áp dụng chính sách mặc định của kế hoạch Phase 2. Cả hai actor có thể từ chối trước khi chốt giờ. Một trong hai actor được chốt khi đã đủ consent. Sau khi chốt hoặc từ chối, trạng thái được khóa.

## 3. API contract v1 (greenfield baseline)

JSON API dưới `/api`. Phiên demo dùng cookie ký có hạn tám giờ, `HttpOnly`, `SameSite=Lax` và `Secure` trên HTTPS. Các mutation yêu cầu header `Origin` trùng origin của ứng dụng. Mỗi response dùng `Cache-Control: private, no-store`.

- `POST /api/demo/session` nhận `{ "demoUserId": "demo-a" }`, trả `{ "user": { "id": "demo-a", "displayName": "Người dùng A (demo)", "role": "A" } }` và đặt cookie. Danh sách tài khoản gồm `demo-a`, `demo-b` và `demo-outsider`. `DEMO_MODE=true` và tài khoản có cờ `is_demo` là điều kiện cấp phiên.
- `GET /api/session` trả cùng shape `{user}` cho phiên hiện tại hoặc 401. `DELETE /api/session` xóa cookie và trả `{ "data": null }`. Cookie demo mất hiệu lực với API khi tắt `DEMO_MODE`.

- `GET /api/swaps` → `{data: MatchView[]}` filtered to current actor.
- `GET /api/swaps/:id` → `{data: MatchView}`.
- `POST /api/swaps/:id/accept` and `/reject` → `{data: MatchView}`; empty body or `{}`.
- `POST /api/swaps/:id/schedule` body `{ "scheduledAt": "2026-12-09T09:00:00+07:00" }` (ISO 8601 with offset, valid future time at request). Response `{data: MatchView}`.
- `MatchView`: `matchId: string`, `myConsent: boolean`, `otherConsent: boolean`, `status: PENDING | ACCEPTED | REJECTED | SCHEDULED`, `scheduledAt: string | null`, `myRole: A | B`, `courseCode: string`, `classCode: string`, optional `contact: {channel: string, value: string}` only for authorized participants with both consents and nonrejected status. Match detail may add agreed fields without leaking contact.
- Error shape `{error:{code:string,message:string}}`. 401 `UNAUTHENTICATED`, 403 `INVALID_ORIGIN`, 404 `MATCH_NOT_FOUND` cho ID thiếu hoặc actor ngoài match, 404 `DEMO_DISABLED` khi gọi login lúc tắt demo, 400 `INVALID_INPUT`, 409 `INVALID_STATE`, 500 `INTERNAL_ERROR`. Thông báo bằng tiếng Việt.
- `matchId` là chuỗi định danh bất biến. `A`/`B` của match được xác định từ ID người tham gia trong DB. Hai consent chuyển match sang `ACCEPTED`. Gửi lại `accept` ở `PENDING`/`ACCEPTED`, `reject` ở `REJECTED`, hoặc `schedule` với cùng thời điểm ở `SCHEDULED` trả state hiện tại. Các mutation còn lại trên match đã từ chối/chốt giờ trả 409. PostgreSQL khóa hàng trong transaction để tuần tự hóa các yêu cầu ghi vào cùng match. API trả `scheduledAt` dưới dạng ISO 8601 UTC. Giao diện hiển thị giờ `Asia/Ho_Chi_Minh`.

These concrete paths and shapes are the implementation default; changes require shared contract update, not separate competing definitions.

### Operation summary

| Operation | Method | Request tối thiểu | Response |
|---|---|---|---|
| Lấy match | GET | match ID, actor từ auth | Match state theo actor, contact nếu đủ quyền |
| Đồng ý | POST | match ID | State mới nhất |
| Từ chối | POST | match ID | State kết thúc |
| Chốt giờ | POST | match ID, thời điểm hợp lệ | State, thời gian đã chốt |

Giang triển khai các URL, payload, response envelope, enum và error format v1 ở trên. Đức Anh dùng đúng contract cho mock/API client; Thắng dùng cùng contract cho test. Không gửi actor ID để thay thế việc xác thực bằng session/token.

Ví dụ response chi tiết khi A đã đồng ý và B còn chờ:

```json
{
  "data": {
    "matchId": "demo-match-001",
    "myConsent": true,
    "otherConsent": false,
    "status": "PENDING",
    "scheduledAt": null,
    "myRole": "A",
    "courseCode": "DEMO101",
    "classCode": "DEMO-01"
  }
}
```

Khi chưa đủ hai đồng ý, không có dữ liệu contact trong response. Khi đủ điều kiện, server chỉ trả trường liên hệ được phép cho actor A/B. Thống nhất timezone và định dạng thời gian; đề xuất ISO 8601 có offset, UI hiển thị theo giờ Việt Nam.

Error cases cần có: chưa đăng nhập, không có quyền/không tìm thấy match (theo chính sách chống dò ID của repo), input sai, trạng thái không cho thao tác, version/state conflict nếu có, lỗi hệ thống. Thông báo UI/API nghiệp vụ bằng tiếng Việt, không lộ chi tiết nội bộ. Status HTTP và error codes theo v1 ở trên.

## 4. Combo import/export contract

Thắng sở hữu schema combo v1 mới và localStorage; thống nhất với Giang nếu phát sinh persistence phía server. Yêu cầu tối thiểu từ sheet: version, học phần, mã lớp, lớp thay thế. Schema v1 mặc định:

```json
{
  "version": 1,
  "courses": [
    {
      "courseCode": "DEMO101",
      "classCode": "DEMO-01",
      "alternativeClassCodes": ["DEMO-02"]
    }
  ]
}
```

Version là số nguyên 1; courses là mảng; courseCode/classCode là chuỗi không rỗng, alternativeClassCodes là mảng chuỗi không rỗng về giá trị từng phần tử (mảng có thể rỗng). Validate Zod; giới hạn kích thước file phù hợp. Export/import phải round-trip không mất dữ liệu. Validate toàn bộ trước khi cập nhật state. Không lưu thông tin nhạy cảm không cần thiết vào file.

## 5. Integration checks

| Case | Expected |
|---|---|
| A/B chưa xác nhận | UI đúng theo actor, không có contact |
| A đồng ý, B chưa | A chờ đối phương, B chờ bạn đồng ý, không có contact |
| A và B đồng ý | Hai bên thấy trạng thái đồng ý, contact được phép |
| Outsider truy cập/mutation | Server từ chối, không lộ dữ liệu |
| Từ chối rồi đồng ý/chốt giờ | Server không cho chuyển state trái quy tắc |
| Chốt giờ khi chưa đủ consent | Thất bại, DB không đổi |
| Chốt giờ hợp lệ | Lưu đúng giờ, hiện hướng dẫn QLĐT, không tự đổi lớp |
| Requests đồng thời/duplicate | State hợp lệ, không mất consent, không ghi đè bất hợp lệ |
| JSON export/import | Phục hồi đúng combo |
| JSON lỗi/version sai | Lỗi tiếng Việt, không mất combo hiện tại |
| Onboarding trên 375px | Không tràn hoặc che nút, skip/replay hoạt động |

## 6. Bug report template

```text
Bug ID:
Environment / build:
Type: UI / API / DB / Deployment
Task ID:
Steps to reproduce:
Expected:
Actual:
Evidence (sanitized):
Owner:
Status: Open / Fixed / Retest passed / Retest failed
```

Bug UI -> Đức Anh; API/DB/deploy -> Giang; onboarding/combo -> Thắng. Thắng retest và cung cấp kết quả; cập nhật sheet/Messenger theo quy tắc nhóm.
