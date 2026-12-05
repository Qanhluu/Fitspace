
const vocab={
 en:{discover:'Discover routines',mine:'Manage shared plans',review:'Moderation',publish:'Share routine',creator:'Public creator name',description:'Description',goal:'Training goal',level:'Experience',equipment:'Equipment',minutes:'Minutes per session',days:'Training days per week',instructions:'Public exercise instructions',submit:'Create public link',update:'Publish new version',reviewOpt:'Submit this version for discovery review',linkNotice:'Anyone with the link can view the plan, attribution and instructions.',link:'Copy link',qr:'Scan to open routine',import:'Import Routine',login:'Sign in to import or report',saved:'Routine imported.',exists:'This version is already in your routines.',report:'Report routine',reason:'Reason for report',send:'Send report',reported:'Report sent.',revoke:'Revoke link',confirm:'Remove this public link and its discovery listing?',approve:'Approve for discovery',decline:'Reject and revoke',error:'Could not complete this action.',verify:'Verify your email in Profile before publishing.',offline:'Public discovery is unavailable. FITSPACE starter plans are still available.',none:'No matching routines.',all:'Any',max:'Maximum minutes',by:'By',approved:'Approved creator',version:'Version',saves:'Imports',views:'Views',signups:'Referral sign-ups',pending:'In review',listed:'Listed',revoked:'Revoked',linkOnly:'Link only',edit:'Edit & version',copied:'Link copied.',inactive:'This routine link is unavailable.',official:'FITSPACE starter plans',close:'Close',moderationHint:'Review the plan and instructions before approving or revoking it.',unknown:'This plan includes exercises unavailable in your library.'},
 vi:{discover:'Khám phá lịch tập',mine:'Quản lý lịch đã chia sẻ',review:'Kiểm duyệt',publish:'Chia sẻ lịch tập',creator:'Tên tác giả hiển thị',description:'Mô tả',goal:'Mục tiêu tập',level:'Kinh nghiệm',equipment:'Dụng cụ',minutes:'Phút mỗi buổi',days:'Số ngày tập mỗi tuần',instructions:'Hướng dẫn bài tập công khai',submit:'Tạo liên kết công khai',update:'Đăng phiên bản mới',reviewOpt:'Gửi phiên bản này để xét duyệt vào mục Khám phá',linkNotice:'Ai có liên kết đều xem được lịch, tên tác giả và hướng dẫn.',link:'Sao chép liên kết',qr:'Quét để mở lịch tập',import:'Nhập lịch tập',login:'Đăng nhập để nhập lịch hoặc báo cáo',saved:'Đã nhập lịch tập.',exists:'Phiên bản này đã có trong lịch tập của bạn.',report:'Báo cáo lịch tập',reason:'Lý do báo cáo',send:'Gửi báo cáo',reported:'Đã gửi báo cáo.',revoke:'Thu hồi liên kết',confirm:'Gỡ liên kết công khai và lịch trong mục Khám phá?',approve:'Duyệt vào mục Khám phá',decline:'Từ chối và thu hồi',error:'Chưa thực hiện được thao tác.',verify:'Hãy xác minh email trong mục Cá nhân trước khi đăng.',offline:'Chưa mở được lịch công khai. Bạn vẫn xem được lịch mẫu FITSPACE.',none:'Không có lịch tập phù hợp.',all:'Tất cả',max:'Số phút tối đa',by:'Tác giả',approved:'Nhà sáng tạo đã duyệt',version:'Phiên bản',saves:'Lượt nhập',views:'Lượt xem',signups:'Lượt đăng ký giới thiệu',pending:'Đang chờ duyệt',listed:'Có trong Khám phá',revoked:'Đã thu hồi',linkOnly:'Chỉ qua liên kết',edit:'Chỉnh và tạo phiên bản',copied:'Đã sao chép liên kết.',inactive:'Liên kết lịch tập không khả dụng.',official:'Lịch mẫu FITSPACE',close:'Đóng',moderationHint:'Kiểm tra lịch và hướng dẫn trước khi duyệt hoặc thu hồi.',unknown:'Lịch có bài tập chưa có trong thư viện của bạn.'},
};
const choices={
 goal:[['strength','Strength','Sức mạnh'],['muscle','Muscle gain','Tăng cơ'],['fitness','General fitness','Thể lực'],['mobility','Mobility','Linh hoạt']],
 level:[['beginner','Beginner','Mới tập'],['intermediate','Intermediate','Trung cấp'],['advanced','Advanced','Nâng cao']],
 equipment:[['bodyweight','Bodyweight','Trọng lượng cơ thể'],['dumbbell','Dumbbell','Tạ đơn'],['barbell','Barbell','Đòn tạ'],['machine','Machine','Máy'],['cable','Cable','Cáp'],['kettlebell','Kettlebell','Tạ ấm'],['resistance-band','Band','Dây kháng lực'],['other','Other','Khác']],
};
const validLink=id=>/^[a-f0-9]{32}$/.test(id??'');
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function routineSharingUI({lang,modal,find,starters,scope,addRoutine,signIn}) {
  const t=vocab[lang]??vocab.en;
  const pick=(name,value)=>choices[name].find(item=>item[0]===value)?.[lang==='vi'?2:1]??value;
  const options=(name,selected,any=false)=>(any?'<option value="">'+t.all+'</option>':'')+choices[name].map(([value])=>'<option value="'+value+'" '+(value===selected?'selected':'')+'>'+pick(name,value)+'</option>').join('');
  const trainingName=routine=>routine.names?.[lang]??routine.name??routine.names?.en??'';
  const exName=id=>find(id)?.[lang]?.[0]??id;
  let moderator=false;
  const nav=()=>'<div class="session-actions"><button data-share-tab="catalog">'+t.discover+'</button><button data-share-tab="mine">'+t.mine+'</button>'+(moderator?'<button data-share-tab="moderation">'+t.review+'</button>':'')+'</div>';
  const show=(title,html)=>{
    modal(title,'<section id="routine-share-ui">'+html+'<p role="status" data-share-status></p></section>');
    const root=document.querySelector('#routine-share-ui');
    root.querySelectorAll('[data-share-tab]').forEach(button=>button.onclick=()=>open(button.dataset.shareTab));
    return root;
  };
  const say=(root,value)=>{root.querySelector('[data-share-status]').textContent=value;};
  async function api(action,{id,body}={}) {
    const path='/api/routines/'+action+(id?'?id='+encodeURIComponent(id):'');
    const response=await fetch(path,{credentials:'same-origin',signal:AbortSignal.timeout(12000),...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
    const payload=await response.json();
    if(!response.ok)throw Error(payload.error);
    return payload;
  }
  function act(root,button,work) {
    button.onclick=async()=>{
      button.disabled=true;
      try{await work();}
      catch(error){say(root,error.message==='verify'?t.verify:error.message==='unknown'?t.unknown:t.error);}
      finally{button.disabled=false;}
    };
  }
  function localPlan(routine) {
    const equipment=[...new Set(routine.ids.map(id=>find(id)?.equipment).map(value=>value==='resistance-band'?value:choices.equipment.some(([id])=>id===value)?value:'other'))];
    const minutes=Math.ceil(routine.ids.reduce((seconds,id)=>{
      const target=routine.targets?.[id]??{};
      return seconds+(target.sets??3)*((target.rest??90)+35)+60;
    },300)/60);
    return {routine,equipment,minutes,days:5,creator:'FITSPACE',version:1,goal:'muscle',level:'intermediate',description:lang==='vi'?'Một buổi trong giáo án PPL/Upper–Lower 5 ngày.':'One session from the five-day PPL/Upper–Lower plan.',instructions:{}};
  }
  function details(plan) {
    const {routine}=plan;
    const exercises=routine.ids.map(id=>{
      const target=routine.targets?.[id]??{},guide=find(id)?.[lang]?.[1];
      const instructions=plan.instructions?.[id]||(Array.isArray(guide)?guide.join(' '):guide);
      return '<li><strong>'+escape(exName(id))+'</strong><p>'+escape(target.sets??3)+' × '+escape(target.min??8)+'–'+escape(target.max??12)+' · '+escape(target.rest??90)+' s</p>'+(instructions?'<p>'+escape(instructions)+'</p>':'')+'</li>';
    }).join('');
    return '<article class="set-card"><h3>'+escape(trainingName(routine))+'</h3><p>'+t.by+' '+escape(plan.creator)+(plan.approvedCreator?' · '+t.approved:'')+' · '+t.version+' '+escape(plan.version)+'</p><p>'+escape(plan.description)+'</p><p>'+escape(pick('goal',plan.goal))+' · '+escape(pick('level',plan.level))+' · '+escape(plan.minutes)+' min · '+escape(plan.days)+' / 7 · '+escape(plan.equipment.map(value=>pick('equipment',value)).join(', '))+'</p><ol>'+exercises+'</ol></article>';
  }
  async function qr(root,id) {
    const url=new URL('/',location.origin);url.searchParams.set('routine',id);
    const input=root.querySelector('[data-share-url]');input.value=url.href;
    act(root,root.querySelector('[data-copy-link]'),async()=>{await navigator.clipboard.writeText(url.href);say(root,t.copied);});
    const {qrMatrix}=await import('./qr-code.js');
    if(!root.isConnected)return;
    const modules=qrMatrix(url.href),canvas=root.querySelector('canvas'),size=modules.length+8;
    canvas.width=canvas.height=size*5;
    const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#000';
    modules.forEach((row,y)=>row.forEach((dark,x)=>{if(dark)ctx.fillRect((x+4)*5,(y+4)*5,5,5);}));

  }
  function authored(plan) {
    const root=show(t.publish,nav()+details(plan)+'<p>'+t.linkNotice+'</p><label>'+t.link+'<input data-share-url readonly></label><button data-copy-link>'+t.link+'</button><canvas class="routine-qr" role="img" aria-label="'+t.qr+'"></canvas>');
    qr(root,plan.id).catch(()=>{if(root.isConnected)say(root,t.error);});
  }
  async function preview(id) {
    if(!validLink(id))return;
    const loading=show(t.discover,'<p role="status">…</p>');
    try {
      const result=await api('preview',{id});
      if(!loading.isConnected)return;
      try {
        sessionStorage.setItem('fitspace-routine-referral',id);
        if(!sessionStorage.getItem('fitspace-view-'+id)) {
          sessionStorage.setItem('fitspace-view-'+id,'1');
          api('view',{body:{id}}).catch(()=>{});
        }
      } catch {}
      renderPreview(result.item,result.scope===scope()&&Boolean(result.scope),result.saves);
    }catch {if(loading.isConnected)say(loading,t.inactive);}
  }
  function importPlan(plan,id) {
    return addRoutine(plan.routine,id,plan.version);
  }
  function renderPreview(plan,signedIn,saves) {
    const root=show(t.discover,nav()+details(plan)+'<p>'+t.saves+' · '+escape(saves)+'</p>'+
      (signedIn&&scope()?'<button class="accent" data-import>'+t.import+'</button><details><summary>'+t.report+'</summary><label>'+t.reason+'<textarea maxlength="280"></textarea></label><button data-report>'+t.send+'</button></details>':'<button class="accent" data-login>'+t.login+'</button>'));
    const button=root.querySelector('[data-import]');
    if(!button){root.querySelector('[data-login]').onclick=()=>signIn(plan.id);return;}
    act(root,button,async()=>{
      const created=importPlan(plan,plan.id);
      if(created)await api('import',{body:{id:plan.id}}).catch(()=>{});
      say(root,created?t.saved:t.exists);
    });
    act(root,root.querySelector('[data-report]'),async()=>{
      await api('report',{body:{id:plan.id,reason:root.querySelector('textarea').value}});
      say(root,t.reported);
    });
  }
  async function catalog() {
    const root=show(t.discover,nav()+'<div class="nutrition-grid">'+
      ['goal','level','equipment'].map(name=>'<label>'+t[name]+'<select name="'+name+'">'+options(name,'',true)+'</select></label>').join('')+
      '<label>'+t.max+'<input name="minutes" type="number" min="5" max="180"></label><label>'+t.days+'<input name="days" type="number" min="1" max="7"></label></div><div data-catalog></div>');
    const starter=(id,en,vi,ids,goal,minutes,days,targets={})=>({
      ...localPlan({id,names:{en,vi},ids,targets,day:null}),
      level:'beginner',goal,minutes,days,description:lang==='vi'?'Buổi tập mẫu FITSPACE cho người mới.':'A FITSPACE starter session for beginners.',
    });
    const staticPlans=[
      starter('home-foundations','Home Foundations','Nền tảng tại nhà',['bodyweight-split','pushup','plank'],'fitness',20,2,{plank:{sets:2,min:15,max:30,rest:45}}),
      starter('dumbbell-foundations','Dumbbell Foundations','Nền tảng với tạ đơn',['goblet-squat','db-rdl','db-bench'],'strength',30,3),
      ...starters.map(localPlan),
    ];
    let shared=[];
    const paint=()=>{
      const get=name=>root.querySelector('[name="'+name+'"]').value;
      const matches=plan=>(!get('goal')||plan.goal===get('goal'))&&(!get('level')||plan.level===get('level'))&&(!get('equipment')||plan.equipment.every(item=>item===get('equipment')))&&(!get('minutes')||plan.minutes<=Number(get('minutes')))&&(!get('days')||plan.days<=Number(get('days')));
      const filtered=[...shared,...staticPlans].filter(matches);
      const list=root.querySelector('[data-catalog]');
      list.innerHTML=filtered.map((item,index)=>'<article class="set-card"><strong>'+escape(trainingName(item.routine))+'</strong><p>'+escape(item.creator)+' · '+escape(item.minutes)+' min · '+escape(item.days)+' / 7</p><button data-index="'+index+'">'+t.discover+'</button></article>').join('')||'<p>'+t.none+'</p>';
      list.querySelectorAll('button').forEach((button,index)=>button.onclick=()=>{
        const item=filtered[index];
        if(item.id){preview(item.id);return;}
        const screen=show(t.official,nav()+details(item)+(scope()?'<button data-import>'+t.import+'</button>':'<button data-login>'+t.login+'</button>'));
        const control=screen.querySelector('[data-import]');
        if(control)act(screen,control,async()=>say(screen,importPlan(item,'starter-'+item.routine.id)?t.saved:t.exists));
        else screen.querySelector('[data-login]').onclick=()=>signIn(null);
      });
    };
    root.oninput=paint;paint();
    try {
      const result=await api('catalog');
      shared=result.items;moderator=result.moderator;
      if(root.isConnected) {
        if(moderator) {
          const button=document.createElement('button');button.textContent=t.review;button.onclick=()=>open('moderation');
          root.querySelector('.session-actions').append(button);
        }
        paint();
      }
    }
    catch{if(root.isConnected)say(root,t.offline);}
  }
  async function manage(action) {
    const root=show(t[action==='mine'?'mine':'review'],nav()+(action==='moderation'?'<p>'+t.moderationHint+'</p>':'')+'<div data-items></div>');
    try {
      const {items,reports=[]}=await api(action);
      if(!root.isConnected)return;
      const list=root.querySelector('[data-items]');
      list.innerHTML=items.map((plan,index)=>'<div>'+details(plan)+'<p>'+t[plan.status==='link'?'linkOnly':plan.status]+'</p>'+
        (action==='mine'?'<p>'+t.saves+' '+plan.saves+' · '+t.views+' '+plan.views+' · '+t.signups+' '+plan.signups+'</p>':'')+
        (plan.status==='revoked'?'':action==='mine'?'<button data-show="'+index+'">'+t.link+'</button> <button data-edit="'+index+'">'+t.edit+'</button> <button data-revoke="'+index+'">'+t.revoke+'</button>':'<button data-approve="'+index+'">'+t.approve+'</button> <button data-decline="'+index+'">'+t.decline+'</button>')+'</div>').join('')+reports.map((report,index)=>'<article class="set-card"><p>'+escape(report.reason)+'</p><button data-report-preview="'+index+'">'+t.discover+'</button> <button data-report-revoke="'+index+'">'+t.revoke+'</button></article>').join('')||'<p>'+t.none+'</p>';
      list.querySelectorAll('[data-show]').forEach(button=>button.onclick=()=>authored(items[Number(button.dataset.show)]));
      list.querySelectorAll('[data-edit]').forEach(button=>{const plan=items[Number(button.dataset.edit)];button.onclick=()=>publish(plan.routine,plan);});
      list.querySelectorAll('[data-report-preview]').forEach(button=>button.onclick=()=>preview(reports[Number(button.dataset.reportPreview)].id));
      list.querySelectorAll('[data-report-revoke]').forEach(button=>act(root,button,async()=>{
        if(!confirm(t.confirm))return;
        await api('revoke',{body:{id:reports[Number(button.dataset.reportRevoke)].id}});manage(action);
      }));
      for(const operation of ['revoke','approve','decline'])list.querySelectorAll('[data-'+operation+']').forEach(button=>act(root,button,async()=>{
        if(operation!=='approve'&&!confirm(t.confirm))return;
        const plan=items[Number(button.dataset[operation])];
        await api(operation,{body:{id:plan.id,version:plan.version}});manage(action);
      }));
    }catch{if(root.isConnected)say(root,t.error);}
  }
  function publish(routine,previous) {
    if(!scope()){signIn(null);return;}
    if(!routine.ids.every(id=>find(id)&&!find(id).custom)){const root=show(t.publish,'');say(root,t.unknown);return;}
    const suggested=previous??localPlan(routine);
    const root=show(t.publish,nav()+'<p>'+t.linkNotice+'</p><form class="nutrition-form" data-publish-form>'+
      '<label>'+t.creator+'<input name="creator" maxlength="60" required value="'+escape(previous?.creator??'')+'"></label>'+
      '<label>'+t.description+'<textarea name="description" maxlength="800" required>'+escape(previous?.description??'')+'</textarea></label>'+
      '<div class="nutrition-grid">'+['goal','level'].map(name=>'<label>'+t[name]+'<select name="'+name+'">'+options(name,suggested[name])+'</select></label>').join('')+
      '<label>'+t.minutes+'<input type="number" name="minutes" min="5" max="180" required value="'+escape(suggested.minutes)+'"></label><label>'+t.days+'<input type="number" name="days" min="1" max="7" required value="'+escape(previous?.days??1)+'"></label></div>'+
      '<fieldset><legend>'+t.equipment+'</legend>'+choices.equipment.map(([value])=>'<label class="check"><input type="checkbox" name="equipment" value="'+value+'" '+(suggested.equipment.includes(value)?'checked':'')+'>'+pick('equipment',value)+'</label>').join('')+'</fieldset>'+
      '<details><summary>'+t.instructions+'</summary>'+routine.ids.map((id,index)=>{
        const target=routine.targets?.[id]??{};
        const vi=lang==='vi';
        const fields=[['sets',vi?'Số hiệp':'Sets',3,1,30],['min',vi?'Số lần tối thiểu':'Minimum reps',8,1,999],
          ['max',vi?'Số lần tối đa':'Maximum reps',12,1,999],['rest',vi?'Nghỉ (giây)':'Rest (seconds)',90,5,600]];
        const seconds=find(id)?.measure==='seconds';
        return '<fieldset><legend>'+escape(exName(id))+'</legend><div class="nutrition-grid">'+fields.map(([key,title,fallback,min,max])=>
          '<label>'+((seconds&&['min','max'].includes(key))?(vi?'Thời lượng (giây)':'Duration (seconds)')+' '+key:title)+
          '<input name="'+key+index+'" type="number" min="'+min+'" max="'+max+'" required value="'+escape(target[key]??fallback)+'"></label>').join('')+
          '</div><label>'+t.instructions+'<textarea name="instruction'+index+'" maxlength="380">'+escape(previous?.instructions?.[id]??'')+'</textarea></label></fieldset>';
      }).join('')+'</details>'+
      '<label class="check"><input type="checkbox" name="review" '+(previous&&previous.status!=='link'?'checked':'')+'>'+t.reviewOpt+'</label>'+
      '<button class="accent">'+(previous?t.update:t.submit)+'</button></form>');
    root.querySelector('form').onsubmit=async event=>{
      event.preventDefault();
      const form=new FormData(event.currentTarget),button=event.submitter;
      if(button)button.disabled=true;
      try {
        const title=trainingName(routine);
        const payload={routine:{names:{en:routine.names?.en??title,vi:routine.names?.vi??title},ids:routine.ids,targets:Object.fromEntries(routine.ids.map((id,index)=>[id,{
          ...routine.targets?.[id],...Object.fromEntries(['sets','min','max','rest'].map(key=>[key,Number(form.get(key+index))])),
        }]))},
          ...Object.fromEntries(['creator','description','goal','level','minutes','days'].map(key=>[key,form.get(key)])),
          equipment:form.getAll('equipment'),review:form.has('review'),id:previous?.id,
          instructions:Object.fromEntries(routine.ids.map((id,index)=>[id,form.get('instruction'+index)]))};
        const {item}=await api('publish',{body:payload});
        authored(item);
      }catch(error){say(root,error.message==='verify'?t.verify:t.error);}
      finally{if(button)button.disabled=false;}
    };
  }
  const open=(section='catalog')=>section==='catalog'?catalog():manage(section);
  return {open,publish,preview};
}
