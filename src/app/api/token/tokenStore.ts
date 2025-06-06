import { Redis } from '@upstash/redis'

// Usamos las variables creadas automáticamente por Vercel
const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

export const isTokenUsed = async (token: string): Promise<boolean> => {
  return Boolean(await redis.get(`used:${token}`))
}

export const markTokenAsUsed = async (token: string): Promise<void> => {
  await redis.set(`used:${token}`, '1')
}

export const getUsedTokens = async (): Promise<string[]> => {
  const keys = await redis.keys('used:*')
  return keys.map((key) => key.replace('used:', ''))
}