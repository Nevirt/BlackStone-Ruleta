'use client'

import { useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { Box, Typography } from '@mui/material'

export default function ActivarPage() {
  const searchParams = useSearchParams()

  useEffect(() => {
    const activateToken = async () => {
      const token = searchParams.get('token')
      if (!token) return

      try {
        const response = await fetch('/api/token/use', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ token }),
        })

        if (response.ok) {
          // Cerramos la ventana/pestaña automáticamente después de activar
          window.close()
        }
      } catch (error) {
        console.error('Error activating token:', error)
      }
    }

    activateToken()
  }, [searchParams])

  return (
    <Box
      display="flex"
      alignItems="center"
      justifyContent="center"
      minHeight="100vh"
      bgcolor="black"
      color="white"
    >
      <Typography variant="h6" align="center">
        Activando ruleta...
      </Typography>
    </Box>
  )
} 