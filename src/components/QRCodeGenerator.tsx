'use client'

import { useState } from 'react'
import { Box, TextField, Button, Typography, Fade, useTheme, useMediaQuery } from '@mui/material'
import QRCode from 'react-qr-code'

export default function QRCodeGenerator() {
  const [amount, setAmount] = useState('')
  const [qrValue, setQrValue] = useState('')
  const [error, setError] = useState('')
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setQrValue('')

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
    } catch (err) {
      setError('Error al generar el código QR')
      console.error(err)
    }
  }

  const handleNewCode = () => {
    setAmount('')
    setQrValue('')
    setError('')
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
      <Box sx={{ 
        width: '100%',
        maxWidth: 600,
        mx: 'auto',
        display: 'flex',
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
                    level="L"
                    fgColor="#000000"
                    bgColor="#ffffff"
                  />
                </Box>
                <Typography variant="body1" sx={{ mt: 3, textAlign: 'center', fontWeight: 'medium' }}>
                  Escanee el código QR para jugar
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
      </Box>
    </Box>
  )
} 