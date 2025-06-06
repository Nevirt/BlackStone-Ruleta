import { NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { isTokenUsed, markTokenAsUsed, getUsedTokens } from '../tokenStore'

const JWT_SECRET = process.env.JWT_SECRET || 'default_secret_key'

export async function POST(request: Request) {
  try {
    const { token } = await request.json()

    console.log('Intentando marcar token como usado:', token)
    console.log('Tokens usados (Redis):', await getUsedTokens())

    if (!token) {
      return NextResponse.json({ error: 'Token no proporcionado' }, { status: 400 })
    }

    try {
      jwt.verify(token, JWT_SECRET)

      if (await isTokenUsed(token)) {
        return NextResponse.json({ success: true, message: 'Token ya fue usado' })
      }

      await markTokenAsUsed(token)

      return NextResponse.json({ success: true, message: 'Token marcado como usado exitosamente' })
    } catch (err) {
      console.error('Error al verificar token:', err)
      return NextResponse.json({ error: 'Token inválido o expirado' }, { status: 400 })
    }
  } catch (error) {
    console.error('Error al marcar el token como usado:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}