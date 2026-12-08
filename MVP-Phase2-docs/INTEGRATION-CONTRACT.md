# Shared integration contract - MVP Phase 2

## 1. Status and ground rules

Đây là khung thống nhất nghiệp vụ để phát triển song song, không phải tài liệu API đã xác nhận từ source code. Giang chịu trách nhiệm #1: đối chiếu repo, chốt endpoint/payload/enum/error và công bố bản chính thức cho cả nhóm. Các tên dưới đây chỉ là đề xuất nếu repo chưa có convention tương ứng. Không dùng contract giả định để ghi đè API đang hoạt động.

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

## 3. API contract template

| Operation | Method đề xuất | Request tối thiểu | Response |
|---|---|---|---|
| Lấy match | GET | match ID, actor từ auth | Match state theo actor, contact nếu đủ quyền |
| Đồng ý | POST | match ID | State mới nhất |
| Từ chối | POST | match ID | State kết thúc |
| Chốt giờ | POST | match ID, thời điểm hợp lệ | State, thời gian đã chốt |

Giang điền URL thật, payload, response envelope, enum, error format và quyền cụ thể theo repo. Đức Anh dùng đúng contract cho mock/API client; Thắng dùng cùng contract cho test. Không gửi actor ID để thay thế việc xác thực bằng session/token.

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

Error cases cần có: chưa đăng nhập, không có quyền/không tìm thấy match (theo chính sách chống dò ID của repo), input sai, trạng thái không cho thao tác, version/state conflict nếu có, lỗi hệ thống. Thông báo UI/API nghiệp vụ bằng tiếng Việt, không lộ chi tiết nội bộ. Status HTTP và error codes theo convention repo.

## 4. Combo import/export contract

Thắng khảo sát model thật, thống nhất tên trường với Giang nếu có persistence phía server. Yêu cầu tối thiểu từ sheet: version, học phần, mã lớp, lớp thay thế. Ví dụ minh họa, chưa phải schema chính thức:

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

Chỉ dùng ví dụ trên nếu tương thích model thực; ưu tiên biểu diễn đầy đủ các trường cần thiết để round-trip combo không mất dữ liệu. Validate toàn bộ trước khi cập nhật state. Không lưu thông tin nhạy cảm không cần thiết vào file.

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
