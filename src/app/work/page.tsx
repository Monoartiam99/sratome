import type {Metadata} from 'next';
import {WorkPage} from '../../views/WorkPage';

export const metadata: Metadata = {
  title: 'Our Work',
  description:
    'Explore Sratome concept projects across websites, mobile applications, AI advertising, social media systems, and creative production.',
};

export default function Page() {
  return <WorkPage />;
}
