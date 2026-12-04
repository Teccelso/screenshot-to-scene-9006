import { createFileRoute } from '@tanstack/react-router';
import { AdvertiserView } from '@/features/dooh/views';

export const Route = createFileRoute('/anunciante')({
  head: () => ({ meta: [
    { title: 'Portal do anunciante · innova Midia' },
    { name: 'description', content: 'Envie mídias e acompanhe suas campanhas.' },
    { property: 'og:title', content: 'Portal do anunciante · innova Midia' },
    { property: 'og:description', content: 'Envie mídias e acompanhe suas campanhas.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: () => <AdvertiserView />,
});
