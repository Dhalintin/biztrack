import type {Operation,PublicTenant,Session,LedgerEntry,LedgerKind} from './model';
import {emptyFinance} from './finance';
export function optimisticFinance(t:PublicTenant,s:Session,op:Operation){t.finance??=emptyFinance();const f=t.finance,p=op.payload;
 switch(op.type){case 'finance.entry':if(!f.entries.some(e=>e.id===p.id))f.entries.push({...p,id:String(p.id),kind:p.kind as LedgerKind,date:String(p.date),description:String(p.description),amount:Number(p.amount),accountId:String(p.accountId),officeCharge:Number(p.officeCharge)||0,bankCharge:Number(p.bankCharge)||0,stampDuty:Number(p.stampDuty)||0,cashMovement:!!p.cashMovement,party:String(p.party||''),createdAt:new Date().toISOString(),payments:[],version:1,voided:false,staff:s.name} as LedgerEntry);break;
 case 'finance.payment':{const e=f.entries.find(e=>e.id===p.entryId);if(e&&!e.payments.some(v=>v.id===op.id)){e.payments.push({id:op.id,date:String(p.date),accountId:String(p.accountId),amount:Number(p.amount),by:s.name});e.version++}break;}
 case 'finance.void':{const e=f.entries.find(e=>e.id===p.entryId);if(e&&!e.voided){e.voided=true;e.version++}break;}
 case 'finance.account':{const old=f.accounts.find(a=>a.id===p.id),a={id:String(p.id),name:String(p.name),kind:p.kind as 'cash'|'bank',openingDate:String(p.openingDate),openingBalance:Number(p.openingBalance),configured:true,version:Number(p.version)+1};if(old){if(old.version<=a.version)Object.assign(old,a);}else f.accounts.push(a);break;}
 case 'finance.opening':{const old=f.openingCorrections?.find(c=>c.accountId===p.accountId&&c.date===p.date),r={accountId:String(p.accountId),date:String(p.date),amount:Number(p.amount),reason:String(p.reason),version:Number(p.version)+1,by:s.name,at:new Date().toISOString()};if(old){if(old.version<=r.version)Object.assign(old,r);}else(f.openingCorrections??=[]).push(r);break;}
 case 'finance.reconcile':{const old=f.reconciliations.find(r=>r.date===p.date),r={id:old?.id||String(p.id),date:String(p.date),counts:p.counts as {accountId:string;amount:number}[],version:Number(p.version)+1,by:s.name,at:new Date().toISOString()};if(old){if(old.version<=r.version)Object.assign(old,r);}else f.reconciliations.push(r);break;}}
}

