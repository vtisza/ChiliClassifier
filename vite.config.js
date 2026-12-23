import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

const ortDistDir = path.resolve('node_modules/onnxruntime-web/dist');
const ortFiles = [
  'ort-wasm-simd-threaded.mjs',
  'ort-wasm-simd-threaded.wasm',
  'ort-wasm-simd-threaded.jsep.mjs',
  'ort-wasm-simd-threaded.jsep.wasm',
];

function onnxRuntimePlugin() {
  return {
    name: 'onnxruntime-web-assets',
    configureServer(server) {
      server.middlewares.use('/ChiliClassifier/ort', (req, res, next) => {
        const fileName = (req.url || '').split('?')[0].replace(/^\/+/, '');
        if (!ortFiles.includes(fileName)) {
          return next();
        }
        const filePath = path.join(ortDistDir, fileName);
        if (!fs.existsSync(filePath)) {
          return next();
        }
        res.setHeader(
          'Content-Type',
          fileName.endsWith('.wasm') ? 'application/wasm' : 'application/javascript'
        );
        fs.createReadStream(filePath).pipe(res);
      });
    },
    writeBundle(options) {
      const outDir = options.dir || path.resolve('build');
      const targetDir = path.join(outDir, 'ort');
      fs.mkdirSync(targetDir, { recursive: true });
      for (const fileName of ortFiles) {
        const src = path.join(ortDistDir, fileName);
        if (fs.existsSync(src)) {
          fs.copyFileSync(src, path.join(targetDir, fileName));
        }
      }
    },
  };
}

export default defineConfig({
  base: '/ChiliClassifier/',
  plugins: [react(), onnxRuntimePlugin()],
  assetsInclude: ['**/*.onnx'],
  optimizeDeps: {
    exclude: ['onnxruntime-web'],
  },
  build: {
    outDir: 'build',
  },
  test: {
    environment: 'jsdom',
  },
});
