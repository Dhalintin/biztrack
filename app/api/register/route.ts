import {NextResponse} from 'next/server';
import {readJSON} from '@/lib/http';
import {checkOrigin,setSession,encodeSession} from '@/lib/auth';
import {createTenant} from '@/lib/store';
import {registrationInput,registeredBusiness} from '@/lib/registration';
import {registrationAllowed} from '@/lib/registration-limit';
export const runtime='nodejs';
export async function POST(req:Request){try{checkOrigin(req);const d=registrationInput.parse(await readJSON(req,16384));if(!await registrationAllowed(req,d.email))return NextResponse.json({error:'Too many registration attempts. Please try again in 15 minutes.'},{status:429});const tenant=registeredBusiness(d),owner=tenant.users[0],s={tenantId:tenant.id,userId:owner.id,name:owner.name,role:owner.role,expires:Date.now()+86400000};encodeSession(s);await createTenant(tenant);await setSession(s);return NextResponse.json({ok:true,business:tenant.slug},{status:201,headers:{'Cache-Control':'no-store'}})}catch(e){const message=(e as Error).message;if((e as {name?:string}).name==='ZodError')return NextResponse.json({error:'Check your details. Use a valid email, business ID, and password of at least 12 characters.'},{status:400});return NextResponse.json({error:message||'Registration failed'},{status:/already exists|already exists|Business ID taken/i.test(message)?409:400})}}
