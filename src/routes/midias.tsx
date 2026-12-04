import { createFileRoute } from '@tanstack/react-router';
import { MediaView } from '@/features/dooh/views';

export const Route = createFileRoute('/midias')({
  head: () => ({ meta: [
    { title: 'Biblioteca de mídias · innova Midia' },
    { name: 'description', content: 'Imagens, vídeos e comunicados prontos para veiculação.' },
    { property: 'og:title', content: 'Biblioteca de mídias · innova Midia' },
    { property: 'og:description', content: 'Imagens, vídeos e comunicados prontos para veiculação.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: () => <MediaView />,
});
