import { defineConfig } from 'vite';
import plugin from '@vitejs/plugin-vue';

// https://vitejs.dev/config/
export default defineConfig({
    // Set base to the repository name so built assets use the correct path on GitHub Pages
    base: process.env.GALLERY_BASE_PATH || '/WinUIonWeb/',
    plugins: [plugin({
        // The XAML runtime resolves page bindings from Vue setupState.
        // Production template inlining otherwise hides that scope.
        features: { prodDevtools: true },
    })],
    // This self-contained ESM entry is installed from a rebuilt local tarball.
    // Its version and lockfile can stay unchanged even when new exports are added.
    optimizeDeps: {
        exclude: ['winuionweb/system'],
    },
    server: {
        port: 63179,
    }
})
