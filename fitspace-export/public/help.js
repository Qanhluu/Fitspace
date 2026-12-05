import {articles,faqs,glossary,tours,helpVersion} from './help-content.js';

const categories={
 start:['Getting started','Bắt đầu'],training:['Workout and training','Lịch tập và buổi tập'],
 intelligence:['Training intelligence','Gợi ý tập luyện'],analytics:['Progress and analytics','Tiến độ và phân tích'],
 nutrition:['Nutrition','Dinh dưỡng'],account:['Account and settings','Tài khoản và cài đặt'],
 troubleshoot:['Troubleshooting','Khắc phục lỗi'],glossary:['Fitness glossary','Từ điển tập luyện'],
};
const copy={
 en:{title:'Help & Support',intro:'Find help with workouts, nutrition, your account and FITSPACE settings.',search:'Search FITSPACE help',recent:'Recent searches',clear:'Clear recent searches',popular:'Popular topics',topics:'Browse topics',tutorials:'Guided tutorials',support:'Contact support',home:'Help center',empty:'No matches. Try weight, password, workout, or a shorter query.',suggest:'Suggested articles',results:'results',example:'Example',related:'Related',minute:'min read',updated:'Updated',open:'Open in FITSPACE',use:'How it works',cause:'Possible causes',fix:'What to do',when:'If this still fails',whenText:'Prepare a report with the feature, what happened and what you expected. Use the support screen to review what is included.',warning:'Protect your data',warningText:'Export the newest copy before restoring or clearing storage. Never clear browser storage as a first step.',helpful:'Was this article helpful?',conditional:'Availability varies by setup',yes:'Yes',no:'No',feedback:'Optional feedback',saved:'Saved on this device.',save:'Save feedback',analytics:'Help activity',analyticsNote:'Help search terms, feedback and usage counts stay in this browser. They are not sent to FITSPACE.',unavailable:'Online ticket submission is unavailable. You can prepare a report and download it for a support channel you trust.',issue:'Report type',description:'What happened?',screenshot:'Optional screenshot (PNG/JPEG/WebP, up to 2 MB)',diagnostics:'Include coarse device and browser diagnostics',prepare:'Download report',danger:'Review screenshots and text before sharing. Remove personal details, credentials and health information.',done:'Report downloaded. It has not been sent.',failed:'Could not prepare the report. Check the image type and size.',next:'Next',back:'Back',skip:'Skip step',exit:'Exit',restart:'Restart',start:'Start tutorial',finish:'Finish',complete:'Tutorial complete',demo:'Practice preview. No workout or meal record will be saved.',find:'Where to find this',close:'Close',article:'Full guide',step:'Step',noPreview:'Open the related screen to see this control. Its availability may depend on an active workout or existing records.',review:'Check the related guide',app:'App version'},
 vi:{title:'Trợ giúp và hỗ trợ',intro:'Tìm cách dùng lịch tập, dinh dưỡng, tài khoản và cài đặt FITSPACE.',search:'Tìm trong trợ giúp FITSPACE',recent:'Tìm kiếm gần đây',clear:'Xóa tìm kiếm gần đây',popular:'Chủ đề phổ biến',topics:'Duyệt chủ đề',tutorials:'Hướng dẫn tương tác',support:'Liên hệ hỗ trợ',home:'Trung tâm trợ giúp',empty:'Chưa có kết quả. Thử từ khóa ngắn hơn như tạ, mật khẩu hoặc lịch tập.',suggest:'Bài viết gợi ý',results:'kết quả',example:'Ví dụ',related:'Liên quan',minute:'phút đọc',updated:'Cập nhật',open:'Mở trong FITSPACE',use:'Cách thực hiện',cause:'Nguyên nhân có thể',fix:'Cách xử lý',when:'Nếu vẫn gặp lỗi',whenText:'Chuẩn bị báo cáo nêu tính năng, điều đã xảy ra và kết quả bạn mong đợi. Kiểm tra nội dung ở trang hỗ trợ.',warning:'Bảo vệ dữ liệu',warningText:'Xuất bản mới nhất trước khi khôi phục hoặc xóa bộ nhớ. Đừng xóa dữ liệu trình duyệt như bước đầu tiên.',helpful:'Bài viết này có hữu ích không?',conditional:'Khả dụng tùy cấu hình',yes:'Có',no:'Không',feedback:'Góp ý tùy chọn',saved:'Đã lưu trên thiết bị này.',save:'Lưu góp ý',analytics:'Hoạt động trợ giúp',analyticsNote:'Từ khóa tìm kiếm, góp ý và số lượt sử dụng được lưu trong trình duyệt này. FITSPACE không nhận những dữ liệu đó.',unavailable:'Chưa có hệ thống nhận phiếu hỗ trợ trực tuyến. Bạn có thể chuẩn bị và tải báo cáo để gửi qua kênh hỗ trợ mình tin cậy.',issue:'Loại báo cáo',description:'Bạn gặp vấn đề gì?',screenshot:'Ảnh chụp tùy chọn (PNG/JPEG/WebP, tối đa 2 MB)',diagnostics:'Thêm thông tin cơ bản về thiết bị và trình duyệt',prepare:'Tải báo cáo',danger:'Xem lại nội dung và ảnh trước khi gửi. Xóa thông tin cá nhân, mật khẩu và dữ liệu sức khỏe.',done:'Đã tải báo cáo. Báo cáo chưa được gửi.',failed:'Chưa tạo được báo cáo. Kiểm tra định dạng và dung lượng ảnh.',next:'Tiếp',back:'Lùi',skip:'Bỏ qua bước',exit:'Thoát',restart:'Bắt đầu lại',start:'Bắt đầu hướng dẫn',finish:'Hoàn tất',complete:'Đã xong hướng dẫn',demo:'Bản thực hành. Không lưu buổi tập hay món ăn.',find:'Vị trí tính năng',close:'Đóng',article:'Bài hướng dẫn đầy đủ',step:'Bước',noPreview:'Mở màn hình liên quan để xem điều khiển này. Nó có thể chỉ xuất hiện khi đang tập hoặc đã có dữ liệu.',review:'Xem hướng dẫn liên quan',app:'Phiên bản app'},
};
const typeNames=[['Technical issue','Lỗi kỹ thuật'],['How to use FITSPACE','Cách sử dụng'],['Feature suggestion','Góp ý tính năng'],['Exercise information','Thông tin bài tập'],['Nutrition information','Thông tin dinh dưỡng'],['Account assistance','Hỗ trợ tài khoản'],['Privacy or security','Quyền riêng tư hoặc bảo mật']];
const index=new Map(articles.map(item=>[item.id,item]));
export const helpTitle=lang=>(copy[lang]??copy.en).title;
export const normalizeHelp=value=>String(value??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/đ/g,'d');
const tokens=query=>normalizeHelp(query).trim().split(/\s+/).filter(Boolean);
const documents=[
 ...articles.map(item=>({...item,type:'article',searchText:[...item.body.en,...item.body.vi].join(' ')})),
 ...faqs.map(item=>({...item,type:'faq',category:'troubleshoot',searchText:Object.values(item.cause).concat(Object.values(item.steps)).join(' ')})),
 ...glossary.map(item=>({...item,type:'term',category:'glossary',searchText:Object.values(item.definition).concat(Object.values(item.example)).join(' ')})),
];
export function searchHelp(query,category='') {
  const words=tokens(query);
  return documents.filter(item=>!category||item.category===category).flatMap(item=>{
    const heading=normalizeHelp(Object.values(item.title).join(' ')+' '+(item.keywords??''));
    const body=normalizeHelp(item.searchText);
    if(!words.every(word=>heading.includes(word)||body.includes(word)))return [];
    const score=words.reduce((sum,word)=>sum+(heading.includes(word)?5:1),0)+(words.length&&heading.includes(words.join(' '))?12:0);
    return [{item,score}];
  }).sort((a,b)=>b.score-a.score).map(({item})=>item);
}
function el(tag,text='',className='') {
  const node=document.createElement(tag);node.textContent=text;if(className)node.className=className;return node;
}
function markMatches(node,text,query) {
  const characters=Array.from(text),mapped=[],offset=[];
  characters.forEach((char,index)=>{for(const normalized of normalizeHelp(char)){mapped.push(normalized);offset.push(index);}});
  const flat=mapped.join(''),selected=new Set();
  for(const word of tokens(query))for(let at=flat.indexOf(word);at>=0;at=flat.indexOf(word,at+word.length))
    for(let position=offset[at];position<=offset[at+word.length-1];position++)selected.add(position);
  let chunk='',highlight=false;
  const append=()=>{if(chunk)node.append(highlight?el('mark',chunk):document.createTextNode(chunk));};
  characters.forEach((char,index)=>{
    const current=selected.has(index);
    if(current!==highlight){append();chunk='';highlight=current;}
    chunk+=char;
  });
  append();
}
const helpKey='fitspace-help-v1';
function readHelp(){try{return JSON.parse(localStorage.getItem(helpKey))??{};}catch{return {};}}
function saveHelp(data){try{localStorage.setItem(helpKey,JSON.stringify(data));}catch{}}
function countHelp(key,id){
  const data=readHelp();data[key]??={};data[key][id]=(data[key][id]??0)+1;saveHelp(data);
}
function saveQuery(query) {
  const clean=query.trim();
  if(!clean||clean.length>80)return;
  const data=readHelp();
  data.recent=[clean,...(data.recent??[]).filter(value=>value!==clean)].slice(0,6);
  data.searches=(data.searches??0)+1;
  const best=searchHelp(clean)[0];
  if(!best)data.empty=(data.empty??0)+1;
  else {
    const topic=best.type==='article'?best.id:best.article??best.related;
    data.searchTopics??={};
    data.searchTopics[topic]=(data.searchTopics[topic]??0)+1;
  }
  saveHelp(data);
}
function button(title,action,style='outline') {
  const control=el('button',title,style);control.type='button';control.onclick=action;return control;
}

export function mountHelp(root,{lang='en',initial='',navigate,demo,close}) {
  const t=copy[lang]??copy.en,side=lang==='vi'?1:0;
  let query='',category='',view='home',current=null,step=0,tour=null,returnView='home';
  const short=(title,action)=>button(title,action);
  const heading=(value)=>el('h2',value);
  const categoryName=key=>categories[key]?.[side]??'';
  function show(viewName='home',item=null) {
    view=viewName;current=item;paint();
    root.querySelector('[data-help-focus]')?.focus();
  }
  function contents(title) {
    root.replaceChildren();
    const top=el('nav','','help-nav');top.setAttribute('aria-label',t.title);
    top.append(short(t.home,()=>show()),short(t.tutorials,()=>show('tours')),short(t.support,()=>show('support')));
    root.append(top);
    const h=heading(title);h.tabIndex=-1;h.dataset.helpFocus='';root.append(h);
  }
  function link(item) {
    return short(item.title[lang],()=>show('article',item));
  }
  function related(items) {
    if(!items.length)return;
    const section=el('section','','help-related');
    section.append(el('h3',t.related),...items.map(link));root.append(section);
  }
  function resultCard(item,search) {
    const card=el('button','','outline help-result');card.type='button';
    const title=el('strong');markMatches(title,item.title[lang],search);
    card.append(title,el('small',categoryName(item.category)));
    const text=item.type==='article'?item.body[lang][0]:item.type==='term'?item.definition[lang]:item.cause[lang];
    if(search) {
      const matchingTitle=item.title[lang==='vi'?'en':'vi'];
      if(tokens(search).some(word=>normalizeHelp(matchingTitle).includes(word))) {
        const alternate=el('small');markMatches(alternate,matchingTitle,search);card.append(alternate);
      }
      const preview=el('span');markMatches(preview,text,search);card.append(preview);
    }
    card.onclick=()=>{
      if(search)saveQuery(search);
      show(item.type,item);
    };
    return card;
  }
  function home() {
    contents(t.title);root.append(el('p',t.intro));
    const form=el('form','','nutrition-form'),label=el('label',t.search),input=el('input');
    input.type='search';input.maxLength=80;input.value=query;label.append(input);form.append(label);root.append(form);
    const recent=el('div','','help-nav');
    if(readHelp().recent?.length){
      recent.append(el('span',t.recent));
      for(const value of readHelp().recent)recent.append(short(value,()=>{query=value;input.value=value;results();input.focus();}));
      recent.append(short(t.clear,()=>{const data=readHelp();delete data.recent;saveHelp(data);recent.replaceChildren();}));
    }
    root.append(recent);
    const filters=el('div','','help-nav');
    const filterLabel=el('label',t.topics),select=el('select');
    for(const key of ['',...Object.keys(categories)]) {
      const option=el('option',key?categoryName(key):t.topics);option.value=key;option.selected=key===category;select.append(option);
    }
    filterLabel.append(select);filters.append(filterLabel);root.append(filters);
    const live=el('p');live.setAttribute('role','status');
    const list=el('div','','help-results');root.append(live,list);
    function results() {
      list.replaceChildren();live.textContent='';
      if(!query.trim()&&!category) {
        list.append(el('h3',t.popular),...['quick-start','workout','progression','sync','troubleshooting'].map(id=>resultCard(documents.find(item=>item.id===id),'')));
        list.append(el('h3',t.topics));
        for(const key of Object.keys(categories))list.append(short(categoryName(key),()=>{category=key;select.value=key;results();select.focus();}));
        return;
      }
      const found=searchHelp(query,category);
      live.textContent=found.length+' '+t.results;
      if(!found.length) {
        list.append(el('p',t.empty),el('h3',t.suggest),...['quick-start','troubleshooting','nutrition'].map(id=>link(index.get(id))));return;
      }
      list.append(...found.map(item=>resultCard(item,query)));
    }
    input.oninput=()=>{query=input.value;results();};
    select.onchange=()=>{category=select.value;results();};
    form.onsubmit=event=>{event.preventDefault();saveQuery(query);results();};
    results();
  }
  function taskLink(item){
    root.append(button(t.open,()=>{close?.();navigate(item.route);},'accent'));
  }
  function articleView(item) {
    contents(item.title[lang]);
    root.append(el('p',categoryName(item.category)+' · '+item.readingMinutes+' '+t.minute+' · '+t.updated+' '+item.updated+' · '+t.app+' '+item.appVersion,'help-meta'));
    if(item.availability==='conditional')root.append(el('p',t.conditional,'help-meta'));
    const steps=el('ol','','help-steps');
    for(const paragraph of item.body[lang])steps.append(el('li',paragraph));
    root.append(steps);
    taskLink(item);
    if(item.id==='troubleshooting'){
      const list=el('section','','help-results');
      for(const faq of documents.filter(row=>row.type==='faq'))list.append(resultCard(faq,''));
      root.append(list);
    }
    related(item.related.map(id=>index.get(id)).filter(Boolean));
    const form=el('form','','nutrition-form'),heard=el('p'),legend=el('fieldset');
    heard.setAttribute('role','status');
    legend.append(el('legend',t.helpful));
    const previous=readHelp().feedback?.[item.id];
    for(const value of ['yes','no']){
      const label=el('label',t[value],'check'),radio=el('input');
      radio.type='radio';radio.name='helpful';radio.value=value;radio.checked=previous?.vote===value;
      label.prepend(radio);legend.append(label);
    }
    const label=el('label',t.feedback),comment=el('textarea');comment.maxLength=500;comment.value=previous?.text??'';label.append(comment);
    const submit=el('button',t.save,'accent');submit.type='submit';
    form.append(legend,label,submit,heard);root.append(form);
    form.onsubmit=event=>{
      event.preventDefault();
      const data=readHelp(),vote=new FormData(form).get('helpful');
      if(!vote&&!comment.value.trim())return;
      data.feedback??={};data.feedback[item.id]={vote,text:comment.value.trim().slice(0,500)};
      saveHelp(data);heard.textContent=t.saved;
    };
  }
  function faqView(item) {
    contents(item.title[lang]);
    for(const [key,value] of [[t.cause,item.cause[lang]],[t.fix,item.steps[lang]],[t.when,t.whenText],[t.warning,t.warningText]])
      root.append(el('h3',key),el('p',value));
    related([index.get(item.related)]);root.append(short(t.support,()=>show('support')));
  }
  function termView(item) {
    contents(item.title[lang]);
    root.append(el('p',item.title[lang==='vi'?'en':'vi']),el('p',item.definition[lang]),el('h3',t.example),el('p',item.example[lang]));
    related([index.get(item.article)]);
    const near=documents.find(row=>row.type==='term'&&row.id===item.related);
    if(near&&near.id!==item.id)root.append(short(near.title[lang],()=>show('term',near)));
  }
  function listTours() {
    contents(t.tutorials);root.append(el('p',t.demo));
    const list=el('div','','help-results');
    for(const [id,steps] of tours.filter(([id])=>index.get(id)?.availability==='available')){
      const item=index.get(id);
      const card=el('section','','set-card');
      card.append(el('h3',item.title[lang]),el('p',steps.length+' '+t.step.toLowerCase()),button(t.start,()=>{
        tour={item,steps};step=0;returnView='tours';countHelp('tourStarted',id);show('tour');
      },'accent'));list.append(card);
    }
    root.append(list);
  }
  function tourView() {
    const {item,steps}=tour;
    contents(item.title[lang]);
    if(step>=steps.length)root.append(el('strong',t.complete));
    else {
      const progress=el('progress');progress.max=steps.length;progress.value=step+1;progress.setAttribute('aria-label',t.step);
      const [route,selector,fallback]=steps[step];
      const card=el('section','','help-tour');
      card.append(el('strong',t.step+' '+(step+1)+' / '+steps.length),progress,el('p',item.body[lang][step]??item.body[lang][0]));
      const sandbox=el('div','','help-spotlight');sandbox.append(el('small',t.demo));
      const preview=demo?.(route,selector,fallback);
      if(preview)sandbox.append(preview);else sandbox.append(el('p',t.noPreview));
      root.append(card,sandbox);
    }
    const controls=el('div','','help-nav');
    const advance=(skipped)=>{
      step++;
      if(skipped)tour.skipped=true;
      if(step===steps.length)countHelp(tour.skipped?'tourSkipped':'tourCompleted',item.id);
      show('tour');
    };
    const back=short(t.back,()=>{step=Math.max(0,step-1);show('tour');});back.disabled=step===0;
    controls.append(back);
    if(step<steps.length)controls.append(button(step===steps.length-1?t.finish:t.next,()=>advance(false),'accent'),short(t.skip,()=>advance(true)));
    controls.append(short(t.restart,()=>{tour.skipped=false;step=0;countHelp('tourStarted',item.id);show('tour');}),short(t.exit,()=>show(returnView)));
    root.append(controls);
  }
  async function fileData(file) {
    if(!file?.size)return null;
    if(file.size>2_000_000||!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error('file');
    return new Promise((resolve,reject)=>{
      const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);
    });
  }
  function diagnostics() {
    const ua=navigator.userAgent;
    return {appVersion:helpVersion,device:/Mobile|Android|iPhone/i.test(ua)?'mobile':'desktop',
      system:/Android/i.test(ua)?'Android':/iPhone|iPad/i.test(ua)?'iOS':/Windows/i.test(ua)?'Windows':/Mac/i.test(ua)?'macOS':/Linux/i.test(ua)?'Linux':'other',
      browser:/Edg/i.test(ua)?'Edge':/Firefox/i.test(ua)?'Firefox':/Chrom/i.test(ua)?'Chrome':/Safari/i.test(ua)?'Safari':'other'};
  }
  function support(){
    contents(t.support);root.append(el('p',t.unavailable),el('p',t.danger));
    const form=el('form','','nutrition-form'),categoryLabel=el('label',t.issue),chooser=el('select');
    typeNames.forEach((name,index)=>{const option=el('option',name[side]);option.value=String(index);chooser.append(option);});categoryLabel.append(chooser);
    const description=el('textarea');description.required=true;description.maxLength=3000;description.rows=5;
    const text=el('label',t.description);text.append(description);
    const screenshot=el('input');screenshot.type='file';screenshot.accept='image/png,image/jpeg,image/webp';
    const imageLabel=el('label',t.screenshot);imageLabel.append(screenshot);
    const diag=el('input');diag.type='checkbox';const diagLabel=el('label',t.diagnostics,'check');diagLabel.prepend(diag);
    const report=el('button',t.prepare,'accent');report.type='submit';
    const status=el('p');status.setAttribute('role','status');
    form.append(categoryLabel,text,imageLabel,diagLabel,report,status);root.append(form);
    form.onsubmit=async event=>{
      event.preventDefault();report.disabled=true;
      try {
        const data={type:typeNames[Number(chooser.value)][0],description:description.value.trim(),screenshot:await fileData(screenshot.files[0])};
        if(diag.checked)data.diagnostics=diagnostics();
        const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
        const a=el('a');a.href=url;a.download='fitspace-support-report.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2500);
        countHelp('reportTypes',chooser.value);status.textContent=t.done;
      }catch{status.textContent=t.failed;}
      finally{report.disabled=false;}
    };
    const metrics=el('details');
    metrics.append(el('summary',t.analytics),el('p',t.analyticsNote));
    const data=readHelp();
    for(const [key,title] of [['views',t.article],['tourStarted',t.start],['tourCompleted',t.complete],['reportTypes',t.issue]]) {
      const total=Object.values(data[key]??{}).reduce((sum,count)=>sum+count,0);
      metrics.append(el('p',title+' · '+total));
    }
    const searches=Object.entries(data.searchTopics??{}).sort((a,b)=>b[1]-a[1]).slice(0,5);
    if(searches.length) metrics.append(el('p',t.search+' · '+searches.map(([id,count])=>(index.get(id)?.title[lang]??id)+' '+count).join(' · ')));
    metrics.append(el('p',t.search+' · '+Number(data.searches??0)+' / '+Number(data.empty??0)+' '+(lang==='vi'?'không có kết quả':'with no results')));
    root.append(metrics);
  }
  function contextual(item){
    contents(item.title[lang]);
    root.append(el('p',item.body[lang][0]),el('p',item.body[lang].find(line=>/(Example|Ví dụ)/.test(line))??item.body[lang][1]??''),
      button(t.article,()=>show('article',item),'accent'));
  }
  function paint() {
    if(view==='home')home();
    if(view==='article'){countHelp('views',current.id);articleView(current);}
    if(view==='faq')faqView(current);
    if(view==='term')termView(current);
    if(view==='tours')listTours();
    if(view==='tour')tourView();
    if(view==='support')support();
    if(view==='context')contextual(current);
  }
  if(index.has(initial))show('context',index.get(initial));
  else show(initial==='support'?'support':'home');
}
