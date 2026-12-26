import {NextResponse} from 'next/server';
import {session} from '@/lib/auth';
import {transactTenant} from '@/lib/store';
import {authorize} from '@/lib/operations';
import {publicTenant,canManage} from '@/lib/model';
import {cashbookWorkbook} from '@/lib/cashbook-export';
import {templateWorkbook,historySheet} from '@/lib/workbook';
export const runtime='nodejs';
export async function GET(req:Request){const s=await session();if(!s||!canManage(s.role))return NextResponse.json({error:'Manager access required'},{status:403});const q=new URL(req.url).searchParams,month=q.get('month')||'';if(!/^20\d\d-(0[1-9]|1[0-2])$/.test(month))return NextResponse.json({error:'Choose a valid reporting month'},{status:400});try{const t=await transactTenant(s.tenantId,t=>{authorize(t,s);return structuredClone(t)},{includeWorkbookArchive:true});let buffer:Uint8Array;const format=q.get('format')||'template';if(format==='source'){if(!t.workbook)throw new Error('No uploaded workbook');buffer=Buffer.from(t.workbook.base64,'base64');}else if(format==='history')buffer=historySheet(t,q.get('sheet')||'REVENUE BC',month,q.get('item')||undefined);else if(format==='detail')buffer=await cashbookWorkbook(publicTenant(t),month,q.get('sheet')||undefined,q.get('item')||undefined);else if(format==='template')buffer=await templateWorkbook(t,month);else throw new Error('Unknown export format');return new NextResponse(new Uint8Array(buffer),{headers:{'Content-Type':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','Content-Disposition':`attachment; filename="BizTrack-${format}-${month}.xlsx"`,'Cache-Control':'no-store'}})}catch(e){return NextResponse.json({error:(e as Error).message},{status:400})}}
