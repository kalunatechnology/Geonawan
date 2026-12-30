import type { NextConfig } from "next";
import path from "path";

const CANONICAL_ORIGIN = "https://www.goenawanpermadi.com";

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  serverExternalPackages: ["sharp", "bullmq", "ioredis", "@prisma/client"],
  images: {
    unoptimized: true,
  },
  experimental: {
    cpus: 2,
  },
  async redirects() {
    return [
      // Canonical host redirect (non-www -> www)
      {
        source: "/:path*",
        has: [{ type: "host", value: "goenawanpermadi.com" }],
        destination: `${CANONICAL_ORIGIN}/:path*`,
        permanent: true,
      },
      // Alias URL umum -> 6 halaman pilar nyata
      { source: "/about-us", destination: "/about", permanent: true },
      { source: "/tentang", destination: "/about", permanent: true },
      { source: "/prinsip", destination: "/principle", permanent: true },
      { source: "/principles", destination: "/principle", permanent: true },
      { source: "/prinsipil", destination: "/principle", permanent: true },
      { source: "/works", destination: "/karya", permanent: true },
      { source: "/books", destination: "/karya", permanent: true },
      { source: "/buku", destination: "/karya", permanent: true },
      { source: "/portfolio", destination: "/karya", permanent: true },
      { source: "/artikel", destination: "/articles", permanent: true },
      { source: "/blog", destination: "/newsletter", permanent: true },
      { source: "/contact-us", destination: "/contact", permanent: true },
      { source: "/kontak", destination: "/contact", permanent: true },
    ];
  },
};

export default nextConfig;
