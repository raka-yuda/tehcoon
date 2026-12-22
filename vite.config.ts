import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ command, mode }) => {
  if (command !== 'build') return {};

  const { ADSENSE_PUBLISHER_ID } = loadEnv(mode, process.cwd(), 'ADSENSE_PUBLISHER_ID');
  const publisherId = ADSENSE_PUBLISHER_ID?.trim();

  if (!publisherId) return {};
  if (!/^ca-pub-\d{16}$/.test(publisherId)) {
    throw new Error('Set ADSENSE_PUBLISHER_ID to ca-pub- followed by 16 digits.');
  }

  return {
    plugins: [
      {
        name: 'adsense',
        transformIndexHtml: () => [
          {
            tag: 'meta',
            attrs: { name: 'google-adsense-account', content: publisherId },
            injectTo: 'head',
          },
        ],
      },
    ],
  };
});
