"use client";
import {useFormStatus} from 'react-dom';
import {ArrowRight,LoaderCircle} from 'lucide-react';
export function InquiryButton({locale}){const {pending}=useFormStatus();const zh=locale==='zh';return <button className="btn" disabled={pending} aria-busy={pending}>{pending?(zh?'傳送中…':'Sending…'):(zh?'送出行程需求':'Send inquiry')}{pending?<LoaderCircle className="spinner" size={18}/>:<ArrowRight size={19}/>}</button>}
