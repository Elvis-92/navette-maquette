/* Affichage et actions de collecte, remise et registre pour la maquette. */
const CycleUI=(()=>{
 const money=n=>new Intl.NumberFormat('fr-FR').format(n||0)+' F CFA';
 const mode=(required=true)=>`<label class="field">Mode de paiement<select name="method" ${required?'required':''}><option value="">Choisir</option><option>Espèces</option><option>Mobile Money</option></select></label>
 <label class="field">Référence Mobile Money (facultative)<input name="reference"></label>`;
 const reasons=['Destinataire absent','Refus du destinataire','Adresse introuvable','Autre raison'];
 const reasonField=`<label class="field">Motif<select name="reason" required><option value="">Choisir</option>${reasons.map(x=>'<option>'+x+'</option>').join('')}</select></label><label class="field">Précision (facultative)<input name="note"></label>`;
 const form=(id,kind,body,label)=>`<form data-cycle="${kind}" data-id="${esc(id)}">${body}<button class="primary" type="submit">${label}</button></form>`;
 const more=(label,body)=>`<details class="empty"><summary>${label}</summary>${body}</details>`;
 const action=(id,kind,label,primary=false)=>`<button ${primary?'class="primary"':''} data-cycle-action="${kind}" data-id="${esc(id)}">${label}</button>`;
 function controls(r,blocked,teamMember=false){
  let html='';
  if(r.status==='accepted'){
   html+=blocked?'<p>Complétez d’abord le compte rendu de la mission précédente.</p>':action(r.id,'collect','Colis récupéré',true);
   html+=more('Signaler un problème à la collecte',form(r.id,'issue','<label class="field">État ou différence constatée<input name="note" required placeholder="Ex. emballage déchiré"></label>','Soumettre au demandeur'));
   if(!teamMember)html+=more('Annuler avant la collecte',form(r.id,'cancel','<label class="field">Motif<input name="note" required></label>','Annuler la mission'));
  }
  if(r.status==='collectionIssue')html+='<div class="notice">Collecte en attente de la réponse du demandeur.</div>';
  if(r.status==='inTransit')html+=more('Préparer la remise',form(r.id,'handoff',
   '<label class="field">Code communiqué par le destinataire<input name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required></label>'+
   (r.collect==='yes'?`<label class="field">Montant encaissé pour la marchandise (F CFA)<input name="goods" type="number" min="0" required value="${esc(r.goods)}"></label><p>Un montant inférieur doit être accepté par le commerçant avant la remise. Tout excédent reste dû au client.</p>`:''),
   'Vérifier la remise'))+
   more('Signaler un échec de remise',form(r.id,'failure',reasonField,'Enregistrer l’échec'));
  if(r.status==='goodsApproval')html+='<div class="notice">En attente de l’accord du commerçant sur le montant partiel.</div>';
  if(r.status==='handoffReady')html+=action(r.id,'handoffDone','Colis remis au destinataire',true);
  if(r.status==='report')html+=`<div class="notice">Complétez ce compte rendu avant de démarrer une autre mission.</div>`+
   form(r.id,'report',`<label class="field">Frais reçus maintenant (F CFA)<input name="paid" type="number" min="0" max="${esc(r.fee)}" required value="0"></label>
   <p>Frais convenus · ${money(r.fee)}. Le reste restera dû par le payeur convenu.</p>`+mode(false),'Terminer la mission');
  if(r.status==='returnPending')html+=`<div class="notice">Colis à retourner · ${esc(r.failure||'')}</div>`+
   form(r.id,'returnTerms','<label class="field">Lieu et conditions de retour proposés<input name="terms" required></label>','Soumettre le retour au demandeur');
  if(r.status==='returnApproval')html+='<div class="notice">Retour en attente de confirmation du demandeur.</div>';
  if(r.status==='returnAuthorized')html+=form(r.id,'returned','<p>Conditions convenues · '+esc(r.returnTerms)+'</p>','Confirmer le retour du colis');
  if(r.status==='completed')html+=`<p>Livraison terminée · ${money(r.fee)} de CA · Frais restant dus ${money(CycleMission.balance(r).fee)}</p>`;
  if(r.status==='failed')html+=`<p>Remise échouée · ${esc(r.failure||r.reason||'')}${r.returnedAt?' · Colis retourné':''}</p>`;
  return html;
 }
 function ledger(list,period){
  const t=CycleMission.totals(list,period);
  const periods=[['day','Aujourd’hui'],['week','Cette semaine'],['month','Ce mois'],['quarter','Ce trimestre']];
  const done=list.filter(r=>r.status==='completed');
  const rows=done.map(r=>{const b=CycleMission.balance(r),excess=Math.max(0,(r.excess||0)-CycleMission.amount(r.excessReturned));const payer={requester:r.requester,recipient:r.type==='to'?r.requester:r.recipient,merchant:r.type==='shop'?r.requester:'Commerçant'}[r.payer];return `<details class="empty"><summary><strong>${esc(r.requester)}</strong> · ${money(r.fee)}</summary>
   <p>Payeur · ${esc(payer||'À préciser')} · Échéance · ${esc(r.due)}</p>
   <p>Frais restant dus par ${esc(payer||'le payeur')} · ${money(b.fee)}</p><p>Fonds à remettre au commerçant · ${money(b.goods)}</p>
   ${r.collect==='yes'&&Number(r.goods)>Number(r.collected)?`<p>Reste dû par le client au commerçant · ${money(Number(r.goods)-Number(r.collected))}</p>`:''}
   ${excess?`<p>Excédent à rendre au client · ${money(excess)}</p>`+more('Enregistrer le retour de l’excédent',form(r.id,'excessReturn',`<label class="field">Montant rendu (F CFA)<input name="amount" type="number" min="1" max="${excess}" required></label>`+mode(),'Enregistrer le retour')):''}
   ${b.fee?more('Enregistrer un paiement de frais',form(r.id,'feePayment',`<label class="field">Montant reçu (F CFA)<input name="amount" type="number" min="1" max="${b.fee}" required></label>`+mode(),'Enregistrer le paiement')):''}
   ${b.goods?more('Enregistrer une remise au commerçant',form(r.id,'remittance',`<label class="field">Montant remis (F CFA)<input name="amount" type="number" min="1" max="${b.goods}" required></label>`+mode(),'Enregistrer la remise')):''}
   ${(r.feePayments||[]).map(p=>`<p>Frais reçus · ${money(p.amount)} · ${esc(p.method)}</p>`).join('')}
   ${(r.remittances||[]).map(p=>`<p>Remise commerçant · ${money(p.amount)} · ${esc(p.method)}</p>`).join('')}
   </details>`;}).join('');
  return `<h1>Mon registre</h1><p>Frais de livraison et fonds de marchandises sont suivis séparément.</p>
   <label class="field">Période<select id="ledger-period">${periods.map(([v,l])=>`<option value="${v}" ${v===period?'selected':''}>${l}</option>`).join('')}</select></label>
   <div class="stats"><div class="stat"><small>CA livraison sur la période</small><strong>${money(t.revenue)}</strong></div><div class="stat"><small>Frais encaissés sur la période</small><strong>${money(t.received)}</strong></div><div class="stat"><small>À recevoir, toutes dates</small><strong>${money(t.due)}</strong></div></div>
   <div class="notice">À remettre aux commerçants · ${money(t.merchant)}</div><h2>Soldes par mission</h2>${rows||'<div class="empty">Aucune mission terminée pour le moment.</div>'}`;
 }
 function apply(id,kind,values){
  let error='';
  DemoMissions.update(id,r=>{
   const v=k=>String(values.get(k)||'').trim(),now=CycleMission.now();
   if(kind==='collect'&&r.status==='accepted'){r.collectedAt=now;r.status='inTransit';}
   else if(kind==='issue'&&r.status==='accepted'){r.issue=v('note');r.status='collectionIssue';}
   else if(kind==='cancel'&&r.status==='accepted'){r.status='cancelled';r.reason=v('note');}
   else if(kind==='failure'&&r.status==='inTransit'){r.status='returnPending';r.failure=v('reason')+(v('note')?' · '+v('note'):'');}
   else if(kind==='returnTerms'&&r.status==='returnPending'){r.returnTerms=v('terms');r.status='returnApproval';}
   else if(kind==='returned'&&r.status==='returnAuthorized'){r.status='failed';r.returnedAt=now;}
   else if(kind==='handoff'&&r.status==='inTransit'){
    if(v('code')!==r.code){error='Le code ne correspond pas. Demandez au destinataire de le vérifier.';return;}
    const goods=r.collect==='yes'?Number(v('goods')):0;
    if(goods<0){error='Vérifiez le montant de la marchandise.';return;}
    r.collected=r.collect==='yes'?Math.min(goods,Number(r.goods)):0;r.excess=r.collect==='yes'?Math.max(0,goods-Number(r.goods)):0;
    r.status=r.collect==='yes'&&goods<Number(r.goods)?'goodsApproval':'report';
   }
   else if(kind==='handoffDone'&&r.status==='handoffReady')r.status='report';
   else if(kind==='report'&&r.status==='report'){
    const paid=Number(v('paid'));if(paid<0||paid>Number(r.fee)||paid>0&&!v('method')){error='Indiquez un montant valide et le mode si des frais ont été reçus.';return;}
    r.feePayments=paid?[{amount:paid,method:v('method'),reference:v('reference'),date:now}]:[];
    r.remittances=[];r.completedAt=now;r.status='completed';
   }
   else if(kind==='excessReturn'&&r.status==='completed'){
    const n=Number(v('amount')),max=Math.max(0,(r.excess||0)-(r.excessReturned||0));
    if(n<=0||n>max||!v('method')){error='Vérifiez le montant rendu et le mode de paiement.';return;}
    r.excessReturned=(r.excessReturned||0)+n;(r.excessReturns||=[]).push({amount:n,method:v('method'),reference:v('reference'),date:now});
   }
   else if(['feePayment','remittance'].includes(kind)&&r.status==='completed'){
    const b=CycleMission.balance(r),n=Number(v('amount')),max=kind==='feePayment'?b.fee:b.goods;
    if(n<=0||n>max||!v('method')){error='Le montant doit être positif et inférieur ou égal au solde.';return;}
    const key=kind==='feePayment'?'feePayments':'remittances';(r[key]||=[]).push({amount:n,method:v('method'),reference:v('reference'),date:now});
   }
   else error='Cette action n’est plus disponible pour cette mission.';
  });return error;
 }
 return {controls,ledger,apply,money};
})();
