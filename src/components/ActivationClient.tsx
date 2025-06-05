'use client'

import { useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Box, Typography, CircularProgress } from '@mui/material'
import { Button } from '@mui/material'

export default function ActivationClient() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [status, setStatus] = useState<'activating' | 'success' | 'error'>('activating')
  const [message, setMessage] = useState('Activando ruleta...')

  useEffect(() => {
    const activateToken = async () => {
      const token = searchParams?.get('tkn') // Cambiado de 'token' a 'tkn' para coincidir con el QR
      console.log('Token recibido:', token)

      if (!token) {
        setStatus('error')
        setMessage('Token no proporcionado')
        return
      }

      try {
        const response = await fetch('/api/token/use', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ token }),
        })

        const data = await response.json()
        console.log('Respuesta del servidor:', data)

        if (response.ok && data.success) {
          setStatus('success')
          setMessage('¡Ruleta activada!')
          // Cerramos la ventana/pestaña después de un breve momento
          setTimeout(() => {
            if (typeof window !== 'undefined') {
              window.close()
            }
          }, 1500)
        } else {
          setStatus('error')
          setMessage(data.error || 'Error al activar la ruleta')
        }
      } catch (error) {
        console.error('Error activating token:', error)
        setStatus('error')
        setMessage('Error de conexión')
      }
    }

    activateToken()
  }, [searchParams])

  const handleBack = () => {
    router.push('/')
  }

  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      minHeight="100vh"
      bgcolor="black"
      color="white"
      gap={2}
    >
      {status === 'activating' && <CircularProgress color="inherit" size={40} />}
      <Typography 
        variant="h6" 
        align="center"
        color={status === 'error' ? 'error' : 'inherit'}
        sx={{ mb: 2 }}
      >
        {message}
      </Typography>
      {status === 'error' && (
        <Button 
          variant="contained" 
          color="primary"
          onClick={handleBack}
          sx={{ mt: 2 }}
        >
          Volver al inicio
        </Button>
      )}
    </Box>
  )
} 