import { createFileRoute } from '@tanstack/react-router';
import { PlaylistsView } from '@/features/dooh/views';

export const Route = createFileRoute('/playlists')({
  head: () => ({ meta: [
    { title: 'Playlists · innova Midia' },
    { name: 'description', content: 'Monte a programação de cada tela com horários e dias.' },
    { property: 'og:title', content: 'Playlists · innova Midia' },
    { property: 'og:description', content: 'Monte a programação de cada tela com horários e dias.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: () => <PlaylistsView />,
});
