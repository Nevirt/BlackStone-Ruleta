'use client'

import { Suspense } from 'react'
import RuletaPageInner from './RuletaPageInner'

export default function RuletaPage() {
  return (
    <Suspense fallback={<div>Cargando ruleta...</div>}>
      <RuletaPageInner />
    </Suspense>
  )
}