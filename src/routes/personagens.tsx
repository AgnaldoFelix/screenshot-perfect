import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { AppShell } from '@/components/app-shell';
import { publicLibraryQuery } from '@/lib/saga-queries';
import { meta } from '@/lib/saga-domain';
export const Route=createFileRoute('/personagens')({loader:({context})=>context.queryClient.ensureQueryData(publicLibraryQuery()),head:()=>meta('Elenco oficial','Conheça Psi-Fênix, Apolo, Vértice, Mentalis e a vilã Tempestade, seus poderes e suas relações.'),component:Page});
function Page(){const {data}=useSuspenseQuery(publicLibraryQuery());return <AppShell><div className="library-heading"><div><p className="eyebrow">Rostos conhecidos. Poderes extraordinários.</p><h1>Os personagens</h1></div></div><div className="character-grid official-characters">{data.characters.map(c=><article key={c.id} className="character-card"><img className="official-portrait" src={c.photoUrl} alt={c.name}/><div className="character-details"><span className={`status-tag ${c.role==='vilao'?'gold':''}`}>{c.role==='vilao'?'Vilã':'Herói'}</span><h2>{c.nickname||c.name}</h2><p>{c.name}</p><p className="character-powers">{c.powers}</p><p>{c.description}</p></div></article>)}</div></AppShell>;}
