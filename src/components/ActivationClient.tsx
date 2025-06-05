'use client'

import { useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Box, Typography, CircularProgress, Button } from '@mui/material'

export default function ActivationClient() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [status, setStatus] = useState<'activating' | 'success' | 'error'>('activating')
  const [message, setMessage] = useState('Activando ruleta...')

  useEffect(() => {
    const activateToken = async () => {
      // Obtener el token de la URL
      const params = new URLSearchParams(window.location.search)
      const token = params.get('tkn')
      
      console.log('Activando con token:', token)
      console.log('URL actual:', window.location.href)
      console.log('Parámetros de búsqueda:', Object.fromEntries(params.entries()))

      if (!token) {
        console.error('No se encontró token en la URL')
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
          console.error('Error en la respuesta del servidor:', data)
          setStatus('error')
          setMessage(data.error || 'Error al activar la ruleta')
        }
      } catch (error) {
        console.error('Error al activar token:', error)
        setStatus('error')
        setMessage('Error de conexión')
      }
    }

    // Ejecutar solo una vez al montar el componente
    activateToken()
  }, []) // Eliminamos searchParams de las dependencias para evitar múltiples llamadas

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
            onClick={handleBack}
          >
            Volver al inicio
          </Button>
        </>
      )}
    </Box>
  )
} 