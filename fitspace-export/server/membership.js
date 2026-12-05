const membershipResponse=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store'}});
const STRIPE_BASE='https://api.stripe.com/v1/';
const membershipPath=(mode,uid)=>'membership/v1/customers/'+(mode==='live'?'live':'test')+'/'+encodeURIComponent(uid);
const bindingId=/^cus_[A-Za-z0-9]+$/;
const priceId=/^price_[A-Za-z0-9]+$/;

function membershipConfig(env) {
  const mode=env.BILLING_MODE;
  const secret=env.STRIPE_SECRET_KEY??'';
  const terms=env.BILLING_TERMS_URL??'',privacy=env.BILLING_PRIVACY_URL??'';
  const configured=Boolean(env.BUCKET&&['test','live'].includes(mode)&&
    new RegExp('^(sk|rk)_'+mode+'_').test(secret)&&priceId.test(env.STRIPE_PRICE_ID??''));
  const checkout=configured&&env.BILLING_CHECKOUT_ENABLED==='true'&&
    (mode==='test'||(env.BILLING_LAUNCH_VERIFIED==='true'&&validLegalURL(terms)&&validLegalURL(privacy)));
  return {mode,configured,checkout,terms,privacy};
}
function validLegalURL(value) {
  try{return new URL(value).protocol==='https:';}catch{return false;}
}

async function stripeCall(env,path,{params,key}={}) {
  const response=await fetch(STRIPE_BASE+path,{
    method:params?'POST':'GET',signal:AbortSignal.timeout(8000),
    headers:{Authorization:'Bearer '+env.STRIPE_SECRET_KEY,
      ...(params?{'Content-Type':'application/x-www-form-urlencoded'}:{}),
      ...(key?{'Idempotency-Key':key}:{})},
    ...(params?{body:new URLSearchParams(params)}:{}),
  });
  if(!response.ok)throw Error('billing_provider');
  return response.json();
}
async function membershipCustomer(env,uid,create=false) {
  const path=membershipPath(env.BILLING_MODE,uid);
  const existing=await env.BUCKET.get(path);
  if(existing) {
    const saved=await existing.json();
    if(saved.mode===env.BILLING_MODE&&bindingId.test(saved.customer))return saved.customer;
    throw Error('billing_binding');
  }
  if(!create)return null;
  const customer=await stripeCall(env,'customers',{params:{'metadata[fitspace_uid]':uid},key:'fitspace-customer-v1-'+env.BILLING_MODE+'-'+uid});
  if(!bindingId.test(customer.id))throw Error('billing_customer');
  const owner=await env.BUCKET.put(path,JSON.stringify({mode:env.BILLING_MODE,customer:customer.id}),{onlyIf:new Headers({'If-None-Match':'*'})});
  return owner?customer.id:membershipCustomer(env,uid);
}
function allowedPrices(env) {
  return new Set([env.STRIPE_PRICE_ID,...String(env.STRIPE_ALLOWED_PRICE_IDS??'').split(',').map(id=>id.trim())].filter(id=>priceId.test(id??'')));
}
function membershipState(subscriptions,prices,now=Date.now()/1000) {
  const eligible=subscriptions.flatMap(sub=>{
    const matching=(sub.items?.data??[]).filter(item=>prices.has(item.price?.id));
    if(!matching.length)return [];
    const end=Math.max(...matching.map(item=>Number(item.current_period_end??sub.current_period_end)||0));
    const expires=Math.min(end,Number(sub.cancel_at)||end);
    const active=['active','trialing'].includes(sub.status)&&expires>now&&!sub.pause_collection;
    return [{status:sub.pause_collection?'paused':sub.status,expires,active,cancels:Boolean(sub.cancel_at_period_end||sub.cancel_at)}];
  }).sort((a,b)=>Number(b.active)-Number(a.active)||b.expires-a.expires);
  const first=eligible[0];
  return {tier:first?.active?'pro':'free',status:first?.active?first.status:
    first&&['active','trialing'].includes(first.status)?'expired':first?.status??'none',
    expiresAt:first?.expires?new Date(first.expires*1000).toISOString():null,cancels:Boolean(first?.active&&first.cancels)};
}
async function verifiedMembership(env,uid) {
  const config=membershipConfig(env);
  const fallback={tier:'free',status:'none',expiresAt:null,cancels:false};
  if(!config.configured||!uid)return {...fallback,hasCustomer:false};
  const customer=await membershipCustomer(env,uid);
  if(!customer)return {...fallback,hasCustomer:false};
  const subscriptions=[];
  const query=new URLSearchParams({customer,status:'all',limit:'100'});
  for(let page=0;page<20;page++) {
    const result=await stripeCall(env,'subscriptions?'+query);
    subscriptions.push(...result.data);
    if(!result.has_more)return {...membershipState(subscriptions,allowedPrices(env)),hasCustomer:true,customer,
      open:subscriptions.some(sub=>['active','trialing','past_due','unpaid','incomplete','paused'].includes(sub.status))};
    if(!result.data.length)break;
    query.set('starting_after',result.data.at(-1).id);
  }
  throw Error('billing_page_limit');
}
async function verifiedOffer(env) {
  const price=await stripeCall(env,'prices/'+env.STRIPE_PRICE_ID);
  if(price.id!==env.STRIPE_PRICE_ID||price.livemode!==(env.BILLING_MODE==='live')||!price.active||price.type!=='recurring'||price.billing_scheme!=='per_unit'||
    !Number.isInteger(price.unit_amount)||price.unit_amount<=0||price.recurring?.usage_type!=='licensed'||
    !['day','week','month','year'].includes(price.recurring.interval))throw Error('billing_price');
  return {amount:price.unit_amount,currency:price.currency,interval:price.recurring.interval,
    count:price.recurring.interval_count,id:price.id};
}

export async function membershipRoute(request,env,url,identity) {
  const route=url.pathname.slice('/api/membership/'.length),config=membershipConfig(env),uid=identity?.scope;
  if(request.method==='GET'&&route==='status') {
    const status=await verifiedMembership(env,uid);
    const offer=config.checkout?await verifiedOffer(env).catch(()=>null):null;
    const {customer,open,...publicStatus}=status;
    return membershipResponse({...publicStatus,signedIn:Boolean(uid),test:config.mode==='test',
      checkout:Boolean(offer)&&!open,offer,terms:validLegalURL(config.terms)?config.terms:null,
      privacy:validLegalURL(config.privacy)?config.privacy:null,aiAvailable:Boolean(env.OPENAI_API_KEY&&env.BUCKET),aiProOnly:env.MEMBERSHIP_ENFORCE_AI==='true'});
  }
  if(request.method!=='POST'||request.headers.get('Origin')!==url.origin)return membershipResponse({error:'request'},403);
  if(!uid)return membershipResponse({error:'signin'},401);
  const status=await verifiedMembership(env,uid);
  if(route==='restore') {
    const {customer,open,...publicStatus}=status;
    return membershipResponse(publicStatus);
  }
  const returnURL=url.origin+'/?membership=1#profile';
  if(route==='manage'&&status.hasCustomer) {
    const portal=await stripeCall(env,'billing_portal/sessions',{params:{customer:status.customer,return_url:returnURL}});
    return membershipResponse({url:portal.url});
  }
  if(route!=='checkout'||!config.checkout)return membershipResponse({error:'unavailable'},503);
  if(!identity.verified)return membershipResponse({error:'verify'},403);
  if(status.open)return membershipResponse({error:'existing'},409);
  const offer=await verifiedOffer(env);
  const customer=await membershipCustomer(env,uid,true);
  if(!customer)throw Error('billing_customer');
  const pending=await stripeCall(env,'checkout/sessions?'+new URLSearchParams({customer,status:'open',limit:'100'}));
  const openCheckout=pending.data.find(session=>session.mode==='subscription');
  if(openCheckout)return membershipResponse({url:openCheckout.url});
  const params={customer,mode:'subscription','line_items[0][price]':offer.id,'line_items[0][quantity]':'1',
    success_url:returnURL,cancel_url:returnURL,client_reference_id:uid,
    ...(config.mode==='live'?{'consent_collection[terms_of_service]':'required'}:{})};
  // Concurrent clicks for one account reuse the same hosted checkout.
  const slot=Math.floor(Date.now()/3600000);
  const checkout=await stripeCall(env,'checkout/sessions',{params,key:'fitspace-checkout-v1-'+uid+'-'+offer.id+'-'+slot});
  return membershipResponse({url:checkout.url});
}

export async function membershipAllowsMealAI(env,identity) {
  if(env.MEMBERSHIP_ENFORCE_AI!=='true')return true;
  return (await verifiedMembership(env,identity?.scope)).tier==='pro';
}

export async function membershipAllowsDeletion(env,identity) {
  if(!env.BUCKET||!identity?.scope)return true;
  const binding=await env.BUCKET.get(membershipPath('live',identity.scope));
  if(!binding)return true;
  if(env.BILLING_MODE!=='live'||!membershipConfig(env).configured)return false;
  const state=await verifiedMembership(env,identity.scope);
  return !state.open&&!state.cancels;
}
