/* Présentation de l’abonnement et de ses droits dans l’espace livreur. */
const BillingUI=(()=>{
 const date=n=>new Date(n).toLocaleString('fr-FR',{timeZone:'Africa/Porto-Novo',dateStyle:'medium',timeStyle:'short'});
 const link=(mode,label,plan='')=>`<a class="btn primary" href="abonnement.html?mode=${mode}${plan?'&amp;plan='+plan:''}">${label}</a>`;
 function banner(){
  const c=BillingContext.current();if(!c.phone)return '';
  const b=BillingDemo.get(c.phone),days=BillingDemo.days(b),active=BillingDemo.active(b);
  if(!active)return `<div class="notice" role="status"><strong>${b.plan?'Abonnement expiré':'Abonnement à activer'}</strong><p>Votre historique et vos soldes restent accessibles. Les missions engagées peuvent être terminées.</p>${c.manage?link(b.plan?'renew':'initial',b.plan?'Renouveler mon abonnement':'Activer mon abonnement',c.plan):'Le chef d’équipe doit renouveler l’abonnement.'}</div>`;
  if(days<=7)return `<div class="notice ${days<=1?'urgent':''}" role="status"><strong>${days<=1?'Votre abonnement expire bientôt':'Échéance dans '+days+' jours'}</strong><p>Échéance · ${date(b.expires)}</p>${c.manage?link('renew','Renouveler mon abonnement'):''}</div>`;
  return '';
 }
 function account(){
  const c=BillingContext.current();if(!c.phone)return '';
  const b=BillingDemo.get(c.phone),active=BillingDemo.active(b),seats=BillingDemo.seatsAt(b);
  const status=active?'Actif':b.plan?'Expiré':'À activer';
  const history=b.payments.slice().reverse().map(p=>`<div class="empty"><strong>${esc({confirmed:'Confirmé',pending:'Confirmation en cours',failed:'Échoué'}[p.status])}</strong>
   <p>${date(p.date)} · ${CycleUI.money(p.quote.total)} · ${esc(p.reference)}</p></div>`).join('');
  return `<div class="empty"><h2>Abonnement</h2><p>Statut · ${status}</p>
   <p>Formule · ${(b.plan||c.plan)==='team'?'Équipe · '+seats+' personnes':'Indépendant'}</p>
   ${b.expires?'<p>Échéance · '+date(b.expires)+'</p>':''}
   ${b.credit?'<p>Crédit disponible · '+CycleUI.money(b.credit)+'</p>':''}
   ${b.nextPlan?'<p>Passage en indépendant prévu le '+date(b.nextPlan.at)+'.</p>':''}
   ${c.manage?`<div class="actions">${link(b.plan?'renew':'initial',b.plan?'Renouveler mon abonnement':'Activer mon abonnement',c.plan)}
   ${active&&b.plan==='solo'?link('upgrade','Passer en formule équipe'):''}
   ${active&&b.plan==='team'&&!b.nextPlan?link('add','Ajouter des places'):''}
   ${active&&b.plan==='team'&&!b.nextPlan?link('downgrade','Redevenir indépendant'):''}</div>`:'<p>Le chef gère l’abonnement de l’équipe.</p>'}</div>
   ${c.manage?'<h2>Historique des paiements</h2>'+(history||'<p>Aucun paiement enregistré.</p>'):''}`;
 }
 return {banner,account,date};
})();
