import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'PiFixs - Solve the Pi problems',
  description: 'AI assistant and safe step-by-step course for Pi Network Pioneers',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@400;500;600;700&family=Noto+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body style={{ fontFamily: "'Noto Sans', 'Noto Sans Thai', sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
