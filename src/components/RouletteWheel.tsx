'use client'

import { useState, useEffect, useCallback } from 'react'
import { Box, Typography, Fade, keyframes } from '@mui/material'
import { Wheel } from 'react-custom-roulette'
import { useSearchParams } from 'next/navigation'
import jwt from 'jsonwebtoken'

// Keyframes para animaciones
const pulseAnimation = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.1); }
  100% { transform: scale(1); }
`

const glowAnimation = keyframes`
  0% { text-shadow: 0 0 5px rgba(255,255,255,0.5); }
  50% { text-shadow: 0 0 20px rgba(255,255,255,0.8), 0 0 30px rgba(255,255,255,0.6); }
  100% { text-shadow: 0 0 5px rgba(255,255,255,0.5); }
`

const slideUpAnimation = keyframes`
  0% { transform: translateY(20px); opacity: 0; }
  100% { transform: translateY(0); opacity: 1; }
`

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
  const [prizeNumber, setPrizeNumber] = useState(0)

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

  const launchConfetti = () => {
    if (typeof window === 'undefined') return; // Evita errores en el SSR

    import('canvas-confetti').then((module) => {
      const confetti = module.default;

      const duration = 3000;
      const animationEnd = Date.now() + duration;
      const defaults = {
        startVelocity: 30,
        spread: 360,
        ticks: 60,
        zIndex: 0,
        colors: ['#ffffff', '#d1d1d1', '#a9a9a9'],
      };

      const randomInRange = (min: number, max: number) => {
        return Math.random() * (max - min) + min;
      };

      const interval = setInterval(() => {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);

        confetti({
          ...defaults,
          particleCount: Math.floor(particleCount),
          origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
        });

        confetti({
          ...defaults,
          particleCount: Math.floor(particleCount),
          origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
        });
      }, 250);
    });
  };

  const handleStopSpinning = () => {
    const multiplier = MULTIPLIERS[prizeNumber]
    const won = amount * multiplier
    setWinningAmount(won)
    setIsSpinning(false)
    launchConfetti()
  }

  const spinWheel = () => {
    if (isSpinning) return

    const randomSegment = Math.floor(Math.random() * SEGMENTS)
    setPrizeNumber(randomSegment)
    setIsSpinning(true)
  }

  const data = MULTIPLIERS.map((multiplier, index) => ({
    option: `${(multiplier * 100).toFixed(0)}%`,
    style: {
      backgroundColor: COLORS[index % COLORS.length],
      textColor: '#e0e0e0',
      fontFamily: 'Montserrat, sans-serif',
      fontWeight: 600,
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
        <Typography
          variant="h6"
          textAlign="center"
          px={2}
          sx={{ animation: `${glowAnimation} 2s ease-in-out infinite` }}
        >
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
        color: 'white',
        overflow: 'hidden'
      }}
    >
      {showCountdown ? (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 3,
            animation: `${slideUpAnimation} 0.5s ease-out`
          }}
        >
          <Typography
            variant="h3"
            gutterBottom
            sx={{
              fontWeight: 'bold',
              background: 'linear-gradient(45deg, #FFF 30%, #AAA 90%)',
              backgroundClip: 'text',
              textFillColor: 'transparent',
              textAlign: 'center',
              animation: `${glowAnimation} 2s ease-in-out infinite`
            }}
          >
            ¿LISTO?
          </Typography>
          <Typography
            variant="h1"
            sx={{
              fontSize: { xs: '8rem', sm: '12rem' },
              fontWeight: 'bold',
              color: countdown > 3 ? '#4CAF50' : countdown > 2 ? '#FFC107' : countdown > 1 ? '#FF9800' : '#F44336',
              animation: `${pulseAnimation} 1s ease-in-out infinite`,
              textShadow: '0 0 20px rgba(255,255,255,0.5)',
              transition: 'color 0.3s ease'
            }}
          >
            {countdown}
          </Typography>
        </Box>
      ) : (
        <Fade in={true} timeout={800}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 4,
              animation: `${slideUpAnimation} 0.8s ease-out`
            }}
          >
            {!winningAmount && (
              <Typography
                variant="h4"
                gutterBottom
                textAlign="center"
                sx={{
                  fontWeight: 'bold',
                  background: 'linear-gradient(45deg, #FFF 30%, #AAA 90%)',
                  backgroundClip: 'text',
                  textFillColor: 'transparent',
                  animation: `${glowAnimation} 2s ease-in-out infinite`,
                  mb: 4
                }}
              >
                ¡GIRANDO POR {new Intl.NumberFormat('es-PY').format(amount)} GS.!
              </Typography>
            )}

            <Box
              sx={{
                width: '100%',
                maxWidth: 400,
                aspectRatio: '1',
                position: 'relative',
                filter: 'drop-shadow(0 0 20px rgba(255,255,255,0.15))'
              }}
            >
              <Wheel
                mustStartSpinning={isSpinning}
                prizeNumber={prizeNumber}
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
                spinDuration={0.8}
                onStopSpinning={handleStopSpinning}
              />
            </Box>

            {winningAmount && !isSpinning && (
              <Box
                sx={{
                  textAlign: 'center',
                  mt: 4,
                  animation: `${slideUpAnimation} 0.8s ease-out`
                }}
              >
                <Typography
                  variant="h3"
                  gutterBottom
                  sx={{
                    fontWeight: 'bold',
                    background: 'linear-gradient(45deg, #4CAF50 30%, #81C784 90%)',
                    backgroundClip: 'text',
                    textFillColor: 'transparent',
                    animation: `${glowAnimation} 2s ease-in-out infinite`
                  }}
                >
                  ¡FELICIDADES!
                </Typography>
                <Typography
                  variant="h4"
                  sx={{
                    color: '#4CAF50',
                    fontWeight: 'bold',
                    textShadow: '0 0 10px rgba(76,175,80,0.5)'
                  }}
                >
                  GANASTE
                </Typography>
                <Typography
                  variant="h3"
                  sx={{
                    mt: 2,
                    fontWeight: 'bold',
                    color: '#81C784',
                    textShadow: '0 0 15px rgba(129,199,132,0.6)'
                  }}
                >
                  {new Intl.NumberFormat('es-PY').format(winningAmount)} GS.
                </Typography>
              </Box>
            )}
          </Box>
        </Fade>
      )}
    </Box>
  )
} 