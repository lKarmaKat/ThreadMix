import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-svelte'],
  // MV3 partout : `world: 'MAIN'` n'existe pas en MV2, le format par défaut de WXT pour Firefox.
  manifestVersion: 3,
  manifest: ({ browser }) => ({
    name: 'ThreadMix',
    default_locale: 'en',
    description: '__MSG_extDescription__',
    ...(browser === 'firefox' && {
      browser_specific_settings: {
        gecko: {
          id: 'threadmix@lkarmakat.github.io',
          strict_min_version: '128.0',
          data_collection_permissions: { required: ['none'] },
        },
      },
    }),
  }),
});
