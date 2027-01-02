import type {Metadata} from 'next';
import {AdminPage} from '../../views/AdminPage';

export const metadata: Metadata = {
  title: 'Admin Portal',
  description: 'Manage Sratome client inquiries and homepage track-record numbers.',
};

export default function Page() {
  return <AdminPage />;
}
