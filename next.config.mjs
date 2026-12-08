const remotePatterns = [];
try {
  const url = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL);
  if (url.protocol === 'https:' || url.protocol === 'http:') {
    remotePatterns.push({ protocol: url.protocol.slice(0, -1), hostname: url.hostname, port: url.port, pathname: '/storage/v1/object/public/menu-images/**' });
  }
} catch {}

export default { distDir: process.env.CHINWAG_BUILD_DIR || '.next', images: { remotePatterns } };
