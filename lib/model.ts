export type Role = 'owner' | 'manager' | 'cashier' | 'superadmin';
export type Method = 'cash' | 'transfer' | 'credit';
export type Item = { id:string; name:string; category:string; price:number; cost:number; unit:string; active:boolean };
export type Line = { itemId:string; name:string; quantity:number; price:number; cost:number };
export type Payment = { id:string; amount:number; method:'cash'|'transfer'; date:string; by:string; accountId?:string;originalAmount?:number;reversed?:boolean;adjustments?:LedgerPayment['adjustments'] };
export type Sale = { id:string; date:string; createdAt:string; lines:Line[]; method:Method; customer:string; phone:string; note:string; staff:string; total:number; payments:Payment[]; voided:boolean; version:number };
export type Member = {id:string; name:string; email:string; role:Role; passwordHash:string; active:boolean};
export type Audit = {id:string; at:string; actor:string; action:string; detail:string};
export type Tenant = { id:string; name:string; slug:string; currency:string; timezone:string; plan:string; active:boolean; createdAt:string; items:Item[]; sales:Sale[]; users:Member[]; audit:Audit[]; closedDays:string[]; processed:string[]; finance?:FinanceState; workbook?:StoredWorkbook; demoData?:{id:string;seededAt:string;sourceDigest:string} };
export type Session = {tenantId:string; userId:string; name:string; role:Role; expires:number};
export type PublicTenant = Omit<Tenant,'users'|'processed'|'workbook'> & {users:Omit<Member,'passwordHash'>[];workbookInfo?:WorkbookInfo};
export type Operation = {id:string; type:'sale.create'|'sale.void'|'sale.edit'|'payment.create'|'item.save'|'day.close'|'settings.save'|'user.save'|'user.update'|'finance.batch'|'finance.entry'|'finance.payment'|'finance.void'|'finance.account'|'finance.opening'|'finance.reconcile'; payload:Record<string,unknown>};
export const today = () => new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Lagos',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
export const money = (value:number, currency='NGN') => new Intl.NumberFormat('en-NG',{style:'currency',currency,minimumFractionDigits:2,maximumFractionDigits:2}).format(value/100);
export const balance = (s:Sale) => s.voided ? 0 : s.total-s.payments.reduce((n,p)=>n+p.amount,0);
export const canManage = (r:Role) => ['owner','manager','superadmin'].includes(r);
export function publicTenant(t:Tenant):PublicTenant { const {processed,users,workbook,...rest}=t; const workbookInfo=workbook ? (({base64,baselineSales,baselineEntries,...info})=>info)(workbook) : undefined; return {...rest,workbookInfo,users:users.map(({passwordHash,...u})=>u)}; }


export type CashAccount={id:string;name:string;kind:'cash'|'bank';openingDate:string;openingBalance:number;configured:boolean;version:number};
export type LedgerKind='agency'|'expense-agency'|'expense-business'|'receivable'|'payable'|'contribution'|'monthly-contribution'|'transfer'|'other-income'|'capital-in'|'capital-out';
export type LedgerPayment={id:string;date:string;amount:number;accountId:string;by:string;reversed?:boolean;adjustments?:{id:string;date:string;amount:number;by:string;reason:string;at:string;action:'update'|'reverse'}[]};
export type LedgerEntry={id:string;kind:LedgerKind;date:string;createdAt:string;description:string;party:string;amount:number;accountId:string;otherAccountId?:string;direction?:'deposit'|'withdrawal';officeCharge:number;bankCharge:number;stampDuty:number;cashMovement:boolean;carryForward?:boolean;payments:LedgerPayment[];version:number;voided:boolean;staff:string};
export type Reconciliation={id:string;date:string;counts:{accountId:string;amount:number}[];version:number;by:string;at:string};
export type OpeningCorrection={accountId:string;date:string;amount:number;reason:string;version:number;by:string;at:string};
export type FinanceState={accounts:CashAccount[];entries:LedgerEntry[];reconciliations:Reconciliation[];importedRecords?:WorkbookRecord[];openingCorrections?:OpeningCorrection[]};

export type WorkbookRecord={sheet:string;cell:string;date:string;description:string;amount:number;column?:string};
export type WorkbookInfo={filename:string;month:string;through:string;importedAt:string;hash:string;records:WorkbookRecord[];mapping:Record<string,string>;dailyBalances?:{date:string;accountId:string;name:string;opening:number;closing:number}[];warnings:string[]};
export type StoredWorkbook=WorkbookInfo & {base64:string;baselineSales:string[];baselineEntries:string[]};

