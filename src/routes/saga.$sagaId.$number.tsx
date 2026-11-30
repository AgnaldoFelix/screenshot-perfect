import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { AppShell } from '@/components/app-shell';
import { RequireAuth } from '@/components/require-auth';
import { episodeQuery } from '@/lib/saga-queries';
import { meta, panelSchema } from '@/lib/saga-domain';
export const Route=createFileRoute('/saga/$sagaId/$number')({validateSearch:(s:Record<string,unknown>):{studio?:boolean|undefined}=>({studio:s['studio']===true||s['studio']==='true'||undefined}),head:()=>meta('Episódio','Leia o episódio da sua saga.'),component:Page});
function Page(){return <AppShell><RequireAuth><Reader/></RequireAuth></AppShell>;}
function Reader(){const {sagaId,number}=Route.useParams();const {studio}=Route.useSearch();const n=Math.min(10,Math.max(1,Number(number)||1));const {data,isLoading,error}=useQuery(episodeQuery(sagaId,n,!!studio));
if(isLoading)return <div className="loading-page">Virando a página…</div>;if(error||!data)return <p className="inline-error">Este episódio ainda não está disponível.</p>;
const prev=data.available.filter(x=>x<n).at(-1);const next=data.available.find(x=>x>n);
return <article className="reader"><header className="reader-heading"><p className="eyebrow">Episódio {n} de 10</p><h1 className="section-title">{data.episode.title}</h1></header><div className="comic-page">{data.panels.map(p=>{const c=panelSchema.safeParse(p.content);return <figure key={p.id} className="comic-panel"><img src={p.imageUrl} alt={c.success?c.data.action:`Painel ${p.number}`} width={900} height={680} loading="lazy"/></figure>;})}</div>{n===10&&<div className="finished-banner">FIM</div>}<nav className="reader-nav">{prev?<Link to="/saga/$sagaId/$number" params={{sagaId,number:String(prev)}}>← Anterior</Link>:<span/>}<Link to="/">Biblioteca</Link>{next?<Link to="/saga/$sagaId/$number" params={{sagaId,number:String(next)}}>Próximo →</Link>:<span/>}</nav></article>;}
