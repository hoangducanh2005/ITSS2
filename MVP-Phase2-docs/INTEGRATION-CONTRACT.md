# Shared integration contract - MVP Phase 2

> **Greenfield:** Repo chỉ có docs. Đọc [BOOTSTRAP.md](BOOTSTRAP.md) trước. Được phép tạo source mới theo stack và ownership chung; các tham chiếu tới code cũ chỉ áp dụng nếu code đó thật sự tồn tại. Không dừng vì thiếu project manifest. Không tự scaffold project riêng.


## 1. Status and ground rules

Đây là khung thống nhất nghiệp vụ để phát triển song song, không phải tài liệu API đã xác nhận từ source code. Giang chịu trách nhiệm #1: xác nhận baseline cụ thể bên dưới và công bố mọi thay đổi cho cả nhóm. Repo chưa có API; đây là contract greenfield đề xuất đủ để bắt đầu code.

## 2. Matching state model

Trạng thái UI phụ thuộc vào người đang đăng nhập. Backend phải lưu hoặc suy ra consent của A và B độc lập, trạng thái từ chối và giờ đã chốt.

| Điều kiện | UI cho actor | Hành động |
|---|---|---|
| Actor chưa đồng ý, match vẫn mở | Chờ bạn đồng ý | Đồng ý / Từ chối |
| Actor đã đồng ý, người kia chưa | Chờ đối phương | Chờ; quyền từ chối sau khi đồng ý cần được contract chốt |
| Hai bên đã đồng ý, chưa chốt giờ | Đã đồng ý | Xem liên hệ; chọn/chốt giờ theo quyền đã thống nhất |
| Hai bên đã đồng ý, đã chốt giờ | Đã chốt giờ | Xem liên hệ, thời gian, hướng dẫn QLĐT |
| Match đã từ chối | Đã từ chối | Không đồng ý/chốt giờ, không trả liên hệ |

Bốn trạng thái đầu là yêu cầu UI trong sheet. Trạng thái từ chối là trường hợp nghiệp vụ bổ sung bắt buộc xử lý vì sheet có API từ chối và cấm đổi trạng thái sau đó. Chính sách từ chối sau consent, ai được chốt giờ và có chốt lại hay không cần chốt rõ trong #1; đề xuất giữ đơn giản: cả hai actor có thể từ chối trước khi chốt, một trong hai actor được chốt sau khi đủ consent, trạng thái đã chốt khóa chỉnh sửa. Đây là đề xuất cần nhóm xác nhận, không phải yêu cầu đã được duyệt.

## 3. API contract v1 (greenfield baseline)

JSON API under `/api`. Shared TypeScript/Zod schemas in `src/lib/contracts/`. Auth: signed expiring HttpOnly session cookie, verified server-side; demo login accepts only allowlisted seeded demo identity when `DEMO_MODE` enabled, never production identities. Set Secure in HTTPS, SameSite=Lax, and validate origin for mutations. `GET /api/session` returns current synthetic user or 401; `POST /api/demo/session` accepts `{ "demoUserId": "demo-a" }`, sets cookie; `DELETE /api/session` clears cookie. Giang owns signing and verification. Do not expose signing secrets or accept actor in match mutation bodies.

- `GET /api/swaps` → `{data: MatchView[]}` filtered to current actor.
- `GET /api/swaps/:id` → `{data: MatchView}`.
- `POST /api/swaps/:id/accept` and `/reject` → `{data: MatchView}`; empty body or `{}`.
- `POST /api/swaps/:id/schedule` body `{ "scheduledAt": "2026-12-09T09:00:00+07:00" }` (ISO 8601 with offset, valid future time at request). Response `{data: MatchView}`.
- `MatchView`: `matchId: string`, `myConsent: boolean`, `otherConsent: boolean`, `status: PENDING | ACCEPTED | REJECTED | SCHEDULED`, `scheduledAt: string | null`, `myRole: A | B`, `courseCode: string`, `classCode: string`, optional `contact: {channel: string, value: string}` only for authorized participants with both consents and nonrejected status. Match detail may add agreed fields without leaking contact.
- Error shape `{error:{code:string,message:string}}`. 401 `UNAUTHENTICATED`; 404 `MATCH_NOT_FOUND` for absent/outsider; 400 `INVALID_INPUT`; 409 `INVALID_STATE` for disallowed transitions; 500 `INTERNAL_ERROR`. Vietnamese user-facing messages, no stack traces. No contact in error payloads.
- State policy: consent is per actor. Both actors can reject before schedule; rejected terminal. Both consents → ACCEPTED; either participant can schedule once; SCHEDULED terminal (same-time retry may return existing state; conflicting schedule returns 409). Repeated accept while pending/accepted is idempotent; reject retry returns same rejected state. Other terminal mutations return 409. Atomic updates prevent lost consent/races. `scheduledAt` stored as UTC, displayed Asia/Ho_Chi_Minh. Actor-specific label follows section 2.

These concrete paths and shapes are the implementation default; changes require shared contract update, not separate competing definitions.

### Operation summary

| Operation | Method đề xuất | Request tối thiểu | Response |
|---|---|---|---|
| Lấy match | GET | match ID, actor từ auth | Match state theo actor, contact nếu đủ quyền |
| Đồng ý | POST | match ID | State mới nhất |
| Từ chối | POST | match ID | State kết thúc |
| Chốt giờ | POST | match ID, thời điểm hợp lệ | State, thời gian đã chốt |

Giang triển khai các URL, payload, response envelope, enum và error format v1 ở trên. Đức Anh dùng đúng contract cho mock/API client; Thắng dùng cùng contract cho test. Không gửi actor ID để thay thế việc xác thực bằng session/token.

Ví dụ shape tối thiểu để thảo luận (không phải payload production):

```json
{
  "matchId": "demo-match-001",
  "myConsent": true,
  "otherConsent": false,
  "status": "PENDING",
  "scheduledAt": null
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
