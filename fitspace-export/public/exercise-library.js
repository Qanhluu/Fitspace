const movementGroups={
  horizontal_press:'bench db-bench machine-press hammer-chest-press close-grip-bench band-chest-press',
  incline_press:'incline-bench incline-db-press incline-machine smith-incline-press',
  chest_fly:'cable-fly pec-deck db-fly flat-db-fly',
  push_up:'pushup weighted-pushup deficit-pushup',
  dip:'weighted-chest-dip weighted-bench-dip machine-triceps-dip',
  vertical_pull:'pull-up weighted-pullup chinup lat-pulldown cable-pulldown wide-pulldown close-pulldown',
  horizontal_pull:'row single-cable-row inverted-row seated-cable-row barbell-row close-barbell-row supported-row t-bar-row',
  straight_arm_pull:'straight-arm-pulldown db-pullover',
  overhead_press:'press machine-shoulder barbell-ohp seated-db-shoulder-press arnold-press pike-pushup',
  lateral_raise:'lateral-raise machine-lateral cable-lateral behind-body-lateral',
  rear_delt:'reverse-fly cable-reverse-fly db-reverse-fly rope-face-pull band-pull-apart band-face-pull',
  front_raise:'cable-front-raise db-front-raise',
  elbow_flexion:'curl incline-curl cable-curl preacher-curl concentration-curl barbell-curl ez-curl bayesian-curl hammer-curl reverse-curl cable-reverse-curl',
  elbow_extension:'overhead-extension db-overhead-extension bodyweight-extension ez-skull-crusher db-kickback pushdown bar-pushdown band-triceps-pushdown close-grip-bench weighted-bench-dip machine-triceps-dip',
  squat:'squat front-squat goblet-squat hack-squat pendulum-squat leg-press kb-front-squat sissy-squat',
  single_leg_squat:'split-squat bodyweight-split cable-lunge',
  knee_extension:'leg-extension sissy-squat',
  hip_hinge:'deadlift conventional-deadlift sumo-deadlift db-rdl pull-through back-extension-45 kb-deadlift kb-swing',
  hip_extension:'hip-thrust cable-glute-kickback',
  knee_flexion:'seated-leg-curl lying-leg-curl standing-leg-curl sliding-curl glute-ham-raise band-leg-curl',
  hip_abduction:'hip-abduction abduction-machine side-lying-abduction',
  calf_raise:'standing-calf db-calf bodyweight-calf leg-press-calf',
  seated_calf_raise:'seated-calf db-seated-calf bodyweight-bent-calf',
  anti_extension:'plank ab-wheel',
  trunk_flexion:'cable-crunch machine-crunch reverse-crunch',
  hanging_hip_flexion:'hanging-knee-raise hanging-leg-raise',
  trunk_rotation:'cable-woodchop band-woodchop',
  loaded_carry:'farmers-walk kb-suitcase-carry',
};
export const movementPatternKeys=Object.keys(movementGroups);
const patternsById=Object.fromEntries(Object.entries(movementGroups).flatMap(([pattern,ids])=>ids.split(' ').map(id=>[id,pattern])));
const beginner='machine-press pec-deck machine-lateral machine-shoulder leg-press leg-extension seated-leg-curl lying-leg-curl standing-calf seated-calf cable-crunch machine-crunch reverse-crunch pushup plank goblet-squat hip-thrust bodyweight-split bodyweight-calf side-lying-abduction band-chest-press band-pull-apart band-face-pull band-leg-curl band-triceps-pushdown kb-front-squat';
const advanced='conventional-deadlift sumo-deadlift weighted-pullup weighted-chest-dip weighted-bench-dip weighted-pushup ab-wheel glute-ham-raise sissy-squat kb-swing';
const difficultyById={...Object.fromEntries(beginner.split(' ').map(id=>[id,'beginner'])),...Object.fromEntries(advanced.split(' ').map(id=>[id,'advanced']))};
const alternativesByGroup=[
  'bench db-bench machine-press hammer-chest-press band-chest-press',
  'incline-bench incline-db-press incline-machine smith-incline-press',
  'cable-fly pec-deck db-fly flat-db-fly',
  'pushup weighted-pushup deficit-pushup band-chest-press',
  'lat-pulldown cable-pulldown wide-pulldown close-pulldown pull-up weighted-pullup chinup',
  'row single-cable-row inverted-row seated-cable-row barbell-row close-barbell-row supported-row t-bar-row',
  'straight-arm-pulldown db-pullover',
  'press machine-shoulder barbell-ohp seated-db-shoulder-press arnold-press pike-pushup',
  'lateral-raise machine-lateral cable-lateral behind-body-lateral',
  'reverse-fly cable-reverse-fly db-reverse-fly rope-face-pull band-pull-apart band-face-pull',
  'cable-front-raise db-front-raise',
  'curl cable-curl barbell-curl ez-curl preacher-curl incline-curl concentration-curl bayesian-curl',
  'hammer-curl reverse-curl cable-reverse-curl',
  'overhead-extension db-overhead-extension ez-skull-crusher bodyweight-extension db-kickback',
  'pushdown bar-pushdown band-triceps-pushdown',
  'weighted-chest-dip machine-triceps-dip weighted-bench-dip close-grip-bench',
  'squat front-squat goblet-squat hack-squat pendulum-squat leg-press kb-front-squat',
  'split-squat bodyweight-split cable-lunge',
  'leg-extension sissy-squat',
  'deadlift conventional-deadlift sumo-deadlift db-rdl kb-deadlift back-extension-45',
  'kb-swing pull-through hip-thrust cable-glute-kickback',
  'seated-leg-curl lying-leg-curl standing-leg-curl sliding-curl glute-ham-raise band-leg-curl',
  'hip-abduction abduction-machine side-lying-abduction',
  'standing-calf db-calf bodyweight-calf leg-press-calf',
  'seated-calf db-seated-calf bodyweight-bent-calf',
  'plank ab-wheel',
  'cable-crunch machine-crunch reverse-crunch',
  'hanging-knee-raise hanging-leg-raise',
  'cable-woodchop band-woodchop',
  'farmers-walk kb-suitcase-carry',
];
const alternativesById=Object.fromEntries(alternativesByGroup.flatMap(group=>{
  const ids=group.split(' ');return ids.map(id=>[id,ids.filter(other=>other!==id)]);
}));
export const supportedMuscles=['pec','lats','trap','erectors','delt','bi','tri','forearm','quad','ham','glutes','adductors','calf','abs','hip-flexor'];
export const supportedEquipment=['barbell','dumbbell','cable','machine','kettlebell','resistance-band','bodyweight'];
export const supportedGroups=['chest','back','shoulders','arms','legs','core'];
const movementGuides={
  horizontal_press:{en:['Set your feet and brace your torso; keep the wrists stacked over the elbows.','Lower the handles or weight toward the mid-chest with the elbows slightly below shoulder level.','Press smoothly until the arms are nearly straight without shrugging.'],vi:['Đặt chân vững, siết thân người và giữ cổ tay thẳng trên khuỷu tay.','Hạ tay cầm hoặc tạ về ngang giữa ngực, khuỷu hơi thấp hơn vai.','Đẩy lên có kiểm soát đến khi tay gần duỗi thẳng, không nhún vai.'],breathEn:'Inhale while lowering; exhale while pressing.',breathVi:'Hít vào khi hạ tạ; thở ra khi đẩy.',mistakeEn:'Avoid bouncing, flaring the elbows straight out, or lifting the hips.',mistakeVi:'Tránh nảy tạ, xoè khuỷu ngang vai hoặc nhấc hông khỏi ghế.'},
  incline_press:{en:['Set the bench to a moderate incline and brace with the shoulder blades supported.','Lower the weight toward the upper chest while keeping the forearms vertical.','Press up and slightly inward without losing shoulder position.'],vi:['Chỉnh ghế nghiêng vừa phải, tựa bả vai chắc và siết thân người.','Hạ tạ về phía ngực trên, giữ cẳng tay gần thẳng đứng.','Đẩy lên và hơi hướng vào trong, không để vai trượt khỏi vị trí.'],breathEn:'Inhale on the descent; exhale as you press.',breathVi:'Hít vào khi hạ; thở ra khi đẩy.',mistakeEn:'Avoid setting the bench excessively steep or arching to turn it into a flat press.',mistakeVi:'Tránh chỉnh ghế quá dốc hoặc ưỡn lưng để biến động tác thành đẩy ngang.'},
  chest_fly:{en:['Keep a soft bend in the elbows and set the shoulders down and back.','Bring the hands together in a wide arc, stopping before the shoulders roll forward.','Return slowly until the chest is stretched comfortably.'],vi:['Giữ khuỷu hơi cong, hạ vai và kéo bả vai ổn định.','Khép hai tay theo cung rộng, dừng trước khi vai cuộn ra trước.','Mở tay chậm đến khi ngực được kéo giãn trong tầm thoải mái.'],breathEn:'Exhale as the hands come together; inhale as they open.',breathVi:'Thở ra khi khép tay; hít vào khi mở tay.',mistakeEn:'Avoid turning the fly into a press or forcing an uncomfortable shoulder stretch.',mistakeVi:'Tránh biến động tác thành đẩy ngực hoặc cố kéo giãn vai gây khó chịu.'},
  push_up:{en:['Set hands just outside shoulder width and brace the body in a straight line.','Lower the chest between the hands while the elbows track diagonally back.','Push the floor away and finish without letting the hips sag.'],vi:['Đặt tay rộng hơn vai một chút, siết người thành một đường thẳng.','Hạ ngực giữa hai tay, khuỷu hướng chéo về phía sau.','Đẩy sàn ra xa và kết thúc mà không để hông võng.'],breathEn:'Inhale as you lower; exhale as you push.',breathVi:'Hít vào khi hạ; thở ra khi đẩy lên.',mistakeEn:'Avoid flared elbows, a sagging lower back, or shortening the range.',mistakeVi:'Tránh xoè khuỷu, võng lưng dưới hoặc rút ngắn biên độ.'},
  dip:{en:['Use stable parallel handles or a secure bench; brace before lowering.','Bend the elbows and lower only through a comfortable shoulder range.','Press back up without bouncing or locking the elbows aggressively.'],vi:['Dùng tay xà song song hoặc ghế chắc chắn; siết thân người trước khi hạ.','Gập khuỷu và chỉ hạ trong biên độ vai thoải mái.','Đẩy lên, không nảy ở đáy hoặc khóa khuỷu quá mạnh.'],breathEn:'Inhale on the descent; exhale while pressing up.',breathVi:'Hít vào khi hạ; thở ra khi đẩy lên.',mistakeEn:'Avoid dropping deeper than shoulder comfort allows or letting the shoulders roll forward.',mistakeVi:'Tránh hạ sâu quá mức vai chịu được hoặc để vai cuộn ra trước.'},
  vertical_pull:{en:['Set a stable grip and start with the shoulders away from the ears.','Drive the elbows down toward the ribs; keep the torso controlled.','Return until the arms lengthen without losing shoulder control.'],vi:['Nắm chắc tay cầm và bắt đầu với vai không nhún sát tai.','Kéo khuỷu xuống về phía sườn, giữ thân người ổn định.','Trả tay lên đến khi tay duỗi dài mà vẫn kiểm soát được vai.'],breathEn:'Exhale as you pull; inhale as you return.',breathVi:'Thở ra khi kéo; hít vào khi trả tay.',mistakeEn:'Avoid swinging, pulling behind the neck, or shrugging through the pull.',mistakeVi:'Tránh đung đưa, kéo ra sau gáy hoặc nhún vai khi kéo.'},
  horizontal_pull:{en:['Brace your trunk and set the shoulders without rounding the lower back.','Pull the elbows toward the torso and pause briefly without shrugging.','Extend the arms slowly while keeping the torso still.'],vi:['Siết thân người, giữ vai ổn định và không gù lưng dưới.','Kéo khuỷu về phía thân, dừng nhẹ mà không nhún vai.','Duỗi tay chậm, giữ thân người không lắc.'],breathEn:'Exhale on the pull; inhale on the controlled return.',breathVi:'Thở ra khi kéo; hít vào khi trả tay có kiểm soát.',mistakeEn:'Avoid jerking, excessive torso rotation, or rounding the back to reach farther.',mistakeVi:'Tránh giật tạ, xoay thân quá mức hoặc gù lưng để kéo xa hơn.'},
  straight_arm_pull:{en:['Set the cable or dumbbell path and keep a small, fixed bend in the elbows.','Move from the shoulders to bring the hands toward the hips.','Return overhead slowly without arching the lower back.'],vi:['Chỉnh hướng cáp hoặc tạ, giữ khuỷu hơi cong và không đổi góc.','Chuyển động từ khớp vai để đưa tay về phía hông.','Đưa tay trở lại chậm, không ưỡn lưng dưới.'],breathEn:'Exhale as the arms move down; inhale as they return.',breathVi:'Thở ra khi đưa tay xuống; hít vào khi trả tay lên.',mistakeEn:'Avoid bending the elbows to turn it into a pressdown or using momentum.',mistakeVi:'Tránh gập khuỷu biến bài thành ấn tay sau hoặc dùng đà.'},
  overhead_press:{en:['Stand or sit tall, brace the abdomen and begin with the weights near shoulder level.','Press overhead in a controlled path while keeping the ribs stacked over the pelvis.','Lower to the starting position without letting the shoulders shrug.'],vi:['Đứng hoặc ngồi thẳng, siết bụng và bắt đầu với tạ ngang vai.','Đẩy tạ qua đầu có kiểm soát, giữ lồng ngực trên xương chậu.','Hạ về vị trí ban đầu, tránh nhún vai.'],breathEn:'Exhale while pressing; inhale as you lower.',breathVi:'Thở ra khi đẩy; hít vào khi hạ.',mistakeEn:'Avoid leaning back, flaring the ribs, or forcing a painful overhead range.',mistakeVi:'Tránh ngả lưng, ưỡn lồng ngực hoặc ép biên độ qua đầu gây đau.'},
  lateral_raise:{en:['Stand tall with a slight elbow bend and the weights beside the thighs.','Raise the arms out to the sides to about shoulder height, leading with the elbows.','Lower slowly without swinging the torso.'],vi:['Đứng thẳng, khuỷu hơi cong và tạ ở hai bên đùi.','Nâng tay sang hai bên đến khoảng ngang vai, dẫn chuyển động bằng khuỷu.','Hạ chậm, không lắc thân người.'],breathEn:'Exhale while raising; inhale while lowering.',breathVi:'Thở ra khi nâng; hít vào khi hạ.',mistakeEn:'Avoid shrugging, swinging, or lifting well above shoulder height.',mistakeVi:'Tránh nhún vai, vung tạ hoặc nâng cao quá mức ngang vai.'},
  rear_delt:{en:['Set the cable, band, or machine so the shoulders can move freely.','Open the arms and guide the elbows outward while keeping the neck relaxed.','Return slowly and keep tension without letting the shoulders roll forward.'],vi:['Chỉnh cáp, dây hoặc máy để vai chuyển động tự do.','Mở tay, đưa khuỷu ra ngoài và giữ cổ thả lỏng.','Khép tay chậm, duy trì lực căng và không để vai cuộn ra trước.'],breathEn:'Exhale as the arms open; inhale on the return.',breathVi:'Thở ra khi mở tay; hít vào khi khép tay.',mistakeEn:'Avoid turning it into a shrug or using a heavy load that shortens the range.',mistakeVi:'Tránh biến bài thành nhún vai hoặc dùng tạ quá nặng khiến biên độ bị rút ngắn.'},
  front_raise:{en:['Stand tall with the weights in front and elbows softly bent.','Raise the arms in front to about shoulder height without leaning back.','Lower under control to the start.'],vi:['Đứng thẳng, cầm tạ phía trước và giữ khuỷu hơi cong.','Nâng tay ra trước đến khoảng ngang vai, không ngả người ra sau.','Hạ có kiểm soát về vị trí đầu.'],breathEn:'Exhale as you raise; inhale as you lower.',breathVi:'Thở ra khi nâng; hít vào khi hạ.',mistakeEn:'Avoid swinging the torso or lifting higher than needed.',mistakeVi:'Tránh vung thân hoặc nâng cao hơn mức cần thiết.'},
  elbow_flexion:{en:['Keep the upper arms close to the torso or supported as the variation requires.','Bend the elbows to curl the load without moving the shoulders forward.','Lower slowly until the elbows approach full extension.'],vi:['Giữ bắp tay trên sát thân hoặc tựa chắc theo biến thể bài tập.','Gập khuỷu để cuốn tạ, không đưa vai ra trước.','Hạ chậm đến khi khuỷu gần duỗi thẳng.'],breathEn:'Exhale while curling; inhale as you lower.',breathVi:'Thở ra khi cuốn tạ; hít vào khi hạ.',mistakeEn:'Avoid swinging the torso, drifting the elbows, or dropping the weight quickly.',mistakeVi:'Tránh đung đưa thân, để khuỷu trôi hoặc thả tạ rơi nhanh.'},
  elbow_extension:{en:['Set the shoulders and keep the upper arms stable in the chosen position.','Straighten the elbows through a comfortable range without moving the shoulders.','Return slowly, stopping before the load pulls the joints out of position.'],vi:['Ổn định vai và giữ bắp tay trên cố định theo tư thế bài tập.','Duỗi khuỷu trong biên độ thoải mái, không chuyển động từ vai.','Trở về chậm, dừng trước khi lực kéo làm khớp lệch vị trí.'],breathEn:'Exhale as you extend; inhale as you bend the elbows.',breathVi:'Thở ra khi duỗi; hít vào khi gập khuỷu.',mistakeEn:'Avoid flaring the elbows, swinging, or forcing a painful stretch.',mistakeVi:'Tránh xoè khuỷu, vung người hoặc ép giãn gây đau.'},
  squat:{en:['Set a balanced stance, brace the trunk and keep the whole foot grounded.','Bend the hips and knees together, tracking the knees in line with the toes.','Stand by pushing through the floor while keeping the torso braced.'],vi:['Đứng vững, siết thân người và giữ cả bàn chân tiếp xúc sàn.','Gập hông và gối đồng thời, để gối đi cùng hướng mũi chân.','Đứng lên bằng cách đẩy sàn, duy trì thân người ổn định.'],breathEn:'Inhale and brace before descending; exhale as you stand.',breathVi:'Hít vào, siết bụng trước khi hạ; thở ra khi đứng lên.',mistakeEn:'Avoid heels lifting, knees collapsing inward, or depth that makes the back lose position.',mistakeVi:'Tránh nhấc gót, để gối đổ vào trong hoặc hạ sâu đến mức mất tư thế lưng.'},
  single_leg_squat:{en:['Set a stable split stance and hold support if needed.','Lower under control, keeping the front knee aligned over the foot.','Drive through the front foot to return without pushing off the rear leg excessively.'],vi:['Vào tư thế chân trước sau vững, có thể bám điểm tựa nếu cần.','Hạ người có kiểm soát, giữ gối chân trước thẳng hướng bàn chân.','Đạp qua bàn chân trước để đứng lên, không đẩy quá nhiều bằng chân sau.'],breathEn:'Inhale while lowering; exhale as you rise.',breathVi:'Hít vào khi hạ; thở ra khi đứng lên.',mistakeEn:'Avoid losing balance, letting the front knee cave inward, or bouncing at the bottom.',mistakeVi:'Tránh mất thăng bằng, để gối trước đổ vào trong hoặc nảy ở đáy.'},
  knee_extension:{en:['Align the knee joint with the machine pivot or set a stable bodyweight position.','Straighten the knee smoothly through a comfortable range.','Bend the knee slowly to return without letting the load slam.'],vi:['Căn khớp gối với trục máy hoặc vào tư thế tập tự trọng vững chắc.','Duỗi gối mượt trong biên độ thoải mái.','Gập gối chậm để trở về, không để tạ va mạnh.'],breathEn:'Exhale as you straighten the knee; inhale as you bend.',breathVi:'Thở ra khi duỗi gối; hít vào khi gập.',mistakeEn:'Avoid swinging the load or snapping the knee into lockout.',mistakeVi:'Tránh vung tạ hoặc giật gối khóa cứng.'},
  hip_hinge:{en:['Set the feet and brace; keep the weight close to the body.','Push the hips back with a soft knee bend while maintaining a neutral spine.','Drive the hips forward to stand; stop when the body is tall without leaning back.'],vi:['Đặt chân vững, siết thân người và giữ tạ sát cơ thể.','Đẩy hông ra sau, gối hơi chùng và giữ cột sống trung lập.','Đưa hông về trước để đứng thẳng; không ngả lưng quá mức.'],breathEn:'Inhale and brace before lowering; exhale as you stand or extend the hips.',breathVi:'Hít vào, siết bụng trước khi hạ; thở ra khi đứng lên hoặc duỗi hông.',mistakeEn:'Avoid rounding the back, letting the load drift away, or turning the hinge into a squat.',mistakeVi:'Tránh gù lưng, để tạ rời xa thân hoặc biến gập hông thành squat.'},
  hip_extension:{en:['Brace the trunk and keep the pelvis square and stable.','Extend the hip by driving the thigh back or raising the hips, as the variation requires.','Return slowly without arching the lower back.'],vi:['Siết thân người, giữ xương chậu cân bằng và ổn định.','Duỗi hông bằng cách đưa đùi ra sau hoặc nâng hông theo biến thể.','Trở về chậm, không ưỡn lưng dưới.'],breathEn:'Exhale during hip extension; inhale as you return.',breathVi:'Thở ra khi duỗi hông; hít vào khi trở về.',mistakeEn:'Avoid rotating the pelvis, swinging the leg, or overextending the lower back.',mistakeVi:'Tránh xoay xương chậu, vung chân hoặc ưỡn quá mức lưng dưới.'},
  knee_flexion:{en:['Align the knee with the machine pivot or secure the band and body position.','Bend the knee to bring the heel toward the body while keeping the hips steady.','Straighten the knee slowly without letting the weight stack drop.'],vi:['Căn gối với trục máy hoặc cố định dây và tư thế cơ thể.','Gập gối đưa gót về phía thân, giữ hông ổn định.','Duỗi gối chậm, không để chồng tạ rơi tự do.'],breathEn:'Exhale while bending the knee; inhale as you extend.',breathVi:'Thở ra khi gập gối; hít vào khi duỗi.',mistakeEn:'Avoid lifting the hips, using momentum, or shortening the controlled range.',mistakeVi:'Tránh nhấc hông, dùng đà hoặc rút ngắn biên độ có kiểm soát.'},
  hip_abduction:{en:['Set the pelvis neutral and brace lightly against the support.','Move the thighs apart from the hips without twisting the torso.','Return slowly while keeping tension on the working muscles.'],vi:['Giữ xương chậu trung lập và siết nhẹ thân người vào điểm tựa.','Mở hai đùi từ khớp hông, không xoay thân.','Khép chân chậm, duy trì lực căng ở nhóm cơ đang tập.'],breathEn:'Exhale as the legs move apart; inhale as they return.',breathVi:'Thở ra khi mở chân; hít vào khi khép chân.',mistakeEn:'Avoid rocking the torso or using a range that rotates the pelvis.',mistakeVi:'Tránh lắc thân hoặc mở quá mức khiến xương chậu xoay.'},
  calf_raise:{en:['Place the balls of the feet securely on the step or platform.','Lower the heels under control, then rise by pointing the ankles.','Pause briefly at the top and lower through a comfortable stretch.'],vi:['Đặt chắc phần trước bàn chân lên bậc hoặc bàn đạp.','Hạ gót có kiểm soát rồi nhón bằng cách duỗi cổ chân.','Dừng nhẹ ở trên và hạ xuống trong tầm kéo giãn thoải mái.'],breathEn:'Exhale as you rise; inhale as you lower.',breathVi:'Thở ra khi nhón; hít vào khi hạ.',mistakeEn:'Avoid bouncing, rolling the ankles, or using only a tiny range.',mistakeVi:'Tránh nảy, lật cổ chân hoặc chỉ tập với biên độ rất ngắn.'},
  seated_calf_raise:{en:['Set the pad securely above the knees and place the balls of the feet on the platform.','Lower the heels, then raise them by moving through the ankles.','Pause at the top and return slowly to the stretch.'],vi:['Cố định đệm chắc trên đầu gối và đặt phần trước bàn chân lên bàn đạp.','Hạ gót rồi nhón bằng chuyển động cổ chân.','Dừng ở trên và hạ chậm về vị trí kéo giãn.'],breathEn:'Exhale while raising the heels; inhale while lowering.',breathVi:'Thở ra khi nhón gót; hít vào khi hạ.',mistakeEn:'Avoid bouncing or pushing the knees into the pad to move the load.',mistakeVi:'Tránh nảy hoặc dùng đầu gối đẩy vào đệm để nâng tạ.'},
  anti_extension:{en:['Brace the abdomen and keep the ribs down with the pelvis slightly tucked.','Move the hands or wheel away only as far as you can prevent the lower back from sagging.','Return by bringing the shoulders and hips together under control.'],vi:['Siết bụng, giữ lồng ngực hạ và hơi cuộn xương chậu.','Đưa tay hoặc bánh xe ra xa đến mức vẫn giữ lưng dưới không võng.','Thu người về có kiểm soát, đưa vai và hông cùng trở lại.'],breathEn:'Breathe steadily while braced; exhale as you return.',breathVi:'Duy trì hơi thở khi siết bụng; thở ra khi thu người về.',mistakeEn:'Avoid sagging the lower back or extending farther than trunk control allows.',mistakeVi:'Tránh võng lưng dưới hoặc duỗi xa hơn mức thân người kiểm soát được.'},
  trunk_flexion:{en:['Set the pelvis and brace so the movement can come from the trunk.','Curl the ribs toward the pelvis without pulling on the neck.','Return slowly, keeping tension rather than relaxing abruptly.'],vi:['Ổn định xương chậu và siết bụng để chuyển động đến từ thân người.','Cuộn lồng ngực về phía xương chậu, không kéo cổ.','Trở về chậm, duy trì lực căng thay vì thả lỏng đột ngột.'],breathEn:'Exhale as you curl; inhale as you return.',breathVi:'Thở ra khi cuộn thân; hít vào khi trở về.',mistakeEn:'Avoid pulling with the arms or turning the movement into a hip hinge.',mistakeVi:'Tránh kéo bằng tay hoặc biến động tác thành gập hông.'},
  hanging_hip_flexion:{en:['Hang from a secure bar with the shoulders active and legs still.','Lift the knees or legs by flexing the hips; curl the pelvis slightly at the top if controlled.','Lower slowly without swinging into the next repetition.'],vi:['Treo chắc trên xà, giữ vai chủ động và chân yên.','Nâng gối hoặc chân bằng cách gập hông; cuộn nhẹ xương chậu ở trên nếu kiểm soát được.','Hạ chậm, không đung đưa để lấy đà cho lần tiếp theo.'],breathEn:'Exhale as the legs rise; inhale as they lower.',breathVi:'Thở ra khi nâng chân; hít vào khi hạ.',mistakeEn:'Avoid swinging, shrugging passively, or using momentum instead of controlled hip flexion.',mistakeVi:'Tránh đung đưa, thả lỏng vai hoặc dùng đà thay cho động tác gập hông có kiểm soát.'},
  trunk_rotation:{en:['Stand or kneel with the cable or band anchored securely and brace the torso.','Rotate through the upper trunk and hips together within a comfortable range.','Return slowly while resisting the pull back to the anchor.'],vi:['Đứng hoặc quỳ, cố định cáp/dây chắc chắn và siết thân người.','Xoay thân trên cùng hông trong biên độ thoải mái.','Trở về chậm, kháng lại lực kéo về điểm neo.'],breathEn:'Exhale as you rotate; inhale while returning.',breathVi:'Thở ra khi xoay; hít vào khi trở về.',mistakeEn:'Avoid twisting only through the lower back or jerking the handle.',mistakeVi:'Tránh vặn riêng lưng dưới hoặc giật tay cầm.'},
  loaded_carry:{en:['Pick up the load with a braced trunk and shoulders level.','Walk with short, steady steps while keeping the ribs over the pelvis.','Set the load down with a controlled hip hinge.'],vi:['Nhấc tạ với thân người siết chắc và hai vai cân bằng.','Đi bước ngắn, vững, giữ lồng ngực thẳng trên xương chậu.','Đặt tạ xuống bằng cách gập hông có kiểm soát.'],breathEn:'Breathe steadily while maintaining trunk tension.',breathVi:'Thở đều và duy trì độ siết thân người.',mistakeEn:'Avoid leaning to one side, shrugging, or walking with uncontrolled steps.',mistakeVi:'Tránh nghiêng người, nhún vai hoặc bước đi thiếu kiểm soát.'},
};
export const normalizeExerciseSearch=value=>String(value??'').toLocaleLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').replaceAll('đ','d').replace(/[’']/g,'');
export function exerciseSearchText(item,translations={}) {
  const translatedTags=[item.group,item.equipment,item.movementPattern,item.difficulty,...item.primary,...item.secondary]
    .flatMap(key=>[key,translations[key],translations['pattern_'+key],translations['difficulty_'+key]]);
  const aliases={deadlift:'RDL Romanian Deadlift', 'farmers-walk':'Farmer Carry Farmer Walk', 'band-woodchop':'band chop'}[item.id]??'';
  return normalizeExerciseSearch([item.id,aliases,...(item.en??[]).flat(Infinity),...(item.vi??[]).flat(Infinity),...translatedTags].join(' '));
}
export function exerciseMatchesQuery(item,query,translations={}) {
  const terms=normalizeExerciseSearch(query).trim().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const content=exerciseSearchText(item,translations);
  return terms.every(term=>content.includes(term));
}
export function matchesExerciseFilters(item,{query='',muscles=[],equipment=[],difficulty=[]}={},translations={}) {
  return (!muscles.length||muscles.some(key=>item.group===key||item.primary.includes(key)||item.secondary.includes(key)))
    &&(!equipment.length||equipment.includes(item.equipment))
    &&(!difficulty.length||difficulty.includes(item.difficulty))
    &&exerciseMatchesQuery(item,query,translations);
}
export function enrichExerciseCatalog(catalog) {
  const byId=new Map(catalog.map(item=>[item.id,item]));
  for(const item of catalog) {
    item.movementPattern??=patternsById[item.id]??({chest:'horizontal_press',back:'horizontal_pull',shoulders:'overhead_press',arms:item.primary.includes('bi')||item.primary.includes('forearm')?'elbow_flexion':'elbow_extension',legs:'hip_hinge',core:'trunk_flexion'}[item.group]??'other');
    item.difficulty??=difficultyById[item.id]??'intermediate';
    const options=(alternativesById[item.id]??[]).map(id=>byId.get(id)).filter(Boolean);
    item.alternatives??=options.filter(option=>option.equipment!==item.equipment).concat(options.filter(option=>option.equipment===item.equipment)).slice(0,3)
      .map(option=>({id:option.id,equipment:option.equipment}));
    item.media??=null;
    const guide=movementGuides[item.movementPattern];
    if(guide&&item.en?.[1]?.[0]==='Set up in a stable position.') {
      item.en=[item.en[0],guide.en,guide.breathEn,guide.mistakeEn];
      item.vi=[item.vi[0],guide.vi,guide.breathVi,guide.mistakeVi];
    }
  }
  return catalog;
}
const splitSteps=value=>String(value??'').split(/\r?\n/).map(step=>step.trim()).filter(Boolean);
export function createCustomExercise(source,id,catalog=[]) {
  const primary=[...new Set(source.primary??[])],secondary=[...new Set(source.secondary??[])];
  const enSteps=splitSteps(source.stepsEn),viSteps=splitSteps(source.stepsVi);
  const required=[source.nameEn,source.nameVi,source.breathingEn,source.breathingVi,source.mistakesEn,source.mistakesVi];
  if(required.some(value=>typeof value!=='string'||!value.trim())||enSteps.length<2||viSteps.length<2) throw new TypeError('Complete the bilingual names, two or more steps, breathing and mistakes.');
  if(!supportedGroups.includes(source.group)||!supportedEquipment.includes(source.equipment)||!primary.length||primary.some(key=>!supportedMuscles.includes(key))||secondary.some(key=>!supportedMuscles.includes(key))||!['beginner','intermediate','advanced'].includes(source.difficulty)||!movementPatternKeys.includes(source.movementPattern)) throw new TypeError('Choose valid group, equipment, muscle, movement pattern and difficulty values.');
  const exerciseId=id??`custom-${globalThis.crypto?.randomUUID?.()??`${Date.now()}-${Math.random().toString(36).slice(2)}`}`;
  if(!/^custom-[a-z0-9-]{8,80}$/i.test(exerciseId)) throw new TypeError('Custom exercise ID is invalid.');
  const alternatives=source.alternatives??[];
  if(alternatives.length>3||alternatives.some(alt=>alt.id===exerciseId||!catalog.some(item=>item.id===alt.id)||!alt.equipment)) throw new TypeError('Choose up to three existing, different alternatives.');
  return {id:exerciseId,group:source.group,equipment:source.equipment,primary,secondary,
    en:[source.nameEn.trim(),enSteps,source.breathingEn.trim(),source.mistakesEn.trim()],
    vi:[source.nameVi.trim(),viSteps,source.breathingVi.trim(),source.mistakesVi.trim()],
    measure:'reps',loadMode:source.equipment==='bodyweight'?'bodyweight':source.equipment==='resistance-band'?'band':'external',movementPattern:source.movementPattern,
    difficulty:source.difficulty,alternatives:alternatives.map(alt=>({id:alt.id,equipment:alt.equipment})),media:null,custom:true};
}
