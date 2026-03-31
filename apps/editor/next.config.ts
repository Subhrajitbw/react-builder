import type { NextConfig } from 'next'
const nextConfig: NextConfig = {
  transpilePackages: ['@builder/core','@builder/db','@builder/plugin-sdk','@builder/registry','@builder/tailwind-engine','@builder/codegen']
}
export default nextConfig
