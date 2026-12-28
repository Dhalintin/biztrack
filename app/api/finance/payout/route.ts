import {NextResponse} from 'next/server';
import {session,checkOrigin} from '@/lib/auth';
import {readJSON} from '@/lib/http';
import {transactTenant} from '@/lib/store';
import {correctPayout} from '@/lib/payout-corrections';
const attempts=new Map<string,{count:number;until:number}>();
export async function POST(req:Request){const s=await session();if(!s)return NextResponse.json({error:'Sign in required'},{status:401});try{checkOrigin(req);const key=s.tenantId+':'+s.userId,now=Date.now();for(const [k,v] of attempts)if(v.until<=now)attempts.delete(k);const a=attempts.get(key);if(a&&a.count>=5)return NextResponse.json({error:'Too many attempts. Try again in 15 minutes.'},{status:429});attempts.set(key,{count:(a?.count||0)+1,until:a?.until||now+900000});const data=await readJSON(req,8192);await transactTenant(s.tenantId,t=>correctPayout(t,s,data));attempts.delete(key);return NextResponse.json({ok:true},{headers:{'Cache-Control':'no-store'}})}catch(e){return NextResponse.json({error:(e as Error).name==='ZodError'?'Check the correction details and enter your password.':(e as Error).message},{status:400})}}
