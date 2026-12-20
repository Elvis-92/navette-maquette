/* Registre de démonstration limité à cet onglet. */
const DemoMissions=(()=>{
 const key='navette-demo-requests';
 const id=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
 const read=()=>{try{const list=JSON.parse(sessionStorage.getItem(key)||'[]');let changed=false;for(const r of list){if(!r.id){r.id=id();changed=true;}if(!r.status){r.status='pending';changed=true;}}if(changed)write(list);return list;}catch{return [];}};
 const write=list=>sessionStorage.setItem(key,JSON.stringify(list));
 const add=record=>{const list=read();const r={...record,id:id(),status:'pending',created:new Date().toISOString()};list.push(r);write(list);return r;};
 const update=(id,fn)=>{const list=read(),r=list.find(x=>x.id===id);if(!r)return false;fn(r);write(list);return true;};
 const get=id=>read().find(r=>r.id===id);
 const status={pending:'À examiner',awaiting:'Confirmation du demandeur attendue',ready:'Conditions confirmées',accepted:'Acceptée',declined:'Refusée'};
 return {read,add,update,get,status};
})();
