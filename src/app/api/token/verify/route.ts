import { NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { isTokenUsed, getUsedTokens } from '../tokenStore'

const JWT_SECRET = process.env.JWT_SECRET || 'default_secret_key'

// Almacenamiento global de tokens usados
export const usedTokens = new Set<string>()

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const token = searchParams.get('token')

    console.log('Verificando token:', token)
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

      const isUsed = isTokenUsed(token)
      console.log('¿Token usado?:', isUsed)

      return NextResponse.json({
        valid: true,
        used: isUsed
      })
    } catch (err) {
      console.error('Error al verificar token:', err)
      return NextResponse.json(
        { error: 'Token inválido o expirado' },
        { status: 400 }
      )
    }
  } catch (error) {
    console.error('Error en verificación de token:', error)
    return NextResponse.json(
      { error: 'Error al verificar el token' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const { token } = await request.json()

    if (!token) {
      return NextResponse.json(
        { error: 'Token no proporcionado' },
        { status: 400 }
      )
    }

    try {
      // Verificar que el token sea válido
      jwt.verify(token, JWT_SECRET)

      // Marcar el token como usado
      usedTokens.add(token)

      return NextResponse.json({
        success: true,
        message: 'Token marcado como usado'
      })
    } catch (err) {
      return NextResponse.json(
        { error: 'Token inválido o expirado' },
        { status: 400 }
      )
    }
  } catch (error) {
    console.error('Error marking token as used:', error)
    return NextResponse.json(
      { error: 'Error al marcar el token como usado' },
      { status: 500 }
    )
  }
} 