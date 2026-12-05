import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { sfxFor, type Panel } from '@/lib/saga-domain';

export type ComicCharacter = { name: string; nickname: string; photoUrl: string; role: string; powers: string };
export function PhotoComic({ panel, characters }: { panel: Panel; characters: ComicCharacter[] }) {
  const [turn, setTurn] = useState(0);
  const speakers = panel.dialogue.map(line => ({ line, character: characters.find(c => (c.nickname || c.name) === line.character) }));
  return <section className={`photo-comic ${speakers.some(s => s.character?.role === 'vilao') ? 'villain-scene' : ''}`} aria-label={`Quadro ${panel.number}: ${panel.setting}`}>
    <header className="panel-location"><span>{String(panel.number).padStart(2, '0')}</span>{panel.setting}</header>
    <p className="panel-narration">{panel.narration}</p>
    <div className="comic-interaction">{speakers.map(({ line, character }, i) => <div key={`${i}-${line.character}`} className={`comic-speaker ${turn === i ? 'speaking' : ''}`}>
      <div className="speech-balloon"><strong>{line.character}</strong><p>{line.text}</p></div>
      {character?.photoUrl && <img className="speaker-photo" src={character.photoUrl} alt={character.name} loading="lazy" />}
      <span className="power-label">{character?.powers}</span>
    </div>)}</div>
    <div className="panel-action"><p>{panel.action}</p><span className="comic-sfx" aria-hidden="true">{sfxFor(panel.number)}</span></div>
    {speakers.length > 1 && <nav className="dialogue-controls" aria-label={`Falas do quadro ${panel.number}`}><Button variant="ghost" size="icon" aria-label={`Fala anterior do quadro ${panel.number}`} disabled={turn === 0} onClick={() => setTurn(t => t - 1)}><ArrowLeft /></Button><span aria-live="polite">{speakers[turn]?.line.character} · {turn + 1}/{speakers.length}</span><Button variant="ghost" size="icon" aria-label={`Próxima fala do quadro ${panel.number}`} disabled={turn === speakers.length - 1} onClick={() => setTurn(t => t + 1)}><ArrowRight /></Button></nav>}
  </section>;
}