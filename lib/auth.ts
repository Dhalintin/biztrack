import {randomBytes,scryptSync,timingSafeEqual,createHmac} from 'node:crypto';
import {cookies} from 'next/headers';
import type {Session} from './model';
export function hashPassword(p:string){const salt=randomBytes(16).toString('hex');return salt+':'+scryptSync(p,salt,64).toString('hex')}
export function verifyPassword(p:string,hash:string){try {const [s,h]=hash.split(':');return timingSafeEqual(Buffer.from(h,'hex'),scryptSync(p,s,64))}catch{return false}}
function secret(){const s=process.env.SESSION_SECRET;if((!s||s.length<32)&&process.env.NODE_ENV==='production'&&!demoEnabled())throw new Error('SESSION_SECRET must be at least 32 characters');const state=globalThis as typeof globalThis & {biztrackDemoSecret?:string};return s||(state.biztrackDemoSecret??=randomBytes(32).toString('hex'))}
export function encodeSession(s:Session){const b=Buffer.from(JSON.stringify(s)).toString('base64url');return b+'.'+createHmac('sha256',secret()).update(b).digest('base64url')}
export async function session(){try{const raw=(await cookies()).get('biztrack-session')?.value;if(!raw)return null;const [b,signature]=raw.split('.');const expected=createHmac('sha256',secret()).update(b).digest();const actual=Buffer.from(signature,'base64url');if(actual.length!==expected.length||!timingSafeEqual(actual,expected))return null;const s=JSON.parse(Buffer.from(b,'base64url').toString()) as Session;return s.expires>Date.now()?s:null}catch{return null}}
export async function setSession(s:Session){(await cookies()).set('biztrack-session',encodeSession(s),{httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production',maxAge:86400,path:'/'})}
export function checkOrigin(req:Request){const origin=req.headers.get('origin');if(origin){const source=new URL(origin);const host=req.headers.get('host')||new URL(req.url).host;if(!['http:','https:'].includes(source.protocol)||source.host!==host)throw new Error('Invalid request origin')}}
export const demoEnabled=()=> !process.env.MONGODB_URI&&(process.env.DEMO_MODE==='true'||(process.env.NODE_ENV!=='production'&&process.env.DEMO_MODE!=='false'));



