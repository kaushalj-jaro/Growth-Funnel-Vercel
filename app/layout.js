import './globals.css';

export const metadata = {
  title: 'Growth Funnel Intelligence Dashboard',
  description: 'Live funnel analytics pulled directly from Google Sheets',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-white text-ink-800 antialiased">{children}</body>
    </html>
  );
}
