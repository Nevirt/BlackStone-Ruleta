import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Activando Ruleta - BlackStone',
  description: 'Activación de ruleta BlackStone',
}

export default function ActivarLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
} 