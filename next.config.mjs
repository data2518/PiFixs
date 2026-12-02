/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // Gzip/Brotli-compress every response to cut initial transfer size.
  compress: true,
  // Drops the `X-Powered-By: Next.js` response header — a few fewer bytes
  // on every request and one less thing for TTFB to wait on.
  poweredByHeader: false,
  async headers() {
    return [
      {
        // Static, content-hashed Next.js build assets never change at a
        // given URL, so browsers/CDNs can cache them forever and skip the
        // network entirely on repeat visits.
        source: "/_next/static/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        // Icons/manifest/sw change rarely; a short revalidated cache keeps
        // them fast without risking a stale service worker indefinitely.
        source: "/:path(icon.*|apple-icon.*|manifest.json)",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ]
  },
}

export default nextConfig
