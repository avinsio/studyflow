import type {ButtonHTMLAttributes,ReactNode} from 'react'
import {X,Plus} from 'lucide-react'
import * as Dialog from '@radix-ui/react-dialog'
import {cva} from 'class-variance-authority'
import {clsx} from 'clsx'
import {twMerge} from 'tailwind-merge'
export const cn=(...v:any[])=>twMerge(clsx(v))
const buttonVariants=cva('btn',{variants:{variant:{primary:'primary',secondary:'secondary',ghost:'ghost',danger:'danger'}},defaultVariants:{variant:'primary'}})
export function Button({children,className,variant='primary',...p}:ButtonHTMLAttributes<HTMLButtonElement>&{variant?:'primary'|'secondary'|'ghost'|'danger'}){return <button {...p} className={cn(buttonVariants({variant}),className)}>{children}</button>}
export function Field({label,children,hint}:{label:string;children:ReactNode;hint?:string}){return <label className="field"><span>{label}</span>{children}{hint&&<small>{hint}</small>}</label>}
export function Progress({value}:{value:number}){return <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value)} className="progress-track"><span style={{width:Math.max(0,Math.min(100,value))+'%'}}/></div>}
export function Modal({title,children,onClose,wide=false}:{title:string;children:ReactNode;onClose:()=>void;wide?:boolean}){return <Dialog.Root open onOpenChange={open=>{if(!open)onClose()}}><Dialog.Portal><Dialog.Overlay className="radix-overlay"/><Dialog.Content className={cn('modal radix-content',wide&&'wide')}><header><Dialog.Title>{title}</Dialog.Title><Dialog.Close className="icon-button" aria-label="Close"><X size={21}/></Dialog.Close></header><Dialog.Description className="sr-only">Edit information and save or close this dialog.</Dialog.Description>{children}</Dialog.Content></Dialog.Portal></Dialog.Root>}
export function Empty({title,description,onAction,action='Add resource',icon}:{title:string;description:string;onAction?:()=>void;action?:string;icon?:ReactNode}){return <div className="empty"><div className="empty-icon">{icon??<Plus size={28}/>}</div><h3>{title}</h3><p>{description}</p>{onAction&&<Button onClick={onAction}><Plus size={17}/>{action}</Button>}</div>}
