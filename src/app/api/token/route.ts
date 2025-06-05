import { NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'default_secret_key'

export async function POST(request: Request) {
  try {
    const { amount } = await request.json()

    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      return NextResponse.json(
        { error: 'Monto inválido' },
        { status: 400 }
      )
    }

    const payload = {
      amount: Number(amount),
      exp: Math.floor(Date.now() / 1000) + 60 * 10, // 10 minutes from now
    }

    const token = jwt.sign(payload, JWT_SECRET)

    return NextResponse.json({ token })
  } catch (error) {
    console.error('Error generating token:', error)
    return NextResponse.json(
      { error: 'Error al generar el token' },
      { status: 500 }
    )
  }
} 