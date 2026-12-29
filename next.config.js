/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['bcryptjs'],
  async redirects() {
    return [
      // The old client portal is switched off; new client accounts are a separate phase.
      { source: '/customer/:path*', destination: '/', permanent: false },
      { source: '/membership/:path*', destination: '/services', permanent: false },
      { source: '/admin/invoices', destination: '/admin/dashboard', permanent: false },
      { source: '/admin/settings/vat', destination: '/admin/dashboard', permanent: false },
      { source: '/admin/site-guidance', destination: '/admin/dashboard', permanent: false },
    ];
  },
  async headers() {
    return [
      {
        // Apply no-cache to pages so users see updates immediately (exclude _next, api, static assets)
        source: '/((?!_next|api).*)',
        headers: [
          { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
          { key: 'Pragma', value: 'no-cache' },
          { key: 'Expires', value: '0' },
        ],
      },
    ];
  },
  images: {
    // 90 is for the clinic's photographs, 75 for everything else.
    qualities: [75, 90],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'ynarvpmgjlpubecixgfu.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
};

module.exports = nextConfig;
