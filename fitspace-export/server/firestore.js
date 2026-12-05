const fitspaceCollections = ['profile','routines','sessions','exercisePreferences','nutrition','goals','settings','metadata'];
const snapshotGroups = {
  profile: s => s.profile ?? null,
  routines: s => s.workouts?.routines ?? null,
  sessions: s => s.workouts?.history ?? null,
  exercisePreferences: s => s.exercisePreferences ?? null,
  nutrition: s => s.nutrition,
  goals: s => s.nutrition?.goals ?? null,
  settings: s => s.settings ?? null,
};

export function firestoreAccount(project, identity) {
  if (!/^[a-z][a-z0-9-]{4,29}$/.test(project)) throw Error('invalid Firebase project ID');
  const database = 'projects/'+project+'/databases/(default)';
  const prefix = database+'/documents/users/'+encodeURIComponent(identity.scope)+'/';
  const base = 'https://firestore.googleapis.com/v1/';
  async function call(path, body) {
    const response=await fetch(base+path,{
      method:body?'POST':'GET',signal:AbortSignal.timeout(12000),
      headers:{Authorization:'Bearer '+identity.token,'Content-Type':'application/json'},
      ...(body?{body:JSON.stringify(body)}:{}),
    });
    if(response.status===404 && !body) return null;
    if([409,412].includes(response.status)) return false;
    if(!response.ok) {
      const problem=await response.json().catch(()=>null);
      if(body&&['ALREADY_EXISTS','FAILED_PRECONDITION','ABORTED'].includes(problem?.error?.status))return false;
      throw Error('Firestore '+response.status);
    }
    return response.json();
  }
  const head=()=>call(prefix+'metadata/head');
  const encode=(key,value)=>({name:prefix+key,fields:{payload:{stringValue:JSON.stringify(value)}}});
  const decode=document=>JSON.parse(document.fields.payload.stringValue);
  return {
    head,
    async read(document) {
      const manifest=decode(document);
      const entries=Object.entries(manifest.groups??{});
      if(manifest.schema!==1 || !/^[a-f0-9-]{36}$/i.test(manifest.revision??'') ||
        entries.length!==Object.keys(snapshotGroups).length ||
        entries.some(([category,count])=>!Object.hasOwn(snapshotGroups,category)||!Number.isInteger(count)||count<1||count>49) ||
        entries.reduce((total,[,count])=>total+count,0)>55) throw Error('invalid snapshot manifest');
      const groups=Object.fromEntries(await Promise.all(entries.map(async ([category,count])=>{
        const parts=await Promise.all(Array.from({length:count},(_,index)=>call(prefix+category+'/'+manifest.revision+'_'+index)));
        return [category,JSON.parse(parts.map(decode).join(''))];
      })));
      return {version:1,profile:groups.profile,settings:groups.settings,exercisePreferences:groups.exercisePreferences,
        workouts:groups.routines===null?null:{routines:groups.routines,history:groups.sessions},nutrition:groups.nutrition};
    },
    async write(snapshot, previous) {
      const revision=crypto.randomUUID(), groups={}, writes=[];
      for(const [category,select] of Object.entries(snapshotGroups)) {
        const serialized=JSON.stringify(select(snapshot));
        const chunks=serialized.match(/[\s\S]{1,90000}/g)??[];
        groups[category]=chunks.length;
        chunks.forEach((chunk,index)=>writes.push({update:encode(category+'/'+revision+'_'+index,chunk)}));
      }
      writes.push({update:encode('metadata/head',{schema:1,revision,groups}),currentDocument:previous?{updateTime:previous.updateTime}:{exists:false}});
      const committed=await call(database+'/documents:commit',{writes});
      return committed && committed.writeResults.at(-1).updateTime;
    },
    async erase() {
      for(const category of fitspaceCollections) {
        for (;;) {
          const page=await call(prefix+category+'?pageSize=100');
          const documents=page?.documents??[];
          if(!documents.length) break;
          if(!await call(database+'/documents:commit',{writes:documents.map(doc=>({delete:doc.name}))})) throw Error('delete conflict');
        }
      }
    },
  };
}
