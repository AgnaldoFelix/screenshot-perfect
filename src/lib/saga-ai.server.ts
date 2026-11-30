import { editImage, generateResponse, GatewayError } from '@lovable.dev/ai-gateway';
import { z } from 'zod';
import { bibleSchema, scriptSchema, type Bible, type Script, type SagaInput, type Panel } from './saga-domain';

async function structured<T>(prompt:string,schema:z.ZodType<T>,name:string):Promise<T> {
  const jsonSchema=z.toJSONSchema(schema,{unrepresentable:'any'});
  const response=await generateResponse({model:'openai/gpt-6.1-sol',input:[{role:'user',content:prompt}],text:{format:{type:'json_schema',name,schema:jsonSchema,strict:true}}});
  const text=response.output.filter(o=>o.type==='message').flatMap(o=>o.content).filter(c=>c.type==='output_text').map(c=>c.text).join('');
  if(!text)throw new Error('A IA não retornou um roteiro. Nenhuma nova tentativa foi enviada.');
  const parsed=JSON.parse(text);
  return schema.parse(parsed);
}
export function aiBible(input:SagaInput,names:string[]):Promise<Bible> { return structured(`Crie em português uma bíblia completa com exatamente 10 episódios numerados em sequência, começo, meio e resolução definitiva no episódio 10. O hook do episódio 10 deve ser uma string vazia. Título: ${input.title}. Premissa: ${input.premise}. Tom: ${input.tone}. Personagens: ${names.join(', ')}. Não deixe o conflito aberto.`,bibleSchema,'saga_bible'); }
export function aiScript(bible:Bible,number:number,cast:string[],names:string[],previous:string[],style:string):Promise<Script> {return structured(`Escreva em português o episódio ${number} com 4 a 6 painéis ordenados. Elenco: ${cast.join(' | ')}. Use somente estes nomes exatos: ${names.join(', ')}. Se houver vilã(o), inclua sempre uma cena com ela(e). Priorize poderes e características visuais. Seja divertido, dinâmico, com falas curtas de gibi. Estilo: ${style}. Bíblia: ${JSON.stringify(bible)}. Resumos anteriores: ${JSON.stringify(previous)}. Cumpra o beat deste episódio, mantenha referências anteriores e ${number===10?'conclua definitivamente sem gancho':'termine com gancho para o próximo capítulo'}. Cada painel deve ter cenário, ação, emoção, falas curtas legíveis, narração, prompt visual e montagem usando as fotos.`,scriptSchema,'episode_script');}
export async function aiPanel(panel:Panel,references:Blob[],style:string):Promise<Blob> {
  const result=await editImage({model:'openai/gpt-image-2.5-sunburst',image:references,prompt:`Crie um painel de quadrinhos em estilo ${style}. Gibi animado e divertido, efeitos de poder vibrantes e onomatopeias. Preserve fielmente os rostos e trajes das pessoas nas referências, respectivamente: ${panel.characters.join(', ')}. ${panel.visualPrompt}. ${panel.montage}. Falas em português: ${panel.dialogue.map(d=>`${d.character}: ${d.text}`).join('; ')}. Narração: ${panel.narration}. Não inclua outros personagens.`,size:'1024x1024',n:1});
  const image=result.data?.[0];
  if(image?.b64_json) {const bytes=Uint8Array.from(atob(image.b64_json),c=>c.charCodeAt(0));return new Blob([bytes],{type:'image/png'});}
  if(image?.url){const r=await fetch(image.url);if(!r.ok)throw new Error('Não foi possível salvar a imagem gerada');return r.blob();}
  throw new Error('A IA não retornou uma imagem');
}
export function generationError(error:unknown) {if(error instanceof GatewayError){return {message:error.httpStatus===402?'Créditos de IA insuficientes. Adicione créditos e retome manualmente.':error.httpStatus===403?'A geração foi negada. Restaure a permissão antes de retomar.':error.message,pause:true};} return {message:error instanceof Error?error.message:'Falha ao gerar episódio',pause:true};}