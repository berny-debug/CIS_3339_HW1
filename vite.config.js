const { defineConfig } = require('vite');
const vue = require('@vitejs/plugin-vue');
const path = require('path');

module.exports = defineConfig({
    root: path.resolve(__dirname, 'frontend'),
    plugins: [vue()],
    build: { outDir: path.resolve(__dirname, 'dist'), emptyOutDir: true },
    server: { proxy: { '/api': 'http://127.0.0.1:3000' } }
});
