'use client'

import { useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { Box, Typography, CircularProgress } from '@mui/material'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Activando Ruleta - BlackStone',
  description: 'Activación de ruleta BlackStone',
}

export default function ActivarPage() {
  const searchParams = useSearchParams()
  
  useEffect(() => {
    // Debugging: Imprimir todos los parámetros de la URL
    console.log('URL completa:', window.location.href)
    console.log('Search params:', Object.fromEntries(searchParams?.entries() || []))
    console.log('Token en URL:', searchParams?.get('tkn'))
  }, [searchParams])

  return (
    <Box
      display="flex"
      alignItems="center"
      justifyContent="center"
      minHeight="100vh"
      bgcolor="black"
      color="white"
      flexDirection="column"
      gap={2}
      p={2}
    >
      <Typography variant="h4" component="h1" align="center" gutterBottom>
        Activando Ruleta
      </Typography>
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        gap={2}
      >
        <CircularProgress color="inherit" />
        <Typography variant="body1" align="center">
          Por favor, espere...
        </Typography>
      </Box>
    </Box>
  )
} 