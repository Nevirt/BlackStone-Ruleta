import { Metadata } from 'next'
import ActivationClient from '@/components/ActivationClient'

export const metadata: Metadata = {
  title: 'Activando Ruleta - BlackStone',
  description: 'Activación de ruleta BlackStone',
}

export default function ActivarPage() {
  return <ActivationClient />
} 