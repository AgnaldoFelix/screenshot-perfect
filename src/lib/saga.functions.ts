import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { characterSchema,sagaSchema,localBible,scriptSchema } from './saga-domain';

export const getLibrary=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
  const db=context.supabase;
  const [s,c,e,j]=await Promise.all([db.from('sagas').select('*').eq('owner_id',context.userId).order('created_at',{ascending:false}).limit(50),db.from('characters').select('*').eq('owner_id',context.userId).order('created_at').limit(100),db.from('episodes').select('id,saga_id,number,title,summary,status,created_at').eq('owner_id',context.userId).order('number').limit(500),db.from('generation_jobs').select('*').eq('owner_id',context.userId).order('created_at',{ascending:false}).limit(50)]);
  for(const r of [s,c,e,j])if(r.error)throw new Error(r.error.message);
  const characters=await Promise.all((c.data??[]).map(async character=>{let photoUrl='';if(character.main_photo){const {data,error}=await db.storage.from('saga-media').createSignedUrl(character.main_photo,3600);if(error)throw new Error(error.message);photoUrl=data.signedUrl;}return {...character,photoUrl};}));
  return {sagas:s.data??[],characters,episodes:e.data??[],jobs:j.data??[]};
});
export const createCharacter=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(input=>characterSchema.parse(input)).handler(async({data,context})=>{
  if(data.photos.some(path=>!path.startsWith(`${context.userId}/`)))throw new Error('Foto não pertence à sua conta');
  const {data:character,error}=await context.supabase.from('characters').insert({owner_id:context.userId,name:data.name,nickname:data.nickname,description:data.description,traits:data.traits,role:data.role,powers:data.powers,main_photo:data.photos[0]??null}).select().single();if(error)throw new Error(error.message);
  const {error:photoError}=await context.supabase.from('photos').insert(data.photos.map(path=>({owner_id:context.userId,character_id:character.id,path})));if(photoError)throw new Error(photoError.message);return character;
});
export const createSaga=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(input=>sagaSchema.parse(input)).handler(async({data,context})=>{
  const {data:chars,error}=await context.supabase.from('characters').select('id,name,nickname,description,powers,role').in('id',data.characterIds).limit(8);if(error||chars?.length!==data.characterIds.length)throw new Error('Selecione personagens da sua conta');
  const bible=data.useAI?await (await import('./saga-ai.server')).aiBible(data,chars.map(c=>`${c.nickname||c.name} (${c.role==='vilao'?'vilã(o)':'herói'}; personalidade: ${c.description}; poderes: ${c.powers||'—'})`)):localBible(data.premise);
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const {data:saga,error:se}=await supabaseAdmin.from('sagas').insert({owner_id:context.userId,title:data.title,premise:data.premise,tone:data.tone,visual_style:data.visualStyle,character_ids:data.characterIds,bible,generation_mode:data.useAI?'ai':'local'}).select().single();if(se)throw new Error(se.message);return saga;
});
const idSchema=z.object({id:z.string().uuid()});
export const generateNext=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(input=>idSchema.parse(input)).handler(async({data,context})=>{
  const {data:saga,error}=await context.supabase.from('sagas').select('id').eq('owner_id',context.userId).eq('id',data.id).single();if(error||!saga)throw new Error('Saga não encontrada');
  return (await import('./saga-generation.server')).generateEpisode(data.id,context.userId,true);
});
export const resumeSaga=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(input=>idSchema.parse(input)).handler(async({data,context})=>{
  const {data:saga,error}=await context.supabase.from('sagas').select('id,status').eq('owner_id',context.userId).eq('id',data.id).single();if(error||saga.status!=='paused')throw new Error('Saga não está pausada');const {supabaseAdmin}=await import('@/integrations/supabase/client.server');const {error:ue}=await supabaseAdmin.from('sagas').update({status:'active',pause_reason:null}).eq('id',data.id).eq('owner_id',context.userId);if(ue)throw new Error(ue.message);return {success:true};
});
export const getEpisode=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).inputValidator(input=>z.object({sagaId:z.string().uuid(),number:z.number().int().min(1).max(10),studio:z.boolean().default(false)}).parse(input)).handler(async({data,context})=>{
  const {data:episode,error}=await context.supabase.from('episodes').select('*').eq('saga_id',data.sagaId).eq('number',data.number).single();if(error||(!data.studio&&episode.status!=='approved'))throw new Error('Este episódio ainda não está disponível');
  const {data:panels,error:pe}=await context.supabase.from('panels').select('*').eq('episode_id',episode.id).order('number').limit(6);if(pe)throw new Error(pe.message);
  const signed=await Promise.all((panels??[]).map(async panel=>{const {data:url,error:ue}=await context.supabase.storage.from('saga-media').createSignedUrl(panel.image_path,3600);if(ue)throw new Error(ue.message);return {...panel,imageUrl:url.signedUrl};}));
  const {data:adjacent,error:ae}=await context.supabase.from('episodes').select('number').eq('saga_id',data.sagaId).eq('status','approved').order('number').limit(10);if(ae)throw new Error(ae.message);return {episode,panels:signed,available:(adjacent??[]).map(e=>e.number)};
});
export const editEpisode=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(input=>z.object({id:z.string().uuid(),script:scriptSchema,status:z.enum(['draft','approved'])}).parse(input)).handler(async({data,context})=>{
  const {data:old,error}=await context.supabase.from('episodes').select('*').eq('owner_id',context.userId).eq('id',data.id).single();if(error||!old)throw new Error('Episódio não encontrado');
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const {error:ue}=await supabaseAdmin.from('episodes').update({script:data.script,title:data.script.title,summary:data.script.summary,status:data.status}).eq('id',data.id).eq('owner_id',context.userId);if(ue)throw new Error(ue.message);return {success:true};
});
export const regenerateEpisode=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(input=>idSchema.parse(input)).handler(async({data,context})=>{
  const {data:episode,error}=await context.supabase.from('episodes').select('*').eq('owner_id',context.userId).eq('id',data.id).single();if(error||!episode)throw new Error('Episódio não encontrado');
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const {data:saga,error:se}=await context.supabase.from('sagas').select('*').eq('id',episode.saga_id).single();if(se)throw new Error(se.message);
  const token=crypto.randomUUID();const {data:locked,error:le}=await supabaseAdmin.from('sagas').update({lease_until:new Date(Date.now()+900000).toISOString(),lease_token:token}).eq('id',saga.id).or(`lease_until.is.null,lease_until.lt.${new Date().toISOString()}`).select('id');if(le||!locked?.length)throw new Error('Geração já em andamento');
  try {const script=scriptSchema.parse(episode.script);const {data:chars,error:ce}=await context.supabase.from('characters').select('*').in('id',saga.character_ids).limit(8);if(ce)throw new Error(ce.message);const refs:{name:string;role:string;dataUrl:string}[]=[];for(const c of chars??[]){if(!c.main_photo)continue;const {data:blob,error:de}=await context.supabase.storage.from('saga-media').download(c.main_photo);if(de)throw new Error(de.message);const bytes=new Uint8Array(await blob.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));refs.push({name:c.nickname||c.name,role:c.role,dataUrl:`data:${blob.type};base64,${btoa(binary)}`});}const {montageSvg}=await import('./comic-montage');for(const panel of script.panels){const path=`${context.userId}/episodes/${saga.id}/${episode.number}/${crypto.randomUUID()}.svg`;const {error:up}=await context.supabase.storage.from('saga-media').upload(path,new Blob([montageSvg(panel,refs,saga.visual_style)],{type:'image/svg+xml'}));if(up)throw new Error(up.message);const {error:pu}=await supabaseAdmin.from('panels').update({image_path:path,content:panel}).eq('episode_id',episode.id).eq('number',panel.number);if(pu)throw new Error(pu.message);}await supabaseAdmin.from('episodes').update({status:'draft'}).eq('id',episode.id);return {success:true};}finally{await supabaseAdmin.from('sagas').update({lease_until:null,lease_token:null}).eq('id',saga.id).eq('lease_token',token);}
});
export const getPublicLibrary = createServerFn({ method: 'GET' }).handler(async () => {
  const { publicComicsClient, officialImage } = await import('./public-comics.server');
  const db = publicComicsClient();
  const [s, c, e] = await Promise.all([
    db.from('sagas').select('id,title,premise,tone,visual_style,character_ids,status,next_due').eq('is_public',true).order('created_at').limit(10),
    db.from('characters').select('id,name,nickname,description,traits,powers,role,main_photo').eq('is_public',true).order('created_at').limit(50),
    db.from('episodes').select('id,saga_id,number,title,summary,status,created_at').eq('status','approved').order('number').limit(100),
  ]);
  for (const result of [s,c,e]) if (result.error) throw new Error('Não foi possível carregar as histórias.');
  const ids = (e.data ?? []).map(ep => ep.id);
  const covers = ids.length ? await db.from('panels').select('episode_id,image_path').in('episode_id',ids).eq('number',1).limit(100) : {data:[],error:null};
  if (covers.error) throw new Error('Não foi possível abrir as capas.');
  return { sagas: s.data ?? [], characters: (c.data ?? []).map(character => ({...character,photoUrl:officialImage(character.main_photo)})), episodes: (e.data ?? []).map(ep => ({...ep,coverUrl:officialImage(covers.data?.find(p => p.episode_id === ep.id)?.image_path ?? null)})) };
});

export const getPublicEpisode = createServerFn({ method: 'GET' }).inputValidator(input => z.object({sagaId:z.string().uuid(),number:z.number().int().min(1).max(10)}).parse(input)).handler(async ({data}) => {
  const { publicComicsClient, officialImage } = await import('./public-comics.server');
  const db = publicComicsClient();
  const {data:episode,error} = await db.from('episodes').select('id,saga_id,number,title,summary,script,status,created_at').eq('saga_id',data.sagaId).eq('number',data.number).eq('status','approved').single();
  if(error || !episode) throw new Error('Este episódio ainda não está disponível.');
   const [p,a,c] = await Promise.all([
    db.from('panels').select('id,number,content,image_path').eq('episode_id',episode.id).order('number').limit(6),
    db.from('episodes').select('number').eq('saga_id',data.sagaId).eq('status','approved').order('number').limit(10),
     db.from('characters').select('name,nickname,role,powers,main_photo').eq('is_public',true).order('created_at').limit(50),
  ]);
   if(p.error || a.error || c.error) throw new Error('Não foi possível abrir este episódio.');
   return { episode, panels:(p.data ?? []).map(panel => ({...panel,imageUrl:officialImage(panel.image_path)})), available:(a.data ?? []).map(ep => ep.number), characters:(c.data ?? []).map(character => ({...character,photoUrl:officialImage(character.main_photo)})) };
});