import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Chivo, Outfit, Space_Mono } from 'next/font/google'
import { ServiceWorkerRegister } from '@/components/service-worker-register'
import { BottomNav } from '@/components/bottom-nav'
import './globals.css'

const chivo = Chivo({ subsets: ['latin'], weight: ['700'], variable: '--font-chivo' })
const outfit = Outfit({ subsets: ['latin'], weight: ['400', '600', '700'], variable: '--font-outfit' })
const spaceMono = Space_Mono({ subsets: ['latin'], weight: ['700'], variable: '--font-space-mono' })

export const metadata: Metadata = {
  title: 'Carga Certa — Seu treino sem chute',
  description: 'Consulte sua última carga, registre séries e acompanhe o histórico de cada exercício.',
  applicationName: 'Carga Certa',
  appleWebApp: {
    capable: true,
    title: 'Carga Certa',
    statusBarStyle: 'default',
  },
  formatDetection: { telephone: false },
  icons: {
    icon: '/icon-512.png',
    apple: '/icon-512.png',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F6FBF5' },
    { media: '(prefers-color-scheme: dark)', color: '#101412' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" className={`${chivo.variable} ${outfit.variable} ${spaceMono.variable} bg-background`}>
      <body>
        <div className="relative mx-auto flex min-h-dvh w-full max-w-[390px] flex-col bg-surface">
          {children}
          <BottomNav />
        </div>
        <ServiceWorkerRegister />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
