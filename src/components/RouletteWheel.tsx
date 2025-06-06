'use client'

import { useState, useEffect, useCallback } from 'react'
import { Box, Typography, Fade } from '@mui/material'
import { Wheel } from 'react-custom-roulette'
import { useSearchParams } from 'next/navigation'
import jwt from 'jsonwebtoken'

interface RouletteData {
  option: string
  style: {
    backgroundColor: string
    textColor: string
  }
}

interface TokenData {
  amount: number
}

const SEGMENTS = 10
const COLORS = ['#1a1a1a', '#333333'] // Colores más oscuros para mejor contraste
const MULTIPLIERS = [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5]

export default function RouletteWheel() {
  const searchParams = useSearchParams()
  const [isSpinning, setIsSpinning] = useState(false)
  const [winningAmount, setWinningAmount] = useState<number | null>(null)
  const [showCountdown, setShowCountdown] = useState(true)
  const [countdown, setCountdown] = useState(5)
  const [amount, setAmount] = useState<number>(0)
  const [error, setError] = useState<string | null>(null)
  const [tokenVerified, setTokenVerified] = useState(false)

  const verifyToken = useCallback(async (token: string) => {
    try {
      const response = await fetch(`/api/token/verify?token=${token}`)
      const data = await response.json()
      
      if (!data.valid) {
        setError('Token inválido o expirado')
        return false
      }
      
      if (data.used) {
        setError('Este código QR ya ha sido usado')
        return false
      }
      
      return true
    } catch (error) {
      console.error('Error verificando token:', error)
      setError('Error al verificar el token')
      return false
    }
  }, [])

  const markTokenAsUsed = useCallback(async (token: string) => {
    try {
      const response = await fetch('/api/token/use', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token }),
      })
      
      if (!response.ok) {
        console.error('Error al marcar token como usado')
        return false
      }
      
      return true
    } catch (error) {
      console.error('Error al marcar token como usado:', error)
      return false
    }
  }, [])

  useEffect(() => {
    const token = searchParams?.get('tkn')
    
    if (!token) {
      setError('No se proporcionó un token')
      return
    }

    const initializeGame = async () => {
      const isValid = await verifyToken(token)
      if (!isValid) return

      try {
        const decoded = jwt.decode(token) as TokenData
        if (decoded && decoded.amount) {
          setAmount(decoded.amount)
          setTokenVerified(true)
        } else {
          setError('Token inválido: no contiene monto')
        }
      } catch (error) {
        console.error('Error decodificando token:', error)
        setError('Error al decodificar el token')
      }
    }

    initializeGame()
  }, [searchParams, verifyToken])

  useEffect(() => {
    if (!tokenVerified) return

    if (showCountdown && countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1)
      }, 1000)
      return () => clearTimeout(timer)
    }

    if (showCountdown && countdown === 0) {
      const token = searchParams?.get('tkn')
      if (token) {
        markTokenAsUsed(token).then(success => {
          if (success) {
            setShowCountdown(false)
            spinWheel()
          } else {
            setError('Error al activar la ruleta')
          }
        })
      }
    }
  }, [countdown, showCountdown, searchParams, markTokenAsUsed, tokenVerified])

  const spinWheel = () => {
    if (isSpinning) return

    setIsSpinning(true)
    const spins = 5
    const randomSegment = Math.floor(Math.random() * SEGMENTS)
    const targetRotation = spins * 360 + (360 - (randomSegment * (360 / SEGMENTS)))
    
    setTimeout(() => {
      setIsSpinning(false)
      const multiplier = MULTIPLIERS[randomSegment]
      setWinningAmount(amount * multiplier)
    }, 3000)
  }

  const data = MULTIPLIERS.map((multiplier, index) => ({
    option: `${(multiplier * 100).toFixed(0)}%`,
    style: {
      backgroundColor: COLORS[index % COLORS.length],
      textColor: 'white',
    }
  }))

  if (error) {
    return (
      <Box
        display="flex"
        alignItems="center"
        justifyContent="center"
        minHeight="100vh"
        bgcolor="black"
        color="white"
      >
        <Typography variant="h6" textAlign="center" px={2}>
          {error}
        </Typography>
      </Box>
    )
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'black',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2,
        color: 'white'
      }}
    >
      {showCountdown ? (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 2
          }}
        >
          <Typography variant="h4" gutterBottom>
            La ruleta comenzará en
          </Typography>
          <Typography
            variant="h1"
            sx={{
              fontSize: '8rem',
              fontWeight: 'bold',
              color: countdown > 3 ? 'white' : countdown > 2 ? 'yellow' : countdown > 1 ? 'orange' : 'red'
            }}
          >
            {countdown}
          </Typography>
        </Box>
      ) : (
        <Fade in={true}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 4
            }}
          >
            {!winningAmount && (
              <Typography variant="h5" gutterBottom textAlign="center">
                ¡Girando por {new Intl.NumberFormat('es-PY').format(amount)} Gs.!
              </Typography>
            )}
            
            <Box
              sx={{
                width: '100%',
                maxWidth: 400,
                aspectRatio: '1',
                position: 'relative'
              }}
            >
              <Wheel
                mustStartSpinning={isSpinning}
                prizeNumber={0}
                data={data}
                backgroundColors={COLORS}
                textColors={['white']}
                outerBorderColor="#ccc"
                outerBorderWidth={2}
                innerBorderColor="#666"
                innerBorderWidth={1}
                innerRadius={0}
                radiusLineColor="#666"
                radiusLineWidth={1}
                fontSize={20}
                textDistance={85}
              />
            </Box>

            {winningAmount && (
              <Box sx={{ textAlign: 'center', mt: 4 }}>
                <Typography variant="h4" gutterBottom>
                  ¡Felicidades!
                </Typography>
                <Typography variant="h5" color="success.main">
                  Ganaste {new Intl.NumberFormat('es-PY').format(winningAmount)} Gs.
                </Typography>
              </Box>
            )}
          </Box>
        </Fade>
      )}
    </Box>
  )
} 