export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { isTokenUsed } from '../tokenStore'

const JWT_SECRET = process.env.JWT_SECRET || 'default_secret_key'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const token = searchParams.get('token')

    if (!token) {
      return NextResponse.json({ error: 'Token no proporcionado' }, { status: 400 })
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as { amount: number }
      const used = await isTokenUsed(token)

      return NextResponse.json({
        valid: true,
        used,
        amount: decoded.amount
      })
    } catch (err) {
      console.error('Error al verificar token:', err)
      return NextResponse.json({ error: 'Token inválido o expirado' }, { status: 400 })
    }
  } catch (error) {
    console.error('Error general en verificación de token:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}