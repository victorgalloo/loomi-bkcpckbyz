import type { Metadata } from 'next';
import { Toaster } from 'sonner';
import './globals.css';

export const metadata: Metadata = {
  title: 'Loomi — Tu agente de ventas IA por WhatsApp',
  description: 'Automatiza tus ventas por WhatsApp con inteligencia artificial. Respuestas 24/7, calificación de leads y handoff inteligente.',
  openGraph: {
    title: 'Loomi — Tu agente de ventas IA por WhatsApp',
    description: 'Automatiza tus ventas por WhatsApp con inteligencia artificial. Respuestas 24/7, calificación de leads y handoff inteligente.',
    images: ['/og-image.png'],
  },
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="antialiased">
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
