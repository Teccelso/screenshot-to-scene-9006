import { describe, expect, it } from 'vitest';
import { playableItems, type Media, type Playlist } from '@/features/dooh/domain';

const base: Omit<Media, 'id' | 'status'> = { name: 'x', type: 'Aviso', url: '', text: '', color: 'cyan', icon: 'info', duration: 10, format: '16:9', author: '', reason: '', targetPlaylistId: 'p1' };
const media: Media[] = [{ ...base, id: 'ok', status: 'Aprovado' }, { ...base, id: 'pend', status: 'Pendente' }];
const allDay = { start: '', end: '', days: [0, 1, 2, 3, 4, 5, 6], from: '00:00', to: '23:59' };

describe('Player schedule', () => {
  it('plays only approved media', () => {
    const playlist: Playlist = { id: 'p1', name: 'P', segment: 'Varejo', items: [{ id: 'a', mediaId: 'ok', ...allDay }, { id: 'b', mediaId: 'pend', ...allDay }] };
    expect(playableItems(playlist, media, new Date(2026, 11, 3, 10, 0)).map(i => i.mediaId)).toEqual(['ok']);
  });
  it('skips items outside their time window', () => {
    const playlist: Playlist = { id: 'p1', name: 'P', segment: 'Varejo', items: [{ id: 'a', mediaId: 'ok', ...allDay, from: '18:00', to: '22:00' }] };
    expect(playableItems(playlist, media, new Date(2026, 11, 3, 10, 0))).toHaveLength(0);
    expect(playableItems(playlist, media, new Date(2026, 11, 3, 19, 0))).toHaveLength(1);
  });
});
