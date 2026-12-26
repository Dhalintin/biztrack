import {NextResponse} from 'next/server';
import {session} from '@/lib/auth';
import {transactTenant} from '@/lib/store';
import {authorize} from '@/lib/operations';
import {publicTenant,canManage} from '@/lib/model';
export async function GET(){const s=await session();if(!s||!canManage(s.role))return NextResponse.json({error:'Forbidden'},{status:403});try{return await transactTenant(s.tenantId,t=>{authorize(t,s);return new NextResponse(JSON.stringify(publicTenant(t),null,2),{headers:{'Content-Type':'application/json','Content-Disposition':'attachment; filename="biztrack-backup.json"','Cache-Control':'no-store'}})})}catch(e){return NextResponse.json({error:(e as Error).message},{status:403})}}
