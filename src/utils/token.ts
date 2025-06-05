import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'default_secret_key'
const TOKEN_EXPIRY = '10m' // 10 minutes

export function generateToken(amount: number): string {
  const payload = {
    amount,
    exp: Math.floor(Date.now() / 1000) + 60 * 10, // 10 minutes from now
  }

  return jwt.sign(payload, JWT_SECRET)
}

export function verifyToken(token: string): { amount: number } | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { amount: number }
    return decoded
  } catch (err) {
    return null
  }
} 