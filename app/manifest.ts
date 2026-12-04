import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Carga Certa',
    short_name: 'Carga Certa',
    description: 'Seu treino sem chute: última carga, registro de séries e histórico.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#F6FBF5',
    theme_color: '#005D42',
    lang: 'pt-BR',
    icons: [
      { src: '/icon-512.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
