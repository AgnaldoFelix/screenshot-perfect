import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { AppShell, Footer } from '@/components/app-shell';
import { RequireAuth } from '@/components/require-auth';
import { libraryQuery } from '@/lib/saga-queries';
import { meta } from '@/lib/saga-domain';
export const Route=createFileRoute('/')({head:()=>meta('Minhas sagas','Seus gibis com seus amigos como heróis.'),component:Home});
function Home(){return <AppShell><RequireAuth><Library/></RequireAuth><Footer/></AppShell>;}
function Library(){const {data,isLoading,error}=useQuery(libraryQuery());if(isLoading)return <div className="loading-page">Carregando gibis…</div>;if(error||!data)return <p className="inline-error">Não foi possível carregar a biblioteca.</p>;
if(!data.sagas.length)return <div className="empty-state"><h1 className="section-title">Nenhuma saga ainda</h1><p>Cadastre os personagens com as fotos oficiais e crie sua primeira história.</p><Link to="/personagens" className="nav-link active">Cadastrar personagens</Link></div>;
return <div className="page-heading">{data.sagas.map(s=>{const eps=data.episodes.filter(e=>e.saga_id===s.id&&e.status==='approved');const cast=data.characters.filter(c=>s.character_ids.includes(c.id));return <section key={s.id} className="admin-section"><p className="eyebrow">{s.tone} · {s.visual_style}</p><h2 className="section-title">{s.title}</h2><p>{s.premise}</p><div className="cast-avatars">{cast.map(c=><img key={c.id} src={c.photoUrl} alt={c.nickname||c.name} title={c.nickname||c.name} width={48} height={48} style={{borderRadius:'50%',objectFit:'cover'}}/>)}</div><div className="episode-grid">{Array.from({length:10},(_,i)=>{const ep=eps.find(e=>e.number===i+1);return ep?<Link key={i} className="episode-card" to="/saga/$sagaId/$number" params={{sagaId:s.id,number:String(i+1)}}><span className="episode-num">#{i+1}</span><strong>{ep.title}</strong></Link>:<div key={i} className="episode-card episode-lock"><span className="episode-num">#{i+1}</span>Em breve</div>;})}</div></section>;})}</div>;}
