import { Box, Container, Typography, TextField, Button } from '@mui/material'
import QRCodeGenerator from '@/components/QRCodeGenerator'

export default function Home() {
  return (
    <Container maxWidth="sm">
      <Box sx={{ my: 4, textAlign: 'center' }}>
        <QRCodeGenerator />
      </Box>
    </Container>
  )
} 