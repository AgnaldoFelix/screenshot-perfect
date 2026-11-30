import { z } from 'zod';

export const EPISODE_COUNT = 10;
export const characterSchema = z.object({ name: z.string().trim().min(1).max(100), nickname: z.string().trim().max(100), description: z.string().trim().max(800), traits: z.string().trim().max(800), role: z.enum(['heroi','vilao']).default('heroi'), powers: z.string().trim().max(600).default(''), photos: z.array(z.string().min(1).max(300)).min(1).max(12) });
export const sagaSchema = z.object({ title: z.string().trim().min(1).max(160), premise: z.string().trim().min(10).max(2000), tone: z.enum(['Aventura','Humor','Mistério','Drama']), visualStyle: z.enum(['Graphic novel','Mangá','Colagem pop']), characterIds: z.array(z.string().uuid()).min(1).max(8), useAI: z.boolean().default(false) });
export const panelSchema = z.object({ number: z.number().int().min(1).max(6), setting: z.string().min(1).max(400), action: z.string().min(1).max(800), characters: z.array(z.string()).min(1).max(8), emotion: z.string().min(1).max(200), dialogue: z.array(z.object({ character: z.string(), text: z.string().min(1).max(200) })).max(3), narration: z.string().max(400), visualPrompt: z.string().min(1).max(2000), montage: z.string().min(1).max(800) });
export const scriptSchema = z.object({ title: z.string().min(1).max(160), summary: z.string().min(1).max(1600), panels: z.array(panelSchema).min(4).max(6) }).superRefine((s,ctx)=>{ if(s.panels.some((p,i)=>p.number!==i+1)) ctx.addIssue({code:'custom',message:'Painéis devem estar em ordem consecutiva'}); });
export const bibleSchema = z.object({ conflict: z.string().min(1), resolution: z.string().min(1), episodes: z.array(z.object({ number: z.number().int().min(1).max(10), title: z.string(), beat: z.string(), hook: z.string() })).length(10) }).superRefine((b,ctx)=>{if(b.episodes.some((e,i)=>e.number!==i+1)||b.episodes[9]?.hook!=='')ctx.addIssue({code:'custom',message:'A saga deve ter dez capítulos ordenados e terminar sem gancho'});});
export type Panel = z.infer<typeof panelSchema>;
export type Script = z.infer<typeof scriptSchema>;
export type Bible = z.infer<typeof bibleSchema>;
export type SagaInput = z.infer<typeof sagaSchema>;
export function nextEpisode(numbers: number[]) {
  const sorted = [...new Set(numbers)].sort((a,b)=>a-b);
  if(sorted.some((n,i)=>n!==i+1)) throw new Error('Episódios fora de ordem');
  return sorted.length >= EPISODE_COUNT ? null : sorted.length+1;
}
export const chapterTitles = ['O chamado','O primeiro sinal','Além do conhecido','Uma aliança improvável','A verdade escondida','O preço da escolha','Tudo parece perdido','Juntos outra vez','A última travessia','Um novo amanhecer'];
export function localBible(premise: string): Bible {
  const beats = [
    `A aventura começa: ${premise} O grupo encontra um fragmento que abre uma passagem instável.`,
    'O sinal deixado pelo fragmento leva ao antigo observatório. O grupo descobre que a passagem está crescendo.',
    'No observatório, os amigos atravessam a passagem e descobrem um mundo preso no tempo.',
    'Uma guardiã desse mundo oferece ajuda: três partes do fragmento precisam ser reunidas para fechar a passagem.',
    'A guardiã revela que abrir a passagem libertou o Eco, uma força que se alimenta da desconfiança entre os amigos.',
    'Os amigos recuperam a segunda parte, mas o Eco troca a terceira por uma ilusão e divide o grupo.',
    'Separados, os amigos perdem as partes do fragmento. A passagem ameaça engolir os dois mundos.',
    'Ao admitir seus erros e confiar uns nos outros, os amigos quebram a ilusão e recuperam as três partes.',
    'O grupo retorna ao observatório e une as três partes. O Eco tenta romper a aliança uma última vez.',
    'Os amigos mantêm sua aliança, selam definitivamente a passagem e libertam o mundo preso no tempo. O Eco desaparece. Todos voltam para casa em segurança.'
  ];
  return bibleSchema.parse({ conflict:'Uma passagem instável ameaça dois mundos; o Eco a mantém aberta ao dividir os amigos.', resolution:beats[9], episodes:beats.map((beat,i)=>({number:i+1,title:chapterTitles[i],beat,hook:i===9?'':`O próximo passo: ${chapterTitles[i+1]}.`})) });
}
export type CastMember = { name: string; role: string; powers: string };
const SFX=['KRA-BUM!','ZZZAP!','POW!','WHOOSH!','BLAM!','UAU!'];
export function sfxFor(n:number){return SFX[(n-1)%SFX.length]!;}
export function localScript(bible: Bible, number: number, cast: CastMember[], previousSummary: string, tone: string): Script {
  const chapter=bible.episodes[number-1];
  if(!chapter) throw new Error('A saga encerra no episódio 10');
  const heroes=cast.filter(c=>c.role!=='vilao'); const villain=cast.find(c=>c.role==='vilao');
  const lead=heroes[0]?.name ?? cast[0]?.name ?? 'Herói'; const friend=heroes[1]?.name ?? lead;
  const power=(c?:CastMember)=>c?.powers?.split(/[,.;]/)[0]?.trim()||'seus poderes';
  const settings=['Terraço da cidade','Antigo observatório','Mundo suspenso','Santuário da guardiã','Arquivo do observatório','Passarela entre mundos','Cidade em ruínas','Praça dos reencontros','Observatório central','Parque da cidade'];
  const setting=settings[number-1] ?? 'Cidade'; const final=number===10;
  const all=cast.map(c=>c.name); const heroNames=heroes.length?heroes.map(h=>h.name):all;
  const vName=villain?.name; const vPower=power(villain);
  const funny=tone==='Humor';
  const beats:{characters:string[];action:string;emotion:string;dialogue:{character:string;text:string}[];narration:string}[]=[
    {characters:heroNames,action:`Os amigos se reúnem em ${setting.toLowerCase()}.`,emotion:'Empolgação',dialogue:[{character:lead,text:number===1?'Vocês também sentiram isso?':final?'É hoje. A batalha final!':'Equipe reunida! Bora!'},{character:friend,text:funny?'Eu trouxe lanche. Prioridades!':'Algo está vindo...'}],narration:number===1?chapter.beat:`Antes: ${previousSummary.slice(0,150)}`},
    {characters:vName?[vName]:heroNames,action:vName?`${vName} surge entre nuvens negras usando ${vPower}.`:chapter.beat,emotion:'Ameaça',dialogue:vName?[{character:vName,text:final?'Esta é minha última tempestade!':'Alguns têm medo da tempestade. Eu SOU a tempestade!'}]:[{character:lead,text:'Cuidado!'}],narration:vName?`O céu escurece. ${vName} chegou!`:chapter.beat},
    {characters:all,action:`${lead} responde com ${power(heroes[0])} enquanto ${friend} usa ${power(heroes[1]??heroes[0])}.`,emotion:'Ação total',dialogue:[{character:lead,text:'Agora é com a gente!'},...(vName?[{character:vName,text:funny?'Ei! Isso desarrumou meu cabelo!':'Vocês não vão me deter!'}]:[])],narration:chapter.beat},
    {characters:heroNames,action:final?'Os amigos unem todos os poderes num só golpe.':'Os amigos percebem uma pista escondida.',emotion:'Determinação',dialogue:[{character:friend,text:final?'Todos juntos, AGORA!':'Olha isso! Uma pista!'}],narration:final?'A amizade é o maior poder de todos.':'Nem tudo é o que parece...'},
    {characters:final?all:heroNames,action:final?`${vName??'A ameaça'} é derrotada e a paz volta à cidade.`:chapter.hook,emotion:final?'Alegria':'Suspense',dialogue:[{character:lead,text:final?'Conseguimos! Fim da tempestade.':'Isso não acabou...'}],narration:final?'FIM — a história está concluída.':`Continua... ${chapter.hook}`},
  ];
  return scriptSchema.parse({title:chapter.title,summary:chapter.beat,panels:beats.map((b,i)=>({number:i+1,setting,...b,visualPrompt:`${setting}. ${b.action} Personagens: ${b.characters.join(', ')}. Quadrinho dinâmico, rostos fiéis às fotos.`,montage:`Usar as fotos de ${b.characters.join(', ')} com rostos visíveis, efeitos de poder e balões sem cobrir rostos.`}))});
}
export function meta(title:string,description:string) { return {meta:[{title:`${title} | Saga dos Amigos`},{name:'description',content:description},{property:'og:title',content:`${title} | Saga dos Amigos`},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}; }