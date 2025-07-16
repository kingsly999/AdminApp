// next.config.mjs
/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath: '/utilities', // Add your base path here
  async redirects() {
    return [
      {
        source: '/((?!api|_next|favicon.ico|CertificateGeneration|aiworkshop|$).*)',
        destination: '/',
        permanent: false,
      },
    ]
  },
}

export default nextConfig