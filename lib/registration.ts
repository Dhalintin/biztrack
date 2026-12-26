import {z} from 'zod';
import {randomUUID} from 'node:crypto';
import {hashPassword} from './auth';
import type {Tenant} from './model';
export const registrationInput=z.object({businessName:z.string().trim().min(2).max(100),business:z.string().trim().toLowerCase().regex(/^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/,'Use 3–40 lowercase letters, numbers or hyphens'),name:z.string().trim().min(2).max(100),email:z.string().trim().toLowerCase().email().max(200),password:z.string().min(12).max(128)}).strict();
export function registeredBusiness(value:unknown):Tenant{const d=registrationInput.parse(value);const at=new Date().toISOString(),ownerId=randomUUID();return {id:randomUUID(),name:d.businessName,slug:d.business,currency:'NGN',timezone:'Africa/Lagos',plan:'Free Trial',active:true,createdAt:at,items:[],sales:[],users:[{id:ownerId,name:d.name,email:d.email,role:'owner',passwordHash:hashPassword(d.password),active:true}],audit:[{id:randomUUID(),at,actor:d.name,action:'business.register',detail:'Business registered with an owner account'}],closedDays:[],processed:[]};}
