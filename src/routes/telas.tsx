import { createFileRoute } from '@tanstack/react-router';
import { ScreensView } from '@/features/dooh/views';

export const Route = createFileRoute('/telas')({
  head: () => ({ meta: [
    { title: 'Telas e pontos · innova Midia' },
    { name: 'description', content: 'Gerencie as telas e pontos de exibição da sua rede DOOH.' },
    { property: 'og:title', content: 'Telas e pontos · innova Midia' },
    { property: 'og:description', content: 'Gerencie as telas e pontos de exibição da sua rede DOOH.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: () => <ScreensView />,
});
