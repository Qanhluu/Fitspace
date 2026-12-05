const membershipCopy={
  en:{
    title:'FITSPACE membership',open:'Free vs Pro',free:'FITSPACE Free',pro:'FITSPACE Pro',
    freeIntro:'Plan, record and review your training.',proIntro:'Additional tools for deeper insights and AI assistance.',
    basics:'Workout logging, history, routines, exercise library and rest timer',
    account:'Basic progress, English and Vietnamese, cloud sync and data export',
    existing:'Current analytics, Adaptive Workout and Wrapped',
    ai:'AI meal scanning',future:'Expanded analytics, AI Coach and personalized recommendations',
    included:'Included',same:'Included in Free',optional:'Pro where enabled',aiOff:'Unavailable',planned:'Planned',
    unavailable:'Subscriptions are unavailable right now.',sandbox:'Test checkout. No real payment.',
    inactive:'No active Pro subscription',active:'Pro is active',ending:'Renewal is off. Access ends on',
    until:'Access through',past_due:'Payment past due',unpaid:'Payment unpaid',paused:'Subscription paused',expired:'Pro has expired',canceled:'Subscription canceled',incomplete:'Payment incomplete',trialing:'Provider trial active',
    restore:'Restore web purchase',manage:'Manage or cancel subscription',buy:'Continue to Stripe',
    priceNote:'Renews at the displayed billing interval until canceled. Review the total, taxes and terms in checkout before paying.',
    terms:'Terms',privacy:'Privacy',signin:'Sign in in Profile to continue.',verify:'Verify your email in Profile before purchasing.',
    fail:'Could not verify membership. Try again.',restored:'Membership refreshed.',remaining:'Your workout history, routines and export stay available after Pro ends.',
    cadence:{day:'day',week:'week',month:'month',year:'year'},
  },
  vi:{
    title:'Gói thành viên FITSPACE',open:'So sánh Free và Pro',free:'FITSPACE Free',pro:'FITSPACE Pro',
    freeIntro:'Lên lịch, ghi buổi tập và theo dõi tiến độ.',proIntro:'Thêm công cụ phân tích chuyên sâu và hỗ trợ AI.',
    basics:'Ghi buổi tập, lịch sử, tạo lịch, thư viện bài tập và đồng hồ nghỉ',
    account:'Tiến độ cơ bản, tiếng Việt và tiếng Anh, đồng bộ đám mây và xuất dữ liệu',
    existing:'Phân tích hiện có, Adaptive Workout và Wrapped',
    ai:'Phân tích ảnh bữa ăn bằng AI',future:'Phân tích chuyên sâu hơn, AI Coach và đề xuất cá nhân hóa',
    included:'Có',same:'Đã có trong Free',optional:'Pro khi được bật',aiOff:'Chưa khả dụng',planned:'Dự kiến',
    unavailable:'Hiện chưa mở đăng ký trả phí.',sandbox:'Thanh toán thử. Không thu tiền thật.',
    inactive:'Chưa có gói Pro đang hoạt động',active:'Gói Pro đang hoạt động',ending:'Đã tắt gia hạn. Gói kết thúc vào',
    until:'Có quyền sử dụng đến',past_due:'Thanh toán quá hạn',unpaid:'Chưa thanh toán',paused:'Gói đang tạm dừng',expired:'Gói Pro đã hết hạn',canceled:'Gói đã hủy',incomplete:'Thanh toán chưa hoàn tất',trialing:'Đang trong kỳ dùng thử của nhà cung cấp',
    restore:'Khôi phục giao dịch web',manage:'Quản lý hoặc hủy gói',buy:'Tiếp tục đến Stripe',
    priceNote:'Gói tự gia hạn theo chu kỳ hiển thị đến khi hủy. Kiểm tra tổng tiền, thuế và điều khoản tại trang thanh toán trước khi trả tiền.',
    terms:'Điều khoản',privacy:'Quyền riêng tư',signin:'Đăng nhập trong mục Cá nhân để tiếp tục.',verify:'Xác minh email trong mục Cá nhân trước khi mua.',
    fail:'Chưa xác minh được trạng thái gói. Vui lòng thử lại.',restored:'Đã cập nhật trạng thái gói.',remaining:'Bạn vẫn xem được lịch sử, lịch tập và xuất dữ liệu sau khi Pro hết hạn.',
    cadence:{day:'ngày',week:'tuần',month:'tháng',year:'năm'},
  },
};

export const membershipLabel=lang=>(membershipCopy[lang]??membershipCopy.en).open;
export function mountMembership(host,lang) {
  const t=membershipCopy[lang]??membershipCopy.en;
  const node=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el;};
  async function request(action,post=false) {
    const response=await fetch('/api/membership/'+action,{signal:AbortSignal.timeout(14000),
      ...(post?{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'}:{})});
    const body=await response.json();
    if(!response.ok)throw Error(body.error);
    return body;
  }
  function render(state,notice='') {
    if(!host.isConnected)return;
    host.replaceChildren();
    const intro=node('div','');intro.className='membership-tiers';
    for(const [name,summary] of [[t.free,t.freeIntro],[t.pro,t.proIntro]]) {
      const card=node('article','');card.className='set-card';
      card.append(node('h3',name),node('p',summary));intro.append(card);
    }
    const table=node('table','');table.className='membership-table';
    const header=table.createTHead().insertRow();
    for(const text of ['',t.free,t.pro]){const th=node('th',text);th.scope='col';header.append(th);}
    const rows=[
      [t.basics,t.included,t.same],[t.account,t.included,t.same],[t.existing,t.included,t.same],
      [t.ai,state?.aiAvailable&&!state.aiProOnly?t.included:'—',state?.aiAvailable?t.included:t.aiOff],[t.future,'—',t.planned],
    ];
    const body=table.createTBody();
    for(const [feature,free,pro] of rows) {
      const row=body.insertRow(),name=node('th',feature);name.scope='row';row.append(name,node('td',free),node('td',pro));
    }
    host.append(intro,table,node('p',t.remaining));
    const controls=node('div','');controls.className='session-actions';
    const status=node('p',notice);status.setAttribute('role','status');
    if(state?.test)host.append(node('p',t.sandbox));
    if(state?.signedIn) {
      let title=t[state.status]??(state.tier==='pro'?t.active:t.inactive);
      if(state.expiresAt&&state.tier==='pro') {
        const date=new Intl.DateTimeFormat(lang,{dateStyle:'medium'}).format(new Date(state.expiresAt));
        title=state.cancels?t.ending+' '+date:title+' · '+t.until+' '+date;
      }
      host.append(node('p',title));
    }
    if(state?.offer&&state.checkout) {
      const offer=state.offer;
      const currency=new Intl.NumberFormat(lang,{style:'currency',currency:offer.currency});
      const amount=currency.format(offer.amount/(10**currency.resolvedOptions().maximumFractionDigits));
      const cadence=(offer.count===1?'':offer.count+' ')+t.cadence[offer.interval];
      host.append(node('strong',amount+' / '+cadence),node('p',t.priceNote));
    } else if(!state?.hasCustomer)host.append(node('p',t.unavailable));
    for(const [key,title] of [['terms',t.terms],['privacy',t.privacy]]) {
      if(!state?.[key])continue;
      const anchor=node('a',title);anchor.href=state[key];anchor.target='_blank';anchor.rel='noopener noreferrer';host.append(anchor,node('span',' '));
    }
    function button(title,action) {
      const control=node('button',title);control.type='button';
      control.onclick=async()=>{
        control.disabled=true;
        try {
          const result=await request(action,true);
          if(result.url) {
            const url=new URL(result.url);
            if(url.protocol!=='https:'||!['checkout.stripe.com','billing.stripe.com'].includes(url.hostname))throw Error('destination');
            location.assign(url.href);
          } else {
            const fresh=await request('status');
            render(fresh,t.restored);
          }
        } catch(error){status.textContent=error.message==='verify'?t.verify:t.fail;}
        finally{control.disabled=false;}
      };
      controls.append(control);
    }
    if(state?.signedIn) {
      if(state.checkout)button(t.buy,'checkout');
      button(t.restore,'restore');
      if(state.hasCustomer)button(t.manage,'manage');
    } else if(state?.checkout)host.append(node('p',t.signin));
    host.append(controls,status);
  }
  render(null);
  request('status').then(state=>render(state)).catch(()=>render(null,t.fail));
}
