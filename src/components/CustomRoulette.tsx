'use client'

import { useState, useEffect, useRef } from 'react'
import { Box } from '@mui/material'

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
      
      // Limpiar timeout anterior si existe
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
        timeoutRef.current = null
      }
      
      // Calcular la rotación para que el segmento objetivo quede bajo el puntero
      const segmentAngle = 360 / segments.length
      const segmentStart = (targetSegment * segmentAngle) - 90
      const segmentCenter = segmentStart + (segmentAngle / 2)
      
      // Debug: mostrar posiciones antes y después de la rotación
      console.log(`=== ANÁLISIS DE ROTACIÓN ===`)
      console.log(`Segmento objetivo: ${targetSegment} (${segments[targetSegment]})`)
      console.log(`Centro inicial del segmento: ${segmentCenter}°`)
      
      // Probar diferentes enfoques para el cálculo
      const targetAngle1 = segmentCenter
      const targetAngle2 = -segmentCenter  
      const targetAngle3 = 90 - segmentCenter
      const targetAngle4 = segmentCenter - 90
      
      console.log(`Opción 1 (actual): ${targetAngle1}°`)
      console.log(`Opción 2 (-centro): ${targetAngle2}°`)
      console.log(`Opción 3 (90-centro): ${targetAngle3}°`)
      console.log(`Opción 4 (centro-90): ${targetAngle4}°`)
      
      // Usar la opción actual por ahora
      const targetAngle = targetAngle1
      
      // Agregar rotaciones extra para el efecto de giro
      const extraRotations = (3 + Math.random() * 2) * 360
      const finalRotation = targetAngle + extraRotations
      
      console.log(`Rotación final aplicada: ${finalRotation}°`)
      console.log(`========================`)
      
      setRotation(finalRotation)

      // Ejecutar callback después de la animación
      timeoutRef.current = setTimeout(() => {
        setIsAnimating(false)
        onSpinComplete()
        timeoutRef.current = null
      }, 3000)
    }
  }, [isSpinning, targetSegment, segments.length, onSpinComplete, isAnimating])

  // Cleanup en unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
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
    const startAngle = (index * segmentAngle) - 90
    const endAngle = ((index + 1) * segmentAngle) - 90
    
    // Debug: verificar el orden de creación solo para los primeros 3 segmentos
    if (index < 3) {
      const center = startAngle + (segmentAngle / 2)
      console.log(`Creando segmento ${index} (${segments[index]}): ${startAngle}° a ${endAngle}°, centro: ${center}°`)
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