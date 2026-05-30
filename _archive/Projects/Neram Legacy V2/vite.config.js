import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: {
    alias: {
      'firebase/app': path.resolve(__dirname, 'src/mocks/firebase-app.js'),
      'firebase/auth': path.resolve(__dirname, 'src/mocks/firebase-auth.js'),
      'firebase/database': path.resolve(__dirname, 'src/mocks/firebase-database.js'),
      'firebase/firestore': path.resolve(__dirname, 'src/mocks/firebase-firestore.js')
    }
  }
})
