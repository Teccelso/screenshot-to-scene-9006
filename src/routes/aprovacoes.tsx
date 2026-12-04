import { createFileRoute } from '@tanstack/react-router';
import { ApprovalsView } from '@/features/dooh/views';

export const Route = createFileRoute('/aprovacoes')({
  head: () => ({ meta: [
    { title: 'Aprovações · innova Midia' },
    { name: 'description', content: 'Revise e aprove as mídias antes de irem ao ar.' },
    { property: 'og:title', content: 'Aprovações · innova Midia' },
    { property: 'og:description', content: 'Revise e aprove as mídias antes de irem ao ar.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: () => <ApprovalsView />,
});
