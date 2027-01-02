import type {Metadata} from 'next';
import {ServicesPage} from '../../views/ServicesPage';

export const metadata: Metadata = {
  title: 'Services',
  description:
    'Explore all six Sratome capabilities: Digital Development, Mobile Applications, AI Creative & Advertising, Performance Marketing, Social Media Management, and Creative Production.',
};

export default function Page() {
  return <ServicesPage />;
}
