import dynamic from 'next/dynamic'
import { Box, Container } from '@mui/material'

// Dynamically import RouletteWheel with no SSR
const RouletteWheel = dynamic(() => import('@/components/RouletteWheel'), {
  ssr: false,
  loading: () => (
    <Box
      display="flex"
      alignItems="center"
      justifyContent="center"
      minHeight="100vh"
      bgcolor="black"
      color="white"
    >
      Cargando...
    </Box>
  ),
})

export default function RuletaPage() {
  return (
    <Container maxWidth="lg" sx={{ p: 0 }}>
      <RouletteWheel />
    </Container>
  )
} 