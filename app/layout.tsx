import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Cloudy Market',
    template: '%s | Cloudy Market'
  },
  description: 'Multilingual e-commerce for Kurdistan — Kurdish, Arabic & English.'
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
