import { readFile, writeFile } from 'node:fs/promises';
import { defineConfig } from 'tsup';

/** Bundling strips the directive that Next.js needs on client-only modules. */
async function markAsClient() {
  for (const file of ['dist/react.js', 'dist/react.cjs']) {
    await writeFile(file, `"use client";\n${await readFile(file, 'utf8')}`);
  }
}

export default defineConfig([
  { entry: { index: 'src/index.ts', ui: 'src/ui/index.ts', react: 'src/react/index.tsx' }, format: ['esm', 'cjs'], dts: true, clean: true, onSuccess: markAsClient, treeshake: true, target: 'es2021' },
  { entry: { mahtab: 'src/global.ts' }, format: ['iife'], globalName: 'Mahtab', noExternal: ['adhan'], minify: true, target: 'es2021' },
]);
