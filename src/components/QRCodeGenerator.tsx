'use client'

import { useState, useEffect } from 'react'
import { Box, TextField, Button, Typography, Fade, useTheme, useMediaQuery } from '@mui/material'
import QRCode from 'react-qr-code'

export default function QRCodeGenerator() {
  const [amount, setAmount] = useState('')
  const [qrValue, setQrValue] = useState('')
  const [error, setError] = useState('')
  const [isScanned, setIsScanned] = useState(false)
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsScanned(false)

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

      const currentUrl = typeof window !== 'undefined' ? window.location.origin : ''
      const activationUrl = `${currentUrl}/ruleta?tkn=${encodeURIComponent(data.token)}`
      setQrValue(activationUrl)

      // Iniciar verificación del token
      checkTokenStatus(data.token)
    } catch (err) {
      setError('Error al generar el código QR')
      console.error(err)
    }
  }

  const checkTokenStatus = async (token: string) => {
    const intervalId = setInterval(async () => {
      try {
        const response = await fetch(`/api/token/check-latest?token=${token}`)
        const data = await response.json()
        
        if (data.used) {
          setIsScanned(true)
          clearInterval(intervalId)
        }
      } catch (err) {
        console.error('Error checking token status:', err)
      }
    }, 1000)

    // Limpiar intervalo cuando el componente se desmonte
    return () => clearInterval(intervalId)
  }

  const handleNewCode = () => {
    setAmount('')
    setQrValue('')
    setError('')
    setIsScanned(false)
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
      <Fade in={!qrValue} timeout={500}>
        <Box sx={{ 
          width: '100%',
          maxWidth: 600,
          mx: 'auto',
          display: qrValue ? 'none' : 'flex',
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
            >
              Generar QR
            </Button>
          </Box>
        </Box>
      </Fade>

      {qrValue && (
        <Fade in={true} timeout={500}>
          <Box sx={{ 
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
              justifyContent: 'center',
              position: 'relative'
            }}>
              <Box sx={{
                opacity: isScanned ? 0.3 : 1,
                transition: 'opacity 0.3s ease'
              }}>
                <QRCode 
                  value={qrValue} 
                  size={qrSize - 32}
                  level="L"
                  fgColor="#000000"
                  bgColor="#ffffff"
                />
              </Box>
              {isScanned && (
                <Typography
                  variant="h6"
                  sx={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    color: 'success.main',
                    textAlign: 'center',
                    fontWeight: 'bold',
                    textShadow: '0 0 10px rgba(255,255,255,0.8)',
                    zIndex: 1
                  }}
                >
                  ¡Código escaneado!
                </Typography>
              )}
            </Box>
            <Typography variant="body1" sx={{ mt: 3, textAlign: 'center', fontWeight: 'medium' }}>
              {isScanned ? '¡Ruleta activada!' : 'Escanee el código QR para jugar'}
            </Typography>
            <Button
              variant="outlined"
              color="primary"
              onClick={handleNewCode}
              sx={{ mt: 3 }}
            >
              Generar Nuevo Código
            </Button>
          </Box>
        </Fade>
      )}
    </Box>
  )
} 