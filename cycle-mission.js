/* Parcours opérationnel de la maquette. */
const CycleMission=(()=>{
 const labels={accepted:'Acceptée',pending:'À examiner',awaiting:'Confirmation du demandeur attendue',ready:'Conditions confirmées',declined:'Refusée',inTransit:'En livraison',collectionIssue:'Collecte à clarifier',goodsApproval:'Encaissement à confirmer',handoffReady:'Remise autorisée',report:'Compte rendu à compléter',returnPending:'Retour à convenir',returnApproval:'Retour à confirmer par le demandeur',returnAuthorized:'Retour autorisé',failed:'Remise échouée',cancelled:'Annulée',completed:'Terminée'};
 const amount=v=>Math.max(0,Number(v)||0);
 const sum=items=>(items||[]).reduce((n,x)=>n+amount(x.amount),0);
 const balance=r=>({fee:Math.max(0,amount(r.fee)-sum(r.feePayments)),goods:Math.max(0,amount(r.collected)-sum(r.remittances))});
 const now=()=>new Date().toISOString();
 const dateKey=d=>{const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Porto-Novo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(d)).map(p=>[p.type,p.value]));return parts.year+'-'+parts.month+'-'+parts.day;};
 function inPeriod(date,period){
  if(!date)return false;
  const day=dateKey(date),today=dateKey(new Date());
  if(period==='day')return day===today;
  if(period==='month')return day.slice(0,7)===today.slice(0,7);
  if(period==='quarter')return day.slice(0,4)===today.slice(0,4)&&Math.floor((Number(day.slice(5,7))-1)/3)===Math.floor((Number(today.slice(5,7))-1)/3);
  const utcDay=s=>Date.parse(s+'T00:00:00Z');
  const weekday=new Date(utcDay(today)).getUTCDay();
  return utcDay(day)<=utcDay(today)&&utcDay(day)>=utcDay(today)-((weekday+6)%7)*86400000;
 }
 const totals=(list,period='day')=>{
  const done=list.filter(r=>r.status==='completed');
  return {revenue:done.filter(r=>inPeriod(r.completedAt,period)).reduce((n,r)=>n+amount(r.fee),0),
   received:done.reduce((n,r)=>n+(r.feePayments||[]).filter(p=>inPeriod(p.date,period)).reduce((a,p)=>a+amount(p.amount),0),0),
   due:done.reduce((n,r)=>n+balance(r).fee,0),merchant:done.reduce((n,r)=>n+balance(r).goods,0)};
 };
 return {labels,amount,balance,totals,now,inPeriod};
})();
