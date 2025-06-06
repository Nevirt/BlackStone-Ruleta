'use client'

import { useState, useEffect, useCallback } from 'react'
import { Box, Typography, Fade, keyframes } from '@mui/material'
import { Wheel } from 'react-custom-roulette'
import { useSearchParams } from 'next/navigation'
import jwt from 'jsonwebtoken'
import dynamic from 'next/dynamic'

// Para que no rompa en SSR:
const Confetti = dynamic(() => import('react-confetti'), { ssr: false })

// ---------- ANIMACIONES ----------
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

const moveUpAnimation = keyframes`
 0% { transform: translateY(0); }
 100% { transform: translateY(-15vh); }
`

// ---------- CONSTANTES ----------
const COLORS = ['#1a1a1a', '#333333']
const MULTIPLIERS = [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5]

// Filtramos y validamos los multiplicadores
const validMultipliers = MULTIPLIERS.filter((m) => 
  typeof m === 'number' && 
  !isNaN(m) && 
  isFinite(m) && 
  m > 0
)

// Crear datos de la ruleta con validación
const createWheelData = () => {
  return validMultipliers.map((multiplier, index) => ({
    option: `${Math.round(multiplier * 100)}%`,
    style: {
      backgroundColor: COLORS[index % COLORS.length],
      textColor: 'white',
    }
  }))
}

const wheelData = createWheelData()

interface TokenData {
  amount: number
}

// ---------- COMPONENTE PRINCIPAL ----------
export default function RouletteWheel() {
  const searchParams = useSearchParams()

  // Estados principales
  const [gameState, setGameState] = useState<'loading' | 'countdown' | 'spinning' | 'finished' | 'error'>('loading')
  const [mustSpin, setMustSpin] = useState(false)
  const [prizeIndex, setPrizeIndex] = useState(0)
  const [amount, setAmount] = useState<number>(0)
  const [winningAmount, setWinningAmount] = useState<number | null>(null)
  const [countdown, setCountdown] = useState(5)
  const [error, setError] = useState<string | null>(null)

  // Para confetti
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
    height: typeof window !== 'undefined' ? window.innerHeight : 0,
  })

  // --------- useEffect: redimensiona window para confetti ---------
  useEffect(() => {
    if (typeof window === 'undefined') return
    
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      })
    }
    
    window.addEventListener('resize', handleResize)
    handleResize()
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // --------- Funciones de token-verification ---------
  const markTokenAsUsed = useCallback(async (token: string) => {
    try {
      const resp = await fetch('/api/token/use', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      })
      return resp.ok
    } catch (e) {
      console.error('Error al marcar token como usado:', e)
      return false
    }
  }, [])

  const verifyToken = useCallback(async (token: string) => {
    try {
      const resp = await fetch(`/api/token/verify?token=${token}`)
      const data = await resp.json()
      
      if (!data.valid) {
        setError('Token inválido o expirado')
        return false
      }
      
      if (data.used) {
        setError('Este código QR ya ha sido usado')
        return false
      }
      
      // Marcamos como usado
      const usedOk = await markTokenAsUsed(token)
      if (!usedOk) {
        setError('Error al activar la ruleta')
        return false
      }
      
      return true
    } catch (e) {
      console.error('Error verificando token:', e)
      setError('Error al verificar el token')
      return false
    }
  }, [markTokenAsUsed])

  // --------- useEffect: Inicialización del token ---------
  useEffect(() => {
    const tkn = searchParams?.get('tkn')
    if (!tkn) {
      setError('No se proporcionó un token')
      setGameState('error')
      return
    }

    const initializeGame = async () => {
      try {
        const ok = await verifyToken(tkn)
        if (!ok) {
          setGameState('error')
          return
        }

        // Decodificar token para obtener el monto
        const decoded = jwt.decode(tkn) as TokenData
        if (!decoded || !decoded.amount || typeof decoded.amount !== 'number' || isNaN(decoded.amount)) {
          setError('Token inválido: no contiene monto válido')
          setGameState('error')
          return
        }

        setAmount(Number(decoded.amount))
        setGameState('countdown')
      } catch (e) {
        console.error('Error decodificando token:', e)
        setError('Error al decodificar el token')
        setGameState('error')
      }
    }

    initializeGame()
  }, [searchParams, verifyToken])

  // --------- useEffect: Manejo del countdown ---------
  useEffect(() => {
    if (gameState !== 'countdown') return

    if (countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(prev => prev - 1)
      }, 1000)
      return () => clearTimeout(timer)
    } else {
      // Countdown terminó, iniciar el juego
      startGame()
    }
  }, [countdown, gameState])

  // --------- Función para iniciar el juego ---------
  const startGame = useCallback(() => {
    if (gameState !== 'countdown' || validMultipliers.length === 0) return
    
    // Seleccionar segmento aleatorio
    const randomIdx = Math.floor(Math.random() * validMultipliers.length)
    const selectedMultiplier = validMultipliers[randomIdx]
    
    // Validar que tenemos datos válidos
    if (typeof selectedMultiplier !== 'number' || isNaN(selectedMultiplier) || !isFinite(selectedMultiplier)) {
      setError('Error en la configuración del juego')
      setGameState('error')
      return
    }
    
    console.log('Segmento seleccionado:', randomIdx)
    console.log('Porcentaje que debería mostrar:', `${Math.round(selectedMultiplier * 100)}%`)
    console.log('Monto inicial:', amount)
    console.log('Multiplicador usado:', selectedMultiplier)
    console.log('Premio calculado:', Math.round(amount * selectedMultiplier))
    
    setPrizeIndex(randomIdx)
    setGameState('spinning')
    setMustSpin(true)
  }, [gameState, amount])

  // --------- Callback cuando la ruleta para ---------
  const handleStopSpinning = useCallback(() => {
    // Validar índice
    if (prizeIndex < 0 || prizeIndex >= validMultipliers.length) {
      console.error('Índice de premio inválido:', prizeIndex)
      setError('Error en el cálculo del premio')
      setGameState('error')
      return
    }
    
    const multiplier = validMultipliers[prizeIndex]
    
    // Validar multiplicador
    if (typeof multiplier !== 'number' || isNaN(multiplier) || !isFinite(multiplier)) {
      console.error('Multiplicador inválido:', multiplier)
      setError('Error en el cálculo del premio')
      setGameState('error')
      return
    }
    
    // Validar monto
    if (typeof amount !== 'number' || isNaN(amount) || !isFinite(amount) || amount <= 0) {
      console.error('Monto inválido:', amount)
      setError('Error en el monto base')
      setGameState('error')
      return
    }
    
    const finalAmount = Math.round(amount * multiplier)
    
    console.log('onStopSpinning - Segmento donde paró:', prizeIndex)
    console.log('onStopSpinning - Multiplicador:', multiplier)
    console.log('onStopSpinning - Monto base:', amount)
    console.log('onStopSpinning - Premio final:', finalAmount)
    
    setWinningAmount(finalAmount)
    setMustSpin(false)
    setGameState('finished')
  }, [prizeIndex, amount])

  // --------- Renderizado condicional por estado ---------
  if (gameState === 'error' || error) {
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
          {error || 'Error inesperado'}
        </Typography>
      </Box>
    )
  }

  if (gameState === 'loading') {
    return (
      <Box
        display="flex"
        alignItems="center"
        justifyContent="center"
        minHeight="100vh"
        bgcolor="black"
        color="white"
      >
        <Typography variant="h6">Cargando...</Typography>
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
        overflow: 'hidden',
      }}
    >
      {/* Confetti para cuando ganó */}
      {gameState === 'finished' && winningAmount !== null && (
        <Confetti
          width={windowSize.width}
          height={windowSize.height}
          numberOfPieces={200}
          recycle={false}
          colors={['#FFD700', '#FFA500', '#FF4500', '#FF6B6B', '#4CAF50']}
        />
      )}

      {/* Countdown */}
      {gameState === 'countdown' && (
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
            animation: `${slideUpAnimation} 0.5s ease-out`,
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
              px: 2,
            }}
          >
            ¿LISTO?
          </Typography>
          <Typography
            variant="h1"
            sx={{
              fontSize: { xs: '8rem', sm: '12rem' },
              fontWeight: 'bold',
              color:
                countdown > 3
                  ? '#4CAF50'
                  : countdown > 2
                  ? '#FFC107'
                  : countdown > 1
                  ? '#FF9800'
                  : '#F44336',
              animation: `${pulseAnimation} 1s ease-in-out infinite`,
              textShadow: '0 0 20px rgba(255,255,255,0.5)',
              transition: 'color 0.3s ease',
            }}
          >
            {countdown}
          </Typography>
        </Box>
      )}

      {/* Juego (spinning o finished) */}
      {(gameState === 'spinning' || gameState === 'finished') && (
        <Fade in timeout={800}>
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
              gap: 4,
            }}
          >
            {/* Mensaje girando */}
            {gameState === 'spinning' && (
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
                  width: '100%',
                }}
              >
                ¡GIRANDO POR {new Intl.NumberFormat('es-PY').format(amount)} GS.!
              </Typography>
            )}

            {/* Contenedor de la ruleta */}
            <Box
              sx={{
                width: '90%',
                maxWidth: 400,
                aspectRatio: '1',
                position: 'relative',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                animation:
                  gameState === 'finished'
                    ? `${moveUpAnimation} 1s cubic-bezier(0.4, 0, 0.2, 1) forwards`
                    : 'none',
                transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
              }}
            >
              {/* Puntero dorado */}
              <Box
                sx={{
                  position: 'absolute',
                  top: 10,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: 0,
                  height: 0,
                  borderLeft: '15px solid transparent',
                  borderRight: '15px solid transparent',
                  borderTop: '30px solid #FFD700',
                  filter: 'drop-shadow(0 0 5px rgba(255, 215, 0, 0.5))',
                  zIndex: 2,
                }}
              />

              {/* Ruleta */}
              <Box
                sx={{
                  width: 300,
                  height: 300,
                  position: 'relative',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                {wheelData.length > 0 && prizeIndex >= 0 && prizeIndex < wheelData.length && (
                  <Wheel
                    mustStartSpinning={mustSpin}
                    prizeNumber={prizeIndex}
                    data={wheelData}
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
                    onStopSpinning={handleStopSpinning}
                    pointerProps={{
                      style: { display: 'none' },
                    }}
                  />
                )}
              </Box>
            </Box>

            {/* Mensaje de premio */}
            {gameState === 'finished' && winningAmount !== null && (
              <Box
                sx={{
                  textAlign: 'center',
                  position: 'absolute',
                  bottom: '15%',
                  width: '100%',
                  px: 2,
                  animation: `${slideUpAnimation} 0.8s ease-out`,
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
                    animation: `${glowAnimation} 2s ease-in-out infinite`,
                  }}
                >
                  ¡FELICIDADES!
                </Typography>
                <Typography
                  variant="h4"
                  sx={{
                    color: '#4CAF50',
                    fontWeight: 'bold',
                    textShadow: '0 0 10px rgba(76,175,80,0.5)',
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
                    textShadow: '0 0 15px rgba(129,199,132,0.6)',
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
