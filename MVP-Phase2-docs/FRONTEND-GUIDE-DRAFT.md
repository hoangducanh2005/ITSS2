# DRAFT — Phase 2 frontend user guide

> This is a clearly labelled Markdown draft for the missing PDF guide. The original PDF was not present in the repository. Export this content to the team's official PDF only after the integrated API and deployed URL have been retested.

## Chọn tài khoản demo

1. Mở trang tổng quan.
2. Chọn một tài khoản demo được nhóm cấp: Người dùng A, Người dùng B hoặc Người ngoài match.
3. Không dùng ID actor tuỳ ý; production phải lấy actor từ session server.

## Xem match đổi lớp

1. Mở **Đổi lớp** trong nhóm **Sau đăng ký**.
2. Mở một match để xem học phần, mã lớp và vai trò của bạn.
3. Khi bạn chưa đồng ý, chọn **Đồng ý** hoặc **Từ chối**.
4. Nếu mới có một phía đồng ý, màn hình hiển thị **Chờ đối phương** và không hiển thị liên hệ.
5. Khi cả hai phía đồng ý, thông tin liên hệ được API cấp mới có thể xuất hiện.
6. Trước khi chốt giờ, một trong hai phía vẫn có thể chọn **Từ chối** để kết thúc match.

## Chốt giờ phối hợp

1. Chỉ chọn giờ khi trạng thái là **Đã đồng ý**.
2. Chọn giờ theo múi giờ Việt Nam và bấm **Chốt giờ**.
3. Sau khi chốt, đúng giờ hẹn người A hủy lớp trên QLĐT; người B đăng ký ngay.
4. Hệ thống chỉ lưu giờ phối hợp, không tự động hủy hoặc đăng ký lớp.

## Trạng thái và lỗi

- **Chờ bạn đồng ý:** bạn có thể đồng ý hoặc từ chối.
- **Chờ đối phương:** đang đợi phía còn lại.
- **Đã đồng ý:** có thể chọn giờ hoặc từ chối trước khi chốt giờ.
- **Đã chốt giờ:** xem giờ và hướng dẫn QLĐT; không chỉnh sửa lại.
- **Đã từ chối:** trạng thái kết thúc; không thể tiếp tục thao tác.
- Khi có xung đột, tải lại để xem trạng thái mới nhất; không coi request lỗi là thành công.

## Evidence and limitation

The current repository has local mock e2e evidence, but no deployed URL, official PDF, original interview script, or QA retest report. These are explicit handoff items, not completed acceptance evidence.
