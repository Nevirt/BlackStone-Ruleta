'use client'

import { useState, useEffect } from 'react'
import { Box, TextField, Button, Typography, Fade } from '@mui/material'
import QRCode from 'react-qr-code'
import RouletteWheel from './RouletteWheel'

export default function QRCodeGenerator() {
  const [amount, setAmount] = useState('')
  const [qrValue, setQrValue] = useState('')
  const [error, setError] = useState('')
  const [token, setToken] = useState('')
  const [showRoulette, setShowRoulette] = useState(false)
  const [isQRUsed, setIsQRUsed] = useState(false)

  // Verificar periódicamente si el token ha sido usado
  useEffect(() => {
    let intervalId: NodeJS.Timeout

    if (token && !isQRUsed) {
      intervalId = setInterval(async () => {
        try {
          const response = await fetch(`/api/token/verify?token=${token}`)
          const data = await response.json()
          
          if (data.used) {
            setIsQRUsed(true)
            // Esperar un momento antes de mostrar la ruleta
            setTimeout(() => {
              setShowRoulette(true)
            }, 1500)
          }
        } catch (err) {
          console.error('Error checking token status:', err)
        }
      }, 2000) // Verificar cada 2 segundos
    }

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
      // Use a safe way to get the base URL that works in both client and server
      const baseUrl = typeof window !== 'undefined' 
        ? window.location.origin 
        : process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
      const qrUrl = `${baseUrl}/ruleta?tkn=${data.token}`
      setQrValue(qrUrl)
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

  return (
    <Box sx={{ 
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      py: 4
    }}>
      <Fade in={!showRoulette} timeout={500}>
        <Box sx={{ 
          width: '100%',
          maxWidth: 600,
          mx: 'auto',
          display: !showRoulette ? 'block' : 'none'
        }}>
          <Typography variant="h4" component="h1" gutterBottom align="center">
            BlackStone - Generador QR
          </Typography>
          
          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3 }}>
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
                  bgcolor: 'background.paper',
                  p: 3,
                  borderRadius: 2,
                  boxShadow: 1
                }}>
                  <QRCode 
                    value={qrValue} 
                    size={256}
                    level="H"
                    fgColor="#000000"
                    bgColor="#ffffff"
                  />
                  <Typography variant="body2" sx={{ mt: 2 }}>
                    Escanee el código QR para acceder a la ruleta
                  </Typography>
                  {isQRUsed && (
                    <Typography variant="body2" color="primary" sx={{ mt: 1, fontWeight: 'bold' }}>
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