const KEY="crmpro_db_v1";
const today=()=>new Date().toISOString().slice(0,10);
const seed={
 customers:[
  {id:"C-1001",name:"Alex Morgan",phone:"+1 202 555 0181",email:"alex.morgan@example.com",company:"Northstar Studio",address:"New York, USA",registrationDate:today(),status:"active",source:"website",notes:"Interested in annual service."},
  {id:"C-1002",name:"Olivia Chen",phone:"+1 415 555 0128",email:"olivia.chen@example.com",company:"Bright Labs",address:"San Francisco, USA",registrationDate:today(),status:"vip",source:"referral",notes:"Key account."},
  {id:"C-1003",name:"Noah Williams",phone:"+44 20 7946 0958",email:"noah@example.com",company:"Vertex Group",address:"London, UK",registrationDate:today(),status:"prospect",source:"social",notes:"Follow up next week."},
  {id:"C-1004",name:"Emma Wilson",phone:"+49 30 901820",email:"emma@example.com",company:"Mosaic GmbH",address:"Berlin, Germany",registrationDate:today(),status:"lead",source:"other",notes:"Requested a demo."}
 ],
 deals:[
  {id:"D-2001",title:"Enterprise platform",customerId:"C-1002",amount:18500,status:"won",startDate:today(),endDate:today(),owner:"Sarah Johnson"},
  {id:"D-2002",title:"Website redesign",customerId:"C-1001",amount:9200,status:"negotiation",startDate:today(),endDate:"2026-12-20",owner:"Michael Lee"},
  {id:"D-2003",title:"Support package",customerId:"C-1003",amount:6400,status:"pending",startDate:today(),endDate:"2026-12-15",owner:"Sarah Johnson"}
 ],
 tasks:[
  {id:"T-3001",title:"Follow up with Olivia",description:"Discuss contract renewal.",customerId:"C-1002",assignee:"Sarah Johnson",priority:"high",dueDate:today(),status:"todo"},
  {id:"T-3002",title:"Prepare project proposal",description:"Prepare scope and pricing.",customerId:"C-1001",assignee:"Michael Lee",priority:"urgent",dueDate:"2026-12-05",status:"inProgress"},
  {id:"T-3003",title:"Send product information",description:"Share updated product sheet.",customerId:"C-1003",assignee:"Sarah Johnson",priority:"medium",dueDate:"2026-12-08",status:"todo"}
 ],
 activities:[
  {id:"A-4001",type:"call",customerId:"C-1002",title:"Quarterly review call",description:"Discussed goals and renewal.",date:today(),owner:"Sarah Johnson"},
  {id:"A-4002",type:"meeting",customerId:"C-1001",title:"Product discovery",description:"Initial discovery meeting.",date:today(),owner:"Michael Lee"}
 ],
 products:[
  {id:"P-5001",name:"CRM Pro License",sku:"CRM-001",price:299,stock:120,category:"Software",description:"Annual CRM license."},
  {id:"P-5002",name:"Onboarding Package",sku:"SRV-002",price:499,stock:35,category:"Services",description:"Guided onboarding service."},
  {id:"P-5003",name:"Analytics Add-on",sku:"ADD-003",price:149,stock:80,category:"Software",description:"Advanced reporting module."}
 ],
 settings:{language:"fa",theme:"dark",profileName:"Sarah Johnson",role:"Administrator",currency:"USD"},
 notifications:[{id:"N1",title:"New customer added",message:"Olivia Chen was added to your contacts.",date:today(),read:false},{id:"N2",title:"Task due today",message:"Follow up with Olivia.",date:today(),read:false}]
};
export function loadDB(){try{const raw=localStorage.getItem(KEY);if(!raw){localStorage.setItem(KEY,JSON.stringify(seed));return structuredClone(seed)}const data=JSON.parse(raw);return {...structuredClone(seed),...data,settings:{...seed.settings,...data.settings}}}catch(e){console.error("CRM storage read failed",e);return structuredClone(seed)}}
let db=loadDB();
export function getDB(){return db}
export function saveDB(){localStorage.setItem(KEY,JSON.stringify(db));window.dispatchEvent(new CustomEvent("crm:data-changed"))}
export function list(type){return db[type]||[]}
export function upsert(type,item){const rows=db[type]||[];const i=rows.findIndex(x=>x.id===item.id);if(i>=0)rows[i]={...rows[i],...item};else rows.unshift(item);db[type]=rows;saveDB();return item}
export function remove(type,id){db[type]=(db[type]||[]).filter(x=>x.id!==id);saveDB()}
export function updateSettings(patch){db.settings={...db.settings,...patch};saveDB()}
export function makeId(prefix){return prefix+"-"+Date.now().toString(36).toUpperCase()}
export function replaceDB(data){if(!data||!Array.isArray(data.customers)||!Array.isArray(data.deals))throw new Error("Invalid backup file");db={...structuredClone(seed),...data,settings:{...seed.settings,...data.settings}};saveDB()}
export function resetDB(){db=structuredClone(seed);saveDB()}
export function exportBackup(){const blob=new Blob([JSON.stringify(db,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="crm-pro-backup-"+new Date().toISOString().slice(0,10)+".json";a.click();URL.revokeObjectURL(url)}
export function exportCSV(type){const rows=list(type);if(!rows.length)return false;const keys=[...new Set(rows.flatMap(r=>Object.keys(r)))];const esc=v=>'"'+String(v??"").replaceAll('"','""')+'"';const csv=[keys.map(esc).join(","),...rows.map(r=>keys.map(k=>esc(r[k])).join(","))].join("\n");const blob=new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`crm-${type}.csv`;a.click();URL.revokeObjectURL(url);return true}