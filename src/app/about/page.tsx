import type {Metadata} from 'next';
import {AboutPage} from '../../views/AboutPage';

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'Learn about Sratome—our story, mission, vision, values, brand identity, and approach to websites, apps, AI creative, and growth.',
};

export default function Page() {
  return <AboutPage />;
}
