import './globals.css';
import ClientProviders from '@/components/ClientProviders';

export const metadata = {
  title: 'GIGS+ | Hire Professionals Instantly',
  description:
    'GIGS+ is India\'s trusted worker marketplace. Browse verified professionals near you — electricians, plumbers, cooks, drivers — and hire instantly with secure escrow payments.',
  keywords: 'hire workers, professionals, electrician, plumber, cook, driver, Nagpur, Urban Company alternative',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* Google Fonts */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000&family=Inter:wght@100..900&family=Noto+Sans+Devanagari:wght@100..900&display=swap"
          rel="stylesheet"
        />
        {/* Material Symbols */}
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body style={{ fontFamily: '"DM Sans", sans-serif' }}>
        <ClientProviders>
          {children}
        </ClientProviders>
      </body>
    </html>
  );
}
