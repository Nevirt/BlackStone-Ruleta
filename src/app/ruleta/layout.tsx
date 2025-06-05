import { Metadata, Viewport } from 'next'

export const metadata: Metadata = {
  title: 'Ruleta - BlackStone',
  description: 'Ruleta BlackStone',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#000000'
}

export default function RuletaLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
} 