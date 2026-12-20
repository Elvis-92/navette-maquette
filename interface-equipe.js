/* Espace équipe et changements de responsable dans la démonstration. */
const TeamUI=(()=>{
 const field=(label,name,body)=>`<label class="field">${label}<select name="${name}" required><option value="">Choisir</option>${body}</select></label>`;
 const members=t=>t.members.filter(m=>m.active);
 const options=(t,except)=>members(t).filter(m=>m.available&&m.id!==except).map(m=>`<option value="${esc(m.id)}">${esc(m.name)}</option>`).join('');
 const btn=(label,action,id='')=>`<button data-team-action="${action}" data-id="${esc(id)}">${label}</button>`;
 const form=(kind,id,body,label)=>`<form data-team-form="${kind}" data-id="${esc(id)}">${body}<button class="primary" type="submit">${label}</button></form>`;
 const more=(label,body)=>`<details class="empty"><summary>${label}</summary>${body}</details>`;
 const terminal=r=>['completed','cancelled','failed','declined'].includes(r.status);
 const collected=r=>['inTransit','goodsApproval','handoffReady' ,'returnPending','returnApproval','returnAuthorized'].includes(r.status);
 function teamView(t,list,actor){
  if(!t)return '<h1>Mon équipe</h1><p>Aucune équipe associée.</p>';
  const current=members(t);
  const rows=current.map(m=>{
   const count=list.filter(r=>r.collaboratorId===m.id&&!terminal(r)).length;
   return `<div class="empty"><h2>${esc(m.name)}</h2><p>${m.available?'Disponible':'Indisponible'} · ${count} mission(s) en cours${m.leaveRequested?' · Départ demandé':''}</p>
   <div class="actions">${btn(m.available?'Marquer indisponible':'Marquer disponible','availability',m.id)}
   ${btn('Ouvrir son espace','viewMember',m.id)}
   ${btn('Valider le départ','remove',m.id)}
   ${btn('Retrait immédiat','removeNow',m.id)}</div></div>`;
  }).join('');
  const invites=t.invites.map(i=>{const valid=i.state==='open'&&i.expires>Date.now();
   return `<div class="empty"><p>${valid?'Invitation active':i.state==='used'?'Utilisée':i.state==='revoked'?'Révoquée':'Expirée'} · échéance ${esc(new Date(i.expires).toLocaleDateString('fr-FR',{timeZone:'Africa/Porto-Novo'}))}</p>
   ${valid?`<label class="field">Lien d’invitation<input readonly value="${esc(new URL('invitation-equipe.html?id='+encodeURIComponent(i.id),location.href).href)}"></label><div class="actions"><a class="btn" href="invitation-equipe.html?id=${encodeURIComponent(i.id)}">Ouvrir l’invitation</a>${btn('Révoquer','revoke',i.id)}</div>`:''}</div>`;
  }).join('');
  return `<h1>Mon équipe</h1><p>${esc(t.name)} · Espace du chef d’équipe</p>
  <p>Places occupées · ${1+current.length} sur ${BillingDemo.seatsAt(BillingDemo.get(t.ownerPhone))}</p>
  <div class="actions">${!BillingDemo.get(t.ownerPhone).nextPlan?'<a class="btn" href="abonnement.html?mode=add">Ajouter des places</a>':''}${btn('Créer un lien d’invitation','invite')}</div>
  <h2>Collaborateurs</h2>${rows||'<div class="empty">Aucun collaborateur pour le moment.</div>'}
  <h2>Invitations</h2>${invites||'<p>Aucune invitation créée.</p>'}
  <div class="notice">Les liens et les espaces de cette maquette fonctionnent dans le même onglet.</div>`;
 }
 function memberView(actor,t,list){
  if(!actor)return '';
  const incoming=list.filter(r=>r.transfer?.to===actor.id);
  return `<h1>Mon compte</h1><p>${esc(actor.name)} · ${t?'Collaborateur de '+esc(t.name):'Livreur indépendant'}</p>
   <div class="empty"><h2>Disponibilité</h2><p>${actor.available?'Disponible':'Indisponible'}</p>${t?btn(actor.available?'Me rendre indisponible':'Me rendre disponible','availability',actor.id):btn(actor.available?'Me rendre indisponible':'Me rendre disponible','personalAvailability',actor.id)}</div>
   ${!t?`<div class="empty"><h2>Mon profil indépendant</h2>
   <form data-team-form="personalProfile" data-id="${esc(actor.id)}"><label class="field">Nom professionnel<input name="business" required value="${esc(actor.business||actor.name)}"></label>
   <label class="field">Zones desservies<input name="zones" required value="${esc(actor.zones||'')}"></label>
   <label class="field">Tarifs indicatifs<input name="rates" value="${esc(actor.rates||'')}"></label><button class="primary">Enregistrer le profil</button></form>
   <div class="actions"><a class="btn" href="${esc(personalLink(actor))}">Ouvrir mon profil public</a></div></div>`:''}
   ${t?`<div class="empty"><h2>Mon équipe</h2><p>${esc(t.name)}</p>${t.members.find(m=>m.id===actor.id)?.leaveRequested?'<p>Départ demandé au chef.</p>':btn('Demander mon départ','leave',actor.id)}</div>`:''}
   `;
 }
 function incomingView(actor,list){
  if(!actor)return '';
  const incoming=list.filter(r=>r.transfer?.to===actor.id);
  return incoming.map(r=>`<div class="empty"><h2>Transfert à confirmer</h2><p>Colis · ${esc(r.description)} · ${esc(r.transfer.reason)}</p><p>Depuis ${esc(r.transfer.fromName)}</p>${btn('Confirmer la récupération du colis','confirmTransfer',r.id)}</div>`).join('');
 }
 function missionControls(r,t,actor){
  if(!t||actor||terminal(r)||!r.collaboratorId)return '';
  const current=t.members.find(m=>m.id===r.collaboratorId&&m.active)||t.members.find(m=>m.id===r.collaboratorId);
  if(!current)return '';
  const opts=options(t,current.id);
  let html=r.needsAssignment?'<div class="notice">Mission à traiter · '+esc(r.blockedReason||'Collaborateur retiré')+'</div>':'';
  if(r.transfer)return html+`<div class="notice">Transfert en attente de confirmation par ${esc(r.transfer.toName)}.</div>`;
  if(!collected(r)){
   if(opts)html+=more('Réassigner la mission',form('reassign',r.id,field('Nouveau collaborateur','member',opts),'Réassigner'));
   if(['accepted','ready'].includes(r.status))html+=more('Annuler avant la collecte',form('cancelTeam',r.id,'<label class="field">Motif<input name="reason" required></label>','Annuler la mission'));
   return html;
  }
  if(collected(r)&&opts){
   if(current.active&&!r.transferReason)return html+'<p>Le livreur actuel doit indiquer le motif du transfert depuis son espace.</p>';
   return html+more('Organiser le transfert',form('transfer',r.id,field('Nouveau collaborateur','member',opts)+(!current.active?'<label class="field">Motif du retrait et du transfert<input name="reason" required></label>':''),'Organiser le transfert'));
  }
  return html;
 }
 function memberMission(r,actor){
  if(actor?.teamId&&r.status==='accepted'&&!r.needsAssignment)return more('Signaler un empêchement',form('impediment',r.id,'<label class="field">Motif<input name="reason" required></label>','Informer le chef'));
  if(!actor?.teamId||!collected(r)||r.transfer||r.transferReason||terminal(r))return '';
  return more('Signaler un transfert nécessaire',form('transferReason',r.id,'<label class="field">Motif du transfert<input name="reason" required></label>','Informer le chef'));
 }
 return {teamView,memberView,incomingView,missionControls,memberMission,members,collected,terminal,options};
})();
