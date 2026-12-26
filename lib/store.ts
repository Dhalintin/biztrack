import {mkdir,readFile,writeFile,rename} from 'node:fs/promises';
import path from 'node:path';
import type {Tenant} from './model';
import {seed} from './seed';
import {demoEnabled} from './auth';
import {mongoStore,safeDatabaseError} from './mongo-store';
import {businessSummary} from './mongo-codec';
export type Store={tenants:Tenant[]};
const file=path.join(process.env.BIZTRACK_DATA_DIR||path.join(process.cwd(),'.data'),'store.json');
export function storageBackend(){if(process.env.MONGODB_URI)return 'mongodb' as const;if(process.env.DATABASE_URL)throw new Error('PostgreSQL storage has been replaced. Configure MONGODB_URI; existing PostgreSQL data must be migrated explicitly.');if(!demoEnabled())throw new Error('Configure MONGODB_URI before using the app with live business data');return 'demo-file' as const;}
let queue=Promise.resolve();
async function local<T>(fn:(s:Store)=>T|Promise<T>):Promise<T>{const run=queue.then(async()=>{await mkdir(path.dirname(file),{recursive:true});let state:Store;try{state=JSON.parse(await readFile(file,'utf8'))}catch(e){if((e as NodeJS.ErrnoException).code!=='ENOENT')throw e;state={tenants:[seed()]}}const before=JSON.stringify(state),result=await fn(state);if(JSON.stringify(state)!==before||!await readFile(file).then(()=>true,()=>false)){await writeFile(file+'.tmp',JSON.stringify(state));await rename(file+'.tmp',file)}return result});queue=run.then(()=>{},()=>{});return run;}
async function mongo<T>(fn:(db:Awaited<ReturnType<typeof mongoStore>>)=>Promise<T>):Promise<T>{try{return await fn(await mongoStore())}catch(e){return safeDatabaseError(e)}}
/** Privileged platform access only. Tenant routes must use transactTenant. */
export async function transact<T>(fn:(s:Store)=>T|Promise<T>):Promise<T>{return storageBackend()==='mongodb'?mongo(db=>db.platform(fn)):local(fn)}
export async function transactTenant<T>(tenantId:string,fn:(t:Tenant)=>T|Promise<T>,options:{includeWorkbookArchive?:boolean}={}):Promise<T>{if(!tenantId)throw new Error('Business identity required');return storageBackend()==='mongodb'?mongo(db=>db.tenant(tenantId,fn,{includeArchive:options.includeWorkbookArchive===true})):local(s=>{const t=s.tenants.find(t=>t.id===tenantId);if(!t)throw new Error('Business not found');return fn(t)})}
export async function findTenantBySlug(slug:string){return storageBackend()==='mongodb'?mongo(db=>db.bySlug(slug,{includeArchive:false})):local(s=>s.tenants.find(t=>t.slug===slug)||null)}
export async function createTenant(t:Tenant){if(storageBackend()==='mongodb')return mongo(db=>db.create(t));return local(s=>{if(s.tenants.some(v=>v.id===t.id||v.slug===t.slug))throw new Error('Business ID already exists');s.tenants.push(t)})}
export async function businessSummaries(){return storageBackend()==='mongodb'?mongo(db=>db.summaries()):local(s=>s.tenants.map(businessSummary))}
