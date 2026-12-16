import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare"

/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    // Workers can't run sharp; images are served as-is.
    images: { unoptimized: true },

    async redirects() {
        return [
            {
                source: "/",
                destination: "/home",
                permanent: true,
            },
        ]
    },
}

// Gives `next dev` the same bindings (local D1) as the deployed Worker.
initOpenNextCloudflareForDev()

export default nextConfig
