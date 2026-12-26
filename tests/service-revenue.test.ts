import {test} from 'node:test';
import assert from 'node:assert/strict';
import {serviceRevenue,emptyFinance} from '../lib/finance';
import {Sale} from '../lib/model';
test('Revenue BC view groups counter services, includes unpaid credit and imported totals, and excludes voided or other dates',()=>{const sale:Sale={id:'s',date:'2026-01-02',createdAt:'',lines:[{itemId:'copy',name:'Photocopy',quantity:10,price:5000,cost:500}],method:'credit',customer:'Customer',phone:'',note:'',staff:'Staff',total:50000,payments:[],voided:false,version:1};const finance=emptyFinance();finance.importedRecords=[{sheet:'REVENUE BC',cell:'F2',date:'2026-01-02',description:'Photocopy',column:'PHOTOCOPY',amount:20000}];const rows=serviceRevenue({sales:[sale,{...sale,id:'void',voided:true},{...sale,id:'earlier',date:'2026-01-01'}],finance},'2026-01-02','2026-01-02');assert.equal(rows.length,1);assert.equal(rows[0].amount,70000);assert.equal(rows[0].quantity,10);assert.equal(rows[0].hasImportedAmounts,true)});
