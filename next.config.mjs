/** @type {import('next').NextConfig} */
const nextConfig = {
  // Dynamic pages (the dashboard) are fetched again on every visit instead of reused from the browser's
  // router cache for 30 s: clicking "Dashboard" always shows the current list.
  experimental: { staleTimes: { dynamic: 0 } },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
 
  eslint: {
    ignoreDuringBuilds: true,
  },

  // The former guide and FAQ pages live in the help manual.
  async redirects() {
    return [
      { source: "/how-it-works", destination: "/help", permanent: true },
      { source: "/faq", destination: "/help/faq", permanent: true },
    ]
  },
}

export default nextConfig