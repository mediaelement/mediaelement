import { defineConfig, build as viteBuild } from 'vite';
import { resolve } from 'path';
import { readFileSync, readdirSync } from 'fs';
import postcss from 'postcss';
import postcssConfig from './postcss.config.mjs';

// Read header for banner injection
const header = readFileSync('./src/js/header.js', 'utf8');

export default defineConfig(async ({ mode }) => {
  const isProduction = mode === 'production';
  const entryInputs = {
    'mediaelement': resolve(process.cwd(), 'src/js/mediaelement.js'),
    'renderers/dailymotion': resolve(process.cwd(), 'src/js/renderers/dailymotion.js'),
    'renderers/facebook': resolve(process.cwd(), 'src/js/renderers/facebook.js'),
    'renderers/soundcloud': resolve(process.cwd(), 'src/js/renderers/soundcloud.js'),
    'renderers/twitch': resolve(process.cwd(), 'src/js/renderers/twitch.js'),
    'renderers/youtube': resolve(process.cwd(), 'src/js/renderers/youtube.js'),
    'renderers/vimeo': resolve(process.cwd(), 'src/js/renderers/vimeo.js')
  };
  const addHeader = {
    name: 'add-header',
    renderChunk(code, chunk) {
      if (!chunk.fileName.includes('lang/') && !chunk.fileName.includes('.min')) {
        return header + '\n' + code;
      }
      return code;
    }
  };
  const removeConsole = {
    name: 'remove-console-log',
    renderChunk(code) {
      if (isProduction) {
        return code.replace(/console\.log\([^)]*\);?/g, '');
      }
      return code;
    }
  };
  const copyAssets = {
    name: 'copy-assets',
    generateBundle() {
      let index = readFileSync('index.html', 'utf8')
        .replace('/mediaelementplayer.css', 'mediaelementplayer.css')
        .replace('/src/css/mediaelementplayer.css', 'mediaelementplayer.css')
        .replaceAll('/src/js/renderers/', 'renderers/')
        .replaceAll('/src/js/languages/', 'lang/')
        .replace('/src/js/mediaelement.js', 'mediaelement.js');
      this.emitFile({
        type: 'asset',
        fileName: 'index.html',
        source: index
      });
      const indexBuild = readFileSync('index-build.html', 'utf8')
        .replace('/build/mediaelementplayer.css', 'mediaelementplayer.css')
        .replace('/build/mediaelement.js', 'mediaelement.js')
        .replaceAll('/build/favicon.', 'favicon.')
        .replaceAll('/build/english', 'english')
        .replaceAll('/build/german', 'german')
        .replaceAll('/build/renderers/', 'renderers/')
        .replaceAll('/build/lang/', 'lang/')
        .replace('/build/demo.js', 'demo.js');
      this.emitFile({
        type: 'asset',
        fileName: 'index-build.html',
        source: indexBuild
      });
      this.emitFile({
        type: 'asset',
        fileName: 'demo.js',
        source: readFileSync('demo.js', 'utf8')
      });
      for (const file of readdirSync('src/js/languages')) {
        if (file.endsWith('.js') && file !== 'en.js') {
          const content = readFileSync(`src/js/languages/${file}`, 'utf8')
            .replace(/\/\/.*?\.js/gm, '')
            .replace(/\n{2,}/gm, '');
          this.emitFile({
            type: 'asset',
            fileName: `lang/${file}`,
            source: content
          });
        }
      }
    }
  };
  const processCss = {
    name: 'process-css',
    async generateBundle() {
      for (const fileName of ['mediaelementplayer.css', 'mediaelementplayer-legacy.css']) {
        const result = await postcss(postcssConfig.plugins).process(
          readFileSync(`src/css/${fileName}`, 'utf8'),
          {
          from: `src/css/${fileName}`
          }
        );
        this.emitFile({
          type: 'asset',
          fileName,
          source: result.css
        });
      }
    }
  };
  const compatibilityBundles = {
    name: 'compatibility-bundles',
    generateBundle() {
      if (!isProduction) {
        return;
      }

      // Temporary backward-compatible aliases. Remove these two emitted files
      // and the package.js entries after legacy consumers migrate.
      const mediaElement = readFileSync('build/mediaelement.js');
      this.emitFile({
        type: 'asset',
        fileName: 'mediaelement-and-player.js',
        source: mediaElement
      });
      this.emitFile({
        type: 'asset',
        fileName: 'mediaelement-and-player.min.js',
        source: mediaElement
      });
    }
  };
  const entryNames = Object.keys(entryInputs);

  if (isProduction && process.env.ME_STANDALONE_BUILDS !== '1') {
    process.env.ME_STANDALONE_BUILDS = '1';
    try {
      for (let i = 0; i < entryNames.length; i++) {
        await viteBuild({
          configFile: false,
          mode,
          build: {
            outDir: 'build',
            publicDir: false,
            emptyOutDir: i === 0,
            minify: isProduction ? 'terser' : false,
            sourcemap: !isProduction,
            target: ['es2015', 'chrome61', 'firefox60', 'safari11', 'edge16'],
            rollupOptions: {
              input: {[entryNames[i]]: entryInputs[entryNames[i]]},
              output: {
                entryFileNames: '[name].js',
                chunkFileNames: '[name].js',
                assetFileNames: '[name].[ext]',
                codeSplitting: false
              }
            }
          },
          plugins: [addHeader, removeConsole]
        });
      }
    } finally {
      delete process.env.ME_STANDALONE_BUILDS;
    }
  }
  
  return {
    test: {
      globals: true,
      environment: 'jsdom',
      exclude: ['test/e2e/**', 'node_modules/**'],
      environmentOptions: {
        jsdom: {
          url: 'http://localhost'
        }
      }
    },
    // Build configuration
    build: {
      // Output directory
      outDir: 'build',
      
      // Multiple entry points
      rollupOptions: {
        input: {[entryNames[0]]: entryInputs[entryNames[0]]},
        output: {
          // Remove hash from filenames for consistency with Grunt
          entryFileNames: '[name].js',
          chunkFileNames: '[name].js',
          assetFileNames: '[name].[ext]',
          codeSplitting: false
        }
      },
      
      // Minify production JavaScript bundles
      minify: isProduction ? 'terser' : false,
      
      // Source maps for debugging
      sourcemap: !isProduction,
      
      // Target browsers for compatibility
      target: ['es2015', 'chrome61', 'firefox60', 'safari11', 'edge16'],
      
      // Empty outDir before build
      emptyOutDir: false
    },
    
    // Development server configuration
    server: {
      port: 3000,
      open: '/'
    },
    
    plugins: [
      addHeader,
      removeConsole,
      copyAssets,
      processCss,
      compatibilityBundles
    ]
  };
});
