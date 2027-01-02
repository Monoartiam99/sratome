import type {Metadata} from 'next';
import React, {Suspense} from 'react';
import {ContactPage} from '../../views/ContactPage';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Start a conversation with Sratome. Share your project brief to discuss websites, mobile apps, AI creative, performance marketing, social media, or video production.',
};

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="bg-[#FEF4E4] min-h-[60vh] flex items-center justify-center text-[#555C6E]">
          Loading contact form...
        </div>
      }
    >
      <ContactPage />
    </Suspense>
  );
}
