import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Loomi — Dashboard',
  description: 'Panel de administración de Loomi — Tu agente de ventas por WhatsApp',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="antialiased">{children}</body>
    </html>
  );
}
