/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        unoptimized: true,
        remotePatterns: [
            { protocol: 'https', hostname: '**' }
        ]
    },
    async redirects() {
        return [
            { source: '/store', destination: '/admin', permanent: false },
            { source: '/store/add-product', destination: '/admin/products/new', permanent: false },
            { source: '/store/manage-product', destination: '/admin/products', permanent: false },
            { source: '/store/orders', destination: '/admin/orders', permanent: false },
            { source: '/store/:path*', destination: '/admin', permanent: false },
        ]
    }
};

export default nextConfig;
