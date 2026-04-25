import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Ticketing System',
  description: 'High-performance Ticketing System with Next.js 14+ and MongoDB',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <header className="bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg">
          <div className="container py-6">
            <h1 className="text-3xl font-bold">🎫 Ticketing System</h1>
            <p className="text-blue-100 mt-1">Manage your support tickets efficiently</p>
          </div>
        </header>
        <main className="container py-8">
          {children}
        </main>
        <footer className="bg-gray-900 text-gray-400 text-center py-6 mt-12">
          <p>Built with Next.js 14+, MongoDB, and Tailwind CSS</p>
        </footer>
      </body>
    </html>
  );
}
