import { describe, expect, it } from 'vitest';
import { localBible, localScript } from '@/lib/saga-domain';
describe('villain scenes', () => {
  it('every episode includes a scene with the villain', () => {
    const bible = localBible('Uma tempestade misteriosa cai sobre a cidade.');
    const cast = [{ name: 'Ana', role: 'heroi', powers: 'voar' }, { name: 'Tempestade', role: 'vilao', powers: 'controle do clima' }];
    for (let n = 1; n <= 10; n++) expect(localScript(bible, n, cast, 'antes', 'Aventura').panels.some(p => p.characters.includes('Tempestade'))).toBe(true);
  });
});
