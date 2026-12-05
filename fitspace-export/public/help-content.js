export const helpVersion='41';
const bilingual=(en,vi)=>({en,vi});
const article=(id,category,route,feature,titles,keywords,related,en,vi)=>({
  id,category,route,feature,title:bilingual(...titles),keywords,related,body:bilingual(en,vi),
  readingMinutes:Math.max(1,Math.ceil(en.join(' ').split(/\s+/).length/130)),updated:'2026-12-05',appVersion:helpVersion,availability:['meal-ai','membership'].includes(id)?'conditional':'available',
});
export const articles=[
article('quick-start','start','workouts','onboarding',['Quick Start','Bắt đầu nhanh'],'beginner first workout nguoi moi bat dau',['account','routines','workout','progress'],[
 'FITSPACE is a training log. Start as a guest or sign in from Profile to sync supported data.',
 'On first launch, answer the training questions or skip. Choose a starter plan, or open Today → New routine to build one.',
 'On Today, start a routine. Enter actual weight and reps or time, check a completed set, then select Finish workout.',
 'Open Progress → Workout history to verify the session. Use EN or VI in the header to change language.',
 'Example: Record one completed set of 10 reps, finish, and confirm the session appears. Leaving the workout view only saves a draft.',
],[
 'FITSPACE là sổ ghi tập. Bạn có thể dùng với tư cách khách hoặc đăng nhập ở Cá nhân để đồng bộ dữ liệu được hỗ trợ.',
 'Lần đầu mở app, trả lời bảng hỏi hoặc bỏ qua. Dùng lịch gợi ý hoặc vào Hôm nay → Tạo lịch tập.',
 'Ở Hôm nay, bắt đầu lịch tập. Nhập mức tạ và số lần hoặc thời gian thực tế, đánh dấu hiệp đã làm rồi chọn Kết thúc buổi tập.',
 'Mở Tiến độ → Lịch sử tập để kiểm tra. Dùng EN hoặc VI trên đầu trang để đổi ngôn ngữ.',
 'Ví dụ: Ghi và đánh dấu một hiệp 10 lần, kết thúc rồi kiểm tra lịch sử. Rời màn hình buổi tập chỉ lưu bản nháp.',
]),
article('onboarding','start','profile','preferences',['Choose your starter plan','Chọn lịch tập khởi đầu'],'onboarding goal equipment experience frequency muc tieu kinh nghiem dung cu',['quick-start','routines'],[
 'In Profile → Training preferences, choose a goal and experience level. Pick weekly training days, available time and location.',
 'Choose equipment and movement preferences, with an optional note about limitations. Review the suggested routine before adding it.',
 'Save preferences without adding routines if you already have a plan. The questionnaire also offers a skip option on first launch.',
 'Example: With three short sessions and dumbbells, pick the matching equipment and three days. Check the proposed movements and edit days individually after adding.',
],[
 'Vào Cá nhân → Tùy chọn tập luyện, chọn mục tiêu và kinh nghiệm. Chọn số ngày, thời lượng và nơi tập.',
 'Chọn dụng cụ, sở thích động tác và ghi giới hạn nếu cần. Kiểm tra lịch gợi ý trước khi thêm.',
 'Nếu đã có lịch, lưu tùy chọn mà không thêm lịch mới. Bạn có thể bỏ qua bảng hỏi khi mở app lần đầu.',
 'Ví dụ: Nếu có tạ đơn và ba buổi ngắn, chọn đúng dụng cụ và ba ngày. Xem lại các bài và sửa ngày cho từng lịch sau khi thêm.',
]),
article('routines','training','workouts','routine-editor',['Create, edit and schedule routines','Tạo, sửa và lên lịch tập'],'create schedule duplicate reorder delete routine tao lich xoa sap xep',['workout','sharing'],[
 'Today → New routine. Name it, select a weekday or Unscheduled, search the exercise picker and select Add exercise.',
 'Use the controls beside each exercise to reorder or remove it. Set its targets, then Save. Example: Schedule three sets of 8–12 reps on Monday.',
 'Use the edit button on a routine card to change or delete it. Deleting the plan does not remove finished sessions.',
 'There is no direct Duplicate control. Create a new routine and copy its targets manually, or import an available shared routine.',
],[
 'Vào Hôm nay → Tạo lịch tập. Đặt tên, chọn ngày hoặc Chưa lên lịch, tìm bài rồi chọn Thêm bài tập.',
 'Dùng nút bên cạnh mỗi bài để đổi thứ tự hoặc bỏ bài. Chỉnh chỉ tiêu rồi lưu. Ví dụ: Đặt ba hiệp 8–12 lần vào thứ Hai.',
 'Dùng nút sửa trên thẻ lịch để sửa hoặc xóa. Xóa lịch không xóa các buổi đã hoàn tất.',
 'Chưa có nút Nhân bản trực tiếp. Tạo lịch mới rồi sao chép chỉ tiêu thủ công hoặc nhập một lịch đã được chia sẻ.',
]),
article('workout','training','workouts','active-workout',['Log, resume and finish a workout','Ghi, tiếp tục và kết thúc buổi tập'],'sets reps rpe rir warmup drop workout finish draft tai ta nhap hiep tiep tuc sua',['rest','progression','swap'],[
 'Start a routine from Today. Enter actual weight in kg and reps, or seconds for a timed exercise. Select RPE or RIR in the workout toolbar if you want to record effort.',
 'Use Add warm-up, Add set or Add drop set. Check a row when finished. Uncheck it to correct a number, then check it again. Use the arrows to reorder exercises or Add exercise to extend the draft.',
 'When comparable history exists, Copy previous can prefill unfinished rows. Example: If you copied 30 kg × 10 but performed 8, enter 8 before checking it.',
 'Back to overview keeps the local draft. Resume from Today. There is no pause control for the elapsed workout clock. Discard removes the draft after confirmation.',
 'Finish workout saves checked sets. View the session in Progress → Workout history. The history view has no direct set editor, so check actual values before finishing.',
],[
 'Bắt đầu lịch ở Hôm nay. Nhập tạ theo kg và số lần thực tế hoặc số giây với bài tính giờ. Chọn RPE hoặc RIR trên thanh công cụ nếu muốn ghi mức gắng sức.',
 'Chọn Thêm khởi động, Thêm hiệp hoặc Thêm hiệp giảm tạ. Đánh dấu sau khi tập xong. Khi cần sửa, bỏ dấu, sửa số rồi đánh dấu lại. Dùng mũi tên để đổi thứ tự bài hoặc nút Thêm bài tập để bổ sung.',
 'Khi có lịch sử so sánh được, chép buổi trước để điền các hiệp chưa xong. Ví dụ: Chép 30 kg × 10 nhưng chỉ tập 8 lần, hãy sửa thành 8 trước khi đánh dấu.',
 'Về tổng quan giữ bản nháp trên thiết bị. Chọn Tiếp tục tập ở Hôm nay. Đồng hồ buổi tập chưa có nút tạm dừng. Chọn Bỏ buổi tập và xác nhận sẽ xóa bản nháp.',
 'Kết thúc buổi tập lưu những hiệp đã đánh dấu. Xem tại Tiến độ → Lịch sử tập. Lịch sử chưa có trình sửa từng hiệp, nên hãy kiểm tra số thực tế trước khi kết thúc.',
]),
article('rest','training','workouts','rest-timer',['Use the rest timer','Dùng bộ đếm giờ nghỉ'],'timer vibration audio rest seconds gio nghi am thanh',['workout','troubleshooting'],[
 'Set a default in Profile → Preferences. Individual exercise targets may set their own rest duration.',
 'Checking a completed set starts its rest countdown. In the workout timer area, adjust by 15 seconds or skip the rest when appropriate.',
 'Example: Add 15 seconds to a 60-second rest if you need more time. The phone may mute sounds or limit vibration while backgrounded. Check the visible countdown first.',
],[
 'Đặt thời lượng mặc định tại Cá nhân → Tùy chọn. Chỉ tiêu của từng bài có thể đặt thời gian nghỉ riêng.',
 'Đánh dấu hiệp đã hoàn thành để bắt đầu đếm giờ nghỉ. Trong vùng đồng hồ buổi tập, chỉnh thêm hoặc bớt 15 giây, hoặc bỏ qua nếu phù hợp.',
 'Ví dụ: Thêm 15 giây vào thời gian nghỉ 60 giây nếu cần. Điện thoại có thể tắt tiếng hoặc giới hạn rung khi app chạy nền. Hãy kiểm tra bộ đếm hiển thị trước.',
]),
article('library','training','exercises','exercise-library',['Exercise library and custom movements','Thư viện và bài tập tự tạo'],'demonstration movement equipment custom exercise minh hoa tao bai tap',['swap','routines'],[
 'Open Train and search by exercise name, muscle or equipment. Open a card to read its steps, breathing cues and common mistakes.',
 'Where available, play or slow the demo and switch the anatomy view. Use the instructions if a video is missing or cannot be loaded.',
 'Choose New custom exercise to record a movement not in the catalog. Use a distinct name and select its measure and equipment. A custom variation has its own history.',
],[
 'Mở Luyện tập và tìm theo tên, nhóm cơ hoặc dụng cụ. Mở thẻ bài để đọc cách thực hiện, nhịp thở và lỗi thường gặp.',
 'Nếu có, phát hoặc làm chậm minh họa và đổi góc nhìn cơ thể. Đọc hướng dẫn chữ nếu video thiếu hoặc không tải được.',
 'Chọn Tạo bài tập riêng để lưu động tác ngoài thư viện. Đặt tên dễ phân biệt, chọn cách đo và dụng cụ. Biến thể mới có lịch sử riêng.',
]),
article('progression','intelligence','workouts','progressive-overload',['Auto Progressive Overload','Tăng tải tự động'],'tăng tạ tang ta progression progressive overload double progression rir rpe',['workout','progress'],[
 'Progressive overload means gradually increasing the training demand. FITSPACE compares recorded working sets for the same exercise and a compatible setup. Warm-up and drop sets do not qualify.',
 'By default, FITSPACE looks for two qualifying sessions and RPE at most 8 (or the equivalent RIR threshold). For external weights, target sets must all reach the top of the range at the same load, with matching set and rep targets and usable effort data.',
 'Example: Two matching barbell sessions of 3 × 12 at 40 kg with RPE 8 or lower qualify for a 2.5 kg default increase and a return to the lower rep target. Equipment increments can be changed in Profile.',
 'Missing history or effort can prevent an increase. Hard sets or falling reps can suggest holding or reducing load or reps. Assisted, bodyweight, band and timed exercises use different rules.',
 'Open the recommendation on Today, Progress or in a workout when available. Accept, edit or dismiss it. Use the actual weight and reps completed when you log the set.',
],[
 'Tăng tải là tăng dần yêu cầu tập luyện. FITSPACE so sánh hiệp chính đã ghi của cùng bài với thiết lập tương thích. Hiệp khởi động và hiệp giảm tạ không dùng để xét tăng tải.',
 'Mặc định cần hai buổi đạt điều kiện và RPE tối đa 8 (hoặc ngưỡng RIR tương đương). Với tạ ngoài, tất cả hiệp phải chạm đầu trên của khoảng lần ở cùng mức tạ, có cùng chỉ tiêu hiệp/lần và đủ dữ liệu gắng sức.',
 'Ví dụ: Hai buổi tạ đòn cùng đạt 3 × 12 ở 40 kg, RPE không quá 8, có thể được đề xuất tăng 2,5 kg rồi quay về đầu dưới khoảng lần. Chỉnh bước tăng theo dụng cụ ở Cá nhân.',
 'Thiếu lịch sử hoặc dữ liệu gắng sức có thể khiến hệ thống không đề xuất tăng. Hiệp quá khó hoặc số lần giảm có thể dẫn đến đề xuất giữ hoặc giảm tải hay số lần. Bài có trợ lực, trọng lượng cơ thể, dây và tính giờ dùng quy tắc riêng.',
 'Mở đề xuất ở Hôm nay, Tiến độ hoặc trong buổi tập nếu có. Chấp nhận, sửa hoặc bỏ qua. Khi ghi hiệp, dùng tạ và số lần thực tế.',
]),
article('swap','intelligence','workouts','smart-swap',['Smart Swap and exercise history','Đổi bài và lịch sử theo bài tập'],'smart swap substitution alternative history mapping doi bai thay bai',['library','adaptive','workout'],[
 'If equipment is occupied, open Swap beside the movement during a workout and filter alternatives by available equipment. Options depend on the exercise and linked alternatives.',
 'Review the replacement and its previous records before choosing it. This changes the current draft. To change future workouts, edit the saved routine separately.',
 'Example: Replacing a barbell press with a dumbbell press keeps their records separate. Do not carry your barbell load over as if they were the same movement. No compatible option means you can change the filter or choose another routine.',
],[
 'Khi dụng cụ đang bận, mở Đổi bài cạnh động tác trong buổi tập và lọc theo dụng cụ bạn có. Danh sách phụ thuộc bài gốc và các bài thay thế được liên kết.',
 'Xem bài thay thế và kết quả trước đó của bài này rồi chọn. Thay đổi áp dụng vào bản nháp hiện tại. Muốn đổi những buổi sau, sửa lịch đã lưu riêng.',
 'Ví dụ: Đổi đẩy ngực tạ đòn sang tạ đơn vẫn giữ lịch sử riêng cho mỗi bài. Đừng lấy nguyên mức tạ đòn để điền như cùng một động tác. Nếu không có bài phù hợp, đổi bộ lọc hoặc chọn lịch khác.',
]),
article('adaptive','intelligence','exercises','adaptive-workout',['Adapt a workout to your day','Điều chỉnh buổi tập theo ngày'],'adaptive short workout fatigue equipment rut ngan dieu chinh',['swap','reminders'],[
 'Choose Adapt workout on a routine from Today or choose a routine in Train. Set time, available equipment, location and effort. Fatigue and soreness are optional self-reports.',
 'Review substitutions, reduced sets and estimated duration. Customize the draft, accept and start, or reject it. The original routine remains available.',
 'Example: Select 20 minutes and dumbbells. Check that the suggested movements and time work for you. Duration is an estimate and the plan is a software suggestion. Discuss injuries or symptoms with a qualified professional.',
],[
 'Chọn Điều chỉnh buổi tập ở Hôm nay hoặc chọn một lịch trong Luyện tập. Chỉnh thời gian, dụng cụ, nơi tập và mức gắng sức. Mệt mỏi và đau nhức là thông tin tự báo tùy chọn.',
 'Xem các bài thay thế, số hiệp giảm và thời lượng ước tính. Có thể chỉnh, chấp nhận và bắt đầu, hoặc từ chối. Lịch gốc vẫn được giữ.',
 'Ví dụ: Chọn 20 phút và tạ đơn. Kiểm tra bài gợi ý và thời lượng xem có phù hợp. Đây là thời gian ước tính và gợi ý của phần mềm. Trao đổi với người có chuyên môn khi có chấn thương hoặc triệu chứng.',
]),
article('progress','analytics','progress','progress-metrics',['Read your Progress dashboard','Đọc bảng Tiến độ'],'volume pr e1rm sets frequency duration muscle balance khoi luong ky luc nhom co tong thoi gian',['workout','wrapped','progression'],[
 'Choose a time range on Progress. Session frequency counts saved workouts. The current week uses Monday–Sunday and the month follows the calendar. Working-set totals exclude warm-up and drop sets.',
 'External volume adds weight × reps across working and drop sets, excluding warm-ups. Per-side targets double the external contribution. Example: 3 × 10 at 20 kg adds 600 kg of volume, or 1,200 kg when recorded per side. Bodyweight, bands and timed work use separate metrics.',
 'Muscle balance gives each primary group one set and secondary groups half a set. Example: three presses can count as 3 primary chest sets and 1.5 secondary sets for a supporting group. This is a workload view, not a measurement of muscle growth.',
 'Exercise charts show exercise-specific load or reps, and seconds for timed holds. Records are saved bests by exercise and metric. Different equipment, technique or range of motion can make loads incomparable. Estimated 1RM is a glossary concept, not a dashboard metric.',
 'Duration uses sessions with saved elapsed time. Goal completion uses the current weekly target. Body weight and circumference trends depend on entries at Progress. Missing measurements and incomplete weeks can change how trends look.',
],[
 'Chọn khoảng thời gian ở Tiến độ. Tần suất đếm các buổi đã lưu. Tuần tính từ thứ Hai đến Chủ nhật và tháng theo lịch. Tổng hiệp chính bỏ qua khởi động và hiệp giảm tạ.',
 'Khối lượng tạ ngoài cộng tạ × số lần của hiệp chính và hiệp giảm tạ, bỏ qua khởi động. Bài ghi theo mỗi bên nhân đôi khối lượng tạ ngoài. Ví dụ: 3 × 10 ở 20 kg đóng góp 600 kg, hoặc 1.200 kg nếu ghi theo mỗi bên. Trọng lượng cơ thể, dây và bài tính giờ có chỉ số riêng.',
 'Cân bằng cơ tính mỗi nhóm cơ chính một hiệp, nhóm hỗ trợ nửa hiệp. Ví dụ: ba hiệp đẩy có thể tính 3 hiệp cho ngực và 1,5 hiệp cho một nhóm hỗ trợ. Chỉ số phản ánh khối lượng tập, không đo thay đổi khối cơ.',
 'Biểu đồ bài tập dùng tạ hoặc số lần của chính bài đó, và số giây với bài giữ. Kỷ lục là kết quả cao nhất theo bài và chỉ số. Dụng cụ, kỹ thuật hoặc biên độ khác nhau có thể làm mức tạ không so được. 1RM ước tính là thuật ngữ tham khảo, chưa có trên bảng Tiến độ.',
 'Thời lượng dùng những buổi có thời gian đã lưu. Mức đạt mục tiêu dựa trên chỉ tiêu tuần hiện tại. Xu hướng cân nặng và số đo vòng phụ thuộc các mục đã ghi ở Tiến độ. Thiếu dữ liệu hoặc tuần chưa kết thúc có thể ảnh hưởng cách đọc xu hướng.',
]),
article('wrapped','analytics','progress','recap',['Wrapped and achievements','Wrapped và thành tích'],'weekly monthly annual report recap consistency streak bao cao tong ket thanh tich',['progress','sharing'],[
 'Progress → FITSPACE Wrapped shows the current week, month or year. Swipe or use Previous and Next. Comparisons use comparable elapsed days and may be absent without previous records.',
 'Select the stats you want in your 9:16 export, optionally include the app link, then download PNG or use native sharing where available.',
 'The Achievements section uses completed sessions. Four Weeks of Consistency counts two separate training days in each of four consecutive weeks. You can set a total-workout goal or turn milestones off in Profile.',
],[
 'Tiến độ → FITSPACE Wrapped tổng kết tuần, tháng hoặc năm hiện tại. Vuốt hoặc dùng nút Trước và Sau. So sánh dùng số ngày tương đương và có thể không hiện khi thiếu dữ liệu kỳ trước.',
 'Chọn chỉ số muốn đưa vào ảnh 9:16, thêm liên kết app nếu muốn, rồi tải PNG hoặc dùng bảng chia sẻ nếu thiết bị hỗ trợ.',
 'Thành tích tính các buổi đã hoàn tất. Bốn tuần đều đặn yêu cầu hai ngày tập riêng biệt mỗi tuần trong bốn tuần liên tiếp. Đặt mục tiêu tổng số buổi hoặc tắt thông báo thành tích ở Cá nhân.',
]),
article('nutrition','nutrition','nutrition','food-diary',['Log meals and water','Ghi bữa ăn và lượng nước'],'food recipe water serving macro calorie log portion nuoc bua an khau phan',['tdee','meal-ai'],[
 'In Nutrition, choose a date and meal slot. Search the food list or enter nutrition per 100 g/ml. Set the amount and unit, then add the entry. For a household serving, set its gram or ml equivalent.',
 'Example: 150 g of food with 120 kcal per 100 g logs 180 kcal. Check the unit and the source label. Recipe and catalog estimates can differ from an actual plate.',
 'Edit or delete a logged entry from its meal. Save it to Favorites to reuse it, or enable Also save to My Foods when entering your own food. Add water in the day’s water panel.',
 'Daily and weekly totals use recorded entries. Missing nutrient values stay missing. A day with no records does not establish zero intake.',
],[
 'Ở Dinh dưỡng, chọn ngày và bữa. Tìm thực phẩm hoặc nhập giá trị trên 100 g/ml. Chọn lượng và đơn vị rồi thêm. Nếu dùng khẩu phần gia dụng, nhập lượng g hoặc ml tương ứng.',
 'Ví dụ: 150 g thực phẩm có 120 kcal trên 100 g sẽ ghi 180 kcal. Kiểm tra đơn vị và nhãn nguồn. Ước tính từ công thức hoặc danh mục có thể khác phần ăn thực tế.',
 'Sửa hoặc xóa mục trong bữa đã ghi. Lưu món để dùng lại hoặc chọn Lưu thêm vào Thực phẩm của tôi khi tự nhập. Thêm nước ở phần theo dõi nước trong ngày.',
 'Tổng ngày và tuần lấy từ những mục đã ghi. Giá trị dinh dưỡng thiếu vẫn để trống. Một ngày không ghi chưa chứng minh rằng bạn không ăn gì.',
]),
article('tdee','nutrition','nutrition','nutrition-targets',['TDEE, calories and macros','TDEE, calo và chất đa lượng'],'bmr rmr tdee calorie deficit surplus macro target calo tham hut duy tri dam',['nutrition','meal-ai'],[
 'BMR describes energy at rest under basal conditions. FITSPACE estimates resting expenditure with Mifflin–St Jeor, then multiplies it by the selected activity factor to estimate TDEE or maintenance.',
 'Open the calculator in Nutrition and enter adult age, height, weight, sex and activity. Optional deficit is limited to 0–20%, at most 500 kcal and constrained by the calculator’s minimum. Protein, carbohydrate and fat shares must total 100%.',
 'Example: Estimated resting expenditure of 1,600 kcal × 1.375 for light activity gives 2,200 kcal maintenance before any deficit. Protein and carbohydrates use 4 kcal per gram and fat uses 9 in the macro estimate.',
 'Use the nutrition goal settings to enter different calorie, macro or water targets, or disable them. Estimates can differ from your actual needs. Use the diary as a record and ask a qualified nutrition professional for individual medical guidance.',
],[
 'BMR mô tả năng lượng khi cơ thể nghỉ trong điều kiện cơ bản. FITSPACE ước tính mức tiêu hao lúc nghỉ theo Mifflin–St Jeor rồi nhân hệ số hoạt động để tính TDEE, tức mức duy trì ước tính.',
 'Mở công cụ tính ở Dinh dưỡng và nhập tuổi người trưởng thành, chiều cao, cân nặng, giới tính và mức hoạt động. Thâm hụt tùy chọn giới hạn 0–20%, tối đa 500 kcal và còn bị giới hạn bởi mức tối thiểu của công cụ. Tỷ lệ đạm, tinh bột và chất béo phải cộng đủ 100%.',
 'Ví dụ: Tiêu hao lúc nghỉ ước tính 1.600 kcal × 1,375 với hoạt động nhẹ cho mức duy trì 2.200 kcal trước thâm hụt. Đạm và tinh bột dùng 4 kcal/g, chất béo dùng 9 kcal/g trong ước tính chỉ tiêu.',
 'Trong cài đặt mục tiêu dinh dưỡng, đổi mục tiêu calo, chất đa lượng hay nước hoặc tắt mục tiêu. Nhu cầu thực tế có thể khác. Dùng nhật ký để ghi chép và hỏi chuyên gia dinh dưỡng nếu cần tư vấn y khoa riêng.',
]),
article('meal-ai','nutrition','nutrition','meal-ai',['AI meal analysis availability','Khả năng dùng AI phân tích bữa ăn'],'photo scanner ai unavailable scan anh chup mon an',['nutrition','membership'],[
 'Open Nutrition and check the AI meal panel. When unavailable, use the manual diary. Support for AI analysis depends on server setup, sign-in and any active access requirement.',
 'If the panel is enabled for you, describe the meal or choose a photo and consent to send it. Analyze, then review every proposed ingredient, portion and estimate. Adjust or remove entries before explicitly confirming.',
 'Example: Check the rice portion and sauces in a mixed dish. A photo does not establish exact quantities, hidden oil or exact calories. Do not upload private information you do not want analyzed.',
],[
 'Mở Dinh dưỡng và xem phần AI phân tích bữa ăn. Nếu báo chưa khả dụng, dùng nhật ký thủ công. AI phụ thuộc cấu hình máy chủ, đăng nhập và điều kiện quyền truy cập hiện tại.',
 'Nếu app cho phép, mô tả món hoặc chọn ảnh và đồng ý gửi. Phân tích rồi xem lại từng nguyên liệu, khẩu phần và ước tính. Chỉnh hoặc xóa mục trước khi xác nhận lưu.',
 'Ví dụ: Kiểm tra lại lượng cơm và nước sốt trong món hỗn hợp. Ảnh không xác định được chính xác khẩu phần, lượng dầu ẩn hoặc calo. Đừng tải thông tin riêng tư bạn không muốn đưa vào phân tích.',
]),
article('account','account','profile','email-auth',['Accounts, passwords and settings','Tài khoản, mật khẩu và cài đặt'],'login signup verification dark language lbs kg password dang nhap mat khau xac minh ngon ngu',['sync','troubleshooting','onboarding'],[
 'Profile → FITSPACE account supports email registration and sign-in. Enter your email and password, choose Create account, then check your verification email. New passwords must have at least eight characters.',
 'Use Send password reset with your email to change a forgotten password. If signed in but unverified, use Send verification email in Profile. The Google sign-in button and a separate in-app password change form are unavailable.',
 'Use EN/VI for language, Dark/Light for appearance and Training preferences for onboarding settings. The app logs weights in kg. There is no pounds toggle. Example: 100 lb is about 45.36 kg.',
],[
 'Cá nhân → Tài khoản FITSPACE hỗ trợ đăng ký và đăng nhập bằng email. Nhập email, mật khẩu, chọn Tạo tài khoản rồi kiểm tra thư xác minh. Mật khẩu mới cần ít nhất tám ký tự.',
 'Dùng Gửi email đặt lại mật khẩu nếu quên. Nếu đã đăng nhập mà chưa xác minh, dùng Gửi email xác minh ở Cá nhân. Chưa có nút đăng nhập Google hoặc biểu mẫu đổi mật khẩu riêng trong app.',
 'Dùng EN/VI để đổi ngôn ngữ, Tối/Sáng để đổi giao diện và Tùy chọn tập luyện để chỉnh bảng hỏi. App ghi tạ theo kg. Chưa có nút đổi sang pound. Ví dụ: 100 lb khoảng 45,36 kg.',
]),
article('sync','account','profile','storage',['Sync, offline, export and account deletion','Đồng bộ, ngoại tuyến, xuất và xóa dữ liệu'],'firestore sync device offline install deletion backup restore privacy dong bo mat lich su',['account','troubleshooting','reminders'],[
 'In Profile, sign in to the same account on both devices. On the source device, inspect history and use Save to account if needed. On the other device, inspect the local data first and choose Load from account. Loading can replace local data.',
 'Offline mode relies on a cached app and local browser storage. Open FITSPACE online first and check the offline-ready indicator. Install from Profile or the browser menu where supported. Drafts and meal photos may remain device-local.',
 'Example: Before moving phones, export personal data and confirm a cloud copy can be loaded on the new device. A history JSON backup can be imported through Profile. The broader personal export is for your records.',
 'Signing out switches the visible account or guest workspace. Clearing browser data can remove unsynced history, drafts and photos. Keep an export before replacing data or clearing storage.',
 'Account deletion, when offered in Profile, requires your current password. Review any subscription status first. Deletion removes supported account data and local records in this browser. Other devices can retain copies stored locally.',
],[
 'Đăng nhập cùng tài khoản trên hai thiết bị. Trên máy nguồn, kiểm tra lịch sử và chọn Lưu lên tài khoản nếu cần. Trên máy kia, kiểm tra dữ liệu cục bộ trước rồi chọn Tải từ tài khoản. Việc tải có thể thay bản cục bộ.',
 'Ngoại tuyến dùng bản app đã lưu đệm và dữ liệu trình duyệt. Mở FITSPACE khi có mạng trước rồi kiểm tra trạng thái sẵn sàng ngoại tuyến. Cài từ Cá nhân hoặc menu trình duyệt nếu được hỗ trợ. Bản nháp và ảnh món ăn có thể chỉ có trên máy đã tạo.',
 'Ví dụ: Trước khi đổi điện thoại, xuất dữ liệu cá nhân và xác nhận tải được bản cloud trên máy mới. Có thể nhập lại tệp sao lưu lịch sử JSON ở Cá nhân. Tệp xuất dữ liệu cá nhân rộng hơn dùng để lưu giữ.',
 'Đăng xuất chuyển phần hiển thị sang tài khoản khác hoặc khách. Xóa dữ liệu trình duyệt có thể mất lịch sử chưa đồng bộ, bản nháp và ảnh. Xuất dữ liệu trước khi thay bản lưu hoặc xóa bộ nhớ.',
 'Nếu có nút xóa tài khoản ở Cá nhân, bạn cần nhập mật khẩu hiện tại. Kiểm tra trạng thái gói trước. Việc xóa gỡ dữ liệu tài khoản được hỗ trợ và bản cục bộ trên trình duyệt này. Thiết bị khác có thể vẫn giữ dữ liệu cục bộ.',
]),
article('reminders','account','profile','reminders',['Workout reminders and permissions','Lời nhắc và quyền thông báo'],'quiet hours timezone notifications missed gio yen lang nhac lich',['sync','adaptive'],[
 'Profile → Workout reminders. Opt in, choose categories, time zone, reminder days and quiet hours. Then save. Browser notifications require a separate permission action.',
 'Example: A Monday plan can trigger a Monday reminder but an unscheduled Tuesday is a rest day. If you miss a session, use Move session or choose a shorter workout on Today.',
 'Open FITSPACE for the PWA timer to run. If permission is denied, use in-app reminders or reopen the browser’s site permissions. Native Expo scheduling is not part of this PWA.',
],[
 'Vào Cá nhân → Nhắc lịch tập. Bật, chọn loại nhắc, múi giờ, ngày nhắc và giờ yên lặng rồi lưu. Thông báo trình duyệt cần cấp quyền riêng.',
 'Ví dụ: Lịch thứ Hai có thể được nhắc vào thứ Hai. Thứ Ba không có lịch là ngày nghỉ. Nếu lỡ buổi, chọn dời hoặc thử buổi ngắn hơn ở Hôm nay.',
 'Mở FITSPACE để bộ hẹn PWA chạy. Nếu quyền bị chặn, dùng lời nhắc trong app hoặc chỉnh quyền của trang trong trình duyệt. Phần hẹn giờ native Expo không nằm trong bản PWA này.',
]),
article('sharing','training','workouts','routine-sharing',['Share or import a routine','Chia sẻ hoặc nhập lịch tập'],'qr discovery creator routine import share chia se nhap lich',['routines','sync'],[
 'Open Share on a routine card. A verified account can publish a public copy with attribution and instructions. Copy the link or show its QR code. Private workout history is outside the shared copy.',
 'Recipients can preview the plan. Sign in and choose Import Routine to keep a private copy. Example: Import a friend’s plan, then choose your own weekday.',
 'Use Shared routines to publish a new version or revoke access. Discovery submission requires moderation. Revoking a link does not remove a copy already imported.',
],[
 'Mở Chia sẻ trên thẻ lịch. Tài khoản đã xác minh có thể đăng bản công khai với tên tác giả và hướng dẫn. Sao chép liên kết hoặc hiển thị QR. Lịch sử tập cá nhân không nằm trong bản này.',
 'Người nhận xem trước được. Đăng nhập rồi chọn Nhập lịch tập để giữ bản riêng. Ví dụ: Nhập lịch của bạn bè rồi chọn ngày hợp với mình.',
 'Vào Lịch đã chia sẻ để đăng phiên bản mới hoặc thu hồi liên kết. Gửi vào Khám phá cần kiểm duyệt. Thu hồi liên kết không xóa bản mà người khác đã nhập.',
]),
article('membership','account','profile','membership',['Free, Pro and billing status','Free, Pro và trạng thái thanh toán'],'billing payment stripe subscription cancel restore thanh toan huy goi',['account','sync'],[
 'Open Profile → Free vs Pro. The page lists current and planned benefits. The public PWA does not offer live checkout unless the membership page confirms it is enabled.',
 'Where a web purchase is configured, Restore web purchase fetches the status tied to the same account. Manage or cancel subscription opens the provider portal where available.',
 'Example: Sign into the account used to buy before checking access. Expired Pro does not remove workout history or the personal data export. Do not retry a payment until you check the provider receipt and your status.',
],[
 'Mở Cá nhân → So sánh Free và Pro. Trang liệt kê quyền hiện có và dự kiến. PWA chỉ cung cấp thanh toán thật khi trang thành viên báo đã bật.',
 'Khi có giao dịch web được cấu hình, Khôi phục giao dịch web kiểm tra trạng thái theo cùng tài khoản. Quản lý hoặc hủy gói mở cổng nhà cung cấp nếu khả dụng.',
 'Ví dụ: Đăng nhập tài khoản đã dùng để mua rồi kiểm tra quyền. Pro hết hạn không xóa lịch sử tập hoặc chặn xuất dữ liệu cá nhân. Kiểm tra biên lai và trạng thái trước khi thử trả tiền lại.',
]),
article('troubleshooting','troubleshoot','profile','troubleshooting',['Troubleshooting and common questions','Khắc phục lỗi và câu hỏi thường gặp'],'faq forgot password not saving stats slow verification offline install errors lỗi không lưu loi dang nhap',['account','sync','workout'],[
 'Start with the problem cards below. Verify what is saved on this device before attempting a restore or clearing browser data.',
],[
 'Chọn vấn đề bên dưới. Kiểm tra mục nào đã lưu trên thiết bị trước khi khôi phục hoặc xóa dữ liệu trình duyệt.',
]),
];

const faqRows=[
 ['login','account','Cannot sign in','Không đăng nhập được','Wrong account, password or connection.','Sai tài khoản, mật khẩu hoặc lỗi mạng.','Check the email and connection. Try password reset. Confirm you are using the email form in Profile.','Kiểm tra email và mạng. Thử đặt lại mật khẩu. Dùng biểu mẫu email ở Cá nhân.'],
 ['reset','account','Forgot my password','Quên mật khẩu','A reset email may be filtered or delayed.','Thư đặt lại có thể chậm hoặc vào thư rác.','Enter your account email in Profile, select Send password reset and check inbox and spam. Use the newest link.','Nhập email ở Cá nhân, gửi yêu cầu đặt lại rồi kiểm tra hộp thư và thư rác. Dùng liên kết mới nhất.'],
 ['verify','account','Verification email is missing','Không thấy thư xác minh','Inbox filtering, a typo or temporary delivery failure.','Bộ lọc thư, sai địa chỉ hoặc gửi thư tạm lỗi.','Check the signed-in address. Open spam, then request a new verification email from Profile. Reload after verifying.','Kiểm tra địa chỉ đăng nhập, hộp thư rác rồi gửi lại thư xác minh từ Cá nhân. Tải lại sau khi xác minh.'],
 ['missing-history','sync','Workout history is missing','Thiếu lịch sử tập','Wrong account, wrong browser or an unsaved draft.','Sai tài khoản, trình duyệt hoặc buổi vẫn là bản nháp.','Check the date filter, account and original browser. Look for Resume on Today, then check the source device before restoring.','Kiểm tra khoảng ngày, tài khoản và trình duyệt gốc. Tìm nút Tiếp tục tập ở Hôm nay rồi kiểm tra máy nguồn trước khi khôi phục.'],
 ['save-workout','workout','Workout will not save','Không lưu được buổi tập','No valid completed set, invalid effort or local storage failure.','Chưa có hiệp hợp lệ đã đánh dấu, mức gắng sức sai hoặc lỗi lưu cục bộ.','Keep the draft open. Correct highlighted values, check a completed row and retry Finish workout.','Giữ bản nháp đang mở. Chỉnh giá trị được báo lỗi, đánh dấu hiệp đã xong rồi thử Kết thúc buổi tập.'],
 ['sync-failure','sync','Devices do not match','Dữ liệu giữa hai máy khác nhau','Different accounts, an offline device or a cloud revision conflict.','Khác tài khoản, máy đang ngoại tuyến hoặc xung đột phiên bản cloud.','Check both account emails and connectivity. Export the newest copy before manually saving or loading from the account.','Kiểm tra email trên hai máy và kết nối. Xuất bản mới nhất trước khi lưu hoặc tải thủ công từ tài khoản.'],
 ['timer','rest','Rest timer is silent or missing','Không thấy hoặc không nghe đồng hồ nghỉ','A set was not checked, or sound and vibration are restricted.','Chưa đánh dấu hiệp hoặc thiết bị giới hạn âm thanh/rung.','Stay in the workout, check a completed working set and inspect the countdown. Check volume, focus mode and the exercise rest setting.','Ở màn hình buổi tập, đánh dấu hiệp chính rồi xem đồng hồ. Kiểm tra âm lượng, chế độ tập trung và thời gian nghỉ của bài.'],
 ['exercise-history','swap','An exercise shows no previous record','Bài tập không hiện lịch sử trước','A different variation or a non-comparable setup was used.','Bạn ghi một biến thể khác hoặc thiết lập không tương thích.','Check the exact exercise name and earlier completed working sets. Review warm-up status and per-side settings.','Kiểm tra đúng tên bài và các hiệp chính đã hoàn tất. Xem loại hiệp và thiết lập theo mỗi bên.'],
 ['stats','progress','Workout statistics look wrong','Thống kê tập có vẻ sai','A date range, unit or set type differs.','Khoảng thời gian, đơn vị hoặc loại hiệp khác nhau.','Open the underlying session from Progress. Compare working sets, drop sets, measured time and per-side targets with the calculation guide.','Mở buổi gốc từ Tiến độ. Đối chiếu hiệp chính, hiệp giảm tạ, thời gian và thiết lập mỗi bên với hướng dẫn tính.'],
 ['no-progression','progression','No load increase is suggested','Không có gợi ý tăng tạ','Not enough matching sessions, effort values or a load increment.','Thiếu buổi tương thích, dữ liệu gắng sức hoặc bước tăng tạ.','Check the past completed sets and progression settings. Continue logging your actual effort and reps.','Kiểm tra hiệp đã lưu và tùy chọn tăng tải. Tiếp tục ghi đúng số lần và mức gắng sức thực tế.'],
 ['no-swap','swap','No suitable Smart Swap','Đổi bài không có lựa chọn phù hợp','Filtered equipment or no linked alternative.','Dụng cụ bị lọc hoặc bài chưa có lựa chọn liên kết.','Widen the equipment filter. If appropriate, choose a compatible movement manually from the library.','Mở rộng bộ lọc dụng cụ. Nếu phù hợp, chọn thủ công một bài trong thư viện.'],
 ['nutrition-mismatch','nutrition','Nutrition totals look wrong','Tổng dinh dưỡng có vẻ sai','Serving basis, quantity or missing nutrients.','Sai cơ sở khẩu phần, số lượng hoặc thiếu chất dinh dưỡng.','Compare the label with per 100 g/ml and portion units. Correct the meal entry and verify the selected date.','Đối chiếu nhãn với giá trị trên 100 g/ml và đơn vị khẩu phần. Sửa mục rồi kiểm tra ngày đã chọn.'],
 ['scanner','meal-ai','AI meal analysis fails','AI phân tích bữa ăn gặp lỗi','AI may be unavailable, permission or photo format may be wrong, or the quota may be reached.','AI có thể chưa bật, quyền hoặc định dạng ảnh không hợp lệ, hoặc đã đạt giới hạn.','Read the panel status. Check sign-in and connectivity. Try a description or enter the food manually.','Đọc trạng thái trong phần AI. Kiểm tra đăng nhập và kết nối. Thử mô tả món hoặc ghi thủ công.'],
 ['slow','sync','FITSPACE loads slowly','FITSPACE tải chậm','The connection may be slow or a demo may be loading.','Mạng chậm hoặc đang tải minh họa.','Open an app screen without a video, wait for the offline-ready indicator and reopen after saving a draft.','Mở màn hình không có video, chờ báo ngoại tuyến sẵn sàng và mở lại sau khi lưu nháp.'],
 ['offline','sync','Offline mode does not work','Không dùng được ngoại tuyến','The app may not have finished caching, or the feature needs a server.','App chưa lưu đệm xong hoặc tính năng cần máy chủ.','Open online once, check offline readiness and reopen in the same browser. Leave cloud and AI actions for when you reconnect.','Mở online một lần, xem trạng thái ngoại tuyến rồi dùng lại cùng trình duyệt. Chờ có mạng trước khi đồng bộ hoặc dùng AI.'],
 ['install','sync','Cannot install FITSPACE','Không cài được FITSPACE','The browser or embedded web view may not show the install option.','Trình duyệt hoặc màn hình web nhúng có thể không hiện nút cài.','Open the site in your system browser. Try Install in Profile, the browser menu, or Share → Add to Home Screen in Safari.','Mở trang trong trình duyệt hệ thống. Thử Cài đặt ở Cá nhân, menu trình duyệt hoặc Chia sẻ → Thêm vào MH chính trong Safari.'],
 ['permissions','reminders','Notification permission is denied','Quyền thông báo bị chặn','Site permission was denied or the device does not support the feature.','Bạn đã từ chối quyền hoặc thiết bị chưa hỗ trợ.','Use in-app reminders, or allow notifications in site settings and return to Profile → Workout reminders.','Dùng lời nhắc trong app hoặc cấp lại quyền cho trang rồi quay lại Cá nhân → Nhắc lịch tập.'],
 ['billing','membership','Subscription or payment issue','Lỗi gói hoặc thanh toán','Different account, provider status or billing unavailable.','Khác tài khoản, trạng thái nhà cung cấp hoặc thanh toán chưa mở.','Check Profile → Free vs Pro and the provider receipt. If available, Restore web purchase using the same account before attempting another purchase.','Kiểm tra Cá nhân → So sánh Free và Pro và biên lai. Nếu có, Khôi phục giao dịch web bằng cùng tài khoản trước khi thử mua lại.'],
];
export const faqs=faqRows.map(([id,related,en,vi,causeEn,causeVi,fixEn,fixVi])=>({
 id,related,title:bilingual(en,vi),cause:bilingual(causeEn,causeVi),steps:bilingual(fixEn,fixVi),
}));

const terms=[
 ['rep','Rep','Lần lặp','One complete repetition.','Một lần thực hiện trọn động tác.','Lower and return from one squat.','Hạ rồi đứng lên một lần squat.','workout','set'],
 ['set','Set','Hiệp','A group of repetitions.','Một nhóm các lần lặp.','Ten squats in a row make one set.','Mười lần squat liên tiếp là một hiệp.','workout','rep'],
 ['working','Working Set','Hiệp chính','A set counted toward the intended training work.','Hiệp được tính vào phần tập chính.','Log the three planned squat sets as working.','Ghi ba hiệp squat theo kế hoạch là hiệp chính.','workout','warmup'],
 ['warmup','Warm-up Set','Hiệp khởi động','A preparatory set before the main work.','Hiệp chuẩn bị trước phần tập chính.','Do an easy squat set before the planned sets.','Squat nhẹ một hiệp trước các hiệp chính.','workout','working'],
 ['drop','Drop Set','Hiệp giảm tạ','A set continued or followed immediately with less load.','Hiệp tiếp tục hoặc nối ngay sau khi giảm tạ.','Drop from 12 kg to 8 kg after a curl set.','Giảm từ 12 kg xuống 8 kg sau hiệp cuốn tay.','workout','working'],
 ['superset','Superset','Hiệp ghép','Two exercises performed back to back.','Hai bài nối tiếp với ít hoặc không nghỉ giữa bài.','Curl, then triceps extension. Log each separately in FITSPACE.','Cuốn tay rồi duỗi tay sau. Ghi riêng từng bài trong FITSPACE.','workout','set'],
 ['rpe','RPE','Mức gắng sức cảm nhận','A subjective effort rating on a 1–10 scale in FITSPACE.','Điểm gắng sức tự đánh giá theo thang 1–10 trong FITSPACE.','RPE 8 commonly corresponds to about two reps left.','RPE 8 thường tương ứng còn khoảng hai lần.','progression','rir'],
 ['rir','RIR','Số lần còn dư','Estimated reps you could still perform.','Số lần ước tính bạn còn làm được.','Stop at 8 reps knowing you could do about 2 more.','Dừng ở 8 lần khi ước tính còn làm được khoảng 2 lần.','workout','rpe'],
 ['overload','Progressive Overload','Tăng tải dần','Increase training demand gradually.','Tăng dần yêu cầu tập.','Improve reps before adding more weight.','Tăng số lần trước khi tăng tạ.','progression','double'],
 ['double','Double Progression','Tiến triển kép','Progress reps within a range, then increase load.','Tăng số lần trong khoảng mục tiêu rồi tăng tải.','Build toward 3 × 12 before moving up in load.','Tiến tới 3 × 12 trước khi tăng tạ.','progression','overload'],
 ['pr','Personal Record','Kỷ lục cá nhân','Your best recorded result for one exercise and metric.','Kết quả tốt nhất đã ghi của một bài theo một chỉ số.','Improve your bench press best from 40 to 42.5 kg.','Cải thiện mốc đẩy ngực từ 40 lên 42,5 kg.','progress','e1rm'],
 ['e1rm','Estimated One-Rep Max','Mức tạ tối đa một lần ước tính','An estimate of a one-rep maximum derived from a set. No e1RM dashboard is provided.','Ước tính tạ tối đa một lần từ một hiệp. FITSPACE chưa có biểu đồ e1RM.','A calculator might estimate a max from a set of five.','Có thể ước tính mức tối đa từ một hiệp năm lần.','progress','pr'],
 ['volume','Training Volume','Khối lượng tập','In FITSPACE external volume is weight × reps across eligible sets.','Trong FITSPACE, khối lượng tạ ngoài tính tạ × số lần qua các hiệp phù hợp.','Two sets of ten at 20 kg contribute 400 kg.','Hai hiệp mười lần ở 20 kg đóng góp 400 kg.','progress','working'],
 ['intensity','Training Intensity','Cường độ tập','Training demand measured through load or perceived effort.','Độ nặng của việc tập, có thể xét theo tải hoặc gắng sức.','A heavier set at equal reps can demand more effort.','Hiệp nặng hơn với cùng số lần có thể cần gắng sức hơn.','progression','rpe'],
 ['frequency','Training Frequency','Tần suất tập','How often you train in a period.','Mức thường xuyên tập trong một khoảng thời gian.','Three saved workouts this week.','Ba buổi đã lưu trong tuần này.','progress','working'],
 ['compound','Compound Exercise','Bài đa khớp','An exercise that moves multiple joints.','Bài dùng nhiều khớp trong động tác.','A squat uses hips and knees.','Squat dùng khớp hông và gối.','library','isolation'],
 ['isolation','Isolation Exercise','Bài cô lập','A movement focused on a target muscle, often using one main joint.','Động tác tập trung một nhóm cơ, thường ưu tiên một khớp.','A biceps curl mainly bends the elbow.','Cuốn tay trước chủ yếu gập khuỷu.','library','compound'],
 ['hypertrophy','Hypertrophy','Tăng kích thước cơ','An increase in muscle size over time.','Sự tăng kích thước cơ theo thời gian.','A higher training volume alone does not measure this.','Chỉ số khối lượng tập tăng không đo trực tiếp điều này.','progress','volume'],
 ['recovery','Muscle Recovery','Phục hồi cơ','The process of recovering between training efforts.','Quá trình phục hồi giữa các lần tập.','Use a scheduled rest day before the next demanding session.','Nghỉ theo lịch trước một buổi tập khó.','adaptive','intensity'],
 ['bmr','BMR','Chuyển hóa cơ bản','Energy needed under basal resting conditions.','Năng lượng cần trong điều kiện nghỉ cơ bản.','The app estimates resting energy before applying activity.','App ước tính năng lượng lúc nghỉ trước khi tính hoạt động.','tdee','tdee'],
 ['tdee','TDEE','Tổng tiêu hao năng lượng ngày','Estimated amount of energy used during the day.','Tổng năng lượng tiêu hao ước tính trong một ngày.','A more active day can use more energy.','Ngày hoạt động nhiều có thể tiêu hao hơn.','tdee','maintenance'],
 ['deficit','Calorie Deficit','Thâm hụt calo','Intake below energy expenditure.','Lượng nạp thấp hơn lượng tiêu hao.','2,000 kcal intake against estimated 2,200 kcal maintenance.','Nạp 2.000 kcal với mức duy trì ước tính 2.200 kcal.','tdee','maintenance'],
 ['surplus','Calorie Surplus','Thặng dư calo','Intake above energy expenditure.','Lượng nạp cao hơn lượng tiêu hao.','2,400 kcal intake against estimated 2,200 kcal maintenance.','Nạp 2.400 kcal với mức duy trì ước tính 2.200 kcal.','tdee','maintenance'],
 ['macros','Macronutrients','Chất đa lượng','Protein, carbohydrates and fat in nutrition tracking.','Đạm, tinh bột và chất béo trong nhật ký dinh dưỡng.','A meal can contain protein from tofu and carbs from rice.','Một bữa có thể có đạm từ đậu phụ và tinh bột từ cơm.','nutrition','tdee'],
 ['maintenance','Maintenance Calories','Calo duy trì','Estimated intake matching energy expenditure.','Lượng nạp ước tính cân bằng với tiêu hao.','Use TDEE as a starting estimate before observing trends.','Dùng TDEE làm ước tính ban đầu rồi quan sát xu hướng.','tdee','deficit'],
];
export const glossary=terms.map(([id,en,vi,definitionEn,definitionVi,exampleEn,exampleVi,article,related])=>({
 id,title:bilingual(en,vi),definition:bilingual(definitionEn,definitionVi),example:bilingual(exampleEn,exampleVi),article,related,
}));

export const tours=[
 ['quick-start',[['workouts','#routine-list'],['exercises','.library-heading'],['progress','.progress-heading']]],
 ['routines',[['workouts','[data-action="new"]','routine'],['workouts','#routine-list']]],
 ['workout',[['workouts','.lift-set','set'],['workouts','.workout-finish']]],
 ['rest',[['workouts','#rest-timer-slot','timer'],['workouts','.lift-set','set']]],
 ['progress',[['progress','.progress-kpis'],['progress','.progress-insight']]],
 ['progression',[['workouts','.progression-card','progression'],['profile','#progression-config']]],
 ['swap',[['workouts','[data-action^="swap:"]','swap'],['exercises','.library-heading']]],
 ['nutrition',[['nutrition','#nutrition-meal','meal'],['nutrition','#nutrition-date','meal']]],
 ['adaptive',[['exercises','.adaptive-train-entry'],['workouts','.today-focus']]],
 ['wrapped',[['progress','.wrapped-entry'],['progress','.progress-heading']]],
];
