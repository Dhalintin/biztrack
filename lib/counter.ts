import type {Method} from './model';
export type CounterLine={itemId:string;name:string;quantity:number;price:number;readyQuantity:number};
export type CustomerTicket={id:string;label:string;customer:string;phone:string;note:string;date:string;dateOverridden?:boolean;method:Method;accountId:string;partial:string;lines:CounterLine[];minimized:boolean;createdAt:string};
export type CounterState={tickets:CustomerTicket[];activeId:string|null;sequence:number};
export const ticketTotal=(t:CustomerTicket)=>t.lines.reduce((n,l)=>n+l.quantity*l.price,0);
export function ticketProgress(t:CustomerTicket){const total=t.lines.reduce((n,l)=>n+l.quantity,0),ready=t.lines.reduce((n,l)=>n+l.readyQuantity,0);return total&&ready===total?'Ready':ready?'Partly ready':'In service'}
export function addTicketLine(t:CustomerTicket,item:{id:string;name:string;price:number}):CustomerTicket{const old=t.lines.find(l=>l.itemId===item.id);return {...t,lines:old?t.lines.map(l=>l.itemId===item.id?{...l,quantity:Math.min(100000,l.quantity+1)}:l):[...t.lines,{itemId:item.id,name:item.name,price:item.price,quantity:1,readyQuantity:0}]}}
export function setTicketQuantity(t:CustomerTicket,itemId:string,quantity:number):CustomerTicket{return {...t,lines:quantity<=0?t.lines.filter(l=>l.itemId!==itemId):t.lines.map(l=>l.itemId===itemId?{...l,quantity,readyQuantity:Math.min(l.readyQuantity,quantity)}:l)}}
