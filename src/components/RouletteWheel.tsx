'use client'

import { useState, useEffect, useCallback } from 'react'
import { Box, Typography, Button, Fade } from '@mui/material'
import { Wheel } from 'react-custom-roulette'
import { useSearchParams } from 'next/navigation'
import jwt from 'jsonwebtoken'
import { useRouter } from 'next/navigation'

interface RouletteData {
  option: string
  style: {
    backgroundColor: string
    textColor: string
  }
}

interface RouletteWheelProps {
  amount?: number
  onReset?: () => void
}

function generatePrizes(amount: number): RouletteData[] {
  const basePrizes = [
    { percent: 5, color: '#000000' },
    { percent: 10, color: '#1a1a1a' },
    { percent: 15, color: '#333333' },
    { percent: 20, color: '#4d4d4d' },
    { percent: 25, color: '#666666' },
    { percent: 30, color: '#808080' },
    { percent: 35, color: '#999999' },
    { percent: 40, color: '#b3b3b3' },
    { percent: 45, color: '#cccccc' },
    { percent: 50, color: '#e6e6e6' },
  ]

  return basePrizes.map(({ percent, color }) => ({
    option: `${percent}% (${new Intl.NumberFormat('es-PY').format(amount * (percent / 100))} Gs)`,
    style: {
      backgroundColor: color,
      textColor: percent > 25 ? '#000000' : '#ffffff',
    },
  }))
}

interface TokenData {
  amount: number
}

const SEGMENTS = 10
const COLORS = ['black', 'white']
const MULTIPLIERS = [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5]

export default function RouletteWheel({ onReset }: RouletteWheelProps) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [isSpinning, setIsSpinning] = useState(false)
  const [rotation, setRotation] = useState(0)
  const [winningAmount, setWinningAmount] = useState<number | null>(null)
  const [showCountdown, setShowCountdown] = useState(true)
  const [countdown, setCountdown] = useState(5)
  const [amount, setAmount] = useState<number>(0)
  const [error, setError] = useState<string | null>(null)
  const [tokenVerified, setTokenVerified] = useState(false)

  const verifyToken = useCallback(async (token: string) => {
    try {
      console.log('Verificando token:', token)
      const response = await fetch(`/api/token/verify?token=${token}`)
      const data = await response.json()
      
      console.log('Respuesta de verificación:', data)
      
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
      console.log('Marcando token como usado:', token)
      const response = await fetch('/api/token/use', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token }),
      })
      
      const data = await response.json()
      console.log('Respuesta al marcar token:', data)
      
      if (!response.ok) {
        console.error('Error al marcar token como usado:', data)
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
    console.log('Token en URL:', token)
    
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
    
    setRotation(targetRotation)

    setTimeout(() => {
      setIsSpinning(false)
      const multiplier = MULTIPLIERS[randomSegment]
      setWinningAmount(amount * multiplier)
    }, 3000)
  }

  const resetGame = () => {
    if (onReset) {
      onReset()
    }
    router.push('/')
  }

  const getCountdownColor = () => {
    if (countdown > 3) return 'white'
    if (countdown > 2) return 'yellow'
    if (countdown > 1) return 'orange'
    return 'red'
  }

  if (error) {
    return (
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        minHeight="100vh"
        bgcolor="black"
        color="white"
      >
        <Typography variant="h4" component="h1" gutterBottom>
          Error
        </Typography>
        <Typography variant="body1" gutterBottom>
          {error}
        </Typography>
        <Button
          variant="contained"
          onClick={resetGame}
          sx={{
            mt: 2,
            bgcolor: 'white',
            color: 'black',
            '&:hover': {
              bgcolor: 'grey.300',
            },
          }}
        >
          Volver al inicio
        </Button>
      </Box>
    )
  }

  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      minHeight="100vh"
      bgcolor="black"
      position="relative"
    >
      {showCountdown ? (
        <Box
          position="absolute"
          top={0}
          left={0}
          right={0}
          bottom={0}
          display="flex"
          alignItems="center"
          justifyContent="center"
          bgcolor="rgba(0, 0, 0, 0.9)"
          zIndex={1000}
        >
          <Typography
            variant="h1"
            component="div"
            sx={{
              fontSize: '15rem',
              color: getCountdownColor(),
              transition: 'color 0.5s ease',
            }}
          >
            {countdown}
          </Typography>
        </Box>
      ) : (
        <>
          <Box
            width={300}
            height={300}
            position="relative"
            mb={4}
            sx={{
              transition: 'transform 3s cubic-bezier(0.4, 0, 0.2, 1)',
              transform: `rotate(${rotation}deg)`,
            }}
          >
            {Array.from({ length: SEGMENTS }).map((_, i) => (
              <Box
                key={i}
                position="absolute"
                width="100%"
                height="100%"
                sx={{
                  transform: `rotate(${i * (360 / SEGMENTS)}deg)`,
                  transformOrigin: '50% 50%',
                  clipPath: 'polygon(50% 50%, 50% 0%, 100% 0%, 100% 100%)',
                  bgcolor: COLORS[i % COLORS.length],
                }}
              />
            ))}
            <Box
              position="absolute"
              top="50%"
              left="50%"
              width={20}
              height={20}
              sx={{
                transform: 'translate(-50%, -50%)',
                bgcolor: 'red',
                borderRadius: '50%',
              }}
            />
          </Box>

          {winningAmount !== null && (
            <Box textAlign="center">
              <Typography variant="h4" component="div" color="white" gutterBottom>
                ¡Felicitaciones!
              </Typography>
              <Typography variant="h5" component="div" color="white" gutterBottom>
                Has ganado: ₲{winningAmount.toLocaleString()}
              </Typography>
              <Button
                variant="contained"
                onClick={resetGame}
                sx={{
                  mt: 2,
                  bgcolor: 'white',
                  color: 'black',
                  '&:hover': {
                    bgcolor: 'grey.300',
                  },
                }}
              >
                Volver al inicio
              </Button>
            </Box>
          )}
        </>
      )}
    </Box>
  )
} 