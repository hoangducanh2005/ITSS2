# Hoàng Đức Anh - Frontend Engineer

> **Greenfield:** Repo chỉ có docs. Đọc [BOOTSTRAP.md](BOOTSTRAP.md) trước. Được phép tạo source mới theo stack và ownership chung; các tham chiếu tới code cũ chỉ áp dụng nếu code đó thật sự tồn tại. Không dừng vì thiếu project manifest. Không tự scaffold project riêng.


## 1. Scope

Owner #5, #6, #7, #11, #17, #19, #20. Chịu trách nhiệm trải nghiệm người dùng của trang chủ và toàn bộ luồng đổi lớp, API integration, sửa UI, tài liệu trình diễn. Không tự triển khai nghiệp vụ backend hoặc thay đổi schema DB. Đọc [INTEGRATION-CONTRACT.md](INTEGRATION-CONTRACT.md) và đối chiếu contract thật với Giang.

## 2. Tasks

### Bootstrap (bổ sung, ưu tiên đầu tiên)

- Đức Anh là người duy nhất khởi tạo baseline theo BOOTSTRAP.md, sau đó bàn giao main cho hai người còn lại. Nếu đang ở nhánh frontend trống, tạo nhánh bootstrap từ main, giữ nhánh cũ và cập nhật nó từ baseline sau merge.
- Tạo home, swap list/detail UI, demo account selector sử dụng API Giang; tạo shell và điểm neo onboarding. Không xây server auth thay Giang.

### #11 - Cải thiện trang chủ

- Đặt chức năng đổi lớp ngang hàng lịch dự phòng, làm rõ nhãn “Trước đăng ký” và “Sau đăng ký”. Không thay đổi các luồng cũ ngoài phạm vi cần thiết.
- Tạo route/component theo BOOTSTRAP.md; đảm bảo cả hai tính năng truy cập được bằng thao tác rõ ràng.
- Chốt với Thắng các điểm neo ổn định cho onboarding (ví dụ `data-tour`), vị trí menu và nút “Xem lại hướng dẫn”. Thắng sở hữu nội dung/component onboarding; cùng thống nhất cách mount component.
- Kiểm tra desktop và 375px; không tràn ngang hoặc che nút.

### #5 - Matching UI dùng mock

- Dựng giao diện theo contract #1, với mock chỉ ở môi trường phát triển/test hoặc qua cơ chế mock hiện hữu.
- Hiển thị bốn trạng thái theo góc nhìn người đang đăng nhập: Chờ bạn đồng ý, Chờ đối phương, Đã đồng ý, Đã chốt giờ. Trạng thái từ chối là trạng thái kết thúc bổ sung; không để người dùng tiếp tục xác nhận.
- Nút Đồng ý/Từ chối chỉ hiện hoặc bật khi thao tác hợp lệ theo contract. Không giả định client có quyền thay đổi trạng thái.
- Không render thông tin liên hệ khi chưa đủ hai đồng ý. UI không yêu cầu hoặc giữ dữ liệu liên hệ bị cấm; server mới là nguồn thực thi quyền truy cập.
- Có loading, empty, error, retry phù hợp. Không giữ UI thành công giả nếu API thất bại.

### #6 - API integration

- Tạo API client dùng chung theo contract; sử dụng session do Giang triển khai. Thay mock bằng dữ liệu thực theo contract do Giang công bố.
- Kết nối lấy trạng thái matching, đồng ý/từ chối, chốt giờ. Dùng response backend làm nguồn trạng thái chính xác; refresh sau mutation/conflict hoặc khi người dùng quay lại theo cơ chế repo hiện có.
- Disable nút trong lúc request đang chạy để hạn chế double click; xử lý lỗi bằng thông báo tiếng Việt; không hiển thị token, stack trace hoặc response nhạy cảm.
- Kiểm tra hai tài khoản riêng biệt để đảm bảo label và thao tác chính xác theo từng người. Production không fallback âm thầm sang mock.

### #7 - Chọn thời gian và hướng dẫn đổi lớp

- Chỉ cho chọn/chốt giờ khi cả hai đã đồng ý, theo quyền trong contract. Xử lý dữ liệu rỗng/không hợp lệ, timezone và lỗi từ API.
- Sau khi chốt, hiển thị thời gian đã lưu và hướng dẫn rõ ràng: đúng giờ người A hủy lớp trên QLĐT, người B đăng ký ngay. Dùng đúng vai trò thực tế của từng người theo dữ liệu match.
- Không tuyên bố đã đổi lớp thành công chỉ vì đã chốt giờ; hệ thống không tự thực hiện thao tác QLĐT.
- Khi có conflict hoặc người kia vừa cập nhật trạng thái, tải lại trạng thái mới nhất và hiển thị kết quả thực tế.

### #17 - Fix UI

- Nhận bug #16 từ Thắng: kiểm tra steps, dữ liệu, kết quả thực tế/kỳ vọng, ảnh nếu có.
- Sửa lỗi UI trong phạm vi sở hữu, ưu tiên luồng chính và 375px. Nếu nguyên nhân API/DB, chuyển cho Giang kèm bằng chứng, không che lỗi bằng mock.
- Retest trên môi trường tích hợp và phối hợp xác nhận lại trên URL đã deploy.

### #19 và #20 - Slide và PDF

- Chụp màn hình môi trường thật sau khi fix. Cập nhật slide phỏng vấn và PDF hướng dẫn theo UI cuối cùng, dùng demo data không chứa thông tin cá nhân thật.
- Dựa vào kết quả retest của Thắng, xác nhận lại các bug #17/#18 liên quan đến luồng trong tài liệu. Không ghi nhận đã fix nếu chưa có bằng chứng kiểm thử.
- Nếu tài liệu gốc không có trong repo, báo nhóm để lấy file; không tuyên bố đã cập nhật khi chỉ mới tạo ảnh.

## 3. Deliverables / handoff

- Frontend source và PR, matching screen có API thật, home UI, time selection, responsive fixes.
- Danh sách điểm neo onboarding và điểm tích hợp component gửi Thắng.
- Danh sách lỗi API/contract phát hiện gửi Giang; ảnh chụp màn hình và slide/PDF cập nhật gửi nhóm.

## 4. Acceptance checklist

- [ ] Mỗi trạng thái matching có label, action và dữ liệu đúng cho A/B.
- [ ] Đồng ý một phía không làm lộ liên hệ; hai phía đồng ý mới hiện phần liên hệ được API cấp.
- [ ] Từ chối kết thúc luồng; không còn nút chốt giờ/đồng ý không hợp lệ.
- [ ] Chốt giờ hiển thị đúng dữ liệu server và hướng dẫn QLĐT.
- [ ] Loading/empty/error và refresh không tạo trạng thái sai; không mock trong production.
- [ ] Trang chủ rõ trước/sau đăng ký, onboarding tích hợp đúng, 375px dùng được.
- [ ] Build/test liên quan đạt; bug đã retest; slide/PDF khớp giao diện thật.
