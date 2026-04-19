import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AI Revenue & Operations Audit — SetterFlow AI',
  description:
    'Your personalised AI Revenue & Operations Audit. 8 AI agents mapped to your business across 4 operational areas. Revenue uplift + cost savings projected.',
  openGraph: {
    title: 'AI Revenue & Operations Audit — SetterFlow AI',
    description:
      'Your personalised AI agent infrastructure audit, tailored to your business.',
    type: 'website',
  },
  robots: 'noindex, nofollow',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
