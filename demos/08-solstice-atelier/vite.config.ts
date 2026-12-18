import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const nm = path.resolve(__dirname, '../node_modules');
export default defineConfig({
  plugins: [react()],
  base: './',
  resolve: {
    alias: {
      react: path.join(nm, 'react'),
      'react-dom': path.join(nm, 'react-dom'),
      three: path.join(nm, 'three'),
      animejs: path.join(nm, 'animejs'),
      motion: path.join(nm, 'motion'),
      lenis: path.join(nm, 'lenis'),
      'matter-js': path.join(nm, 'matter-js'),
      'lucide-react': path.join(nm, 'lucide-react'),
    },
  },
});
