import { NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'default_secret_key'

// En una aplicación real, esto debería ser una base de datos
const usedTokens = new Set<string>()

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
        message: 'Token marcado como usado exitosamente'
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