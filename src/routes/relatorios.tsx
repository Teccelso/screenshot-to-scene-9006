import { createFileRoute } from '@tanstack/react-router';
import { ReportsView } from '@/features/dooh/views';

export const Route = createFileRoute('/relatorios')({
  head: () => ({ meta: [
    { title: 'Relatórios e Proof-of-Play · innova Midia' },
    { name: 'description', content: 'Comprovação de cada exibição na sua rede.' },
    { property: 'og:title', content: 'Relatórios e Proof-of-Play · innova Midia' },
    { property: 'og:description', content: 'Comprovação de cada exibição na sua rede.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: () => <ReportsView />,
});
