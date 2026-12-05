const copy = {
  en:['AI meal estimate','Describe the meal, including quantities if known','Take or upload a photo (JPEG, PNG, WebP; maximum 2 MB)','I agree to send this photo to OpenAI for analysis.','FITSPACE does not save submitted photos or descriptions. OpenAI may retain data for up to 30 days for abuse monitoring under its data policy. You can discard the draft or delete confirmed entries from your diary.','Analyze meal','AI analysis is unavailable. Use manual food search and entry below.','Sign in under Profile to use AI analysis.','Analyzing…','Analysis failed. Check your connection or try manual entry.','Request limit reached. Wait at least 8 seconds between requests. Daily limit: 15.','Review estimates','A photo cannot establish exact calories, oil amounts or hidden ingredients. Edit the amounts and nutrition together.','Food','Portion (g)','Low kcal','High kcal','Protein (g)','Carbs (g)','Fat (g)','Remove','Confirm and add to diary','Discard','No foods identified. Try adding a description or use manual entry.','Select a supported image under 2 MB and consent before sending it.','Diary uses the midpoint of each confirmed calorie range.','Meal added to diary.'],
  vi:['Ước tính bữa ăn bằng AI','Mô tả món ăn và số lượng nếu biết','Chụp hoặc tải ảnh (JPEG, PNG, WebP; tối đa 2 MB)','Tôi đồng ý gửi ảnh này đến OpenAI để phân tích.','FITSPACE không lưu ảnh hoặc mô tả gửi để phân tích. OpenAI có thể giữ dữ liệu tối đa 30 ngày để giám sát lạm dụng theo chính sách dữ liệu. Bạn có thể bỏ bản nháp hoặc xóa món đã xác nhận khỏi nhật ký.','Phân tích bữa ăn','Hiện chưa dùng được AI. Hãy tìm và nhập món thủ công bên dưới.','Đăng nhập trong mục Cá nhân để dùng AI.','Đang phân tích…','Phân tích thất bại. Kiểm tra kết nối hoặc nhập thủ công.','Đã chạm giới hạn. Chờ ít nhất 8 giây giữa hai lần gửi. Giới hạn 15 lượt mỗi ngày.','Kiểm tra ước tính','Ảnh không xác định được chính xác calo, lượng dầu hoặc nguyên liệu ẩn. Hãy chỉnh khẩu phần cùng các số dinh dưỡng.','Tên món','Khẩu phần (g)','Kcal thấp','Kcal cao','Đạm (g)','Tinh bột (g)','Chất béo (g)','Bỏ món','Xác nhận và thêm vào nhật ký','Bỏ bản nháp','Chưa nhận diện được món. Thử mô tả thêm hoặc nhập thủ công.','Chọn ảnh đúng định dạng dưới 2 MB và đồng ý trước khi gửi.','Nhật ký dùng điểm giữa của mỗi khoảng calo đã xác nhận.','Đã thêm bữa ăn vào nhật ký.'],
};

export async function mountMealAI(panel, lang, onConfirm) {
  const t = copy[lang] ?? copy.en;
  panel.innerHTML = `<h2>${t[0]}</h2><p role="status"></p>`;
  const status = panel.querySelector('p');
  status.textContent = t[8];
  try {
    const response = await fetch('/api/nutrition/analyze',{signal:AbortSignal.timeout(5000)});
    const availability = await response.json();
    if (!availability.configured) {status.textContent=t[6];return;}
    if (!availability.signedIn) {status.textContent=t[7];return;}
  } catch {status.textContent=t[6];return;}
  if (!panel.isConnected) return;
  status.textContent='';
  panel.insertAdjacentHTML('beforeend', `<form class="nutrition-form"><label>${t[1]}<textarea name="description" maxlength="1000"></textarea></label>
    <label>${t[2]}<input name="image" type="file" accept="image/jpeg,image/png,image/webp"></label>
    <input name="camera" type="file" accept="image/*" capture="environment" hidden>
    <button type="button" data-camera>${lang==='vi'?'Chụp ảnh':'Take photo'}</button>
    <label class="check"><input name="consent" type="checkbox">${t[3]}</label>
    <p>${t[4]} <a href="https://developers.openai.com/api/docs/guides/your-data" target="_blank" rel="noopener noreferrer">OpenAI</a></p>
    <button class="accent" type="submit">${t[5]}</button></form><div data-review></div>`);
  const form=panel.querySelector('form'), review=panel.querySelector('[data-review]');
  form.querySelector('[data-camera]').onclick=()=>form.elements.camera.click();
  for (const name of ['image','camera']) form.elements[name].onchange=()=>{
    form.elements[name==='image'?'camera':'image'].value='';
    form.elements.consent.checked=false;
  };
  form.onsubmit=async event=>{
    event.preventDefault();
    const file=form.elements.camera.files[0]??form.elements.image.files[0], consent=form.elements.consent.checked;
    if (file && (!consent || file.size>2_000_000 || !['image/jpeg','image/png','image/webp'].includes(file.type))) {status.textContent=t[24];return;}
    const description=form.elements.description.value.trim();
    if (!description && !file) {status.textContent=t[23];return;}
    const button=form.querySelector('[type=submit]');
    button.disabled=true;
    status.textContent=t[8];
    review.replaceChildren();
    try {
      const image=file?await new Promise((resolve,reject)=>{
        const reader=new FileReader();
        reader.onload=()=>resolve(reader.result);
        reader.onerror=reject;
        reader.readAsDataURL(file);
      }):null;
      const response=await fetch('/api/nutrition/analyze',{method:'POST',signal:AbortSignal.timeout(22000),
        headers:{'Content-Type':'application/json'},body:JSON.stringify({description,image,consent,lang})});
      if (!response.ok) {
        status.textContent=response.status===403?(lang==='vi'?'Tính năng AI này cần FITSPACE Pro. Bạn vẫn có thể ghi món thủ công.':'This AI feature requires FITSPACE Pro. Manual meal logging is available.'):t[({401:7,429:10,503:6,400:24,413:24})[response.status]??9];
        return;
      }
      const draft=await response.json();
      status.textContent='';
      form.reset();
      showReview(draft);
    } catch {status.textContent=t[9];}
    finally {button.disabled=false;}
  };

  function showReview(draft) {
    review.innerHTML=`<h3>${t[11]}</h3><p>${t[12]}</p><p data-uncertainty></p>`;
    review.querySelector('[data-uncertainty]').textContent=draft.uncertainty;
    if (!draft.items.length) {status.textContent=t[23];return;}
    const editor=document.createElement('form');
    editor.className='nutrition-form';
    const fields=['name','grams','low','high','protein','carbs','fat'];
    for (const item of draft.items) {
      const row=document.createElement('fieldset');
      row.className='nutrition-grid';
      fields.forEach((key,index)=>{
        const label=document.createElement('label'), input=document.createElement('input');
        label.textContent=t[13+index];
        input.name=key;
        input.required=true;
        if (index) {
          input.type='number';input.step='any';input.min=index===1?'.1':'0';
          input.max=String([0,5000,10000,10000,1000,1500,1000][index]);
        } else input.maxLength=120;
        input.value=item[key];
        label.append(input);
        row.append(label);
      });
      const remove=document.createElement('button');
      remove.type='button';remove.textContent=t[20];
      remove.onclick=()=>row.remove();
      row.append(remove);
      editor.append(row);
    }
    editor.insertAdjacentHTML('beforeend',`<p>${t[25]}</p><label>${lang==='vi'?'Bữa ăn':'Meal'}<select name="mealType">${['breakfast','lunch','dinner','snacks'].map((key,index)=>`<option value="${key}">${(lang==='vi'?['Bữa sáng','Bữa trưa','Bữa tối','Bữa phụ']:['Breakfast','Lunch','Dinner','Snacks'])[index]}</option>`).join('')}</select></label><button class="accent" type="submit">${t[21]}</button><button type="button" data-discard>${t[22]}</button>`);
    editor.querySelector('[data-discard]').onclick=()=>review.replaceChildren();
    editor.onsubmit=event=>{
      event.preventDefault();
      const items=[...editor.querySelectorAll('fieldset')].map(row=>Object.fromEntries([...row.querySelectorAll('input')].map(input=>[input.name,input.type==='number'?Number(input.value):input.value.trim()])));
      if (!items.length || items.some(item=>!item.name || item.high<item.low)) {status.textContent=t[23];return;}
      try {onConfirm(items,editor.elements.mealType.value,t[26]);}
      catch {status.textContent=t[9];}
    };
    review.append(editor);
  }
}
