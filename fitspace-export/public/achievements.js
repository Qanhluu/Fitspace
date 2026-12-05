import {exerciseSets,muscleSetBalance,personalRecordEvents} from './progress-analytics.js';

export const badges = {
 first:['First Workout','Buổi tập đầu tiên','Finish a workout with a working set.','Hoàn thành một buổi có hiệp chính.'],
 record:['First Personal Record','Kỷ lục cá nhân đầu tiên','Improve a previous result on the same exercise.','Cải thiện kết quả trước đó của cùng bài tập.'],
 ten:['10 Workouts','10 buổi tập','Complete 10 workouts.','Hoàn thành 10 buổi tập.'],
 fifty:['50 Workouts','50 buổi tập','Complete 50 workouts.','Hoàn thành 50 buổi tập.'],
 hundred:['100 Workouts','100 buổi tập','Complete 100 workouts.','Hoàn thành 100 buổi tập.'],
 steady:['Four Weeks of Consistency','Bốn tuần đều đặn','Train on two separate days in each of four consecutive weeks.','Tập vào hai ngày khác nhau mỗi tuần trong bốn tuần liên tiếp.'],
 balance:['Balanced Training','Tập cân bằng','In one week, log primary work for chest or shoulders, back, and legs.','Trong một tuần, ghi hiệp chính cho ngực hoặc vai, lưng và chân.'],
 goal:['Personal Goal Achieved','Đạt mục tiêu cá nhân','Reach your chosen total of completed workouts.','Đạt tổng số buổi tập bạn đã đặt.'],
 comeback:['Comeback After a Break','Trở lại sau kỳ nghỉ','Log a workout after at least 14 days between sessions.','Ghi một buổi tập sau ít nhất 14 ngày giữa hai buổi.'],
};

function dayOf(session) {
  const parsed=new Date(session.completedAt ?? session.date);
  if(!Number.isFinite(+parsed))return null;
  if(!session.completedAt && (!/^\d{4}-\d{2}-\d{2}$/.test(session.date) || parsed.toISOString().slice(0,10)!==session.date))return null;
  return session.completedAt ? new Intl.DateTimeFormat('sv-SE').format(parsed) : session.date;
}
function monday(day) {
  const date=new Date(day+'T00:00:00Z');
  return +date-((date.getUTCDay()+6)%7)*86400000;
}

export function achievementProgress(history,find,{weeklyGoal=3,personalGoal=0,unlocked={}}={},today=new Date()) {
  const end=new Intl.DateTimeFormat('sv-SE').format(today);
  const ids=new Set(), fingerprints=new Set(), weeks=new Map(), earned={};
  const rows=(history??[]).flatMap(session=>{
    const day=dayOf(session);
    const sets=Object.keys(session.sets??{}).sort().map(id=>[id,exerciseSets(session,id).map(set=>[Number(set.reps),Number(set.weight)||0])]).filter(([,sets])=>sets.length);
    return day && day<=end && sets.length?[{session,day,sets}]:[];
  }).sort((a,b)=>a.day.localeCompare(b.day)||String(a.session.completedAt??'').localeCompare(String(b.session.completedAt??'')));
  const sessions=[];
  const mark=(id,day)=>{if(!earned[id])earned[id]=day;};
  let previous=null;
  for(const {session,day,sets} of rows) {
    const fingerprint=JSON.stringify([session.completedAt??day,sets]);
    if((session.sessionId&&ids.has(session.sessionId))||fingerprints.has(fingerprint))continue;
    if(session.sessionId)ids.add(session.sessionId);
    fingerprints.add(fingerprint);sessions.push(session);
    const week=monday(day), bucket=weeks.get(week)??{days:new Set(),sessions:[]};
    bucket.days.add(day);bucket.sessions.push(session);weeks.set(week,bucket);
    if(previous && Date.parse(day)-Date.parse(previous)>=14*86400000)mark('comeback',day);
    previous=day;
    for(const [count,id] of [[1,'first'],[10,'ten'],[50,'fifty'],[100,'hundred'],[personalGoal,'goal']]) {
      if(count>0 && sessions.length===count)mark(id,day);
    }
  }
  const baselines=new Map();
  for(const {id,type,session} of personalRecordEvents(sessions,find)) {
    const key=id+':'+type;
    if(baselines.has(key)&&baselines.get(key)!==session)mark('record',dayOf(session));
    if(!baselines.has(key))baselines.set(key,session);
  }
  let streak=0,last=null;
  for(const [week,bucket] of weeks) {
    streak=bucket.days.size>=2?(last===week-7*86400000?streak+1:1):0;
    last=week;
    const day=[...bucket.days].at(-1);
    if(streak>=4)mark('steady',day);
    const groups=muscleSetBalance(bucket.sessions,find);
    if((groups.chest.primary||groups.shoulders.primary)&&groups.back.primary&&(groups.quad.primary||groups.ham.primary||groups.glutes.primary))mark('balance',day);
  }
  if(unlocked.goal && /^\d{4}-\d{2}-\d{2}$/.test(unlocked.goal)) earned.goal=unlocked.goal;
  return {earned,total:sessions.length,weeklySessions:weeks.get(monday(end))?.sessions.length??0,weeklyGoal:Math.min(14,Math.max(1,Number(weeklyGoal)||3))};
}

export async function shareAchievement(title) {
  const canvas=document.createElement('canvas');
  canvas.width=1080;canvas.height=1080;
  const context=canvas.getContext('2d');
  context.fillStyle='#101214';context.fillRect(0,0,1080,1080);
  context.fillStyle='#D9FA52';context.fillRect(88,300,100,8);
  context.font='bold 48px system-ui';context.fillText('FITSPACE',88,150);
  context.fillStyle='#F4F5F6';context.font='bold 64px system-ui';
  let line='',y=460;
  for(const word of title.split(' ')) {
    if(line && context.measureText(line+' '+word).width>900){context.fillText(line,88,y);y+=85;line='';}
    line+=(line?' ':'')+word;
  }
  context.fillText(line,88,y);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  if(!blob)throw Error('image unavailable');
  const file=new File([blob],'fitspace-achievement.png',{type:'image/png'});
  if(navigator.canShare?.({files:[file]})) {await navigator.share({files:[file]});return;}
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download=file.name;link.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
