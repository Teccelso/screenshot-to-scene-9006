import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { ArrowLeft, Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useData, updateData } from './store';
import { playableItems, uid } from './domain';
import { MediaArtwork } from './common';

export function PlayerView({ device }: { device: string }) {
  const data = useData();
  const navigate = useNavigate();
  const screen = data.screens.find(s => s.id === device) ?? data.screens[0];
  const playlist = data.playlists.find(p => p.id === screen?.playlistId);
  const [now, setNow] = useState(() => new Date());
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const items = useMemo(() => playableItems(playlist, data.media, now), [playlist, data.media, now]);
  const item = items.length ? items[index % items.length] : undefined;
  const media = data.media.find(m => m.id === item?.mediaId);

  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);

  useEffect(() => {
    if (!screen) return;
    const id = screen.id;
    const beat = () => updateData(d => ({ ...d, screens: d.screens.map(s => s.id === id ? { ...s, online: true, heartbeat: new Date().toISOString() } : s) }));
    beat();
    const t = setInterval(beat, 30000);
    return () => clearInterval(t);
  }, [screen?.id]);

  useEffect(() => {
    if (!media || !screen || paused) return;
    const screenId = screen.id; const mediaId = media.id; const duration = media.duration;
    const t = setTimeout(() => {
      updateData(d => ({ ...d, logs: [...d.logs, { id: uid(), timestamp: new Date().toISOString(), screenId, mediaId, duration }] }));
      setIndex(i => i + 1);
    }, duration * 1000);
    return () => clearTimeout(t);
  }, [media?.id, screen?.id, paused, index]);

  const clock = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const date = now.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' });

  return <div className="player-page">
    <div className={`player-display ${screen?.format === '9:16' ? 'vertical' : ''}`}>
      <div className="player-media">
        {media ? <MediaArtwork key={`${media.id}-${index}`} media={media} player /> : <div className="empty-state"><p>Nenhuma mídia aprovada programada para este horário.</p></div>}
        {media && <progress key={`p-${index}`} className="player-progress" max={media.duration} value={0} />}
      </div>
      <div className="player-footer">
        <span className="player-wordmark">innova<span>mídia</span></span>
        <div className="player-clock"><strong>{clock}</strong><small>{date}</small></div>
        <div className="player-ticker"><span>{screen?.name ?? 'Tela'} · {screen?.district}, São Paulo · Conectando pessoas, lugares e boas ideias.</span></div>
      </div>
    </div>
    <div className="player-controls">
      <select className="field-control" aria-label="Selecionar tela" value={screen?.id ?? ''} onChange={e => { setIndex(0); navigate({ to: '/player', search: { device: e.target.value } }); }}>
        {data.screens.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
      <Button variant="outline" size="icon" aria-label={paused ? 'Retomar exibição' : 'Pausar exibição'} onClick={() => setPaused(!paused)}>{paused ? <Play /> : <Pause />}</Button>
      <Button asChild variant="outline" size="sm"><Link to="/"><ArrowLeft />Voltar ao painel</Link></Button>
    </div>
  </div>;
}
