import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PreviewSandboxClient } from '@/components/preview/PreviewSandboxClient';

export const metadata: Metadata = {
  title: 'Live Menu Preview | Mot7km',
  description: 'Interactive Mot7km QR menu sandbox preview.',
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function LivePreviewPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh w-full flex items-center justify-center bg-(--color-background) text-(--color-text-secondary) text-sm">
          Loading preview...
        </div>
      }
    >
      <PreviewSandboxClient />
    </Suspense>
  );
}
