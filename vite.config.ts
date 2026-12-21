import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2020',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('leaflet')) return 'vendor-gis';
            if (id.includes('lucide-react')) return 'vendor-icons';
            if (id.includes('/react/') || id.includes('/react-dom/')) return 'vendor-react';
          }
          if (id.includes('/src/apps/markets/') || id.includes('TwelveMarketplacesHub')) {
            return 'chunk-markets';
          }
          if (id.includes('TerritorialShowcaseCMS') || id.includes('TerritoryExplorerView')) {
            return 'chunk-territories';
          }
          return undefined;
        },
      },
    },
  },
});
