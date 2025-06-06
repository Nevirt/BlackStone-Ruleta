'use client'

import { useState, useEffect, useRef } from 'react'
import { Box, TextField, Button, Typography, Fade, useTheme, useMediaQuery } from '@mui/material'
import QRCode from 'qrcode'

// Componente personalizado para QR con logo
interface QRCodeWithLogoProps {
  value: string
  size: number
  logoSize?: number
}

function QRCodeWithLogo({ value, size, logoSize = 60 }: QRCodeWithLogoProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const generateQRWithLogo = async () => {
      if (!canvasRef.current) return

      const canvas = canvasRef.current
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      try {
        // Generar QR code en canvas
        await QRCode.toCanvas(canvas, value, {
          width: size,
          margin: 2,
          color: {
            dark: '#000000',
            light: '#ffffff'
          },
          errorCorrectionLevel: 'H' // Nivel alto para soportar el logo en el centro
        })

        // Crear imagen del logo
        const logoImg = new Image()
        logoImg.crossOrigin = 'anonymous'
        
        logoImg.onload = () => {
          // Calcular posición del logo (centro del QR)
          const logoX = (size - logoSize) / 2
          const logoY = (size - logoSize) / 2

          // Crear fondo blanco circular para el logo
          const centerX = size / 2
          const centerY = size / 2
          const radius = logoSize / 2 + 8

          ctx.fillStyle = '#ffffff'
          ctx.beginPath()
          ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI)
          ctx.fill()

          // Agregar borde al círculo
          ctx.strokeStyle = '#000000'
          ctx.lineWidth = 2
          ctx.stroke()

          // Dibujar el logo en el centro
          ctx.drawImage(logoImg, logoX, logoY, logoSize, logoSize)
        }

        // Usar el logo como data URL inline SVG (el que subiste)
        logoImg.src = `data:image/svg+xml;base64,${btoa(
          `<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
            <g fill="#000000">
              <!-- Primera montaña (izquierda) -->
              <polygon points="0,120 50,20 100,120" />
              <!-- Línea blanca en la primera montaña -->
              <polygon points="45,35 55,35 50,25" fill="#ffffff"/>
              
              <!-- Segunda montaña (centro-izquierda) -->
              <polygon points="60,120 110,15 160,120" />
              <!-- Líneas blancas en la segunda montaña -->
              <polygon points="100,25 120,25 110,10" fill="#ffffff"/>
              <polygon points="95,40 105,40 100,30" fill="#ffffff"/>
              
              <!-- Tercera montaña (derecha) -->
              <polygon points="120,120 170,25 200,120" />
              <!-- Línea blanca en la tercera montaña -->
              <polygon points="165,40 175,40 170,30" fill="#ffffff"/>
              
              <!-- Montañas internas (contornos blancos) -->
              <polygon points="80,120 110,60 130,120" fill="none" stroke="#ffffff" stroke-width="2"/>
              <polygon points="100,120 120,80 140,120" fill="none" stroke="#ffffff" stroke-width="2"/>
            </g>
          </svg>`
        )}`

      } catch (error) {
        console.error('Error generating QR code:', error)
      }
    }

    generateQRWithLogo()
  }, [value, size, logoSize])

  return <canvas ref={canvasRef} style={{ display: 'block' }} />
}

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
        const response = await fetch(`/api/token/verify?token=${token}`)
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
              width: qrSize + 32,
              height: qrSize + 32,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative'
            }}>
              <Box sx={{
                opacity: isScanned ? 0.3 : 1,
                transition: 'opacity 0.3s ease'
              }}>
                <QRCodeWithLogo 
                  value={qrValue} 
                  size={qrSize}
                  logoSize={Math.round(qrSize * 0.2)} // Logo será 20% del tamaño del QR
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
            <Typography variant="body2" sx={{ mt: 1, textAlign: 'center', color: 'text.secondary' }}>
              Monto: {new Intl.NumberFormat('es-PY').format(Number(amount))} Gs.
            </Typography>
            <Button
              variant="outlined"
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