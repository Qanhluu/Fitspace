# FITSPACE PWA

## Chạy trong VS Code

1. Giải nén và mở thư mục FITSPACE-PWA trong VS Code.
2. Mở Terminal trong VS Code. Trên Windows chạy `py -m http.server 5500`. Trên macOS/Linux chạy `python3 -m http.server 5500`.
3. Mở http://localhost:5500/ trên Chrome hoặc Edge.

Nếu không có Python, cài extension Live Server trong VS Code, mở index.html rồi chọn Open with Live Server. App dùng HTML/CSS/JavaScript thuần và không cần npm install. Mở qua localhost để trình duyệt chạy JavaScript module và service worker.

## Các file chính

- index.html và style.css — khung giao diện và bố cục responsive.
- app.js — lịch tập, ghi hiệp, bộ đếm nghỉ, tiến độ và cài đặt.
- workout-session.js — khôi phục bản nháp, điền từ lịch sử, kiểm tra set, tính volume/PR và chống lưu buổi trùng.
- onboarding.js — gợi ý phân chia lịch theo số ngày tập, tạo lịch khởi đầu lọc theo dụng cụ và kiểm tra tệp lịch nhập vào.
- today-dashboard.js — tính trạng thái lịch tuần, so sánh hiệp/khối lượng, buổi tập bị lỡ và PR thực tế cho màn hình Today.
- adaptive-workout.js — tạo biến thể buổi tập theo thời gian, dụng cụ, địa điểm và tự đánh giá của người dùng.
- i18n.js — từ điển EN và VI.
- exercises.js — dữ liệu bài tập và lịch mẫu.
- viewer.js — bản đồ cơ SVG và chuyển động Canvas.
- manifest.json, sw.js và icon-*.png — cài đặt và cache offline.

Khi chỉnh CSS/JS mà trình duyệt vẫn hiện bản cũ, vào DevTools > Application > Service Workers, bật Update on reload hoặc chọn Unregister và xóa cache `fitspace-v27` trong Cache Storage. Giữ Local Storage nếu muốn giữ lịch sử tập. Khi triển khai bản mới, đổi phiên bản CACHE trong sw.js.

Lịch sử tập được lưu riêng theo địa chỉ web và thiết bị. Bản localhost bắt đầu với dữ liệu mẫu về lịch tập và chưa có lịch sử.

## FITSPACE Nutrition

- Công cụ TDEE chỉ dành cho người trưởng thành, dùng phương trình Mifflin–St Jeor và hệ số vận động được giải thích ngay trên màn hình. TDEE, calo và macro là ước tính; không phải chỉ định y tế.
- Nhật ký hỗ trợ bữa sáng, trưa, tối, bữa phụ; khẩu phần g, ml hoặc quy đổi khẩu phần gia dụng; món đã lưu; thực phẩm tự nhập có thể sửa/xóa; lượng nước và xu hướng 7 ngày. Người dùng có thể tắt mục tiêu.
- Danh mục offline bao gồm cơm, phở, bún, bánh mì, món nhà nấu và nguyên liệu cơ bản. Dữ liệu USDA FoodData Central được gắn nguồn riêng; món hỗn hợp Việt Nam được ghi rõ là ước tính vì cách nấu/khẩu phần khác nhau.
- Nhật ký, món tự nhập và mục tiêu được lưu theo tài khoản đăng nhập. Khi có mạng, thay đổi dinh dưỡng tự đồng bộ qua snapshot có kiểm tra phiên bản. Nếu có dữ liệu mới hơn ở thiết bị khác, app báo xung đột và không ghi đè âm thầm; dùng Cá nhân > Tải từ tài khoản để lấy bản mới trước khi tiếp tục. Ảnh món ăn vẫn nằm trên thiết bị.
- Với thai kỳ/cho con bú, người dưới 18 tuổi, tiền sử rối loạn ăn uống, tình trạng bệnh lý hoặc chế độ ăn được kê đơn, hãy hỏi chuyên gia dinh dưỡng/nhân viên y tế.

## Onboarding và nhập lịch tập

- Người mới thấy bảng hỏi bốn bước ngắn; ngôn ngữ EN/VI lấy theo lựa chọn lưu sẵn hoặc ngôn ngữ trình duyệt. Có thể bỏ qua, dùng thử với tư cách khách, tự tạo lịch hoặc nhập lịch.
- Gợi ý bắt đầu từ Full Body với 2–3 ngày, Upper/Lower với 4 ngày, PPL + Upper/Lower với 5 ngày, và PPL hai vòng với 6 ngày. Bài tập lọc theo dụng cụ; người mới nhận số hiệp và RPE ban đầu thận trọng hơn.
- Tùy chọn được lưu riêng trên thiết bị và có thể mở lại ở Cá nhân > Tùy chọn tập luyện. Ghi chú hạn chế/sở thích chỉ là ghi chú; app không diễn giải nội dung đó thành sàng lọc y tế.
- Tệp nhập là JSON `fitspace-routine` phiên bản 1. Dùng **Tải tệp mẫu JSON** trong onboarding để lấy cấu trúc mẫu. Tệp phải có tên EN/VI, ngày 0–6 hoặc `null`, danh sách mã bài tập FITSPACE và mục tiêu hiệp hợp lệ.
- Tạo tài khoản không bắt buộc để tập. Khi đăng nhập, người dùng có thể chủ động đồng bộ lịch tập và lịch sử giữa các thiết bị; tùy chọn onboarding hiện vẫn được lưu trên thiết bị.

## Giáo án PPL/UL và cập nhật PWA

- Lịch mặc định chạy từ thứ Hai đến Chủ nhật. Tập thứ Hai, Ba, Tư, Sáu và Bảy. Nghỉ thứ Năm và Chủ nhật.
- Lịch mẫu cũ chưa chỉnh sửa sẽ chuyển sang giáo án mới. Lịch tự tạo, lịch đã chỉnh, buổi đang tập và lịch sử vẫn được đọc từ dữ liệu đã lưu.
- Mỗi bài theo giáo án có số hiệp, khoảng reps, RPE mục tiêu và thời gian nghỉ riêng. Với bài một bên, nhập số reps thực hiện cho mỗi bên.
- Muốn đổi biến thể, bấm **Đổi bài** trước khi nhập số liệu. Lịch sử và PR sẽ dùng tên bài thực tế đã ghi.
- Trong buổi tập, set mới được điền từ lần tập tương đương gần nhất; mỗi dòng có mức tạ, reps, RPE/RIR và nút hoàn thành. Hiệp khởi động/hiệp chính/hiệp giảm tạ được phân loại riêng. FITSPACE lưu bản nháp, thời gian buổi và đồng hồ nghỉ trên thiết bị để tiếp tục sau khi tải lại; kết quả chỉ thêm vào lịch sử một lần khi kết thúc.
- Trên localhost, PWA lấy file mới từ server khi có mạng và dùng cache nếu mất kết nối. Chạy VS Code Live Server nếu muốn tự tải lại trang khi lưu.
- Khi phát hành trên HTTPS, đổi phiên bản `CACHE` trong `sw.js` và đăng toàn bộ file của cùng bản phát hành. Khi service worker mới tiếp quản, app đang mở bằng phiên bản này sẽ tự tải lại. Nếu đang nâng cấp từ bản cũ v2, mở app online rồi đóng và mở lại một lần nếu vẫn thấy giao diện cũ.

## Clip minh họa GymVisual

FITSPACE có thể hiển thị clip MP4 hoặc GIF theo mã bài tập. Bản đồ cơ và hướng dẫn chữ vẫn có trong cùng màn hình. Khi clip chưa cấu hình hoặc tải lỗi, app dùng animation Canvas có sẵn nếu bài đó hỗ trợ.

1. Lấy tệp GymVisual có giấy phép dùng trong FITSPACE. Xem https://gymvisual.com/content/9-license.
2. Đặt tệp trong thư mục `media/gymvisual` cạnh `index.html`.
3. Mở `exercise-media.js` và thêm cấu hình theo mã bài trong `exercises.js`, kèm thông tin giấy phép/nguồn. App chỉ hiển thị media là tệp cục bộ có metadata giấy phép; ví dụ `bench: {file: 'media/gymvisual/bench.mp4', type: 'video', license: '... ', licenseLabel: '...'}`.
4. MP4 có nút phát, tạm dừng và tốc độ 0,5×. GIF tự lặp. Clip cần kết nối khi tải. App, bản đồ cơ và hướng dẫn chữ dùng được offline sau khi cache xong.

Khi triển khai thay đổi cấu hình lên HTTPS, cập nhật phiên bản cache trong `sw.js` cùng bản phát hành.

Tham khảo thuật ngữ và nhóm động tác tại [ACE Exercise Library](https://www.acefitness.org/resources/everyone/exercise-library/). FITSPACE dùng phần hướng dẫn viết riêng bằng tiếng Anh và tiếng Việt. Mã bài cũ được giữ để các lịch tập và PR đã lưu vẫn đọc được.

## Thư viện bài tập và animation tự dựng

Thư viện gồm 123 bài tập song ngữ. Bộ lọc hỗ trợ nhóm cơ, dụng cụ, độ khó và tìm kiếm tiếng Việt có dấu/không dấu. Lịch sử cá nhân, yêu thích, bài đã xem gần đây và bài do người dùng tự tạo được lưu riêng theo hồ sơ/thiết bị; bài tự tạo không sửa catalog dùng chung. Các bài có cấu hình chuyển động FITSPACE dùng mô phỏng Canvas tự dựng offline; bài không có mô hình chuyển động chỉ hiển thị bản đồ cơ và hướng dẫn chữ. Chỉ thêm clip nếu có quyền sử dụng và tệp được lưu cục bộ cùng metadata giấy phép.

## Tài khoản FITSPACE bằng email

1. Tạo một project trong Firebase Console và thêm một Web app.
2. Trong Firebase Authentication, bật phương thức Email/Password.
3. Lấy Web API Key từ Project settings và cấu hình giá trị này trên hosting với tên `FIREBASE_WEB_API_KEY`.
4. Build Worker bằng `python3 server/build-site.py` và deploy theo cấu hình hosting hiện tại. Worker cần binding R2 `BUCKET` để lưu bản đồng bộ.

Khi cấu hình Firebase có hiệu lực, **Cá nhân** hiện form đăng ký, đăng nhập và gửi email đặt lại mật khẩu. Tập thử vẫn mở công khai. Nhật ký lưu trên máy theo mã tài khoản, và người dùng chủ động bấm lưu hoặc tải bản đồng bộ từ mục Cá nhân. Người dùng đăng ký có thể chọn sao chép dữ liệu khách. Ảnh khách ở lại với chế độ khách.
