import { createFileRoute } from '@tanstack/react-router';
import { PlayerView } from '@/features/dooh/player';

export const Route = createFileRoute('/player')({
  validateSearch: (search: Record<string, unknown>): { device: string } => ({
    device: typeof search['device'] === 'string' ? search['device'] : 's1',
  }),
  head: () => ({ meta: [
    { title: 'Player TV · innova Midia' },
    { name: 'description', content: 'Exibição em tela cheia da programação da tela selecionada.' },
    { property: 'og:title', content: 'Player TV · innova Midia' },
    { property: 'og:description', content: 'Exibição em tela cheia da programação da tela selecionada.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: PlayerPage,
});

function PlayerPage() {
  const { device } = Route.useSearch();
  return <PlayerView device={device} />;
}
