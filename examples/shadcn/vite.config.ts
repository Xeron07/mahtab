import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  // The package is linked from this repository, which has its own copy of React.
  resolve: { dedupe: ["react", "react-dom"], alias: { "@": new URL("./src", import.meta.url).pathname } },
})
