'use client'

import { useState, useEffect, useRef } from 'react'
import { Box, keyframes } from '@mui/material'

const spinAnimation = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(var(--final-rotation)); }
`

interface CustomRouletteProps {
  segments: string[]
  colors: string[]
  isSpinning: boolean
  targetSegment: number
  onSpinComplete: () => void
  size?: number
}

export default function CustomRoulette({
  segments,
  colors,
  isSpinning,
  targetSegment,
  onSpinComplete,
  size = 300
}: CustomRouletteProps) {
  const [rotation, setRotation] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (isSpinning && !isAnimating) {
      setIsAnimating(true)
      
      console.log('CustomRoulette - Iniciando giro para segmento:', targetSegment)
      console.log('CustomRoulette - Segmentos disponibles:', segments)
      
      // Limpiar timeout anterior si existe
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
        timeoutRef.current = null
      }
      
      // Calcular la rotación para que el segmento objetivo quede bajo el puntero (arriba)
      const segmentAngle = 360 / segments.length
      
      console.log('CustomRoulette - Ángulo por segmento:', segmentAngle)
      console.log('CustomRoulette - Segmento objetivo:', targetSegment, '=', segments[targetSegment])
      
      // Calcular el centro del segmento objetivo
      // Los segmentos empiezan desde -90° y van en sentido horario
      const segmentStart = (targetSegment * segmentAngle) - 90
      const segmentCenter = segmentStart + (segmentAngle / 2)
      
      // Para que el centro del segmento quede en 0° (donde está el puntero)
      // necesitamos rotar en sentido contrario al centro actual
      const targetAngle = -segmentCenter
      
      console.log('CustomRoulette - Centro del segmento objetivo:', segmentCenter + '°')
      console.log('CustomRoulette - Rotación necesaria para centrar:', targetAngle + '°')
      
      // Agregar rotaciones extra para el efecto de giro (3-5 vueltas completas)
      const extraRotations = (3 + Math.random() * 2) * 360
      const finalRotation = targetAngle + extraRotations
      
      console.log('CustomRoulette - Ángulo objetivo calculado:', targetAngle)
      console.log('CustomRoulette - Rotación final:', finalRotation)
      console.log('CustomRoulette - Posición final esperada: segmento', targetSegment, 'debería quedar arriba')
      
      setRotation(finalRotation)

      // Simular el tiempo de la animación usando ref
      timeoutRef.current = setTimeout(() => {
        console.log('CustomRoulette - Timeout ejecutado, llamando onSpinComplete')
        setIsAnimating(false)
        onSpinComplete()
        console.log('CustomRoulette - onSpinComplete llamado')
        timeoutRef.current = null
      }, 3000) // 3 segundos de animación
    }
  }, [isSpinning, targetSegment, segments.length, onSpinComplete, isAnimating])

  // Cleanup en unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        console.log('CustomRoulette - Limpiando timeout en unmount')
        clearTimeout(timeoutRef.current)
        timeoutRef.current = null
      }
    }
  }, [])

  const radius = size / 2 - 10
  const center = size / 2
  const segmentAngle = 360 / segments.length

  // Crear los segmentos SVG
  const createSegment = (index: number) => {
    // Empezar desde arriba (-90°) y ir en sentido horario
    const startAngle = (index * segmentAngle) - 90
    const endAngle = ((index + 1) * segmentAngle) - 90
    
    // Debug: mostrar posición de cada segmento solo para el primer render
    if (index === 0) {
      console.log('CustomRoulette - Creando segmentos:')
      for (let i = 0; i < segments.length; i++) {
        const segStart = (i * segmentAngle) - 90
        const segEnd = ((i + 1) * segmentAngle) - 90
        const segCenter = segStart + (segmentAngle / 2)
        console.log(`Segmento ${i} (${segments[i]}): ${segStart.toFixed(1)}° a ${segEnd.toFixed(1)}°, centro: ${segCenter.toFixed(1)}°`)
      }
    }
    
    const startAngleRad = (startAngle * Math.PI) / 180
    const endAngleRad = (endAngle * Math.PI) / 180
    
    const x1 = center + radius * Math.cos(startAngleRad)
    const y1 = center + radius * Math.sin(startAngleRad)
    const x2 = center + radius * Math.cos(endAngleRad)
    const y2 = center + radius * Math.sin(endAngleRad)
    
    const largeArcFlag = segmentAngle > 180 ? 1 : 0
    
    const pathData = [
      `M ${center} ${center}`,
      `L ${x1} ${y1}`,
      `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
      'Z'
    ].join(' ')

    // Posición del texto
    const textAngle = startAngle + segmentAngle / 2
    const textAngleRad = (textAngle * Math.PI) / 180
    const textRadius = radius * 0.7
    const textX = center + textRadius * Math.cos(textAngleRad)
    const textY = center + textRadius * Math.sin(textAngleRad)

    return (
      <g key={index}>
        <path
          d={pathData}
          fill={colors[index % colors.length]}
          stroke="#333"
          strokeWidth="2"
        />
        <text
          x={textX}
          y={textY}
          fill="white"
          fontSize="18"
          fontWeight="bold"
          textAnchor="middle"
          dominantBaseline="middle"
          transform={`rotate(${textAngle} ${textX} ${textY})`}
        >
          {segments[index]}
        </text>
      </g>
    )
  }

  return (
    <Box
      sx={{
        position: 'relative',
        width: size,
        height: size,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      {/* Puntero dorado fijo arriba */}
      <Box
        sx={{
          position: 'absolute',
          top: 5,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 0,
          height: 0,
          borderLeft: '15px solid transparent',
          borderRight: '15px solid transparent',
          borderTop: '30px solid #FFD700',
          filter: 'drop-shadow(0 0 5px rgba(255, 215, 0, 0.5))',
          zIndex: 10,
        }}
      />

      {/* SVG de la ruleta */}
      <svg
        width={size}
        height={size}
        style={{
          transform: `rotate(${rotation}deg)`,
          transition: isAnimating ? 'transform 3s cubic-bezier(0.25, 0.1, 0.25, 1)' : 'none',
        }}
      >
        {/* Borde exterior */}
        <circle
          cx={center}
          cy={center}
          r={radius + 5}
          fill="none"
          stroke="#FFD700"
          strokeWidth="4"
        />
        
        {/* Segmentos */}
        {segments.map((_, index) => createSegment(index))}
        
        {/* Centro de la ruleta */}
        <circle
          cx={center}
          cy={center}
          r="15"
          fill="#FFD700"
          stroke="#333"
          strokeWidth="2"
        />
      </svg>
    </Box>
  )
} 