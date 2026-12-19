import type { AreaId } from '@/data/cata';
import type { Contest } from '@/data/contests';

/** Which CATA competition team (and its sergeants) covers a contest. */
export function inArea(c: Contest, area: AreaId | 'all') {
  if (area === 'all') return true;
  const it = c.tags?.includes('it');
  switch (area) {
    case 'medical':
      return c.cluster === 'human';
    case 'it':
      return c.cluster === 'media' && !!it;
    case 'business-art':
      return c.cluster === 'leadership' || c.cluster === 'occupational' || (c.cluster === 'media' && !it);
    case 'engineering':
      return c.cluster === 'manufacturing' || c.cluster === 'construction' || c.cluster === 'transportation';
  }
}
