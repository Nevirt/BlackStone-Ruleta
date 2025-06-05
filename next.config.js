/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  output: 'standalone',
  env: {
    NEXT_PUBLIC_BASE_URL: process.env.NEXT_PUBLIC_BASE_URL,
  },
  experimental: {
    missingSuspenseWithCSRError: false,
  },
  // Configuración para páginas dinámicas
  unstable_runtimeJS: true,
  typescript: {
    ignoreBuildErrors: true,
  },
  // Deshabilitamos el pre-renderizado para la página de activación
  // ya que es dinámica y depende de parámetros de URL
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
      },
    ]
  },
}

module.exports = nextConfig 