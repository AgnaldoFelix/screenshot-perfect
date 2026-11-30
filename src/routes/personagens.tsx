import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Plus } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { RequireAuth } from '@/components/require-auth';
import { CharacterForm } from '@/components/saga-forms';
import { Button } from '@/components/ui/button';
import { libraryQuery } from '@/lib/saga-queries';
import { meta } from '@/lib/saga-domain';
export const Route=createFileRoute('/personagens')({head:()=>meta('Personagens','Heróis e vilões do seu universo.'),component:Page});
function Page(){return <AppShell><RequireAuth><Characters/></RequireAuth></AppShell>;}
function Characters(){const {data}=useQuery(libraryQuery());const [open,setOpen]=useState(false);return <div className="page-heading"><div className="admin-row"><h1 className="section-title">Personagens</h1><Button onClick={()=>setOpen(true)}><Plus/>Novo personagem</Button></div><div className="character-grid">{(data?.characters??[]).map(c=><article key={c.id} className="character-card"><img className="character-portrait" src={c.photoUrl} alt={c.nickname||c.name}/><div className="character-details"><span className="status-tag">{c.role==='vilao'?'Vilã(o)':'Herói'}</span><h3>{c.nickname||c.name}</h3><p>{c.name}</p>{c.powers&&<p><strong>Poderes:</strong> {c.powers}</p>}{c.traits&&<p>{c.traits}</p>}</div></article>)}</div><CharacterForm open={open} onOpenChange={setOpen}/></div>;}
