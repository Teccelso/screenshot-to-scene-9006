import { Bell, CalendarDays, Info, ImageIcon, Film, Monitor, ArrowUpRight, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Media, PlayLog, Data } from './domain';
import { toCsv } from './domain';
import { toast } from 'sonner';
export const number = (n:number)=>n.toLocaleString('pt-BR');
export const dateLabel = (date:string)=>new Date(`${date}T12:00:00`).toLocaleDateString('pt-BR');
export function Status({status}:{status:string}) {return <span className={`status ${status==='Online'||status==='Aprovado'||status==='Em veiculação'?'status-online':status==='Offline'||status==='Rejeitado'?'status-offline':status==='Pendente'||status==='Agendada'?'status-pending':'status-neutral'}`}><i/>{status}</span>;}
export function MediaArtwork({media,player=false}:{media:Media;player?:boolean}) {
  const Icon=media.icon==='bell'?Bell:media.icon==='calendar'?CalendarDays:Info;
  return <div className={`media-artwork media-${media.color} ${media.type==='Aviso'?'notice-artwork':''} ${player?'player-artwork':''}`}>
    {media.type==='Vídeo'?<video src={media.url} autoPlay={player} muted playsInline loop={!player}/>:media.type==='Imagem'?<img src={media.url} alt={media.name}/>:<><div className="notice-symbol"><Icon/></div><span className="notice-eyebrow">{media.author}</span><h3>{media.name}</h3><p>{media.text}</p><span className="notice-brand">innova<span>mídia</span></span></>}
    {media.type==='Imagem'&&<div className="artwork-caption"><small>{media.author}</small><strong>{media.text}</strong></div>}
  </div>;
}
export function TypeIcon({type}:{type:string}) {const Icon=type==='Vídeo'?Film:type==='Aviso'?Bell:ImageIcon;return <Icon size={14}/>;}
export function PageHeading({eyebrow,title,description,children}:{eyebrow?:string;title:string;description:string;children?:React.ReactNode}) {return <div className="page-heading"><div>{eyebrow&&<span className="eyebrow">{eyebrow}</span>}<h1>{title}</h1><p>{description}</p></div><div className="heading-actions">{children}</div></div>;}
export function SectionTitle({title,subtitle,children}:{title:string;subtitle?:string;children?:React.ReactNode}) {return <div className="section-title"><div><h2>{title}</h2>{subtitle&&<p>{subtitle}</p>}</div>{children}</div>;}
export function EmptyState({text}:{text:string}) {return <div className="empty-state"><Monitor/><p>{text}</p></div>;}
export function exportLogs(logs:PlayLog[],data:Data) {const blob=new Blob([toCsv(logs,data)],{type:'text/csv;charset=utf-8;'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='innova-proof-of-play.csv';a.click();URL.revokeObjectURL(url);toast.success('Relatório CSV exportado.');}
export function ExportButton({logs,data}:{logs:PlayLog[];data:Data}) {return <Button variant="outline" onClick={()=>exportLogs(logs,data)}><Download/> Exportar relatório</Button>;}
export function ArrowLink(){return <ArrowUpRight size={16}/>;}
