'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Box, Typography, CircularProgress } from '@mui/material'

export default function ActivationClient() {
  const searchParams = useSearchParams()
  const [status, setStatus] = useState<'activating' | 'success' | 'error'>('activating')
  const [message, setMessage] = useState('Activando ruleta...')

  useEffect(() => {
    let mounted = true

    const activateToken = async () => {
      const token = searchParams?.get('token')
      if (!token) {
        if (mounted) {
          setStatus('error')
          setMessage('Token no proporcionado')
        }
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

        if (!mounted) return

        if (response.ok) {
          setStatus('success')
          setMessage('¡Ruleta activada!')
          // Cerramos la ventana/pestaña después de un breve momento
          setTimeout(() => {
            if (mounted && typeof window !== 'undefined') {
              window.close()
            }
          }, 1500)
        } else {
          const data = await response.json()
          setStatus('error')
          setMessage(data.error || 'Error al activar la ruleta')
        }
      } catch (error) {
        if (mounted) {
          console.error('Error activating token:', error)
          setStatus('error')
          setMessage('Error de conexión')
        }
      }
    }

    activateToken()

    return () => {
      mounted = false
    }
  }, [searchParams])

  // Verificamos que estamos en el cliente
  if (typeof window === 'undefined') {
    return null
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
      >
        {message}
      </Typography>
    </Box>
  )
} 