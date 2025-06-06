'use client'

import { useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Box, CircularProgress } from '@mui/material'

export default function ActivarPage() {
  const searchParams = useSearchParams()
  const router = useRouter()

  useEffect(() => {
    const token = searchParams?.get('tkn')
    if (token) {
      router.push(`/ruleta?tkn=${token}`)
    }
  }, [searchParams, router])

  return (
    <Box
      display="flex"
      alignItems="center"
      justifyContent="center"
      minHeight="100vh"
      bgcolor="black"
    >
      <CircularProgress color="inherit" />
    </Box>
  )
} 