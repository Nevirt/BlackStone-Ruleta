'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Box, Typography, CircularProgress, Button } from '@mui/material'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Activando Ruleta - BlackStone',
  description: 'Activación de ruleta BlackStone',
}

export default function ActivarPage() {
  const searchParams = useSearchParams()
  const [status, setStatus] = useState<'activating' | 'success' | 'error'>('activating')
  const [message, setMessage] = useState('Activando ruleta...')

  useEffect(() => {
    const activateToken = async () => {
      const token = searchParams?.get('tkn')
      console.log('Token recibido:', token)

      if (!token) {
        setStatus('error')
        setMessage('No se proporcionó un token')
        return
      }

      try {
        console.log('Enviando solicitud al servidor...')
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
        console.error('Error al activar token:', error)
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
      p={3}
    >
      {status === 'activating' && (
        <>
          <CircularProgress color="inherit" size={40} />
          <Typography variant="h6" align="center">
            Activando ruleta...
          </Typography>
        </>
      )}
      
      {status === 'success' && (
        <Typography 
          variant="h6" 
          align="center"
          color="success.main"
        >
          {message}
        </Typography>
      )}
      
      {status === 'error' && (
        <>
          <Typography 
            variant="h6" 
            align="center"
            color="error"
            gutterBottom
          >
            Error
          </Typography>
          <Typography 
            variant="body1" 
            align="center"
            color="error"
            sx={{ mb: 2 }}
          >
            {message}
          </Typography>
          <Button 
            variant="contained" 
            color="primary"
            onClick={() => window.close()}
          >
            Cerrar ventana
          </Button>
        </>
      )}
    </Box>
  )
} 