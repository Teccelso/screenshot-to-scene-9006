export type Segment = 'Condomínios' | 'Corporativo' | 'Restaurantes' | 'Varejo';
export type MediaStatus = 'Aprovado' | 'Pendente' | 'Rejeitado';
export type Format = '16:9' | '9:16';
export interface Screen { id: string; name: string; code: string; city: string; district: string; address: string; segment: Segment; format: Format; playlistId: string; online: boolean; heartbeat: string }
export interface Media { id: string; name: string; type: 'Imagem' | 'Vídeo' | 'Aviso'; url: string; text: string; color: 'orange' | 'cyan' | 'green'; icon: 'bell' | 'info' | 'calendar'; duration: number; format: Format; status: MediaStatus; author: string; reason: string; targetPlaylistId: string }
export interface PlaylistItem { id: string; mediaId: string; start: string; end: string; days: number[]; from: string; to: string }
export interface Playlist { id: string; name: string; segment: Segment; items: PlaylistItem[] }
export interface Campaign { id: string; name: string; advertiser: string; screenIds: string[]; mediaIds: string[]; start: string; end: string; goal: number; paused: boolean }
export interface PlayLog { id: string; timestamp: string; screenId: string; mediaId: string; duration: number }
export interface Data { screens: Screen[]; media: Media[]; playlists: Playlist[]; campaigns: Campaign[]; logs: PlayLog[] }
export const segments: Segment[] = ['Condomínios', 'Corporativo', 'Restaurantes', 'Varejo'];
export const dayLabels = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
export const uid = () => crypto.randomUUID();
export function isScheduled(item: PlaylistItem, date: Date): boolean {
  const day = `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
  const time = `${String(date.getHours()).padStart(2,'0')}:${String(date.getMinutes()).padStart(2,'0')}`;
  const withinTime = item.from <= item.to ? time >= item.from && time <= item.to : time >= item.from || time <= item.to;
  return (!item.start || day >= item.start) && (!item.end || day <= item.end) && item.days.includes(date.getDay()) && withinTime;
}
export function playableItems(playlist: Playlist | undefined, media: Media[], date: Date) {
  return (playlist?.items ?? []).filter(item => media.some(m => m.id === item.mediaId && m.status === 'Aprovado') && isScheduled(item,date));
}
export function loopDuration(playlist: Playlist, media: Media[]) {
  return playlist.items.reduce((sum,item) => sum + (media.find(m=>m.id===item.mediaId && m.status==='Aprovado')?.duration ?? 0),0);
}
export function approveMedia(data: Data, id: string): Data {
  const media = data.media.find(m=>m.id===id);
  return { ...data, media: data.media.map(m=>m.id===id?{...m,status:'Aprovado',reason:''}:m), playlists: data.playlists.map(p=>p.id===media?.targetPlaylistId && !p.items.some(i=>i.mediaId===id) ? {...p,items:[...p.items,{id:`item-${id}`,mediaId:id,start:'',end:'',days:[0,1,2,3,4,5,6],from:'00:00',to:'23:59'}]} : p) };
}
/** Registra um Proof-of-Play somente se a mídia ainda está aprovada e agendada na playlist da tela. */
export function recordPlay(data: Data, screenId: string, mediaId: string, now: Date): Data {
  const screen = data.screens.find(s => s.id === screenId);
  const media = data.media.find(m => m.id === mediaId);
  if (!screen || !media) return data;
  const playlist = data.playlists.find(p => p.id === screen.playlistId);
  if (!playableItems(playlist, data.media, now).some(i => i.mediaId === mediaId)) return data;
  return { ...data, logs: [...data.logs, { id: uid(), timestamp: now.toISOString(), screenId, mediaId, duration: media.duration }] };
}
/** Atualiza o heartbeat da tela selecionada e a marca como online. */
export function heartbeat(data: Data, screenId: string, now: Date): Data {
  if (!data.screens.some(s => s.id === screenId)) return data;
  return { ...data, screens: data.screens.map(s => s.id === screenId ? { ...s, online: true, heartbeat: now.toISOString() } : s) };
}
export function markOffline(data: Data, screenId: string): Data {
  return { ...data, screens: data.screens.map(s => s.id === screenId ? { ...s, online: false } : s) };
}
export function campaignStatus(c: Campaign, now = new Date()) {
  const today = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
  return c.paused ? 'Pausada' : today < c.start ? 'Agendada' : today > c.end ? 'Encerrada' : 'Em veiculação';
}
export function campaignLogs(c: Campaign, logs: PlayLog[]) { return logs.filter(l=>c.screenIds.includes(l.screenId) && c.mediaIds.includes(l.mediaId) && l.timestamp.slice(0,10)>=c.start && l.timestamp.slice(0,10)<=c.end); }
export function toCsv(logs: PlayLog[], data: Data) {
  const escape = (value: string) => `"${value.replace(/"/g,'""')}"`;
  return '\uFEFF' + [['Data/hora','Tela','Código','Mídia','Duração (s)'], ...logs.map(l=>[new Date(l.timestamp).toLocaleString('pt-BR'),data.screens.find(s=>s.id===l.screenId)?.name??'Tela removida',data.screens.find(s=>s.id===l.screenId)?.code??'',data.media.find(m=>m.id===l.mediaId)?.name??'Mídia removida',String(l.duration)])].map(row=>row.map(escape).join(';')).join('\r\n');
}
