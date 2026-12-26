import {test} from 'node:test';
import assert from 'node:assert/strict';
import {optimistic} from '../lib/offline';
import {publicTenant,today,Session} from '../lib/model';
import {seed} from '../lib/seed';
import {randomUUID} from 'node:crypto';
test('offline outbox shows provisional sales without changing cached server data',()=>{const t=seed();t.sales=[];const tenant=publicTenant(t);const s={tenantId:t.id,userId:t.users[0].id,name:t.users[0].name,role:'owner',expires:Date.now()+100000} as Session;const op={id:randomUUID(),type:'sale.create' as const,payload:{id:randomUUID(),date:today(),lines:[{itemId:t.items[0].id,quantity:3,price:t.items[0].price}],method:'credit',customer:'Offline customer',phone:'',note:''}};const out=optimistic(tenant,[op],s);assert.equal(out.sales.length,1);assert.equal(out.sales[0].total,15000);assert.equal(out.sales[0].payments.length,0);assert.equal(tenant.sales.length,0);assert.equal(optimistic(out,[op],s).sales.length,1);assert.equal(optimistic(tenant,[{...op,error:'Day closed'}],s).sales.length,0)});
