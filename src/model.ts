import {z} from 'zod'
export type Kind='path'|'course'|'module'|'lesson'|'resource'|'progress'|'note'|'bookmark'|'session'|'flashcard'|'category'|'preference'
export type LessonType='video'|'reading'|'notebook'|'code'|'pdf'|'exercise'|'project'|'link'
export type Range=[number,number]
export interface StudyRecord {id:string; kind:Kind; parent_id:string|null; data:Record<string,any>; updated_at:string; deleted:boolean; pending?:boolean}
export type DraftLesson={title:string;type:LessonType;url:string; videoId?:string;start?:number;end?:number;duration?:number;path?:string;owner?:string;repo?:string;ref?:string;description?:string;unavailable?:boolean;metadataAt?:string;providerTitle?:boolean;providerDescription?:boolean;providerKind?:string}
export type DraftModule={title:string;lessons:DraftLesson[]}
export type DraftCourse={title:string;description:string;category:string;source:string;thumbnail?:string;metadataAt?:string;providerTitle?:boolean;providerDescription?:boolean;providerKind?:string;providerId?:string;modules:DraftModule[]}
export const uuid=()=>crypto.randomUUID()
export const make=(kind:Kind,data:StudyRecord['data'],parent_id:string|null=null,id:string=uuid()):StudyRecord=>({id,kind,parent_id,data,updated_at:new Date().toISOString(),deleted:false,pending:true})
export const kinds:Kind[]=['path','course','module','lesson','resource','progress','note','bookmark','session','flashcard','category','preference']
export const recordsSchema=z.array(z.object({id:z.string().uuid(),kind:z.enum(kinds as [Kind,...Kind[]]),parent_id:z.string().uuid().nullable(),data:z.record(z.string(),z.unknown()),updated_at:z.string().datetime({offset:true}),deleted:z.boolean()})).max(100000)
export function validateBackup(value:unknown):StudyRecord[]{
 const parsed=z.object({format:z.literal('studyflow'),version:z.literal(1),records:recordsSchema}).parse(value)
 const ids=new Set<string>(); for(const r of parsed.records){if(ids.has(r.id))throw new Error('Duplicate record IDs');ids.add(r.id)}
 for(const r of parsed.records){if(r.parent_id&&!ids.has(r.parent_id))throw new Error('Backup has a missing parent'); if(['course','module','lesson','resource','note','path','flashcard','category'].includes(r.kind)&&typeof r.data.title!=='string')throw new Error('Invalid record title');if(r.kind==='lesson'&&typeof r.data.type!=='string')throw new Error('Invalid lesson type')}
 return parsed.records
}
export const live=(rs:StudyRecord[],kind?:Kind)=>rs.filter(r=>!r.deleted&&(!kind||r.kind===kind))
export const children=(rs:StudyRecord[],id:string,kind?:Kind)=>live(rs,kind).filter(r=>r.parent_id===id).sort((a,b)=>(a.data.order??0)-(b.data.order??0))
export const lessonsFor=(rs:StudyRecord[],courseId:string)=>children(rs,courseId,'module').flatMap(m=>children(rs,m.id,'lesson'))
export const progressFor=(rs:StudyRecord[],id:string)=>live(rs,'progress').find(r=>r.parent_id===id)
export const safeHref=(url:unknown)=>{try{const u=new URL(String(url));return u.protocol==='https:'||u.protocol==='http:'?u.href:''}catch{return ''}}
export const formatTime=(s:number)=>{s=Math.max(0,Math.floor(Number(s)||0));return s>=3600?`${Math.floor(s/3600)}h ${Math.floor(s%3600/60)}m`:`${Math.floor(s/60)}m`}
export const clock=(s:number)=>{s=Math.max(0,Math.floor(s));return [Math.floor(s/3600),Math.floor(s%3600/60),s%60].map((x,i)=>i===0?String(x):String(x).padStart(2,'0')).join(':')}
export function mergeRanges(ranges:Range[],start=0,end=Infinity):Range[]{const out:Range[]=[];for(const [a,b] of ranges.map(([a,b])=>[Math.max(a,start),Math.min(b,end)] as Range).filter(([a,b])=>Number.isFinite(a)&&Number.isFinite(b)&&b>a).sort((a,b)=>a[0]-b[0])){const last=out.at(-1);if(last&&a<=last[1])last[1]=Math.max(last[1],b);else out.push([a,b])}return out}
export const watchedSeconds=(ranges:Range[])=>mergeRanges(ranges).reduce((n,[a,b])=>n+b-a,0)
export function lessonPercent(rs:StudyRecord[],lesson:StudyRecord){const p=progressFor(rs,lesson.id)?.data;if(p?.completed)return 100;const dur=Number(lesson.data.duration||p?.duration)||0;return lesson.data.type==='video'&&dur?Math.min(100,watchedSeconds(p?.ranges??[])/dur*100):Math.min(100,Math.max(0,p?.reading??0))}
export function coursePercent(rs:StudyRecord[],id:string){const ls=lessonsFor(rs,id);if(!ls.length)return 0;const weighted=ls.every(l=>l.data.type==='video'&&Number(l.data.duration||progressFor(rs,l.id)?.data.duration)>0);let total=0,sum=0;for(const l of ls){const w=weighted?Number(l.data.duration||progressFor(rs,l.id)?.data.duration):1;total+=w;sum+=lessonPercent(rs,l)*w}return Math.round(sum/total)}
export function draftRecords(d:DraftCourse):StudyRecord[]{const c=make('course',{title:d.title,description:d.description,category:d.category,source:d.source,thumbnail:d.thumbnail??'',metadataAt:d.metadataAt,providerTitle:d.providerTitle,providerDescription:d.providerDescription,providerKind:d.providerKind,providerId:d.providerId,favorite:false,archived:false});const rows=[c];d.modules.forEach((m,i)=>{const mod=make('module',{title:m.title,order:i},c.id);rows.push(mod);m.lessons.forEach((l,j)=>rows.push(make('lesson',{...l,order:j},mod.id)))});return rows}
export const dateKey=(timestamp:string|number|Date)=>{const d=new Date(timestamp);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
export function activity(rs:StudyRecord[],days=7){const sessions=live(rs,'session');return Array.from({length:days},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(days-i-1));const key=dateKey(d);return{date:key,label:d.toLocaleDateString(undefined,{weekday:days<=7?'short':undefined,month:days>7?'short':undefined,day:days>7?'numeric':undefined}),minutes:Math.round(sessions.filter(s=>dateKey(s.data.at)===key).reduce((n,s)=>n+Number(s.data.seconds||0),0)/60)}})}
export function streak(rs:StudyRecord[]){const dates=new Set(live(rs,'session').filter(s=>s.data.seconds>0).map(s=>dateKey(s.data.at)));const now=new Date();if(!dates.has(dateKey(now)))now.setDate(now.getDate()-1);let n=0;while(dates.has(dateKey(now))){n++;now.setDate(now.getDate()-1)}return n}
export const csvEscape=(x:unknown)=>'"'+String(x??'').replaceAll('"','""')+'"'
export function download(name:string,content:string,mime='text/plain'){const url=URL.createObjectURL(new Blob([content],{type:mime}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}

export function expireMetadata(rows:StudyRecord[],now=Date.now()):StudyRecord[]{
 return rows.filter(r=>r.data.metadataAt&&now-Date.parse(r.data.metadataAt)>=29*86400000).map(r=>({...r,updated_at:new Date(Math.max(now,Date.parse(r.updated_at)+1)).toISOString(),data:{...r.data,...(r.data.providerTitle?{title:r.kind==='course'?'YouTube course — refresh metadata':'YouTube lesson — refresh metadata'}:{}),...(r.data.providerDescription?{description:''}:{}),thumbnail:'',metadataAt:null,metadataExpired:true}}))
}
