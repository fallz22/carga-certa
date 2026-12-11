import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Outfit, Space_Mono } from 'next/font/google'
import { ServiceWorkerRegister } from '@/components/service-worker-register'
import './globals.css'

const outfit = Outfit({ subsets: ['latin'], weight: ['400', '600', '700'], variable: '--font-outfit' })
const spaceMono = Space_Mono({ subsets: ['latin'], weight: ['700'], variable: '--font-space-mono' })

export const metadata: Metadata = {
  title: 'Carga Certa — Seu treino sem chute',
  description: 'Consulte sua última carga, registre séries e acompanhe o histórico de cada exercício.',
  applicationName: 'Carga Certa',
  appleWebApp: {
    capable: true,
    title: 'Carga Certa',
    statusBarStyle: 'black-translucent',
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
  colorScheme: 'dark',
  themeColor: '#101613',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${outfit.variable} ${spaceMono.variable}`}>
      <body>
        {children}
        <ServiceWorkerRegister />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
