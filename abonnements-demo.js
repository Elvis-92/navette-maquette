/* Abonnements de démonstration, sans paiement réel. */
const BillingDemo=(()=>{
 const key='navette-demo-billing',DAY=86400000,PERIOD=30*DAY;
 const phone=p=>String(p||'').replace(/\D/g,'');
 const read=()=>{try{return JSON.parse(sessionStorage.getItem(key))||{};}catch{return {};}};
 const write=s=>sessionStorage.setItem(key,JSON.stringify(s));
 const fresh=()=>({plan:null,expires:0,seats:5,seatChanges:[],credit:0,payments:[],nextPlan:null});
 const get=p=>{const b=read()[phone(p)]||fresh();if(b.nextPlan&&b.nextPlan.at<=Date.now()){b.plan=b.nextPlan.plan;b.nextPlan=null;b.seats=5;b.seatChanges=[];b.downgraded=true;save(p,b);}return b;};
 function save(p,b){const s=read();s[phone(p)]=b;write(s);}
 const remaining=(b,now)=>Math.max(0,(b.expires-now)/DAY);
 const days=(b,now=Date.now())=>Math.ceil(remaining(b,now));
 const active=(b,now=Date.now())=>!!b.plan&&b.expires>now;
 function seatsAt(b,now=Date.now()){return b.seatChanges.filter(x=>x.at<=now).sort((a,c)=>a.at-c.at).at(-1)?.seats||b.seats;}
 function effectivePlan(b,now=Date.now()){return b.nextPlan&&b.nextPlan.at<=now?b.nextPlan.plan:b.plan;}
 const price=(plan,seats=5)=>plan==='team'?10000+Math.max(0,seats-5)*1000:5000;
 const fee=(amount,method)=>amount>0?(method==='Mobile Money'?150:200):0;
 function quote(b,intent,seats=5,method='Mobile Money',now=Date.now()){
  seats=Math.max(5,Math.floor(Number(seats)||5));
  let base=0,credit=b.credit||0,plan=b.plan,kind=intent;
  if(intent==='renew'){plan=b.nextPlan?.plan||b.plan||'solo';base=price(plan,seats);}
  if(intent==='upgrade'){plan='team';base=price(plan,seats);if(active(b,now)&&b.plan==='solo')credit+=Math.round(5000*remaining(b,now)/30);}
  if(intent==='add'){plan='team';base=Math.round(Math.max(0,seats-seatsAt(b,now))*1000*remaining(b,now)/30);}
  const applied=Math.min(base,credit),due=base-applied,fees=fee(due,method);
  return {kind,plan,seats,base,credit,applied,due,fees,total:due+fees,method,quotedAt:now};
 }
 function initialQuote(b,plan,seats,method,now=Date.now()){
  const q=quote(b,'initial',seats,method,now);q.plan=plan;q.base=price(plan,seats);q.applied=Math.min(q.base,b.credit||0);q.credit=b.credit||0;q.due=q.base-q.applied;q.fees=fee(q.due,method);q.total=q.due+q.fees;return q;
 }
 function apply(b,q,now){
  const oldExpiry=b.expires,wasActive=active(b,now);
  b.credit=Math.max(0,q.credit-q.applied);
  if(q.kind==='add'){b.seats=q.seats;b.seatChanges=b.seatChanges.filter(x=>x.at>now);return;}
  if(q.kind==='upgrade'||q.kind==='initial'||!wasActive){
   b.plan=q.plan;b.downgraded=false;b.expires=now+PERIOD;b.seats=q.plan==='team'?q.seats:5;b.seatChanges=[];b.nextPlan=null;
  }else if(q.kind==='renew'){
   if(q.plan==='team'){b.seatChanges.push({at:oldExpiry,seats:q.seats});}
   b.expires=oldExpiry+PERIOD;
  }
 }
 function start(p,q,outcome='confirmed'){
  const b=get(p);if(b.payments.some(x=>x.status==='pending'))return 'Un paiement est déjà en attente.';
  const record={reference:'DEMO-'+Date.now().toString(36).toUpperCase(),date:Date.now(),status:outcome,quote:q};
  b.payments.push(record);if(outcome==='confirmed')apply(b,q,Date.now());save(p,b);return null;
 }
 function resolve(p,reference,status){
  const b=get(p),r=b.payments.find(x=>x.reference===reference&&x.status==='pending');if(!r)return;
  r.status=status;if(status==='confirmed')apply(b,r.quote,Date.now());save(p,b);
 }
 function cancelSchedule(p){const b=get(p);b.nextPlan=null;save(p,b);}
 function scheduleSolo(p){const b=get(p);if(!active(b)||b.plan!=='team')return false;b.nextPlan={plan:'solo',at:b.expires};save(p,b);return true;}
 return {DAY,PERIOD,phone,get,save,days,active,seatsAt,effectivePlan,price,quote,initialQuote,start,resolve,scheduleSolo,cancelSchedule};
})();
