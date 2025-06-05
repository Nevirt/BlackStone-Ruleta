'use client'

import { Box, Container } from '@mui/material'
import RouletteWheel from '@/components/RouletteWheel'

export default function RuletaPage() {
  return (
    <Container maxWidth="lg" sx={{ p: 0 }}>
      <RouletteWheel />
    </Container>
  )
} 