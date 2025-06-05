import { NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { isTokenUsed, markTokenAsUsed, getUsedTokens } from '../tokenStore'

const JWT_SECRET = process.env.JWT_SECRET || 'default_secret_key'

// Exportamos el Set de tokens usados para compartirlo entre rutas
export const usedTokens = new Set<string>()

export async function POST(request: Request) {
  try {
    const { token } = await request.json()

    console.log('Intentando marcar token como usado:', token)
    console.log('Estado actual de tokens usados:', getUsedTokens())

    if (!token) {
      return NextResponse.json(
        { error: 'Token no proporcionado' },
        { status: 400 }
      )
    }

    try {
      // Verificar que el token sea válido
      jwt.verify(token, JWT_SECRET)

      // Verificar si el token ya está usado
      if (isTokenUsed(token)) {
        console.log('Token ya estaba marcado como usado')
        return NextResponse.json({
          success: true,
          message: 'Token ya fue usado'
        })
      }

      // Marcar el token como usado
      markTokenAsUsed(token)
      console.log('Token marcado como usado exitosamente')
      console.log('Nuevo estado de tokens usados:', getUsedTokens())

      return NextResponse.json({
        success: true,
        message: 'Token marcado como usado exitosamente'
      })
    } catch (err) {
      console.error('Error al verificar token:', err)
      return NextResponse.json(
        { error: 'Token inválido o expirado' },
        { status: 400 }
      )
    }
  } catch (error) {
    console.error('Error al marcar token como usado:', error)
    return NextResponse.json(
      { error: 'Error al marcar el token como usado' },
      { status: 500 }
    )
  }
} 