'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Box, Typography, CircularProgress } from '@mui/material'

export default function ActivationClient() {
  const searchParams = useSearchParams()
  const [status, setStatus] = useState<'activating' | 'success' | 'error'>('activating')
  const [message, setMessage] = useState('Activando ruleta...')

  useEffect(() => {
    const activateToken = async () => {
      const token = searchParams.get('token')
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

        if (response.ok) {
          setStatus('success')
          setMessage('¡Ruleta activada!')
          // Cerramos la ventana/pestaña después de un breve momento
          setTimeout(() => {
            window.close()
          }, 1500)
        } else {
          const data = await response.json()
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