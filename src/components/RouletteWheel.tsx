'use client'

import { useState, useEffect, useCallback } from 'react'
import { Box, Typography, Fade, keyframes } from '@mui/material'
import { Wheel } from 'react-custom-roulette'
import { useSearchParams } from 'next/navigation'
import jwt from 'jsonwebtoken'
import dynamic from 'next/dynamic'

// Importamos Confetti de forma dinámica para evitar problemas de SSR
const Confetti = dynamic(() => import('react-confetti'), {
  ssr: false
})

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

// Definimos la animación de rotación simple
const rotateAnimation = keyframes`
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(var(--final-rotation));
  }
`

const moveUpAnimation = keyframes`
  0% {
    transform: translateY(0);
  }
  100% {
    transform: translateY(-15vh);
  }
`

const shineAnimation = keyframes`
  0% {
    background-position: -100% 50%;
  }
  100% {
    background-position: 200% 50%;
  }
`

const pulseGlow = keyframes`
  0%, 100% {
    text-shadow: 0 0 15px rgba(255,215,0,0.5);
  }
  50% {
    text-shadow: 0 0 30px rgba(255,215,0,0.8), 0 0 60px rgba(255,215,0,0.4);
  }
`

const bounceAnimation = keyframes`
  0%, 20%, 50%, 80%, 100% {
    transform: translateY(0);
  }
  40% {
    transform: translateY(-10px);
  }
  60% {
    transform: translateY(-5px);
  }
`

export default function RouletteWheel() {
  const searchParams = useSearchParams()
  const [isSpinning, setIsSpinning] = useState(false)
  const [winningAmount, setWinningAmount] = useState<number | null>(null)
  const [showCountdown, setShowCountdown] = useState(true)
  const [countdown, setCountdown] = useState(5)
  const [amount, setAmount] = useState<number>(0)
  const [error, setError] = useState<string | null>(null)
  const [tokenVerified, setTokenVerified] = useState(false)
  const [finalRotation, setFinalRotation] = useState(0)
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
    height: typeof window !== 'undefined' ? window.innerHeight : 0
  })

  // Actualizar tamaño de ventana para el confeti
  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight
      })
    }

    window.addEventListener('resize', handleResize)
    handleResize()

    return () => window.removeEventListener('resize', handleResize)
  }, [])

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

    // Calculamos el segmento ganador de forma aleatoria
    const randomSegment = Math.floor(Math.random() * SEGMENTS)
    
    setIsSpinning(true)

    // Calculamos la rotación final
    const spins = 5 // Número de vueltas completas
    const segmentAngle = 360 / SEGMENTS
    const finalAngle = (spins * 360) + (randomSegment * segmentAngle)
    setFinalRotation(finalAngle)

    setTimeout(() => {
      const multiplier = MULTIPLIERS[SEGMENTS - 1 - randomSegment]
      const finalAmount = amount * multiplier
      setWinningAmount(finalAmount)
      setIsSpinning(false)
    }, 4500)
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
        color: 'white',
        overflow: 'hidden'
      }}
    >
      {winningAmount && !isSpinning && (
        <Confetti
          width={windowSize.width}
          height={windowSize.height}
          numberOfPieces={200}
          recycle={false}
          colors={['#FFD700', '#FFA500', '#FF4500', '#FF6B6B', '#4CAF50']}
        />
      )}

      {showCountdown ? (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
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
              animation: `${glowAnimation} 2s ease-in-out infinite`,
              px: 2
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
              justifyContent: 'center',
              minHeight: '100vh',
              width: '100%',
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              gap: 4
            }}
          >
            {!winningAmount && (
              <Typography
                variant="h4"
                gutterBottom
                sx={{
                  fontWeight: 'bold',
                  background: 'linear-gradient(45deg, #FFF 30%, #AAA 90%)',
                  backgroundClip: 'text',
                  textFillColor: 'transparent',
                  textAlign: 'center',
                  animation: `${glowAnimation} 2s ease-in-out infinite`,
                  px: 2,
                  position: 'absolute',
                  top: '10%',
                  width: '100%'
                }}
              >
                ¡GIRANDO POR {new Intl.NumberFormat('es-PY').format(amount)} GS.!
              </Typography>
            )}
            
            <Box
              sx={{
                width: '90%',
                maxWidth: 400,
                aspectRatio: '1',
                position: 'relative',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                animation: winningAmount && !isSpinning
                  ? `${moveUpAnimation} 1s cubic-bezier(0.4, 0, 0.2, 1) forwards`
                  : 'none',
                transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)'
              }}
            >
              {/* Puntero dorado */}
              <Box
                sx={{
                  position: 'absolute',
                  bottom: -10,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: 0,
                  height: 0,
                  borderLeft: '15px solid transparent',
                  borderRight: '15px solid transparent',
                  borderTop: '30px solid #FFD700',
                  filter: 'drop-shadow(0 0 5px rgba(255, 215, 0, 0.5))',
                  zIndex: 2
                }}
              />

              {/* Contenedor de la ruleta */}
              <Box
                sx={{
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  position: 'relative',
                  '--final-rotation': `${finalRotation}deg`,
                  animation: isSpinning 
                    ? `${rotateAnimation} 4.5s cubic-bezier(0.25, 0.1, 0.25, 1)` 
                    : 'none',
                  transform: `rotate(${isSpinning ? 0 : finalRotation}deg)`,
                  transformOrigin: 'center'
                }}
              >
                <Wheel
                  mustStartSpinning={false}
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
                  pointerProps={{
                    style: {
                      display: 'none'
                    }
                  }}
                />
              </Box>
            </Box>

            {winningAmount && !isSpinning && (
              <Box 
                sx={{ 
                  textAlign: 'center',
                  position: 'absolute',
                  bottom: '15%',
                  width: '100%',
                  px: 2,
                  animation: `${slideUpAnimation} 0.8s ease-out`
                }}
              >
                <Typography 
                  variant="h2" 
                  gutterBottom
                  sx={{
                    fontWeight: 900,
                    background: 'linear-gradient(90deg, #FFD700, #FFA500, #FF4500, #FFD700)',
                    backgroundSize: '300% 100%',
                    backgroundClip: 'text',
                    textFillColor: 'transparent',
                    animation: `${shineAnimation} 3s linear infinite`,
                    letterSpacing: '2px',
                    mb: 2,
                    transform: 'scale(1.1)',
                    display: 'inline-block',
                    animationName: `${bounceAnimation}`,
                    animationDuration: '2s',
                    animationIterationCount: 'infinite'
                  }}
                >
                  ¡FELICIDADES!
                </Typography>

                <Box sx={{ position: 'relative', mb: 3 }}>
                  <Typography 
                    variant="h3" 
                    sx={{
                      fontWeight: 'bold',
                      color: '#FFD700',
                      textTransform: 'uppercase',
                      letterSpacing: '4px',
                      animation: `${pulseGlow} 2s ease-in-out infinite`,
                      textAlign: 'center',
                      position: 'relative',
                      zIndex: 1,
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: '120%',
                        height: '120%',
                        background: 'radial-gradient(circle, rgba(255,215,0,0.2) 0%, transparent 70%)',
                        zIndex: -1,
                        animation: `${pulseGlow} 2s ease-in-out infinite`,
                        filter: 'blur(8px)'
                      }
                    }}
                  >
                    ¡GANASTE!
                  </Typography>
                </Box>

                <Typography 
                  variant="h2" 
                  sx={{
                    fontWeight: 900,
                    background: 'linear-gradient(45deg, #4CAF50 30%, #81C784 90%)',
                    backgroundClip: 'text',
                    textFillColor: 'transparent',
                    position: 'relative',
                    display: 'inline-block',
                    p: 2,
                    borderRadius: '15px',
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      background: 'linear-gradient(45deg, rgba(76,175,80,0.2), rgba(129,199,132,0.2))',
                      borderRadius: '15px',
                      filter: 'blur(10px)',
                      animation: `${pulseGlow} 2s ease-in-out infinite`,
                      zIndex: -1
                    }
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