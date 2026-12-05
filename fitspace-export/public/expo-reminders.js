import {normalizeReminders,reminderPlan,reminderClock} from './reminder-plan.js';

const channel='fitspace-habits';
const marker='fitspace-habits-v1';

// Inject expo-notifications from the native project. No requests happen on import.
export function createExpoReminders(Notifications,{isAndroid=false,channelName='FITSPACE',title='FITSPACE',body}) {
  let queue=Promise.resolve();
  const run=task=>{
    const next=queue.then(task);
    queue=next.catch(()=>{});
    return next;
  };
  async function permission(request=false) {
    if(isAndroid&&request)await Notifications.setNotificationChannelAsync(channel,{
      name:channelName,importance:Notifications.AndroidImportance.DEFAULT,sound:null,
    });
    const result=request?await Notifications.requestPermissionsAsync():await Notifications.getPermissionsAsync();
    return result.granted||result.ios?.status===Notifications.IosAuthorizationStatus.PROVISIONAL;
  }
  async function listOwned() {
    const rows=await Notifications.getAllScheduledNotificationsAsync();
    return rows.filter(row=>row.content.data?.source===marker);
  }
  function cancel() {
    return run(async()=>{
      const existing=await listOwned();
      await Promise.all(existing.map(row=>Notifications.cancelScheduledNotificationAsync(row.identifier)));
    });
  }
  function reconcile(input) {
    return run(async()=>{
      const existing=await listOwned(),prefs=normalizeReminders(input.settings);
      const desired=new Map();
      if(prefs.enabled&&await permission()) {
        const now=input.now??Date.now(), windows=new Map();
        let last=0;
        for(const item of reminderPlan({...input,settings:prefs,now,days:7})) {
          const day=reminderClock(item.at,prefs.timezone).day;
          const count=windows.get(day)??0;
          if(item.at<=now||count>=2||item.at-last<10800000)continue;
          windows.set(day,count+1);last=item.at;desired.set(item.id,item);
        }
      }
      for(const row of existing) {
        const data=row.content.data;
        if(desired.get(data.reminderId)?.at===data.at){desired.delete(data.reminderId);continue;}
        await Notifications.cancelScheduledNotificationAsync(row.identifier);
      }
      for(const item of desired.values()) {
        await Notifications.scheduleNotificationAsync({
          content:{title,body:body(item.kind),data:{source:marker,reminderId:item.id,kind:item.kind,at:item.at}},
          trigger:{type:Notifications.SchedulableTriggerInputTypes.DATE,date:new Date(item.at),...(isAndroid?{channelId:channel}:{})},
        });
      }
    });
  }
  function listen(callback) {
    return Notifications.addNotificationResponseReceivedListener(({notification})=>{
      const value=notification.request.content.data;
      if(value?.source===marker)callback({id:value.reminderId,kind:value.kind,at:value.at});
    });
  }
  return {requestPermission:()=>permission(true),reconcile,cancel,listen};
}
