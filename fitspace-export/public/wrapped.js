import {exerciseSets,muscleSetBalance,personalRecordEvents,trainingMetrics,sessionDate} from './progress-analytics.js';
import {achievementProgress,badges} from './achievements.js';

const DAY=86400000;
const key=date=>date.toISOString().slice(0,10);
const localKey=date=>new Intl.DateTimeFormat('sv-SE').format(date);
const periods=['week','month','year'];

export function wrappedReport(history,find,period,goal,today=new Date()) {
  const end=new Date(localKey(today)+'T00:00:00Z');
  const year=end.getUTCFullYear(),month=end.getUTCMonth();
  const start=period==='week'?new Date(+end-(end.getUTCDay()+6)%7*DAY):
    new Date(Date.UTC(year,period==='year'?0:month,1));
  const previous=period==='week'?new Date(+start-7*DAY):new Date(Date.UTC(year-(period==='year'?1:0),period==='year'?0:month-1,1));
  const span=Math.min(Math.round((end-start)/DAY)+1,Math.round((start-previous)/DAY));
  const priorEnd=new Date(+previous+(span-1)*DAY), comparedEnd=new Date(+start+(span-1)*DAY);
  const ids=new Set(),fingerprints=new Set();
  const sorted=(history??[]).filter(session=>{
    const date=session.completedAt && Number.isFinite(Date.parse(session.completedAt))?localKey(new Date(session.completedAt)):sessionDate(session);
    return /^\d{4}-\d{2}-\d{2}$/.test(date) && date<=key(end);
  }).map(session=>({...session,date:session.completedAt&&Number.isFinite(Date.parse(session.completedAt))?localKey(new Date(session.completedAt)):sessionDate(session)}))
    .sort((a,b)=>a.date.localeCompare(b.date)||String(a.completedAt??'').localeCompare(String(b.completedAt??'')));
  const unique=sorted.filter(session=>{
    const sets=Object.keys(session.sets??{}).sort().map(id=>[id,exerciseSets(session,id,{includeDrop:true}).map(set=>[+set.reps,+set.weight||0])]).filter(([,rows])=>rows.length);
    if(!sets.length)return false;
    const signature=JSON.stringify([session.completedAt??session.date,sets]);
    if((session.sessionId&&ids.has(session.sessionId))||fingerprints.has(signature))return false;
    if(session.sessionId)ids.add(session.sessionId);
    fingerprints.add(signature);return true;
  });
  const from=key(start),through=key(end),select=(low,high)=>unique.filter(session=>session.date>=low&&session.date<=high);
  const sessions=select(from,through),prior=select(key(previous),key(priorEnd));
  const metrics=trainingMetrics(sessions,find,goal,today);
  const previousMetrics=trainingMetrics(prior,find,goal,today);
  const comparable=trainingMetrics(select(from,key(comparedEnd)),find,goal,today);
  const baseline=new Map(),records=new Map();
  for(const record of personalRecordEvents(unique,find)) {
    const id=record.id+':'+record.type;
    if(baseline.has(id)&&baseline.get(id)!==record.session&&record.date>=from) records.set(id,record);
    if(!baseline.has(id))baseline.set(id,record.session);
  }
  const muscles=Object.entries(muscleSetBalance(sessions,find))
    .filter(([,value])=>value.primary>0).sort((a,b)=>b[1].primary-a[1].primary).slice(0,3);
  const weekStart=date=>date-(new Date(date).getUTCDay()+6)%7*DAY;
  const first=weekStart(+start),last=weekStart(+end),weekly=new Map();
  for(const session of unique) {
    const week=weekStart(Date.parse(session.date));
    weekly.set(week,(weekly.get(week)??0)+1);
  }
  let weeksMet=0,weeks=0;
  for(let week=first;week<=last;week+=7*DAY) {
    // Exclude weeks crossing the start boundary, and include the current week as progress.
    if(week<+start)continue;
    weeks++;if((weekly.get(week)??0)>=goal)weeksMet++;
  }
  const consistency=achievementProgress(unique,find,{},today).earned;
  const milestones=['steady','balance','comeback','ten','fifty','hundred'].filter(id=>consistency[id]>=from&&consistency[id]<=through);
  return {from,through,metrics,previousMetrics,comparable,priorCount:prior.length,priorFrom:key(previous),priorThrough:key(priorEnd),
    comparedThrough:key(comparedEnd),duration:sessions.reduce((total,session)=>total+(Number.isFinite(+session.durationSeconds)&&+session.durationSeconds>0?+session.durationSeconds:0),0),
    records:[...records.values()],muscles,weeksMet,weeks,milestones};
}

const words={
 en:{week:'This week',month:'This month',year:'This year',workouts:'Workouts',duration:'Logged duration',sets:'Working sets',volume:'External volume',records:'Personal records',muscles:'Most trained',goals:'Weekly goal',comparison:'Change vs previous period',milestones:'Consistency & milestones',empty:'Complete a workout with a working set to start your recap.',missing:'No comparable history yet',none:'None recorded',minutes:'min',pick:'Choose stats for your image',link:'Include FITSPACE link',download:'Download PNG',share:'Share PNG',failed:'Could not export this image.',prev:'Previous',next:'Next',volumeHint:'External weight × reps from working and drop sets. Excludes warm-ups, bodyweight, bands and timed sets.',goalHint:'Weeks meeting your current weekly workout target. Includes the current week in progress and excludes weeks that began before the recap.',status:'Story',partial:'sessions with duration'},
 vi:{week:'Tuần này',month:'Tháng này',year:'Năm nay',workouts:'Buổi tập',duration:'Thời lượng đã ghi',sets:'Hiệp chính',volume:'Khối lượng tạ',records:'Kỷ lục cá nhân',muscles:'Nhóm cơ tập nhiều nhất',goals:'Mục tiêu tuần',comparison:'Thay đổi so với kỳ trước',milestones:'Đều đặn và cột mốc',empty:'Hoàn thành một buổi có hiệp chính để tạo recap.',missing:'Chưa có dữ liệu để đối chiếu',none:'Chưa ghi nhận',minutes:'phút',pick:'Chọn số liệu đưa vào ảnh',link:'Thêm đường dẫn FITSPACE',download:'Tải ảnh PNG',share:'Chia sẻ PNG',failed:'Chưa xuất được ảnh.',prev:'Thẻ trước',next:'Thẻ sau',volumeHint:'Tạ ngoài × số lần của hiệp chính và hiệp giảm tạ. Loại trừ khởi động, trọng lượng cơ thể, dây kháng lực và bài tính giờ.',goalHint:'Số tuần đạt mục tiêu số buổi hiện tại, gồm tuần đang diễn ra và bỏ qua tuần bắt đầu trước kỳ tổng kết.',status:'Thẻ',partial:'buổi có thời lượng'},
};

export function mountWrapped(host,{history,find,goal,lang,label,today=new Date()}) {
  const t=words[lang]??words.en,fmt=new Intl.NumberFormat(lang,{maximumFractionDigits:1});
  let period='week',index=0,includeLink=false;
  const reports=new Map();
  const chosen=new Set(['workouts','duration','sets','volume','records','muscles','goals','comparison','milestones']);
  const make=(tag,value,cls)=>{const node=document.createElement(tag);node.textContent=value;if(cls)node.className=cls;return node;};
  function paint() {
    if(!reports.has(period))reports.set(period,wrappedReport(history,find,period,goal,today));
    const report=reports.get(period);
    const m=report.metrics;
    const delta=report.comparable.workouts-report.previousMetrics.workouts;
    const setDelta=report.comparable.workingSets-report.previousMetrics.workingSets;
    const signed=n=>(n>0?'+':'')+fmt.format(n);
    const rows=[
      ['workouts',fmt.format(m.workouts)],
      ['duration',m.durationCount?fmt.format(report.duration/60)+' '+t.minutes:'—',m.durationCount+'/'+m.workouts+' '+t.partial],
      ['sets',fmt.format(m.workingSets)],
      ['volume',fmt.format(m.externalVolume)+' kg',t.volumeHint],
      ['records',report.records.length?fmt.format(report.records.length):t.none,report.records.slice(-3).map(record=>{const unit=record.type==='load'?'kg':record.type==='time'?'s':label('reps');return (find(record.id)?.[lang]?.[0]??record.id)+' '+fmt.format(record.value)+' '+unit;}).join(' · ')],
      ['muscles',report.muscles.map(([group])=>label(group)).join(' · ')||t.none,report.muscles.map(([group,value])=>label(group)+' '+value.primary).join(' · ')],
      ['goals',report.weeks?report.weeksMet+'/'+report.weeks:t.none,t.goalHint],
      ['comparison',report.priorCount?signed(delta)+' '+t.workouts.toLowerCase()+' · '+signed(setDelta)+' '+t.sets.toLowerCase():t.missing,
        report.priorCount?report.from+' – '+report.comparedThrough+' / '+report.priorFrom+' – '+report.priorThrough:''],
      ['milestones',report.milestones.map(id=>badges[id][lang==='vi'?1:0]).join(' · ')||t.none],
    ];
    host.replaceChildren();
    const tabs=make('div','','wrapped-tabs');
    for(const value of periods) {
      const button=make('button',t[value]);button.type='button';button.setAttribute('aria-pressed',String(period===value));
      button.onclick=()=>{period=value;index=0;paint();host.querySelector('[aria-pressed="true"]').focus();};tabs.append(button);
    }
    host.append(tabs);
    if(!m.workouts){host.append(make('p',t.empty,'empty-state'));return;}
    const date=report.from+' — '+report.through;
    const story=make('section','','wrapped-story');story.tabIndex=0;
    const [id,value,detail]=rows[index];
    const track=make('div','','wrapped-segments');track.setAttribute('aria-hidden','true');
    rows.forEach((_,segment)=>track.append(make('i','',segment<=index?'filled':'')));
    story.append(track,make('small','FITSPACE WRAPPED'),make('p',date),make('h3',t[id]),make('strong',value),make('p',detail??''));
    const nav=make('div','','wrapped-tabs');
    const counter=make('span',t.status+' '+(index+1)+' / '+rows.length);counter.setAttribute('aria-live','polite');
    const move=(change,focus)=>{const next=index+change;if(next<0||next>=rows.length)return;index=next;paint();host.querySelector(focus)?.focus();};
    for(const [step,title] of [[-1,t.prev],[1,t.next]]) {
      const button=make('button',title);button.type='button';button.dataset.storyStep=String(step);
      button.disabled=step===-1?index===0:index===rows.length-1;
      button.onclick=()=>move(step,'[data-story-step="'+step+'"]:not(:disabled), .wrapped-story');
      if(step===1)nav.append(counter);
      nav.append(button);
    }
    story.onkeydown=event=>{if(['ArrowLeft','ArrowRight'].includes(event.key)){event.preventDefault();move(event.key==='ArrowRight'?1:-1,'.wrapped-story');}};
    let touch=null;
    story.ontouchstart=event=>{const point=event.changedTouches[0];touch=[point.clientX,point.clientY];};
    story.ontouchend=event=>{if(!touch)return;const p=event.changedTouches[0],dx=p.clientX-touch[0];if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(p.clientY-touch[1]))move(dx<0?1:-1,'.wrapped-story');touch=null;};
    host.append(story,nav);

    const preferences=make('fieldset','');
    preferences.append(make('legend',t.pick));
    const preview=make('ul','','wrapped-preview');
    const controls=make('div','','wrapped-tabs');
    const status=make('p','');status.setAttribute('role','status');
    const selected=()=>rows.filter(([rowId])=>chosen.has(rowId));
    const update=()=>{
      preview.replaceChildren(...selected().map(([rowId,text])=>make('li',t[rowId]+' · '+text)));
      if(includeLink)preview.append(make('li',location.origin));
      for(const button of controls.children)button.disabled=!chosen.size;
    };
    for(const [key,title] of [...rows.map(([rowId])=>[rowId,t[rowId]]),['link',t.link]]) {
      const line=make('label',title,'check'),input=make('input','');input.type='checkbox';
      input.checked=key==='link'?includeLink:chosen.has(key);
      input.onchange=()=>{if(key==='link')includeLink=input.checked;else if(input.checked)chosen.add(key);else chosen.delete(key);update();};
      line.prepend(input);preferences.append(line);
    }
    for(const native of [false,true]) {
      if(native&&(!navigator.share||!navigator.canShare))continue;
      const button=make('button',native?t.share:t.download,'accent');button.type='button';
      button.onclick=async()=>{
        try {await exportStory(selected().map(([rowId,text])=>[t[rowId],text]),date,includeLink?location.origin:'',native);}
        catch(error){if(error.name!=='AbortError')status.textContent=t.failed;}
      };
      controls.append(button);
    }
    update();host.append(preferences,preview,controls,status);
  }
  paint();
}

async function exportStory(rows,date,link,native) {
  const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#101214';ctx.fillRect(0,0,1080,1920);
  ctx.fillStyle='#D9FA52';ctx.fillRect(88,265,170,8);
  ctx.font='bold 36px system-ui';ctx.fillText('FITSPACE',88,160);
  ctx.fillStyle='#F4F5F6';ctx.font='bold 96px system-ui';ctx.fillText('Wrapped',88,395);
  ctx.fillStyle='#9CA3AF';ctx.font='34px system-ui';ctx.fillText(date,88,470);
  const height=Math.min(147,1200/rows.length);
  rows.forEach(([label,value],index)=>{
    const y=540+height*index;
    ctx.fillStyle='#1C2024';ctx.fillRect(88,y,904,height-9);
    ctx.fillStyle='#D9FA52';ctx.font='28px system-ui';ctx.fillText(label,118,y+39,844);
    ctx.fillStyle='#F4F5F6';ctx.font='bold 42px system-ui';ctx.fillText(value,118,y+93,844);
  });
  if(link){ctx.font='28px system-ui';ctx.fillStyle='#9CA3AF';ctx.fillText(link,88,1830,904);}
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  if(!blob)throw Error('png unavailable');
  const file=new File([blob],'fitspace-wrapped.png',{type:'image/png'});
  if(native&&navigator.canShare({files:[file]})){await navigator.share({files:[file]});return;}
  const url=URL.createObjectURL(blob),anchor=document.createElement('a');
  anchor.href=url;anchor.download=file.name;anchor.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
