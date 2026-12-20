/* Contexte du compte affiché dans la maquette. */
const BillingContext=(()=>{
 function profile(){try{return JSON.parse(sessionStorage.getItem('navette-demo-profile')||'null');}catch{return null;}}
 function current(){
  const p=profile(),a=TeamDemo.actor();
  if(a&&a.teamId){const t=TeamDemo.team(a.teamId);return {phone:t?.ownerPhone||p?.phone,plan:'team',manage:false,actor:a,profile:p};}
  if(a)return {phone:a.phone,plan:'solo',manage:true,actor:a,profile:p};
  return {phone:p?.phone,plan:p?.org||'solo',manage:true,actor:null,profile:p};
 }
 function syncOwner(p){
  if(!p||TeamDemo.actor())return;
  const b=BillingDemo.get(p.phone);
  if(b.plan==='solo'&&p.org==='team'){if(p.teamId)p.historyTeamId=p.teamId;p.org='solo';}
  if(b.plan==='team'&&p.org!=='team')p.org='team';
 }
 function promoteActor(){
  const a=TeamDemo.actor();if(!a||a.teamId)return;
  const p={name:a.name,phone:a.phone,org:'team',business:a.business||a.name,zones:a.zones||'',rates:a.rates||''};
  sessionStorage.setItem('navette-demo-profile',JSON.stringify(p));TeamDemo.switchTo();
 }
 return {profile,current,syncOwner,promoteActor};
})();
