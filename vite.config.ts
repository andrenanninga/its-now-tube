
import Macros from 'unplugin-macros/vite'
import { defineConfig } from 'vite'
import { resolve } from 'path'

export default defineConfig({
	plugins: [Macros()],
	root: "src",
	build: {
		outDir: '../dist',
		emptyOutDir: true,
		rollupOptions: {
			input: {
				main: resolve(import.meta.dirname, 'src/index.html'),
				admin: resolve(import.meta.dirname, 'src/admin/index.html'),
			},
		},
	},
})
