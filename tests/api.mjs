import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
const base=process.env.TEST_URL||'http://localhost:3000';
async function request(path,body,cookie,origin){return fetch(base+path,{method:body?'POST':'GET',headers:{...(body?{'Content-Type':'application/json'}:{}),...(cookie?{Cookie:cookie}:{}),...(origin?{Origin:origin}:{})},...(body?{body:JSON.stringify(body)}:{})})}
const anon=await request('/api/state');assert.equal(anon.status,401);
const auth=await request('/api/auth',{demo:true});assert.equal(auth.status,200);const owner=auth.headers.get('set-cookie').split(';')[0];
const before=await(await request('/api/state',null,owner)).json();assert.equal(before.session.role,'owner');assert(!JSON.stringify(before).includes('passwordHash'));
const date=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Lagos',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const item=before.tenant.items[0],id=randomUUID();const op={id:randomUUID(),type:'sale.create',payload:{id,date,lines:[{itemId:item.id,quantity:2,price:item.price}],method:'credit',customer:'API verification',phone:'',note:'Automated integration verification'}};
const body=await(await request('/api/sync',{operations:[op,op]},owner)).json();assert(body.results.every(r=>r.ok));const after=await(await request('/api/state',null,owner)).json();assert.equal(after.tenant.sales.filter(s=>s.id===id).length,1);
const credit=after.tenant.sales.find(s=>s.id===id);assert.equal(credit.total,2*item.price);assert.equal(credit.payments.length,0);
const collect={id:randomUUID(),type:'payment.create',payload:{saleId:id,version:1,amount:item.price,method:'cash',date}};const collection=await(await request('/api/sync',{operations:[collect]},owner)).json();assert.equal(collection.results[0].ok,true);
const conflict=await(await request('/api/sync',{operations:[{...collect,id:randomUUID()}]},owner)).json();assert.equal(conflict.results[0].ok,false);assert.match(conflict.results[0].error,/changed/);
const cross=await request('/api/sync',{operations:[]},owner,'https://untrusted.example');assert.equal(cross.status,400);
const staffAuth=await request('/api/auth',{business:'acme',email:'staff@biztrack.demo',password:'demo-password'});assert.equal(staffAuth.status,200);const staff=staffAuth.headers.get('set-cookie').split(';')[0];const staffState=await(await request('/api/state',null,staff)).json();assert.equal(staffState.session.role,'cashier');assert(staffState.tenant.sales.every(s=>s.date===date));assert.equal(staffState.tenant.users.length,0);assert(staffState.tenant.items.every(i=>i.cost===0));
const denied=await(await request('/api/sync',{operations:[{id:randomUUID(),type:'item.save',payload:{}}]},staff)).json();assert.equal(denied.results[0].ok,false);assert.equal((await request('/api/admin',null,staff)).status,403);assert.equal((await request('/api/export',null,staff)).status,403);
const cleanup=await(await request('/api/sync',{operations:[{id:randomUUID(),type:'sale.void',payload:{saleId:id,version:2,reason:'Automated API verification completed'}}]},owner)).json();assert.equal(cleanup.results[0].ok,true);
console.log('PASS: authenticated APIs, retry deduplication, credit collection, version conflicts, origin validation, cashier redaction, admin/export denial and audited void.');
