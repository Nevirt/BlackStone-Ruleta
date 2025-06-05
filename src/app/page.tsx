import dynamic from 'next/dynamic'
import { Box, Container } from '@mui/material'

// Dynamically import QRCodeGenerator with no SSR
const QRCodeGenerator = dynamic(() => import('@/components/QRCodeGenerator'), {
  ssr: false,
  loading: () => (
    <Box
      display="flex"
      alignItems="center"
      justifyContent="center"
      minHeight="100vh"
    >
      Cargando...
    </Box>
  ),
})

export default function Home() {
  return (
    <Container maxWidth="sm">
      <Box sx={{ my: 4, textAlign: 'center' }}>
        <QRCodeGenerator />
      </Box>
    </Container>
  )
} 