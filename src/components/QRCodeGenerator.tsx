'use client'

import { useState, useEffect } from 'react'
import { Box, TextField, Button, Typography, Fade, useTheme, useMediaQuery } from '@mui/material'
import QRCode from 'react-qr-code'
import RouletteWheel from './RouletteWheel'

export default function QRCodeGenerator() {
  const [amount, setAmount] = useState('')
  const [qrValue, setQrValue] = useState('')
  const [error, setError] = useState('')
  const [token, setToken] = useState('')
  const [showRoulette, setShowRoulette] = useState(false)
  const [isQRUsed, setIsQRUsed] = useState(false)
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  // Verificar periódicamente si el token ha sido usado
  useEffect(() => {
    let intervalId: NodeJS.Timeout

    const checkToken = async () => {
      if (!token || isQRUsed) return

      try {
        const response = await fetch(`/api/token/verify?token=${token}`)
        const data = await response.json()
        
        if (data.used) {
          console.log('Token usado detectado, activando ruleta...')
          setIsQRUsed(true)
          // Esperamos un momento antes de mostrar la ruleta
          setTimeout(() => {
            setShowRoulette(true)
            // Limpiamos el QR después de mostrar la ruleta
            setQrValue('')
          }, 1000)
          
          // Limpiamos el intervalo una vez que el token ha sido usado
          if (intervalId) {
            clearInterval(intervalId)
          }
        }
      } catch (err) {
        console.error('Error checking token status:', err)
      }
    }

    // Verificamos inmediatamente al montar el componente
    checkToken()

    // Configuramos la verificación periódica cada 1 segundo
    intervalId = setInterval(checkToken, 1000)

    return () => {
      if (intervalId) {
        clearInterval(intervalId)
      }
    }
  }, [token, isQRUsed])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setQrValue('')
    setToken('')
    setShowRoulette(false)
    setIsQRUsed(false)

    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      setError('Por favor ingrese un monto válido')
      return
    }

    try {
      const response = await fetch('/api/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ amount: Number(amount) }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Error al generar el token')
      }

      setToken(data.token)
      // Generamos una URL que activará la ruleta cuando se escanee
      const currentUrl = window.location.origin
      const activationUrl = `${currentUrl}/activar?token=${data.token}`
      setQrValue(activationUrl)
    } catch (err) {
      setError('Error al generar el código QR')
      console.error(err)
    }
  }

  const handleReset = () => {
    setAmount('')
    setQrValue('')
    setToken('')
    setShowRoulette(false)
    setIsQRUsed(false)
  }

  const qrSize = isMobile ? Math.min(window.innerWidth - 64, 300) : 300

  return (
    <Box sx={{ 
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      py: 4,
      px: 2
    }}>
      <Fade in={!showRoulette} timeout={500}>
        <Box sx={{ 
          width: '100%',
          maxWidth: 600,
          mx: 'auto',
          display: !showRoulette ? 'flex' : 'none',
          flexDirection: 'column',
          alignItems: 'center'
        }}>
          <Typography variant="h4" component="h1" gutterBottom align="center" sx={{ mb: 4 }}>
            BlackStone - Generador QR
          </Typography>
          
          <Box component="form" onSubmit={handleSubmit} sx={{ 
            mt: 3,
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center'
          }}>
            <TextField
              fullWidth
              label="Monto en Guaraníes"
              variant="outlined"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              type="number"
              error={!!error}
              helperText={error}
              sx={{ mb: 2 }}
              inputProps={{
                min: 0,
                step: 1000,
              }}
            />
            
            <Button
              type="submit"
              variant="contained"
              color="primary"
              fullWidth
              sx={{ mb: 3 }}
              disabled={showRoulette}
            >
              Generar QR
            </Button>

            {qrValue && (
              <Fade in={true}>
                <Box sx={{ 
                  mt: 3, 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center',
                  bgcolor: 'white',
                  p: 4,
                  borderRadius: 2,
                  boxShadow: 3
                }}>
                  <Box sx={{ 
                    p: 2,
                    bgcolor: 'white',
                    borderRadius: 1,
                    width: qrSize,
                    height: qrSize,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <QRCode 
                      value={qrValue} 
                      size={qrSize - 32}
                      level="H"
                      fgColor="#000000"
                      bgColor="#ffffff"
                    />
                  </Box>
                  <Typography variant="body1" sx={{ mt: 3, textAlign: 'center', fontWeight: 'medium' }}>
                    Escanee el código QR para activar la ruleta
                  </Typography>
                  {isQRUsed && (
                    <Typography variant="body1" color="primary" sx={{ mt: 2, fontWeight: 'bold' }}>
                      ¡Código QR escaneado! Preparando ruleta...
                    </Typography>
                  )}
                </Box>
              </Fade>
            )}
          </Box>
        </Box>
      </Fade>

      <Fade in={showRoulette} timeout={500}>
        <Box sx={{ 
          width: '100%',
          display: showRoulette ? 'block' : 'none'
        }}>
          <RouletteWheel 
            onReset={handleReset}
          />
        </Box>
      </Fade>
    </Box>
  )
} 