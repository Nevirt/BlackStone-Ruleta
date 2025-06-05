import dynamic from 'next/dynamic'
import { Box, CircularProgress } from '@mui/material'
import { Metadata } from 'next'

// Importamos el componente cliente de forma dinámica
const ActivationClient = dynamic(() => import('@/components/ActivationClient'), {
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
      <CircularProgress color="inherit" />
    </Box>
  ),
})

export const metadata: Metadata = {
  title: 'Activando Ruleta - BlackStone',
  description: 'Activación de ruleta BlackStone',
}

export default function ActivarPage() {
  return <ActivationClient />
} 