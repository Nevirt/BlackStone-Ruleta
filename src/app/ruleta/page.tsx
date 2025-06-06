'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Box, Container, Typography, CircularProgress } from '@mui/material'
import dynamic from 'next/dynamic'

// Importación dinámica de la ruleta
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
      <CircularProgress color="inherit" />
    </Box>
  ),
})

export default function RuletaPage() {
  const searchParams = useSearchParams()
  const [amount, setAmount] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const token = searchParams?.get('tkn')

    if (!token) {
      setError('No se proporcionó un token')
      return
    }

    try {
      const base64Payload = token.split('.')[1]
      const payload = JSON.parse(atob(base64Payload))

      if (payload && payload.amount) {
        setAmount(payload.amount)
      } else {
        setError('Token inválido')
      }
    } catch (error) {
      console.error('Error al decodificar token:', error)
      setError('Error al procesar el token')
    }
  }, [searchParams])

  if (error) {
    return (
      <Box
        display="flex"
        alignItems="center"
        justifyContent="center"
        minHeight="100vh"
        bgcolor="black"
        color="white"
      >
        <Typography variant="h6">{error}</Typography>
      </Box>
    )
  }

  if (amount === null) {
    return (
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
    )
  }

  return (
    <Container maxWidth="lg" sx={{ p: 0 }}>
      <RouletteWheel amount={amount} />
    </Container>
  )
}