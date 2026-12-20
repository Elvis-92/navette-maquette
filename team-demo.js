/* Équipes et comptes fictifs, conservés dans cet onglet de démonstration. */
const TeamDemo=(()=>{
 const key='navette-demo-teams';
 const uid=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
 const phone=v=>String(v||'').replace(/\D/g,'');
 const read=()=>{try{return JSON.parse(sessionStorage.getItem(key))||{teams:[],accounts:[],actor:null};}catch{return {teams:[],accounts:[],actor:null};}};
 const write=s=>sessionStorage.setItem(key,JSON.stringify(s));
 function ensure(profile){
  const s=read();let t=s.teams.find(x=>x.id===profile.teamId);
  if(!t){t=s.teams.find(x=>x.ownerPhone===phone(profile.phone));}
  if(!t){t={id:uid(),ownerPhone:phone(profile.phone),name:profile.business||profile.name,members:[],invites:[]};s.teams.push(t);}
  t.name=profile.business||profile.name;profile.teamId=t.id;write(s);return t;
 }
 const team=id=>read().teams.find(t=>t.id===id);
 const actor=()=>{const s=read();return s.accounts.find(a=>a.id===s.actor)||null;};
 const accountByPhone=p=>read().accounts.find(a=>a.phone===phone(p))||null;
 function switchTo(id=null){const s=read();if(id&&!s.accounts.some(a=>a.id===id))return false;s.actor=id;write(s);return true;}
 function invite(teamId){
  const s=read(),t=s.teams.find(x=>x.id===teamId);if(!t)return null;
  const inv={id:uid(),expires:Date.now()+7*86400000,state:'open'};t.invites.push(inv);write(s);return inv;
 }
 function revoke(teamId,id){const s=read(),i=s.teams.find(t=>t.id===teamId)?.invites.find(x=>x.id===id);if(i&&i.state==='open'){i.state='revoked';write(s);}}
 function invitation(id){for(const t of read().teams){const i=t.invites.find(x=>x.id===id);if(i)return {team:t,invite:i,valid:i.state==='open'&&i.expires>Date.now()};}return null;}
 function join(id,name,p){
  const s=read(),t=s.teams.find(x=>x.invites.some(i=>i.id===id)),i=t?.invites.find(x=>x.id===id);
  if(!i||i.state!=='open'||i.expires<=Date.now())return 'Ce lien a expiré ou a déjà été utilisé.';
  if(typeof BillingDemo!=='undefined'){
   const sub=BillingDemo.get(t.ownerPhone),limit=BillingDemo.seatsAt(sub);
   if(sub.plan!=='team')return 'Le chef doit activer la formule équipe avant une invitation.';
   if(sub.nextPlan)return 'Le passage en indépendant est prévu. Le chef doit annuler ce changement avant une nouvelle invitation.';
   if(1+t.members.filter(m=>m.active).length>=limit)return 'Toutes les places sont occupées. Le chef doit ajouter une place.';
  }
  const number=phone(p);if(!number||!name.trim())return 'Renseignez votre nom et votre téléphone.';
  let a=s.accounts.find(x=>x.phone===number);
  if(s.teams.some(x=>x.ownerPhone===number)||a?.teamId)return 'Ce livreur appartient déjà à une équipe. Il doit la quitter avant de rejoindre celle-ci.';
  if(!a){a={id:uid(),phone:number,name:name.trim(),available:true,teamId:null};s.accounts.push(a);}
  a.teamId=t.id;a.available=true;
  t.members.push({id:a.id,name:a.name,available:true,active:true,joinedAt:new Date().toISOString()});
  i.state='used';s.actor=a.id;write(s);return null;
 }
 function availability(teamId,memberId,value){
  const s=read(),m=s.teams.find(t=>t.id===teamId)?.members.find(x=>x.id===memberId&&x.active);
  if(m){m.available=value;const a=s.accounts.find(x=>x.id===memberId);if(a)a.available=value;write(s);}
 }
 function leaveRequest(teamId,memberId){const s=read(),m=s.teams.find(t=>t.id===teamId)?.members.find(x=>x.id===memberId&&x.active);if(m){m.leaveRequested=true;write(s);}}
 function remove(teamId,memberId){
  const s=read(),m=s.teams.find(t=>t.id===teamId)?.members.find(x=>x.id===memberId&&x.active);
  if(!m)return false;m.active=false;m.leftAt=new Date().toISOString();const a=s.accounts.find(x=>x.id===memberId);if(a)a.teamId=null;write(s);return true;
 }
 function personal(id,values){const s=read(),a=s.accounts.find(x=>x.id===id);if(!a||a.teamId)return;for(const k of ['business','zones','rates','available'])if(k in values)a[k]=values[k];write(s);}
 return {read,ensure,team,actor,accountByPhone,switchTo,invite,revoke,invitation,join,availability,leaveRequest,remove,personal};
})();
