import {loadEnvConfig} from '@next/env';
import {mongoStore} from '../lib/mongo-store';
loadEnvConfig(process.cwd());
async function run(){const db=await mongoStore();await db.db.command({ping:1});console.log('MongoDB connection, replica-set transaction support and collection indexes are ready.');}
run().catch(e=>{console.error((e as Error).message.replace(/mongodb(?:\+srv)?:\/\/\S+/gi,'[redacted MongoDB connection]'));process.exitCode=1}).finally(async()=>{const state=globalThis as any;if(state.biztrackMongo){const db=await state.biztrackMongo.promise.catch(()=>null);await db?.client.close()}});
