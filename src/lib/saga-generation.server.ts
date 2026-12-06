import { supabaseAdmin } from '@/integrations/supabase/client.server';
import { bibleSchema, localScript, scriptSchema } from './saga-domain';
import { montageSvg } from './comic-montage';
import { aiScript, aiPanel, generationError } from './saga-ai.server';
import type { Json } from '@/integrations/supabase/types';
export async function generateEpisode(sagaId:string,ownerId:string,manual:boolean) {
  const {data:claim,error:claimError}=await supabaseAdmin.rpc('claim_saga',{p_id:sagaId,p_owner:ownerId,p_manual:manual});
  if(claimError)throw new Error(claimError.message);
  if(!claim||typeof claim!=='object'||Array.isArray(claim))return {generated:false,message:'Nenhum episódio pendente ou geração em andamento.'};
  const number=claim['number'];const token=claim['token'];if(typeof number!=='number'||typeof token!=='string')throw new Error('Reserva inválida');
  const {data:job,error:jobError}=await supabaseAdmin.from('generation_jobs').insert({owner_id:ownerId,saga_id:sagaId,episode_number:number,message:'Preparando roteiro e referências privadas'}).select('id').single();
  if(jobError)throw new Error(jobError.message);
  try {
    const {data:saga,error}=await supabaseAdmin.from('sagas').select('*').eq('id',sagaId).eq('owner_id',ownerId).single();if(error)throw new Error(error.message);
    const bible=bibleSchema.parse(saga.bible);
    const {data:characters,error:ce}=await supabaseAdmin.from('characters').select('*').eq('owner_id',ownerId).in('id',saga.character_ids).limit(8);if(ce)throw new Error(ce.message);
    if(!characters?.length)throw new Error('Adicione personagens à saga');
    const ordered=saga.character_ids.flatMap(id=>characters.filter(c=>c.id===id));
    const names=ordered.map(c=>c.nickname||c.name);
    const {data:prior,error:pe}=await supabaseAdmin.from('episodes').select('summary').eq('saga_id',sagaId).order('number').limit(10);if(pe)throw new Error(pe.message);
    const summaries=(prior??[]).map(e=>e.summary);
    const useAI=saga.generation_mode==='ai';
    const script=scriptSchema.parse(useAI?await aiScript(bible,number,ordered.map(c=>`${c.nickname||c.name} (${c.role==='vilao'?'VILÃ(O)':'herói'}; personalidade: ${c.description||'—'}; poderes: ${c.powers||'—'}; visual: ${c.traits||'—'})`),names,summaries,saga.visual_style):localScript(bible,number,ordered.map(c=>({name:c.nickname||c.name,role:c.role,powers:c.powers})),summaries.at(-1)??'',saga.tone));
    if(script.panels.some(p=>p.characters.some(n=>!names.includes(n))))throw new Error('O roteiro contém um personagem desconhecido');
    const refs: {name:string;role:string;blob:Blob;dataUrl:string}[]=[];
    for(const c of ordered){if(!c.main_photo)throw new Error(`Falta a foto principal de ${c.name}`);const {data:blob,error:de}=await supabaseAdmin.storage.from('saga-media').download(c.main_photo);if(de)throw new Error(de.message);const bytes=new Uint8Array(await blob.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));refs.push({name:c.nickname||c.name,role:c.role,blob,dataUrl:`data:${blob.type};base64,${btoa(binary)}`});}
    const panels:Json[]=[];
    for(const panel of script.panels){const matching=refs.filter(r=>panel.characters.includes(r.name));const blob=useAI?await aiPanel(panel,matching.map(r=>r.blob),saga.visual_style):new Blob([montageSvg(panel,matching,saga.visual_style)],{type:'image/svg+xml'});const path=`${ownerId}/episodes/${sagaId}/${number}/${crypto.randomUUID()}.${useAI?'png':'svg'}`;const {error:uploadError}=await supabaseAdmin.storage.from('saga-media').upload(path,blob);if(uploadError)throw new Error(uploadError.message);panels.push({number:panel.number,image_path:path,content:panel});}
    const {data:id,error:finishError}=await supabaseAdmin.rpc('finish_saga_episode',{p_id:sagaId,p_owner:ownerId,p_token:token,p_number:number,p_title:script.title,p_summary:script.summary,p_script:script,p_panels:panels});if(finishError)throw new Error(finishError.message);
    await supabaseAdmin.from('generation_jobs').update({status:'completed',message:`Episódio ${number} criado com ${panels.length} painéis. Aguardando aprovação.`,finished_at:new Date().toISOString()}).eq('id',job.id);
    return {generated:true,id,message:`Episódio ${number} gerado!`};
  } catch(error){const failure=generationError(error);await supabaseAdmin.from('generation_jobs').update({status:'failed',message:failure.message,finished_at:new Date().toISOString()}).eq('id',job.id);await supabaseAdmin.from('sagas').update({status:'paused',pause_reason:failure.message,lease_until:null,lease_token:null}).eq('id',sagaId).eq('lease_token',token);throw new Error(failure.message);}
}