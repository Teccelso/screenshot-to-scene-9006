import { createFileRoute } from '@tanstack/react-router';
import { Dashboard } from '@/features/dooh/dashboard';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: 'Visão geral · innova Midia' },
    { name: 'description', content: 'Acompanhe suas telas, campanhas e resultados em um só lugar.' },
    { property: 'og:title', content: 'Visão geral · innova Midia' },
    { property: 'og:description', content: 'Acompanhe suas telas, campanhas e resultados em um só lugar.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: () => <Dashboard />,
});
