import { createFileRoute, Link } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import { toast } from 'sonner';
import { Plus, Sparkles } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { RequireAuth } from '@/components/require-auth';
import { SagaForm } from '@/components/saga-forms';
import { Button } from '@/components/ui/button';
import { libraryQuery } from '@/lib/saga-queries';
import { generateNext, resumeSaga, editEpisode, getEpisode } from '@/lib/saga.functions';
import { meta, scriptSchema } from '@/lib/saga-domain';
export const Route=createFileRoute('/painel')({head:()=>meta('Estúdio','Crie e aprove episódios.'),component:Page});
function Page(){return <AppShell><RequireAuth><Studio/></RequireAuth></AppShell>;}
function Studio(){const qc=useQueryClient();const {data}=useQuery(libraryQuery());const [open,setOpen]=useState(false);const gen=useServerFn(generateNext);const resume=useServerFn(resumeSaga);const edit=useServerFn(editEpisode);const fetchEp=useServerFn(getEpisode);
const done=()=>qc.invalidateQueries();
const g=useMutation({mutationFn:(id:string)=>gen({data:{id}}),onSuccess:r=>{toast.success(r.message);done();},onError:e=>{toast.error(e.message);done();}});
const r=useMutation({mutationFn:(id:string)=>resume({data:{id}}),onSuccess:done,onError:e=>toast.error(e.message)});
const a=useMutation({mutationFn:async({sagaId,number,id}:{sagaId:string;number:number;id:string})=>{const ep=await fetchEp({data:{sagaId,number,studio:true}});return edit({data:{id,script:scriptSchema.parse(ep.episode.script),status:'approved'}});},onSuccess:()=>{toast.success('Episódio publicado na biblioteca');done();},onError:e=>toast.error(e.message)});
return <div className="page-heading"><div className="admin-row"><h1 className="section-title">Estúdio</h1><Button onClick={()=>setOpen(true)}><Plus/>Nova saga</Button></div>
{(data?.sagas??[]).map(s=>{const eps=(data?.episodes??[]).filter(e=>e.saga_id===s.id);return <section key={s.id} className="admin-section"><div className="admin-row"><div className="admin-row-main"><h2>{s.title}</h2><p>{eps.length}/10 episódios · {s.status==='paused'?`Pausada: ${s.pause_reason}`:s.status==='completed'?'Concluída':'Ativa'}</p></div><div className="admin-actions">{s.status==='paused'?<Button variant="outline" onClick={()=>r.mutate(s.id)}>Retomar</Button>:s.status==='active'&&<Button disabled={g.isPending} onClick={()=>g.mutate(s.id)}><Sparkles/>{g.isPending?'Desenhando…':'Gerar próximo episódio'}</Button>}</div></div>
<div className="timeline">{eps.map(e=><div key={e.id} className="timeline-item"><span className="timeline-step">#{e.number}</span><strong>{e.title}</strong><span className="status-tag">{e.status==='approved'?'Publicado':'Rascunho'}</span><Link to="/saga/$sagaId/$number" params={{sagaId:s.id,number:String(e.number)}} search={{studio:true}}>Ler</Link>{e.status!=='approved'&&<Button size="sm" onClick={()=>a.mutate({sagaId:s.id,number:e.number,id:e.id})}>Aprovar</Button>}</div>)}</div></section>;})}
<SagaForm open={open} onOpenChange={setOpen} characters={data?.characters??[]}/></div>;}
