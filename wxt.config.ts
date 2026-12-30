import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-svelte'],
  // MV3 partout : `world: 'MAIN'` n'existe pas en MV2, le format par défaut de WXT pour Firefox.
  manifestVersion: 3,
  manifest: ({ browser }) => ({
    name: 'Twitch Threadline',
    description: "Suivre les conversations d'un chat Twitch.",
    ...(browser === 'firefox' && {
      browser_specific_settings: {
        gecko: {
          id: 'twitch-threadline@local',
          strict_min_version: '128.0',
          data_collection_permissions: { required: ['none'] },
        },
      },
    }),
  }),
});
