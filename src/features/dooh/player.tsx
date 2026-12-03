import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { ArrowLeft, Maximize } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useData, updateData } from './store';
import { playableItems, recordPlay, heartbeat, markOffline } from './domain';
import { MediaArtwork, EmptyState } from './common';

const HEARTBEAT_MS = 15000;

export function Player({ device }: { device?: string | undefined }) {
  const data = useData();
  const navigate = useNavigate();
  const screen = device ? data.screens.find(s => s.id === device) : data.screens[0];
  const screenId = screen?.id;
  const [now, setNow] = useState(() => new Date());
  const [cursor, setCursor] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const finished = useRef(false);

  // Relógio e reavaliação da agenda
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Heartbeat enquanto o player está aberto
  useEffect(() => {
    if (!screenId) return;
    updateData(d => heartbeat(d, screenId, new Date()));
    const t = setInterval(() => updateData(d => heartbeat(d, screenId, new Date())), HEARTBEAT_MS);
    return () => {
      clearInterval(t);
      updateData(d => markOffline(d, screenId));
    };
  }, [screenId]);

  const playlist = data.playlists.find(p => p.id === screen?.playlistId);
  const list = playableItems(playlist, data.media, now);
  const item = list.length ? list[cursor % list.length] : undefined;
  const media = item ? data.media.find(m => m.id === item.mediaId) : undefined;
  const mediaId = media?.id;
  const duration = media?.duration ?? 0;

  // Exibição da mídia atual: ao completar, registra Proof-of-Play e avança
  useEffect(() => {
    if (!screenId || !mediaId || duration <= 0) return;
    finished.current = false;
    setElapsed(0);
    const start = Date.now();
    const t = setInterval(() => {
      const seconds = (Date.now() - start) / 1000;
      setElapsed(Math.min(seconds, duration));
      if (seconds >= duration && !finished.current) {
        finished.current = true;
        clearInterval(t);
        updateData(d => recordPlay(d, screenId, mediaId, new Date()));
        setCursor(c => c + 1);
      }
    }, 250);
    return () => clearInterval(t);
  }, [screenId, mediaId, duration, cursor]);

  if (!screen) {
    return (
      <div className="player-page">
        <EmptyState text="Tela não encontrada. Volte ao painel e escolha um ponto de exibição." />
        <Button asChild variant="outline"><Link to="/telas"><ArrowLeft />Telas e pontos</Link></Button>
      </div>
    );
  }

  const vertical = screen.format === '9:16';
  const upcoming = list.map(i => data.media.find(m => m.id === i.mediaId)?.name).filter(Boolean).join('  ·  ');

  return (
    <div className="player-page">
      <div className="player-controls">
        <Button asChild variant="ghost" size="sm"><Link to="/telas"><ArrowLeft />Painel</Link></Button>
        <select
          className="field-control"
          aria-label="Selecionar tela do player"
          value={screen.id}
          onChange={e => { setCursor(0); void navigate({ to: '/player', search: { device: e.target.value } }); }}
        >
          {data.screens.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <Button variant="ghost" size="icon" aria-label="Tela cheia" onClick={() => void document.documentElement.requestFullscreen?.()}><Maximize /></Button>
      </div>
      <div className={`player-display ${vertical ? 'vertical' : ''}`}>
        <div className="player-media">
          {media ? <MediaArtwork media={media} player /> : <EmptyState text="Nenhuma mídia aprovada e agendada para este horário." />}
          {media && <progress className="player-progress" value={elapsed} max={duration} aria-label="Progresso da mídia" />}
        </div>
        <div className="player-footer">
          <div className="player-wordmark">innova<span>mídia</span></div>
          <div className="player-clock">
            <strong>{now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</strong>
            <small>{now.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })}</small>
          </div>
          <div className="player-ticker"><span>{screen.name} · {upcoming || 'Aguardando programação'}</span></div>
        </div>
      </div>
    </div>
  );
}
